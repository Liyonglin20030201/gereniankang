const app = getApp()
const cloudApi = require('../../utils/cloudApi.js')

Page({
  data: {
    newsId: null,
    newsDetail: null,
    loading: true
  },

  onLoad: function (options) {
    if (options.id) {
      this.setData({
        newsId: options.id
      })
      this.loadNewsDetail(options.id)
    } else {
      wx.showToast({
        title: '文章不存在',
        icon: 'none'
      })
      setTimeout(() => {
        wx.navigateBack()
      }, 1500)
    }
  },

  loadNewsDetail: function (id) {
    this.setData({ loading: true })

    wx.showLoading({
      title: '加载中...'
    })

    cloudApi.getHealthNewsDetail(id)
      .then(result => {
        if (result.success && result.data) {
          this.setData({
            newsDetail: result.data
          })
          
          wx.setNavigationBarTitle({
            title: result.data.title || '健康资讯'
          })
        } else {
          throw new Error(result.errMsg || '文章不存在')
        }
      })
      .catch(err => {
        console.error('加载文章详情失败:', err)
        wx.showToast({
          title: '加载失败',
          icon: 'none'
        })
        setTimeout(() => {
          wx.navigateBack()
        }, 1500)
      })
      .finally(() => {
        this.setData({ loading: false })
        wx.hideLoading()
      })
  },

  shareAppMessage: function () {
    const detail = this.data.newsDetail
    return {
      title: detail ? detail.title : '健康资讯',
      path: `/pages/newsDetail/newsDetail?id=${this.data.newsId}`,
      imageUrl: detail ? detail.coverImage : ''
    }
  },

  shareTimeline: function () {
    const detail = this.data.newsDetail
    return {
      title: detail ? detail.title : '健康资讯',
      imageUrl: detail ? detail.coverImage : ''
    }
  }
})
