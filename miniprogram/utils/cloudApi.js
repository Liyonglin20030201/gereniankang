const app = getApp()

const callCloudFunction = async (name, data = {}) => {
  const openid = await app.waitForOpenid()
  
  if (!openid && name !== 'login') {
    console.error('未获取到openid，无法调用云函数:', name)
    return { 
      success: false, 
      errMsg: '登录状态异常，请重新授权登录',
      needLogin: true
    }
  }

  try {
    const result = await wx.cloud.callFunction({
      name: name,
      data: data
    })
    return result.result
  } catch (err) {
    console.error(`云函数 ${name} 调用失败:`, err)
    wx.showToast({
      title: '网络错误，请稍后重试',
      icon: 'none'
    })
    return { success: false, errMsg: err.message }
  }
}

const login = async () => {
  return callCloudFunction('login')
}

const getHealthRecord = async () => {
  return callCloudFunction('healthRecord', {
    action: 'get'
  })
}

const saveHealthRecord = async (data) => {
  return callCloudFunction('healthRecord', {
    action: 'save',
    data: data
  })
}

const getDailyHealth = async (date) => {
  return callCloudFunction('dailyHealth', {
    action: 'get',
    date: date
  })
}

const saveDailyHealth = async (data) => {
  return callCloudFunction('dailyHealth', {
    action: 'save',
    data: data
  })
}

const getDailyHealthHistory = async (page = 1, pageSize = 30) => {
  return callCloudFunction('dailyHealth', {
    action: 'getHistory',
    page: page,
    pageSize: pageSize
  })
}

const getHealthPlan = async () => {
  return callCloudFunction('healthPlan', {
    action: 'get'
  })
}

const saveHealthPlan = async (data) => {
  return callCloudFunction('healthPlan', {
    action: 'save',
    data: data
  })
}

const getHealthNewsList = async (page = 1, pageSize = 10) => {
  return callCloudFunction('healthNews', {
    action: 'getList',
    page: page,
    pageSize: pageSize
  })
}

const getHealthNewsDetail = async (id) => {
  return callCloudFunction('healthNews', {
    action: 'getDetail',
    id: id
  })
}

const clearAllUserData = async () => {
  const results = await Promise.all([
    callCloudFunction('healthRecord', { action: 'delete' }),
    callCloudFunction('dailyHealth', { action: 'deleteAll' }),
    callCloudFunction('healthPlan', { action: 'delete' })
  ])
  
  const allSuccess = results.every(result => result && result.success)
  return { success: allSuccess, results: results }
}

module.exports = {
  login,
  getHealthRecord,
  saveHealthRecord,
  getDailyHealth,
  saveDailyHealth,
  getDailyHealthHistory,
  getHealthPlan,
  saveHealthPlan,
  getHealthNewsList,
  getHealthNewsDetail,
  clearAllUserData
}
