onmessage = function(e) {
	const token = e.data;
	const url = new URL('https://iot-api.heclouds.com/thingmodel/query-device-property');
	url.searchParams.append('product_id', '7ad2Zwp7Gv');
	url.searchParams.append('device_name', 'chuanganqi');

	setInterval(() => {
		fetch(url, {
				method: 'GET',
				headers: {
					'Authorization': token
				}
			})
			.then(response => {
				if (!response.ok) {
					throw new Error(`HTTP 错误，状态码: ${response.status}`);
				}
				return response.json();
			})
			.then(res => {
				// console.log('完整响应数据:', JSON.stringify(res, null, 2)); // 调试关键点
				const dataArray = res?.data ?? []; // 直接取 res.data
				// console.log(res.data[2].value) //取到的温度值
				var ox = res.data[0].value //酒精
				var voice = res.data[1].value //声音
				var temp = res.data[2].value //温度
				var humi = res.data[3].value //湿度
				// console.log(temp)
				// console.log(humi)
				postMessage(ox+" "+voice+" "+temp+" "+humi);
			})
			.catch(error => {
				console.error('完整错误信息:', error);
				postMessage({
					error: error.message
				});
			});
	}, 2000)


};