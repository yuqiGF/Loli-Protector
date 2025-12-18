# Loli-Protector

## 项目介绍
Loli-Protector是一个基于uni-app框架开发的智能防护应用（智能家居安防系统课程设计大作业的软件部分），集成了多种传感器监测、异常预警、AI助手等功能，为用户提供全方位的安全防护解决方案。

## 功能特性

### 1. 用户认证系统
- 注册/登录功能
- 密码找回功能
- 账户设置
- 注销功能

### 2. 环境监测
- 温度监测
- 湿度监测
- 光照监测
- 氧气浓度监测

### 3. 安全防护
- 实时视频流监控
- 人体检测（基于百度云图像识别）
- 异常情况预警
- 邮件报警功能

### 4. 智能控制
- 蓝牙设备连接与控制
- 设备状态管理

### 5. AI助手
- 集成DeepSeek AI模型
- 环境数据分析与建议
- 语音交互支持

## 技术栈

- **前端框架**：uni-app
- **开发语言**：Vue.js
- **后端服务**：uniCloud
- **AI服务**：
  - 百度云图像识别API
  - DeepSeek AI API
- **其他技术**：
  - WebSocket实时通信
  - Bluetooth蓝牙通信
  - 本地存储（uni.setStorageSync）

## 安装与运行

### 环境要求
- Node.js >= 14.0.0
- HBuilderX（推荐使用）或其他uni-app支持的开发工具
- 微信开发者工具（用于小程序调试）

### 安装步骤

1. 克隆项目到本地
```bash
git clone https://github.com/your-username/Protector_v0.7.git
cd Protector_v0.7
```

2. 安装依赖
```bash
npm install
```

3. 配置API密钥

   项目中使用了以下API服务，需要在代码中配置相应的API密钥：
   - 百度云图像识别API：修改`pages/index/index.vue`中的`BAIDU_API_KEY`和`BAIDU_SECRET_KEY`
   - DeepSeek AI API：修改`pages/deepseek/deepseek.vue`中的`DEEPSEEK_API_KEY`
   - 其他认证密钥：修改相关文件中的`AUTHOR_KEY`

   **注意**：建议将API密钥存储在环境变量或配置文件中，避免直接硬编码在代码中。

4. 运行项目

   使用HBuilderX：
   - 打开HBuilderX，导入项目
   - 选择运行平台（小程序、H5、App等）
   - 点击运行按钮

   或使用命令行：
   ```bash
   # 运行到微信小程序
   npm run dev:mp-weixin
   
   # 运行到H5
   npm run dev:h5
   ```

## 项目结构

```
Protector_v0.7/
├── pages/                 # 页面文件
│   ├── account/          # 账户管理
│   ├── blueTeeth/        # 蓝牙控制
│   ├── cancel/           # 注销功能
│   ├── deepseek/         # DeepSeek AI集成
│   ├── exception/        # 异常处理
│   ├── forget/           # 忘记密码
│   ├── index/            # 首页（环境监测）
│   ├── login/            # 登录
│   ├── register/         # 注册
│   ├── setting/          # 设置
│   └── warn/             # 警告页面
├── static/               # 静态资源
│   ├── images/           # 图片资源
│   └── getData.js        # 数据处理脚本
├── uniCloud-aliyun/      # 阿里云uniCloud服务
│   ├── cloudfunctions/   # 云函数
│   └── database/         # 数据库
├── uni_modules/          # uni-app模块
├── App.vue               # 应用入口组件
├── main.js               # 应用入口文件
├── manifest.json         # 应用配置
├── pages.json            # 页面配置
└── README.md             # 项目说明文档
```

## 使用说明

### 1. 注册与登录
- 首次使用需要注册账号
- 使用注册的账号密码登录系统

### 2. 环境监测
- 登录后进入首页，系统会实时显示温度、湿度、光照等环境数据
- 可以设置监测阈值，超过阈值会触发预警

### 3. 安全防护
- 系统会自动检测异常情况
- 异常情况会通过邮件发送报警信息
- 可以查看历史异常记录

### 4. 设备控制
- 通过蓝牙连接智能设备
- 可以远程控制设备状态

### 5. AI助手
- 点击AI助手按钮进入DeepSeek AI界面
- 系统会自动分析环境数据并提供建议
- 可以与AI进行语音交互

## 注意事项

1. **API密钥安全**：
   - 本项目中的API密钥仅用于演示，实际使用时请替换为自己的密钥
   - 建议将API密钥存储在环境变量或配置文件中，并添加到.gitignore

2. **权限设置**：
   - 使用蓝牙功能需要开启蓝牙权限
   - 使用摄像头功能需要开启相机权限
   - 使用邮件报警功能需要配置邮箱信息

3. **兼容性**：
   - 项目基于uni-app开发，支持多平台运行
   - 部分功能（如蓝牙、摄像头）可能在不同平台上有差异

## 贡献指南

欢迎各位开发者参与贡献！

1. Fork本项目
2. 创建特性分支：`git checkout -b feature/AmazingFeature`
3. 提交更改：`git commit -m 'Add some AmazingFeature'`
4. 推送到分支：`git push origin feature/AmazingFeature`
5. 提交Pull Request

## 许可证

本项目采用MIT许可证，详见LICENSE文件。

## 联系方式

如有问题或建议，请通过以下方式联系：

- 项目地址：https://github.com/your-username/Loli-Protector
- 邮箱：yuqigf@qq.com
- QQ：2328441709（宇崎崎）

---

**注意**：本项目仅用于学习和演示，实际生产环境使用时请确保数据安全和隐私保护。