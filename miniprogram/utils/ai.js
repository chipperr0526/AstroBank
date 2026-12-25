const { parseVoiceTransaction, parseVoiceGoal } = require('./data');

const MODEL = 'deepseek-flash';
const CLOUD_FUNCTION_NAME = 'deepseekFlash';
const ALLOWED_ICONS = ['🥛', '📖', '🧽', '🧸', '💰'];

let cloudInitialized = false;

function initCloud() {
  if (cloudInitialized) return true;
  if (typeof wx === 'undefined' || !wx.cloud || !wx.cloud.init) return false;
  try {
    wx.cloud.init({ traceUser: true });
    cloudInitialized = true;
    return true;
  } catch (err) {
    console.warn('微信云开发初始化失败', err);
    return false;
  }
}

function callDeepSeek(action, text) {
  return new Promise((resolve, reject) => {
    if (!initCloud() || !wx.cloud.callFunction) {
      reject(new Error('当前环境不支持云开发'));
      return;
    }
    wx.cloud.callFunction({
      name: CLOUD_FUNCTION_NAME,
      data: { action, text },
      success: (res) => {
        const result = res && res.result;
        if (result && result.ok && result.data) {
          resolve(result.data);
        } else {
          reject(new Error((result && result.message) || 'DeepSeek 云函数未就绪'));
        }
      },
      fail: reject,
    });
  });
}

async function parseTransaction(text) {
  const cleaned = String(text || '').trim();
  try {
    const data = await callDeepSeek('transaction', cleaned);
    const amount = Number(data.amount);
    if (!Number.isFinite(amount) || amount <= 0) throw new Error('金额格式无效');
    const safeAmount = Math.min(1000000, Math.max(0.5, Number(amount.toFixed(2))));
    return {
      title: String(data.title || '').trim().slice(0, 20) || '记账事项',
      amount: safeAmount,
      isExpense: Boolean(data.isExpense),
      earnedPoints: Math.max(1, Math.round(safeAmount)),
      icon: ALLOWED_ICONS.includes(data.icon) ? data.icon : '💰',
      provider: MODEL,
    };
  } catch (err) {
    console.warn('DeepSeek Flash 不可用，回退到本地规则：', err.message || err);
    return {
      ...parseVoiceTransaction(cleaned),
      provider: 'local',
    };
  }
}

async function parseGoal(text) {
  const cleaned = String(text || '').trim();
  try {
    const data = await callDeepSeek('goal', cleaned);
    const target = Math.round(Number(data.target));
    if (!Number.isFinite(target) || target < 10) throw new Error('目标金额格式无效');
    return {
      name: String(data.name || '').trim().slice(0, 20) || '新星愿罐',
      target: Math.min(10000000, target),
      provider: MODEL,
    };
  } catch (err) {
    console.warn('DeepSeek Flash 不可用，回退到本地规则：', err.message || err);
    return {
      ...parseVoiceGoal(cleaned),
      provider: 'local',
    };
  }
}

module.exports = {
  MODEL,
  initCloud,
  parseTransaction,
  parseGoal,
};
