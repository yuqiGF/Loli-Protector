<template>
	<view class="dashboard-container">
		<!-- 背景层 -->
		<view class="background-layer">
			<image class="background-image" src="/static/loli.png" mode="aspectFill" />
		</view>

		<!-- 主内容 -->
		<view class="main-content">
			<!-- 欢迎标题 -->
			<view class="header-section">
				<text class="welcome-title">您好，{{nickname}}</text>
				<text class="status-text">当前系统运行正常</text>
			</view>

			<!-- 传感器卡片组 -->
			<view class="sensor-grid">
				<!-- vfor遍历传感器数组 -->
				<view class="sensor-card" v-for="(sensor, index) in sensors" :key="index">
					<view class="card-content">
						<view class="sensor-meta">
							<image class="sensor-icon" :src="sensor.icon" />
							<text class="sensor-name">{{sensor.name}}</text>
						</view>
						<text class="sensor-value">{{sensor.value}} {{sensor.unit}}</text>
					</view>
					<view class="sensor-trend" :class="sensor.trend"></view>
				</view>
			</view>

			<!-- 监控区域 -->
			<view class="monitor-section">
				<view class="monitor-header">
					<text class="section-title">实时监控</text>
					<view v-if="!imageSrc" class="status-indicator">
						<view class="status-dot-off"></view>
						<text class="status-label">离线</text>
					</view>
					<view v-else class="status-indicator">
						<view class="status-dot-on"></view>
						<text class="status-label">在线</text>
					</view>
				</view>
				<view class="video-container">
					<image class="video-stream" :src="imageSrc" mode="aspectFit">
						<view v-if="!imageSrc" class="stream-placeholder">
							<text class="loading-text">监控设备离线中...</text>
						</view>
					</image>
				</view>
			</view>

			<view class="monitor-input">
				<view class="input-label">
					请输入设备ip后两段:
				</view>
				<input type="text" v-model="ip" placeholder="如:21.78" class="ip-input" />
				<button class="confirm-btn" @click="connectWebSocket">确定</button>
			</view>

			<view class="function-card">
				<text class="section-title">功能控制</text>
				<view class="function-buttons">
					<!-- 异常记录按钮 -->
					<view class="button-wrapper" @click="exception">
						<view class="function-button">
							<image class="button-icon" src="/static/exception.png" />
							<view class="button-dot"></view>
						</view>
						<text class="button-label">异常记录</text>
					</view>

					<!-- 数据分析按钮 -->
					<view class="button-wrapper" @click="deepseek_page">
						<view class="function-button">
							<image class="button-icon" src="/static/analysis.png" />
							<view class="button-dot"></view>
						</view>
						<text class="button-label">数据分析</text>
					</view>

					<!-- 蓝牙按钮 -->
					<view class="button-wrapper" @click="blueTeeth_page">
						<view class="function-button">
							<image class="button-icon" src="/static/blue.png" />
							<view class="button-dot"></view>
						</view>
						<text class="button-label">蓝牙连接</text>
					</view>
				</view>
			</view>

		</view>
	</view>
</template>
//switch里加上冒号就是传递数据 @change用于监听数据的变化 数据变化了就把监听到的东西传给后面的函数

<script>
	//vue不能直接使用node语句 需要使用ES6的import模块调用key.js来生成token
	import {
		createCommonToken
	} from '@/key.js'

	import {
		Worker
	} from '@/uni_modules/xianxu-worker/js_sdk/index.js'


	export default { //写变量 上面可以用两个花括号来绑定
		data() {

			return {
				sensors: [{
						name: '温度',
						value: '--',
						unit: '℃',
						icon: '/static/temp.png',
						trend: 'stable'
					},
					{
						name: '湿度',
						value: '--',
						unit: '%',
						icon: '/static/humi.png',
						trend: 'stable'
					},
					{
						name: '酒精浓度',
						value: '--',
						unit: 'mg/L',
						icon: '/static/ox.png',
						trend: 'stable'
					},
					{
						name: '光照强度',
						value: '--',
						unit: 'lx',
						icon: '/static/light.png',
						trend: 'stable'
					}

				],
				nickname: '',
				//⭐这里赋值的位置得改
				// humi: '',
				// temp: '',
				// light: '',
				token: '',
				product_id: '',
				filepath: '',
				fid: '',

				warnSrc: '',
				// old_image:'',  //旧的图片
				refreshInterval: null,

				imageSrc: '',
				socket: null,
				warn_image: 0,
				warn_imageSrc: '',


				light_FLAG: 2000, // ⭐常量
				temp_FLAG: 35,
				humi_FLAG: 90,
				ox_FLAG: 24,
				intervalId: null, //存用于监听的定时器

				mail_option: null,

				plus: null,

				//设备是否连接
				blueTeethKey: false,

				ip: ''
			}
		},
		//下拉刷新
		onPullDownRefresh() {
			console.log('refresh');
			setTimeout(function() {
				uni.stopPullDownRefresh();
			}, 1000);
		},
		//生命周期钩子  在页面加载完成时显示
		mounted() {

			// this.warnSrc = `http://192.168.21.78/warn?t=${Date.now()}`;
			//    // 可选：定时刷新（若流不自动更新）
			// this.interval = setInterval(() => {
			//       this.warnSrc = `http://192.168.21.78/warn?t=${Date.now()}`;
			// }, 1000);
		},
		beforeDestroy() {
			clearInterval(this.interval);
		},
		onLoad(options) {
			// // console.log("接收到的数据"+nickname)
			// this.name = decodeURIComponent(options.nickname)
			// console.log(options + 'ciallo')
			// 注意：author_key应该从环境变量或配置文件中获取
			// 此处使用占位符，实际使用时请替换为真实的author_key
			const params = {
				author_key: process.env.AUTHOR_KEY || 'YOUR_AUTHOR_KEY_HERE',
				version: '2022-05-01',
				user_id: '427691',
			}
			this.token = createCommonToken(params);
			// console.log(this.token)
			uni.setStorageSync('token', this.token)

			this.startMultiMonitoring();


			//连接视频流
			// this.connectWebSocket()

		},
		onUnload() {
			this.closeWebSocket();
		},

		//界面运行时显示 
		onShow() {
			const nickname = uni.getStorageSync('nickname'); //从本地缓存中读取
			if (nickname) {
				this.nickname = nickname;
			}
			//邮件测试
			// this.mailtest("ceshi","test")
			
			//判断阈值是否超标
			setInterval(()=>{
				this.judge()
			},2000)


			//阿里云上传测试

			// this.uploadToAliCloud('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=')
			// this.uploadPicture(
			// 	'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII='
			// 	)

			//调用百度人体识别测试

			// this.bodyScan()

			// this.fetchDevData(); //获取设备最近一次上传的数据
			// this.getPicture();

			//启动监听
			// this.startMonitoring()

			//启动多线程监听⭐
			// this.startMultiMonitoring();

			//图片的删除
			// setTimeout(()=>{
			// 	this.deletePicture()
			// },10000)
		},


		//方法
		methods: {
			//蓝牙
			blueTeeth_page() {
				uni.navigateTo({ //调用uni的导航组件
					url: '/pages/blueTeeth/blueTeeth',
				});
			},

			async mailtest(title, content) {
				console.log("邮件测试")
				uniCloud.callFunction({
					name: "mail",
					data: {
						option: {
							to: uni.getStorageSync("username"), // 收件人邮箱
							subject: title, // 邮件主题
							html: content, // 邮件正文
							from: '15738352551@163.com'
						}
					}
				}).then((res) => {
					console.log(res);
				}).catch((err) => {
					console.log(err);
				})
			},

			// 创建WebSocket连接
			connectWebSocket() {
				// 替换为你的 ESP32 IP 地址
				const wsUrl = `ws://192.168.${this.ip}/ws`

				this.socket = uni.connectSocket({
					url: wsUrl,
					success: () => {
						console.log('WebSocket 连接成功')
					},
					fail: (err) => {
						console.error('连接失败:', err)
						setTimeout(() => this.connectWebSocket(), 1000) // 1秒后重连
					}
				})

				this.socket.onMessage(res => {
					// console.log(res)
					try {
						const {
							header,
							content
						} = this.parseMultipartData(res.data);
						console.log('报警状态:', header); // 输出 "no warn" 或其他状态
						//储存当前这张图片
						// this.old_image = content;
						this.updateImage(content);
						// this.bodyScan(content);

						if (header === 'warn') {
							console.log("画面异常")
							this.mailtest("画面异常","检测到画面异常，请注意查看")
							// this.sendmail("监控异常", "检测到异常画面，请注意查看")
							uni.showToast({
								title: "画面异常",
								icon: 'none'
							})
							//调用判断逻辑捕获异常
							// this.warn_image = 1;

							// ⭐ 保存异常帧
							// this.warn_imageSrc = `data:image/jpeg;base64,${content}`;

							//上传到阿里云
							// this.uploadToAliCloud(content)
							// 
							// this.judge();
						}
					} catch (e) {
						console.error('解析消息失败:', e.message);
						// 可选：发送错误通知或尝试重连
						setTimeout(() => this.connectWebSocket(), 1000)
					}
				});

				// this.socket.onMessage(res => {
				// 	// console.log("收到消息")
				// 	// console.log(res)
				// 	// this.updateImage(res.data)
				// 	try{
				// 		const { header, content } = this.parseMultipartData(res.data)
				// 		console.log(header)
				// 		// console.log(content)
				// 		this.updateImage(content)
				// 	}catch(e){
				// 		console.error('解析失败:', e);
				// 	}
				// })

				//连接意外断开后1秒自动重连
				this.socket.onClose(() => {
					console.log('WebSocket 连接关闭')
					setTimeout(() => this.connectWebSocket(), 1000) // 1秒后重连
				});

				this.socket.onError(err => {
					console.error('WebSocket 错误:', err)
					console.log(err)
				})
			},

			//旧的更新图片代码
			updateImage(base64Data) {
				//判断逻辑可能有误
				// const newSrc = `data:image/jpeg;base64,${base64Data}`;
				this.imageSrc = `data:image/jpeg;base64,${base64Data}`
				// if (newSrc !== this.imageSrc) {
				//   // 只有真实变更时更新
				//   this.imageSrc = newSrc;
				//   // 回收旧图片内存
				//   if (this.prevImageSrc) {
				//     URL.revokeObjectURL(this.prevImageSrc);
				//   }
				//   this.prevImageSrc = newSrc;
				// }
				// this.old_image = base64Data; // 将更新后的值保存

				//不行的话保底方法是直接给this.imageSrc赋值`data:image/jpeg;base64,${base64Data}`
				// if(!(base64Data === this.old_image) ){
				// 	this.imageSrc = `data:image/jpeg;base64,${base64Data}`
				// }

				// console.log(base64Data);
			},


			closeWebSocket() {
				if (this.socket) {
					this.socket.close()
					this.socket = null
				}
			},

			parseMultipartData(data) {
				// 使用正则分割 \n 和 \r\n
				const parts = data.split(/\r?\n/).map(item => item.trim());

				// console.log('分割结果:', parts);

				// 消息头尾
				if (parts[0] !== 'boundary' || parts[parts.length - 1] !== 'boundary') {
					throw new Error('消息格式无效: 缺少 boundary 标记');
				}

				//返回头和内容
				return {
					header: parts[1], // "no warn"
					content: parts.slice(2, -1).join('\n') // 图片数据流
				};
			},

			//上传图片到云端 (到onenet，只能手动选择图片，暂无解决方法)
			uploadPicture(picture) {
				uni.chooseImage({
					success: (chooseImageRes) => {
						const tempFilePaths = chooseImageRes.tempFilePaths;
						console.log(tempFilePaths[0])
						uni.uploadFile({
							url: 'https://iot-api.heclouds.com/device/file-upload', //仅为示例，非真实的接口地址
							filePath: tempFilePaths[0],
							name: 'file',
							formData: {
								'product_id': '7ad2Zwp7Gv',
								'device_name': 'chuanganqi',
							},
							header: {
								'authorization': this.token, //服务器请求头信息 安全鉴权就是前面的密钥
							},
							success: (uploadFileRes) => {
								console.log(uploadFileRes.data);
							}
						});
					}
				});
			},

			//⭐直接上传base64数据到阿里云
			uploadToAliCloud(src) {
				uniCloud.callFunction({
					name: "uploadPicture",
					data: {
						src: src,
					},
					success: (res) => {
						console.log("上传成功")
					}
				})
			},

			//多线程获取数据
			async startMultiMonitoring() {
				console.log('multi')
				this.worker1 = await Worker('_www/static/getData.js')

				this.worker1.start()

				//传送
				this.worker1.postMessage(this.token)

				// 接收消息
				this.worker1.message = (e) => {
					// console.log(e)
					//正则表达式把数据拆出来
					const match = e.match(
						/([-+]?\d*\.?\d+)\s+([-+]?\d*\.?\d+)\s+([-+]?\d*\.?\d+)\s+([-+]?\d*\.?\d+)/);
					// console.log(match)
					if (match) {
						//⭐这里给传感器数组的value赋值，[0]是原始数据,是用空格分开的多个数据
						this.sensors[0].value = match[3]
						this.sensors[1].value = match[4]
						this.sensors[2].value = match[1]
						this.sensors[3].value = match[2]
						//存在缓存里，给deepseek用
						uni.setStorageSync('temp', this.sensors[0].value)
						uni.setStorageSync('humi', this.sensors[1].value)
						uni.setStorageSync('ox', this.sensors[2].value)
						uni.setStorageSync('voice', this.sensors[3].value)
						//判断是否异常
						this.judge()
					}
				}

			},

			// // 启动监控
			// startMonitoring() {
			// 	this.fetchDevData(); // 立即执行一次
			// 	// this.getPicture();

			// 	// 设置定时器（每3秒检查一次）
			// 	this.intervalId = setInterval(() => {
			// 		this.fetchDevData();
			// 		// this.getPicture();
			// 	}, 5000);
			// },

			// // 停止监控
			// stopMonitoring() {
			// 	if (this.intervalId) {
			// 		clearInterval(this.intervalId);
			// 		this.intervalId = null;
			// 	}
			// },

			//定义方法判断异常
			judge() {
				if (this.sensors[2].value > this.ox_FLAG) {
					// console.log(Date.now())
					getApp().globalData.content = "酒精浓度异常"
					getApp().globalData.value = this.sensors[2].value
					getApp().globalData.time = Date.now()
					console.log("酒精浓度异常")
					//发送报警邮件
					// this.sendmail("湿度异常",`时间${Date.now()},当前湿度为${this.sensors[1].value},请注意居家安全`)
				}
				
				if (this.sensors[1].value > this.humi_FLAG) {
					// console.log(Date.now())
					getApp().globalData.content = "湿度异常"
					getApp().globalData.value = this.sensors[1].value
					getApp().globalData.time = Date.now()
					//发送报警邮件
					// this.sendmail("湿度异常",`时间${Date.now()},当前湿度为${this.sensors[1].value},请注意居家安全`)
				}

				if (this.sensors[0].value > this.temp_FLAG) {
					// console.log("温度异常")
					// console.log(Date.now())
					getApp().globalData.content = "温度异常"
					getApp().globalData.value = this.sensors[0].value
					getApp().globalData.time = Date.now()

					// this.sendmail("温度异常",`时间${Date.now()},当前温度为${this.sensors[0].value},请注意居家安全`)
				}
				if (this.warn_image === 1) {
					getApp().globalData.content = "监控异常"
					getApp().globalData.image = `data:image/jpeg;base64,${this.warn_imageSrc}`;
					getApp().globalData.time = Date.now()
					this.warn_image = 0

				}
			},

			//百度云图像识别
		bodyScan(base64) {
			// 注意：百度云API密钥应该从环境变量或配置文件中获取
			// 此处使用占位符，实际使用时请替换为真实的API密钥
			const api_key = process.env.BAIDU_API_KEY || 'YOUR_BAIDU_API_KEY_HERE'
			const secret_key = process.env.BAIDU_SECRET_KEY || 'YOUR_BAIDU_SECRET_KEY_HERE'
			const token_url = 'https://aip.baidubce.com/oauth/2.0/token'
			const api_url = 'https://aip.baidubce.com/rest/2.0/image-classify/v1/body_attr'
			//获取百度token
			uni.request({
				url: `${token_url}?client_id=${api_key}&client_secret=${secret_key}&grant_type=client_credentials`,
					method: 'GET',
					header: {
						'Content-Type': 'application/json',
						'Accept': 'application/json'
					},

					success: (res) => {
						// console.log(res)
						console.log(res.data.access_token)
						const body_token = res.data.access_token

						//进行URL编码
						const encodedData = encodeURIComponent(base64);
						// console.log(encodedData)

						//进行人体识别
						uni.request({
							method: 'POST',
							url: api_url,
							headers: {
								'Content-Type': 'application/x-www-form-urlencoded',
								'Accept': 'application/json',
							},
							data: {
								access_token: res.data.access_token,
								image: encodeURIComponent(base64),
								type: 'is_human',
							},
							success: (res) => {
								console.log(res)
							},
							fail: (res) => {
								console.log(res)
							}
						})
					}

				})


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
			},
			//fa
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



			/*
						// //定义一个函数 从云端获取数据
						// fetchDevData() {
						// 	//获取http请求
						// 	uni.request({
						// 		//物模型地址 获取设备属性(查文档)
						// 		url: 'https://iot-api.heclouds.com/thingmodel/query-device-property',
						// 		method: 'GET',
						// 		data: {
						// 			product_id: '7ad2Zwp7Gv',
						// 			device_name: 'chuanganqi',
						// 		},
						// 		header: {
						// 			'authorization': this.token, //服务器请求头信息 安全鉴权就是前面的密钥
						// 		},
						// 		//请求成功就回调这个函数
						// 		success: (res) => {
						// 			// console.log("属性返回值")
						// 			// console.log(res.data); //⭐返回的数据（返回的整个数据就叫做data）要从F12页面的console里找
						// 			//顺着返回值一直往下找（.）
						// 			// console.log(res.data.data[0].value);
						// 			
						// 			//将解析值赋给变量
						// 			this.temp = res.data.data[0].value
						// 			this.humi = res.data.data[1].value;
						// 			// this.led = res.data.data[1].value === "true" ? true : false; //返回的是字符串 所以要加工一下
						// 			// this.temp = res.data.data[2].value;

						// 			//判断是否异常
						// 			this.judge();
						// 		}
						// 	});
						// },


						// //通过http协议获取图片
						// getPicture() {
						// 	uni.request({
						// 		url: 'https://iot-api.heclouds.com/device/file-list',
						// 		method: 'GET',
						// 		data: {
						// 			product_id: "sAJJ3pf4d4",
						// 			device_name: "ov2640",
						// 		},
						// 		header: {
						// 			'authorization': this.token, //服务器请求头信息 安全鉴权就是前面的密钥
						// 		},
						// 		success: res => {
						// 			// console.log("图片列表")
						// 			// console.log(res)
						// 			// 关键步骤：将 UTSJSONObject2 转为普通对象
						// 			const response = JSON.parse(JSON.stringify(res.data));
						// 			// console.log("文件id：" + response.data.list[0].fid) //暂时只取第一个
						// 			this.fid = response.data.list[0].fid
						// 			this.download()
						// 		},
						// 		fail() {
						// 			// console.log("失败")
						// 		}
						// 	});
						// },
						// download() { //从云端下载到本地
						// 	uni.downloadFile({
						// 		url: `https://iot-api.heclouds.com/device/file-download?fid=${this.fid}`,
						// 		success: (res) => {
						// 			if (res.statusCode === 200) {
						// 				// console.log('下载成功');
						// 				// console.log(res)
						// 				this.filepath = res.tempFilePath //查找文档可知 保存的东西被放在了零食路径里
						// 			}
						// 		}
						// 	});
						// },

						// //从云端删除文件
						// deletePicture() {
						// 	uni.request({
						// 		url: 'https://iot-api.heclouds.com/device/file-delete',
						// 		method: 'POST',
						// 		data: {
						// 			fid: this.fid, //⭐暂时只删除当前这个
						// 		},
						// 		header: {
						// 			'authorization': this.token, //服务器请求头信息 安全鉴权就是前面的密钥
						// 		},
						// 		success: (res) => {
						// 			// console.log(res)
						// 			uni.showToast({
						// 				title: "文件已自动清理",
						// 				icon: 'none'
						// 			})
						// 		}
						// 	})
						// },
			*/
			//定义一个方法实现页面跳转
			exception(url) {
				uni.navigateTo({ //调用uni的导航组件
					url: '/pages/exception/exception',
				});
			},
			onTabItemTap(index) {
				// 根据index跳转到对应的tab页面
				const pages = [
					'/pages/index/index',
					'/pages/warn/warn',
					'/pages/account/account'
				];
				uni.switchTab({
					url: pages[index]
				});
			},
			deepseek_page() {
				uni.navigateTo({ //调用uni的导航组件
					url: '/pages/deepseek/deepseek',
				});
			}
		}
	}
</script>

<style lang="scss" scoped>
	.dashboard-container {
		height: 100vh;
		width: 100vw;
		background: linear-gradient(175deg, #f8f9fa 0%, #e9ecef 100%);
		position: relative;
		overflow-x: hidden;
	}

	.background-layer {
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
			z-index: 1;
		}
	}

	.background-image {
		width: 100%;
		height: 100%;
		object-fit: cover;
		filter: blur(12px);
		opacity: 0.4;
		transform: scale(1.2);
	}

	.main-content {
		position: absolute;
		top: 24%;
		left: 5%;
		right: 5%;
		z-index: 2;
	}

	.header-section {
		margin-bottom: 32px;
		text-align: center;
	}

	.welcome-title {
		font-size: 36px;
		font-weight: 700;
		color: #2d3436;
		letter-spacing: 1.2px;
		display: block;
		margin-bottom: 8px;
	}

	.status-text {
		font-size: 14px;
		color: #74b9ff;
		letter-spacing: 0.8px;
	}

	.sensor-grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
		gap: 16px;
		margin-bottom: 32px;
	}

	.sensor-card {
		background: rgba(255, 255, 255, 0.95);
		border-radius: 16px;
		padding: 20px;
		box-shadow: 0 8px 24px rgba(0, 0, 0, 0.06);
		transition: transform 0.3s ease;

		&:active {
			transform: scale(0.98);
		}
	}

	.sensor-meta {
		display: flex;
		align-items: center;
		margin-bottom: 12px;
	}

	.sensor-icon {
		width: 32px;
		height: 32px;
		margin-right: 12px;
	}

	.sensor-name {
		font-size: 14px;
		color: #636e72;
		font-weight: 500;
	}

	.sensor-value {
		display: block;
		font-size: 24px;
		font-weight: 700;
		color: #2d3436;
		text-align: center;
	}

	.sensor-trend {
		height: 4px;
		border-radius: 2px;
		margin-top: 12px;

		&.up {
			background: #00b894;
		}

		&.down {
			background: #d63031;
		}

		&.stable {
			background: #dfe6e9;
		}
	}

	.monitor-section {
		background: rgba(255, 255, 255, 0.95);
		border-radius: 24px;
		padding: 24px;
		box-shadow: 0 8px 32px rgba(0, 0, 0, 0.08);
	}

	.monitor-input {
		background: rgba(255, 255, 255, 0.95);
		border-radius: 24px;
		padding: 20rpx 24rpx;
		box-shadow: 0 8px 32px rgba(0, 0, 0, 0.08);
		margin-top: 15rpx;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16rpx;
	}

	.input-label {
		font-size: 14px;
		color: #636e72;
		white-space: nowrap;
	}

	.ip-input {
		flex: 1;
		height: 40px;
		padding: 0 12px;
		background: #f8f9fa;
		border-radius: 8px;
		font-size: 14px;
		color: #2d3436;
		border: 1px solid #dfe6e9;
	}

	.confirm-btn {
		background: #74b9ff;
		color: white;
		border-radius: 8px;
		padding: 0 20px;
		height: 40px;
		line-height: 40px;
		font-size: 14px;
		font-weight: 500;
		border: none;
		box-shadow: 0 4px 12px rgba(116, 185, 255, 0.3);
		transition: all 0.3s ease;

		&:active {
			transform: scale(0.95);
			background: #0984e3;
		}
	}

	.monitor-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 20px;
	}

	.section-title {
		font-size: 20px;
		font-weight: 600;
		color: #2d3436;
	}

	.status-indicator {
		display: flex;
		align-items: center;
	}

	// 状态显示
	.status-dot-on {
		width: 8px;
		height: 8px;
		border-radius: 50%;
		background: #00b894;
		margin-right: 8px;
	}

	.status-dot-off {
		width: 8px;
		height: 8px;
		border-radius: 50%;
		background: #ff0000;
		margin-right: 8px;
	}

	.status-label {
		font-size: 12px;
		color: #636e72;
	}

	.video-container {
		border-radius: 16px;
		overflow: hidden;
		background: #f8f9fa;
		height: 40vh;
		position: relative;
	}

	.video-stream {
		width: 100%;
		height: 100%;
	}

	.stream-placeholder {
		position: absolute;
		top: 0;
		left: 0;
		right: 0;
		bottom: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		background: rgba(255, 255, 255, 0.9);
	}

	.loading-text {
		color: #b2bec3;
		font-size: 14px;
	}

	.monitor-controls {
		display: grid;
		grid-template-columns: repeat(2, 1fr);
		gap: 16px;
		margin-top: 24px;
	}

	.control-button {
		height: 48px;
		border: none;
		border-radius: 12px;
		background: rgba(116, 185, 255, 0.1);
		display: flex;
		align-items: center;
		justify-content: center;
		transition: all 0.3s ease;

		&:active {
			background: rgba(116, 185, 255, 0.2);
		}

		text {
			color: #74b9ff;
			font-size: 14px;
			font-weight: 500;
			margin-left: 8px;
		}
	}

	.button-icon {
		width: 20px;
		height: 20px;
	}


	/* 功能卡片样式 */
	.function-card {
		background: rgba(255, 255, 255, 0.95);
		border-radius: 24px;
		padding: 32rpx;
		margin-top: 40rpx;
		box-shadow: 0 8rpx 32rpx rgba(0, 0, 0, 0.08);
	}

	.function-buttons {
		display: flex;
		justify-content: space-between;
		margin-top: 32rpx;
	}

	.button-wrapper {
		display: flex;
		flex-direction: column;
		align-items: center;
		width: 33%;
	}

	.function-button {
		position: relative;
		width: 120rpx;
		height: 120rpx;
		border-radius: 50%;
		background: linear-gradient(135deg, #74b9ff 0%, #00c5e3 100%);
		box-shadow: 0 8rpx 20rpx rgba(116, 185, 255, 0.3);
		display: flex;
		align-items: center;
		justify-content: center;
		transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);

		/* 添加状态点 */
		.status-indicator {
			position: absolute;
			top: 10rpx;
			right: 10rpx;
			width: 24rpx;
			height: 24rpx;
			border-radius: 50%;
			background: #dfe6e9;
			border: 2rpx solid white;

			&.connected {
				background: #00b894;
			}

			&.disconnected {
				background: #d63031;
			}
		}

		/* 点击反馈效果 */
		&:active {
			transform: scale(0.92);
			box-shadow: 0 4rpx 12rpx rgba(116, 185, 255, 0.4);
		}

		&::after {
			content: '';
			position: absolute;
			top: 0;
			left: 0;
			width: 100%;
			height: 100%;
			border-radius: 50%;
			background: rgba(255, 255, 255, 0.1);
			opacity: 0;
			transition: opacity 0.3s ease;
		}

		&:active::after {
			opacity: 1;
		}
	}

	/* 功能按钮图标 */
	.button-icon {
		width: 56rpx;
		height: 56rpx;
		filter: brightness(0) invert(1);
		transition: transform 0.3s ease;
	}

	.button-wrapper:hover .button-icon {
		transform: scale(1.1);
	}

	/* 功能按钮标签 */
	.button-label {
		margin-top: 16rpx;
		font-size: 28rpx;
		color: #636e72;
		font-weight: 500;
		text-align: center;
	}

	/* 微交互动画（按钮的悬浮效果） */
	.button-wrapper:hover .function-button {
		transform: translateY(-6rpx);
		box-shadow: 0 12rpx 26rpx rgba(116, 185, 255, 0.4);
	}

	/* 按钮微光效果 */
	.button-dot {
		position: absolute;
		bottom: -15rpx;
		width: 10rpx;
		height: 10rpx;
		border-radius: 50%;
		background: rgba(255, 255, 255, 0.4);
		opacity: 0;
		transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
	}

	.button-wrapper:hover .button-dot {
		opacity: 1;
		transform: translateY(20rpx);
	}
</style>