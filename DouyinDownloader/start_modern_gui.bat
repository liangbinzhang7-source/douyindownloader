@echo off
chcp 65001 >nul
title TikTok Downloader - 现代化GUI

echo ========================================
echo   TikTok Downloader - 现代化GUI
echo ========================================
echo.

REM 检查Python是否安装
python --version >nul 2>&1
if errorlevel 1 (
    echo [错误] 未检测到Python，请先安装Python 3.12或更高版本
    pause
    exit /b 1
)

echo [信息] 正在启动程序...
echo.

REM 启动程序
python start_modern_gui.py

if errorlevel 1 (
    echo.
    echo [错误] 程序运行出错
    pause
)

