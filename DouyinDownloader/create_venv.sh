#!/usr/bin/env bash

set -euo pipefail

PYTHON_BIN=${PYTHON_BIN:-python3}
VENV_DIR=${VENV_DIR:-venv}

if ! command -v "$PYTHON_BIN" >/dev/null 2>&1; then
  echo "未找到 Python 解释器：$PYTHON_BIN" >&2
  exit 1
fi

echo "使用 $PYTHON_BIN 创建虚拟环境到 ./$VENV_DIR"
"$PYTHON_BIN" -m venv "$VENV_DIR"

echo "虚拟环境已创建。"
echo "Linux/macOS 激活方式：source $VENV_DIR/bin/activate"
echo "Windows PowerShell 激活方式：$VENV_DIR\\Scripts\\Activate.ps1"
echo "Windows CMD 激活方式：$VENV_DIR\\Scripts\\activate.bat"
