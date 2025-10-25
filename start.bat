@echo off
REM 抖音下载器启动脚本 (Windows)
REM 同时启动前端和后端服务

echo 🚀 正在启动抖音下载器...
echo.

REM 检查 Node.js 是否安装
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo ❌ 错误：未检测到 Node.js，请先安装 Node.js
    pause
    exit /b 1
)

echo ✅ Node.js 已安装
node -v
echo.

REM 检查并安装后端依赖
if not exist "backend\node_modules" (
    echo 📦 正在安装后端依赖...
    cd backend
    call npm install
    cd ..
    echo ✅ 后端依赖安装完成
    echo.
)

REM 检查并安装前端依赖
if not exist "fronted\node_modules" (
    echo 📦 正在安装前端依赖...
    cd fronted
    call npm install
    cd ..
    echo ✅ 前端依赖安装完成
    echo.
)

REM 创建日志目录
if not exist "logs" mkdir logs

echo 🔧 正在启动服务...
echo.

REM 启动后端服务
echo 📡 启动后端服务 (http://localhost:3001)...
cd backend
start /B cmd /c "npm run dev > ..\logs\backend.log 2>&1"
cd ..

REM 等待后端启动
timeout /t 3 /nobreak >nul

REM 启动前端服务
echo 🎨 启动前端服务 (http://localhost:3000)...
cd fronted
start /B cmd /c "npm run dev > ..\logs\frontend.log 2>&1"
cd ..

echo.
echo ✅ 服务启动完成！
echo.
echo 📱 前端地址: http://localhost:3000
echo 📡 后端地址: http://localhost:3001
echo.
echo 📋 日志文件:
echo    后端日志: logs\backend.log
echo    前端日志: logs\frontend.log
echo.
echo ⚠️  关闭此窗口将停止所有服务
echo.
echo 按任意键停止服务...
pause >nul

REM 停止服务
echo.
echo 🛑 正在停止服务...
taskkill /F /IM node.exe >nul 2>&1
echo ✅ 服务已停止

