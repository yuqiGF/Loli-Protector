<template>
	<view class="box"> </view>
	<view class="card">
		<navigator url="/pages/base/base">
			<view class="name">账号资料 </view>
		</navigator>
	</view>
	<view class="card borderBottom">
		<navigator url="/pages/warn/warn">
			<view class="name">报警方式 </view>
		</navigator>
	</view>
	<view class="box"> </view>
	<button class="buTTon">
		账号切换
	</button>
	<view class="box"> </view>
	<button class="buTTon" @click="login()">
		退出登录
	</button>
</template>

<script>
	export default {
		method: {
			login() {
				uni.navigateTo({
					url: '/pages/login/login'
				})
			}
		}
	}
</script>

<style lang='scss' scoped>
	.box {
		width: 100%;
		height: 15px;
		background: rgba(128, 128, 128, 0.3);
	}

	.card {
		margin: 0 auto;
		width: 99%;
		height: 30px;
		border-top: 1px solid rgba(0, 0, 0, 0.3);
	}

	.borderBottom {
		border-bottom: 1px solid rgba(0, 0, 0, 0.3);
	}

	.name {
		font-size: 20px;
		color: black;
		text-align: center;
	}
</style>