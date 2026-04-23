const app = getApp()
const cloudApi = require('../../utils/cloudApi.js')

Page({
  data: {
    newsList: [],
    total: 0,
    page: 1,
    pageSize: 10,
    hasMore: true,
    loading: false,
    refreshing: false
  },

  onLoad: function () {
    this.loadNewsList()
  },

  onShow: function () {
    if (this.data.newsList.length === 0) {
      this.loadNewsList()
    }
  },

  onPullDownRefresh: function () {
    this.setData({
      refreshing: true,
      page: 1,
      newsList: [],
      hasMore: true
    })
    this.loadNewsList(() => {
      wx.stopPullDownRefresh()
      this.setData({ refreshing: false })
    })
  },

  onReachBottom: function () {
    if (this.data.hasMore && !this.data.loading) {
      this.setData({
        page: this.data.page + 1
      })
      this.loadNewsList()
    }
  },

  loadNewsList: function (callback) {
    if (this.data.loading) return

    this.setData({ loading: true })

    wx.showLoading({
      title: '加载中...'
    })

    cloudApi.getHealthNewsList(this.data.page, this.data.pageSize)
      .then(result => {
        if (result.success) {
          const newList = (result.data || []).map(item => ({
            ...item,
            formattedTime: this.formatTime(item.createTime)
          }))
          const total = result.total || 0
          
          let hasMore = this.data.page * this.data.pageSize < total

          this.setData({
            newsList: this.data.page === 1 ? newList : [...this.data.newsList, ...newList],
            total: total,
            hasMore: hasMore
          })
        } else {
          throw new Error(result.errMsg)
        }
      })
      .catch(err => {
        console.error('加载健康资讯失败:', err)
        wx.showToast({
          title: '加载失败',
          icon: 'none'
        })
      })
      .finally(() => {
        this.setData({ loading: false })
        wx.hideLoading()
        if (callback) callback()
      })
  },

  onNewsTap: function (e) {
    const id = e.currentTarget.dataset.id
    if (id) {
      wx.navigateTo({
        url: `/pages/newsDetail/newsDetail?id=${id}`
      })
    }
  },

  formatTime: function (dateStr) {
    if (!dateStr) return ''
    
    const date = new Date(dateStr)
    const now = new Date()
    const diff = now - date
    const days = Math.floor(diff / (1000 * 60 * 60 * 24))
    
    if (days === 0) {
      const hours = Math.floor(diff / (1000 * 60 * 60))
      if (hours === 0) {
        const minutes = Math.floor(diff / (1000 * 60))
        return minutes <= 1 ? '刚刚' : `${minutes}分钟前`
      }
      return `${hours}小时前`
    } else if (days === 1) {
      return '昨天'
    } else if (days < 7) {
      return `${days}天前`
    } else {
      return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
    }
  }
})
