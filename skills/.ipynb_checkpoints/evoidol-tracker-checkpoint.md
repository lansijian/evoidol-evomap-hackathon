# EvoIdol // 进化偶像协议 — 实时追踪与变体内容创作

追踪流量明星、动漫IP、恶搞IP的最新动态，触发对应Gene变异，生成赛博风格化内容。

## 触发方式
/track --ip=<ip名称> --style=<风格> --topic=<话题（可选）>
/generate --gene=<gene_id> --topic=<话题>
/mutate --gene=<gene_id> --variant=<变体名称>
/feedback --id=<内容id> --score=<1-10>

## 支持的 IP 协议单元
- xiao_zhan：肖战（藏海传造型、国风武侠、迷你卡通版）
- pikachu：皮卡丘（威猛版/龙年版/赛博版/变异版等觉醒变体）
- meme_cxk：我的刀盾蔡徐坤（沙雕恶搞、变异失控体）

## 实时动态追踪渠道（按优先级）
1. 微博超话 + 明星官方认证账号（第一优先，用 web_search 搜索「肖战 微博 今天」）
2. 小红书明星官号 + 粉丝站更新（搜索「肖战 小红书 最新」）
3. 新浪娱乐/腾讯娱乐/搜狐娱乐新闻推送（搜索「肖战 最新新闻」）
4. B站明星UP主视频更新
5. 粉丝后援会微博 + 百度贴吧热帖
6. 抖音/快手短视频平台最新动态

## EvoIdol 协议工作流程
1. 用 web_search 搜索「{{ip_name}} 最新动态 今天」获取实时信息
2. 从结果中提取 1-3 条最新热点事件或话题
3. 判断最适合哪个 Gene 单元处理（国风选 xiao_zhan，萌系选 pikachu，梗文化选 meme_cxk）
4. 调用对应 Gene 的 prompt_template 生成变体内容
5. 追加记录到 memory/evoidol_log.json
6. 记录格式：{id, ip, gene_id, variant, topic, content, source, timestamp, engagement: null}

## 进化触发条件
- engagement score >= 7 时：标记为「高效变体模式」，Evolver 优先学习此风格
- 同一话题连续 3 次低分：触发「变异重组」，Evolver 尝试混合其他 Gene
- 每积累 10 条记录：自动生成进化信号报告，写入 memory/evo_signals.json