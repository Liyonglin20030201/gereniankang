const app = getApp()
const cloudApi = require('../../utils/cloudApi.js')
const util = require('../../utils/util.js')

Page({
  data: {
    userInfo: null,
    todayData: null,
    healthRecord: null,
    healthPlan: null,
    stepProgress: 0,
    waterProgress: 0,
    bmiStatus: null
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
      const [todayResult, recordResult, planResult] = await Promise.all([
        cloudApi.getDailyHealth(util.getToday()),
        cloudApi.getHealthRecord(),
        cloudApi.getHealthPlan()
      ])

      let todayData = null
      let healthRecord = null
      let healthPlan = { stepGoal: 8000, waterGoal: 8 }
      let stepProgress = 0
      let waterProgress = 0
      let bmiStatus = { text: '暂无数据', color: '#999999' }

      if (todayResult.success && todayResult.data) {
        todayData = todayResult.data
      }

      if (recordResult.success && recordResult.data) {
        healthRecord = recordResult.data
        if (healthRecord.weight && healthRecord.height) {
          const bmi = util.calculateBMI(healthRecord.weight, healthRecord.height)
          bmiStatus = util.getBMIStatus(bmi)
          bmiStatus.bmi = bmi
        }
      }

      if (planResult.success && planResult.data) {
        healthPlan = planResult.data
      }

      if (todayData && healthPlan) {
        if (todayData.steps > 0 && healthPlan.stepGoal > 0) {
          stepProgress = Math.min(100, (todayData.steps / healthPlan.stepGoal) * 100)
        }
        if (todayData.waterCups > 0 && healthPlan.waterGoal > 0) {
          waterProgress = Math.min(100, (todayData.waterCups / healthPlan.waterGoal) * 100)
        }
      }

      this.setData({
        todayData,
        healthRecord,
        healthPlan,
        stepProgress: stepProgress.toFixed(0),
        waterProgress: waterProgress.toFixed(0),
        bmiStatus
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

  goToDailyHealth: function () {
    wx.switchTab({
      url: '/pages/dailyHealth/dailyHealth'
    })
  },

  goToHealthAnalysis: function () {
    wx.navigateTo({
      url: '/pages/healthAnalysis/healthAnalysis'
    })
  },

  goToHealthPlan: function () {
    wx.navigateTo({
      url: '/pages/healthPlan/healthPlan'
    })
  },

  goToHealthNews: function () {
    wx.switchTab({
      url: '/pages/healthNews/healthNews'
    })
  }
})
