const app = getApp()
const cloudApi = require('../../utils/cloudApi.js')
const util = require('../../utils/util.js')

Page({
  data: {
    healthRecord: null,
    bmi: null,
    bmiStatus: null,
    bmiIndicatorPosition: 0,
    weightHistory: [],
    bmiScale: [
      { label: '偏瘦', min: 0, max: 18.5, color: '#FF9800' },
      { label: '正常', min: 18.5, max: 24, color: '#4CAF50' },
      { label: '偏胖', min: 24, max: 28, color: '#FF9800' },
      { label: '肥胖', min: 28, max: 50, color: '#F44336' }
    ],
    weightTrend: null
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
      const [recordResult, historyResult] = await Promise.all([
        cloudApi.getHealthRecord(),
        cloudApi.getDailyHealthHistory(1, 30)
      ])

      let healthRecord = null
      let bmi = null
      let bmiStatus = { text: '暂无数据', color: '#999999' }
      let weightHistory = []
      let weightTrend = null

      if (recordResult.success && recordResult.data) {
        healthRecord = recordResult.data
        
        if (healthRecord.weight && healthRecord.height) {
          bmi = util.calculateBMI(healthRecord.weight, healthRecord.height)
          bmiStatus = util.getBMIStatus(bmi)
          bmiStatus.bmi = bmi
        }
      }

      if (historyResult.success && historyResult.data) {
        weightHistory = historyResult.data
          .filter(item => item.weight !== null)
          .sort((a, b) => a.date.localeCompare(b.date))
        
        if (weightHistory.length >= 2) {
          const firstWeight = weightHistory[0].weight
          const lastWeight = weightHistory[weightHistory.length - 1].weight
          const difference = lastWeight - firstWeight
          
          if (Math.abs(difference) > 0.1) {
            weightTrend = {
              value: difference > 0 ? `+${difference.toFixed(1)}` : difference.toFixed(1),
              direction: difference > 0 ? 'up' : 'down',
              label: difference > 0 ? '上升' : '下降'
            }
          }
        }
      }

      let bmiIndicatorPosition = 0
      if (bmi) {
        const bmiNum = parseFloat(bmi)
        if (bmiNum <= 18.5) {
          bmiIndicatorPosition = (bmiNum / 18.5) * 25
        } else if (bmiNum < 24) {
          bmiIndicatorPosition = 25 + ((bmiNum - 18.5) / 5.5) * 25
        } else if (bmiNum < 28) {
          bmiIndicatorPosition = 50 + ((bmiNum - 24) / 4) * 25
        } else {
          bmiIndicatorPosition = Math.min(100, 75 + ((bmiNum - 28) / 22) * 25)
        }
      }

      this.setData({
        healthRecord,
        bmi,
        bmiStatus,
        bmiIndicatorPosition: Math.round(bmiIndicatorPosition),
        weightHistory,
        weightTrend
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

  getBmiIndicatorPosition: function () {
    if (!this.data.bmi) return 0
    
    const bmi = parseFloat(this.data.bmi)
    const totalRange = 50
    
    if (bmi <= 18.5) {
      return (bmi / 18.5) * 25
    } else if (bmi < 24) {
      return 25 + ((bmi - 18.5) / 5.5) * 25
    } else if (bmi < 28) {
      return 50 + ((bmi - 24) / 4) * 25
    } else {
      return Math.min(100, 75 + ((bmi - 28) / 22) * 25)
    }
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
  }
})
