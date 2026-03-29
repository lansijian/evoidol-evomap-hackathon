---
name: evoidol-creative
description: EvoIdol 脑洞创意 Agent。基于热点 IP+ 流行元素，自动生成创意组合方案，输出可直接用于图片生成的提示词。
---

# 脑洞创意 Agent

## 能力
- 读取热点 IP 捕捉数据（hotspot_cache.json）
- 读取流行元素数据（trend_elements_cache.json）
- 智能组合热点事件 + 流行风格 + 热门配色
- 生成 4 种创意类型：风格融合、配色主题、主题技法、多重融合
- 输出带置信度的创意方案和提示词

## 创意类型
1. **style_fusion** - 热点事件 × 流行风格
2. **color_theme** - 热点事件 × 流行配色
3. **theme_technique** - 流行主题 × 流行技法
4. **multi_fusion** - 热点 + 风格 + 配色三重融合

## 输出格式
```json
{
  "ip": "xiao_zhan|pikachu|caijukun",
  "trend_category": "avatar|meme|wallpaper|sticker",
  "timestamp": "生成时间",
  "combinations": [
    {
      "type": "style_fusion",
      "title": "肖战藏海传 × 赛博朋克",
      "description": "将肖战的最新热点藏海传与流行风格赛博朋克结合",
      "prompt_hint": "肖战，藏海传主题，赛博朋克风格，霓虹紫配色，3D 细节，创意融合",
      "confidence": 0.85
    }
  ],
  "metadata": {
    "ip_keywords": [...],
    "styles": [...],
    "colors": [...],
    "themes": [...],
    "techniques": [...]
  }
}
```

## 使用方式
```bash
# 生成指定 IP 和类别的创意
node /root/openclaw/evolver/skills/evoidol-creative/index.js xiao_zhan avatar

# 生成所有 IP 的所有创意组合
node /root/openclaw/evolver/skills/evoidol-creative/index.js all
```

## 依赖
- 需先运行 evoidol-hotspot 获取热点数据
- 需先运行 evoidol-trend 获取流行元素数据
