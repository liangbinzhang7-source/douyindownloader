#!/bin/bash

# Gemini API 测试脚本
# 自动配置代理并测试 API 连接

echo "🔍 检测代理设置..."

# 常见代理端口
PROXY_PORTS=("7890" "7891" "1087" "8080" "8118")

# 检测哪个代理端口可用
for port in "${PROXY_PORTS[@]}"; do
  if nc -z 127.0.0.1 $port 2>/dev/null; then
    echo "✅ 检测到本地代理: 127.0.0.1:$port"
    export https_proxy="http://127.0.0.1:$port"
    export http_proxy="http://127.0.0.1:$port"
    export HTTPS_PROXY="http://127.0.0.1:$port"
    export HTTP_PROXY="http://127.0.0.1:$port"
    echo "🔧 已设置代理环境变量"
    break
  fi
done

if [ -z "$https_proxy" ]; then
  echo "⚠️  未检测到本地代理"
  echo "   如果需要科学上网，请先启动代理工具"
  echo ""
fi

# 运行测试
echo "🚀 开始测试 Gemini API..."
echo ""

npx tsx test-gemini-with-proxy.ts

