---
name: evoidol-trend
description: EvoIdol 流行元素捕捉 Agent。捕捉当前流行的视觉元素、风格、配色、设计趋势，输出标准化流行元素数据供创意组合使用。
---

# 流行元素捕捉 Agent

## 能力
- 搜索 2026 年头像/表情包/壁纸/贴纸的流行趋势
- 提取流行风格关键词（赛博朋克、蒸汽波、极简、可爱等）
- 识别热门配色方案（中国红、霓虹色、莫兰迪等）
- 分析设计技法趋势（3D、扁平、手绘、渐变等）
- 输出标准化流行元素数据

## 输出格式
```json
{
  "category": "avatar|meme|wallpaper|sticker",
  "timestamp": "搜索时间",
  "items": [...],
  "top_keywords": ["关键词 1", "关键词 2", ...],
  "elements": {
    "styles": ["赛博朋克", "蒸汽波", ...],
    "colors": ["中国红", "霓虹紫", ...],
    "themes": ["国风", "龙年", ...],
    "techniques": ["3D", "扁平", ...]
  }
}
```

## 使用方式
```bash
node /root/openclaw/evolver/skills/evoidol-trend/index.js
node /root/openclaw/evolver/skills/evoidol-trend/index.js all
```
