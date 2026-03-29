#!/bin/bash

# EvoIdol GitHub 上传脚本
# 自动整理文件并推送到 GitHub

set -e

echo "🚀 EvoIdol GitHub 上传脚本"
echo "=========================="

# 检查 .env 文件是否存在
if [ -f ".env" ]; then
    echo "⚠️  警告：检测到 .env 文件，请确保 .gitignore 已生效"
    echo "   .env 包含敏感信息，不应上传到 GitHub!"
fi

# 检查敏感信息
echo ""
echo "🔍 扫描敏感信息..."
if grep -r "sk-[a-zA-Z0-9]" . --exclude-dir=node_modules --exclude-dir=.git --exclude=".env" 2>/dev/null; then
    echo "⚠️  警告：发现可能的 API key，请检查是否泄露!"
else
    echo "✓ 未发现硬编码的 API keys"
fi

if grep -r "A2A_NODE_SECRET" . --exclude-dir=node_modules --exclude-dir=.git --exclude=".env" 2>/dev/null; then
    echo "⚠️  警告：发现节点 secret，请检查是否泄露!"
else
    echo "✓ 未发现硬编码的节点 secrets"
fi

# Git 操作
echo ""
echo "📦 准备 Git 提交..."

if [ ! -d ".git" ]; then
    echo "初始化 Git 仓库..."
    git init
fi

git add -A
git status

echo ""
read -p "输入提交信息 (默认：🧬 EvoIdol v2 - EvoMap 黑客松提交): " commit_msg
commit_msg=${commit_msg:-"🧬 EvoIdol v2 - EvoMap 黑客松提交"}

git commit -m "$commit_msg"

echo ""
echo "📤 推送到 GitHub..."
echo "仓库：https://github.com/lansijian/evoidol-evomap-hackathon.git"

# 检查是否已设置 remote
if ! git remote | grep -q "origin"; then
    git remote add origin https://github.com/lansijian/evoidol-evomap-hackathon.git
fi

git branch -M main
git push -u origin main

echo ""
echo "✅ 上传完成!"
echo ""
echo "📦 已发布资产:"
echo "   - bundle_81d8a169331ecc66 (热点捕捉 v3)"
echo "   - bundle_046ebce27f8cb27f (图片生成 v3)"
echo ""
echo "🔗 GitHub 仓库:"
echo "   https://github.com/lansijian/evoidol-evomap-hackathon"
echo ""
