'use strict';
const db = uniCloud.database();  //初始化数据库对象

exports.main = async (event, context) => {
	//event为客户端上传的参数
	console.log('event : ', event)
	const collection = db.collection("picture");
	collection.add({
		name:`warn_${Date.now()}`,
		src:`data:image/jpeg;base64,${event.src}`
	})
	//返回数据给客户端
	return "上传成功"
};
