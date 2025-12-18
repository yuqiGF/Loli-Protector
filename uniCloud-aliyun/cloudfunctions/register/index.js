'use strict';
const db = uniCloud.database();  //初始化数据库对象
exports.main = async (event, context) => {
	//event为客户端上传的参数
	console.log('event : ', event)
	let status = 0;
	const collection = db.collection("user");  //获取数据库的user表
	const res = await collection.where({
		username: event.username  //查找集合中username与用户输入的一样的字段
	}).get();  //查找结果 
	let user = res.data;  //从查找结果中获取data集合
	if(user.length != 0){  //集合的长度不为零 说明有重复的
		status = 1;
	}
	
	if(user.length == 0){  //没有重复 可以注册
		let res = await collection.add({
			"username":event.username,
			"password":event.password,
			"nickname":event.nickname,
			"mail_option":event.mail_option,
			})
	}
	//返回数据给客户端
	return {"status" : status}
};
