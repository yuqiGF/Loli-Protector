<template>
	<view class="auth-container" :class="{ 'active': isFocused }">
		<!-- 背景容器 -->
		<view class="image-container">
			<image class="blur-image" src="/static/loli.png" mode="aspectFit"></image>
		</view>

		<!-- 主内容 -->
		<view class="content-wrapper">
			<!-- 标题 -->
			<view class="title-group">
				<text class="brand-title">Loli Protector</text>
				<text class="brand-subtitle">为您的居家安全保驾护航</text>
			</view>

			<view class="input-group">
				<!-- 用户名 -->
				<view class="input-item">
					<text class="input-label">邮箱</text>
					<input class="modern-input" placeholder="请输入邮箱" placeholder-class="placeholder-style"
						v-model="username" @focus="handleFocus" @blur="handleBlur" />
					<view class="input-underline"></view>
				</view>

				<!-- 密码 -->
				<view class="input-item">
					<text class="input-label">密码</text>
					<input type="password" class="modern-input" placeholder="请输入密码"
						placeholder-class="placeholder-style" v-model="password" @focus="handleFocus"
						@blur="handleBlur" />
					<view class="input-underline"></view>
				</view>
			</view>

			<!-- 按钮（初始隐藏） -->
			<view class="action-group">
				<view class="forget" @click="forget()">
					忘记密码？点击找回
				</view>
				<button class="auth-button primary" hover-class="button-hover" @click="login">
					<text class="button-text">登 录</text>
				</button>
				<button class="auth-button secondary" hover-class="button-hover" @click="register">
					<text class="button-text secondary-text">注 册</text>
				</button>
			</view>
		</view>
	</view>
</template>

<script>
	export default {
		data() {
			return {
				username: "", //可以用v-model绑定
				password: "",
				isFocused: false,
			}
		},
		methods: {
			//调试login
			// login(){
			// 	uni.switchTab({
			// 		url:`/pages/index/index`
			// 	})
			// },

			handleFocus() {
				this.isFocused = true
			},
			handleBlur() {
				// 当两个输入框都失去焦点且没有内容时恢复
				if (!this.username && !this.password) {
					this.isFocused = false
				}
			},


			login() {
				uniCloud.callFunction({ //调云函数
					name: 'login',
					data: {
						username: this.username,
						password: this.password
					},
					success: (res) => {
						// console.log(res)
						let flag = res.result.flag //获取flag值
						console.log(res.result.flag)
						if (flag == 0) {
							uni.showToast({
								title: '用户名或密码错误',
								icon: 'error'
							})
						}
						if (flag == 1) {
							uni.showToast({
									title: '登录成功',
									icon: 'success'
								}),
								//跳转前把数据存到本地缓存
								uni.setStorageSync('nickname', res.result.nickname),
								uni.setStorageSync("id", res.result.id),
								uni.setStorageSync("mail_option", res.result.mail_option),
								uni.setStorageSync("username", res.result.username),
								uni.setStorageSync("list", res.result.list)
							setTimeout(() => {
								uni.switchTab({
									url: `/pages/index/index`
								})
							}, 2000)
						}
					}
				})
			},
			register() {
				uni.navigateTo({
					url: '/pages/register/register'
				})
			},
			forget() {
				uni.navigateTo({
					url: '/pages/forget/forget'
				})
			}
		}
	}
</script>
<style lang="scss" scoped>
	.forget {
		color: #74b9ff !important;
	}
	
	.auth-container {
		transition: all 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94);

		/* 初始状态 */
		.action-group {
			opacity: 0;
			transform: translateY(40px);
			transition: all 0.3s ease;
		}

		/* 激活状态 */
		&.active {
			transform: translateY(-120px);

			.action-group {
				opacity: 1;
				transform: translateY(0);
			}

			.title-group {
				transform: scale(0.9) translateY(-20px);
				opacity: 0.8;
			}

			.input-group {
				box-shadow: 0 6px 24px rgba(0, 0, 0, 0.08);
			}
		}
	}

	.title-group {
		transition: all 0.3s ease;
		margin-bottom: 40px;
	}

	.input-group {
		transition: box-shadow 0.3s ease;
	}

	.action-group {
		position: relative;
		z-index: 10;
		margin-top: 60px;
	}

	.image-container {
		height: 40vh;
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
		filter: blur(8px);
		opacity: 0.55;
		transform: scale(1.2);
	}

	.content-wrapper {
		position: absolute;
		top: 20%;
		left: 5%;
		right: 5%;
		z-index: 3;
	}

	.brand-title {
		display: block;
		font-size: 32px;
		font-weight: 700;
		color: #2d3436;
		letter-spacing: 1.2px;
		margin-bottom: 8px;
		text-align: center;
		font-family: 'Helvetica Neue', sans-serif;
	}

	.brand-subtitle {
		display: block;
		font-size: 16px;
		color: #636e72;
		text-align: center;
		margin-bottom: 50px;
		letter-spacing: 0.8px;
	}

	.input-group {
		background: rgba(255, 255, 255, 0.95);
		border-radius: 16px;
		padding: 24px;
		box-shadow: 0 8px 32px rgba(0, 0, 0, 0.05);
	}

	.input-item {
		margin-bottom: 1px;
		position: relative;
	}

	.input-label {
		display: block;
		font-size: 14px;
		color: #636e72;
		margin-bottom: 8px;
		letter-spacing: 0.5px;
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

	.secondary {
		background: linear-gradient(135deg, #dfe6e9 0%, #b2bec3 100%);
		box-shadow: 0 4px 16px rgba(178, 190, 195, 0.2);
	}

	.button-text {
		color: white;
		font-size: 16px;
		font-weight: 600;
		letter-spacing: 1px;
		position: relative;
		z-index: 1;
	}

	.button-hover {
		transform: translateY(-1px);
		box-shadow: 0 6px 20px rgba(0, 0, 0, 0.12);
	}

	/* 微交互动画 */
	@keyframes float {

		0%,
		100% {
			transform: translateY(0);
		}

		50% {
			transform: translateY(-8px);
		}
	}

	.image-container {
		animation: float 6s ease-in-out infinite;
	}
</style>