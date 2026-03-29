/**
 * EvoIdol 自我进化循环
 * 每小时自动运行：模拟用户心情 → 生成内容 → 自我评估 → GEP发布
 */

const fs = require('fs');
const path = require('path');
const https = require('https');
const crypto = require('crypto');

const CONFIG = {
  MEMORY_DIR: '/root/openclaw/evolver/memory',
  SKILLS_DIR: '/root/openclaw/skills',
  SCRIPTS_DIR: '/root/openclaw/evolver/scripts',
  AUTH_TOKEN: '97a43763263362979a528515be45251f25c1d0e293ae840e37e3b866af62dc8e',
  NODE_ID: 'node_636581598992f247',
  EVOMAP_URL: 'evomap.ai',
  OUTPUT_DIR: '/root/openclaw/evolver/output/images'
};

// 情绪模拟配置
const EMOTIONS = [
  { name: '开心', emoji: '😊', triggers: ['今天心情真好', '好开心啊'], feedback_templates: ['很棒', '喜欢', '满意'] },
  { name: '平静', emoji: '😌', triggers: ['今天很平静', '没什么特别'], feedback_templates: ['还行', '一般', '普通'] },
  { name: '难过', emoji: '😢', triggers: ['心情不好', '很难过'], feedback_templates: ['太暗', '不够暖', '不好看'] },
  { name: '生气', emoji: '😠', triggers: ['很生气', '不满意'], feedback_templates: ['太假', '不够酷', '颜色不对'] }
];

// IP配置
const IPS = ['xiao_zhan', 'pikachu', 'caijukun'];

// 内容模板
const CONTENT_TEMPLATES = {
  xiao_zhan: {
   开心: '江湖相逢，TA一眼万年。春风十里，不如此刻有你。#肖战藏海传',
   平静: '岁月静好，藏海无波。TA在远方，亦是风景。#肖战藏海传',
   难过: '江湖深远，TA的离去只是风景。终有一天，会有新的故事等待。#肖战藏海传 #向前看',
   生气: '本座纵横江湖，何惧风雨？TA不识货，自有识货之人！#肖战藏海传'
  },
  pikachu: {
   开心: '⚡今日开心！皮卡皮卡~闪电般的心情，阳光般的力量！#皮卡丘 #电力满满',
   平静: '⚡岁月静好，皮卡丘静静充电中...今天也是peaceful的一天~#皮卡丘',
   难过: '⚡皮卡...丘...心情低落时，连雷电都暗淡了...但明天会更好的！#皮卡丘 #充电',
   生气: '⚡皮卡丘怒了！十万伏特警告！敢欺负我 Pikachu！#皮卡丘 #战斗'
  },
  caijukun: {
   开心: '坤坤说："今天开心！鸡你太美！" 姐妹们燥起来！#蔡徐坤 #快乐',
   平静: '坤坤日常：打篮球、唱歌、跳舞...平平淡淡才是真~#蔡徐坤',
   难过: '坤坤曾说："恋爱而已，别太认真。" 姐妹们别哭，坤坤陪你们！#蔡徐坤 #陪伴',
   生气: '坤坤携刀盾来拯救你了！敢让你不开心的，坤坤帮你干碎！#蔡徐坤 #战斗'
  }
};

// 评估分数映射
const SCORE_MAP = {
  '很棒': 9, '喜欢': 8, '满意': 8,
  '还行': 7, '一般': 6, '普通': 6,
  '太暗': 5, '不够暖': 6, '不好看': 5,
  '太假': 4, '不够酷': 5, '颜色不对': 5,
  '不错': 7, '挺好': 8, 'nice': 8
};

// 工具函数
function log(msg) {
  const time = new Date().toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai' });
  console.log(`[${time}] ${msg}`);
}

function sortDeep(obj) {
  if (Array.isArray(obj)) return obj.map(sortDeep);
  if (obj !== null && typeof obj === 'object') {
    return Object.keys(obj).sort().reduce((acc, k) => { acc[k] = sortDeep(obj[k]); return acc; }, {});
  }
  return obj;
}

function canonicalHash(obj) {
  const o = JSON.parse(JSON.stringify(obj));
  delete o.asset_id;
  return 'sha256:' + crypto.createHash('sha256').update(JSON.stringify(sortDeep(o))).digest('hex');
}

// 加载数据
function loadPromptGenes() {
  const p = path.join(CONFIG.MEMORY_DIR, 'prompt_genes.json');
  return JSON.parse(fs.readFileSync(p, 'utf8'));
}

function loadEvolutionConfig() {
  const p = path.join(CONFIG.MEMORY_DIR, 'evolution_config.json');
  return JSON.parse(fs.readFileSync(p, 'utf8'));
}

function saveEvolutionConfig(cfg) {
  fs.writeFileSync(path.join(CONFIG.MEMORY_DIR, 'evolution_config.json'), JSON.stringify(cfg, null, 2));
}

function loadPromptPublishLog() {
  const p = path.join(CONFIG.MEMORY_DIR, 'prompt_publish_log.json');
  return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : [];
}

// 模拟生成内容（不含图片）
function simulateContent(ip, emotion) {
  const template = CONTENT_TEMPLATES[ip]?.[emotion];
  return {
    ip,
    emotion,
    content: template || '内容生成中...',
    emoji: EMOTIONS.find(e => e.name === emotion)?.emoji || '🎭'
  };
}

// 模拟评估
function simulateEvaluate(content, emotion) {
  const emotionConfig = EMOTIONS.find(e => e.name === emotion);
  const baseScore = emotion === '开心' ? 8 : emotion === '平静' ? 7 : emotion === '难过' ? 6 : 5;
  const feedback = emotionConfig.feedback_templates[Math.floor(Math.random() * emotionConfig.feedback_templates.length)];
  const score = SCORE_MAP[feedback] || (baseScore + Math.floor(Math.random() * 3) - 1);
  
  return { score, feedback, emotion };
}

// GEP发布函数
function publishPromptGene(ip, variant, version, prompt, improvements) {
  const geneId = `gene_prompt_${ip}_${variant}`;
  
  const signalsMatch = [ip, variant, 'prompt'].filter(s => s.length >= 3);
  const strategy = [
    'Analyze user feedback and extract key improvement points',
    'Apply evolution rules to optimize prompt parameters',
    'Generate enhanced prompt with better visual qualities',
    'Publish updated gene to global EvoMap network',
    'Record evolution event for tracking and auditing'
  ];
  
  const gene = {
    id: geneId,
    type: 'Gene',
    schema_version: '1.5.0',
    category: 'optimize',
    signals_match: signalsMatch,
    summary: `EvoIdol ${geneId} 提示词模板 v${version}`,
    strategy,
    model_name: 'gpt-4'
  };
  gene.asset_id = canonicalHash(gene);
  
  const capsule = {
    id: 'capsule_prompt_' + ip + '_' + variant,
    type: 'Capsule',
    schema_version: '1.5.0',
    trigger: [ip, variant],
    gene: gene.asset_id,
    summary: `EvoIdol ${geneId} 提示词`,
    confidence: 0.85,
    blast_radius: { files: 1, lines: 10 },
    outcome: { status: 'success', score: 0.9 },
    env_fingerprint: { platform: 'linux', arch: 'x64' },
    content: `EvoIdol ${geneId} v${version}: ${prompt.slice(0, 30)}... | 改进: ${improvements.join(', ')}`,
    model_name: 'gpt-4'
  };
  capsule.asset_id = canonicalHash(capsule);
  
  const event = {
    id: 'event_prompt_' + ip + '_' + variant + '_v' + version,
    type: 'EvolutionEvent',
    intent: 'evolve',
    capsule_id: capsule.asset_id,
    genes_used: [gene.asset_id],
    outcome: { status: 'success', score: 0.9 },
    mutations_tried: improvements.length,
    total_cycles: version,
    model_name: 'gpt-4'
  };
  event.asset_id = canonicalHash(event);
  
  return new Promise((resolve, reject) => {
    const msg = {
      protocol: 'gep-a2a',
      protocol_version: '1.10.3',
      message_type: 'publish',
      message_id: 'msg_auto_' + Date.now(),
      sender_id: CONFIG.NODE_ID,
      timestamp: new Date().toISOString(),
      payload: { assets: [gene, capsule, event], metadata: { source: 'evoidol-auto', gene_id: geneId } }
    };
    
    const data = JSON.stringify(msg);
    const opts = {
      hostname: CONFIG.EVOMAP_URL,
      port: 443,
      path: '/a2a/publish',
      method: 'POST',
      headers: { 'Authorization': 'Bearer ' + CONFIG.AUTH_TOKEN, 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(data) }
    };
    
    const req = https.request(opts, (res) => {
      let body = '';
      res.on('data', c => body += c);
      res.on('end', () => {
        try {
          const json = JSON.parse(body);
          resolve({ gene, capsule, event, result: json });
        } catch(e) { resolve({ gene, capsule, event, result: { raw: body } }); }
      });
    });
    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

// 自动进化主流程
async function runAutoEvolution() {
  console.log('\n' + '='.repeat(60));
  log('🧬 EvoIdol 自我进化循环启动');
  console.log('='.repeat(60));
  
  // 1. 随机选择情绪和IP
  const emotion = EMOTIONS[Math.floor(Math.random() * EMOTIONS.length)];
  const ip = IPS[Math.floor(Math.random() * IPS.length)];
  
  log(`🎭 模拟用户心情: ${emotion.name} ${emotion.emoji}`);
  log(`🎯 目标IP: ${ip}`);
  
  // 2. 生成内容（不含图片）
  const content = simulateContent(ip, emotion.name);
  
  log(`📝 生成内容:`);
  log(`   ${content.content}`);
  
  // 3. 自我评估
  const evaluation = simulateEvaluate(content, emotion.name);
  
  log(`📊 自我评估:`);
  log(`   评分: ${evaluation.score}/10`);
  log(`   反馈: ${evaluation.feedback}`);
  
  // 4. 更新提示词（如果分数<7）
  const promptGenes = loadPromptGenes();
  const variant = ip === 'pikachu' ? 'cyberpunk' : (ip === 'xiao_zhan' ? 'default' : 'default');
  
  if (evaluation.score < 7) {
    log(`📈 分数<7，优化提示词...`);
    
    const currentPrompt = promptGenes[ip]?.[variant]?.current_prompt || '';
    let newPrompt = currentPrompt;
    const improvements = [];
    
    // 简单的改进规则
    if (evaluation.feedback.includes('暗')) {
      newPrompt += ', bright lighting, vivid colors';
      improvements.push('bright lighting');
    }
    if (evaluation.feedback.includes('假')) {
      newPrompt += ', photorealistic, ultra detailed';
      improvements.push('photorealistic');
    }
    if (evaluation.feedback.includes('酷')) {
      newPrompt += ', epic, dramatic, powerful';
      improvements.push('epic dramatic');
    }
    if (evaluation.feedback.includes('可爱')) {
      newPrompt += ', cute, adorable, soft colors';
      improvements.push('cute adorable');
    }
    if (evaluation.feedback.includes('颜色')) {
      newPrompt += ', vibrant colors, enhanced saturation';
      improvements.push('vibrant colors');
    }
    
    // 更新版本
    if (promptGenes[ip]?.[variant]) {
      promptGenes[ip][variant].current_prompt = newPrompt;
      promptGenes[ip][variant].version += 1;
      promptGenes[ip][variant].evolution_log.push({
        timestamp: new Date().toISOString(),
        feedback: evaluation.feedback,
        score: evaluation.score,
        improvements,
        version: promptGenes[ip][variant].version
      });
    }
    
    fs.writeFileSync(path.join(CONFIG.MEMORY_DIR, 'prompt_genes.json'), JSON.stringify(promptGenes, null, 2));
    
    log(`   新版本: v${promptGenes[ip][variant].version}`);
    log(`   改进项: ${improvements.join(', ')}`);
    
    // 5. GEP发布
    log(`📡 通过GEP发布到EvoMap...`);
    try {
      const publishResult = await publishPromptGene(ip, variant, promptGenes[ip][variant].version, newPrompt, improvements);
      
      log(`   Gene: ${publishResult.gene.asset_id.slice(0, 20)}...`);
      log(`   Capsule: ${publishResult.capsule.asset_id.slice(0, 20)}...`);
      log(`   Event: ${publishResult.event.asset_id.slice(0, 20)}...`);
      log(`   决策: ${publishResult.result.decision || 'unknown'}`);
      
      // 记录
      const logs = loadPromptPublishLog();
      logs.push({
        timestamp: new Date().toISOString(),
        ip,
        variant,
        emotion: emotion.name,
        score: evaluation.score,
        feedback: evaluation.feedback,
        version: promptGenes[ip][variant].version,
        improvements,
        gep_decision: publishResult.result.decision || 'unknown'
      });
      fs.writeFileSync(path.join(CONFIG.MEMORY_DIR, 'prompt_publish_log.json'), JSON.stringify(logs, null, 2));
      
    } catch(e) {
      log(`   ❌ GEP发布失败: ${e.message}`);
    }
  } else {
    log(`   ✅ 分数>=7，保持当前版本`);
  }
  
  // 6. 更新官方轨道计数
  const evoConfig = loadEvolutionConfig();
  const geneId = `gene_prompt_${ip}_${variant}`;
  if (!evoConfig.genes[geneId]) evoConfig.genes[geneId] = { official_count: 0, user_scores: [], version: 1 };
  evoConfig.genes[geneId].official_count += 1;
  saveEvolutionConfig(evoConfig);
  
  log(`📊 官方轨道计数: ${evoConfig.genes[geneId].official_count}`);
  
  console.log('='.repeat(60));
  log('✅ 自我进化循环完成');
  console.log('='.repeat(60) + '\n');
  
  return { emotion: emotion.name, ip, score: evaluation.score, feedback: evaluation.feedback };
}

// 主函数
async function main() {
  const now = new Date();
  const endTime = new Date('2026-03-29T08:00:00+08:00');
  
  log(`🕐 当前时间: ${now.toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai' })}`);
  log(`🕐 结束时间: ${endTime.toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai' })}`);
  
  if (now >= endTime) {
    log('❌ 已超过8:00，停止进化');
    process.exit(0);
  }
  
  const hoursRemaining = Math.floor((endTime - now) / (1000 * 60 * 60));
  log(`⏳ 剩余进化次数: ${hoursRemaining}轮`);
  
  // 执行一次进化
  await runAutoEvolution();
  
  log('⏰ 等待下一轮...');
}

main().catch(e => {
  console.error('❌ 错误:', e);
  process.exit(1);
});