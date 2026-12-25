const store = require('../../utils/store');
const { ASSETS } = require('../../utils/data');
const { navigateToScreen } = require('../../utils/navigation');

Page({
  data: {
    piggyImage: ASSETS.jarPiggy,
    bankState: {},
    menuVisible: false,
    features: [
      {
        screen: 'bookkeep',
        icon: '🎙️',
        tone: 'tone-secondary',
        title: '语音记账',
        desc: '说一句话，自动存入银行流水',
      },
      {
        screen: 'vault',
        icon: '🐷',
        tone: 'tone-primary',
        title: '定期金库',
        desc: '攒心愿目标，每周自动领利息',
      },
      {
        screen: 'store',
        icon: '🏪',
        tone: 'tone-tertiary',
        title: '积分商店',
        desc: '用星币兑换特权券和炫彩卡面',
      },
    ],
  },

  onShow() {
    this.refreshState();
  },

  refreshState() {
    this.setData({ bankState: store.getState() });
  },

  handleNavigate(event) {
    const screen = event.currentTarget.dataset.screen || event.detail.screen;
    navigateToScreen(screen);
  },

  openMenu() {
    this.setData({ menuVisible: true });
  },

  closeMenu() {
    this.setData({ menuVisible: false });
  },

  toggleSkin() {
    store.toggleCardSkin();
    this.refreshState();
  },

  resetData() {
    store.resetDemoData();
    this.refreshState();
    wx.showToast({ title: '已重置示例数据', icon: 'none' });
  },
});
