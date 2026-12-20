const EQUIP_KEY = 'school_zames_equip_v1';

const WEAPONS_DB = [
  { id: 'w_pen', boss: 'Мангалыч', icon: '🖊️', img: '', name: 'Ручка Мангалыча', baseDmg: 40, isCraft: false },
  { id: 'w_pencil', boss: 'Мангалыч', icon: '✏️', img: '', name: 'Карандаш Мангалыча', baseDmg: 90, isCraft: false },
  { id: 'w_ruler', boss: 'Мангалыч', icon: '📏', img: '', name: 'Линейка Мангалыча', baseDmg: 180, isCraft: false },
  { id: 'w_compass', boss: 'Мангалыч', icon: '📐', img: '', name: 'Циркуль-Заточка', baseDmg: 450, isCraft: true, recipe: ['w_pen', 'w_pencil', 'w_ruler'] }
];

// Состояние инвентаря: owned: { id: { lvl: 0 } }, equipped: 'id' | null
let equipState = {
  owned: {},
  equipped: null
};

let selectedWeaponId = 'w_pen';

function loadEquip() {
  try {
    const raw = localStorage.getItem(EQUIP_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.owned) equipState = parsed;
    }
  } catch (e) {}
}

function saveEquip() {
  const str = JSON.stringify(equipState);
  try { localStorage.setItem(EQUIP_KEY, str); } catch (e) {}
  if (tg && tg.CloudStorage) {
    try { tg.CloudStorage.setItem(EQUIP_KEY, str, () => {}); } catch (e) {}
  }
}

function getWeaponDamage(id) {
  const w = WEAPONS_DB.find(x => x.id === id);
  if (!w || !equipState.owned[id]) return 0;
  const lvl = equipState.owned[id].lvl || 0;
  return Math.floor(w.baseDmg * (1 + lvl * 0.25));
}

function getTotalHeroDamage() {
  const base = 100;
  const bonus = equipState.equipped ? getWeaponDamage(equipState.equipped) : 0;
  return base + bonus;
}

function getUpgradeInfo(lvl) {
  const cost = Math.floor(10000 * Math.pow(2.5, lvl));
  const chances = new Array(80, 65, 50, 35);
  const chance = lvl < chances.length ? chances[lvl] : 25;
  return { cost, chance };
}

function equipWeapon(id) {
  if (!equipState.owned[id]) return;
  equipState.equipped = id;
  saveEquip();
  renderEquip();
}

function upgradeWeapon(id) {
  if (!equipState.owned[id]) return;
  const lvl = equipState.owned[id].lvl || 0;
  if (lvl >= 10) return;

  const { cost, chance } = getUpgradeInfo(lvl);
  if (coins < cost) return;

  coins -= cost;
  const roll = Math.random() * 100;
  const msgEl = document.getElementById('equip-msg');

  if (roll < chance) {
    equipState.owned[id].lvl = lvl + 1;
    msgEl.style.color = '#44ff44';
    msgEl.textContent = '✨ Успех! Оружие заточено до +' + (lvl + 1) + '!';
    if (tg && tg.HapticFeedback) {
      try { tg.HapticFeedback.notificationOccurred('success'); } catch (e) {}
    }
  } else {
    msgEl.style.color = '#ff5555';
    msgEl.textContent = '💥 Неудача! Заточка сорвалась, уровень сохранён.';
    if (tg && tg.HapticFeedback) {
      try { tg.HapticFeedback.notificationOccurred('error'); } catch (e) {}
    }
  }

  updateUI();
  saveProgress();
  saveEquip();
  renderEquip();
}

function craftWeapon(id) {
  const w = WEAPONS_DB.find(x => x.id === id);
  if (!w || !w.isCraft || equipState.owned[id]) return;
  const canCraft = w.recipe.every(reqId => Boolean(equipState.owned[reqId]));
  if (!canCraft) return;

  // Тратим 3 компонента на крафт (теперь они снова могут выпасть с босса!)
  w.recipe.forEach(reqId => {
    delete equipState.owned[reqId];
    if (equipState.equipped === reqId) equipState.equipped = null;
  });

  equipState.owned[id] = { lvl: 0 };
  equipState.equipped = id;

  const msgEl = document.getElementById('equip-msg');
  msgEl.style.color = '#ffcc00';
  msgEl.textContent = '🔥 Скрафчено: ' + w.name + '!';
  saveEquip();
  renderEquip();
}

function openEquip() {
  document.getElementById('equip-modal').classList.add('open');
  document.getElementById('equip-msg').textContent = '';
  renderEquip();
}

function closeEquip() {
  document.getElementById('equip-modal').classList.remove('open');
}

function renderEquip() {
  const rowEl = document.getElementById('equip-slots-row');
  const cardEl = document.getElementById('equip-detail-card');
  rowEl.innerHTML = '';

  WEAPONS_DB.forEach(w => {
    const isOwned = Boolean(equipState.owned[w.id]);
    const isEquipped = equipState.equipped === w.id;
    const isSelected = selectedWeaponId === w.id;

    const slot = document.createElement('div');
    slot.className = 'eq-slot' + (isOwned ? ' owned' : ' locked') + (isSelected ? ' selected' : '') + (isEquipped ? ' equipped' : '');

    const icon = document.createElement('div');
    icon.className = 'eq-slot-icon';
    icon.textContent = isOwned ? w.icon : (w.isCraft ? '⚒️' : '❓');

    const badge = document.createElement('div');
    badge.className = 'eq-slot-lvl';
    badge.textContent = isOwned ? ('+' + (equipState.owned[w.id].lvl || 0)) : (w.isCraft ? 'Крафт' : '???');

    slot.append(icon, badge);
    slot.onclick = () => {
      selectedWeaponId = w.id;
      document.getElementById('equip-msg').textContent = '';
      renderEquip();
    };
    rowEl.appendChild(slot);
  });

  // Детальная карточка выбранного слота
  const w = WEAPONS_DB.find(x => x.id === selectedWeaponId) || WEAPONS_DB[0];
  const isOwned = Boolean(equipState.owned[w.id]);
  cardEl.innerHTML = '';

  if (!isOwned && !w.isCraft) {
    cardEl.innerHTML = '<div class="eq-title">❓ Неизвестное оружие</div>' +
      '<div class="eq-desc">Падает с босса: <b>' + w.boss + '</b></div>';
    return;
  }

  if (!isOwned && w.isCraft) {
    const canCraft = w.recipe.every(reqId => Boolean(equipState.owned[reqId]));
    const title = document.createElement('div');
    title.className = 'eq-title';
    title.textContent = w.icon + ' ' + w.name + ' (Крафт)';

    const desc = document.createElement('div');
    desc.className = 'eq-desc';
    desc.textContent = 'Базовый урон: +' + w.baseDmg + '. Нужны все 3 предмета Мангалыча (потратятся при крафте).';

    const btn = document.createElement('button');
    btn.className = 'buy-btn' + (canCraft ? '' : ' disabled');
    btn.style.width = '100%';
    btn.style.marginTop = '10px';
    btn.textContent = canCraft ? '⚒️ Скрафтить оружие' : 'Собери все 3 предмета';
    btn.onclick = () => craftWeapon(w.id);

    cardEl.append(title, desc, btn);
    return;
  }

  // Если оружие уже есть у игрока
  const lvl = equipState.owned[w.id].lvl || 0;
  const dmg = getWeaponDamage(w.id);
  const isEquipped = equipState.equipped === w.id;

  const title = document.createElement('div');
  title.className = 'eq-title';
  title.textContent = w.icon + ' ' + w.name + (lvl > 0 ? ' +' + lvl : '');

  const desc = document.createElement('div');
  desc.className = 'eq-desc';
  desc.textContent = 'Бонус к урону: +' + formatNum(dmg) + ' (Общий удар: ' + formatNum(100 + dmg) + ')';

  const actions = document.createElement('div');
  actions.className = 'eq-actions';

  const eqBtn = document.createElement('button');
  eqBtn.className = 'stab-btn' + (isEquipped ? ' active' : '');
  eqBtn.textContent = isEquipped ? '✅ В руке' : '⚔️ Взять в бой';
  eqBtn.onclick = () => equipWeapon(w.id);
  actions.appendChild(eqBtn);

  if (lvl < 10) {
    const { cost, chance } = getUpgradeInfo(lvl);
    const upBtn = document.createElement('button');
    upBtn.className = 'buy-btn' + (coins >= cost ? '' : ' disabled');
    upBtn.textContent = '🔨 Точить (' + chance + '%) • 📎 ' + formatNum(cost);
    upBtn.onclick = () => upgradeWeapon(w.id);
    actions.appendChild(upBtn);
  }

  cardEl.append(title, desc, actions);
}

loadEquip();
