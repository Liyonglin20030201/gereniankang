const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()
const _ = db.command

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID
  const action = event.action

  try {
    switch (action) {
      case 'get':
        return await getDailyHealth(openid, event.date)
      case 'save':
        return await saveDailyHealth(openid, event.data)
      case 'getHistory':
        return await getDailyHealthHistory(openid, event.page, event.pageSize)
      case 'deleteAll':
        return await deleteAllDailyHealth(openid)
      default:
        return {
          success: false,
          errMsg: '未知的操作类型'
        }
    }
  } catch (err) {
    console.error('dailyHealth云函数执行失败:', err)
    return {
      success: false,
      errMsg: err.message
    }
  }
}

async function getDailyHealth(openid, date) {
  if (!date) {
    const today = new Date()
    date = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
  }

  const result = await db.collection('dailyHealth')
    .where({
      _openid: openid,
      date: date
    })
    .get()

  if (result.data.length > 0) {
    return {
      success: true,
      data: result.data[0]
    }
  } else {
    return {
      success: true,
      data: null
    }
  }
}

async function saveDailyHealth(openid, data) {
  const date = data.date || new Date()
  const dateStr = typeof date === 'string' ? date : `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`

  const existingRecord = await db.collection('dailyHealth')
    .where({
      _openid: openid,
      date: dateStr
    })
    .get()

  const recordData = {
    _openid: openid,
    date: dateStr,
    steps: data.steps || 0,
    sleepHours: data.sleepHours || 0,
    heartRate: data.heartRate || 0,
    waterCups: data.waterCups || 0,
    weight: data.weight || null,
    updateTime: db.serverDate(),
    createTime: existingRecord.data.length > 0 ? existingRecord.data[0].createTime : db.serverDate()
  }

  if (existingRecord.data.length > 0) {
    await db.collection('dailyHealth')
      .doc(existingRecord.data[0]._id)
      .update({
        data: recordData
      })
    return {
      success: true,
      message: '更新成功'
    }
  } else {
    await db.collection('dailyHealth')
      .add({
        data: recordData
      })
    return {
      success: true,
      message: '创建成功'
    }
  }
}

async function getDailyHealthHistory(openid, page = 1, pageSize = 30) {
  const skip = (page - 1) * pageSize

  const countResult = await db.collection('dailyHealth')
    .where({
      _openid: openid
    })
    .count()

  const result = await db.collection('dailyHealth')
    .where({
      _openid: openid
    })
    .orderBy('date', 'desc')
    .skip(skip)
    .limit(pageSize)
    .get()

  return {
    success: true,
    data: result.data,
    total: countResult.total,
    page: page,
    pageSize: pageSize
  }
}

async function deleteAllDailyHealth(openid) {
  const result = await db.collection('dailyHealth')
    .where({
      _openid: openid
    })
    .remove()

  return {
    success: true,
    deleted: result.stats.removed
  }
}
