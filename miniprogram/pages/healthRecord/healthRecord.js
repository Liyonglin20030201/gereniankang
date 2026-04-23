const app = getApp()
const cloudApi = require('../../utils/cloudApi.js')
const util = require('../../utils/util.js')

Page({
  data: {
    healthRecord: {
      height: '',
      weight: '',
      bloodType: '',
      allergies: [],
      medicalHistory: ''
    },
    bloodTypeOptions: ['A', 'B', 'AB', 'O', '未知'],
    allergyOptions: ['花粉', '海鲜', '牛奶', '坚果', '药物', '其他'],
    selectedAllergies: [],
    showBloodTypePicker: false,
    bmiStatus: null
  },

  onLoad: function () {
    this.loadHealthRecord()
  },

  loadHealthRecord: async function () {
    wx.showLoading({
      title: '加载中...'
    })

    try {
      const result = await cloudApi.getHealthRecord()
      
      if (result.success && result.data) {
        const record = result.data
        this.setData({
          healthRecord: {
            height: record.height || '',
            weight: record.weight || '',
            bloodType: record.bloodType || '',
            allergies: record.allergies || [],
            medicalHistory: record.medicalHistory || ''
          },
          selectedAllergies: record.allergies || []
        })
        this.calculateBMI()
      }
    } catch (err) {
      console.error('加载健康档案失败:', err)
      wx.showToast({
        title: '加载失败',
        icon: 'none'
      })
    }

    wx.hideLoading()
  },

  onHeightInput: function (e) {
    const value = e.detail.value
    this.setData({
      'healthRecord.height': value
    })
    this.calculateBMI()
  },

  onWeightInput: function (e) {
    const value = e.detail.value
    this.setData({
      'healthRecord.weight': value
    })
    this.calculateBMI()
  },

  onBloodTypeTap: function () {
    this.setData({
      showBloodTypePicker: true
    })
  },

  onBloodTypeChange: function (e) {
    const index = e.detail.value
    this.setData({
      'healthRecord.bloodType': this.data.bloodTypeOptions[index],
      showBloodTypePicker: false
    })
  },

  onBloodTypeCancel: function () {
    this.setData({
      showBloodTypePicker: false
    })
  },

  onAllergyChange: function (e) {
    const values = e.detail.value
    const selectedAllergies = values.map(index => this.data.allergyOptions[index])
    
    this.setData({
      selectedAllergies: selectedAllergies,
      'healthRecord.allergies': selectedAllergies
    })
  },

  onMedicalHistoryInput: function (e) {
    const value = e.detail.value
    this.setData({
      'healthRecord.medicalHistory': value
    })
  },

  calculateBMI: function () {
    const { height, weight } = this.data.healthRecord
    
    if (!height || !weight || height <= 0) {
      this.setData({
        bmiStatus: null
      })
      return
    }

    const bmi = util.calculateBMI(parseFloat(weight), parseFloat(height))
    const bmiStatus = util.getBMIStatus(bmi)
    bmiStatus.bmi = bmi
    
    this.setData({
      bmiStatus: bmiStatus
    })
  },

  onSave: async function () {
    const { healthRecord } = this.data
    
    if (!healthRecord.height || !healthRecord.weight) {
      wx.showToast({
        title: '请填写身高和体重',
        icon: 'none'
      })
      return
    }

    const height = parseFloat(healthRecord.height)
    const weight = parseFloat(healthRecord.weight)
    
    if (height <= 0 || height > 250) {
      wx.showToast({
        title: '请输入有效的身高',
        icon: 'none'
      })
      return
    }
    
    if (weight <= 0 || weight > 300) {
      wx.showToast({
        title: '请输入有效的体重',
        icon: 'none'
      })
      return
    }

    wx.showLoading({
      title: '保存中...'
    })

    try {
      const result = await cloudApi.saveHealthRecord({
        height: height,
        weight: weight,
        bloodType: healthRecord.bloodType,
        allergies: healthRecord.allergies,
        medicalHistory: healthRecord.medicalHistory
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
      console.error('保存健康档案失败:', err)
      wx.showToast({
        title: '保存失败',
        icon: 'none'
      })
    }

    wx.hideLoading()
  }
})
