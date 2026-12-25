import type { ScreenId } from '../types';

interface BottomNavProps {
  activeScreen: Exclude<ScreenId, 'welcome'>;
  onNavigate: (screen: Exclude<ScreenId, 'welcome'>) => void;
}

const NAV_ITEMS: Array<{
  id: Exclude<ScreenId, 'welcome'>;
  label: string;
  icon: string;
}> = [
  { id: 'bookkeep', label: '存取', icon: 'swap_horiz' },
  { id: 'vault', label: '金库', icon: 'savings' },
  { id: 'store', label: '商店', icon: 'storefront' },
];

export function BottomNav({ activeScreen, onNavigate }: BottomNavProps) {
  return (
    <nav
      aria-label="主导航"
      className="sticky bottom-0 w-full z-20 bg-light-surface-container-lowest border-t-2 border-light-outline-variant px-page-margin py-gutter-sm grid grid-cols-3 gap-gutter-sm sm:rounded-b-[14px]"
    >
      {NAV_ITEMS.map((item) => {
        const isActive = activeScreen === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onNavigate(item.id)}
            aria-current={isActive ? 'page' : undefined}
            className={`flex flex-col items-center justify-center gap-gutter-xs py-gutter-xs rounded-md transition-colors duration-state-change ease-state-change cursor-pointer ${
              isActive
                ? 'bg-light-surface-variant text-light-primary'
                : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            <span
              className={`material-symbols-outlined text-[20px] ${
                isActive ? 'material-symbols-filled' : ''
              }`}
              aria-hidden="true"
            >
              {item.icon}
            </span>
            <span className="font-body text-label-sm whitespace-nowrap">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
