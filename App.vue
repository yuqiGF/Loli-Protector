<script>
	export default {
		onLaunch: function() {
			console.log('App Launch');
			// 初始化全局数据
			this.initGlobalData();
			// 启动异常监控
			this.startExceptionMonitor();
		},
		onShow: function() {
			console.log('App Show');
		},
		onHide: function() {
			console.log('App Hide');
			// 停止监控
			this.stopExceptionMonitor();
		},
		// 定义全局变量接收异常数据
		globalData: {
			content: '',  // 异常内容
			value: '',   // 异常数值
			timestamp: '', // 时间戳
			image: '',    // 异常图片
			exceptionHistory: [], // 异常历史记录
			updateInterval: null  // 定时器引用
		},
		methods: {
			initGlobalData() {
				// 加载本地存储的历史记录
				const history = uni.getStorageSync('exceptionHistory') || [];
				this.globalData.exceptionHistory = history;
			},
			
			startExceptionMonitor() {
				// 每2秒检查一次异常数据
				this.globalData.updateInterval = setInterval(() => {
					// 这里可以添加你的异常检测逻辑
					if(this.globalData.content === "温度异常" || this.globalData.content === "湿度异常" || this.globalData.content === "酒精浓度异常"){
						this.handleNewException(this.globalData.content,this.globalData.value,null)
					}
					// 例如检测到异常时调用 this.handleNewException()
				}, 500);
				
				// 同时启动历史记录保存定时器
				setInterval(() => {
					this.saveExceptionHistory();
				}, 10000); // 每10秒保存一次
			},
			
			stopExceptionMonitor() {
				if (this.globalData.updateInterval) {
					clearInterval(this.globalData.updateInterval);
					this.globalData.updateInterval = null;
				}
			},
			
			handleNewException(content, value, image = '') {
				// 检查是否已经记录过相同的异常
				const isDuplicate = this.globalData.exceptionHistory.some(item =>
					item.content === content &&
					(Date.now() / 1000 - item.timestamp) < 600
				);
				
				if (!isDuplicate) {
					const newItem = {
						content: content,
						value: value,
						timestamp: Math.floor(Date.now() / 1000),
						image: image
					};
					
					// 添加到全局历史记录
					this.globalData.exceptionHistory.unshift(newItem);
					
					// 限制最多保存50条记录
					if (this.globalData.exceptionHistory.length > 50) {
						this.globalData.exceptionHistory = this.globalData.exceptionHistory.slice(0, 50);
					}
					
					// 发送邮件通知
					this.sendMailNotification(content, value);
				}
			},
			
			saveExceptionHistory() {
				if (this.globalData.exceptionHistory.length > 0) {
					uni.setStorageSync('exceptionHistory', this.globalData.exceptionHistory);
				}
			},
			
			async sendMailNotification(title, content) {
				try {
					const mail_option = await this.getMailOptionStatus();
					
					if (mail_option) {
						uniCloud.callFunction({
							name: "mail",
							data: {
								option: {
									to: uni.getStorageSync("username"),
									subject: title,
									html: `当前该检测值为${content}，请注意居家安防`,
									from: '15738352551@163.com'
								}
							},
							success: (res) => {
								console.log("邮件发送成功", res);
							},
							fail: (err) => {
								console.error("邮件发送失败", err);
							}
						});
					}
				} catch (error) {
					console.error("发送邮件失败", error);
				}
			},
			
			async getMailOptionStatus() {
				return new Promise((resolve, reject) => {
					uniCloud.callFunction({
						name: "getOptionStatement",
						data: { username: uni.getStorageSync("username") },
						success: (res) => {
							uni.setStorageSync('mail_option', res.result);
							resolve(res.result);
						},
						fail: (err) => {
							console.error("获取邮件状态失败", err);
							resolve(uni.getStorageSync('mail_option') || false);
						}
					});
				});
			}
		}
	}
</script>

<style>
	/*每个页面公共css */
</style>