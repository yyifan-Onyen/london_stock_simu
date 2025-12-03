@echo off
echo ======================================================
echo 伦敦股市虚拟交易平台启动脚本
echo London Stock Exchange Virtual Trading Platform
echo ======================================================
echo.

REM 检查Python是否安装
python --version >nul 2>&1
if errorlevel 1 (
    echo 错误: Python 未安装
    echo 请访问 https://www.python.org/downloads/ 下载安装
    pause
    exit /b 1
)

REM 安装依赖
echo 正在检查依赖...
pip install -r requirements.txt --quiet

REM 启动服务器
echo.
echo 正在启动服务器...
echo ======================================================
python app.py

pause
