@echo off
chcp 65001 >nul
cls
echo ====================================
echo   🃏 德州扑克GTO策略大师
echo   启动本地服务器
echo ====================================
echo.
echo 正在启动Python服务器...
echo.

REM 检查Python是否安装
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ 未检测到Python
    echo.
    echo 请先安装Python: https://www.python.org/downloads/
    echo 安装时请勾选 "Add Python to PATH"
    echo.
    pause
    exit /b 1
)

REM 检查start-server.py是否存在
if not exist "start-server.py" (
    echo ❌ 找不到 start-server.py 文件
    echo.
    echo 请确保在正确的目录中运行此脚本
    echo.
    pause
    exit /b 1
)

REM 启动服务器
python start-server.py

pause
