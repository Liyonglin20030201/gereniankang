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
        return await getHealthPlan(openid)
      case 'save':
        return await saveHealthPlan(openid, event.data)
      case 'delete':
        return await deleteHealthPlan(openid)
      default:
        return {
          success: false,
          errMsg: '未知的操作类型'
        }
    }
  } catch (err) {
    console.error('healthPlan云函数执行失败:', err)
    return {
      success: false,
      errMsg: err.message
    }
  }
}

async function getHealthPlan(openid) {
  const result = await db.collection('healthPlan')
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
      data: {
        stepGoal: 8000,
        waterGoal: 8,
        _openid: openid
      }
    }
  }
}

async function saveHealthPlan(openid, data) {
  const existingPlan = await db.collection('healthPlan')
    .where({
      _openid: openid
    })
    .get()

  const planData = {
    _openid: openid,
    stepGoal: data.stepGoal || 8000,
    waterGoal: data.waterGoal || 8,
    updateTime: db.serverDate(),
    createTime: existingPlan.data.length > 0 ? existingPlan.data[0].createTime : db.serverDate()
  }

  if (existingPlan.data.length > 0) {
    await db.collection('healthPlan')
      .doc(existingPlan.data[0]._id)
      .update({
        data: planData
      })
    return {
      success: true,
      message: '更新成功'
    }
  } else {
    await db.collection('healthPlan')
      .add({
        data: planData
      })
    return {
      success: true,
      message: '创建成功'
    }
  }
}

async function deleteHealthPlan(openid) {
  const result = await db.collection('healthPlan')
    .where({
      _openid: openid
    })
    .remove()

  return {
    success: true,
    deleted: result.stats.removed
  }
}
