const BOSS_KEY = 'school_zames_boss_v1';

// Настройки баланса и динамические зоны для будущих зачарований
const BATTLE_CFG = {
  heroMaxHp: 400,
  bossBaseHp: 2000,
  bossBaseDmg: 170,
  critCenterWidth: 0.14, // 14% ширины шкалы (x2 урон)
  critMidWidth: 0.38,    // 38% ширины шкалы (x1.5 урон)
  blockCenterWidth: 0.16,// 16% ширины (90% блок)
  blockMidWidth: 0.42    // 42% ширины (50% блок)
};

const loadedImgs = {};
function getSprite(src) {
  if (!src) return null;
  if (!loadedImgs[src]) {
    const img = new Image();
    img.src = src;
    loadedImgs[src] = img;
  }
  return loadedImgs[src].complete && loadedImgs[src].naturalWidth > 0 ? loadedImgs[src] : null;
}


let bossStats = { mangalychKills: 0 };
let battle = {
  active: false,
  phase: 'idle', // 'aim_attack' | 'anim_hero' | 'aim_block' | 'anim_boss' | 'end'
  heroHp: 500,
  bossHp: 600,
  bossMaxHp: 600,
  bossDmg: 140,
  barPos: 0.5,
  barDir: 1,
  barSpeed: 1.35,
  animTimer: 0,
  animType: '',
  shotFired: false,
  lastTime: 0,
  rafId: null
};

function loadBossStats() {
  try {
    const raw = localStorage.getItem(BOSS_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      if (p && typeof p.mangalychKills === 'number') bossStats = p;
    }
  } catch (e) {}
}

function saveBossStats() {
  const str = JSON.stringify(bossStats);
  try { localStorage.setItem(BOSS_KEY, str); } catch (e) {}
  if (tg && tg.CloudStorage) {
    try { tg.CloudStorage.setItem(BOSS_KEY, str, () => {}); } catch (e) {}
  }
}

function openBossMenu() {
  document.getElementById('boss-modal').classList.add('open');
  showBossSelect();
}

function closeBossMenu() {
  battle.active = false;
  if (battle.rafId) cancelAnimationFrame(battle.rafId);
  document.getElementById('boss-modal').classList.remove('open');
}

function showBossSelect() {
  battle.active = false;
  document.getElementById('boss-select-view').style.display = 'flex';
  document.getElementById('boss-fight-view').style.display = 'none';

  const kills = bossStats.mangalychKills || 0;
  const mult = Math.pow(1.10, kills);
  const hp = Math.floor(BATTLE_CFG.bossBaseHp * mult);
  const dmg = Math.floor(BATTLE_CFG.bossBaseDmg * mult);

  document.getElementById('mangalych-info').textContent =
    'Побед: ' + kills + ' • ❤️ ХП: ' + formatNum(hp) + ' • 🔫 Урон: ' + formatNum(dmg);
}

function startMangalychFight() {
  const kills = bossStats.mangalychKills || 0;
  const mult = Math.pow(1.10, kills);

  battle.active = true;
  battle.phase = 'aim_attack';
  battle.heroHp = BATTLE_CFG.heroMaxHp;
  battle.bossMaxHp = Math.floor(BATTLE_CFG.bossBaseHp * mult);
  battle.bossHp = battle.bossMaxHp;
  battle.bossDmg = Math.floor(BATTLE_CFG.bossBaseDmg * mult);
  battle.barPos = 0.1;
  battle.barDir = 1;
  battle.barSpeed = 1.25 + Math.min(kills * 0.04, 0.8);
  battle.animTimer = 0;
  battle.lastTime = performance.now();

  document.getElementById('boss-select-view').style.display = 'none';
  document.getElementById('boss-fight-view').style.display = 'flex';
  document.getElementById('battle-result-box').style.display = 'none';
  document.getElementById('timing-box').style.display = 'block';

  updateBattleUI();
  setTimingMode('attack');
  if (battle.rafId) cancelAnimationFrame(battle.rafId);
  battle.rafId = requestAnimationFrame(battleLoop);
}

function setTimingMode(mode) {
  const zoneCenter = document.getElementById('t-zone-center');
  const zoneMid = document.getElementById('t-zone-mid');
  const btn = document.getElementById('timing-action-btn');
  const label = document.getElementById('timing-label');

  if (mode === 'attack') {
    zoneCenter.style.width = (BATTLE_CFG.critCenterWidth * 100) + '%';
    zoneMid.style.width = (BATTLE_CFG.critMidWidth * 100) + '%';
    zoneCenter.style.background = '#ffcc00';
    zoneMid.style.background = '#ff5500';
    label.textContent = '🎯 Попади в центр для КРИТА x2!';
    btn.textContent = '⚔️ УДАРИТЬ';
    btn.style.background = 'linear-gradient(180deg, #ff4400, #8a0000)';
  } else {
    zoneCenter.style.width = (BATTLE_CFG.blockCenterWidth * 100) + '%';
    zoneMid.style.width = (BATTLE_CFG.blockMidWidth * 100) + '%';
    zoneCenter.style.background = '#00e5ff';
    zoneMid.style.background = '#0066cc';
    label.textContent = '🛡️ Мангалыч целится! Жми БЛОК!';
    btn.textContent = '🛡️ БЛОКИРОВАТЬ';
    btn.style.background = 'linear-gradient(180deg, #0088ff, #003366)';
  }
}

function updateBattleUI() {
  document.getElementById('hero-hp-text').textContent = Math.max(0, Math.ceil(battle.heroHp)) + '/' + BATTLE_CFG.heroMaxHp;
  document.getElementById('hero-hp-fill').style.width = Math.max(0, (battle.heroHp / BATTLE_CFG.heroMaxHp) * 100) + '%';

  document.getElementById('boss-hp-text').textContent = formatNum(Math.max(0, Math.ceil(battle.bossHp))) + '/' + formatNum(battle.bossMaxHp);
  document.getElementById('boss-hp-fill').style.width = Math.max(0, (battle.bossHp / battle.bossMaxHp) * 100) + '%';
}

function onTimingPress() {
  if (!battle.active) return;
  const dist = Math.abs(battle.barPos - 0.5);

  if (battle.phase === 'aim_attack') {
    let mult = 1;
    let tag = 'Обычный удар';
    if (dist <= BATTLE_CFG.critCenterWidth / 2) {
      mult = 2; tag = '💥 КРИТ x2!';
    } else if (dist <= BATTLE_CFG.critMidWidth / 2) {
      mult = 1.5; tag = '⚡ Удар x1.5!';
    }
    const dmg = Math.floor(getTotalHeroDamage() * mult);
    battle.bossHp -= dmg;
    battle.phase = 'anim_hero';
    battle.animTimer = 0.65;
    document.getElementById('timing-label').textContent = tag + ' (-' + formatNum(dmg) + ' ХП)';
    updateBattleUI();

    if (tg && tg.HapticFeedback) {
      try { tg.HapticFeedback.impactOccurred(mult > 1 ? 'heavy' : 'medium'); } catch (e) {}
    }
  } else if (battle.phase === 'aim_block') {
    let blockPct = 0;
    let tag = '❌ Пробил без блока!';
    if (dist <= BATTLE_CFG.blockCenterWidth / 2) {
      blockPct = 0.90; tag = '🛡️ ИДЕАЛЬНЫЙ БЛОК (-90%)!';
    } else if (dist <= BATTLE_CFG.blockMidWidth / 2) {
      blockPct = 0.50; tag = '🛡️ Частичный блок (-50%)!';
    }
    const finalDmg = Math.max(1, Math.floor(battle.bossDmg * (1 - blockPct)));
    battle.pendingBossDmg = finalDmg;
    battle.pendingBlockTag = tag;
    battle.phase = 'anim_boss';
    battle.animTimer = 0.85;
    battle.shotFired = false;
    document.getElementById('timing-label').textContent = '🔫 ВЫСТРЕЛ МАКАРОВА...';
  }
}

function finishBattle(isWin) {
  battle.phase = 'end';
  document.getElementById('timing-box').style.display = 'none';
  const resBox = document.getElementById('battle-result-box');
  const resTitle = document.getElementById('battle-res-title');
  const resLoot = document.getElementById('battle-res-loot');
  resBox.style.display = 'block';

  if (isWin) {
    bossStats.mangalychKills = (bossStats.mangalychKills || 0) + 1;
    saveBossStats();

    const coinReward = Math.floor(2500 * Math.pow(1.15, bossStats.mangalychKills));
    coins += coinReward;
    updateUI();
    saveProgress();

    // Проверяем, какие предметы Мангалыча ещё не выбиты (защита от дублей)
    const pool = WEAPONS_DB.filter(w => w.boss === 'Мангалыч' && !w.isCraft && !equipState.owned[w.id]);
    let dropText = '📎 Награда: +' + formatNum(coinReward) + ' скрепок';

    if (pool.length > 0) {
      const dropped = pool[Math.floor(Math.random() * pool.length)];
      equipState.owned[dropped.id] = { lvl: 0 };
      if (!equipState.equipped) equipState.equipped = dropped.id;
      saveEquip();
      dropText += '\n🎁 ВЫПАЛ ШМОТ: ' + dropped.icon + ' ' + dropped.name + '!';
    } else {
      dropText += '\n(Все вещи сета уже собраны — скрафти Циркуль в Шмоте!)';
    }

    resTitle.style.color = '#44ff44';
    resTitle.textContent = '🏆 ПОБЕДА НАД МАНГАЛЫЧЕМ!';
    resLoot.textContent = dropText;
  } else {
    resTitle.style.color = '#ff4444';
    resTitle.textContent = '💀 МАНГАЛЫЧ ВЫРУБИЛ ТЕБЯ!';
    resLoot.textContent = 'Точи оружие в меню «Шмот» и попробуй снова!';
  }
}

function battleLoop(now) {
  if (!battle.active) return;
  const dt = Math.min((now - battle.lastTime) / 1000, 0.05);
  battle.lastTime = now;

  // Движение бегунка по шкале
  if (battle.phase === 'aim_attack' || battle.phase === 'aim_block') {
    battle.barPos += battle.barDir * battle.barSpeed * dt;
    if (battle.barPos >= 1) { battle.barPos = 1; battle.barDir = -1; }
    if (battle.barPos <= 0) { battle.barPos = 0; battle.barDir = 1; }
    document.getElementById('t-cursor').style.left = (battle.barPos * 100) + '%';
  }

  // Анимация удара героя
  if (battle.phase === 'anim_hero') {
    battle.animTimer -= dt;
    if (battle.animTimer <= 0) {
      if (battle.bossHp <= 0) {
        finishBattle(true);
      } else {
        battle.phase = 'aim_block';
        battle.barPos = 0.05;
        battle.barDir = 1;
        setTimingMode('block');
      }
    }
  }

  // Анимация выстрела Мангалыча
  if (battle.phase === 'anim_boss') {
    battle.animTimer -= dt;
    if (battle.animTimer <= 0.45 && !battle.shotFired) {
      battle.shotFired = true;
      battle.heroHp -= battle.pendingBossDmg;
      document.getElementById('timing-label').textContent = battle.pendingBlockTag + ' (-' + battle.pendingBossDmg + ' ХП)';
      updateBattleUI();
      if (tg && tg.HapticFeedback) {
        try { tg.HapticFeedback.impactOccurred('heavy'); } catch (e) {}
      }
    }
    if (battle.animTimer <= 0) {
      if (battle.heroHp <= 0) {
        finishBattle(false);
      } else {
        battle.phase = 'aim_attack';
        battle.barPos = 0.05;
        battle.barDir = 1;
        setTimingMode('attack');
      }
    }
  }

  drawBattleCanvas(now / 1000);
  battle.rafId = requestAnimationFrame(battleLoop);
}

// Отрисовка скелетных стикменов на Canvas
function drawStickman(ctx, x, y, color, bob, armAngle, isBoss, weaponIcon) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';

  const headY = y - 62 + bob;
  const shoulderY = y - 44 + bob;
  const hipY = y - 16 + bob;

  // Голова (отдельный узел, чтобы потом легко заменить на PNG учителя)
 // Голова (если есть mangalych.png у босса — рисуем фото, иначе кружок)
  const bossFace = isBoss ? getSprite('mangalych.png') : null;
  if (bossFace) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, headY, 20, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(bossFace, x - 20, headY - 20, 40, 40);
    ctx.restore();
    ctx.beginPath();
    ctx.arc(x, headY, 20, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(x, headY, 13, 0, Math.PI * 2);
    ctx.fillStyle = isBoss ? '#440000' : '#1a1a1a';
    ctx.fill();
    ctx.stroke();
  }
  // Тело
  ctx.beginPath();
  ctx.moveTo(x, headY + 13);
  ctx.lineTo(x, hipY);
  ctx.stroke();

  // Ноги
  ctx.beginPath();
  ctx.moveTo(x, hipY);
  ctx.lineTo(x - 14, y + 18);
  ctx.moveTo(x, hipY);
  ctx.lineTo(x + 14, y + 18);
  ctx.stroke();

  // Руки + оружие / пистолет Макарова
  const dir = isBoss ? -1 : 1;
  const handX = x + Math.cos(armAngle) * 28 * dir;
  const handY = shoulderY + Math.sin(armAngle) * 28;

  ctx.beginPath();
  ctx.moveTo(x, shoulderY);
  ctx.lineTo(handX, handY);
  ctx.stroke();

  if (isBoss) {
    // Пистолет Макарова в руке Мангалыча
    ctx.fillStyle = '#888888';
    ctx.fillRect(handX - 14, handY - 5, 16, 6);
    ctx.fillRect(handX - 4, handY, 5, 9);
  } else if (weaponIcon) {
    ctx.font = '22px sans-serif';
    ctx.fillText(weaponIcon, handX - 8, handY + 6);
  }

  ctx.restore();
}

function drawBattleCanvas(t) {
  const canvas = document.getElementById('battle-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;

  ctx.clearRect(0, 0, w, h);

  // Пол арены
  ctx.strokeStyle = '#ff3b00';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(15, h - 22);
  ctx.lineTo(w - 15, h - 22);
  ctx.stroke();

  // 8-битное покачивание
  const heroBob = Math.sin(t * 6) * 3;
  const bossBob = Math.cos(t * 5.5) * 3;

  let heroX = 75;
  let heroArm = -0.3;
  if (battle.phase === 'anim_hero') {
    const p = 1 - (battle.animTimer / 0.65);
    heroX = 75 + Math.sin(p * Math.PI) * 110; // Рывок вперёд
    heroArm = -1.2 + p * 2.2; // Удар сверху вниз
  }

  let bossX = w - 75;
  let bossArm = 0.4;
  if (battle.phase === 'anim_boss') {
    bossArm = 0.05; // Прицеливание из Макарова
  }

  // Тряска при попадании
  let shakeX = 0;
  if (battle.phase === 'anim_boss' && battle.shotFired && battle.animTimer > 0.25) {
    shakeX = (Math.random() - 0.5) * 10;
  }

  const eqObj = equipState.equipped ? WEAPONS_DB.find(x => x.id === equipState.equipped) : null;
  const wIcon = eqObj ? eqObj.icon : '✊';

  drawStickman(ctx, heroX + shakeX, h - 40, '#ffcc00', heroBob, heroArm, false, wIcon);
  drawStickman(ctx, bossX, h - 40, '#ff3b00', bossBob, bossArm, true, '');

  // Вспышка и пуля от пистолета Макарова
  if (battle.phase === 'anim_boss' && battle.shotFired && battle.animTimer > 0.2) {
    const gunX = bossX - 42;
    const gunY = h - 84 + bossBob;
    ctx.fillStyle = '#ffff00';
    ctx.beginPath();
    ctx.arc(gunX, gunY, 10, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#ffaa00';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(gunX, gunY);
    ctx.lineTo(heroX + 10, gunY + 4);
    ctx.stroke();
  }
}

loadBossStats();
