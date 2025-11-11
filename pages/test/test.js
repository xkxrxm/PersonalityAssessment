// pages/test/test.js
const { questions, carouselImages } = require('../../utils/data.js');

Page({
  data: {
    questions: questions,
    carouselImages: carouselImages,
    currentIndex: 0,
    currentQuestion: {},
    answers: {},
    progress: 0,
    answeredCount: 0,
    isProcessing: false  // 添加处理标志位，防止快速点击
  },

  onLoad(options) {
    this.setData({
      currentQuestion: questions[0]
    });
  },

  // 处理答案
  handleAnswer(e) {
    // 如果正在处理中，直接返回，防止重复点击
    if (this.data.isProcessing) {
        return;
      }
  
    const answer = e.currentTarget.dataset.answer;
    const { currentIndex, answers } = this.data;
    const currentQuestion = questions[currentIndex];

    // 重置处理标志
    this.setData({
        isProcessing: true
      });
  
    // 保存答案
    answers[currentQuestion.id] = answer;
    
    // 计算已答题数
    const answeredCount = Object.keys(answers).length;

    this.setData({
      answers: answers,
      answeredCount: answeredCount
    });

    // 延迟后进入下一题
    setTimeout(() => {
      if (currentIndex < questions.length - 1) {
        this.nextQuestion();
        // 重置处理标志
        this.setData({
           isProcessing: false
        });
      } else {
        // 测试完成，跳转到结果页
        this.goToResult();
        // 重置处理标志
        this.setData({
            isProcessing: false
          });
      }
    }, 300);
  },

  // 下一题
  nextQuestion() {
    const nextIndex = this.data.currentIndex + 1;
    const progress = ((nextIndex + 1) / questions.length) * 100;

    this.setData({
      currentIndex: nextIndex,
      currentQuestion: questions[nextIndex],
      progress: progress
    });
  },

  // 上一题
  prevQuestion() {
    if (this.data.currentIndex > 0) {
      const prevIndex = this.data.currentIndex - 1;
      const progress = ((prevIndex + 1) / questions.length) * 100;

      this.setData({
        currentIndex: prevIndex,
        currentQuestion: questions[prevIndex],
        progress: progress
      });
    }
  },

  // 跳转到结果页
  goToResult() {
    // 计算得分
    const scores = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };
    const { answers } = this.data;

    questions.forEach(question => {
      if (answers[question.id] === 'yes') {
        scores[question.type]++;
      }
    });

    // 将得分存储到全局数据或通过路由传递
    const app = getApp();
    app.globalData.scores = scores;

    wx.redirectTo({
      url: '/pages/result/result'
    });
  }
})
