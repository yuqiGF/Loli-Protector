// 使用 ES6 的 import 语法引入 crypto-js
import CryptoJS from 'crypto-js';

// 导出 createCommonToken 函数
export function createCommonToken(params) {
    // 将 base64 编码的 author_key 转换为 WordArray（crypto-js 的格式）
    const access_key = CryptoJS.enc.Base64.parse(params.author_key);

    const version = params.version;
    let res = 'userid' + '/' + params.user_id;
    const et = Math.ceil((Date.now() + 365 * 24 * 3600 * 1000) / 1000);
    const method = 'sha1';

    const key = et + "\n" + method + "\n" + res + "\n" + version;

    // 使用 crypto-js 进行 HMAC-SHA1 签名
    const sign = CryptoJS.HmacSHA1(key, access_key).toString(CryptoJS.enc.Base64);

    // 对 res 和 sign 进行 URL 编码
    res = encodeURIComponent(res);
    const encodedSign = encodeURIComponent(sign);

    // 生成最终的 token
    const token = `version=${version}&res=${res}&et=${et}&method=${method}&sign=${encodedSign}`;

    return token;
}