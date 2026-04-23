const app = getApp()
const cloudApi = require('../../utils/cloudApi.js')
const util = require('../../utils/util.js')

Page({
  data: {
    selectedDate: util.getToday(),
    todayData: {
      steps: 0,
      sleepHours: 0,
      heartRate: 0,
      waterCups: 0,
      weight: null
    },
    healthPlan: {
      stepGoal: 8000,
      waterGoal: 8
    },
    stepProgress: 0,
    waterProgress: 0,
    historyList: [],
    showDatePicker: false,
    minDate: null,
    maxDate: null
  },

  onLoad: function () {
    const today = new Date()
    const oneMonthAgo = new Date()
    oneMonthAgo.setMonth(today.getMonth() - 1)
    
    this.setData({
      minDate: oneMonthAgo.getTime(),
      maxDate: today.getTime()
    })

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
      const [todayResult, planResult, historyResult] = await Promise.all([
        cloudApi.getDailyHealth(this.data.selectedDate),
        cloudApi.getHealthPlan(),
        cloudApi.getDailyHealthHistory(1, 7)
      ])

      let todayData = {
        steps: 0,
        sleepHours: 0,
        heartRate: 0,
        waterCups: 0,
        weight: null
      }
      let healthPlan = { stepGoal: 8000, waterGoal: 8 }
      let stepProgress = 0
      let waterProgress = 0

      if (todayResult.success && todayResult.data) {
        todayData = todayResult.data
      }

      if (planResult.success && planResult.data) {
        healthPlan = planResult.data
      }

      if (todayData.steps > 0 && healthPlan.stepGoal > 0) {
        stepProgress = Math.min(100, (todayData.steps / healthPlan.stepGoal) * 100)
      }
      if (todayData.waterCups > 0 && healthPlan.waterGoal > 0) {
        waterProgress = Math.min(100, (todayData.waterCups / healthPlan.waterGoal) * 100)
      }

      let historyList = []
      if (historyResult.success && historyResult.data) {
        historyList = historyResult.data.map(item => ({
          ...item,
          date: item.date,
          stepCompleted: item.steps >= healthPlan.stepGoal,
          waterCompleted: item.waterCups >= healthPlan.waterGoal
        }))
      }

      this.setData({
        todayData,
        healthPlan,
        stepProgress: stepProgress.toFixed(0),
        waterProgress: waterProgress.toFixed(0),
        historyList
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

  onDateTap: function () {
    this.setData({
      showDatePicker: true
    })
  },

  onDateChange: function (e) {
    const date = e.detail.value
    this.setData({
      selectedDate: date,
      showDatePicker: false
    })
    this.loadData()
  },

  onDateCancel: function () {
    this.setData({
      showDatePicker: false
    })
  },

  onStepsInput: function (e) {
    const value = parseInt(e.detail.value) || 0
    this.setData({
      'todayData.steps': value
    })
    this.updateProgress()
  },

  onSleepHoursInput: function (e) {
    const value = parseFloat(e.detail.value) || 0
    this.setData({
      'todayData.sleepHours': value
    })
  },

  onHeartRateInput: function (e) {
    const value = parseInt(e.detail.value) || 0
    this.setData({
      'todayData.heartRate': value
    })
  },

  onWaterCupsInput: function (e) {
    const value = parseInt(e.detail.value) || 0
    this.setData({
      'todayData.waterCups': value
    })
    this.updateProgress()
  },

  onWeightInput: function (e) {
    const value = parseFloat(e.detail.value) || null
    this.setData({
      'todayData.weight': value
    })
  },

  updateProgress: function () {
    const { todayData, healthPlan } = this.data
    
    let stepProgress = 0
    let waterProgress = 0

    if (todayData.steps > 0 && healthPlan.stepGoal > 0) {
      stepProgress = Math.min(100, (todayData.steps / healthPlan.stepGoal) * 100)
    }
    if (todayData.waterCups > 0 && healthPlan.waterGoal > 0) {
      waterProgress = Math.min(100, (todayData.waterCups / healthPlan.waterGoal) * 100)
    }

    this.setData({
      stepProgress: stepProgress.toFixed(0),
      waterProgress: waterProgress.toFixed(0)
    })
  },

  addWater: function () {
    const current = this.data.todayData.waterCups
    this.setData({
      'todayData.waterCups': current + 1
    })
    this.updateProgress()
  },

  removeWater: function () {
    const current = this.data.todayData.waterCups
    if (current > 0) {
      this.setData({
        'todayData.waterCups': current - 1
      })
      this.updateProgress()
    }
  },

  addSteps: function () {
    const current = this.data.todayData.steps
    this.setData({
      'todayData.steps': current + 1000
    })
    this.updateProgress()
  },

  removeSteps: function () {
    const current = this.data.todayData.steps
    if (current >= 1000) {
      this.setData({
        'todayData.steps': current - 1000
      })
      this.updateProgress()
    }
  },

  onSave: async function () {
    const { todayData, selectedDate } = this.data
    
    wx.showLoading({
      title: '保存中...'
    })

    try {
      const result = await cloudApi.saveDailyHealth({
        date: selectedDate,
        steps: todayData.steps,
        sleepHours: todayData.sleepHours,
        heartRate: todayData.heartRate,
        waterCups: todayData.waterCups,
        weight: todayData.weight
      })

      if (result.success) {
        wx.showToast({
          title: '保存成功',
          icon: 'success'
        })
      } else {
        throw new Error(result.errMsg)
      }
    } catch (err) {
      console.error('保存数据失败:', err)
      wx.showToast({
        title: '保存失败',
        icon: 'none'
      })
    }

    wx.hideLoading()
  }
})
