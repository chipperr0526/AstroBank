const { STORE_ITEMS, formatCurrency } = require('../../utils/data');

Component({
  options: {
    styleIsolation: 'apply-shared',
  },
  properties: {
    visible: {
      type: Boolean,
      value: false,
    },
    bankState: {
      type: Object,
      value: {},
    },
  },
  data: {
    ownedItems: [],
    ledgerItems: [],
    hasGoldSkin: false,
    quickLinks: [
      { id: 'welcome', label: '欢迎页', icon: '🏠' },
      { id: 'bookkeep', label: '语音记账', icon: '🎙️' },
      { id: 'vault', label: '定期金库', icon: '🐷' },
      { id: 'store', label: '积分商店', icon: '🏪' },
    ],
  },
  observers: {
    bankState(state) {
      const redeemedIds = (state && state.redeemedItemIds) || [];
      const ownedItems = STORE_ITEMS
        .filter((item) => redeemedIds.includes(item.id))
        .map((item) => ({
          ...item,
          formattedCost: formatCurrency(item.cost),
        }));
      const ledgerItems = ((state && state.transactions) || []).map((tx) => ({
        ...tx,
        amountText: formatCurrency(tx.amount),
      }));
      this.setData({
        ownedItems,
        ledgerItems,
        hasGoldSkin: redeemedIds.includes('gold-card-skin'),
      });
    },
  },
  methods: {
    noop() {},
    handleClose() {
      this.triggerEvent('close');
    },
    handleNavigate(event) {
      const screen = event.currentTarget.dataset.screen;
      this.triggerEvent('close');
      this.triggerEvent('navigate', { screen });
    },
    handleToggleSkin() {
      this.triggerEvent('toggleskin');
    },
    handleReset() {
      wx.showModal({
        title: '重置示例数据',
        content: '确定清空记账记录、存钱罐和兑换记录并恢复初始状态吗？',
        confirmText: '重置',
        confirmColor: '#b31b25',
        success: (res) => {
          if (res.confirm) {
            this.triggerEvent('reset');
            this.triggerEvent('close');
          }
        },
      });
    },
  },
});
