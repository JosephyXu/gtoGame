@echo off
chcp 65001 >nul
cls
echo ====================================
echo   Vercel 部署向导
echo   德州扑克GTO策略大师
echo ====================================
echo.

set NODEJS_PATH=D:\xjq\nodejs

REM 检查Node.js
"%NODEJS_PATH%\node.exe" --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ 未在 D:\xjq\nodejs 找到Node.js
    echo.
    echo 请确认Node.js安装在这个位置
    echo 或者修改脚本中的 NODEJS_PATH
    echo.
    pause
    exit /b 1
)

echo ✅ Node.js 已安装
echo.
"%NODEJS_PATH%\node.exe" --version
"%NODEJS_PATH%\npm.cmd" --version
echo.

REM 检查Vercel CLI
"%NODEJS_PATH%\npx.cmd" vercel --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ⚠️  Vercel CLI 未安装，正在安装...
    echo.
    "%NODEJS_PATH%\npm.cmd" install -g vercel
    echo.
    if %errorlevel% neq 0 (
        echo ❌ 安装失败
        echo.
        pause
        exit /b 1
    )
    echo ✅ Vercel CLI 安装成功
    echo.
)

"%NODEJS_PATH%\npx.cmd" vercel --version
echo.

echo ====================================
echo   准备部署到 Vercel
echo ====================================
echo.
echo 部署说明：
echo 1. 如果是第一次使用，需要登录Vercel
echo 2. 选择GitHub账号登录（推荐）
echo 3. 按照提示选择选项
echo 4. 部署完成后会给你一个URL
echo 5. 在手机浏览器访问这个URL即可
echo.
echo ====================================
echo.

cd /d "%~dp0"
"%NODEJS_PATH%\npx.cmd" vercel

echo.
echo ====================================
echo   部署完成！
echo ====================================
echo.
echo 如果部署成功，在手机浏览器中
echo 访问上面显示的URL即可！
echo.
pause
