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
    isSubmitting: false,
    aiHint: 'DeepSeek Flash 智能解析 · 麦克风当前为演示录入',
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
    this._destroyed = true;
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

  async submitTransaction(text) {
    const cleaned = String(text || '').trim();
    if (!cleaned || this.data.isSubmitting) return;
    this.stopListening();
    this.setData({ isSubmitting: true, resultMessage: '' });

    try {
      const result = await store.recordTransaction(cleaned, this.data.activeAccount.id);
      if (this._destroyed) return;
      const isDeepSeek = result.provider === 'deepseek-flash';
      this.refreshState({
        inputText: '',
        resultMessage: result.summary,
        aiHint: isDeepSeek
          ? '本次已由 DeepSeek Flash 智能解析'
          : 'DeepSeek Flash 云函数未就绪，本次已用本地规则解析',
      });
      if (this.resultTimer) clearTimeout(this.resultTimer);
      this.resultTimer = setTimeout(() => {
        if (this._destroyed) return;
        this.setData({
          resultMessage: '',
          aiHint: 'DeepSeek Flash 智能解析 · 麦克风当前为演示录入',
        });
        this.resultTimer = null;
      }, 4500);
    } catch (err) {
      if (!this._destroyed) {
        wx.showToast({ title: '记账失败，请稍后重试', icon: 'none' });
      }
    } finally {
      if (!this._destroyed) this.setData({ isSubmitting: false });
    }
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
