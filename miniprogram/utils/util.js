const formatTime = date => {
  const year = date.getFullYear()
  const month = date.getMonth() + 1
  const day = date.getDate()
  const hour = date.getHours()
  const minute = date.getMinutes()
  const second = date.getSeconds()

  return `${[year, month, day].map(formatNumber).join('/')} ${[hour, minute, second].map(formatNumber).join(':')}`
}

const formatDate = date => {
  const year = date.getFullYear()
  const month = date.getMonth() + 1
  const day = date.getDate()

  return `${[year, month, day].map(formatNumber).join('-')}`
}

const formatNumber = n => {
  n = n.toString()
  return n[1] ? n : `0${n}`
}

const getToday = () => {
  return formatDate(new Date())
}

const getYesterday = () => {
  const yesterday = new Date()
  yesterday.setDate(yesterday.getDate() - 1)
  return formatDate(yesterday)
}

const calculateBMI = (weight, height) => {
  if (!weight || !height || height <= 0) {
    return null
  }
  const heightInMeter = height / 100
  return (weight / (heightInMeter * heightInMeter)).toFixed(1)
}

const getBMIStatus = (bmi) => {
  if (!bmi) {
    return { text: '暂无数据', color: '#999999' }
  }
  
  const bmiNum = parseFloat(bmi)
  
  if (bmiNum < 18.5) {
    return { text: '偏瘦', color: '#FF9800' }
  } else if (bmiNum >= 18.5 && bmiNum < 24) {
    return { text: '正常', color: '#4CAF50' }
  } else if (bmiNum >= 24 && bmiNum < 28) {
    return { text: '偏胖', color: '#FF9800' }
  } else {
    return { text: '肥胖', color: '#F44336' }
  }
}

const checkGoalCompletion = (actual, target) => {
  if (!actual || !target || target <= 0) {
    return { completed: false, percentage: 0 }
  }
  
  const percentage = Math.min(100, (actual / target) * 100)
  return {
    completed: actual >= target,
    percentage: percentage.toFixed(0)
  }
}

module.exports = {
  formatTime,
  formatDate,
  formatNumber,
  getToday,
  getYesterday,
  calculateBMI,
  getBMIStatus,
  checkGoalCompletion
}
