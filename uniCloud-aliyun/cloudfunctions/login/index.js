'use strict';
const db = uniCloud.database();
exports.main = async (event, context) => {
	//event为客户端上传的参数
	console.log('event : ', event)
	//声明要用到的数据
	let nickname = "";
	let id = "";
	let username = "";
	let mail_option = false;
	let flag = 0; //为0时有错  为1时可以登录
	let list = [];

	//查表
	const collection = db.collection('user')
	const res = await collection.where({ //异步调用  看用户名是否存在
		username: event.username
	}).get() //get到这个返回结果
	// console.log(res.data[0])
	let user = res.data //找到其中的数据集合
	// console.log("用户集合"+user)
	if (user.length == 0) {
		flag = 0 //有错
	}
	if (user.length == 1) { //数据库中存在这个用户
		if (user[0].password === event.password) { //密码正确
			//查询共同使用者
			const users = await collection.get(); //获取全部用户昵称
			list = users.data.map(user => user.nickname) //map(对象名=>返回值)
			// console.log(list)
			flag = 1 //允许登录
			nickname = user[0].nickname
			id = user[0]._id
			username = user[0].username
			mail_option = user[0].mail_option
		} else {
			flag = 0
		}
	}
	//返回数据给客户端
	return {
		"flag": flag,
		"nickname": nickname,
		"id": id,
		"mail_option":mail_option,
		"username": username,
		"list": list
	}
};