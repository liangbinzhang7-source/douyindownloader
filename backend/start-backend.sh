#!/bin/bash

echo "🚀 启动抖音下载器后端服务"
echo ""

# Clash 代理端口
PROXY_PORT=7897

echo "🔧 配置代理: http://127.0.0.1:$PROXY_PORT"

# 设置代理环境变量
export https_proxy=http://127.0.0.1:$PROXY_PORT
export http_proxy=http://127.0.0.1:$PROXY_PORT
export HTTPS_PROXY=http://127.0.0.1:$PROXY_PORT
export HTTP_PROXY=http://127.0.0.1:$PROXY_PORT

echo "✅ 代理环境变量已设置"
echo ""

# 测试代理连接（可选）
echo "🔍 测试代理连接..."
if curl -s --max-time 5 --proxy http://127.0.0.1:$PROXY_PORT https://www.google.com > /dev/null 2>&1; then
  echo "✅ 代理连接正常"
else
  echo "⚠️  代理连接测试失败，但将继续启动服务"
  echo "   如果遇到 API 连接问题，请检查 Clash 是否正在运行"
fi

echo ""
echo "📦 启动开发服务器..."
echo ""

# 启动开发服务器
cd /Users/zzz/tools/douyindownloader/backend
npm run dev


