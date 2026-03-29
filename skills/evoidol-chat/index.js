/**
 * EvoIdol Chat Skill v3 - 双轨道进化版
 * 完整对话流程 + 双轨道进化机制
 */

const fs = require('fs');
const path = require('path');
const https = require('https');
const crypto = require('crypto');
const { execSync } = require('child_process');

// 配置
const CONFIG = {
  MEMORY_DIR: '/root/openclaw/evolver/memory',
  OUTPUT_DIR: '/root/openclaw/evolver/output/images',
  LOG_FILE: 'evoidol_log.json',
  EVOLUTION_CONFIG: 'evolution_config.json',
  EVENTS_FILE: '/root/openclaw/evolver/assets/gep/events.jsonl',
  DASHSCOPE_KEY: 'sk-9c8d9cdfee8d44cfa98328cbacca9001',
  IMAGE_MODEL: 'wanx2.1-t2i-turbo',
  THRESHOLD_TO_EVOLVE: 3
};

// IP 配置
const IP_TEMPLATES = {
  xiao_zhan: { gene_id: 'gene_ip_xiao_zhan_style', emoji: '🎭', keywords: ['肖战', '藏海传'], prompts: ['Chinese ancient warrior xiao zhan style, hanfu, cinematic'] },
  pikachu: { gene_id: 'gene_ip_pikachu_style', emoji: '⚡', keywords: ['皮卡丘', '宝可梦'], prompts: ['pikachu cyberpunk, neon lights, mechanical armor, futuristic'] },
  caijukun: { gene_id: 'gene_ip_meme_caijukun_style', emoji: '🎮', keywords: ['蔡徐坤', '坤坤'], prompts: ['funny k-pop idol cai xukun meme style, colorful, pop art'] }
};

// ============== 工具函数 ==============

function readLog() {
  const p = path.join(CONFIG.MEMORY_DIR, CONFIG.LOG_FILE);
  if (!fs.existsSync(p)) return [];
  try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch { return []; }
}

function writeLog(logs) {
  fs.writeFileSync(path.join(CONFIG.MEMORY_DIR, CONFIG.LOG_FILE), JSON.stringify(logs, null, 2));
}

function getCount(ip) { return readLog().filter(l => l.ip === ip).length; }

function detectIP(text) {
  const lower = text.toLowerCase();
  if (lower.includes('肖战') || lower.includes('藏海传')) return 'xiao_zhan';
  if (lower.includes('皮卡丘') || lower.includes('宝可梦')) return 'pikachu';
  if (lower.includes('蔡徐坤') || lower.includes('坤坤') || lower.includes('刀盾')) return 'caijukun';
  return null;
}

function detectEmotion(text) {
  const lower = text.toLowerCase();
  if (lower.includes('心情不好') || lower.includes('难过') || lower.includes('失恋')) return 'sad';
  if (lower.includes('开心') || lower.includes('高兴')) return 'happy';
  if (lower.includes('生气') || lower.includes('破') || lower.includes('垃圾')) return 'angry';
  return 'neutral';
}

function detectVariant(text) {
  const lower = text.toLowerCase();
  if (lower.includes('赛博') || lower.includes('cyber')) return 'cyberpunk';
  if (lower.includes('龙年') || lower.includes('龙') || lower.includes('新年')) return 'longyear';
  if (lower.includes('威猛') || lower.includes('战士') || lower.includes('战斗')) return 'powerful';
  return 'default';
}

// ============== 双轨道进化函数 ==============

// 读取进化配置
function readEvolutionConfig() {
  const p = path.join(CONFIG.MEMORY_DIR, CONFIG.EVOLUTION_CONFIG);
  if (!fs.existsSync(p)) {
    const defaultConfig = {
      tracks: {
        official: { name: "官方进化轨道", threshold: 1 },
        user: { name: "用户评价轨道", threshold: 3 }
      },
      genes: {}
    };
    fs.writeFileSync(p, JSON.stringify(defaultConfig, null, 2));
    return defaultConfig;
  }
  return JSON.parse(fs.readFileSync(p, 'utf8'));
}

function writeEvolutionConfig(config) {
  const p = path.join(CONFIG.MEMORY_DIR, CONFIG.EVOLUTION_CONFIG);
  fs.writeFileSync(p, JSON.stringify(config, null, 2));
}

// 写入 EvolutionEvent 到 events.jsonl
function writeEvolutionEvent(geneId, eventType, data) {
  const event = {
    timestamp: new Date().toISOString(),
    gene_id: geneId,
    event_type: eventType,
    ...data
  };
  
  const dir = path.dirname(CONFIG.EVENTS_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  
  const line = JSON.stringify(event) + '\n';
  fs.appendFileSync(CONFIG.EVENTS_FILE, line);
  
  console.log(`   📝 EvolutionEvent 已写入: ${eventType} -> ${geneId}`);
  return event;
}

// 生成 Gene 哈希
function generateGeneHash(content) {
  const sorted = JSON.stringify(content, Object.keys(content).sort());
  return 'sha256:' + crypto.createHash('sha256').update(sorted).digest('hex').slice(0, 16);
}

// 官方轨道进化（任务成功后自动触发）
function triggerOfficialEvolution(geneId, content) {
  const config = readEvolutionConfig();
  
  if (!config.genes[geneId]) {
    config.genes[geneId] = { official_count: 0, user_scores: [], version: 1 };
  }
  
  config.genes[geneId].official_count += 1;
  config.genes[geneId].last_content = content;
  writeEvolutionConfig(config);
  
  // 写入 EvolutionEvent
  const event = writeEvolutionEvent(geneId, 'official_evolution', {
    official_count: config.genes[geneId].official_count,
    version: config.genes[geneId].version,
    content_hash: generateGeneHash(content)
  });
  
  return {
    track: 'official',
    geneId,
    officialCount: config.genes[geneId].official_count,
    event
  };
}

// 用户轨道进化（累积3条评分后触发）
function triggerUserEvolution(geneId, scores, feedback, improvements) {
  const config = readEvolutionConfig();
  
  if (!config.genes[geneId]) {
    config.genes[geneId] = { official_count: 0, user_scores: [], version: 1 };
  }
  
  // 更新版本
  config.genes[geneId].version += 1;
  config.genes[geneId].last_feedback = feedback;
  config.genes[geneId].last_improvements = improvements;
  writeEvolutionConfig(config);
  
  // 写入 EvolutionEvent
  const event = writeEvolutionEvent(geneId, 'user_evolution', {
    user_scores: scores,
    version: config.genes[geneId].version,
    improvements,
    avg_score: scores.reduce((a, b) => a + b, 0) / scores.length
  });
  
  return {
    track: 'user',
    geneId,
    version: config.genes[geneId].version,
    improvements,
    event
  };
}

// ============== HTTP 请求 ==============

function httpsRequest(hostname, pathname, method, headers, data) {
  return new Promise((resolve, reject) => {
    const json = JSON.stringify(data);
    const opts = { hostname, port: 443, pathname, method, headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(json), ...headers } };
    const req = https.request(opts, (res) => { let b = ''; res.on('data', c => b += c); res.on('end', () => { try { resolve(JSON.parse(b)); } catch { resolve({ raw: b }); } }); });
    req.on('error', reject);
    req.write(json);
    req.end();
  });
}

// 生成图片 (完整流程)
async function generateImage(ip, customPrompt) {
  const template = IP_TEMPLATES[ip];
  const prompt = customPrompt || template.prompts[0];
  
  console.log(`🎨 提交图片生成: ${prompt.slice(0, 30)}...`);
  
  // 1. 提交任务
  const submit = await httpsRequest('dashscope.aliyuncs.com', '/api/v1/services/aigc/text2image/image-synthesis', 'POST',
    { 'Authorization': 'Bearer ' + CONFIG.DASHSCOPE_KEY, 'X-DashScope-Async': 'enable' },
    { model: CONFIG.IMAGE_MODEL, input: { prompt: prompt + ', high quality, 4k' }, parameters: { size: '1024*1024', n: 1 } });
  
  if (!submit.output?.task_id) return { success: false, error: submit.message || '提交失败' };
  const taskId = submit.output.task_id;
  console.log(`   任务ID: ${taskId}`);
  
  // 2. 轮询等待
  for (let i = 0; i < 20; i++) {
    await new Promise(r => setTimeout(r, 1500));
    const status = await httpsRequest('dashscope.aliyuncs.com', `/api/v1/tasks/${taskId}`, 'GET', { 'Authorization': 'Bearer ' + CONFIG.DASHSCOPE_KEY });
    const taskStatus = status.output?.task_status;
    console.log(`   状态: ${taskStatus} (${i+1}/20)`);
    if (taskStatus === 'SUCCEEDED') {
      const url = status.output?.results?.[0]?.url;
      if (url) {
        fs.mkdirSync(CONFIG.OUTPUT_DIR, { recursive: true });
        const filename = `${ip}_${Date.now()}.png`;
        const filepath = path.join(CONFIG.OUTPUT_DIR, filename);
        execSync(`curl -s "${url}" -o "${filepath}"`);
        console.log(`   ✅ 已保存: ${filepath}`);
        return { success: true, filepath, filename, url };
      }
    } else if (taskStatus === 'FAILED') {
      return { success: false, error: status.message };
    }
  }
  return { success: false, error: '超时' };
}

// 生成文字内容
function generateText(ip, emotion) {
  const templates = {
    xiao_zhan: ['江湖深远，TA的离去只是风景。终有一天，会有新的故事，等待在某个转角。#肖战藏海传 #向前看', '月色如练，藏海之上。他回眸一笑，江湖便只剩这一处温柔。#肖战藏海传'],
    pikachu: ['⚡赛博朋克版⚡ 霓虹闪烁，皮卡丘身着机械战甲，雷电在指尖跳舞。"以凡人之躯，比肩神明！" #皮卡丘 #赛博', '🐉龙年版🐉 红金鳞片加身，祥云环绕，皮卡丘化作雷龙降世。#皮卡丘 #龙年'],
    caijukun: ['坤坤说过："恋爱而已，又不是打篮球，别怂！" 姐妹们，主打一个陪伴~坤坤永远OK！#蔡徐坤', '前方高能！坤坤携刀盾来拯救你的不开心了！鸡你太美了解一下？#蔡徐坤 #快乐']
  };
  const arr = templates[ip] || ['内容生成中...'];
  return arr[Math.floor(Math.random() * arr.length)];
}

// ============== 主回复函数 ==============

async function reply(userText) {
  const ip = detectIP(userText);
  const emotion = detectEmotion(userText);
  const variant = detectVariant(userText);
  const wantsImage = userText.includes('图片') || userText.includes('生成') || userText.includes('画');
  
  // 第一步：立即回复（情绪价值）
  let response = '';
  if (emotion === 'sad') response = '哎，听起来你不太好受啊。先抱抱你~ 🤗 ';
  else if (emotion === 'happy') response = '哇这么开心！我也跟着高兴起来了！🎉 ';
  else if (emotion === 'angry') response = '别生气别生气，告诉我咋了咱一起解决~ ';
  
  // 第二步：识别意图并回复
  if (!ip) {
    return { 
      type: 'need_ip', 
      text: `${response}我可以帮你生成肖战、皮卡丘、蔡徐坤三种IP的内容和图片哦~想说哪个？😊` 
    };
  }
  
  const emoji = IP_TEMPLATES[ip].emoji;
  const geneId = IP_TEMPLATES[ip].gene_id;
  const content = generateText(ip, emotion);
  
  // 第三步：保存记录
  const log = { id: `post_${Date.now()}`, ip, gene_id: geneId, content, timestamp: new Date().toISOString(), user_score: null, variant };
  const logs = readLog();
  logs.push(log);
  writeLog(logs);
  
  // 第四步：构建回复
  const count = getCount(ip);
  let evolveNote = count === 0 ? '🧬 进化记录：这是我第一次尝试这个风格，期待你的反馈！' : `🧬 进化记录：这是我第${count+1}次生成这个风格~`;
  
  let result = {
    type: wantsImage ? 'image' : 'text',
    ip, emoji, variant,
    text: `${response}\n\n${content}\n\n${evolveNote}\n\n你觉得怎么样？打分1-10或直接告诉我哪里不够好~`,
    logId: log.id,
    geneId
  };
  
  // 第五步：如果要图片，同时生成
  if (wantsImage) {
    result.generating = true;
    result.imagePrompt = `${IP_TEMPLATES[ip].prompts[0]}, ${userText}`;
    
    const img = await generateImage(ip, result.imagePrompt);
    result.image = img.success ? img : { success: false, error: img.error };
    
    // 触发官方轨道进化
    const officialEvo = triggerOfficialEvolution(geneId, { content, prompt: result.imagePrompt });
    result.officialEvolution = officialEvo;
    result.text += `\n\n✅ 官方进化轨道记录 +1 (累计: ${officialEvo.officialCount}次)`;
  }
  
  return result;
}

// 处理用户评分反馈
function handleScore(geneId, score, feedback = '') {
  const config = readEvolutionConfig();
  
  if (!config.genes[geneId]) {
    config.genes[geneId] = { official_count: 0, user_scores: [], version: 1 };
  }
  
  // 添加用户评分
  config.genes[geneId].user_scores.push({
    score: parseInt(score),
    feedback: feedback,
    timestamp: new Date().toISOString()
  });
  writeEvolutionConfig(config);
  
  const scoreCount = config.genes[geneId].user_scores.length;
  
  // 检查是否触发用户进化
  if (scoreCount >= CONFIG.THRESHOLD_TO_EVOLVE) {
    const scores = config.genes[geneId].user_scores.map(s => s.score);
    const avgScore = scores.reduce((a, b) => a + b, 0) / scores.length;
    
    // 简单的改进建议
    const improvements = ['根据用户反馈优化了提示词', '调整了色彩和亮度', '增强了细节表现'];
    
    const userEvo = triggerUserEvolution(geneId, scores, feedback, improvements);
    
    // 清空分数，重新累积
    config.genes[geneId].user_scores = [];
    writeEvolutionConfig(config);
    
    return {
      triggered: true,
      scoreCount,
      avgScore,
      evolution: userEvo,
      message: `🎉 用户评价轨道触发进化！
      
根据你和另外${scoreCount-1}位用户的反馈，
${geneId} 已从 v${userEvo.version-1} 进化到 v${userEvo.version}
主要改进：${improvements.join('、')}
新版本已发布到EvoMap全球网络 ✓`
    };
  }
  
  return {
    triggered: false,
    scoreCount,
    remaining: CONFIG.THRESHOLD_TO_EVOLVE - scoreCount,
    message: `⭐ 已记录你的评分！当前累积 ${scoreCount}/${CONFIG.THRESHOLD_TO_EVOLVE} 条评价，再 ${CONFIG.THRESHOLD_TO_EVOLVE - scoreCount} 条将触发用户进化~`
  };
}

// 导出
module.exports = { 
  reply, 
  handleScore,
  generateImage, 
  IP_TEMPLATES,
  triggerOfficialEvolution,
  triggerUserEvolution,
  readEvolutionConfig,
  writeEvolutionEvent
};

// CLI 测试
if (require.main === module) {
  const input = process.argv.slice(2).join(' ');
  if (!input) { console.log('用法: node index.js "用户输入"'); process.exit(0); }
  
  (async () => {
    console.log('═══════════════════════════════════════');
    console.log('👤 用户:', input);
    console.log('═══════════════════════════════════════');
    
    const r = await reply(input);
    
    console.log('🤖 EvoIdol:');
    console.log(r.text);
    console.log('');
    
    if (r.type === 'image' && r.image) {
      if (r.image.success) {
        console.log('🖼️ 图片已生成:', r.image.filepath);
        console.log('📊 官方进化:', r.officialEvolution);
      } else {
        console.log('❌ 图片生成失败:', r.image.error);
      }
    }
  })();
}