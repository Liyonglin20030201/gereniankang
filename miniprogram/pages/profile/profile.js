const app = getApp()
const cloudApi = require('../../utils/cloudApi.js')

Page({
  data: {
    userInfo: null,
    healthRecord: null,
    healthPlan: null,
    showClearConfirm: false
  },

  onLoad: function () {
    this.checkLogin()
  },

  onShow: function () {
    if (app.globalData.isLoggedIn) {
      this.loadData()
    }
  },

  checkLogin: function () {
    if (!app.globalData.isLoggedIn) {
      wx.redirectTo({
        url: '/pages/login/login'
      })
      return
    }
    
    this.setData({
      userInfo: app.globalData.userInfo
    })
    
    this.loadData()
  },

  loadData: async function () {
    wx.showLoading({
      title: '加载中...'
    })

    try {
      const [recordResult, planResult] = await Promise.all([
        cloudApi.getHealthRecord(),
        cloudApi.getHealthPlan()
      ])

      let healthRecord = null
      let healthPlan = { stepGoal: 8000, waterGoal: 8 }

      if (recordResult.success && recordResult.data) {
        healthRecord = recordResult.data
      }

      if (planResult.success && planResult.data) {
        healthPlan = planResult.data
      }

      this.setData({
        healthRecord,
        healthPlan
      })

    } catch (err) {
      console.error('加载数据失败:', err)
      wx.showToast({
        title: '加载失败',
        icon: 'none'
      })
    }

    wx.hideLoading()
  },

  goToHealthRecord: function () {
    wx.navigateTo({
      url: '/pages/healthRecord/healthRecord'
    })
  },

  goToHealthPlan: function () {
    wx.navigateTo({
      url: '/pages/healthPlan/healthPlan'
    })
  },

  goToHealthAnalysis: function () {
    wx.navigateTo({
      url: '/pages/healthAnalysis/healthAnalysis'
    })
  },

  onLogout: function () {
    wx.showModal({
      title: '退出登录',
      content: '确定要退出登录吗？',
      confirmColor: '#4CAF50',
      success: (res) => {
        if (res.confirm) {
          app.logout()
          wx.redirectTo({
            url: '/pages/login/login'
          })
        }
      }
    })
  },

  onClearData: function () {
    this.setData({
      showClearConfirm: true
    })
  },

  onClearConfirm: function () {
    this.setData({
      showClearConfirm: false
    })

    wx.showModal({
      title: '确认清空数据',
      content: '此操作将删除您所有的健康数据（健康档案、每日数据、健康计划），且不可恢复。确定要继续吗？',
      confirmColor: '#F44336',
      confirmText: '确认删除',
      success: (res) => {
        if (res.confirm) {
          this.doClearData()
        }
      }
    })
  },

  onClearCancel: function () {
    this.setData({
      showClearConfirm: false
    })
  },

  doClearData: async function () {
    wx.showLoading({
      title: '正在清空...',
      mask: true
    })

    try {
      const result = await cloudApi.clearAllUserData()
      
      if (result.success) {
        wx.showToast({
          title: '数据已清空',
          icon: 'success'
        })
        
        this.setData({
          healthRecord: null,
          healthPlan: { stepGoal: 8000, waterGoal: 8 }
        })
        
        setTimeout(() => {
          this.loadData()
        }, 1500)
      } else {
        throw new Error('部分数据删除失败')
      }
    } catch (err) {
      console.error('清空数据失败:', err)
      wx.showToast({
        title: '清空失败，请重试',
        icon: 'none'
      })
    }

    wx.hideLoading()
  },

  onShareAppMessage: function () {
    return {
      title: '个人健康管理，记录健康生活每一天',
      path: '/pages/index/index'
    }
  }
})
