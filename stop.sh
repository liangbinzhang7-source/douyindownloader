#!/bin/bash

# 停止抖音下载器服务

echo "🛑 正在停止服务..."

# 从 PID 文件读取并停止
if [ -f ".backend.pid" ]; then
    BACKEND_PID=$(cat .backend.pid)
    kill $BACKEND_PID 2>/dev/null && echo "✅ 后端服务已停止 (PID: $BACKEND_PID)"
    rm -f .backend.pid
fi

if [ -f ".frontend.pid" ]; then
    FRONTEND_PID=$(cat .frontend.pid)
    kill $FRONTEND_PID 2>/dev/null && echo "✅ 前端服务已停止 (PID: $FRONTEND_PID)"
    rm -f .frontend.pid
fi

# 额外检查并停止相关进程
pkill -f "vite.*fronted" 2>/dev/null && echo "✅ 清理前端进程"
pkill -f "tsx.*backend" 2>/dev/null && echo "✅ 清理后端进程"

echo ""
echo "✅ 所有服务已停止"

