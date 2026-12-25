import { useCallback, useEffect, useState } from 'react';
import {
  ASSETS,
  INITIAL_BANK_STATE,
  STORE_ITEMS,
  parseVoiceGoal,
  parseVoiceTransaction,
} from './data';
import type { BankState, SavingsJar, TransactionEntry } from './types';

const STORAGE_KEY = 'starvault_bank_state_v1';
const LEGACY_POINTS_KEY = 'starvault_points';

function loadInitialState(): BankState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<BankState>;
      if (parsed && typeof parsed.points === 'number' && Array.isArray(parsed.jars)) {
        return {
          ...INITIAL_BANK_STATE,
          ...parsed,
        };
      }
    }
    const legacyPoints = parseInt(localStorage.getItem(LEGACY_POINTS_KEY) || '', 10);
    if (!Number.isNaN(legacyPoints) && legacyPoints >= 0) {
      return { ...INITIAL_BANK_STATE, points: legacyPoints };
    }
  } catch {
    // Ignore storage read failures
  }
  return INITIAL_BANK_STATE;
}

export function useBankStore() {
  const [state, setState] = useState<BankState>(loadInitialState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      localStorage.setItem(LEGACY_POINTS_KEY, String(state.points));
    } catch {
      // Ignore storage write failures
    }
  }, [state]);

  const recordTransaction = useCallback((text: string, accountId: string) => {
    const parsed = parseVoiceTransaction(text);
    let summary = '';

    setState((prev) => {
      const isChecking = accountId === 'checking';
      const jar = !isChecking ? prev.jars.find((j) => j.id === accountId) : undefined;
      const accountName = isChecking ? '活期卡' : jar?.shortLabel || '活期卡';
      const delta = parsed.isExpense ? -parsed.amount : parsed.amount;

      const nextChecking = isChecking
        ? Math.max(0, Number((prev.checkingBalance + delta).toFixed(2)))
        : prev.checkingBalance;

      const nextJars = jar
        ? prev.jars.map((item) =>
            item.id === jar.id
              ? {
                  ...item,
                  saved: Math.max(0, Number((item.saved + delta).toFixed(2))),
                }
              : item
          )
        : prev.jars;

      const entry: TransactionEntry = {
        id: `tx-${Date.now()}`,
        title: parsed.title,
        amount: parsed.amount,
        isExpense: parsed.isExpense,
        earnedPoints: parsed.earnedPoints,
        accountName,
        timeLabel: '刚刚',
        icon: parsed.icon,
        createdAt: Date.now(),
      };

      const sign = parsed.isExpense ? '-' : '+';
      summary = `已自动记账：${parsed.title} ${sign}¥${parsed.amount.toFixed(2)}（+${parsed.earnedPoints} 星币）`;

      return {
        ...prev,
        points: prev.points + parsed.earnedPoints,
        checkingBalance: nextChecking,
        jars: nextJars,
        transactions: [entry, ...prev.transactions],
      };
    });

    return {
      ...parsed,
      summary:
        summary ||
        `已自动记账：${parsed.title} ${parsed.isExpense ? '-' : '+'}¥${parsed.amount.toFixed(2)}（+${parsed.earnedPoints} 星币）`,
    };
  }, []);

  const boostJar = useCallback(
    (jarId: string, step = 10) => {
      const targetJar = state.jars.find((j) => j.id === jarId);
      if (!targetJar || targetJar.saved >= targetJar.target) return 0;

      const addedAmount = Math.min(
        step,
        Number((targetJar.target - targetJar.saved).toFixed(2))
      );

      setState((prev) => {
        const currentJar = prev.jars.find((j) => j.id === jarId);
        if (!currentJar || currentJar.saved >= currentJar.target) return prev;

        const actualAdded = Math.min(
          step,
          Number((currentJar.target - currentJar.saved).toFixed(2))
        );
        const actualEarned = Math.max(1, Math.round(actualAdded));

        const nextJars = prev.jars.map((jar) =>
          jar.id === jarId
            ? {
                ...jar,
                saved: Number(Math.min(jar.target, jar.saved + step).toFixed(2)),
              }
            : jar
        );

        const entry: TransactionEntry = {
          id: `tx-${Date.now()}`,
          title: `${currentJar.name}存入`,
          amount: actualAdded,
          isExpense: false,
          earnedPoints: actualEarned,
          accountName: currentJar.shortLabel,
          timeLabel: '刚刚',
          icon: 'savings',
          createdAt: Date.now(),
        };

        return {
          ...prev,
          points: prev.points + actualEarned,
          jars: nextJars,
          transactions: [entry, ...prev.transactions],
        };
      });

      return addedAmount;
    },
    [state.jars]
  );

  const createJarFromVoice = useCallback((transcript: string) => {
    const { name, target } = parseVoiceGoal(transcript);
    const newJar: SavingsJar = {
      id: `jar-${Date.now()}`,
      name,
      shortLabel: name,
      saved: 0,
      target,
      image: ASSETS.jarPiggy,
      imageAlt: name,
      pillIcon: 'savings',
      pillIconColor: 'primary',
      barTone: 'primary',
    };

    setState((prev) => ({
      ...prev,
      points: prev.points + 5,
      jars: [...prev.jars, newJar],
    }));

    return { name, target, pointsEarned: 5 };
  }, []);

  const redeemItem = useCallback(
    (itemId: string): { ok: boolean; message: string } => {
      const item = STORE_ITEMS.find((i) => i.id === itemId);
      if (!item) return { ok: false, message: '未找到商品' };
      if (state.redeemedItemIds.includes(itemId)) {
        return { ok: false, message: '已经兑换过了' };
      }
      if (state.points < item.cost) {
        return { ok: false, message: '星币不足' };
      }

      setState((prev) => {
        if (prev.redeemedItemIds.includes(itemId) || prev.points < item.cost) {
          return prev;
        }
        return {
          ...prev,
          points: prev.points - item.cost,
          redeemedItemIds: [...prev.redeemedItemIds, itemId],
          activeSkin: itemId === 'gold-card-skin' ? 'gold' : prev.activeSkin,
          interestDoubled: itemId === 'interest-booster' ? true : prev.interestDoubled,
        };
      });

      return { ok: true, message: `已兑换「${item.name}」` };
    },
    [state.points, state.redeemedItemIds]
  );

  const toggleCardSkin = useCallback(() => {
    setState((prev) => {
      if (!prev.redeemedItemIds.includes('gold-card-skin')) return prev;
      return {
        ...prev,
        activeSkin: prev.activeSkin === 'gold' ? 'default' : 'gold',
      };
    });
  }, []);

  const resetDemoData = useCallback(() => {
    setState(INITIAL_BANK_STATE);
    try {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.setItem(LEGACY_POINTS_KEY, String(INITIAL_BANK_STATE.points));
    } catch {
      // Ignore storage failures
    }
  }, []);

  const totalVaultSaved = state.jars.reduce((acc, jar) => acc + jar.saved, 0);
  const currentWeeklyInterest = state.interestDoubled
    ? state.weeklyInterestBase * 2
    : state.weeklyInterestBase;

  return {
    state,
    totalVaultSaved,
    currentWeeklyInterest,
    recordTransaction,
    boostJar,
    createJarFromVoice,
    redeemItem,
    toggleCardSkin,
    resetDemoData,
  };
}
