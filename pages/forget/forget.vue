<template>
	<view class="auth-container">
		<!-- 背景容器 -->
		<view class="image-container">
			<image class="blur-image" src="/static/loli.png" mode="aspectFit"></image>
		</view>

		<!-- 主内容区域 -->
		<view class="content-wrapper">
			<!-- 标题部分 -->
			<view class="title-group">
				<text class="brand-title">Find Account</text>
				<text class="brand-subtitle">找回属于你的萝莉安防账户</text>
			</view>

			<!-- 输入框组 -->
			<view class="input-group">
				<!-- 用户名输入框 -->
				<view class="input-item">
					<text class="input-label">邮箱</text>
					<view class="email-row">
						<input class="modern-input email-input" placeholder="请输入邮箱(如：yuqi@qq.com)"
							placeholder-class="placeholder-style" v-model="username" @focus="handleFocus"
							@blur="doInput(username)" />
						<button class="send-button" :class="{ disabled: !canSendCode }" @click="sendmail"
							:disabled="isSending || !canSendCode">
							{{ buttonText }}
						</button>
					</view>
					<view class="input-underline"></view>
				</view>
				<!-- 验证码 -->
				<view class="input-item">
					<text class="input-label">验证码</text>
					<input class="modern-input" placeholder="请输入邮箱中收到的验证码" placeholder-class="placeholder-style"
						v-model="checkword" @focus="handleFocus" />
					<view class="input-underline"></view>
				</view>

				<!-- 操作按钮 -->
				<view class="action-group">
					<!-- disabled状态不能点击 -->
					<button class="auth-button primary" @click="check" :disabled="!formValid">
						<text class="button-text">确定</text>
					</button>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
	export default {
		data() {
			return {
				username: "",
				checkword: "", // 验证码
				testName: 0, // 判断是否已经填写  1是正确
				// 焦点美化
				isFocused: false,
				formValid: false,

				isSending: false, // 是否正在发送短信
				time: 60, // 倒计时时间
				buttonText: '发送验证码', // 按钮文本
				verificationCode: "", // 存储发送的验证码
				canSendCode: false, // 是否可以发送验证码
				password: "",
			}
		},

		// 添加表单验证监听
		watch: {
			testName(val) {
				this.checkFormValid();
				this.canSendCode = val === 1; // 邮箱格式正确时才允许发送
			},
			username(newVal) {
				// 当邮箱变化时重新验证
				if (newVal) {
					this.doInput(newVal);
				} else {
					this.testName = 0;
					this.canSendCode = false;
				}
			}
		},

		methods: {
			//发送邮件验证码
			sendmail() {
				if (this.isSending || !this.canSendCode) return; // 防止重复点击和无效邮箱

				this.isSending = true;
				this.buttonText = `${this.time}s后重新获取`;

				// 生成6位随机验证码
				let Num = "";
				for (var i = 0; i < 6; i++) {
					Num += Math.floor(Math.random() * 10);
				}
				this.verificationCode = Num;

				// 显示提示
				uni.showToast({
					title: '验证码发送中...',
					icon: 'loading',
					duration: 2000
				});

				// 启动倒计时
				const countdown = setInterval(() => {
					this.time--;
					this.buttonText = `${this.time}s后重新获取`;

					// 如果倒计时结束
					if (this.time <= 0) {
						clearInterval(countdown); // 清除定时器
						this.isSending = false; // 恢复按钮
						this.time = 60; // 重置倒计时
						this.buttonText = '发送验证码'; // 重置按钮文本
					}
				}, 1000);

				// 发送邮件
				uniCloud.callFunction({
					name: "mail",
					data: {
						option: {
							to: this.username, // 收件人邮箱
							subject: '萝莉安防密码找回验证码', // 邮件主题
							html: `您的验证码是：<b>${this.verificationCode}</b>，有效期为10分钟`, // 邮件正文
							from: '15738352551@163.com'
						}
					}
				}).then((res) => {
					console.log(res);
					uni.showToast({
						title: '验证码已发送',
						icon: 'success'
					});
				}).catch((err) => {
					console.log(err);
					uni.showToast({
						title: '发送失败，请重试',
						icon: 'error'
					});
					// 出错时重置按钮状态
					clearInterval(countdown);
					this.isSending = false;
					this.time = 60;
					this.buttonText = '发送验证码';
				});
			},

			//用于判断按钮亮不亮
			checkFormValid() {
				this.formValid = this.testName === 1
			},

			//没什么用
			handleFocus() {
				this.isFocused = true
			},

			back() {
				uni.reLaunch({
					url: '/pages/login/login'
				}) //返回
			},
			//输入框触发事件
			doInput(name) {
				var reg = (/^[a-zA-Z0-9_-]+@[a-zA-Z0-9_-]+(\.[a-zA-Z0-9_-]+)+$/); //正则表达式
				if (!reg.test(name) && !name == "") {
					this.testName = 0
					uni.showToast({ //弹框提示
						title: '杂鱼邮箱格式不对',
						icon: 'error'
					});
					return;
				}
				if (reg.test(name)) {
					this.testName = 1
				}
				return
			},
			getpassword() {
				return new Promise((resolve, reject) => {
					uniCloud.callFunction({
						name: 'getpassword',
						data: {
							username: this.username
						}
					}).then((res) => {
						// 确保正确解析密码
						this.password = res.result.data?.password || res.result;
						resolve();
					}).catch(reject);
				});
			},
			async check() {
				if (this.checkword === this.verificationCode) {
					await this.getpassword()
					console.log(this.password)
					//发邮件告诉你密码
					uniCloud.callFunction({
						name: "mail",
						data: {
							option: {
								to: this.username, // 收件人邮箱
								subject: '萝莉安防密码找回', // 邮件主题
								html: `您的密码是：${this.password}，请勿向他人泄露，并且及时更改密码`, // 邮件正文
								from: '15738352551@163.com'
							}
						}
					}).then((res) => {
						console.log(res);
						uni.showToast({
							title: '密码已发送到您的邮箱',
							icon: 'success'
						});
						uni.navigateTo({
							url: '/pages/login/login'
						})
					}).catch((err) => {
						console.log(err);
						uni.showToast({
							title: '发送失败，请重试',
							icon: 'error'
						});
						// 出错时重置按钮状态
						clearInterval(countdown);
						this.isSending = false;
						this.time = 60;
						this.buttonText = '发送验证码';
					});
				}
			}

		}
	}
</script>

<style lang="scss" scoped>
	.auth-container {
		height: 100vh;
		background: linear-gradient(175deg, #f8f9fa 0%, #e9ecef 100%);
		position: relative;
		overflow: auto;
	}

	.image-container {
		height: 35vh;
		position: relative;

		&::after {
			content: '';
			position: absolute;
			bottom: -30px;
			left: 0;
			right: 0;
			height: 60px;
			background: linear-gradient(to bottom, transparent 0%, #f8f9fa 100%);
			z-index: 2;
		}
	}

	.blur-image {
		width: 100%;
		height: 100%;
		object-fit: cover;
		filter: blur(10px);
		opacity: 0.4;
		transform: scale(1.2);
	}

	.content-wrapper {
		position: absolute;
		top: 28%;
		left: 5%;
		right: 5%;
		z-index: 3;
	}

	.title-group {
		text-align: center;
		margin-bottom: 40px;
		transition: all 0.3s ease;
	}

	.brand-title {
		font-size: 32px;
		font-weight: 700;
		color: #2d3436;
		letter-spacing: 1.2px;
		display: block;
		margin-bottom: 8px;
	}

	.brand-subtitle {
		font-size: 16px;
		color: #636e72;
		letter-spacing: 0.8px;
		display: block;
	}

	.input-group {
		background: rgba(255, 255, 255, 0.95);
		border-radius: 16px;
		padding: 24px;
		box-shadow: 0 8px 32px rgba(0, 0, 0, 0.05);
	}

	.input-item {
		margin-bottom: 28px;
		position: relative;
	}

	.input-label {
		display: block;
		font-size: 14px;
		color: #636e72;
		margin-bottom: 8px;
		letter-spacing: 0.5px;
		transition: all 0.3s ease;
	}

	/* 邮箱行布局 */
	.email-row {
		display: flex;
		align-items: center;
	}

	.email-input {
		flex: 1;
		margin-right: 10px;
	}

	.send-button {
		background: #74b9ff;
		color: white;
		border: none;
		border-radius: 6px;
		padding: 0 12px;
		height: 36px;
		font-size: 12px;
		white-space: nowrap;
		transition: all 0.3s;
		display: flex;
		align-items: center;
		justify-content: center;
		box-shadow: 0 2px 6px rgba(116, 185, 255, 0.3);

		&:active {
			transform: scale(0.98);
		}

		&.disabled {
			background: #b2bec3;
			box-shadow: none;
		}
	}

	.modern-input {
		height: 48px;
		font-size: 16px;
		padding: 12px 0;
		border: none;
		background: transparent;
		border-radius: 0;
		transition: all 0.3s ease;

		&:focus {
			outline: none;

			&+.input-underline {
				width: 100%;
				background: #74b9ff;
			}
		}

		&.error {
			&+.input-underline {
				background: #ff7675;
			}
		}
	}

	.placeholder-style {
		color: #b2bec3 !important;
		font-weight: 300;
	}

	.input-underline {
		position: absolute;
		bottom: 0;
		left: 0;
		width: 0;
		height: 2px;
		background: #dfe6e9;
		transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
	}

	.action-group {
		margin-top: 40px;
		padding: 0 24px;
	}

	.auth-button {
		height: 56px;
		border: none;
		border-radius: 12px;
		margin: 12px 0;
		transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
		display: flex;
		align-items: center;
		justify-content: center;
		position: relative;
		overflow: hidden;

		&[disabled] {
			opacity: 0.6;
			filter: grayscale(0.8);
		}

		&::after {
			content: '';
			position: absolute;
			top: 0;
			left: 0;
			width: 100%;
			height: 100%;
			background: rgba(255, 255, 255, 0.1);
			opacity: 0;
			transition: opacity 0.3s ease;
		}

		&:active::after {
			opacity: 1;
		}
	}

	.primary {
		background: linear-gradient(135deg, #74b9ff 0%, #0984e3 100%);
		box-shadow: 0 4px 16px rgba(116, 185, 255, 0.3);
	}

	.text-button {
		background: transparent !important;
		box-shadow: none !important;
	}

	.button-text {
		color: white;
		font-size: 16px;
		font-weight: 600;
		letter-spacing: 1px;
	}

	.secondary-text {
		color: #74b9ff !important;
	}

	/* 错误提示样式 */
	.error-message {
		position: absolute;
		bottom: -20px;
		left: 0;
		font-size: 12px;
		color: #ff7675;
		animation: shake 0.4s ease;
	}

	@keyframes shake {

		0%,
		100% {
			transform: translateX(0);
		}

		25% {
			transform: translateX(5px);
		}

		75% {
			transform: translateX(-5px);
		}
	}
</style>