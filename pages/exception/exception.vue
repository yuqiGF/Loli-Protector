<template>
	<view class="container">
		<!-- 数据列表 -->
		<scroll-view class="data-list" scroll-y v-if="datalist.length > 0">
			<view class="data-card" v-for="(item, index) in datalist" :key="index">
				<view class="content-wrapper">
					<view class="title-row"> <!-- 新增标题行容器 -->
						<text class="event-title">{{ item.content }}</text>
						<text class="value-tag">{{ item.value }}</text>
					</view>
					<view class="meta-info">
						<text class="time-text">{{ formatTime(item.timestamp) }}</text>
					</view>
				</view>
			</view>
		</scroll-view>

		<!-- 无数据提示 -->
		<view class="empty-state" v-else>
			<image class="empty-icon" src="/static/empty.png" mode="aspectFit"></image>
			<text class="empty-text">暂无异常记录</text>
		</view>

		<!-- 固定定位的清空按钮 -->
		<view class="float-clear" v-if="datalist.length > 0" @click="clearData">
			<view class="clean-button">
				<text class="icon-trash">🗑️</text>
				清空记录
			</view>
		</view>
	</view>
</template>

<script>
	import {
		Worker
	} from '@/uni_modules/xianxu-worker/js_sdk/index.js'

	export default {
		data() {
			return {
				datalist: [],
				updateInterval: null,
				worker: null,
				mail_option: uni.getStorageSync('mail_option') || false
			};
		},
		onLoad() {
					this.datalist = getApp().globalData.exceptionHistory || [];
			// // this.sendmail("测试","测试")
			// // 加载本地存储的历史记录
			// this.loadHistory();
			// // 开始定期检查新异常 
			// this.startUpdateInterval();
			
			// this.getMailOptionStatus();
		},
		onUnload() {
			//停止检查
			this.stopUpdateInterval();
		},
		methods: {
			// 从本地存储加载历史记录
			loadHistory() {
				const history = uni.getStorageSync('exceptionHistory') || [];
				this.datalist = history;

			},

			//数据监听
			startUpdateInterval() {
				// 每2秒检查一次全局数据
				this.updateInterval = setInterval(() => {
					const app = getApp();

					// 检查是否有新的异常数据
					if (app.globalData.content && app.globalData.value) {
						//检查是否已经记录过相同的异常
						const isDuplicate = this.datalist.some(item =>
							item.content === app.globalData.content &&
							// ⭐设置60秒内相同的异常不重复记录  调整为了十分钟
							(Date.now() / 1000 - item.timestamp) < 600
						);

						// 3. 如果不是重复异常，则添加到列表
						if (!isDuplicate) {
							this.addData({
								content: app.globalData.content,
								value: app.globalData.value,
								image: app.globalData.image,
							});
							//⭐发邮件
							// console.log("开始发邮件")
							// console.log(app.globalData.content)
							this.sendmail(app.globalData.content,`当前该检测值为${app.globalData.value}，请注意居家安防`)

							// 4. 清空全局数据，准备接收下一次异常
							app.globalData.content = '';
							app.globalData.value = '';
							app.globalData.image = '';
						}
					}
				}, 2000);
			},
			//按照邮件开关是否打开判断发不发邮件
			async sendmail(title, content) {
			  try {
			    // 异步获取邮件开关状态
			    const mail_option = await this.getMailOptionStatus();
			    
			    if (mail_option) {
			      uniCloud.callFunction({
			        name: "mail",
			        data: {
			          option: {
			            to: uni.getStorageSync("username"),
			            subject: title,
			            html: content,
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
			    } else {
			      console.log("邮件开关关闭，不发送邮件");
			    }
			  } catch (error) {
			    console.error("获取邮件状态失败", error);
			  }
			},
			
			// 新增方法：获取邮件开关状态
			async getMailOptionStatus() {
			  return new Promise((resolve, reject) => {
			    uniCloud.callFunction({
			      name: "getOptionStatement",
			      data: { username: uni.getStorageSync("username") },
			      success: (res) => {
			        // 存储到本地避免重复查询
			        uni.setStorageSync('mail_option', res.result);
			        resolve(res.result);
			      },
			      fail: (err) => {
			        console.error("获取邮件状态失败", err);
			        // 失败时使用本地缓存
			        resolve(uni.getStorageSync('mail_option') || false);
			      }
			    });
			  });
			},

			stopUpdateInterval() {
				if (this.updateInterval) {
					clearInterval(this.updateInterval);
					this.updateInterval = null;
				}
			},

			addData(data) {
				const newItem = {
					content: data.content,
					value: data.value,
					timestamp: Math.floor(Date.now() / 1000),
					image: data.image
				};

				// 添加到列表开头
				this.datalist.unshift(newItem);

				// 保存到本地存储
				this.saveHistory();
			},

			saveHistory() {
				// 限制最多保存50条记录
				const history = this.datalist.slice(0, 50);
				//把异常存入缓存
				uni.setStorageSync('exceptionHistory', history);
			},

			//清空记录
			clearData() {
							uni.showModal({
								title: "提示",
								content: "确定清空所有记录吗？",
								success: (res) => {
									if (res.confirm) {
										this.datalist = [];
										getApp().globalData.exceptionHistory = [];
										uni.removeStorageSync('exceptionHistory');
										uni.showToast({
											title: "已清空",
											icon: "success"
										});
									}
								},
							});
						},
			//格式化时间戳
			formatTime(timestamp) {
				const date = new Date(timestamp * 1000);
				return `${date.getFullYear()}-${(date.getMonth()+1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')} ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}:${date.getSeconds().toString().padStart(2, '0')}`;
			}
		}
	};
</script>

<style>
	/* 保持与之前一致的配色方案 */
	:root {
		--primary: #2F6BFF;
		--error: #FF4D6B;
		--bg-light: #F9FAFF;
		--text-primary: #1A1A1A;
		--text-secondary: #666;
	}

	.container {
		padding: 24rpx;
		background: var(--bg-light);
		min-height: 100vh;
	}

	.float-clear {
		position: fixed;
		right: 32rpx;
		bottom: 64rpx;
		z-index: 100;
	}

	.clean-button {
		background: rgba(255, 77, 107, 0.9);
		border-radius: 40rpx;
		padding: 16rpx 32rpx;
		color: white;
		font-size: 26rpx;
		display: inline-flex;
		align-items: center;
		transition: all 0.2s;
		box-shadow: 0 8rpx 24rpx rgba(255, 77, 107, 0.3);
	}

	.clean-button:active {
		transform: scale(0.95);
		opacity: 0.8;
	}

	.title-row {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
		margin-bottom: 12rpx;
	}


	.icon-trash {
		margin-right: 8rpx;
	}

	.data-list {
		margin-top: 16rpx;
	}

	.data-card {
		background: #FFFFFF;
		border-radius: 24rpx;
		margin-bottom: 24rpx;
		padding: 24rpx;
		display: flex;
		box-shadow: 0 8rpx 24rpx rgba(47, 107, 255, 0.06);
		transition: transform 0.2s;
	}

	.data-card:active {
		transform: scale(0.98);
	}

	.event-image {
		width: 160rpx;
		height: 160rpx;
		border-radius: 16rpx;
		margin-right: 24rpx;
	}

	.content-wrapper {
		flex: 1;
	}

	.event-title {
		font-size: 30rpx;
		color: var(--text-primary);
		line-height: 1.4;
		flex: 1;
		margin-right: 24rpx;
	}

	.meta-info {
		margin-top: 16rpx;
		display: flex;
		align-items: center;
	}

	.value-tag {
		background: rgba(47, 107, 255, 0.1);
		color: var(--primary);
		padding: 6rpx 16rpx;
		border-radius: 8rpx;
		font-size: 26rpx;
		font-weight: 500;
		white-space: nowrap;
	}

	.time-text {
		font-size: 24rpx;
		color: var(--text-secondary);
		opacity: 0.8;
	}

	.empty-state {
		display: flex;
		flex-direction: column;
		align-items: center;
		padding: 100rpx 0;
	}

	.empty-icon {
		width: 240rpx;
		height: 240rpx;
		opacity: 0.6;
		margin-bottom: 32rpx;
	}

	.empty-text {
		font-size: 28rpx;
		color: var(--text-secondary);
	}
</style>