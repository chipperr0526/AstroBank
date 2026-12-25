const store = require('../../utils/store');
const { VOICE_BOOKKEEP_SAMPLES, formatCurrency } = require('../../utils/data');
const { navigateToScreen } = require('../../utils/navigation');
const { createVoiceSimulator } = require('../../utils/voice');

Page({
  data: {
    bankState: {},
    accounts: [],
    activeAccountId: 'checking',
    activeAccount: {
      id: 'checking',
      label: '活期卡',
      cardTitle: '活期储蓄卡 ··8824',
      balance: 0,
    },
    cardBalanceText: '¥0.00',
    weeklyInterestText: '¥2.80',
    isGoldSkin: false,
    recentEntries: [],
    isListening: false,
    inputText: '',
    resultMessage: '',
    menuVisible: false,
  },

  onLoad() {
    this.voiceSimulator = createVoiceSimulator({
      samples: VOICE_BOOKKEEP_SAMPLES,
      delayMs: 1200,
    });
    this.resultTimer = null;
  },

  onShow() {
    this.refreshState();
  },

  onHide() {
    this.stopListening();
  },

  onUnload() {
    this.stopListening();
    if (this.resultTimer) {
      clearTimeout(this.resultTimer);
      this.resultTimer = null;
    }
  },

  setListening(isListening) {
    this.setData({ isListening });
  },

  refreshState(extra = {}) {
    const bankState = store.getState();
    const baseAccounts = [
      {
        id: 'checking',
        label: '活期卡',
        cardTitle: '活期储蓄卡 ··8824',
        balance: bankState.checkingBalance,
        icon: '💳',
        iconTone: 'primary',
      },
      ...bankState.jars.map((jar) => ({
        id: jar.id,
        label: jar.shortLabel,
        cardTitle: `${jar.name} · 定期`,
        balance: jar.saved,
        icon: jar.pillIcon,
        iconTone: jar.pillIconColor,
      })),
    ];

    let activeAccount = baseAccounts.find((acc) => acc.id === this.data.activeAccountId);
    if (!activeAccount) {
      activeAccount = baseAccounts[0];
    }

    const weeklyInterest = bankState.interestDoubled
      ? bankState.weeklyInterestBase * 2
      : bankState.weeklyInterestBase;

    this.setData({
      bankState,
      accounts: baseAccounts,
      activeAccountId: activeAccount.id,
      activeAccount,
      cardBalanceText: formatCurrency(activeAccount.balance),
      weeklyInterestText: formatCurrency(weeklyInterest),
      isGoldSkin: bankState.activeSkin === 'gold',
      recentEntries: bankState.transactions.slice(0, 2).map((entry) => ({
        ...entry,
        amountText: formatCurrency(entry.amount),
      })),
      ...extra,
    });
  },

  handleAccountSelect(event) {
    this.setData({ activeAccountId: event.currentTarget.dataset.id });
    this.refreshState();
  },

  handleMicToggle() {
    if (!this.voiceSimulator) return;
    if (this.data.isListening) {
      this.stopListening();
      return;
    }
    this.setData({ resultMessage: '' });
    this.voiceSimulator.start(
      (listening) => this.setListening(listening),
      (text) => this.submitTransaction(text)
    );
  },

  stopListening() {
    if (this.voiceSimulator) {
      this.voiceSimulator.stop((listening) => this.setListening(listening));
    }
  },

  submitTransaction(text) {
    const cleaned = String(text || '').trim();
    if (!cleaned) return;
    this.stopListening();
    const result = store.recordTransaction(cleaned, this.data.activeAccount.id);
    if (this.resultTimer) clearTimeout(this.resultTimer);
    this.refreshState({
      inputText: '',
      resultMessage: result.summary,
    });
    this.resultTimer = setTimeout(() => {
      this.setData({ resultMessage: '' });
      this.resultTimer = null;
    }, 3200);
  },

  handleInput(event) {
    this.setData({ inputText: event.detail.value });
  },

  handleManualSubmit() {
    this.submitTransaction(this.data.inputText);
  },

  handleSample(event) {
    this.submitTransaction(event.currentTarget.dataset.text);
  },

  openStore() {
    navigateToScreen('store');
  },

  openMenu() {
    this.setData({ menuVisible: true });
  },

  closeMenu() {
    this.setData({ menuVisible: false });
  },

  handleMenuNavigate(event) {
    navigateToScreen(event.detail.screen);
  },

  toggleSkin() {
    store.toggleCardSkin();
    this.refreshState();
  },

  resetData() {
    store.resetDemoData();
    this.refreshState({ resultMessage: '' });
    wx.showToast({ title: '已重置示例数据', icon: 'none' });
  },
});
