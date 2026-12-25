import { useEffect, useRef, useState } from 'react';
import {
  VOICE_GOAL_SAMPLES,
  formatCurrency,
  formatJarCurrency,
} from '../data';
import { useVoiceRecognition } from '../useVoiceRecognition';
import { SafeImage } from '../components/SafeImage';
import type { BankState, ScreenId } from '../types';

interface SavingsGoalsScreenProps {
  bankState: BankState;
  totalVaultSaved: number;
  onBoostJar: (jarId: string) => number;
  onCreateJar: (transcript: string) => {
    name: string;
    target: number;
    pointsEarned: number;
  };
  onNavigate: (screen: Exclude<ScreenId, 'welcome'>) => void;
}

export function SavingsGoalsScreen({
  bankState,
  totalVaultSaved,
  onBoostJar,
  onCreateJar,
  onNavigate,
}: SavingsGoalsScreenProps) {
  const [panelOpen, setPanelOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [voiceResult, setVoiceResult] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2400);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const handleGoalTranscript = (transcript: string) => {
    const created = onCreateJar(transcript);
    showToast(`开启目标 +${created.pointsEarned} 星币`);
    setVoiceResult(
      `识别：“${transcript}” → 已创建 ${created.name} (¥${created.target}) +${created.pointsEarned} 星币`
    );
  };

  const { isListening, startListening, stopListening } = useVoiceRecognition({
    samples: VOICE_GOAL_SAMPLES,
    onTranscript: handleGoalTranscript,
    simulateDelayMs: 1400,
  });

  const handleOpenPanelAndListen = () => {
    setPanelOpen(true);
    setVoiceResult(null);
    if (!isListening) {
      startListening();
    }
  };

  const handleClosePanel = () => {
    stopListening();
    setPanelOpen(false);
    setVoiceResult(null);
  };

  const handleBoost = (jarId: string) => {
    const added = onBoostJar(jarId);
    if (added > 0) {
      const earned = Math.max(1, Math.round(added));
      showToast(`存钱成功 +${earned} 星币`);
    }
  };

  return (
    <main className="flex-1 px-page-margin py-gutter-md flex flex-col gap-gutter-md">
      {/* Total Star Jars Vault Summary */}
      <section className="rounded-lg bg-light-primary text-light-on-primary border-2 border-light-primary p-gutter-md flex items-center justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs min-w-0">
          <span className="font-body text-label-sm text-light-on-primary">
            定期金库总存款
          </span>
          <span className="font-mono text-mono-lg tabular-nums text-light-on-primary">
            {formatCurrency(totalVaultSaved)}
          </span>
          <span className="font-body text-body-sm text-light-on-primary">
            虚拟年利率 +5% · 存钱赚星币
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
        </div>
      </section>

      {/* Active Star Jars List */}
      <section aria-label="定期目标" className="flex flex-col gap-gutter-sm">
        <div className="flex items-center justify-between gap-gutter-sm min-h-[24px]">
          <h1 className="font-headline text-headline-sm text-light-on-surface">
            定期存钱罐
          </h1>
          {toastMessage && (
            <span
              role="status"
              className="font-body text-body-sm text-light-primary whitespace-nowrap"
            >
              {toastMessage}
            </span>
          )}
        </div>

        <div className="flex flex-col gap-gutter-sm">
          {bankState.jars.map((jar) => {
            const pct = Math.min(
              100,
              Math.round((jar.saved / Math.max(1, jar.target)) * 100)
            );
            const isComplete = jar.saved >= jar.target;

            return (
              <article
                key={jar.id}
                className="rounded-lg bg-light-surface-container-lowest border-2 border-light-outline-variant p-gutter-md flex items-center gap-gutter-md"
              >
                <SafeImage
                  src={jar.image}
                  alt={jar.imageAlt}
                  fallbackIcon="savings"
                  className="w-14 h-14 rounded-md object-cover border-2 border-light-outline-variant shrink-0"
                />
                <div className="flex-1 min-w-0 flex flex-col gap-gutter-xs">
                  <div className="flex items-center justify-between gap-gutter-sm">
                    <h2 className="font-body text-title-md text-light-on-surface truncate">
                      {jar.name}
                    </h2>
                    <span
                      className={`font-mono text-mono-sm tabular-nums shrink-0 ${
                        isComplete
                          ? 'text-success'
                          : jar.barTone === 'accent'
                          ? 'text-light-secondary'
                          : 'text-light-primary'
                      }`}
                    >
                      {pct}%
                    </span>
                  </div>

                  <div className="w-full h-2.5 rounded-full bg-light-surface-container-high overflow-hidden border border-light-outline-variant">
                    <div
                      className={`h-full rounded-full transition-[width] duration-surface-enter ease-surface-enter ${
                        isComplete
                          ? 'bg-success'
                          : jar.barTone === 'accent'
                          ? 'bg-accent'
                          : 'bg-light-primary'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between gap-gutter-sm pt-gutter-xs">
                    <span className="font-mono text-mono-sm tabular-nums text-light-on-surface-variant">
                      {formatJarCurrency(jar.saved)} / {formatJarCurrency(jar.target)}
                    </span>
                    <button
                      type="button"
                      disabled={isComplete}
                      onClick={() => handleBoost(jar.id)}
                      className={`inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-md border-2 font-mono text-mono-sm tabular-nums transition-colors duration-state-change ease-state-change whitespace-nowrap ${
                        isComplete
                          ? 'bg-light-surface-container-high text-light-on-surface-variant border-light-outline-variant cursor-default'
                          : 'bg-light-surface-container-low text-light-primary border-light-outline-variant hover:border-light-primary active:scale-[0.97] cursor-pointer'
                      }`}
                    >
                      {isComplete ? '已达成' : '+¥10'}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Inline Voice New Star Jar Panel */}
      {panelOpen && (
        <section className="rounded-lg bg-light-surface-container-low border-2 border-light-primary p-gutter-md flex flex-col items-center text-center gap-gutter-sm">
          <div className="w-full flex items-center justify-between">
            <h2 className="font-body text-title-md text-light-on-surface">
              语音开启新星愿罐
            </h2>
            <button
              type="button"
              onClick={handleClosePanel}
              aria-label="关闭语音面板"
              className="w-8 h-8 flex items-center justify-center rounded-md text-light-on-surface-variant hover:text-light-on-surface cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                close
              </span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              if (isListening) {
                stopListening();
              } else {
                setVoiceResult(null);
                startListening();
              }
            }}
            aria-pressed={isListening}
            aria-label="点击说出新定期目标"
            className={`w-16 h-16 rounded-full border-2 flex items-center justify-center transition-colors duration-state-change ease-state-change active:scale-[0.96] cursor-pointer ${
              isListening
                ? 'bg-light-secondary text-light-on-secondary border-light-secondary voice-listening-ring'
                : 'bg-light-primary text-light-on-primary border-light-primary hover:bg-light-primary-container hover:text-light-on-primary-container'
            }`}
          >
            <span
              className="material-symbols-outlined material-symbols-filled text-[30px]"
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
            {isListening ? '正在聆听中...' : '点击说出目标与金额'}
          </span>

          {isListening && (
            <div className="w-full rounded-md bg-light-secondary-container text-light-on-secondary-container border-2 border-light-secondary px-gutter-md py-gutter-sm flex items-center justify-between gap-gutter-sm">
              <div className="flex items-center gap-gutter-xs min-w-0">
                <span className="material-symbols-outlined text-[18px] shrink-0" aria-hidden="true">
                  graphic_eq
                </span>
                <span className="font-body text-body-sm truncate">
                  正在聆听... 请说出目标和金额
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

          {voiceResult && (
            <div
              role="status"
              className="w-full rounded-md bg-light-primary-container text-light-on-primary-container border-2 border-light-primary px-gutter-md py-gutter-sm flex items-center justify-center gap-gutter-xs"
            >
              <span className="material-symbols-outlined text-[18px] shrink-0" aria-hidden="true">
                check_circle
              </span>
              <span className="font-body text-label-sm">{voiceResult}</span>
            </div>
          )}

          <p className="font-body text-body-sm text-light-on-surface-variant leading-relaxed">
            试试说：
            <button
              type="button"
              onClick={() => handleGoalTranscript('自行车目标300元')}
              className="underline decoration-light-outline-variant hover:text-light-primary cursor-pointer"
            >
              “自行车目标300元”
            </button>{' '}
            或{' '}
            <button
              type="button"
              onClick={() => handleGoalTranscript('太空滑板200元')}
              className="underline decoration-light-outline-variant hover:text-light-primary cursor-pointer"
            >
              “太空滑板200元”
            </button>
          </p>
        </section>
      )}

      {/* Primary Launch New Star Jar Voice Button */}
      <button
        type="button"
        onClick={handleOpenPanelAndListen}
        className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded-md bg-light-primary text-light-on-primary border-2 border-light-primary font-body text-label-lg transition-colors duration-state-change ease-state-change hover:bg-light-primary-container hover:text-light-on-primary-container active:scale-[0.99] cursor-pointer"
      >
        <span
          className="material-symbols-outlined material-symbols-filled text-[20px]"
          aria-hidden="true"
        >
          mic
        </span>
        <span>语音新建定期目标</span>
      </button>
    </main>
  );
}
