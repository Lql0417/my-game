# 体温博弈：绝境72℃

一款暗黑恐怖+赛博朋克风格的双人对战游戏，支持人机对战和好友对战。

## 游戏简介

你和对手被困在一座无限循环的诡异都市，初始体温37℃。每轮选择房间触发随机事件，体温会上升或下降。体温≤25℃冻死，≥42℃热死，8轮后体温更接近37℃者获胜。

## 游戏特色

- **双人对战模式**：人机对战（简单/中等/困难）+ 好友对战
- **12个独特房间**：每个房间有专属随机事件
- **暗黑恐怖+赛博朋克风格**：霓虹灯效果、故障动画、赛博朋克配色
- **实时通信**：基于Socket.IO的房间系统
- **音效系统**：背景音乐和游戏音效（支持自定义）
- **完全免费**：部署在Render免费层

## 技术栈

- **前端**：React 18 + Vite + TailwindCSS + Socket.IO Client
- **后端**：Node.js + Express + Socket.IO
- **部署**：Render免费层

## 本地开发

### 环境要求
- Node.js v16+
- npm

### 安装依赖

```bash
# 安装前端依赖
cd client
npm install

# 安装后端依赖
cd ../server
npm install
```

### 运行项目

```bash
# 启动后端服务器（端口5000）
cd server
npm start

# 启动前端开发服务器（端口3000）
cd client
npm run dev
```

访问 http://localhost:3000 开始游戏。

## 游戏规则

### 初始状态
- 玩家体温：37℃
- 冻死线：≤25℃
- 热死线：≥42℃
- 回合数：8轮

### 房间类型
- 🔥 高温区（倾向升温）：游戏厅、卧室、浴室、天台、夜店
- ❄️ 低温区（倾向降温）：医院、便利店、地铁、车库
- ⚖️ 平衡区（波动大）：商场、密室、走廊

### 胜负判定
1. 对方先死 → 你赢
2. 双方同轮死 → 平局
3. 8轮结束无人死 → 体温更接近37℃者胜
4. 完全相同 → 平局

## 部署到Render

### 1. 推送到GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/你的用户名/temperature-game.git
git push -u origin main
```

### 2. 在Render创建服务

1. 访问 https://render.com
2. 点击 "New +" → "Web Service"
3. 连接GitHub仓库
4. 配置构建和启动命令：
   - **Build Command**: `cd server && npm install`
   - **Start Command**: `cd server && npm start`
5. 点击 "Create Web Service"

### 3. 配置环境变量

在Render Dashboard中添加以下环境变量：
- `PORT`: 5000

### 4. 更新前端Socket连接

修改 `client/src/components/FriendGame.jsx` 中的Socket连接地址：
```javascript
const socket = io('https://你的render服务地址.onrender.com')
```

## 音频文件

游戏支持自定义背景音乐和音效。将音频文件放置在 `client/public/audio/` 目录：

- `background.mp3` - 背景音乐
- `click.mp3` - 按钮点击音效
- `select.mp3` - 房间选择音效
- `event.mp3` - 事件触发音效
- `win.mp3` - 胜利音效
- `lose.mp3` - 失败音效
- `temp_up.mp3` - 温度上升音效
- `temp_down.mp3` - 温度下降音效

如果没有音频文件，游戏会使用Web Audio API生成简单的蜂鸣声作为备用方案。

## 项目结构

```
温度游戏/
├── client/                 # 前端
│   ├── public/
│   │   ├── audio/         # 音频资源
│   │   └── index.html
│   ├── src/
│   │   ├── components/    # React组件
│   │   ├── data/          # 游戏数据
│   │   ├── hooks/         # 自定义Hooks
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── package.json
│   └── vite.config.js
├── server/                # 后端
│   ├── src/
│   │   └── index.js       # 服务器入口
│   └── package.json
├── .gitignore
└── README.md
```

## 许可证

MIT License

## 贡献

欢迎提交Issue和Pull Request！

## 联系方式

如有问题，请通过GitHub Issues联系。
