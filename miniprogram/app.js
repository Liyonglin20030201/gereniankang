App({
  globalData: {
    userInfo: null,
    openid: null,
    isLoggedIn: false,
    openidReady: false,
    openidPromise: null
  },

  onLaunch: async function () {
    if (!wx.cloud) {
      console.error('请使用 2.2.3 或以上的基础库以使用云能力');
    } else {
      wx.cloud.init({
        env: 'your-cloud-env-id',
        traceUser: true
      });
    }

    this.checkLoginStatus();
    this.globalData.openidPromise = this.getOpenidSilently();
  },

  checkLoginStatus: function () {
    const userInfo = wx.getStorageSync('userInfo');
    const openid = wx.getStorageSync('openid');
    
    if (userInfo && openid) {
      this.globalData.userInfo = userInfo;
      this.globalData.openid = openid;
      this.globalData.isLoggedIn = true;
      this.globalData.openidReady = true;
    }
  },

  getOpenidSilently: async function () {
    if (this.globalData.openid) {
      this.globalData.openidReady = true;
      return this.globalData.openid;
    }

    try {
      const result = await wx.cloud.callFunction({
        name: 'login',
        data: {}
      });

      if (result.result && result.result.openid) {
        this.globalData.openid = result.result.openid;
        this.globalData.openidReady = true;
        wx.setStorageSync('openid', result.result.openid);
        return result.result.openid;
      }
    } catch (err) {
      console.error('静默获取openid失败:', err);
    }

    return null;
  },

  waitForOpenid: async function () {
    if (this.globalData.openidReady) {
      return this.globalData.openid;
    }

    try {
      if (this.globalData.openidPromise) {
        const openid = await this.globalData.openidPromise;
        if (openid) {
          return openid;
        }
      }

      const result = await wx.cloud.callFunction({
        name: 'login',
        data: {}
      });

      if (result.result && result.result.openid) {
        this.globalData.openid = result.result.openid;
        this.globalData.openidReady = true;
        wx.setStorageSync('openid', result.result.openid);
        return result.result.openid;
      }
    } catch (err) {
      console.error('等待openid失败:', err);
    }

    return null;
  },

  login: function (userInfo, openid) {
    this.globalData.userInfo = userInfo;
    this.globalData.openid = openid;
    this.globalData.isLoggedIn = true;
    this.globalData.openidReady = true;
    
    wx.setStorageSync('userInfo', userInfo);
    wx.setStorageSync('openid', openid);
  },

  logout: function () {
    this.globalData.userInfo = null;
    this.globalData.openid = null;
    this.globalData.isLoggedIn = false;
    this.globalData.openidReady = false;
    this.globalData.openidPromise = null;
    
    wx.removeStorageSync('userInfo');
    wx.removeStorageSync('openid');
  }
});
