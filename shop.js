const CLICK_ITEMS = [
  { id: 'c1', tab: 'click', icon: '🫧', name: 'Жёваная жвачка', baseCost: 15, power: 1 },
  { id: 'c2', tab: 'click', icon: '🖊️', name: 'Погрызенный колпачок', baseCost: 85, power: 3 },
  { id: 'c3', tab: 'click', icon: '🧻', name: 'Мокрая бумажка на потолок', baseCost: 420, power: 10 },
  { id: 'c4', tab: 'click', icon: '✏️', name: 'Огрызок карандаша', baseCost: 2000, power: 32 },
  { id: 'c5', tab: 'click', icon: '📝', name: 'Смятая шпаргалка', baseCost: 9500, power: 105 },
  { id: 'c6', tab: 'click', icon: '📏', name: 'Сломанная линейка', baseCost: 45000, power: 340 },
  { id: 'c7', tab: 'click', icon: '🧽', name: 'Протёртый до дыр ластик', baseCost: 2.1e5, power: 1100 },
  { id: 'c8', tab: 'click', icon: '🎧', name: 'Один рабочий наушник', baseCost: 1e6, power: 3600 },
  { id: 'c9', tab: 'click', icon: '📿', name: 'Браслетик на удачу', baseCost: 4.8e6, power: 12000 },
  { id: 'c10', tab: 'click', icon: '📐', name: 'Железный циркуль', baseCost: 2.3e7, power: 40000 },
  { id: 'c11', tab: 'click', icon: '🧷', name: 'Плевалка из ручки', baseCost: 1.1e8, power: 1.35e5 },
  { id: 'c12', tab: 'click', icon: '🧃', name: 'Просроченный сок из буфета', baseCost: 5.5e8, power: 4.6e5 },
  { id: 'c13', tab: 'click', icon: '📘', name: 'Справочник по физике', baseCost: 2.7e9, power: 1.6e6 },
  { id: 'c14', tab: 'click', icon: '👟', name: 'Мешок со сменкой', baseCost: 1.3e10, power: 5.5e6 },
  { id: 'c15', tab: 'click', icon: '🔑', name: 'Ключ от туалета на 3-м этаже', baseCost: 6.5e10, power: 1.9e7 },
  { id: 'c16', tab: 'click', icon: '🎫', name: 'Безлимитный абонемент на прогул субботы', baseCost: 3.2e11, power: 6.8e7 },
  { id: 'c17', tab: 'click', icon: '📕', name: 'Тяжёлый учебник ОБЖ', baseCost: 1.6e12, power: 2.4e8 },
  { id: 'c18', tab: 'click', icon: '🪫', name: 'Повербанк на 1% заряда', baseCost: 8e12, power: 8.6e8 },
  { id: 'c19', tab: 'click', icon: '🪑', name: 'Ножка от школьного стула', baseCost: 4e13, power: 3.1e9 },
  { id: 'c20', tab: 'click', icon: '🧹', name: 'Мокрая швабра технички', baseCost: 2e14, power: 1.15e10 },
  { id: 'c21', tab: 'click', icon: '🧯', name: 'Огнетушитель из коридора', baseCost: 1e15, power: 4.2e10 },
  { id: 'c22', tab: 'click', icon: '⚗️', name: 'Колба с кислотой химички', baseCost: 5.2e15, power: 1.55e11 },
  { id: 'c23', tab: 'click', icon: '🔨', name: 'Молоток трудовика', baseCost: 2.7e16, power: 5.8e11 },
  { id: 'c24', tab: 'click', icon: '🔌', name: 'Удлинитель из информатики', baseCost: 1.4e17, power: 2.2e12 },
  { id: 'c25', tab: 'click', icon: '📻', name: 'Школьный радиоузел', baseCost: 7.5e17, power: 8.4e12 },
  { id: 'c26', tab: 'click', icon: '📑', name: 'Красная папка завуча', baseCost: 4e18, power: 3.2e13 },
  { id: 'c27', tab: 'click', icon: '📹', name: 'Жёсткий диск с камер', baseCost: 2.2e19, power: 1.25e14 },
  { id: 'c28', tab: 'click', icon: '🔔', name: 'Адский школьный звонок', baseCost: 1.2e20, power: 5e14 },
  { id: 'c29', tab: 'click', icon: '📜', name: 'Печать МинОбрНауки', baseCost: 6.5e20, power: 2e15 },
  { id: 'c30', tab: 'click', icon: '🌋', name: 'Договор с Дьяволом вместо дневника', baseCost: 3.6e21, power: 8.2e15 }
];

const AUTO_ITEMS = [
  { id: 'a1', tab: 'auto', icon: '🤪', name: 'Травушкин', baseCost: 150, power: 1 },
  { id: 'a2', tab: 'auto', icon: '🤓', name: 'Ботан с первой парты', baseCost: 850, power: 5 },
  { id: 'a3', tab: 'auto', icon: '🪳', name: 'Таракан из столовки', baseCost: 4500, power: 24 },
  { id: 'a4', tab: 'auto', icon: '💘', name: 'Влюблённая англичанка', baseCost: 24000, power: 115 },
  { id: 'a5', tab: 'auto', icon: '📱', name: 'Барыга ответами ОГЭ', baseCost: 1.3e5, power: 550 },
  { id: 'a6', tab: 'auto', icon: '🍔', name: 'Крыша буфета с пиццей', baseCost: 7e5, power: 2600 },
  { id: 'a7', tab: 'auto', icon: '🚬', name: 'Старшак за гаражами', baseCost: 3.8e6, power: 12500 },
  { id: 'a8', tab: 'auto', icon: '🏀', name: 'Капитан сборной по баскету', baseCost: 2.1e7, power: 60000 },
  { id: 'a9', tab: 'auto', icon: '🎸', name: 'Рокер из актового зала', baseCost: 1.15e8, power: 2.9e5 },
  { id: 'a10', tab: 'auto', icon: '🩺', name: 'Медсестра с активированным углём', baseCost: 6.5e8, power: 1.4e6 },
  { id: 'a11', tab: 'auto', icon: '👵', name: 'Злая вахтёрша на турникете', baseCost: 3.6e9, power: 6.8e6 },
  { id: 'a12', tab: 'auto', icon: '📚', name: 'Библиотекарша с архивом', baseCost: 2e10, power: 3.3e7 },
  { id: 'a13', tab: 'auto', icon: '🍲', name: 'Повариха с чугунным половником', baseCost: 1.15e11, power: 1.6e8 },
  { id: 'a14', tab: 'auto', icon: '🏋️', name: 'Физрук Антип', baseCost: 6.5e11, power: 7.8e8 },
  { id: 'a15', tab: 'auto', icon: '🪗', name: 'Музыкантша с баяном', baseCost: 3.8e12, power: 3.8e9 },
  { id: 'a16', tab: 'auto', icon: '💻', name: 'Сисадмин информатики', baseCost: 2.2e13, power: 1.9e10 },
  { id: 'a17', tab: 'auto', icon: '🔧', name: 'Трудовик с напильником', baseCost: 1.3e14, power: 9.5e10 },
  { id: 'a18', tab: 'auto', icon: '🧪', name: 'Химичка с мензуркой', baseCost: 7.8e14, power: 4.8e11 },
  { id: 'a19', tab: 'auto', icon: '👮', name: 'Добрый охранник с интересными историями', baseCost: 4.7e15, power: 2.4e12 },
  { id: 'a20', tab: 'auto', icon: '🚌', name: 'Водитель школьного автобуса', baseCost: 2.9e16, power: 1.2e13 },
  { id: 'a21', tab: 'auto', icon: '🔬', name: 'Лаборантка кабинета физики', baseCost: 1.8e17, power: 6.2e13 },
  { id: 'a22', tab: 'auto', icon: '⚡', name: 'Добрая физичка', baseCost: 1.1e18, power: 3.2e14 },
  { id: 'a23', tab: 'auto', icon: '🏛️', name: 'Историчка с указкой', baseCost: 7e18, power: 1.65e15 },
  { id: 'a24', tab: 'auto', icon: '😈', name: 'Завуч из преисподней', baseCost: 4.5e19, power: 8.6e15 },
  { id: 'a25', tab: 'auto', icon: '👹', name: 'Директор ГБОУ СОШ', baseCost: 3e20, power: 4.5e16 },
  { id: 'a26', tab: 'auto', icon: '📐', name: 'Ященко (составитель ЕГЭ)', baseCost: 2e21, power: 2.4e17 },
  { id: 'a27', tab: 'auto', icon: '💼', name: 'Глава Департамента', baseCost: 1.4e22, power: 1.3e18 },
  { id: 'a28', tab: 'auto', icon: '🦖', name: 'Древний дух старой школы', baseCost: 1e23, power: 7.2e18 },
  { id: 'a29', tab: 'auto', icon: '👵🔥', name: 'Бабушка Ромы', baseCost: 7.5e23, power: 4.2e19 },
  { id: 'a30', tab: 'auto', icon: '🌋', name: 'Сам Сатана на родительском собрании', baseCost: 6e24, power: 2.5e20 }
];

const SHOP_ITEMS = CLICK_ITEMS.concat(AUTO_ITEMS);
let itemLevels = {};
let maxCoinsReached = 0;
let currentShopTab = 'click';

function formatNum(n) {
  if (!isFinite(n) || isNaN(n)) return '0';
  if (n < 10000) return Math.floor(n).toString();
  const exp = Math.floor(Math.log10(n));
  const mantissa = n / Math.pow(10, exp);
  const supMap = { '0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹' };
  const supExp = String(exp).split('').map(c => supMap[c] || c).join('');
  return mantissa.toFixed(2) + '×10' + supExp;
}

function getItemLevel(id) { return itemLevels[id] || 0; }
function getItemCost(item) { return Math.floor(item.baseCost * Math.pow(1.20, getItemLevel(item.id))); }

function getItemMultiplier(lvl) {
  let mult = 1;
  if (lvl >= 10) mult *= 2;
  if (lvl >= 25) mult *= 2;
  if (lvl >= 50) mult *= 2;
  if (lvl >= 100) mult *= 2;
  return mult;
}

function getClickPower() {
  let total = 1;
  CLICK_ITEMS.forEach(item => {
    const lvl = getItemLevel(item.id);
    if (lvl > 0) total += item.power * lvl * getItemMultiplier(lvl);
  });
  return total;
}

function getAutoIncome() {
  let total = 0;
  AUTO_ITEMS.forEach(item => {
    const lvl = getItemLevel(item.id);
    if (lvl > 0) total += item.power * lvl * getItemMultiplier(lvl);
  });
  return total;
}

function buyItem(id) {
  const item = SHOP_ITEMS.find(i => i.id === id);
  if (!item) return;
  const cost = getItemCost(item);
  if (coins < cost) return;
  coins -= cost;
  itemLevels[id] = getItemLevel(id) + 1;
  if (tg && tg.HapticFeedback) {
    try { tg.HapticFeedback.notificationOccurred('success'); } catch (e) {}
  }
  updateUI();
  renderShop();
  saveProgress();
}

function switchShopTab(tab) {
  currentShopTab = tab;
  document.getElementById('stab-click').classList.toggle('active', tab === 'click');
  document.getElementById('stab-auto').classList.toggle('active', tab === 'auto');
  renderShop();
}

function openShop() {
  document.getElementById('shop-modal').classList.add('open');
  renderShop();
}

function closeShop() {
  document.getElementById('shop-modal').classList.remove('open');
}

function renderShop() {
  const list = document.getElementById('shop-list');
  list.innerHTML = '';
  const tabItems = currentShopTab === 'click' ? CLICK_ITEMS : AUTO_ITEMS;
  let mysteryShown = false;

  tabItems.forEach((item, idx) => {
    const lvl = getItemLevel(item.id);
    const prevItem = idx > 0 ? tabItems[idx - 1] : null;
    const isUnlocked = idx < 2 || lvl > 0 || (prevItem && getItemLevel(prevItem.id) > 0) || maxCoinsReached >= item.baseCost * 0.4;

    if (!isUnlocked) {
      if (!mysteryShown) {
        mysteryShown = true;
        const row = document.createElement('div');
        row.className = 'shop-item mystery';
        const info = document.createElement('div');
        info.className = 'shop-info';
        const title = document.createElement('div');
        title.className = 'shop-title';
        title.textContent = '❓ Неизвестный ' + (currentShopTab === 'click' ? 'артефакт' : 'союзник');
        const desc = document.createElement('div');
        desc.className = 'shop-desc';
        desc.textContent = 'Накопи 🔥 ' + formatNum(item.baseCost * 0.4) + ', чтобы раскрыть';
        info.append(title, desc);
        row.appendChild(info);
        list.appendChild(row);
      }
      return;
    }

    const cost = getItemCost(item);
    const mult = getItemMultiplier(lvl);
    const canBuy = coins >= cost;
    const bonusText = '+' + formatNum(item.power * mult) + (item.tab === 'click' ? ' к клику' : '/сек');

    const row = document.createElement('div');
    row.className = 'shop-item';
    const info = document.createElement('div');
    info.className = 'shop-info';
    const title = document.createElement('div');
    title.className = 'shop-title';
    title.textContent = item.icon + ' ' + item.name;
    const sub = document.createElement('div');
    sub.className = 'shop-desc';
    sub.textContent = 'Ур. ' + lvl + ' • ' + bonusText + (mult > 1 ? ' (×' + mult + ')' : '');
    info.append(title, sub);

    const btn = document.createElement('button');
    btn.className = 'buy-btn' + (canBuy ? '' : ' disabled');
    btn.textContent = '🔥 ' + formatNum(cost);
    btn.onclick = () => buyItem(item.id);
    row.append(info, btn);
    list.appendChild(row);
  });
}
