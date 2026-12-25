const {
  ASSETS,
  STORE_ITEMS,
  INITIAL_BANK_STATE,
  clone,
} = require('./data');
const ai = require('./ai');

const STORAGE_KEY = 'starvault_bank_state_v1';

let currentState = null;

function persist(state) {
  try {
    wx.setStorageSync(STORAGE_KEY, state);
  } catch (err) {
    console.warn('保存本地数据失败', err);
  }
}

function loadInitialState() {
  try {
    const saved = wx.getStorageSync(STORAGE_KEY);
    if (
      saved &&
      typeof saved === 'object' &&
      typeof saved.points === 'number' &&
      Array.isArray(saved.jars) &&
      Array.isArray(saved.transactions)
    ) {
      return {
        ...clone(INITIAL_BANK_STATE),
        ...saved,
      };
    }
  } catch (err) {
    console.warn('读取本地数据失败', err);
  }
  return clone(INITIAL_BANK_STATE);
}

function getState() {
  if (!currentState) {
    currentState = loadInitialState();
  }
  return currentState;
}

function commit(nextState) {
  currentState = nextState;
  persist(currentState);
  return currentState;
}

async function recordTransaction(text, accountId) {
  const parsed = await ai.parseTransaction(text);
  const prev = getState();
  const isChecking = accountId === 'checking';
  const jar = !isChecking ? prev.jars.find((item) => item.id === accountId) : null;
  const accountName = isChecking ? '活期卡' : (jar && jar.shortLabel) || '活期卡';
  const delta = parsed.isExpense ? -parsed.amount : parsed.amount;

  const checkingBalance = isChecking
    ? Math.max(0, Number((prev.checkingBalance + delta).toFixed(2)))
    : prev.checkingBalance;

  const jars = jar
    ? prev.jars.map((item) =>
        item.id === jar.id
          ? { ...item, saved: Math.max(0, Number((item.saved + delta).toFixed(2))) }
          : item
      )
    : prev.jars;

  const now = Date.now();
  const entry = {
    id: `tx-${now}-${Math.floor(Math.random() * 1000)}`,
    title: parsed.title,
    amount: parsed.amount,
    isExpense: parsed.isExpense,
    earnedPoints: parsed.earnedPoints,
    accountName,
    timeLabel: '刚刚',
    icon: parsed.icon,
    createdAt: now,
  };

  commit({
    ...prev,
    points: prev.points + parsed.earnedPoints,
    checkingBalance,
    jars,
    transactions: [entry, ...prev.transactions],
  });

  const sign = parsed.isExpense ? '-' : '+';
  return {
    ...parsed,
    provider: parsed.provider || 'local',
    summary: `已自动记账：${parsed.title} ${sign}¥${parsed.amount.toFixed(2)}（+${parsed.earnedPoints} 星币）`,
  };
}

function boostJar(jarId, step = 10) {
  const prev = getState();
  const targetJar = prev.jars.find((jar) => jar.id === jarId);
  if (!targetJar || targetJar.saved >= targetJar.target) {
    return { added: 0, earned: 0 };
  }

  const added = Math.min(step, Number((targetJar.target - targetJar.saved).toFixed(2)));
  const earned = Math.max(1, Math.round(added));
  const jars = prev.jars.map((jar) =>
    jar.id === jarId
      ? { ...jar, saved: Number(Math.min(jar.target, jar.saved + added).toFixed(2)) }
      : jar
  );
  const now = Date.now();
  const entry = {
    id: `tx-${now}-${Math.floor(Math.random() * 1000)}`,
    title: `${targetJar.name}存入`,
    amount: added,
    isExpense: false,
    earnedPoints: earned,
    accountName: targetJar.shortLabel,
    timeLabel: '刚刚',
    icon: '🐷',
    createdAt: now,
  };

  commit({
    ...prev,
    points: prev.points + earned,
    jars,
    transactions: [entry, ...prev.transactions],
  });

  return { added, earned };
}

async function createJarFromVoice(transcript) {
  const { name, target, provider } = await ai.parseGoal(transcript);
  const newJar = {
    id: `jar-${Date.now()}`,
    name,
    shortLabel: name,
    saved: 0,
    target,
    image: ASSETS.jarPiggy,
    imageAlt: name,
    pillIcon: '🐷',
    pillIconColor: 'primary',
    barTone: 'primary',
  };
  const prev = getState();

  commit({
    ...prev,
    points: prev.points + 5,
    jars: [...prev.jars, newJar],
  });

  return { name, target, pointsEarned: 5, provider: provider || 'local' };
}

function redeemItem(itemId) {
  const item = STORE_ITEMS.find((entry) => entry.id === itemId);
  const prev = getState();
  if (!item) return { ok: false, message: '未找到商品' };
  if (prev.redeemedItemIds.includes(itemId)) return { ok: false, message: '已经兑换过了' };
  if (prev.points < item.cost) return { ok: false, message: '星币不足' };

  commit({
    ...prev,
    points: prev.points - item.cost,
    redeemedItemIds: [...prev.redeemedItemIds, itemId],
    activeSkin: itemId === 'gold-card-skin' ? 'gold' : prev.activeSkin,
    interestDoubled: itemId === 'interest-booster' ? true : prev.interestDoubled,
  });

  return { ok: true, message: `已兑换「${item.name}」` };
}

function toggleCardSkin() {
  const prev = getState();
  if (!prev.redeemedItemIds.includes('gold-card-skin')) return prev;
  return commit({
    ...prev,
    activeSkin: prev.activeSkin === 'gold' ? 'default' : 'gold',
  });
}

function resetDemoData() {
  return commit(clone(INITIAL_BANK_STATE));
}

module.exports = {
  getState,
  recordTransaction,
  boostJar,
  createJarFromVoice,
  redeemItem,
  toggleCardSkin,
  resetDemoData,
};
