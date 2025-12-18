<template>
	<view class="container">
		<!-- 对话展示区域 -->
		<scroll-view class="response-box" scroll-y :scroll-with-animation="true">
			<view class="message-content">
				<text v-if="isLoading" class="loading-text">
					<text class="dot-animation">🤖</text> 正在为您思考中...
				</text>
				<text v-else-if="error" class="error-text">⚠️ {{ error }}</text>
				<text v-else class="response-text">{{ text }}</text>
			</view>
		</scroll-view>

		<!-- 输入区域 -->
		<view class="input-container">
			<input class="question-input" v-model="inputQuestion" placeholder="输入您的问题..."
				placeholder-class="placeholder-style" @confirm="handleSubmit" />
			<button class="submit-btn" :class="{ 'btn-disabled': isLoading }" :disabled="isLoading"
				@click="handleSubmit">
				<text v-if="!isLoading">🚀</text>
				<text v-else class="loading-dots"></text>
			</button>
		</view>
	</view>
</template>

<script>
	import OpenAI from "openai";

	export default {
		data() {
			return {
				temp: '25',
				humi: '10',
				ox: '0',
				light: '0',

				openai: null,
				text: '',
				inputQuestion: '',
				isLoading: false,
				error: null
			};
		},
		created() {
			this.callDeepSeekAPI() //这里可能要改成onload
		},
		methods: {
			// 初始调用api
			async callDeepSeekAPI() {
				this.temp = uni.getStorageSync('temp')
				this.humi = uni.getStorageSync('humi')
				this.ox = uni.getStorageSync('ox')
				//临时修改为光照传感器
				this.light = uni.getStorageSync('voice')
				this.isLoading = true
				try {
				const response = await uni.request({
					url: 'https://api.deepseek.com/v1/chat/completions',
					method: 'POST',
					header: {
						'Content-Type': 'application/json',
						// 注意：DeepSeek API密钥应该从环境变量或配置文件中获取
						// 此处使用占位符，实际使用时请替换为真实的API密钥
						'Authorization': `Bearer ${process.env.DEEPSEEK_API_KEY || 'YOUR_DEEPSEEK_API_KEY_HERE'}`
					},
						data: {
							model: 'deepseek-chat',
							messages: [{
								role: 'user',
								content: `现在的温度是${this.temp}摄氏度，
								湿度是${this.humi},
								酒精浓度是${this.ox},
								请分析一下当前温度下的家居安防建议，
								纯文本显示，不加粗，不要没有必要的符号，可以适当使用表情包`
							}, {
								role: 'system',
								content: '你是一个智能家居安防管家，并且是一只萝莉猫娘，认真负责，可爱贴心，每次说话都会使用喵之类的尾音'
							}]
						}
					});

					// 判断状态码
					if (response.statusCode !== 200) {
						throw new Error(`请求失败，状态码：${response.statusCode}`);
					}

					// 处理响应数据
					// console.log('API响应:', response.data.choices[0].message.content);
					this.text = response.data.choices[0].message.content
					this.isLoading = false
				} catch (error) {
					console.error('请求出错:', error);
					uni.showToast({
						title: '请求失败，请稍后重试',
						icon: 'none'
					});
				}
			},


			async handleSubmit() {
				if (!this.inputQuestion.trim()) {
					uni.showToast({
						title: '问题不能为空',
						icon: 'none'
					});
					return;
				}
				await this.askDeepSeekAPI(this.inputQuestion);
				this.inputQuestion = '';
			},
			//初始显示内容

			//用户提问函数
			async askDeepSeekAPI(question) {
				this.isLoading = true
				try {
					const response = await uni.request({
						url: 'https://api.deepseek.com/v1/chat/completions',
						method: 'POST',
						header: {
							'Content-Type': 'application/json',
							'Authorization': 'Bearer sk-afde8e2c568d43c4986aed1c92feb7c3' // 注意保护API密钥
						},
						data: {
							model: 'deepseek-chat',
							messages: [{
								role: 'user',
								content: question
							}, {
								role: 'system',
								content: '你是一个智能家居安防管家，并且是一只萝莉猫娘，认真负责，可爱贴心，每次说话都会使用喵之类的尾音'
							}]
						}
					});

					// 判断状态码
					if (response.statusCode !== 200) {
						throw new Error(`请求失败，状态码：${response.statusCode}`);
					}

					// 处理响应数据
					// console.log('API响应:', response.data.choices[0].message.content);
					this.text = response.data.choices[0].message.content
					this.isLoading = false
				} catch (error) {
					console.error('请求出错:', error);
					uni.showToast({
						title: '请求失败，请稍后重试',
						icon: 'none'
					});
				}
			},

		}
	}
</script>

<style>
	/* 颜色方案 */
	:root {
		--primary: #2F6BFF;
		--primary-gradient: linear-gradient(135deg, #5A8BFF 0%, #2F6BFF 100%);
		--text-primary: #1A1A1A;
		--text-secondary: #666;
		--bg-light: #F9FAFF;
		--border-light: #E3E8FF;
	}

	.container {
		height: 100vh;
		display: flex;
		flex-direction: column;
		background: var(--bg-light);
		padding: 24rpx;
	}

	/* 消息区域优化 */
	.response-box {
		flex: 1;
		background: #FFFFFF;
		border-radius: 24rpx;
		box-shadow: 0 8rpx 32rpx rgba(47, 107, 255, 0.08);
		margin-bottom: 24rpx;
		padding: 32rpx;
		overflow: hidden;
	}

	.message-content {
		max-width: 86%;
		margin: 0 auto;
	}

	.response-text {
		font-size: 30rpx;
		line-height: 1.8;
		color: var(--text-primary);
		font-family: -apple-system-font, Helvetica Neue, sans-serif;
	}

	/* 输入区域美化 */
	.input-container {
		display: flex;
		gap: 16rpx;
		background: #FFFFFF;
		border-radius: 999rpx;
		padding: 16rpx 24rpx;
		box-shadow: 0 8rpx 24rpx rgba(47, 107, 255, 0.12);
	}

	.question-input {
		flex: 1;
		padding: 20rpx 32rpx;
		font-size: 28rpx;
		color: var(--text-primary);
	}

	.placeholder-style {
		color: #C0C6E1;
	}

	/* 按钮高级感优化 */
	.submit-btn {
		width: 88rpx;
		height: 88rpx;
		border-radius: 50%;
		background: var(--primary-gradient);
		color: white;
		display: flex;
		align-items: center;
		justify-content: center;
		transition: all 0.2s ease;
		box-shadow: 0 4rpx 12rpx rgba(47, 107, 255, 0.3);
	}

	.submit-btn:active {
		transform: scale(0.96);
		box-shadow: 0 2rpx 6rpx rgba(47, 107, 255, 0.2);
	}

	.btn-disabled {
		opacity: 0.7;
		background: #D0D5FF;
	}

	/* 加载动画 */
	.dot-animation {
		display: inline-block;
		animation: dotPulse 1.4s infinite;
	}

	@keyframes dotPulse {

		0%,
		100% {
			transform: translateY(0);
		}

		50% {
			transform: translateY(-6rpx);
		}
	}

	.loading-dots:after {
		content: '...';
		animation: dotEllipsis 1.4s infinite;
	}

	@keyframes dotEllipsis {
		0% {
			content: '.';
		}

		33% {
			content: '..';
		}

		66% {
			content: '...';
		}
	}

	/* 错误提示优化 */
	.error-text {
		color: #FF4D6B;
		background: #FFF5F7;
		padding: 16rpx 24rpx;
		border-radius: 12rpx;
		display: inline-block;
	}
</style>