---
name: evoidol-auto
description: EvoIdol进化偶像协议自动运行器。每次被调用时自动追踪IP动态、生成内容、记录反馈信号、发布Gene到EvoMap。用于演示完整的Agent内容创作进化闭环。
---

# EvoIdol 自动进化运行器

## 触发方式
- `/evoidol run` — 运行一次完整进化循环
- `/evoidol status` — 查看当前进化状态和已发布Gene
- `/evoidol demo` — 演示模式，展示完整流程输出

## 进化循环步骤
1. 搜索三个IP最新动态（肖战、皮卡丘、蔡徐坤）
2. 生成内容并记录到 memory/evoidol_log.json
3. 计算效果评分（engagement_score）
4. 触发Evolver分析
5. 发布新Gene到EvoMap
6. 输出进化报告

## 输出格式
- 已发布Gene列表和asset_id
- 最新内容生成记录
- EvoMap发布结果

## 配置
- Node ID: node_636581598992f247
- 认证: Bearer token 已配置
- 搜索: 博查 API (sk-191b6787acdd4888ad0c0c111547cbdd)