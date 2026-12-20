const SAVE_KEY = 'school_zames_coins_v1';
const ITEMS_KEY = 'school_zames_items_v1';
const MAX_KEY = 'school_zames_max_v1';
const DB_URL = 'https://' + 'school-zames-default-rtdb.europe-west1.firebasedatabase.app';

let coins = 0;
let isLoaded = false;
let saveTimeout = null;
let tg = null;

let playerId = 'guest_' + (localStorage.getItem('guest_id') || Math.floor(1000 + Math.random() * 9000));
if (!localStorage.getItem('guest_id')) {
  localStorage.setItem('guest_id', playerId.replace('guest_', ''));
}
let playerName = 'Школьник';
let playerUser = '';

const coinsDisplay = document.getElementById('coins-display');
const clickPowerDisplay = document.getElementById('click-power-display');
const autoIncomeDisplay = document.getElementById('auto-income-display');
const saveStatus = document.getElementById('save-status');
const clickBtn = document.getElementById('click-btn');
const arena = document.getElementById('arena');

function updateUI() {
  if (coins > maxCoinsReached) maxCoinsReached = coins;
  coinsDisplay.textContent = formatNum(coins);
  clickPowerDisplay.textContent = formatNum(getClickPower());
  autoIncomeDisplay.textContent = formatNum(getAutoIncome());
}

function syncFirebase() {
  fetch(DB_URL + '/players/' + playerId + '.json', {
    method: 'PUT',
    body: JSON.stringify({
      name: playerName,
      user: playerUser,
      coins: Math.floor(coins)
    })
  })
  .then(() => { saveStatus.textContent = 'В топе 🌍'; })
  .catch(() => {});
}

function saveProgress() {
  if (!isLoaded) return;
  const valueStr = String(Math.floor(coins));
  const maxStr = String(Math.floor(maxCoinsReached));
  const itemsStr = JSON.stringify(itemLevels);
  try {
    localStorage.setItem(SAVE_KEY, valueStr);
    localStorage.setItem(MAX_KEY, maxStr);
    localStorage.setItem(ITEMS_KEY, itemsStr);
  } catch (e) {}

  saveStatus.textContent = 'Сохранение...';

  if (tg && tg.CloudStorage) {
    try {
      tg.CloudStorage.setItem(SAVE_KEY, valueStr, () => {});
      tg.CloudStorage.setItem(MAX_KEY, maxStr, () => {});
      tg.CloudStorage.setItem(ITEMS_KEY, itemsStr, (err, success) => {
        if (!err && success) saveStatus.textContent = 'Сохранено ☁️';
      });
    } catch (e) {}
  }

  syncFirebase();
}

function scheduleSave() {
  saveStatus.textContent = 'Не сохранено...';
  clearTimeout(saveTimeout);
  saveTimeout = setTimeout(saveProgress, 600);
}

function loadLocal() {
  try {
    const localVal = parseFloat(localStorage.getItem(SAVE_KEY) || '0');
    coins = isNaN(localVal) ? 0 : localVal;
    const localMax = parseFloat(localStorage.getItem(MAX_KEY) || '0');
    maxCoinsReached = Math.max(coins, isNaN(localMax) ? 0 : localMax);
    const savedItems = localStorage.getItem(ITEMS_KEY);
    if (savedItems) itemLevels = JSON.parse(savedItems) || {};
  } catch (e) {
    coins = 0;
    maxCoinsReached = 0;
    itemLevels = {};
  }
  updateUI();
  isLoaded = true;
  saveStatus.textContent = 'Готово 💾';
}

function syncCloud() {
  if (!tg || !tg.CloudStorage) {
    syncFirebase();
    return;
  }
  try {
    tg.CloudStorage.getItems([SAVE_KEY, ITEMS_KEY, MAX_KEY], (err, vals) => {
      if (!err && vals) {
        if (vals[SAVE_KEY]) {
          const parsedCloud = parseFloat(vals[SAVE_KEY]);
          if (!isNaN(parsedCloud) && parsedCloud > coins) coins = parsedCloud;
        }
        if (vals[MAX_KEY]) {
          const parsedMax = parseFloat(vals[MAX_KEY]);
          if (!isNaN(parsedMax) && parsedMax > maxCoinsReached) maxCoinsReached = parsedMax;
        }
        if (vals[ITEMS_KEY]) {
          try {
            const cloudItems = JSON.parse(vals[ITEMS_KEY]);
            if (cloudItems && Object.keys(cloudItems).length > Object.keys(itemLevels).length) {
              itemLevels = cloudItems;
            }
          } catch (e) {}
        }
        updateUI();
      }
      syncFirebase();
    });
  } catch (e) {
    syncFirebase();
  }
}

function spawnFloatingText(x, y, text) {
  const el = document.createElement('div');
  el.className = 'floating-text';
  el.textContent = text;
  const rect = arena.getBoundingClientRect();
  el.style.left = (x - rect.left - 25) + 'px';
  el.style.top = (y - rect.top - 25) + 'px';
  arena.appendChild(el);
  setTimeout(() => el.remove(), 700);
}

let lastClickTime = 0;
const CLICK_COOLDOWN_MS = 80;

clickBtn.addEventListener('pointerdown', (e) => {
  if (e.isPrimary === false) return;
  const now = Date.now();
  if (now - lastClickTime < CLICK_COOLDOWN_MS) return;
  lastClickTime = now;

  const power = getClickPower();
  coins += power;
  updateUI();
  spawnFloatingText(e.clientX, e.clientY, '+' + formatNum(power) + ' 📎');
  scheduleSave();

  if (tg && tg.HapticFeedback) {
    try { tg.HapticFeedback.impactOccurred('light'); } catch (err) {}
  }
});

setInterval(() => {
  const income = getAutoIncome();
  if (income > 0) {
    coins += income;
    updateUI();
    if (document.getElementById('shop-modal').classList.contains('open')) {
      renderShop();
    }
    scheduleSave();
  }
}, 1000);

async function openTop() {
  document.getElementById('top-modal').classList.add('open');
  const list = document.getElementById('lb-list');
  list.textContent = 'Загрузка...';
  try {
    const res = await fetch(DB_URL + '/players.json');
    const data = await res.json();
    const arr = Object.keys(data || {}).map(k => ({
      id: k,
      name: data[k].name || 'Игрок',
      user: data[k].user || '',
      coins: Number(data[k].coins) || 0
    })).sort((a, b) => b.coins - a.coins);

    list.innerHTML = '';
    arr.forEach((p, i) => {
      const div = document.createElement('div');
      div.className = 'lb-row' + (p.id === playerId ? ' me' : '');
      if (p.user) {
        div.style.cursor = 'pointer';
        div.onclick = () => tg && tg.openTelegramLink('https://' + 't.me/' + p.user);
      }
      const left = document.createElement('span');
      left.textContent = (i + 1) + '. ' + p.name + (p.user ? ' 🔗' : '');
      const right = document.createElement('span');
      right.textContent = '📎 ' + formatNum(p.coins);
      right.style.color = '#ffcc00';
      div.append(left, right);
      list.appendChild(div);
    });
  } catch (e) {
    list.textContent = 'Ошибка загрузки';
  }
}

function closeTop() {
  document.getElementById('top-modal').classList.remove('open');
}

window.addEventListener('beforeunload', saveProgress);
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') saveProgress();
});

loadLocal();

const tgScript = document.createElement('script');
tgScript.src = 'https://' + 'telegram.org/js/telegram-web-app.js';
tgScript.onload = () => {
  if (window.Telegram && window.Telegram.WebApp) {
    tg = window.Telegram.WebApp;
    try {
      tg.expand();
      tg.ready();
      if (tg.initDataUnsafe && tg.initDataUnsafe.user) {
        const u = tg.initDataUnsafe.user;
        playerId = String(u.id);
        playerName = u.first_name || u.username || 'Игрок';
        playerUser = u.username || '';
      }
    } catch (e) {}
    syncCloud();
  }
};
document.head.appendChild(tgScript);
