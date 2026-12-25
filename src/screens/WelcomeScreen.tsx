import { ASSETS } from '../data';
import { SafeImage } from '../components/SafeImage';
import type { ScreenId } from '../types';

interface WelcomeScreenProps {
  onNavigate: (screen: Exclude<ScreenId, 'welcome'>) => void;
}

const FEATURES: Array<{
  screen: Exclude<ScreenId, 'welcome'>;
  icon: string;
  iconClass: string;
  title: string;
  desc: string;
}> = [
  {
    screen: 'bookkeep',
    icon: 'mic',
    iconClass: 'bg-light-secondary-container text-light-on-secondary-container',
    title: '语音记账',
    desc: '说一句话，自动存入银行流水',
  },
  {
    screen: 'vault',
    icon: 'savings',
    iconClass: 'bg-light-primary-container text-light-on-primary-container',
    title: '定期金库',
    desc: '攒心愿目标，每周自动领利息',
  },
  {
    screen: 'store',
    icon: 'storefront',
    iconClass: 'bg-light-tertiary-container text-light-on-tertiary-container',
    title: '积分商店',
    desc: '用星币兑换特权券和炫彩卡面',
  },
];

export function WelcomeScreen({ onNavigate }: WelcomeScreenProps) {
  return (
    <main className="flex-1 px-page-margin py-gutter-lg flex flex-col justify-between gap-gutter-lg">
      {/* Hero Banner */}
      <section className="rounded-lg bg-light-primary text-light-on-primary border-2 border-light-primary p-gutter-lg flex flex-col items-center text-center gap-gutter-md">
        <SafeImage
          src={ASSETS.jarPiggy}
          alt="宇航员存钱罐"
          fallbackIcon="savings"
          className="w-28 h-28 rounded-lg object-cover border-2 border-light-primary-container shrink-0"
        />
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-display-lg-mobile text-light-on-primary [text-wrap:balance]">
            欢迎来到星际银行
          </h1>
          <p className="font-body text-body-md text-light-on-primary">
            开口就能记账，存钱还能赚星币换好礼
          </p>
        </div>
      </section>

      {/* 3 Key Features */}
      <section aria-label="银行功能" className="flex flex-col gap-gutter-sm">
        {FEATURES.map((feature) => (
          <button
            key={feature.screen}
            type="button"
            onClick={() => onNavigate(feature.screen)}
            className="w-full text-left rounded-lg bg-light-surface-container-lowest border-2 border-light-outline-variant p-gutter-md flex items-center gap-gutter-md hover:border-light-primary transition-colors duration-state-change ease-state-change cursor-pointer"
          >
            <div
              className={`w-10 h-10 rounded-md flex items-center justify-center shrink-0 ${feature.iconClass}`}
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                {feature.icon}
              </span>
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="font-body text-title-md text-light-on-surface">
                {feature.title}
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                {feature.desc}
              </p>
            </div>
          </button>
        ))}
      </section>

      {/* Enter Bank CTA */}
      <button
        type="button"
        onClick={() => onNavigate('bookkeep')}
        className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded-md bg-light-primary text-light-on-primary border-2 border-light-primary font-body text-label-lg transition-colors duration-state-change ease-state-change hover:bg-light-primary-container hover:text-light-on-primary-container active:scale-[0.99] cursor-pointer"
      >
        <span>进入我的银行</span>
        <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
          arrow_forward
        </span>
      </button>
    </main>
  );
}
