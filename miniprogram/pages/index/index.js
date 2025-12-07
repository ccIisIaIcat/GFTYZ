// index.js
Page({
  data: {
    timeOptions: [5, 10, 15, 20, 30],
    selectedTime: 10,
    displayTime: 10,
    progress: 0,
    isRunning: false,
    completedCount: 0,
    timer: null,
    chewTimer: null,
    totalTime: 10,
    remainingTime: 10,
    audioContext: null,
    enableSound: true
  },

  onLoad() {
    this.setData({
      displayTime: this.data.selectedTime
    });

    // 初始化音频上下文（可以替换为实际的咀嚼音效文件）
    this.data.audioContext = wx.createInnerAudioContext();
    // 如果有音频文件，设置路径：this.data.audioContext.src = '/audio/chew.mp3';
  },

  onUnload() {
    this.clearTimer();
    this.clearChewTimer();
    if (this.data.audioContext) {
      this.data.audioContext.destroy();
    }
  },

  // 选择时间
  onSelectTime(e) {
    const time = parseInt(e.currentTarget.dataset.time);
    if (!this.data.isRunning) {
      this.setData({
        selectedTime: time,
        displayTime: time,
        totalTime: time,
        remainingTime: time,
        progress: 0
      });
    }
  },

  // 开始/暂停计时
  onToggleTimer() {
    if (this.data.isRunning) {
      this.pauseTimer();
    } else {
      this.startTimer();
    }
  },

  // 开始计时
  startTimer() {
    this.setData({
      isRunning: true
    });

    // 启动咀嚼提示音
    this.startChewSound();

    this.data.timer = setInterval(() => {
      let { remainingTime, totalTime, completedCount } = this.data;

      remainingTime -= 0.1;

      if (remainingTime <= 0) {
        // 倒计时结束
        this.completeTimer();
        return;
      }

      const progress = ((totalTime - remainingTime) / totalTime) * 100;

      this.setData({
        remainingTime: remainingTime,
        displayTime: Math.ceil(remainingTime),
        progress: progress
      });
    }, 100);
  },

  // 暂停计时
  pauseTimer() {
    this.clearTimer();
    this.clearChewTimer();
    this.setData({
      isRunning: false
    });
  },

  // 开始咀嚼音效
  startChewSound() {
    // 每1.5秒播放一次咀嚼提示（振动模拟）
    this.data.chewTimer = setInterval(() => {
      if (this.data.enableSound) {
        // 使用轻微振动模拟咀嚼节奏
        wx.vibrateShort({
          type: 'light'
        });
      }
    }, 1500);
  },

  // 清除咀嚼定时器
  clearChewTimer() {
    if (this.data.chewTimer) {
      clearInterval(this.data.chewTimer);
      this.data.chewTimer = null;
    }
  },

  // 完成一次计时
  completeTimer() {
    this.clearTimer();
    this.clearChewTimer();

    // 播放完成提示音
    wx.vibrateShort();

    this.setData({
      isRunning: false,
      completedCount: this.data.completedCount + 1,
      remainingTime: this.data.totalTime,
      displayTime: this.data.totalTime,
      progress: 0
    });

    wx.showToast({
      title: '完成一次！',
      icon: 'success',
      duration: 1500
    });
  },

  // 重置计时器
  onResetTimer() {
    this.clearTimer();

    this.setData({
      isRunning: false,
      remainingTime: this.data.totalTime,
      displayTime: this.data.totalTime,
      progress: 0
    });
  },

  // 清除定时器
  clearTimer() {
    if (this.data.timer) {
      clearInterval(this.data.timer);
      this.data.timer = null;
    }
  }
});
