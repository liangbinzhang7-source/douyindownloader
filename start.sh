#!/bin/bash

# 抖音下载器启动脚本
# 同时启动前端和后端服务

set -e

echo "🚀 正在启动抖音下载器..."
echo ""

# 检查 Node.js 是否安装
if ! command -v node &> /dev/null; then
    echo "❌ 错误：未检测到 Node.js，请先安装 Node.js"
    exit 1
fi

echo "✅ Node.js 版本: $(node -v)"
echo "✅ npm 版本: $(npm -v)"
echo ""

# 检查并安装后端依赖
if [ ! -d "backend/node_modules" ]; then
    echo "📦 正在安装后端依赖..."
    cd backend && npm install && cd ..
    echo "✅ 后端依赖安装完成"
    echo ""
fi

# 检查并安装前端依赖
if [ ! -d "fronted/node_modules" ]; then
    echo "📦 正在安装前端依赖..."
    cd fronted && npm install && cd ..
    echo "✅ 前端依赖安装完成"
    echo ""
fi

# 创建日志目录
mkdir -p logs

echo "🔧 正在启动服务..."
echo ""

# 启动后端服务
echo "📡 启动后端服务 (http://localhost:3001)..."
cd backend
npm run dev > ../logs/backend.log 2>&1 &
BACKEND_PID=$!
cd ..

# 等待后端启动
sleep 3

# 启动前端服务
echo "🎨 启动前端服务 (http://localhost:5173)..."
cd fronted
npm run dev > ../logs/frontend.log 2>&1 &
FRONTEND_PID=$!
cd ..

echo ""
echo "✅ 服务启动完成！"
echo ""
echo "📱 前端地址: http://localhost:5173"
echo "📡 后端地址: http://localhost:3001"
echo ""
echo "📋 查看日志:"
echo "   后端日志: tail -f logs/backend.log"
echo "   前端日志: tail -f logs/frontend.log"
echo ""
echo "⚠️  按 Ctrl+C 停止所有服务"
echo ""

# 保存 PID 到文件
echo $BACKEND_PID > .backend.pid
echo $FRONTEND_PID > .frontend.pid

# 等待用户中断
trap "echo ''; echo '🛑 正在停止服务...'; kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; rm -f .backend.pid .frontend.pid; echo '✅ 服务已停止'; exit 0" INT TERM

# 持续运行
wait

