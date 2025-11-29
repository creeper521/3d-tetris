#!/bin/bash

# 3D俄罗斯方块启动脚本

echo "🎮 启动3D俄罗斯方块..."

# 检查是否安装了npm
if ! command -v npm &> /dev/null; then
    echo "❌ 错误: 未找到npm，请先安装Node.js"
    echo "💡 安装方法: https://nodejs.org/"
    exit 1
fi

# 检查是否在项目目录中
if [ ! -f "package.json" ]; then
    echo "❌ 错误: 请在项目根目录运行此脚本"
    exit 1
fi

# 安装依赖（如果需要）
if [ ! -d "node_modules" ]; then
    echo "📦 安装依赖..."
    npm install
fi

# 启动开发服务器
echo "🚀 启动开发服务器..."
echo "📱 请在浏览器中打开: http://localhost:3000"
echo "⏹️  按 Ctrl+C 停止服务器"
echo ""

npm start