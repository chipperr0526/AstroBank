import { useEffect, useRef, useState } from 'react';
import { VOICE_BOOKKEEP_SAMPLES, formatCurrency } from '../data';
import { useVoiceRecognition } from '../useVoiceRecognition';
import type { BankState, ScreenId } from '../types';

interface QuickBookkeepScreenProps {
  bankState: BankState;
  weeklyInterest: number;
  onRecordTransaction: (
    text: string,
    accountId: string
  ) => { summary: string };
  onNavigate: (screen: Exclude<ScreenId, 'welcome'>) => void;
  onOpenLedger: () => void;
}

export function QuickBookkeepScreen({
  bankState,
  weeklyInterest,
  onRecordTransaction,
  onNavigate,
  onOpenLedger,
}: QuickBookkeepScreenProps) {
  const [selectedAccountId, setSelectedAccountId] = useState<string>('checking');
  const [resultMessage, setResultMessage] = useState<string | null>(null);
  const resultTimerRef = useRef<number | null>(null);

  const accounts = [
    {
      id: 'checking',
      label: '活期卡',
      cardTitle: '活期储蓄卡 ··8824',
      balance: bankState.checkingBalance,
      icon: 'credit_card',
      iconColor: 'primary' as const,
    },
    ...bankState.jars.map((jar) => ({
      id: jar.id,
      label: jar.shortLabel,
      cardTitle: `${jar.name} · 定期`,
      balance: jar.saved,
      icon: jar.pillIcon,
      iconColor: jar.pillIconColor,
    })),
  ];

  const activeAccount =
    accounts.find((acc) => acc.id === selectedAccountId) || accounts[0];

  const showResult = (message: string) => {
    setResultMessage(message);
    if (resultTimerRef.current !== null) {
      window.clearTimeout(resultTimerRef.current);
    }
    resultTimerRef.current = window.setTimeout(() => {
      setResultMessage(null);
    }, 3200);
  };

  useEffect(() => {
    return () => {
      if (resultTimerRef.current !== null) {
        window.clearTimeout(resultTimerRef.current);
      }
    };
  }, []);

  const handleTranscript = (text: string) => {
    const res = onRecordTransaction(text, activeAccount.id);
    showResult(res.summary);
  };

  const { isListening, startListening, stopListening } = useVoiceRecognition({
    samples: VOICE_BOOKKEEP_SAMPLES,
    onTranscript: handleTranscript,
    simulateDelayMs: 1200,
  });

  const handleMicToggle = () => {
    if (isListening) {
      stopListening();
    } else {
      setResultMessage(null);
      startListening();
    }
  };

  const isGoldSkin = bankState.activeSkin === 'gold';
  const recentEntries = bankState.transactions.slice(0, 2);

  return (
    <main className="flex-1 px-page-margin py-gutter-md flex flex-col gap-gutter-md">
      {/* Virtual Bank Card Strip */}
      <section
        aria-label="虚拟银行卡"
        className={`rounded-lg border-2 px-gutter-md py-gutter-sm flex items-center justify-between gap-gutter-md transition-colors ${
          isGoldSkin
            ? 'bg-gradient-to-br from-[#954400] via-[#b85d00] to-[#d97706] text-[#fff6f2] border-[#ff7a00]'
            : 'bg-light-primary text-light-on-primary border-light-primary'
        }`}
      >
        <div className="flex flex-col gap-gutter-xs min-w-0">
          <span className="font-body text-label-sm truncate">
            {activeAccount.cardTitle}
          </span>
          <span className="font-mono text-mono-lg tabular-nums">
            {formatCurrency(activeAccount.balance)}
          </span>
        </div>
        <div className="flex flex-col items-end gap-gutter-xs shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('store')}
            className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-light-secondary-container text-light-on-secondary-container font-mono text-mono-sm tabular-nums cursor-pointer hover:opacity-90 transition-opacity whitespace-nowrap"
          >
            {bankState.points} 星币
          </button>
          <span className="font-body text-body-sm whitespace-nowrap">
            本周利息 +{formatCurrency(weeklyInterest)}
            {bankState.interestDoubled ? ' (x2)' : ''}
          </span>
        </div>
      </section>

      {/* Account Selector Pills */}
      <section
        aria-label="选择银行账户"
        className="flex items-center gap-gutter-sm overflow-x-auto pb-gutter-xs scrollbar-none"
        role="group"
      >
        {accounts.map((acc) => {
          const isSelected = acc.id === activeAccount.id;
          return (
            <button
              key={acc.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => setSelectedAccountId(acc.id)}
              className={`shrink-0 inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-full border-2 font-body text-label-sm transition-colors duration-state-change ease-state-change cursor-pointer whitespace-nowrap ${
                isSelected
                  ? 'bg-light-primary text-light-on-primary border-light-primary'
                  : 'bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant hover:border-light-primary'
              }`}
            >
              <span
                className={`material-symbols-outlined text-[16px] ${
                  isSelected
                    ? ''
                    : acc.iconColor === 'secondary'
                    ? 'text-light-secondary'
                    : 'text-light-primary'
                }`}
                aria-hidden="true"
              >
                {acc.icon}
              </span>
              <span>{acc.label}</span>
            </button>
          );
        })}
      </section>

      {/* Voice-First Bookkeep Card */}
      <section
        aria-label="语音记账"
        className="rounded-lg bg-light-surface-container-lowest border-2 border-light-outline-variant p-gutter-xl flex flex-col items-center text-center gap-gutter-md"
      >
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-sm text-light-on-surface">
            说一句话就记账
          </h1>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            花钱或存钱都能赚星币，自动存入流水
          </p>
        </div>

        <button
          type="button"
          onClick={handleMicToggle}
          aria-pressed={isListening}
          aria-label="点击开始语音记账"
          className={`w-20 h-20 rounded-full border-2 flex items-center justify-center transition-colors duration-state-change ease-state-change active:scale-[0.96] cursor-pointer ${
            isListening
              ? 'bg-light-secondary text-light-on-secondary border-light-secondary voice-listening-ring'
              : 'bg-light-primary text-light-on-primary border-light-primary hover:bg-light-primary-container hover:text-light-on-primary-container'
          }`}
        >
          <span
            className="material-symbols-outlined material-symbols-filled text-[36px]"
            aria-hidden="true"
          >
            {isListening ? 'graphic_eq' : 'mic'}
          </span>
        </button>

        <span
          className={`font-body text-label-lg ${
            isListening ? 'text-light-secondary' : 'text-light-primary'
          }`}
        >
          {isListening ? '正在听你说话...' : '点击说话记账'}
        </span>

        {isListening && (
          <div className="w-full rounded-md bg-light-secondary-container text-light-on-secondary-container border-2 border-light-secondary px-gutter-md py-gutter-sm flex items-center justify-between gap-gutter-sm">
            <div className="flex items-center gap-gutter-xs min-w-0">
              <span className="material-symbols-outlined text-[18px] shrink-0" aria-hidden="true">
                graphic_eq
              </span>
              <span className="font-body text-body-sm truncate">
                正在聆听... 请说出金额和用途
              </span>
            </div>
            <button
              type="button"
              onClick={stopListening}
              className="font-body text-label-sm text-light-on-secondary-container shrink-0 cursor-pointer whitespace-nowrap"
            >
              停止
            </button>
          </div>
        )}

        {resultMessage && (
          <div
            role="status"
            className="w-full rounded-md bg-light-primary-container text-light-on-primary-container border-2 border-light-primary px-gutter-md py-gutter-sm flex items-center justify-center gap-gutter-xs"
          >
            <span className="material-symbols-outlined text-[18px] shrink-0" aria-hidden="true">
              check_circle
            </span>
            <span className="font-body text-label-sm">{resultMessage}</span>
          </div>
        )}

        <p className="font-body text-body-sm text-light-on-surface-variant leading-relaxed">
          试试说：
          <button
            type="button"
            onClick={() => handleTranscript('整理书桌奖励20元')}
            className="underline decoration-light-outline-variant hover:text-light-primary cursor-pointer"
          >
            “整理书桌奖励20元”
          </button>{' '}
          或{' '}
          <button
            type="button"
            onClick={() => handleTranscript('买牛奶花了6元')}
            className="underline decoration-light-outline-variant hover:text-light-secondary cursor-pointer"
          >
            “买牛奶花了6元”
          </button>
        </p>
      </section>

      {/* Recent 2 Entries Preview */}
      <section aria-label="银行流水" className="flex flex-col gap-gutter-sm">
        <div className="flex items-center justify-between gap-gutter-sm">
          <h2 className="font-headline text-headline-sm text-light-on-surface">
            银行流水
          </h2>
          {bankState.transactions.length > 2 && (
            <button
              type="button"
              onClick={onOpenLedger}
              className="font-body text-body-sm text-light-primary hover:underline cursor-pointer whitespace-nowrap"
            >
              查看全部（{bankState.transactions.length}）
            </button>
          )}
        </div>

        <div className="flex flex-col gap-gutter-sm">
          {recentEntries.map((entry) => (
            <article
              key={entry.id}
              className="rounded-lg bg-light-surface-container-lowest border-2 border-light-outline-variant px-gutter-md py-gutter-sm flex items-center justify-between gap-gutter-sm"
            >
              <div className="flex items-center gap-gutter-sm min-w-0">
                <div
                  className={`w-9 h-9 rounded-md flex items-center justify-center shrink-0 ${
                    entry.isExpense
                      ? 'bg-light-surface-container-low text-light-secondary'
                      : 'bg-light-surface-variant text-light-primary'
                  }`}
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    {entry.icon}
                  </span>
                </div>
                <div className="min-w-0">
                  <p className="font-body text-title-md text-light-on-surface truncate">
                    {entry.title}
                  </p>
                  <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                    {entry.timeLabel} · {entry.accountName}
                  </p>
                </div>
              </div>
              <div className="flex flex-col items-end shrink-0">
                <span
                  className={`font-mono text-mono-md tabular-nums ${
                    entry.isExpense ? 'text-light-secondary' : 'text-light-primary'
                  }`}
                >
                  {entry.isExpense ? '-' : '+'}
                  {formatCurrency(entry.amount)}
                </span>
                <span className="font-mono text-mono-sm tabular-nums text-light-secondary">
                  +{entry.earnedPoints} 星币
                </span>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
