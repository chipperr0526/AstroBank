const store = require('../../utils/store');
const { STORE_ITEMS } = require('../../utils/data');
const { navigateToScreen } = require('../../utils/navigation');

const CATEGORIES = [
  { id: 'all', label: '全部' },
  { id: 'perk', label: '特权券' },
  { id: 'skin', label: '卡面皮肤' },
  { id: 'gift', label: '小礼物' },
];

Page({
  data: {
    bankState: {},
    categories: CATEGORIES,
    filter: 'all',
    visibleItems: [],
    toast: null,
    menuVisible: false,
  },

  onLoad() {
    this.toastTimer = null;
  },

  onShow() {
    this.refreshState();
  },

  onUnload() {
    if (this.toastTimer) {
      clearTimeout(this.toastTimer);
      this.toastTimer = null;
    }
  },

  refreshState() {
    const bankState = store.getState();
    const filter = this.data.filter;
    const items = filter === 'all'
      ? STORE_ITEMS
      : STORE_ITEMS.filter((item) => item.category === filter);

    this.setData({
      bankState,
      visibleItems: items.map((item) => ({
        ...item,
        isRedeemed: bankState.redeemedItemIds.includes(item.id),
      })),
    });
  },

  handleFilter(event) {
    this.setData({ filter: event.currentTarget.dataset.id });
    this.refreshState();
  },

  handleRedeem(event) {
    const itemId = event.currentTarget.dataset.id;
    const result = store.redeemItem(itemId);
    this.refreshState();
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.setData({
      toast: { message: result.message, isError: !result.ok },
    });
    this.toastTimer = setTimeout(() => {
      this.setData({ toast: null });
      this.toastTimer = null;
    }, 2400);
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
    this.refreshState();
    wx.showToast({ title: '已重置示例数据', icon: 'none' });
  },
});
