import type { BankState, SavingsJar, StoreItem, TransactionEntry } from './types';

export const ASSETS = {
  jarPiggy: '/src/assets/images/jar_piggy_1798182870314.jpg',
  jarTelescope: '/src/assets/images/jar_telescope_1798182868036.jpg',
  jarLego: '/src/assets/images/jar_lego_1798182869120.jpg',
} as const;

export const INITIAL_JARS: SavingsJar[] = [
  {
    id: 'jar-telescope',
    name: '望远镜基金',
    shortLabel: '望远镜定期',
    saved: 170,
    target: 250,
    image: ASSETS.jarTelescope,
    imageAlt: '太空望远镜插画',
    pillIcon: 'visibility',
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
    pillIcon: 'toys',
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
    pillIcon: 'savings',
    pillIconColor: 'primary',
    barTone: 'accent',
  },
];

export const INITIAL_TRANSACTIONS: TransactionEntry[] = [
  {
    id: 'tx-1',
    title: '洗碗工资',
    amount: 15.0,
    isExpense: false,
    earnedPoints: 15,
    accountName: '活期卡',
    timeLabel: '今天',
    icon: 'cleaning_services',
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
    icon: 'bakery_dining',
    createdAt: 1734913800000,
  },
];

export const STORE_ITEMS: StoreItem[] = [
  {
    id: 'interest-booster',
    name: '利息翻倍卡',
    description: '本周利息 x2',
    category: 'perk',
    cost: 120,
    icon: 'trending_up',
    iconContainerClass: 'bg-light-secondary-container text-light-on-secondary-container',
  },
  {
    id: 'gold-card-skin',
    name: '炫彩金卡皮肤',
    description: '专属银行卡面',
    category: 'skin',
    cost: 180,
    icon: 'credit_card',
    iconContainerClass: 'bg-light-primary-container text-light-on-primary-container',
  },
  {
    id: 'chore-pass',
    name: '免洗碗特权券',
    description: '家长兑现特权',
    category: 'perk',
    cost: 150,
    icon: 'confirmation_number',
    iconContainerClass: 'bg-light-tertiary-container text-light-on-tertiary-container',
  },
  {
    id: 'astronaut-badge',
    name: '宇航员徽章',
    description: '限量贴纸礼物',
    category: 'gift',
    cost: 80,
    icon: 'military_tech',
    iconContainerClass: 'bg-light-surface-variant text-light-primary',
  },
];

export const INITIAL_BANK_STATE: BankState = {
  points: 320,
  checkingBalance: 142.5,
  weeklyInterestBase: 2.8,
  jars: INITIAL_JARS,
  transactions: INITIAL_TRANSACTIONS,
  redeemedItemIds: [],
  activeSkin: 'default',
  interestDoubled: false,
};

export const VOICE_BOOKKEEP_SAMPLES = [
  '整理书桌奖励20元',
  '买牛奶花了6元',
  '读完绘本赚了12元',
  '买贴纸花了5.5元',
];

export const VOICE_GOAL_SAMPLES = [
  '自行车目标300元',
  '太空滑板200元',
  '漫画书套装80元',
];

export function inferTransactionIcon(text: string): string {
  if (/零食|牛奶|糖|吃|喝|草莓|面包/.test(text)) return 'bakery_dining';
  if (/书|绘本|阅读|漫画/.test(text)) return 'menu_book';
  if (/洗碗|扫地|书桌|家务|浇花|整理/.test(text)) return 'cleaning_services';
  if (/玩具|乐高|贴纸|滑板/.test(text)) return 'toys';
  return 'payments';
}

export function parseVoiceTransaction(text: string) {
  const cleaned = text.trim();
  const numMatch = cleaned.match(/(\d+(?:\.\d+)?)/);
  const amount = numMatch ? Math.max(0.5, parseFloat(numMatch[1])) : 10;
  const isExpense = /买|花|支出|零食|牛奶|玩具|贴纸|消费/.test(cleaned);
  const earnedPoints = Math.max(1, Math.round(amount));
  const title =
    cleaned
      .replace(/(\d+(?:\.\d+)?)\s*(元|块|人民币)?/g, '')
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

export function parseVoiceGoal(text: string) {
  const cleaned = text.trim();
  const numMatch = cleaned.match(/(\d+(?:\.\d+)?)/);
  const target = numMatch ? Math.max(10, Math.round(parseFloat(numMatch[1]))) : 100;
  const name =
    cleaned
      .replace(/(\d+(?:\.\d+)?)\s*(元|块|人民币)?/g, '')
      .replace(/(新建|创建|我要存|我想存|目标|定期|星愿罐|存钱|买|[。，！？])/g, '')
      .trim() || '新星愿罐';

  return { name, target };
}

export function formatCurrency(value: number): string {
  return `¥${value.toFixed(2)}`;
}

export function formatJarCurrency(value: number): string {
  return Number.isInteger(value) ? `¥${value}` : `¥${value.toFixed(2)}`;
}
