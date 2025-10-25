#!/bin/bash

# 启动后端服务（带代理配置）
# 代理端口：7897

echo "🚀 启动抖音下载器后端服务（带代理）"
echo ""
echo "🔧 代理设置: http://127.0.0.1:7897"
echo ""

# 设置代理环境变量
export https_proxy=http://127.0.0.1:7897
export http_proxy=http://127.0.0.1:7897
export HTTPS_PROXY=http://127.0.0.1:7897
export HTTP_PROXY=http://127.0.0.1:7897

# 设置 Gemini API Key（可选，也可以在前端输入）
# export GEMINI_API_KEY=AIzaSyCX8t-yW69tLJmaVg2V59qU1uJ2KQPp6fU

# 启动开发服务器
npm run dev

