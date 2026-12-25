const TAB_URLS = {
  bookkeep: '/pages/bookkeep/index',
  vault: '/pages/vault/index',
  store: '/pages/store/index',
};

function navigateToScreen(screen) {
  if (screen === 'welcome') {
    wx.reLaunch({ url: '/pages/welcome/index' });
    return;
  }
  if (TAB_URLS[screen]) {
    wx.switchTab({ url: TAB_URLS[screen] });
  }
}

module.exports = {
  navigateToScreen,
};
