#!/bin/bash

echo "🔍 查找 Clash 代理端口..."
echo ""

# 方法1: 检查系统代理设置
echo "📡 方法1: 检查系统代理设置..."
SYSTEM_PROXY=$(networksetup -getwebproxy Wi-Fi 2>/dev/null | grep "Port" | awk '{print $2}')

if [ ! -z "$SYSTEM_PROXY" ]; then
  echo "   系统代理端口: $SYSTEM_PROXY"
  echo ""
  echo "✅ 找到 Clash 端口: $SYSTEM_PROXY"
  echo ""
  echo "请使用以下命令启动后端："
  echo ""
  echo "export https_proxy=http://127.0.0.1:$SYSTEM_PROXY"
  echo "export http_proxy=http://127.0.0.1:$SYSTEM_PROXY"
  echo "cd /Users/zzz/tools/douyindownloader/backend"
  echo "npm run dev"
  echo ""
  exit 0
fi

# 方法2: 检查 Clash 进程监听的端口
echo "📡 方法2: 检查 Clash 进程..."
CLASH_PORTS=$(lsof -iTCP -sTCP:LISTEN -P | grep -i clash | grep -o ":\([0-9]*\)" | grep -o "[0-9]*" | sort -u)

if [ ! -z "$CLASH_PORTS" ]; then
  echo "   Clash 监听的端口:"
  echo "$CLASH_PORTS" | while read port; do
    echo "   - $port"
  done
  
  # 尝试找到 HTTP 代理端口（通常是7890）
  HTTP_PORT=$(echo "$CLASH_PORTS" | grep -E "7890|7897|7891" | head -1)
  
  if [ ! -z "$HTTP_PORT" ]; then
    echo ""
    echo "✅ 找到 Clash HTTP 代理端口: $HTTP_PORT"
    echo ""
    echo "请使用以下命令启动后端："
    echo ""
    echo "export https_proxy=http://127.0.0.1:$HTTP_PORT"
    echo "export http_proxy=http://127.0.0.1:$HTTP_PORT"
    echo "cd /Users/zzz/tools/douyindownloader/backend"
    echo "npm run dev"
    echo ""
    exit 0
  fi
fi

echo ""
echo "⚠️  无法自动检测 Clash 端口"
echo ""
echo "💡 手动查找方法："
echo "   1. 打开 Clash 应用"
echo "   2. 查看设置/Settings 中的端口配置"
echo "   3. 找到 'HTTP(S) Port' 或 '端口' 设置"
echo "   4. 记下端口号（通常是 7890）"
echo ""


