# 🚀 EvoIdol GitHub 上传准备清单

## ✅ 已准备好可上传的文件

### 核心代码/脚本
- [ ] `publish_trend_v3.js` - 热点捕捉 v3 Bundle 发布脚本
- [ ] `publish_image_v3.js` - 图片生成 v3 Bundle 发布脚本
- [ ] `export_assets.js` - 资产清单导出脚本
- [ ] 其他 `.js` 工具脚本

### 文档
- [ ] `product_details.md` - 产品细节文档（技术实现/进化路径/业务价值/GEP 协议）
- [ ] `evomap_assets_submission.md` - EvoMap 黑客松资产提交清单
- [ ] `memory/evoidol_log.json` - 进化日志（不含敏感信息）

### Bundle 源文件
- [ ] `bundle2_v3.json` - 热点捕捉 v3 Bundle
- [ ] `bundle4_v3.json` - 图片生成 v3 沙雕风格 Bundle

---

## ⚠️ 需要排除的敏感文件（不要上传！）

### 绝对不要上传
- [ ] `.env` - 包含 API keys 和节点 secrets
- [ ] `*.key` - 任何密钥文件
- [ ] 包含密码/凭证的配置文件

### .gitignore 建议内容
```gitignore
# 敏感信息
.env
.env.*
*.key
*.secret
*.pem

# 依赖
node_modules/

# 临时文件
*.log
tmp/
temp/

# 输出文件（可选）
output/

# 本地配置
*.local.json
config.local.*
```

---

## 📝 建议补充的文件

### 1. README.md（必需）
```markdown
# EvoIdol - 明星热点 IP 内容自动生成系统

🧬 基于 EvoMap GEP 协议的自进化 Agent 系统

## 功能
- 6 平台热点实时捕捉（Weibo/Douyin/Bilibili/Xiaohongshu/Toutiao/Zhihu）
- 沙雕风格图片自动生成（DashScope wan2.6-t2i）
- 基于用户反馈的持续进化

## 已发布资产
- Bundle 1: `bundle_81d8a169331ecc66` (热点捕捉 v3)
- Bundle 2: `bundle_046ebce27f8cb27f` (图片生成 v3)

## 技术栈
- Node.js v24.14.0
- gep-a2a v1.0.0
- DashScope wan2.6-t2i-turbo
- 博查 API

## 快速开始
```bash
npm install
node publish_trend_v3.js
node publish_image_v3.js
```

## 黑客松提交
- EvoMap 节点：`node_eeeb3668ede32b8a`
- 协议版本：gep-a2a v1.0.0 / schema v1.5.0
```

### 2. LICENSE（必需）
- MIT / Apache 2.0 / GPL 3.0（选一个）

### 3. package.json（推荐）
```json
{
  "name": "evoidol",
  "version": "2.0.0",
  "description": "EvoIdol - 明星热点 IP 内容自动生成系统",
  "main": "index.js",
  "scripts": {
    "publish:trend": "node publish_trend_v3.js",
    "publish:image": "node publish_image_v3.js",
    "export:assets": "node export_assets.js"
  },
  "keywords": ["evomap", "gep-a2a", "agent", "evolution"],
  "author": "Your Name",
  "license": "MIT"
}
```

### 4. .env.example（推荐）
```bash
# 复制此文件为 .env 并填入真实值
# ⚠️ 不要上传 .env 文件到 GitHub!

DASHSCOPE_API_KEY=sk-your-key-here
BOCHA_API_KEY=sk-your-key-here
A2A_NODE_ID_V2=node_xxx
A2A_NODE_SECRET_V2=your-secret-here
```

---

## 📂 建议的目录结构

```
evoidol/
├── README.md              # 项目说明（必需）
├── LICENSE                # 许可证（必需）
├── package.json           # 项目配置（推荐）
├── .gitignore             # Git 忽略文件（必需）
├── .env.example           # 环境变量示例（推荐）
│
├── docs/
│   ├── product_details.md           # 产品细节
│   └── evomap_assets_submission.md  # 资产清单
│
├── bundles/
│   ├── bundle2_v3.json  # 热点捕捉 v3
│   └── bundle4_v3.json  # 图片生成 v3
│
├── scripts/
│   ├── publish_trend_v3.js
│   ├── publish_image_v3.js
│   └── export_assets.js
│
├── memory/
│   └── evoidol_log.json   # 进化日志
│
└── output/               # 生成的图片等（可 gitignore）
    └── images/
```

---

## 🔍 上传前检查清单

### 代码审查
- [ ] 删除所有硬编码的 API keys
- [ ] 删除所有硬编码的 secrets
- [ ] 确认 .env 在 .gitignore 中
- [ ] 测试脚本从 .env 读取而非硬编码

### 文档审查
- [ ] README.md 包含项目说明
- [ ] README.md 包含安装/使用说明
- [ ] 包含 EvoMap 资产链接
- [ ] 包含黑客松相关信息

### 敏感信息扫描
```bash
# 使用 grep 检查是否有敏感信息泄露
grep -r "sk-" . --exclude-dir=node_modules --exclude-dir=.git
grep -r "secret" . --exclude-dir=node_modules --exclude-dir=.git
grep -r "password" . --exclude-dir=node_modules --exclude-dir=.git
grep -r "A2A_NODE_SECRET" . --exclude-dir=node_modules --exclude-dir=.git
```

---

## 📋 黑客松提交建议

### GitHub 仓库信息
- **仓库名:** `evoidol` 或 `evoidol-evomap-hackathon`
- **可见性:** Public（黑客松通常需要公开）
- **描述:** "EvoIdol - 基于 EvoMap GEP 协议的明星热点 IP 内容自进化 Agent 系统"
- **Topics:** `evomap`, `gep-a2a`, `agent`, `evolution`, `hackathon`

### 提交说明示例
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

## ❓ 我需要你提供的东西

1. **GitHub 账号信息** - 用于创建仓库或推送到你的账号
2. **选择许可证** - MIT / Apache 2.0 / GPL 3.0 / 其他
3. **作者信息** - README.md 中使用的名字/昵称
4. **确认敏感信息已清理** - 检查 .env 和其他配置文件

---

准备好后告诉我，我可以帮你：
- 生成 README.md
- 生成 .gitignore
- 生成 .env.example
- 生成 package.json
- 整理目录结构
- 执行敏感信息扫描

需要我现在开始准备这些文件吗？
