#!/bin/bash

# 对比测试脚本 - 运行 TypeScript 和 Python 的加密算法对比

echo "🚀 开始加密算法对比测试"
echo ""

# 检查 Node.js
if ! command -v node &> /dev/null; then
    echo "❌ 错误: 未找到 Node.js"
    echo "   请先安装 Node.js: https://nodejs.org/"
    exit 1
fi

# 检查 Python
if ! command -v python3 &> /dev/null; then
    echo "❌ 错误: 未找到 Python3"
    echo "   请先安装 Python 3"
    exit 1
fi

# 检查 DouyinDownloader 目录
if [ ! -d "../DouyinDownloader" ]; then
    echo "⚠️  警告: 未找到 DouyinDownloader 目录"
    echo "   Python 对比测试将被跳过"
    echo "   如需对比，请确保 DouyinDownloader 在父目录"
    echo ""
fi

echo "✓ 环境检查通过"
echo ""

# 运行 TypeScript 测试
echo "📝 运行 TypeScript 对比测试..."
echo ""

cd "$(dirname "$0")/.." || exit

# 使用 tsx 运行测试
npx tsx tests/compare-with-python.ts

echo ""
echo "✨ 测试完成！"

