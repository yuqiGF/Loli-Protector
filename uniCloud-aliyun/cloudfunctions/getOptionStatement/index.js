'use strict';
const db = uniCloud.database();
exports.main = async (event, context) => {
	const collection = db.collection("user");  //获取数据库的user表
	const res = await collection.where({
		username: event.username  //查找集合中username与用户输入的一样的字段
	}).get();  //查找结果 
	
	let user = res.data[0];
	return user.mail_option
};
