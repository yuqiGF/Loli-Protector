'use strict';
const db = uniCloud.database();  //初始化数据库对象
exports.main = async (event, context) => {
	//event为客户端上传的参数
	console.log('event : ', event)
	
	//查找数据后删除
	const collection = db.collection('user')
	const result = await collection.doc(event.id).remove()
	//返回数据给客户端
	return 1
};
