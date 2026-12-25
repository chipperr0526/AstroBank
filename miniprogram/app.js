App({
  onLaunch() {
    const store = require('./utils/store');
    const ai = require('./utils/ai');
    ai.initCloud();
    store.getState();
  },
});
