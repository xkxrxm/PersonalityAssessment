// pages/result/result.js
const { typeInfo } = require('../../utils/data.js');

Page({
  data: {
    scores: {},
    scoreList: [],
    primaryType: {},
    secondaryTypes: [],
    careers: [],
    traits: []
  },

  onLoad(options) {
    // 从全局数据获取得分
    const app = getApp();
    const scores = app.globalData.scores || { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };

    this.setData({
      scores: scores
    });

    this.processResults();
  },

  // 处理结果数据
  processResults() {
    const { scores } = this.data;
    
    // 生成得分列表
    const scoreList = this.generateScoreList(scores);
    
    // 获取主要类型
    const primaryType = this.getPrimaryType(scores);
    
    // 获取次要类型
    const secondaryTypes = this.getSecondaryTypes(scores);
    
    // 获取职业建议
    const careers = this.getCareers(scores);
    
    // 获取性格特点
    const traits = this.getTraits(scores);

    this.setData({
      scoreList,
      primaryType,
      secondaryTypes,
      careers,
      traits
    });
  },

  // 生成得分列表
  generateScoreList(scores) {
    const types = ['R', 'I', 'A', 'S', 'E', 'C'];
    const maxScore = 10;

    return types.map(type => {
      const info = typeInfo[type];
      const score = scores[type];
      const percentage = (score / maxScore) * 100;

      return {
        type: type,
        icon: info.icon,
        name: info.name,
        score: score,
        percentage: percentage,
        color: info.color
      };
    });
  },

  // 获取主要类型
  getPrimaryType(scores) {
    const sortedTypes = Object.entries(scores)
      .sort((a, b) => b[1] - a[1]);
    
    const primaryTypeKey = sortedTypes[0][0];
    const info = typeInfo[primaryTypeKey];

    return {
      type: primaryTypeKey,
      name: info.name,
      nameEn: info.nameEn,
      icon: info.icon,
      color: info.color,
      bgColor: this.getBackgroundColor(info.color),
      badgeBg: this.getBadgeColor(info.color),
      description: info.description,
      score: scores[primaryTypeKey]
    };
  },

  // 获取次要类型
  getSecondaryTypes(scores) {
    const sortedTypes = Object.entries(scores)
      .sort((a, b) => b[1] - a[1])
      .slice(1, 3);

    return sortedTypes.map(([type, score]) => {
      const info = typeInfo[type];
      return {
        type: type,
        name: info.name,
        icon: info.icon,
        color: info.color,
        score: score
      };
    });
  },

  // 获取职业建议
  getCareers(scores) {
    const topTypes = Object.entries(scores)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 2)
      .map(([type]) => type);

    let allCareers = [];
    topTypes.forEach(type => {
      allCareers = allCareers.concat(typeInfo[type].careers);
    });

    // 去重并随机选择12个
    allCareers = [...new Set(allCareers)];
    allCareers = allCareers.sort(() => Math.random() - 0.5).slice(0, 12);

    return allCareers;
  },

  // 获取性格特点
  getTraits(scores) {
    const primaryTypeKey = Object.entries(scores)
      .sort((a, b) => b[1] - a[1])[0][0];

    const traits = typeInfo[primaryTypeKey].traits;
    const icons = ['✨', '💪', '🎯', '🌟', '💡'];
    const colors = [
      { color: '#3b82f6', bgColor: '#dbeafe' },
      { color: '#8b5cf6', bgColor: '#ede9fe' },
      { color: '#ec4899', bgColor: '#fce7f3' },
      { color: '#10b981', bgColor: '#d1fae5' },
      { color: '#f59e0b', bgColor: '#fef3c7' }
    ];

    return traits.map((trait, index) => ({
      text: trait,
      icon: icons[index],
      color: colors[index].color,
      bgColor: colors[index].bgColor
    }));
  },

  // 获取背景色
  getBackgroundColor(color) {
    const colorMap = {
      '#3b82f6': '#eff6ff',
      '#8b5cf6': '#f5f3ff',
      '#ec4899': '#fdf2f8',
      '#10b981': '#f0fdf4',
      '#f59e0b': '#fffbeb',
      '#6366f1': '#eef2ff'
    };
    return colorMap[color] || '#f9fafb';
  },

  // 获取徽章颜色
  getBadgeColor(color) {
    const colorMap = {
      '#3b82f6': '#dbeafe',
      '#8b5cf6': '#ede9fe',
      '#ec4899': '#fce7f3',
      '#10b981': '#d1fae5',
      '#f59e0b': '#fef3c7',
      '#6366f1': '#e0e7ff'
    };
    return colorMap[color] || '#f3f4f6';
  },

  // 重新测试
  restart() {
    wx.reLaunch({
      url: '/pages/welcome/welcome'
    });
  },

  // 分享结果
  share() {
    const { primaryType } = this.data;
    const text = `我完成了霍兰德职业兴趣测试！\n我的主要类型是：${primaryType.icon} ${primaryType.name} (${primaryType.nameEn})\n${primaryType.description}`;

    wx.showModal({
      title: '分享结果',
      content: text,
      showCancel: true,
      cancelText: '取消',
      confirmText: '复制',
      success: (res) => {
        if (res.confirm) {
          wx.setClipboardData({
            data: text,
            success: () => {
              wx.showToast({
                title: '已复制到剪贴板',
                icon: 'success'
              });
            }
          });
        }
      }
    });
  }
})
