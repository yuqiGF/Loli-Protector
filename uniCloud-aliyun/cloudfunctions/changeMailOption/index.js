'use strict';
const db = uniCloud.database();
exports.main = async (event, context) => {
    // 获取集合引用
    const collection = db.collection("user");
    
    // 查询匹配的用户
    const res = await collection.where({
        username: event.username
    }).get();

    // 检查是否找到用户
    if (res.data && res.data.length > 0) {
        const user = res.data[0];
        
        try {
            // 使用文档ID更新指定字段
            const updateRes = await collection.doc(user._id).update({
                mail_option: event.mail_option
            });
            
            // 检查更新结果
            if (updateRes.updated === 1) {
                return { code: 200, message: "更新成功", flag: 1 };
            } else {
                return { code: 500, message: "更新失败", flag: 0 };
            }
        } catch (e) {
            console.error("更新错误:", e);
            return { code: 500, message: "服务器错误", flag: 0 };
        }
    } else {
        return { code: 404, message: "用户不存在", flag: 0 };
    }
};