@echo off
chcp 65001 >nul
echo ====================================
echo   德州扑克GTO策略大师 - 本地服务器
echo ====================================
echo.
echo 正在启动本地服务器...
echo.

REM 检查是否安装了Python
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [错误] 未检测到Python
    echo.
    echo 请先安装Python: https://www.python.org/downloads/
    echo.
    pause
    exit /b 1
)

REM 启动HTTP服务器
echo 服务器已启动！
echo.
echo 请在手机浏览器中输入以下地址访问：
echo.
echo [请先查看下面的IP地址]
echo.
echo 计算机的本地访问地址: http://localhost:8000
echo.

REM 获取本机IP地址
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /R /C:"IPv4.*Address"') do (
    set IP=%%a
)

echo 手机访问地址（确保手机和电脑在同一WiFi）:
echo http://%IP%:8000
echo.
echo ====================================
echo 按 Ctrl+C 停止服务器
echo ====================================
echo.

cd /d "%~dp0"
python -m http.server 8000

pause
