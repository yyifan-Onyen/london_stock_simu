#!/bin/bash

echo "======================================================"
echo "伦敦股市虚拟交易平台启动脚本"
echo "London Stock Exchange Virtual Trading Platform"
echo "======================================================"
echo ""

# 检查Python是否安装
if ! command -v python3 &> /dev/null; then
    echo "错误: Python3 未安装"
    echo "请访问 https://www.python.org/downloads/ 下载安装"
    exit 1
fi

# 检查依赖是否安装
echo "正在检查依赖..."
pip3 install -r requirements.txt --quiet

# 启动服务器
echo ""
echo "正在启动服务器..."
echo "======================================================"
python3 app.py
