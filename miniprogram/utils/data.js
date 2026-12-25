const ASSETS = {
  jarPiggy: '/assets/images/jar_piggy_1798182870314.jpg',
  jarTelescope: '/assets/images/jar_telescope_1798182868036.jpg',
  jarLego: '/assets/images/jar_lego_1798182869120.jpg',
};

const INITIAL_JARS = [
  {
    id: 'jar-telescope',
    name: '望远镜基金',
    shortLabel: '望远镜定期',
    saved: 170,
    target: 250,
    image: ASSETS.jarTelescope,
    imageAlt: '太空望远镜插画',
    pillIcon: '🔭',
    pillIconColor: 'primary',
    barTone: 'primary',
  },
  {
    id: 'jar-lego',
    name: '太空乐高',
    shortLabel: '乐高储蓄',
    saved: 90,
    target: 120,
    image: ASSETS.jarLego,
    imageAlt: '太空乐高积木插画',
    pillIcon: '🧱',
    pillIconColor: 'secondary',
    barTone: 'primary',
  },
  {
    id: 'jar-backup',
    name: '备用金罐',
    shortLabel: '备用金罐',
    saved: 65,
    target: 100,
    image: ASSETS.jarPiggy,
    imageAlt: '宇航员存钱罐插画',
    pillIcon: '🐷',
    pillIconColor: 'primary',
    barTone: 'accent',
  },
];

const INITIAL_TRANSACTIONS = [
  {
    id: 'tx-1',
    title: '洗碗工资',
    amount: 15.0,
    isExpense: false,
    earnedPoints: 15,
    accountName: '活期卡',
    timeLabel: '今天',
    icon: '🧽',
    createdAt: 1735000200000,
  },
  {
    id: 'tx-2',
    title: '草莓牛奶',
    amount: 6.5,
    isExpense: true,
    earnedPoints: 7,
    accountName: '活期卡',
    timeLabel: '昨天',
    icon: '🥛',
    createdAt: 1734913800000,
  },
];

const STORE_ITEMS = [
  {
    id: 'interest-booster',
    name: '利息翻倍卡',
    description: '本周利息 x2',
    category: 'perk',
    cost: 120,
    icon: '📈',
    iconTone: 'secondary',
  },
  {
    id: 'gold-card-skin',
    name: '炫彩金卡皮肤',
    description: '专属银行卡面',
    category: 'skin',
    cost: 180,
    icon: '💳',
    iconTone: 'primary',
  },
  {
    id: 'chore-pass',
    name: '免洗碗特权券',
    description: '家长兑现特权',
    category: 'perk',
    cost: 150,
    icon: '🎫',
    iconTone: 'tertiary',
  },
  {
    id: 'astronaut-badge',
    name: '宇航员徽章',
    description: '限量贴纸礼物',
    category: 'gift',
    cost: 80,
    icon: '🎖️',
    iconTone: 'neutral',
  },
];

const INITIAL_BANK_STATE = {
  points: 320,
  checkingBalance: 142.5,
  weeklyInterestBase: 2.8,
  jars: INITIAL_JARS,
  transactions: INITIAL_TRANSACTIONS,
  redeemedItemIds: [],
  activeSkin: 'default',
  interestDoubled: false,
};

const VOICE_BOOKKEEP_SAMPLES = [
  '整理书桌奖励20元',
  '买牛奶花了6元',
  '读完绘本赚了12元',
  '买贴纸花了5.5元',
];

const VOICE_GOAL_SAMPLES = [
  '自行车目标300元',
  '太空滑板200元',
  '漫画书套装80元',
];

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function inferTransactionIcon(text) {
  if (/零食|牛奶|糖|吃|喝|草莓|面包/.test(text)) return '🥛';
  if (/书|绘本|阅读|漫画/.test(text)) return '📖';
  if (/洗碗|扫地|书桌|家务|浇花|整理/.test(text)) return '🧽';
  if (/玩具|乐高|贴纸|滑板/.test(text)) return '🧸';
  return '💰';
}

function parseVoiceTransaction(text) {
  const cleaned = String(text || '').trim();
  const numMatch = cleaned.match(/(\d+(?:\.\d+)?)/);
  const amount = numMatch ? Math.max(0.5, parseFloat(numMatch[1])) : 10;
  const isExpense = /买|花|支出|零食|牛奶|玩具|贴纸|消费/.test(cleaned);
  const earnedPoints = Math.max(1, Math.round(amount));
  const title =
    cleaned
      .replace(/(\d+(?:\.\d+)?)\s*(元|块|人民币)?/g, '')
      .replace(/(花了|奖励|收入|存入)/g, '')
      .replace(/[。，！？]/g, '')
      .trim() || (isExpense ? '语音支出' : '语音存入');

  return {
    title,
    amount,
    isExpense,
    earnedPoints,
    icon: inferTransactionIcon(cleaned),
  };
}

function parseVoiceGoal(text) {
  const cleaned = String(text || '').trim();
  const numMatch = cleaned.match(/(\d+(?:\.\d+)?)/);
  const target = numMatch ? Math.max(10, Math.round(parseFloat(numMatch[1]))) : 100;
  const name =
    cleaned
      .replace(/(\d+(?:\.\d+)?)\s*(元|块|人民币)?/g, '')
      .replace(/(新建|创建|我要存|我想存|目标|定期|星愿罐|存钱|买|[。，！？])/g, '')
      .trim() || '新星愿罐';

  return { name, target };
}

function formatCurrency(value) {
  return `¥${Number(value || 0).toFixed(2)}`;
}

function formatJarCurrency(value) {
  const num = Number(value || 0);
  return Number.isInteger(num) ? `¥${num}` : `¥${num.toFixed(2)}`;
}

module.exports = {
  ASSETS,
  INITIAL_JARS,
  INITIAL_TRANSACTIONS,
  STORE_ITEMS,
  INITIAL_BANK_STATE,
  VOICE_BOOKKEEP_SAMPLES,
  VOICE_GOAL_SAMPLES,
  clone,
  parseVoiceTransaction,
  parseVoiceGoal,
  formatCurrency,
  formatJarCurrency,
};
