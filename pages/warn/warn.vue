<template>
	<view class="container">
		<view class="card-list">
			<view class="card" v-for="(item, index) in controls" :key="index">
				<view class="card-content">
					<text class="control-label">{{ item.name }}</text>
					<switch :checked="item.value" @change="item.handler"
						:class="['control-switch', { 'active': item.value }]"
						:color="item.value ? '#2F6BFF' : '#ddd'" />
				</view>
			</view>
		</view>
	</view>
</template>

<script>
	import {
		createCommonToken
	} from '@/key.js'

	export default {
		data() {
			return {
				controls: [{
						name: '灯光报警',
						value: false, // 初始状态
						handler: this.onledSwitch //触发后执行的函数
					},
					{
						name: '邮件报警',
						value: uni.getStorageSync("mail_option") || false,
						handler: this.mail
					},
				],


				token: '',

			}
		},
		onLoad() {
			// 注意：author_key应该从环境变量或配置文件中获取
			// 此处使用占位符，实际使用时请替换为真实的author_key
			const params = {
				author_key: process.env.AUTHOR_KEY || 'YOUR_AUTHOR_KEY_HERE',
				version: '2022-05-01',
				user_id: '427691',
			}
			this.token = createCommonToken(params);
			//获取开关状态
			// this.getState();
		},
		onShow() {
			//持续更新云端的开关状态
			// setInterval(() => {
			// 	this.getState()
			// }, 2000)
			const mailOption = uni.getStorageSync("mail_option") || false;
			this.controls[2].value = mailOption;
		},
		methods: {
			getState() {
				uni.request({
					url: 'https://iot-api.heclouds.com/thingmodel/query-device-property',
					method: 'GET',
					data: {
						product_id: '7ad2Zwp7Gv',
						device_name: 'chuanganqi',
					},
					header: {
						'authorization': this.token,
					},
					success: (res) => {
						// console.log("获取到的开关状态" + res.data.data[2].value)
						this.controls[0].value = res.data.data[2].value //onenet平台上开关的位置
					}
				});
			},

			onledSwitch(event) { //设置一个形参接收led的状态   接收到的是一个完整的事件，需要自己去找具体位置
				// console.log(event.detail.value);
				let value = event.detail.value
				console.log(value)
				//获取http请求

				uni.request({
					url: 'https://iot-api.heclouds.com/thingmodel/set-device-property',
					method: 'POST',
					data: {
						product_id: '7ad2Zwp7Gv', //7ad2Zwp7Gv传感器  PdREQ003cH测试
						device_name: 'chuanganqi',
						params: {
							"swi": value //这里的名字是物联网平台上的标识符
						} //键值对的方式设置数值
					},
					header: {
						'authorization': this.token, //服务器请求头 安全鉴权就是前面的密钥
					},
					//请求成功就会调这个函数
					success: (res) => {
						console.log('LED' + (value ? "开启" : "关闭"));
						console.log(res);
						if(res.data.code===10411){
							this.onledSwitch(event)
						}
					},
					fail: (res) => {
						console.log("重发")

					}
				});

			},

			mail(event) {
				const newValue = event.detail.value;
				const oldValue = this.controls[2].value; // 保存旧值用于回滚

				// 更新UI状态（乐观更新）
				this.controls[2].value = newValue;

				uniCloud.callFunction({
					name: 'changeMailOption',
					data: {
						mail_option: newValue,
						username: uni.getStorageSync("username")
					},
					success: (res) => {
						if (res.result.flag === 1) {
							uni.showToast({
								title: "操作成功"
							});
							// 更新本地缓存
							uni.setStorageSync("mail_option", newValue);
						} else {
							uni.showToast({
								title: res.result.message || "操作失败",
								icon: "none"
							});
							// 回滚UI状态
							this.controls[2].value = oldValue;
						}
					},
					fail: () => {
						uni.showToast({
							title: "请求失败，请重试",
							icon: "none"
						});
						// 回滚UI状态
						this.controls[2].value = oldValue;
					}
				});
			},
		}
	}
</script>

<style lang="scss" scoped>
	/* 统一设计系统变量 */
	:root {
		--primary: #2F6BFF;
		--bg-light: #F9FAFF;
		--text-primary: #1A1A1A;
		--text-secondary: #666;
		--card-shadow: 0 12rpx 24rpx rgba(47, 107, 255, 0.08);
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
			animation: grain 8s steps(100) infinite; //背景动画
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

	.card-list {
		display: grid;
		gap: 24rpx;
	}

	.card {
		background: rgba(255, 255, 255, 0.65);
		backdrop-filter: blur(12px) saturate(160%);
		-webkit-backdrop-filter: blur(12px) saturate(160%);
		border: 1px solid rgba(255, 255, 255, 0.3);
		border-radius: 10px;
		box-shadow:
			0 8rpx 32rpx rgba(47, 107, 255, 0.1),
			inset 0 0 16rpx rgba(255, 255, 255, 0.2);

		&:active {
			background: rgba(255, 255, 255, 0.75);
		}
	}


	.card-content {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 32rpx;
	}

	.control-label {
		font-size: 34rpx;
		font-weight: 500;
		color: var(--text-primary);
		letter-spacing: 0.5rpx;
	}

	.control-switch {
		transform: scale(1.2);
		transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);

		&.active ::v-deep .wx-switch-input {
			background: var(--primary) !important;
			border-color: var(--primary) !important;
		}
	}

	/* 适配暗色模式 */
	@media (prefers-color-scheme: dark) {
		:root {
			--bg-light: #1A1A1A;
			--text-primary: rgba(255, 255, 255, 0.87);
			--card-shadow: 0 12rpx 24rpx rgba(0, 0, 0, 0.2);
		}

		.card {
			background: #2D2D2D;
		}
	}
</style>