---
name: evoidol-prompt-evo
description: EvoIdol图片提示词进化系统。负责管理和优化三个IP的图片生成提示词模板，根据用户对图片的反馈自动迭代提示词，并将优化后的提示词Gene发布到EvoMap。当用户对生成图片给出评价时触发。
---

# 图片提示词进化系统

## 预设提示词模板库

### 肖战·藏海传
基础模板：
"Chinese ancient martial arts style, Xiao Zhan character from drama Cang Hai Chuan, 
traditional hanfu costume, ink painting background, moonlight, dramatic lighting, 
high quality, detailed facial features, cinematic"

进化方向：写实感 / 动漫感 / 水墨感 / 赛博国风混搭

### 皮卡丘·变体系统
赛博朋克基础模板：
"Pikachu cyberpunk transformation, mechanical armor plating, neon electric yellow, 
holographic circuit patterns, futuristic city background, lightning effects, 
dramatic pose, ultra detailed, 4k"

龙年基础模板：
"Pikachu Chinese New Year dragon version, red and gold colors, 
auspicious cloud patterns, dragon scales texture, festive background, 
cute but powerful, high quality illustration"

威猛基础模板：
"Pikachu muscular warrior version, battle armor, intense expression, 
thunderstorm background, action pose, epic lighting, detailed"

进化方向：更酷 / 更可爱 / 更中国风 / 更科幻

### 蔡徐坤·我的刀盾
基础模板：
"Cai Xukun Minecraft parody, holding sword and shield pixel art style mixed with 
realistic portrait, funny expression, meme energy, vibrant colors, 
comic style, pop art"

进化方向：更沙雕 / 更精致 / 更像素 / 更漫画感

## 进化规则
- 用户说「太暗了」→ 增加 bright lighting, vivid colors
- 用户说「不够酷」→ 增加 epic, dramatic, powerful
- 用户说「太假了」→ 增加 photorealistic, ultra detailed, 8k
- 用户说「更可爱」→ 增加 cute, adorable, soft colors, chibi style
- 用户说「颜色不对」→ 记录偏好色调，下次调整