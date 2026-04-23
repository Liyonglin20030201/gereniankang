const app = getApp()
const cloudApi = require('../../utils/cloudApi.js')

Page({
  data: {
    canIUseGetUserProfile: false,
    userInfo: null,
    isLoggedIn: false
  },

  onLoad: function () {
    if (wx.getUserProfile) {
      this.setData({
        canIUseGetUserProfile: true
      })
    }

    this.checkLoginStatus()
  },

  checkLoginStatus: function () {
    if (app.globalData.isLoggedIn) {
      this.setData({
        userInfo: app.globalData.userInfo,
        isLoggedIn: true
      })
      this.redirectToHome()
    }
  },

  getUserProfile: function () {
    wx.getUserProfile({
      desc: '用于完善用户资料',
      success: (res) => {
        this.handleLogin(res.userInfo)
      },
      fail: (err) => {
        console.error('获取用户信息失败:', err)
        wx.showToast({
          title: '授权失败，请重试',
          icon: 'none'
        })
      }
    })
  },

  handleLogin: async function (userInfo) {
    wx.showLoading({
      title: '登录中...',
      mask: true
    })

    try {
      const result = await cloudApi.login()
      
      if (result.success) {
        app.login(userInfo, result.openid)
        
        this.setData({
          userInfo: userInfo,
          isLoggedIn: true
        })

        wx.hideLoading()
        wx.showToast({
          title: '登录成功',
          icon: 'success'
        })

        setTimeout(() => {
          this.redirectToHome()
        }, 1500)
      } else {
        throw new Error(result.errMsg)
      }
    } catch (err) {
      wx.hideLoading()
      console.error('登录失败:', err)
      wx.showToast({
        title: '登录失败，请重试',
        icon: 'none'
      })
    }
  },

  redirectToHome: function () {
    wx.switchTab({
      url: '/pages/index/index'
    })
  }
})
