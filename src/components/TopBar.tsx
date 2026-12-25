interface TopBarProps {
  showSubtitle?: boolean;
  onOpenMenu: () => void;
  onReturnWelcome?: () => void;
}

export function TopBar({
  showSubtitle = false,
  onOpenMenu,
  onReturnWelcome,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-20 bg-light-surface border-b-2 border-light-outline-variant px-page-margin py-gutter-md flex items-center justify-between gap-gutter-sm sm:rounded-t-[14px]">
      <button
        type="button"
        onClick={onReturnWelcome}
        className="flex items-center gap-gutter-sm text-left min-w-0 cursor-pointer"
        aria-label="返回欢迎页"
      >
        <div className="w-8 h-8 rounded-md bg-light-primary text-light-on-primary flex items-center justify-center border-2 border-light-primary shrink-0">
          <span
            className="material-symbols-outlined material-symbols-filled text-[18px]"
            aria-hidden="true"
          >
            account_balance
          </span>
        </div>
        {showSubtitle ? (
          <div className="flex flex-col min-w-0">
            <span className="font-headline text-headline-sm text-light-on-surface leading-none truncate">
              星际银行
            </span>
            <span className="font-body text-body-sm text-light-on-surface-variant truncate">
              小宇 · 虚拟卡 ··8824
            </span>
          </div>
        ) : (
          <span className="font-headline text-headline-sm text-light-on-surface leading-none whitespace-nowrap">
            星际银行
          </span>
        )}
      </button>

      {/* WeChat Mini Program Capsule */}
      <div
        className="inline-flex items-center rounded-full bg-light-surface-container-lowest border-2 border-light-outline-variant px-gutter-xs py-0.5 shrink-0"
        aria-label="小程序菜单"
      >
        <button
          type="button"
          onClick={onOpenMenu}
          aria-label="打开银行菜单"
          className="w-7 h-7 flex items-center justify-center rounded-full text-light-on-surface hover:bg-light-surface-container-low transition-colors cursor-pointer"
        >
          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
            more_horiz
          </span>
        </button>
        <span className="w-[1px] h-3.5 bg-light-outline-variant" aria-hidden="true" />
        <button
          type="button"
          onClick={onReturnWelcome || onOpenMenu}
          aria-label="回到首页"
          className="w-7 h-7 flex items-center justify-center rounded-full text-light-on-surface hover:bg-light-surface-container-low transition-colors cursor-pointer"
        >
          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
            adjust
          </span>
        </button>
      </div>
    </header>
  );
}
