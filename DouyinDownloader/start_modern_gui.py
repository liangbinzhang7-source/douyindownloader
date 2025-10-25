#!/usr/bin/env python3
"""
TikTok Downloader - 现代化GUI启动脚本
"""

import sys
from pathlib import Path

# 添加项目根目录到路径
project_root = Path(__file__).parent
sys.path.insert(0, str(project_root))

# 导入并运行主窗口
from src.gui_edition.modern_integrated_window import main

if __name__ == "__main__":
    main()

