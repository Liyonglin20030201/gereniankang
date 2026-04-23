const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()
const _ = db.command

exports.main = async (event, context) => {
  const action = event.action

  try {
    switch (action) {
      case 'getList':
        return await getHealthNewsList(event.page, event.pageSize)
      case 'getDetail':
        return await getHealthNewsDetail(event.id)
      default:
        return {
          success: false,
          errMsg: '未知的操作类型'
        }
    }
  } catch (err) {
    console.error('healthNews云函数执行失败:', err)
    return {
      success: false,
      errMsg: err.message
    }
  }
}

async function getHealthNewsList(page = 1, pageSize = 10) {
  const skip = (page - 1) * pageSize

  const countResult = await db.collection('healthNews')
    .where({
      status: 'published'
    })
    .count()

  const result = await db.collection('healthNews')
    .where({
      status: 'published'
    })
    .orderBy('createTime', 'desc')
    .skip(skip)
    .limit(pageSize)
    .field({
      _id: true,
      title: true,
      summary: true,
      coverImage: true,
      author: true,
      createTime: true
    })
    .get()

  return {
    success: true,
    data: result.data,
    total: countResult.total,
    page: page,
    pageSize: pageSize
  }
}

async function getHealthNewsDetail(id) {
  if (!id) {
    return {
      success: false,
      errMsg: '缺少文章ID'
    }
  }

  const result = await db.collection('healthNews')
    .doc(id)
    .get()

  if (result.data) {
    return {
      success: true,
      data: result.data
    }
  } else {
    return {
      success: false,
      errMsg: '文章不存在'
    }
  }
}
