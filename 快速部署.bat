@echo off
chcp 65001 >nul
cls
echo ====================================
echo   🚀 Vercel 快速部署
echo   德州扑克GTO策略大师
echo ====================================
echo.

cd /d D:\xjq\buddy_workspace\gtoGame

echo ✅ 进入项目目录
echo 当前目录: %CD%
echo.

echo 📦 正在启动Vercel部署...
echo.
echo 如果是第一次使用，需要：
echo 1. 登录Vercel（用GitHub账号）
echo 2. 按照提示操作
echo 3. 大部分选项直接按回车即可
echo.
echo 按任意键开始部署...
pause >nul

echo.
D:\xjq\nodejs\npx.cmd vercel

echo.
echo ====================================
echo   部署完成！
echo ====================================
echo.
echo 如果部署成功，你会看到：
echo   ✅ Production: https://xxxxx.vercel.app
echo.
echo 在手机浏览器中输入这个URL即可访问！
echo.
echo 关闭电脑也能使用哦！🎉
echo.
pause
