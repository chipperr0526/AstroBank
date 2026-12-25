import { STORE_ITEMS, formatCurrency } from '../data';
import type { BankState, ScreenId } from '../types';

interface MiniMenuModalProps {
  open: boolean;
  bankState: BankState;
  onClose: () => void;
  onNavigate: (screen: ScreenId) => void;
  onToggleSkin: () => void;
  onReset: () => void;
}

export function MiniMenuModal({
  open,
  bankState,
  onClose,
  onNavigate,
  onToggleSkin,
  onReset,
}: MiniMenuModalProps) {
  if (!open) return null;

  const ownedItems = STORE_ITEMS.filter((item) =>
    bankState.redeemedItemIds.includes(item.id)
  );
  const hasGoldSkin = bankState.redeemedItemIds.includes('gold-card-skin');

  return (
    <div
      className="fixed inset-0 z-40 flex items-end sm:items-center justify-center bg-[#000C2D]/45"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="星际银行菜单"
    >
      <div
        className="w-full max-w-[390px] bg-light-surface rounded-t-xl sm:rounded-xl border-2 border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md max-h-[82vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-gutter-sm">
          <div className="flex flex-col">
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              小宇的星际账户
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              虚拟卡 ··8824 · {bankState.points} 星币
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭菜单"
            className="w-9 h-9 rounded-md border-2 border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface flex items-center justify-center hover:border-light-primary cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <section className="flex flex-col gap-gutter-xs">
          <h3 className="font-body text-label-sm text-light-on-surface-variant">
            快捷页面
          </h3>
          <div className="grid grid-cols-2 gap-gutter-sm">
            {[
              { id: 'welcome' as const, label: '欢迎页', icon: 'home' },
              { id: 'bookkeep' as const, label: '语音记账', icon: 'mic' },
              { id: 'vault' as const, label: '定期金库', icon: 'savings' },
              { id: 'store' as const, label: '积分商店', icon: 'storefront' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onNavigate(item.id);
                  onClose();
                }}
                className="flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-md bg-light-surface-container-lowest border-2 border-light-outline-variant text-light-on-surface font-body text-label-sm hover:border-light-primary transition-colors cursor-pointer"
              >
                <span
                  className="material-symbols-outlined text-[18px] text-light-primary"
                  aria-hidden="true"
                >
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </section>

        {hasGoldSkin && (
          <button
            type="button"
            onClick={onToggleSkin}
            className="w-full flex items-center justify-between px-gutter-md py-gutter-sm rounded-md bg-light-secondary-container border-2 border-light-secondary text-light-on-secondary-container font-body text-label-sm cursor-pointer"
          >
            <span className="flex items-center gap-gutter-xs">
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                credit_card
              </span>
              当前卡面：{bankState.activeSkin === 'gold' ? '炫彩金卡' : '经典蓝卡'}
            </span>
            <span>切换</span>
          </button>
        )}

        <section className="flex flex-col gap-gutter-xs">
          <h3 className="font-body text-label-sm text-light-on-surface-variant">
            已兑换好礼（{ownedItems.length}）
          </h3>
          {ownedItems.length === 0 ? (
            <p className="rounded-md bg-light-surface-container-lowest border-2 border-light-outline-variant px-gutter-md py-gutter-sm font-body text-body-sm text-light-on-surface-variant">
              还没有兑换物品，去积分商店逛逛吧
            </p>
          ) : (
            <div className="flex flex-col gap-gutter-xs">
              {ownedItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between rounded-md bg-light-surface-container-lowest border-2 border-light-outline-variant px-gutter-md py-gutter-sm"
                >
                  <span className="font-body text-label-sm text-light-on-surface">
                    {item.name}
                  </span>
                  <span className="font-body text-body-sm text-light-primary">
                    {item.description}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="flex flex-col gap-gutter-xs">
          <h3 className="font-body text-label-sm text-light-on-surface-variant">
            全部流水（{bankState.transactions.length} 笔）
          </h3>
          <div className="flex flex-col gap-gutter-xs max-h-40 overflow-y-auto">
            {bankState.transactions.map((tx) => (
              <div
                key={tx.id}
                className="flex items-center justify-between rounded-md bg-light-surface-container-lowest border-2 border-light-outline-variant px-gutter-md py-gutter-sm"
              >
                <div className="min-w-0">
                  <p className="font-body text-body-md text-light-on-surface truncate">
                    {tx.title}
                  </p>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    {tx.timeLabel} · {tx.accountName}
                  </p>
                </div>
                <span
                  className={`font-mono text-mono-sm tabular-nums shrink-0 ${
                    tx.isExpense ? 'text-light-secondary' : 'text-light-primary'
                  }`}
                >
                  {tx.isExpense ? '-' : '+'}
                  {formatCurrency(tx.amount)}
                </span>
              </div>
            ))}
          </div>
        </section>

        <button
          type="button"
          onClick={() => {
            onReset();
            onClose();
          }}
          className="w-full px-gutter-md py-gutter-sm rounded-md border-2 border-light-outline-variant bg-light-surface-container-low text-light-on-surface-variant font-body text-label-sm hover:text-light-error hover:border-light-error transition-colors cursor-pointer"
        >
          重置示例数据
        </button>
      </div>
    </div>
  );
}
