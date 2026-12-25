import { useState } from 'react';
import { BottomNav } from './components/BottomNav';
import { MiniMenuModal } from './components/MiniMenuModal';
import { TopBar } from './components/TopBar';
import { PointsStoreScreen } from './screens/PointsStoreScreen';
import { QuickBookkeepScreen } from './screens/QuickBookkeepScreen';
import { SavingsGoalsScreen } from './screens/SavingsGoalsScreen';
import { WelcomeScreen } from './screens/WelcomeScreen';
import type { ScreenId } from './types';
import { useBankStore } from './useBankStore';

export default function App() {
  const [screen, setScreen] = useState<ScreenId>('welcome');
  const [menuOpen, setMenuOpen] = useState(false);

  const {
    state,
    totalVaultSaved,
    currentWeeklyInterest,
    recordTransaction,
    boostJar,
    createJarFromVoice,
    redeemItem,
    toggleCardSkin,
    resetDemoData,
  } = useBankStore();

  const isMainTab = screen !== 'welcome';

  return (
    <div className="min-h-screen w-full bg-light-surface-container flex justify-center sm:py-4">
      <div className="relative w-full max-w-[390px] min-h-screen sm:min-h-[820px] bg-light-surface text-light-on-surface flex flex-col sm:rounded-xl sm:border-2 sm:border-light-outline-variant sm:shadow-[0_12px_36px_rgba(32,45,81,0.12)] sm:overflow-clip">
        <TopBar
          showSubtitle={isMainTab}
          onOpenMenu={() => setMenuOpen(true)}
          onReturnWelcome={() => setScreen('welcome')}
        />

        {screen === 'welcome' && <WelcomeScreen onNavigate={setScreen} />}

        {screen === 'bookkeep' && (
          <QuickBookkeepScreen
            bankState={state}
            weeklyInterest={currentWeeklyInterest}
            onRecordTransaction={recordTransaction}
            onNavigate={setScreen}
            onOpenLedger={() => setMenuOpen(true)}
          />
        )}

        {screen === 'vault' && (
          <SavingsGoalsScreen
            bankState={state}
            totalVaultSaved={totalVaultSaved}
            onBoostJar={boostJar}
            onCreateJar={createJarFromVoice}
            onNavigate={setScreen}
          />
        )}

        {screen === 'store' && (
          <PointsStoreScreen bankState={state} onRedeem={redeemItem} />
        )}

        {isMainTab && (
          <BottomNav activeScreen={screen} onNavigate={setScreen} />
        )}

        <MiniMenuModal
          open={menuOpen}
          bankState={state}
          onClose={() => setMenuOpen(false)}
          onNavigate={setScreen}
          onToggleSkin={toggleCardSkin}
          onReset={resetDemoData}
        />
      </div>
    </div>
  );
}
