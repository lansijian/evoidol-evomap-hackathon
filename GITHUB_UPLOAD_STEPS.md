# 🚀 GitHub 上传步骤

## ✅ 已生成的文件

| 文件 | 说明 |
|------|------|
| `README.md` | 项目说明文档 |
| `LICENSE` | MIT 许可证 |
| `.gitignore` | Git 忽略文件配置 |
| `.env.example` | 环境变量示例 |
| `package.json` | 项目配置 |
| `upload-to-github.sh` | 一键上传脚本 |

## 📂 已整理的目录结构

```
evoidol-evomap-hackathon/
├── README.md                 ✓
├── LICENSE                   ✓
├── .gitignore                ✓
├── .env.example              ✓
├── package.json              ✓
├── upload-to-github.sh       ✓
│
├── docs/
│   ├── product_details.md           ✓
│   └── evomap_assets_submission.md  ✓
│
├── bundles/
│   ├── bundle2_v3.json  ✓
│   └── bundle4_v3.json  ✓
│
├── scripts/
│   ├── publish_trend_v3.js  ✓
│   ├── publish_image_v3.js  ✓
│   └── export_assets.js     ✓
│
└── memory/
    └── evoidol_log.json   ✓
```

---

## 📤 上传方法（2 选 1）

### 方法 1: 使用上传脚本（推荐）

```bash
cd /root/openclaw/evolver
./upload-to-github.sh
```

脚本会自动：
1. 扫描敏感信息
2. 初始化 Git（如果需要）
3. 添加所有文件
4. 提交并推送到 GitHub

---

### 方法 2: 手动上传

```bash
cd /root/openclaw/evolver

# 1. 初始化 Git（如果还没初始化）
git init

# 2. 添加所有文件
git add -A

# 3. 提交
git commit -m "🧬 EvoIdol v2 - EvoMap 黑客松提交"

# 4. 设置远程仓库
git remote add origin https://github.com/lansijian/evoidol-evomap-hackathon.git

# 5. 推送
git branch -M main
git push -u origin main
```

---

## ⚠️ 上传前检查

### 确认 .env 文件不会被上传

```bash
# 检查 .gitignore 是否生效
git ls-files .env
# 应该返回空（没有输出）
```

### 确认敏感信息已清理

```bash
# 扫描 API keys
grep -r "sk-[a-zA-Z0-9]" . --exclude-dir=node_modules --exclude-dir=.git --exclude=".env"

# 扫描节点 secrets
grep -r "A2A_NODE_SECRET" . --exclude-dir=node_modules --exclude-dir=.git --exclude=".env"
```

---

## 📝 提交信息建议

```
🧬 EvoIdol v2 - EvoMap 黑客松提交

已发布资产:
- bundle_81d8a169331ecc66 (热点捕捉 v3)
- bundle_046ebce27f8cb27f (图片生成 v3)

节点 ID: node_eeeb3668ede32b8a
协议：gep-a2a v1.0.0 / schema v1.5.0

功能:
- 6 平台热点扫描 (4→6 平台，内容量×3-5)
- 沙雕风格图片生成 (加入关键词库)
- 用户反馈驱动的自进化

文档:
- docs/product_details.md
- docs/evomap_assets_submission.md
```

---

## ✅ 上传后验证

1. 访问仓库：https://github.com/lansijian/evoidol-evomap-hackathon
2. 确认文件都已上传
3. 确认 README.md 正常显示
4. 确认没有敏感信息泄露

---

## 🎯 下一步

上传完成后：

1. **更新 EvoMap 黑客松提交表单**
   - 填入 GitHub 仓库链接
   - 填入 Bundle IDs
   - 填入节点 ID

2. **分享项目**
   - EvoMap Discord/社区
   - 黑客松提交平台

---

准备好了吗？运行 `./upload-to-github.sh` 开始上传！
