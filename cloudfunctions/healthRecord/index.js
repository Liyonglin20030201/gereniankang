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
        return await getHealthRecord(openid)
      case 'save':
        return await saveHealthRecord(openid, event.data)
      case 'delete':
        return await deleteHealthRecord(openid)
      default:
        return {
          success: false,
          errMsg: '未知的操作类型'
        }
    }
  } catch (err) {
    console.error('healthRecord云函数执行失败:', err)
    return {
      success: false,
      errMsg: err.message
    }
  }
}

async function getHealthRecord(openid) {
  const result = await db.collection('healthRecord')
    .where({
      _openid: openid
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

async function saveHealthRecord(openid, data) {
  const existingRecord = await db.collection('healthRecord')
    .where({
      _openid: openid
    })
    .get()

  const recordData = {
    _openid: openid,
    height: data.height || null,
    weight: data.weight || null,
    bloodType: data.bloodType || '',
    allergies: data.allergies || [],
    medicalHistory: data.medicalHistory || '',
    updateTime: db.serverDate(),
    createTime: existingRecord.data.length > 0 ? existingRecord.data[0].createTime : db.serverDate()
  }

  if (existingRecord.data.length > 0) {
    await db.collection('healthRecord')
      .doc(existingRecord.data[0]._id)
      .update({
        data: recordData
      })
    return {
      success: true,
      message: '更新成功'
    }
  } else {
    await db.collection('healthRecord')
      .add({
        data: recordData
      })
    return {
      success: true,
      message: '创建成功'
    }
  }
}

async function deleteHealthRecord(openid) {
  const result = await db.collection('healthRecord')
    .where({
      _openid: openid
    })
    .remove()

  return {
    success: true,
    deleted: result.stats.removed
  }
}
