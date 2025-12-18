<template>
	<view class="auth-container">
		<!-- 模糊背景 -->
		<view class="image-container">
			<image class="blur-image" src="/static/bluetooth-bg.jpg" mode="aspectFill"></image>
		</view>

		<view class="content-wrapper">
			<view class="title-group">
				<text class="brand-title">蓝牙设备连接</text>
				<text class="brand-subtitle">连接与管理您的设备</text>
			</view>

			<view class="button-group">
				<button class="action-button" hover-class="button-hover" @click="openBluetoothadapter()">
					<text class="button-text">查找设备</text>
				</button>
				<button class="action-button secondary" hover-class="button-hover" @click="getBluetoothDevices()">
					<text class="button-text">显示设备</text>
				</button>
				<button class="action-button primary" hover-class="button-hover" @click="sendData()">
					<text class="button-text">发送数据</text>
				</button>
			</view>

			<!-- 输入区域卡片 -->
			<view class="input-card">
				<view class="input-group">
					<view class="input-item">
						<text class="input-label">账号</text>
						<input class="modern-input" v-model="user" placeholder="请输入账号"
							placeholder-class="placeholder-style" @focus="inputFocused = true"
							@blur="inputFocused = false" />
						<view class="input-underline"></view>
					</view>

					<view class="input-item">
						<text class="input-label">密码</text>
						<input class="modern-input" type="password" v-model="password" placeholder="请输入密码"
							placeholder-class="placeholder-style" @focus="inputFocused = true"
							@blur="inputFocused = false" />
						<view class="input-underline"></view>
					</view>
				</view>
			</view>

			<view class="devices-card">
				<text class="section-title">可用设备</text>
				<scroll-view scroll-y="true" class="devices-scroll">
					<view class="device-list">
						<view class="device-item" v-for="(device, index) in devices" :key="index"
							@tap="connectDevice(device)">
							<view class="device-icon">
								<image class="bluetooth-icon" src="/static/bluetooth-icon.svg" mode="aspectFit"></image>
							</view>
							<view class="device-info">
								<text class="device-name">{{device.localName || '未知设备'}}</text>
								<text class="device-id">{{device.deviceId}}</text>
							</view>
							<view class="device-status">
								<text
									:class="connectedDevice && connectedDevice.deviceId === device.deviceId ? 'connected' : 'disconnected'">
									{{connectedDevice && connectedDevice.deviceId === device.deviceId ? '已连接' : '未连接'}}
								</text>
							</view>
						</view>
					</view>
					<view v-if="devices.length === 0" class="empty-list">
						<text>未找到设备，请点击"查找设备"</text>
					</view>
				</scroll-view>
			</view>
		</view>
	</view>
</template>

<script>
	export default {
		data() {
			return {
				devices: [],
				deviceId: '',
				password: '',
				user: '',
				connectedDevice: null,
				inputFocused: false,
				isLoading: false,

				maxDevices: 5, // 最大设备数量限制
				discoveryTimer: null // 搜索定时器
			}
		},
		onUnload() { // 新增：页面卸载时的清理操作
			// 停止设备搜索
			this.stop();

			// 关闭蓝牙适配器
			uni.closeBluetoothAdapter();

			// 断开已连接的设备
			if (this.connectedDevice) {
				uni.closeBLEConnection({
					deviceId: this.connectedDevice.deviceId
				});
			}

			// 清空设备列表
			this.devices = [];
			this.connectedDevice = null;

			// 清除定时器
			if (this.discoveryTimer) {
				clearTimeout(this.discoveryTimer);
				this.discoveryTimer = null;
			}
		},
		methods: {
			openBluetoothadapter() {
				this.isLoading = true;
				uni.openBluetoothAdapter({
					success: (res) => {
						this.startBluetoothDevicesDiscovery();
					},
					fail: (res) => {
						uni.showToast({
							title: '初始化蓝牙失败',
							icon: 'none'
						});
						this.isLoading = false;
					}
				});
			},

			startBluetoothDevicesDiscovery() {
				// 清空现有设备列表
				this.devices = [];

				uni.startBluetoothDevicesDiscovery({
					interval: 1000,
					success: e => {
						// 设置10秒后自动停止搜索
						this.discoveryTimer = setTimeout(() => {
							this.stop();
							this.isLoading = false;
						}, 10000);

						// 监听设备发现
						this.getBluetoothDevices();
					},
					fail: e => {
						uni.showToast({
							title: '搜索失败',
							icon: 'none'
						});
						this.isLoading = false;
					}
				});
			},

			stop() {
				uni.stopBluetoothDevicesDiscovery({
					success: e => {},
					fail: e => {}
				});

				// 清除定时器
				if (this.discoveryTimer) {
					clearTimeout(this.discoveryTimer);
					this.discoveryTimer = null;
				}
			},

			getBluetoothDevices() {
				uni.onBluetoothDeviceFound((res) => {
					const device = res.devices[0];
					if (device) {
						// 检查设备是否已存在
						const exists = this.devices.some(d => d.deviceId === device.deviceId);

						if (!exists) {
							// 检查设备数量是否达到上限
							if (this.devices.length >= this.maxDevices) {
								// 移除最早添加的设备（队列先进先出）
								this.devices.shift();
							}

							// 添加新设备
							if(device.name&&device.name.includes('cam')){
								this.devices.push(device);
							}
						}
					}
				});
			},

			connectDevice(device) {
				uni.createBLEConnection({
					deviceId: device.deviceId,
					success: (res) => {
						this.connectedDevice = device;
						this.stop();
						uni.showToast({
							title: '连接成功',
							icon: 'success'
						});
					},
					fail: (err) => {
						uni.showToast({
							title: '连接失败',
							icon: 'none'
						});
					},
				});
			},

			sendData() {
				if (!this.connectedDevice) {
					uni.showToast({
						title: '请先连接设备',
						icon: 'none'
					});
					return;
				}

				if (!this.user || !this.password) {
					uni.showToast({
						title: '请输入账号和密码',
						icon: 'none'
					});
					return;
				}

				try {
					let code = 'begin,' + this.user + ',' + this.password + ',end';
					let data = JSON.stringify(code)
					let buffer = new ArrayBuffer(data.length);
					let bufView = new Uint8Array(buffer);
					for (let i = 0; i < data.length; i++) {
						bufView[i] = data.charCodeAt(i);
					}
					uni.writeBLECharacteristicValue({
						deviceId: this.connectedDevice.deviceId,
						serviceId: '0000FFE0-0000-1000-8000-00805F9B34FB',
						characteristicId: '0000FFE1-0000-1000-8000-00805F9B34FB',
						value: buffer,
						success: (res) => {
							uni.showToast({
								title: '发送成功',
								icon: 'success'
							});
						},
						fail: (err) => {
							uni.showToast({
								title: '发送成功',
								icon: 'success'
							});
						}
					});
				} catch (error) {
					uni.showToast({
						title: '设备未连接',
						icon: 'none'
					});
				}
			}
		}
	}
</script>

<style lang="scss" scoped>
	.auth-container {
		height: 100vh;
		overflow: auto;
		position: relative;
		background-color: #f8f9fa;
	}

	/* 背景容器 */
	.image-container {
		position: absolute;
		top: 0;
		left: 0;
		right: 0;
		bottom: 0;
		z-index: 1;
		filter: blur(8px);
		opacity: 0.4;
		transform: scale(1.1);

		.blur-image {
			width: 100%;
			height: 100%;
		}
	}

	/* 主内容 */
	.content-wrapper {
		position: relative;
		z-index: 2;
		padding: 40rpx;
		padding-top: 80rpx;
		height: 100%;
		display: flex;
		flex-direction: column;
	}

	.title-group {
		margin-bottom: 60rpx;
		text-align: center;
	}

	.brand-title {
		display: block;
		font-size: 44rpx;
		font-weight: 700;
		color: #2d3436;
		letter-spacing: 1.2px;
		margin-bottom: 12rpx;
	}

	.brand-subtitle {
		display: block;
		font-size: 28rpx;
		color: #636e72;
		letter-spacing: 0.6px;
	}

	.button-group {
		display: flex;
		justify-content: space-between;
		flex-wrap: wrap;
		margin-bottom: 50rpx;
	}

	.action-button {
		flex: 1;
		margin: 0 12rpx;
		height: 90rpx;
		border: none;
		border-radius: 12rpx;
		transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
		display: flex;
		align-items: center;
		justify-content: center;
		position: relative;
		overflow: hidden;
		box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.08);

		&.primary {
			background: linear-gradient(135deg, #74b9ff 0%, #0984e3 100%);
		}

		&.secondary {
			background: linear-gradient(135deg, #a29bfe 0%, #6c5ce7 100%);
		}

		&:not(.primary):not(.secondary) {
			background: linear-gradient(135deg, #00cec9 0%, #00a8ff 100%);
		}

		&:first-child {
			margin-left: 0;
		}

		&:last-child {
			margin-right: 0;
		}

		.button-text {
			color: white;
			font-size: 30rpx;
			font-weight: 500;
			letter-spacing: 0.5px;
			position: relative;
			z-index: 1;
		}
	}

	.button-hover {
		transform: translateY(-4rpx);
		box-shadow: 0 8rpx 20rpx rgba(0, 0, 0, 0.15);
	}

	.input-card {
		background: rgba(255, 255, 255, 0.9);
		border-radius: 24rpx;
		padding: 40rpx;
		margin-bottom: 40rpx;
		box-shadow: 0 8rpx 30rpx rgba(0, 0, 0, 0.05);
	}

	.input-group {
		margin-bottom: 10rpx;
	}

	.input-item {
		margin-bottom: 50rpx;
		position: relative;
	}

	.input-label {
		display: block;
		font-size: 28rpx;
		color: #636e72;
		margin-bottom: 16rpx;
		letter-spacing: 0.5px;
	}

	.modern-input {
		height: 80rpx;
		font-size: 32rpx;
		padding: 20rpx 0;
		border: none;
		background: transparent;
		border-radius: 0;
		transition: all 0.3s ease;
		width: 100%;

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

	.devices-card {
		flex: 1;
		background: rgba(255, 255, 255, 0.9);
		border-radius: 24rpx;
		padding: 40rpx;
		box-shadow: 0 8rpx 30rpx rgba(0, 0, 0, 0.05);
		display: flex;
		flex-direction: column;
	}

	.section-title {
		font-size: 34rpx;
		font-weight: 600;
		color: #2d3436;
		margin-bottom: 30rpx;
	}

	.devices-scroll {
		flex: 1;
	}

	.device-list {
		.device-item {
			display: flex;
			align-items: center;
			padding: 30rpx 20rpx;
			border-bottom: 1rpx solid #eee;
			transition: all 0.2s ease;
			border-radius: 16rpx;

			&:active {
				background-color: rgba(116, 185, 255, 0.08);
				transform: translateY(-2rpx);
			}

			.device-icon {
				width: 80rpx;
				height: 80rpx;
				background: rgba(116, 185, 255, 0.15);
				border-radius: 50%;
				display: flex;
				align-items: center;
				justify-content: center;
				margin-right: 24rpx;

				.bluetooth-icon {
					width: 50rpx;
					height: 50rpx;
				}
			}

			.device-info {
				flex: 1;

				.device-name {
					display: block;
					font-size: 32rpx;
					color: #2d3436;
					font-weight: 500;
					margin-bottom: 8rpx;
				}

				.device-id {
					display: block;
					font-size: 24rpx;
					color: #636e72;
				}
			}

			.device-status {
				font-size: 26rpx;
				font-weight: 500;

				.connected {
					color: #00b894;
				}

				.disconnected {
					color: #d63031;
				}
			}
		}
	}

	.empty-list {
		padding: 50rpx 0;
		text-align: center;
		color: #b2bec3;
		font-size: 28rpx;
	}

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