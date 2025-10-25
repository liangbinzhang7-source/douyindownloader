# 🚀 快速开始指南

## 第一次运行？从这里开始！

### 1️⃣ 安装 Node.js

确保你的系统已安装 Node.js 20+：

```bash
node --version  # 应该显示 v20.x.x 或更高
```

如果没有安装，请访问：https://nodejs.org/

### 2️⃣ 安装依赖

```bash
cd backend
npm install
```

这会安装所有必要的包，大约需要 1-2 分钟。

### 3️⃣ 初始化数据库

```bash
npm run prisma:generate
npm run prisma:push
```

这会创建 SQLite 数据库和必要的表。

### 4️⃣ 启动服务器

```bash
npm run dev
```

你应该看到：

```
🚀 服务器启动成功!
📡 监听地址: http://0.0.0.0:5000
📝 API 文档: http://0.0.0.0:5000/docs
🏥 健康检查: http://0.0.0.0:5000/health
```

### 5️⃣ 测试 API

打开浏览器访问：http://localhost:5000/health

你应该看到：
```json
{
  "status": "ok",
  "timestamp": "2024-..."
}
```

## 🎉 成功！

现在你的后端已经运行起来了！

## 📚 下一步

- 阅读 `README.md` 了解完整功能
- 查看 `IMPLEMENTATION.md` 了解实现细节
- 测试 API 端点（使用 Postman 或 curl）

## 💡 常用命令

```bash
# 开发模式（自动重启）
npm run dev

# 运行测试
npm test

# 编译生产版本
npm run build

# 启动生产版本
npm start

# 查看数据库
npm run prisma:studio
```

## ❓ 遇到问题？

### 端口被占用
```bash
# 修改端口
PORT=5001 npm run dev
```

### 依赖安装失败
```bash
# 清除缓存重试
rm -rf node_modules package-lock.json
npm install
```

### 数据库错误
```bash
# 重置数据库
rm -rf data/
npm run prisma:push
```

## 🔗 与前端连接

1. 确保后端运行在 http://localhost:5000
2. 启动前端（在 fronted 目录）：
   ```bash
   cd ../fronted
   npm run dev
   ```
3. 前端会自动连接到后端 API

## 📖 文档索引

- `README.md` - 项目概述和使用指南
- `IMPLEMENTATION.md` - 技术实现细节
- `package.json` - 依赖和脚本配置
- `prisma/schema.prisma` - 数据库模型

祝你使用愉快！ 🎈

