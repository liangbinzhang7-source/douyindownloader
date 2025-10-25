# Clash 代理配置指南

## 问题现象

当使用 Gemini API 分析视频时，出现以下错误：

```
[GoogleGenerativeAI Error]: Error fetching from https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent: fetch failed
```

## 原因

在中国大陆访问 Google API 需要科学上网。虽然 Clash 已经设置为系统代理，但 Node.js 应用需要显式配置代理环境变量。

## 解决方案

### 方案一：使用启动脚本（推荐）

我们已经为你创建了配置好代理的启动脚本：

```bash
# 1. 确保 Clash 正在运行
# 2. 使用启动脚本
cd /Users/zzz/tools/douyindownloader/backend
./start-backend.sh
```

这个脚本会：
- 自动配置代理环境变量（端口 7897）
- 测试代理连接
- 启动后端服务

### 方案二：手动设置环境变量

如果你想手动启动，使用以下命令：

```bash
# 设置代理环境变量
export https_proxy=http://127.0.0.1:7897
export http_proxy=http://127.0.0.1:7897

# 启动后端
cd /Users/zzz/tools/douyindownloader/backend
npm run dev
```

### 方案三：使用原有的启动脚本

```bash
cd /Users/zzz/tools/douyindownloader/backend
./start-with-proxy.sh
```

## 验证代理配置

### 1. 检查 Clash 是否运行

打开 Clash 应用，确认：
- ✅ Clash 正在运行
- ✅ 系统代理已开启
- ✅ 代理端口为 7897

### 2. 测试代理连接

```bash
# 测试代理是否可以访问 Google
curl --proxy http://127.0.0.1:7897 https://www.google.com

# 如果成功，会返回 Google 首页的 HTML
```

### 3. 测试 Gemini API

```bash
# 进入后端目录
cd /Users/zzz/tools/douyindownloader/backend

# 设置代理
export https_proxy=http://127.0.0.1:7897
export http_proxy=http://127.0.0.1:7897

# 运行测试脚本
npx tsx test-gemini-with-proxy.ts
```

## 常见问题

### Q1: 启动后仍然无法连接 Gemini API

**检查项：**
1. Clash 是否正在运行？
2. 系统代理是否已开启？
3. Clash 的代理端口是否是 7897？

**解决方法：**
```bash
# 1. 查找实际的代理端口
./find-clash-port.sh

# 2. 如果端口不同，修改启动脚本中的 PROXY_PORT
# 编辑 start-backend.sh，修改第 6 行：
PROXY_PORT=你的实际端口
```

### Q2: 如何修改代理端口？

如果你的 Clash 端口不是 7897：

1. 编辑 `start-backend.sh`：
```bash
# 修改这一行
PROXY_PORT=你的端口号
```

2. 或者编辑 `start-with-proxy.sh`：
```bash
# 修改这些行
export https_proxy=http://127.0.0.1:你的端口号
export http_proxy=http://127.0.0.1:你的端口号
```

### Q3: Windows 系统如何设置？

Windows 用户创建 `start-backend.bat`：

```batch
@echo off
echo 启动后端服务（带代理）

set https_proxy=http://127.0.0.1:7897
set http_proxy=http://127.0.0.1:7897

cd backend
npm run dev
```

### Q4: 不想每次都手动设置代理怎么办？

**方法 1：使用启动脚本**
始终使用 `start-backend.sh` 或 `start-with-proxy.sh` 启动服务。

**方法 2：在 shell 配置文件中永久设置**

编辑 `~/.zshrc` 或 `~/.bashrc`：
```bash
# 添加这些行
export https_proxy=http://127.0.0.1:7897
export http_proxy=http://127.0.0.1:7897
```

然后重新加载配置：
```bash
source ~/.zshrc  # 或 source ~/.bashrc
```

**注意**：这会让所有终端命令都通过代理，可能会影响国内网站的访问速度。

## 启动流程总结

完整的启动流程：

```bash
# 1. 启动 Clash（确保系统代理已开启）

# 2. 启动后端（使用代理）
cd /Users/zzz/tools/douyindownloader/backend
./start-backend.sh

# 3. 启动前端（新终端窗口）
cd /Users/zzz/tools/douyindownloader/fronted
npm run dev

# 4. 访问应用
# http://localhost:5173
```

## 代理工作原理

```
你的应用 (Node.js)
    ↓ (通过环境变量配置)
Clash 代理 (127.0.0.1:7897)
    ↓ (科学上网)
Google API (generativelanguage.googleapis.com)
```

环境变量 `https_proxy` 和 `http_proxy` 告诉 Node.js 的网络请求通过 Clash 代理服务器。

## 相关文件

- `start-backend.sh` - 新的启动脚本（推荐使用）
- `start-with-proxy.sh` - 原有的启动脚本
- `find-clash-port.sh` - 自动查找 Clash 端口
- `test-gemini-with-proxy.ts` - Gemini API 测试脚本

## 安全提醒

1. **不要在公共 Wi-Fi 上使用代理**
2. **保护好你的 Gemini API Key**
3. **不要将 API Key 提交到 Git**
4. **定期更新 Clash 规则和订阅**

## 获取帮助

如果仍然遇到问题：

1. 查看后端日志输出
2. 检查 Clash 日志
3. 尝试在浏览器中访问 https://generativelanguage.googleapis.com
4. 确认 Clash 规则包含 Google API 的代理规则

---

**最后更新**: 2025-10-23
**Clash 端口**: 7897（通过系统代理自动检测）


