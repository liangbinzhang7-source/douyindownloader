# 抖音下载器 - 前端

一个现代化的抖音视频下载工具前端界面。

## 功能特性

- ✨ **单条视频下载**：解析抖音分享链接，获取视频详情并下载
- 👤 **作者主页下载**：批量下载作者的所有作品
- 🍪 **Cookie 管理**：支持设置登录 Cookie 以访问私密内容
- 📱 **响应式设计**：支持桌面和移动端
- 🌓 **深色模式**：自动适应系统主题
- 🎨 **现代化 UI**：使用 Tailwind CSS 和 Lucide 图标

## 技术栈

- **React 19** - UI 框架
- **TypeScript** - 类型安全
- **Vite** - 构建工具
- **Tailwind CSS** - 样式框架
- **Lucide React** - 图标库

## 快速开始

### 安装依赖

```bash
npm install
```

### 开发模式

```bash
npm run dev
```

前端将在 `http://localhost:3000` 启动，并自动代理 API 请求到后端 `http://localhost:3001`。

### 构建生产版本

```bash
npm run build
```

构建产物将输出到 `dist` 目录。

### 预览生产版本

```bash
npm run preview
```

## API 对接

前端通过 `/services/api.ts` 与后端通信。所有 API 调用都基于以下端点：

- `POST /api/douyin/extract` - 解析链接
- `POST /api/douyin/detail` - 获取作品详情
- `POST /api/douyin/account` - 获取账号作品
- `GET /api/douyin/hot` - 获取热榜
- `POST /api/douyin/comment` - 获取评论
- `POST /api/douyin/mix` - 获取合集

## 环境变量

创建 `.env` 文件配置后端 API 地址：

```env
VITE_API_URL=http://localhost:3001
```

## 使用说明

### 1. 下载单条视频

1. 选择"单条链接"标签
2. 粘贴抖音视频分享链接
3. 点击"开始解析"
4. 查看视频信息并点击"下载视频"

### 2. 下载作者作品

1. 选择"作者主页"标签
2. 粘贴作者主页链接
3. 点击"开始解析"
4. 浏览作品列表并选择下载

### 3. 设置 Cookie

1. 切换到"设置"标签
2. 按照提示获取 Cookie
3. 粘贴并保存 Cookie
4. Cookie 将保存在浏览器本地

## 项目结构

```
fronted/
├── components/          # React 组件
│   ├── DownloadPage.tsx    # 下载页面
│   ├── SettingsPage.tsx    # 设置页面
│   └── ui/                 # UI 基础组件
│       ├── Button.tsx
│       ├── Input.tsx
│       ├── Tabs.tsx
│       ├── Textarea.tsx
│       └── ToggleSwitch.tsx
├── services/            # API 服务层
│   └── api.ts          # API 调用封装
├── App.tsx             # 根组件
├── types.ts            # TypeScript 类型定义
├── index.tsx           # 入口文件
├── index.css           # 全局样式
└── vite.config.ts      # Vite 配置
```

## 注意事项

⚠️ **重要提示**：

1. Cookie 仅保存在浏览器本地（localStorage），不会上传到服务器
2. Cookie 可能会过期，如遇下载失败请重新获取
3. 请遵守抖音平台规则，仅用于个人学习和研究
4. 不要滥用下载功能，避免给服务器造成压力

## 许可证

本项目仅供学习和研究使用，请勿用于商业用途。
