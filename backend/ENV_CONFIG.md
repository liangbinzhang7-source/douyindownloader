# 后端环境变量配置说明

## 环境变量列表

### 服务器配置

```bash
# 服务器监听地址（默认: 0.0.0.0）
HOST=0.0.0.0

# 服务器端口（默认: 3001）
PORT=3001
```

### Gemini API 配置

```bash
# Gemini API Key（可选）
# 如果不设置，用户需要在前端界面输入 API Key
GEMINI_API_KEY=your_gemini_api_key_here
```

**获取 Gemini API Key:**
访问 https://aistudio.google.com/apikey

### Cookie 配置（可选）

```bash
# 抖音 Cookie（用于获取需要登录的内容）
DOUYIN_COOKIE=your_douyin_cookie_here
```

### 代理配置（可选）

```bash
# 代理主机地址
PROXY_HOST=127.0.0.1

# 代理端口
PROXY_PORT=7890

# 代理协议（http 或 https）
PROXY_PROTOCOL=http
```

## 配置方法

### 方法一：创建 .env 文件（推荐）

在 `backend` 目录下创建 `.env` 文件：

```bash
cd backend
touch .env
```

然后编辑 `.env` 文件，添加需要的环境变量：

```bash
# .env 示例
HOST=0.0.0.0
PORT=3001
GEMINI_API_KEY=AIzaSyDxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

### 方法二：在命令行中设置

```bash
# Linux/macOS
export GEMINI_API_KEY=your_key_here
npm run dev

# Windows (PowerShell)
$env:GEMINI_API_KEY="your_key_here"
npm run dev

# Windows (CMD)
set GEMINI_API_KEY=your_key_here
npm run dev
```

### 方法三：在前端界面配置（Gemini API Key）

如果你不想在后端配置 Gemini API Key，可以直接在前端的 "AI分析" 页面输入，它会保存在浏览器的 localStorage 中。

## 配置优先级

对于 Gemini API Key，优先级如下：
1. 前端界面输入的 API Key（最高优先级）
2. 后端环境变量 `GEMINI_API_KEY`

## 安全注意事项

1. **不要提交 .env 文件到 Git**
   - `.env` 文件已被添加到 `.gitignore`
   - 永远不要将包含敏感信息的文件提交到版本控制

2. **保护好你的 API Key**
   - Gemini API Key 相当于你的账户凭证
   - 不要在公开场合分享你的 API Key
   - 如果 API Key 泄露，立即在 Google AI Studio 中撤销并重新生成

3. **使用环境变量**
   - 在生产环境中，建议使用环境变量而不是硬编码配置
   - 可以使用 Docker secrets、Kubernetes ConfigMap 等方式管理敏感信息

## 示例配置文件

### 开发环境 (.env.development)

```bash
HOST=localhost
PORT=3001
GEMINI_API_KEY=your_dev_api_key
```

### 生产环境 (.env.production)

```bash
HOST=0.0.0.0
PORT=3001
GEMINI_API_KEY=your_prod_api_key
PROXY_HOST=your_proxy_host
PROXY_PORT=7890
```

## 验证配置

启动服务后，可以通过以下方式验证配置：

```bash
# 启动开发服务器
npm run dev

# 查看日志输出
# 成功启动会显示：
# Server listening at http://0.0.0.0:3001
```

测试 Gemini API 配置：
1. 打开前端应用
2. 进入 "AI分析" 页面
3. 输入视频链接并开始分析
4. 如果配置正确，应该能够成功分析视频

## 常见问题

**Q: 设置了 GEMINI_API_KEY 但仍然提示需要 API Key**  
A: 检查 .env 文件是否在正确的位置（backend 目录下），并且重启了服务

**Q: 如何查看当前使用的环境变量**  
A: 在代码中可以通过 `process.env.VARIABLE_NAME` 访问

**Q: 可以同时设置多个环境的配置吗**  
A: 可以创建多个文件如 `.env.development` 和 `.env.production`，然后使用不同的启动脚本加载

## 相关文档

- [VIDEO_ANALYSIS_GUIDE.md](../VIDEO_ANALYSIS_GUIDE.md) - 视频分析功能详细指南
- [AI_ANALYSIS_QUICKSTART.md](../AI_ANALYSIS_QUICKSTART.md) - 快速开始指南

