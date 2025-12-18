'use strict';
const nodemailer = require('nodemailer');
const transporter = nodemailer.createTransport({
    host: 'smtp.163.com',
    port: 465,
    secure: true, // true for 465, false for other ports
    auth: {
     user: '15738352551@163.com', // 你的163邮箱账号
     pass: 'VCAQFYKkY3hsQEaZ'
    }
  });
/*
 * option{
 *    from 从何处发送 默认主人邮箱
 *    to 发往何处 必填
 *    subjec 标题 必填
 *     text 文本消息 与html必填其一
 *    html html消息 与text必填其一
 * }
 */
function sendMail(option) {
    return new Promise((resolve, reject) => {
        nodemailer.createTestAccount((err) => {
            if (err) return reject("创建失败");
            transporter.sendMail(option, (error) => {
                if (error) return reject("发送失败");
                resolve("发送成功");
            });
        })
    })
}
exports.main = async (event, context) => {
    return await sendMail(event.option);
};