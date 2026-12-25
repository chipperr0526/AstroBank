import { useEffect, useRef, useState } from 'react';
import { STORE_ITEMS } from '../data';
import type { BankState, StoreCategory } from '../types';

interface PointsStoreScreenProps {
  bankState: BankState;
  onRedeem: (itemId: string) => { ok: boolean; message: string };
}

const CATEGORIES: Array<{ id: StoreCategory; label: string }> = [
  { id: 'all', label: '全部' },
  { id: 'perk', label: '特权券' },
  { id: 'skin', label: '卡面皮肤' },
  { id: 'gift', label: '小礼物' },
];

export function PointsStoreScreen({
  bankState,
  onRedeem,
}: PointsStoreScreenProps) {
  const [filter, setFilter] = useState<StoreCategory>('all');
  const [toast, setToast] = useState<{ msg: string; isError: boolean } | null>(null);
  const timerRef = useRef<number | null>(null);

  const showToast = (msg: string, isError: boolean) => {
    setToast({ msg, isError });
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 2400);
  };

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const visibleItems =
    filter === 'all'
      ? STORE_ITEMS
      : STORE_ITEMS.filter((item) => item.category === filter);

  const handleRedeem = (itemId: string) => {
    const result = onRedeem(itemId);
    showToast(result.message, !result.ok);
  };

  return (
    <main className="flex-1 px-page-margin py-gutter-md flex flex-col gap-gutter-md">
      {/* Points Balance Hero Card */}
      <section
        aria-label="我的积分"
        className="rounded-lg bg-light-primary text-light-on-primary border-2 border-light-primary p-gutter-md flex items-center justify-between gap-gutter-md"
      >
        <div className="flex flex-col gap-gutter-xs min-w-0">
          <span className="font-body text-label-sm text-light-on-primary">
            我的银行积分
          </span>
          <span className="font-mono text-mono-lg tabular-nums text-light-on-primary">
            {bankState.points} 星币
          </span>
          <span className="font-body text-body-sm text-light-on-primary">
            花钱记账、存钱罐存钱都能赚星币
          </span>
        </div>
        <div className="w-12 h-12 rounded-md bg-light-primary-container border-2 border-light-on-primary-container flex items-center justify-center shrink-0">
          <span
            className="material-symbols-outlined material-symbols-filled text-[24px] text-light-on-primary-container"
            aria-hidden="true"
          >
            stars
          </span>
        </div>
      </section>

      {/* Category Filter Chips */}
      <section
        aria-label="商品分类"
        className="flex items-center gap-gutter-sm overflow-x-auto pb-gutter-xs scrollbar-none"
        role="group"
      >
        {CATEGORIES.map((cat) => {
          const isSelected = filter === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => setFilter(cat.id)}
              className={`shrink-0 px-gutter-md py-gutter-xs rounded-full border-2 font-body text-label-sm transition-colors duration-state-change ease-state-change cursor-pointer whitespace-nowrap ${
                isSelected
                  ? 'bg-light-primary text-light-on-primary border-light-primary'
                  : 'bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant hover:border-light-primary'
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </section>

      {/* Special Items Grid */}
      <section aria-label="特殊物品" className="flex flex-col gap-gutter-sm">
        <div className="flex items-center justify-between gap-gutter-sm min-h-[24px]">
          <h1 className="font-headline text-headline-sm text-light-on-surface">
            积分商店
          </h1>
          {toast && (
            <span
              role="status"
              className={`font-body text-body-sm whitespace-nowrap ${
                toast.isError ? 'text-light-error' : 'text-light-primary'
              }`}
            >
              {toast.msg}
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 gap-gutter-sm">
          {visibleItems.map((item) => {
            const isRedeemed = bankState.redeemedItemIds.includes(item.id);
            return (
              <article
                key={item.id}
                className="rounded-lg bg-light-surface-container-lowest border-2 border-light-outline-variant p-gutter-md flex flex-col justify-between gap-gutter-sm"
              >
                <div className="flex flex-col gap-gutter-xs">
                  <div
                    className={`w-10 h-10 rounded-md flex items-center justify-center ${item.iconContainerClass}`}
                  >
                    <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                      {item.icon}
                    </span>
                  </div>
                  <h2 className="font-body text-title-md text-light-on-surface">
                    {item.name}
                  </h2>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    {item.description}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-gutter-xs pt-gutter-xs">
                  <span className="font-mono text-mono-sm tabular-nums text-light-primary whitespace-nowrap">
                    {item.cost} 星币
                  </span>
                  <button
                    type="button"
                    disabled={isRedeemed}
                    onClick={() => handleRedeem(item.id)}
                    className={`px-gutter-sm py-gutter-xs rounded-md font-body text-label-sm transition-colors duration-state-change ease-state-change whitespace-nowrap ${
                      isRedeemed
                        ? 'bg-light-surface-container-high text-light-on-surface-variant cursor-default'
                        : 'bg-light-primary text-light-on-primary hover:bg-light-primary-container hover:text-light-on-primary-container active:scale-[0.97] cursor-pointer'
                    }`}
                  >
                    {isRedeemed ? '已兑换' : '兑换'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </main>
  );
}
