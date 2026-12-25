const store = require('../../utils/store');
const {
  VOICE_GOAL_SAMPLES,
  formatCurrency,
  formatJarCurrency,
} = require('../../utils/data');
const { navigateToScreen } = require('../../utils/navigation');
const { createVoiceSimulator } = require('../../utils/voice');

Page({
  data: {
    bankState: {},
    totalVaultSavedText: '¥0.00',
    jarsView: [],
    toastMessage: '',
    panelOpen: false,
    isListening: false,
    goalInput: '',
    voiceResult: '',
    menuVisible: false,
  },

  onLoad() {
    this.voiceSimulator = createVoiceSimulator({
      samples: VOICE_GOAL_SAMPLES,
      delayMs: 1400,
    });
    this.toastTimer = null;
  },

  onShow() {
    this.refreshState();
  },

  onHide() {
    this.stopListening();
  },

  onUnload() {
    this.stopListening();
    if (this.toastTimer) {
      clearTimeout(this.toastTimer);
      this.toastTimer = null;
    }
  },

  setListening(isListening) {
    this.setData({ isListening });
  },

  refreshState(extra = {}) {
    const bankState = store.getState();
    const totalSaved = bankState.jars.reduce((sum, jar) => sum + jar.saved, 0);
    const jarsView = bankState.jars.map((jar) => {
      const pct = Math.min(100, Math.round((jar.saved / Math.max(1, jar.target)) * 100));
      const isComplete = jar.saved >= jar.target;
      return {
        ...jar,
        pct,
        isComplete,
        savedText: formatJarCurrency(jar.saved),
        targetText: formatJarCurrency(jar.target),
        percentClass: isComplete ? 'success-text' : jar.barTone === 'accent' ? 'accent-text' : 'primary-text',
        barClass: isComplete ? 'bar-success' : jar.barTone === 'accent' ? 'bar-accent' : 'bar-primary',
      };
    });

    this.setData({
      bankState,
      totalVaultSavedText: formatCurrency(totalSaved),
      jarsView,
      ...extra,
    });
  },

  showToast(message) {
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.setData({ toastMessage: message });
    this.toastTimer = setTimeout(() => {
      this.setData({ toastMessage: '' });
      this.toastTimer = null;
    }, 2400);
  },

  handleBoost(event) {
    const jarId = event.currentTarget.dataset.id;
    const result = store.boostJar(jarId, 10);
    if (result.added > 0) {
      this.refreshState();
      this.showToast(`存钱成功 +${result.earned} 星币`);
    }
  },

  handleOpenPanelAndListen() {
    this.setData({ panelOpen: true, voiceResult: '' });
    this.startGoalVoice();
  },

  handleClosePanel() {
    this.stopListening();
    this.setData({ panelOpen: false, voiceResult: '' });
  },

  handlePanelMicToggle() {
    if (this.data.isListening) {
      this.stopListening();
    } else {
      this.startGoalVoice();
    }
  },

  startGoalVoice() {
    if (!this.voiceSimulator) return;
    this.setData({ voiceResult: '' });
    this.voiceSimulator.start(
      (listening) => this.setListening(listening),
      (text) => this.submitGoal(text)
    );
  },

  stopListening() {
    if (this.voiceSimulator) {
      this.voiceSimulator.stop((listening) => this.setListening(listening));
    }
  },

  handleGoalInput(event) {
    this.setData({ goalInput: event.detail.value });
  },

  handleManualGoal() {
    this.submitGoal(this.data.goalInput);
  },

  handleGoalSample(event) {
    this.submitGoal(event.currentTarget.dataset.text);
  },

  submitGoal(text) {
    const cleaned = String(text || '').trim();
    if (!cleaned) return;
    this.stopListening();
    const created = store.createJarFromVoice(cleaned);
    this.refreshState({
      panelOpen: true,
      goalInput: '',
      voiceResult: `识别：“${cleaned}” → 已创建 ${created.name} (¥${created.target}) +${created.pointsEarned} 星币`,
    });
    this.showToast(`开启目标 +${created.pointsEarned} 星币`);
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
    this.refreshState({ voiceResult: '', goalInput: '' });
    wx.showToast({ title: '已重置示例数据', icon: 'none' });
  },
});
