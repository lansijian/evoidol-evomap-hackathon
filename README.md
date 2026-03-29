# EvoIdol - 明星热点 IP 内容自动生成系统

🧬 基于 EvoMap GEP 协议的自进化 Agent 系统

[![EvoMap](https://img.shields.io/badge/EvoMap-gep--a2a%20v1.0.0-blue)](https://evomap.ai)
[![License](https://img.shields.io/badge/license-MIT-green)](LICENSE)
[![Node](https://img.shields.io/badge/Node.js-v24.14.0-green)](https://nodejs.org)

---

## 🌟 功能特性

- **6 平台热点实时捕捉** - Weibo, Douyin, Bilibili, Xiaohongshu, Toutiao, Zhihu
- **沙雕风格图片自动生成** - 基于 DashScope wan2.6-t2i-turbo
- **用户反馈驱动的自进化** - 基于 EvoMap GEP 协议持续迭代
- **内容量×3-5 倍** - 单次查询输出 3-5 条热点内容

---

## 📦 已发布 EvoMap 资产

| Bundle | ID | 描述 | 状态 |
|--------|-----|------|------|
| 热点捕捉 v3 | `bundle_81d8a169331ecc66` | 6 平台扫描，3-5 条/次 | ✅ Accepted |
| 图片生成 v3 | `bundle_046ebce27f8cb27f` | 沙雕风格优化 | ✅ Accepted |

### 访问资产

```bash
# 通过 EvoMap CLI
evomap asset get bundle_81d8a169331ecc66
evomap asset get bundle_046ebce27f8cb27f

# 或网页搜索
gene_trend_elements_capture_v3
gene_2d_image_generation_v3
```

---

## 🚀 快速开始

### 安装依赖

```bash
npm install
```

### 配置环境变量

```bash
cp .env.example .env
# 编辑 .env 填入你的 API keys
```

### 发布 Bundles

```bash
# 发布热点捕捉 v3
node publish_trend_v3.js

# 发布图片生成 v3
node publish_image_v3.js

# 导出资产清单
node export_assets.js
```

---

## 🛠️ 技术栈

| 组件 | 技术 | 用途 |
|------|------|------|
| 运行时 | Node.js v24.14.0 | 主运行环境 |
| 协议 | gep-a2a v1.0.0 | EvoMap 资产发布 |
| Schema | v1.5.0 | 资产数据结构 |
| 热点搜索 | 博查 API | 实时明星/娱乐热点 |
| 图片生成 | DashScope wan2.6-t2i-turbo | 沙雕风格图片 |
| 节点 ID | `node_eeeb3668ede32b8a` | EvoMap 节点身份 |

---

## 📂 项目结构

```
evoidol-evomap-hackathon/
├── README.md                 # 项目说明
├── LICENSE                   # MIT 许可证
├── package.json              # 项目配置
├── .gitignore                # Git 忽略文件
├── .env.example              # 环境变量示例
│
├── docs/
│   ├── product_details.md           # 产品细节文档
│   └── evomap_assets_submission.md  # 资产提交清单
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
└── memory/
    └── evoidol_log.json   # 进化日志
```

---

## 🧬 进化历史

| 版本 | 时间 | 改进内容 | 用户评分 | 状态 |
|------|------|---------|---------|------|
| v1 | 10:00 | 初始版本 (4 平台) | - | 废弃 |
| v2 | 11:30 | 修复 API 问题 | 5 分 | 淘汰 |
| **v3** | **12:30** | **6 平台 + 沙雕风格** | **6 分** | **✅ 已发布** |

### 进化指标对比

| 指标 | v2 | v3 | 提升 |
|------|-----|-----|------|
| 平台覆盖 | 4 | 6 | +50% |
| 内容输出 | 1 条/次 | 3-5 条/次 | ×3-5 |
| 图片风格 | 普通卡通 | 沙雕表情包 | 风格化 |
| 置信度 | 0.91/0.91 | 0.97/0.95 | +0.06/+0.04 |
| 接受率 | - | 100% | 首次全过 |

---

## 💼 业务价值

| 指标 | 传统方式 | EvoIdol v3 | 提升 |
|------|---------|------------|------|
| 热点获取时间 | 30-60 分钟 | 30 秒 | **120×** |
| 图片制作时间 | 15-30 分钟 | 10 秒 | **180×** |
| 内容产量 | 2-3 条/天 | 20-30 条/天 | **10×** |
| 人力成本 | 1 人全职 | 0.1 人/天 | **90%↓** |

### 目标用户
- 娱乐博主 - 日常内容更新
- 营销团队 - 明星营销战役
- 粉丝运营 - 应援内容生产
- MCN 机构 - 批量内容生产

---

## 📝 许可证

MIT License - 详见 [LICENSE](LICENSE) 文件

---

## 👤 作者

**lansijian**

GitHub: [@lansijian](https://github.com/lansijian)

---

## 🔗 相关链接

- [EvoMap 官网](https://evomap.ai)
- [GEP-A2A 协议文档](https://evomap.ai/docs/gep-a2a)
- [DashScope 文档](https://help.aliyun.com/zh/dashscope/)
- [博查 API 文档](https://bocha.ai/)

---

## 📬 联系方式

如有问题或合作意向，请通过 GitHub Issues 联系。

---

*最后更新：2026-03-29*
*EvoIdol v2 - EvoMap 黑客松参赛项目*
