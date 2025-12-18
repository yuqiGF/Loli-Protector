<template>
	<view class="container">
		<!-- 系统信息 -->
		<view class="os-card">
			<view class="os-header">
				<text class="os-name">Loli Protector</text>
				<text class="os-version">v3.0.0</text>
			</view>
			<view class="os-tag">测试版</view>
		</view>

		<!-- 用户信息 -->
		<view class="info-card">
			<view class="info-list">
				<view class="info-item" v-for="(item, index) in infoItems" :key="index">
					<text class="info-label">{{item.label}}</text>
					<text class="info-value">{{item.value}}</text>
				</view>
			</view>

			<!-- 操作按钮 -->
			<view class="action-group">
				<button class="danger-btn" @click="cancel">注销账号</button>
				<button class="primary-btn" @click="exit">退出登录</button>
			</view>
		</view>
	</view>
</template>

<script>
	export default {
		//计算属性，可以对data里的东西进行一些操作
		computed: {
			infoItems() {
				return [{
						label: '设备名称',
						value: 'Loli Protector'
					},
					{
						label: '用户昵称',
						value: this.nickname
					},
					{
						label: '用户ID',
						value: this.id
					},
					{
						label: '用户名(邮箱)',
						value: this.username
					},
					{
						label: '共同使用者',
						value: this.group
					}
				]
			}
		},
		data() {
			return {
				nickname: '',
				id: '',
				username: '',
				group: '',
			}
		},
		onLoad() {
			const list = uni.getStorageSync('list');
			if (list) {
				for (let i = 0; i < list.length; i++) {
					this.group = list[i] + "  " + this.group + "  ";
				}
			}
		},
		onShow() {
			const nickname = uni.getStorageSync('nickname');
			const id = uni.getStorageSync('id');
			const username = uni.getStorageSync('username');
			if (nickname) {
				this.nickname = nickname
			};
			if (id) {
				this.id = id
			};
			if (username) {
				this.username = username
			}
			// console.log(this.id)
		},
		methods: {
			exit() {
				uni.removeStorageSync('nickname'); // 清除掉缓存中的数据
				uni.removeStorageSync('id')
				uni.removeStorageSync('username')
				uni.removeStorageSync('list')
				uni.reLaunch({
					url: '/pages/login/login'
				})
			},
			// changePassword(){
			// 	uni.navigateTo({
			// 		url:'/pages/revise/revise'
			// 	})
			// }
			cancel() {
				uniCloud.callFunction({
					name: 'cancel',
					data: {
						id: this.id
					},
					success: (res) => {
						// console.log(res)
						if (res.result === 1) {
							uni.showToast({
								title: "注销成功",
								icon: 'none'
							})
							uni.reLaunch({
								url: '/pages/login/login'
							})
						} else {
							uni.showToast({
								title: "系统故障",
								icon: 'none'
							})
						}
					}
				})
			}
		}
	}
</script>

<style lang="scss" scoped>
	/* 设计系统变量 */
	:root {
		--primary: #5B8DF1; // 更柔和的科技蓝
		--secondary: #6C5CE7; // 辅色紫
		--danger: #FF7675; // 柔和的珊瑚红
		--bg-gradient: linear-gradient(135deg, #F9FAFB 0%, #F3F6FF 100%);
		--text-primary: #2D3436; // 深灰替代纯黑
		--text-secondary: #636E72;
		--card-shadow: 0 12rpx 40rpx rgba(99, 110, 114, 0.08);
		--card-radius: 32rpx; // 统一圆角变量
	}

	.container {
		padding: 32rpx;
		min-height: 100vh;
		position: relative;
		overflow: hidden;


		&::before {
			content: '';
			position: fixed;
			top: 0;
			left: 0;
			width: 100%;
			height: 100%;
			background: var(--bg-light);
			backdrop-filter: blur(20px) saturate(180%);
			-webkit-backdrop-filter: blur(20px) saturate(180%);
			z-index: -1;
		}

		&::after {
			content: '';
			position: fixed;
			top: -50%;
			left: -50%;
			width: 200%;
			height: 200%;
			background: radial-gradient(circle at 50% 50%,
					rgba(47, 107, 255, 0.1) 0%,
					transparent 60%);
			z-index: -2;
			animation: grain 8s steps(100) infinite;
		}
	}

	@keyframes grain {

		0%,
		100% {
			transform: translate(0, 0);
		}

		10% {
			transform: translate(-5%, -10%);
		}

		20% {
			transform: translate(-15%, 5%);
		}

		30% {
			transform: translate(7%, -25%);
		}

		40% {
			transform: translate(-5%, 25%);
		}

		50% {
			transform: translate(-15%, 10%);
		}

		60% {
			transform: translate(15%, 0%);
		}

		70% {
			transform: translate(0%, 15%);
		}

		80% {
			transform: translate(3%, -35%);
		}

		90% {
			transform: translate(-10%, 10%);
		}
	}


	/* 系统信息卡片 */
	.os-card {
		background: rgba(47, 107, 255, 0.1);
		border-radius: 24rpx;
		padding: 48rpx 32rpx;
		margin-bottom: 48rpx;
		position: relative;
		overflow: hidden;

		&::after {
			content: '';
			position: absolute;
			top: -50%;
			right: -50%;
			width: 200%;
			height: 200%;
			background: radial-gradient(circle at 70% 30%, rgba(47, 107, 255, 0.08) 0%, transparent 60%);
		}
	}

	.os-header {
		display: flex;
		align-items: baseline;
		margin-bottom: 16rpx;
	}

	.os-name {
		font-size: 48rpx;
		font-weight: 600;
		color: var(--primary);
		margin-right: 24rpx;
	}

	.os-version {
		font-size: 28rpx;
		color: var(--text-secondary);
		opacity: 0.8;
	}

	.os-tag {
		display: inline-block;
		padding: 8rpx 24rpx;
		background: rgba(255, 77, 107, 0.1);
		color: var(--danger);
		border-radius: 8rpx;
		font-size: 24rpx;
	}

	/* 信息卡片 */
	.info-card {
		background: #F0FFFF;
		border-radius: 24rpx;
		box-shadow: var(--card-shadow);
		padding: 32rpx;
	}

	.info-list {
		margin-bottom: 48rpx;
	}

	.info-item {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 24rpx 0;
		border-bottom: 1rpx solid rgba(0, 0, 0, 0.05);

		&:last-child {
			border-bottom: none;
		}
	}

	.info-label {
		font-size: 28rpx;
		color: var(--text-secondary);
	}

	.info-value {
		font-size: 30rpx;
		color: var(--text-primary);
		font-weight: 500;
	}

	/* 按钮样式 */
	.action-group {
		display: flex;
		flex-direction: row;
		gap: 32rpx;
		margin-top: 64rpx;
	}

	.primary-btn {
		background: linear-gradient(135deg, #55aaff 0%, #55ffff 100%);
		color: white;
		border-radius: 16rpx;
		padding: 32rpx 48rpx;
		font-size: 32rpx;
		font-weight: 500;
		letter-spacing: 0.5rpx;
		box-shadow: 0 8rpx 24rpx rgba(47, 107, 255, 0.3);
		transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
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
			transition: opacity 0.3s;
		}

		&:active {
			transform: scale(0.97);
			box-shadow: 0 4rpx 12rpx rgba(47, 107, 255, 0.2);

			&::after {
				opacity: 1;
			}
		}
	}

	.danger-btn {
		background: linear-gradient(135deg, rgba(255, 77, 107, 0.1) 0%, rgba(255, 77, 107, 0.05) 100%);
		color: var(--danger);
		border: 1rpx solid rgba(255, 77, 107, 0.15);
		border-radius: 16rpx;
		padding: 32rpx 48rpx;
		font-size: 32rpx;
		font-weight: 500;
		letter-spacing: 0.5rpx;
		transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
		position: relative;

		&::before {
			content: '';
			position: absolute;
			top: 0;
			left: 0;
			width: 100%;
			height: 100%;
			background: rgba(255, 77, 107, 0.05);
			opacity: 0;
			transition: opacity 0.3s;
		}

		&:active {
			transform: scale(0.97);
			background: linear-gradient(135deg, rgba(255, 77, 107, 0.15) 0%, rgba(255, 77, 107, 0.1) 100%);

			&::before {
				opacity: 1;
			}
		}
	}

	/* 暗色模式适配 */
	@media (prefers-color-scheme: dark) {
		.primary-btn {
			background: linear-gradient(135deg, #406EFF 0%, #2F6BFF 100%);
			box-shadow: 0 8rpx 24rpx rgba(0, 0, 0, 0.3);
		}

		.danger-btn {
			background: linear-gradient(135deg, rgba(255, 77, 107, 0.15) 0%, rgba(255, 77, 107, 0.1) 100%);
			border-color: rgba(255, 77, 107, 0.3);
		}
	}
</style>