#!/bin/bash
# TikTok Downloader - 现代化GUI启动脚本

echo "========================================"
echo "  TikTok Downloader - 现代化GUI"
echo "========================================"
echo ""

# 获取脚本所在目录
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
VENV_DIR="$SCRIPT_DIR/venv"

# 检查虚拟环境是否存在
if [ ! -d "$VENV_DIR" ]; then
    echo "[错误] 虚拟环境不存在: $VENV_DIR"
    echo "[信息] 请先运行: bash create_venv.sh"
    read -p "按Enter键退出..."
    exit 1
fi

echo "[信息] 虚拟环境路径: $VENV_DIR"
echo ""

# 激活虚拟环境
echo "[信息] 正在激活虚拟环境..."
source "$VENV_DIR/bin/activate"

if [ $? -ne 0 ]; then
    echo "[错误] 虚拟环境激活失败"
    read -p "按Enter键退出..."
    exit 1
fi

echo "[信息] Python版本:"
python --version
echo ""

echo "[信息] 正在启动程序..."
echo ""

# 启动程序
cd "$SCRIPT_DIR"
python start_modern_gui.py

if [ $? -ne 0 ]; then
    echo ""
    echo "[错误] 程序运行出错"
    read -p "按Enter键退出..."
    exit 1
fi

# 退出虚拟环境
deactivate

