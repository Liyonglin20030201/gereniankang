const app = getApp()
const cloudApi = require('../../utils/cloudApi.js')
const util = require('../../utils/util.js')

Page({
  data: {
    healthPlan: {
      stepGoal: 8000,
      waterGoal: 8
    },
    todayData: null,
    stepProgress: 0,
    waterProgress: 0,
    stepCompleted: false,
    waterCompleted: false,
    presetSteps: [5000, 8000, 10000, 12000],
    presetWaters: [6, 8, 10, 12]
  },

  onLoad: function () {
    this.loadData()
  },

  onShow: function () {
    this.loadData()
  },

  loadData: async function () {
    wx.showLoading({
      title: '加载中...'
    })

    try {
      const [planResult, todayResult] = await Promise.all([
        cloudApi.getHealthPlan(),
        cloudApi.getDailyHealth(util.getToday())
      ])

      let healthPlan = { stepGoal: 8000, waterGoal: 8 }
      let todayData = null
      let stepProgress = 0
      let waterProgress = 0
      let stepCompleted = false
      let waterCompleted = false

      if (planResult.success && planResult.data) {
        healthPlan = planResult.data
      }

      if (todayResult.success && todayResult.data) {
        todayData = todayResult.data
        
        if (todayData.steps > 0 && healthPlan.stepGoal > 0) {
          stepProgress = Math.min(100, (todayData.steps / healthPlan.stepGoal) * 100)
          stepCompleted = todayData.steps >= healthPlan.stepGoal
        }
        if (todayData.waterCups > 0 && healthPlan.waterGoal > 0) {
          waterProgress = Math.min(100, (todayData.waterCups / healthPlan.waterGoal) * 100)
          waterCompleted = todayData.waterCups >= healthPlan.waterGoal
        }
      }

      this.setData({
        healthPlan,
        todayData,
        stepProgress: stepProgress.toFixed(0),
        waterProgress: waterProgress.toFixed(0),
        stepCompleted,
        waterCompleted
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

  onStepGoalInput: function (e) {
    const value = parseInt(e.detail.value) || 0
    this.setData({
      'healthPlan.stepGoal': value
    })
  },

  onWaterGoalInput: function (e) {
    const value = parseInt(e.detail.value) || 0
    this.setData({
      'healthPlan.waterGoal': value
    })
  },

  onPresetStepTap: function (e) {
    const value = e.currentTarget.dataset.value
    this.setData({
      'healthPlan.stepGoal': value
    })
  },

  onPresetWaterTap: function (e) {
    const value = e.currentTarget.dataset.value
    this.setData({
      'healthPlan.waterGoal': value
    })
  },

  onSave: async function () {
    const { healthPlan } = this.data
    
    if (healthPlan.stepGoal <= 0) {
      wx.showToast({
        title: '请输入有效的步数目标',
        icon: 'none'
      })
      return
    }
    
    if (healthPlan.waterGoal <= 0) {
      wx.showToast({
        title: '请输入有效的饮水目标',
        icon: 'none'
      })
      return
    }

    if (healthPlan.stepGoal > 50000) {
      wx.showToast({
        title: '步数目标不能超过50000步',
        icon: 'none'
      })
      return
    }
    
    if (healthPlan.waterGoal > 30) {
      wx.showToast({
        title: '饮水目标不能超过30杯',
        icon: 'none'
      })
      return
    }

    wx.showLoading({
      title: '保存中...'
    })

    try {
      const result = await cloudApi.saveHealthPlan({
        stepGoal: healthPlan.stepGoal,
        waterGoal: healthPlan.waterGoal
      })

      if (result.success) {
        wx.showToast({
          title: '保存成功',
          icon: 'success'
        })
        
        setTimeout(() => {
          wx.navigateBack()
        }, 1500)
      } else {
        throw new Error(result.errMsg)
      }
    } catch (err) {
      console.error('保存健康计划失败:', err)
      wx.showToast({
        title: '保存失败',
        icon: 'none'
      })
    }

    wx.hideLoading()
  },

  goToDailyHealth: function () {
    wx.switchTab({
      url: '/pages/dailyHealth/dailyHealth'
    })
  }
})
