<template>
	<view class="area">
	<view class="backGround">
			<image class="backGround" src="/static/loli.png" mode="center"></image>
		</view>
		<view class="box">
			<text>用户名:</text>
			<input class = "" @blur="doInput(username)" type="text" v-model="username" placeholder="请输入手机号" maxlength="11"/>
			<!-- @blur 当失去焦点的时候触发后面的事件   后面的形参就是绑定的输入框的东西-->
		</view>
		<view class="box">
			<text>密码:</text>
			<input class = "" @blur="doInputPassword(password)" type="password" v-model="password" placeholder="请输入密码"/>
		</view>
		<view class="box borderBottom">
			<text>确认密码:</text>
			<input class = "" @blur="doCheckPassword(password)" type="password" v-model="password_confirmed" placeholder="请再次输入密码"/>
		</view>

		<view class="button-area">
			<button class="test-button" @click="register()">确认</button>
			<button class="test-button" @click="back()">返回</button>
		</view>
		
	</view>
</template>

<script>
	export default {
		data() {
			return {
				username:"",
				password:"",
				password_confirmed:"",
				nickname:"",
				testName:0,  //判断是否已经填写  1是没写
				testPassword:0,
				testNickname:0,
				checkPassword:0
			}
		},
		methods: {
			back(){
				uni.navigateBack({
				})  //返回
			},
			//输入框触发事件
			doInput(name){
				var reg = (/^1[3456789]\d{9}$/); //正则表达式
				if(!reg.test(name) && !name == ""){
					this.testName = 0
					uni.showToast({  //弹框提示
						title:'杂鱼电话号不对',
						icon:'error'
					});
					return;
				}
				if(reg.test(name)){
					this.testName = 1
				}
				return
			},
			doCheckPassword(password){
				if(this.password_confirmed == this.password){
					this.checkPassword = 1
				}
				if(this.password_confirmed != this.password){
					this.checkPassword = 0
					uni.showToast({
						title:'前后输入的密码不一致',
						icon:'none'
					})
				}
			},
			doInputPassword(password){
				if(password ==""){
					this.testPassword = 0
					uni.showToast({
						title:'密码不能为空',
						icon:'none'
					})
					return
				}
				if(password !=""){
					this.testPassword = 1
					return
				}
			},
			doInputNickname(nickname){
				if(nickname ==""){
					this.testNickname = 0;
					return
				}
				if(nickname !=""){
					this.testNickname = 1;
					return
				}
			},
			register(){
				if(this.testName == 0 || this.testPassword == 0 || this.testNickname == 0){
					uni.showToast({
						title:'请检查是否填写正确',
						icon:'none'
					})
					return
				}
				if(this.testName == 1 && this.testPassword == 1 && this.testNickname == 1 && this.checkPassword == 1){
					//一切准备就绪 上传云端！
					uniCloud.callFunction({
						name:"register", //云函数名
						data:{  //要传的数据
							username:this.username,
							password:this.password,
							nickname:this.nickname
						},
						success: (res) => {   //获取返回的对象
							// console.log(res)
							let status = res.result.status
							if(status == 1){
								uni.showToast({
									title:'该用户已存在',
									icon:'none'
								})
							}
							if(status == 0){
								uni.showToast({
									title:'注册成功，马上为您跳转到登录页面',
									icon:'loading'
								})
								setTimeout(()=>{
									uni.reLaunch({  //关闭所有页面并且打开指定页面
										url:'/pages/login/login'
									})
								},2000) //延时两秒
							}
						}
					})
				}
			}
		}
	}
</script>

<style lang="scss" scoped>
	.button-area {
	  display: flex;
	}
	.test-button {
	  margin-top:5% ;
	  margin-right: 5%;
	  margin-left: 5%;
	  color: #00007f !important;
	  font-size: 20px;
	  text-shadow: 1px 1px 0px #7CACDE;
	  box-shadow: 1px 1px 1px #BEE2F9;
	  border-radius: 10px;
	  padding: 2px 35px;  /* 内边距 */
	  display: flex; 
	  justify-content: center; /* 水平居中 */
	  align-items: center; /* 垂直居中 */
	  white-space: nowrap; /* 禁止自动换行 */
	}

	.area{
		width: 100vw;
		height: 100vh;
		display: flex; 		/* 使用 Flexbox 布局 */
		flex-direction: column;    /* 纵向排列 */
		justify-content:top; 		/* 水平居中 */
		align-items: center; 		/* 垂直居中 */
	}
	.box{
		display: flex;
		margin: 0 auto;
		width:99%;
		height:40px;
	    align-items: center;
		border-top:1px solid rgba(0,0,0,0.3);
		 text-align: center;
	}
	.backGround {
		width:100%;
		height: 80px;	
	}
	.borderBottom {
		   border-bottom:1px solid rgba(0,0,0,0.3);
	}
</style>