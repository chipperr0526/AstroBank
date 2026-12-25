export type ScreenId = 'welcome' | 'bookkeep' | 'vault' | 'store';

export type StoreCategory = 'all' | 'perk' | 'skin' | 'gift';

export interface SavingsJar {
  id: string;
  name: string;
  shortLabel: string;
  saved: number;
  target: number;
  image: string;
  imageAlt: string;
  pillIcon: string;
  pillIconColor: 'primary' | 'secondary';
  barTone: 'primary' | 'accent';
}

export interface TransactionEntry {
  id: string;
  title: string;
  amount: number;
  isExpense: boolean;
  earnedPoints: number;
  accountName: string;
  timeLabel: string;
  icon: string;
  createdAt: number;
}

export interface StoreItem {
  id: string;
  name: string;
  description: string;
  category: Exclude<StoreCategory, 'all'>;
  cost: number;
  icon: string;
  iconContainerClass: string;
}

export interface BankState {
  points: number;
  checkingBalance: number;
  weeklyInterestBase: number;
  jars: SavingsJar[];
  transactions: TransactionEntry[];
  redeemedItemIds: string[];
  activeSkin: 'default' | 'gold';
  interestDoubled: boolean;
}
