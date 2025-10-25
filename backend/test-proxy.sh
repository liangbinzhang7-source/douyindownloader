#!/bin/bash

# 测试代理连接脚本

echo "🔍 测试代理连接..."
echo ""

# 常见的代理端口列表
PROXY_PORTS=(7890 7897 1087 8118 10809)

echo "📡 测试常见代理端口..."
echo ""

for port in "${PROXY_PORTS[@]}"; do
  echo -n "测试端口 $port ... "
  
  # 尝试连接代理
  if nc -z 127.0.0.1 $port 2>/dev/null; then
    echo "✅ 可用"
    
    # 测试通过代理访问 Google
    export https_proxy=http://127.0.0.1:$port
    export http_proxy=http://127.0.0.1:$port
    
    echo "   测试访问 Google API..."
    if curl -s --max-time 5 --proxy http://127.0.0.1:$port https://www.google.com > /dev/null 2>&1; then
      echo "   ✅ 代理工作正常！"
      echo ""
      echo "🎉 找到可用的代理端口: $port"
      echo ""
      echo "请使用以下命令启动后端："
      echo ""
      echo "export https_proxy=http://127.0.0.1:$port"
      echo "export http_proxy=http://127.0.0.1:$port"
      echo "npm run dev"
      echo ""
      exit 0
    else
      echo "   ❌ 代理无法访问外网"
    fi
  else
    echo "❌ 无法连接"
  fi
done

echo ""
echo "⚠️  没有找到可用的代理端口"
echo ""
echo "💡 请检查："
echo "   1. 你的科学上网工具是否正在运行？"
echo "   2. 检查工具的代理端口设置（通常在设置 -> 端口/Port）"
echo "   3. 常见工具的默认端口："
echo "      - Clash: 7890"
echo "      - V2Ray: 10809 或 1087"
echo "      - ShadowsocksX: 1087"
echo ""
echo "🔧 找到端口后，编辑 start-with-proxy.sh 文件，修改代理端口"
echo ""


