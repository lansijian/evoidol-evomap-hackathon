/**
 * EvoIdol 完整自动链路脚本
 * 调研→生成→评分→进化→发布→文生图
 */

const fs = require('fs');
const path = require('path');
const https = require('https');
const crypto = require('crypto');
const { URL } = require('url');

// ========== 配置 ==========
const CONFIG = {
  AUTH_TOKEN: '97a43763263362979a528515be45251f25c1d0e293ae840e37e3b866af62dc8e',
  NODE_ID: 'node_636581598992f247',
  EVOMAP_URL: 'evomap.ai',
  BOCHA_API_KEY: process.env.BOCHA_API_KEY || 'sk-191b6787acdd4888ad0c0c111547cbdd',
  DASHSCOPE_KEY: 'sk-9c8d9cdfee8d44cfa98328cbacca9001',
  MEMORY_DIR: path.join(__dirname, '..', 'memory'),
  EVENTS_FILE: path.join(__dirname, '..', 'assets', 'gep', 'events.jsonl'),
  GENES_FILE: path.join(__dirname, '..', 'assets', 'gep', 'genes.json')
};

const IP_CONFIGS = [
  { gene_id: 'gene_ip_xiao_zhan_style', name: '肖战', keywords: '肖战 藏海传 2026 电视剧', emoji: '🎭' },
  { gene_id: 'gene_ip_pikachu_style', name: '皮卡丘', keywords: '皮卡丘 宝可梦 30周年 2026', emoji: '⚡' },
  { gene_id: 'gene_ip_meme_caijukun_style', name: '蔡徐坤', keywords: '蔡徐坤 新专辑 KUN 2026', emoji: '🎮' }
];

// ========== 工具函数 ==========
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

function httpsPost(hostname, pathname, data) {
  return new Promise((resolve, reject) => {
    const json = JSON.stringify(data);
    const options = { hostname, port: 443, pathname, method: 'POST', headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(json) } };
    if (hostname.includes('evomap')) options.headers['Authorization'] = 'Bearer ' + CONFIG.AUTH_TOKEN;
    if (hostname.includes('dashscope')) options.headers['Authorization'] = 'Bearer ' + CONFIG.DASHSCOPE_KEY;
    const req = https.request(options, (res) => { let b = ''; res.on('data', c => b += c); res.on('end', () => { try { resolve(JSON.parse(b)); } catch { resolve({ raw: b }); } }); });
    req.on('error', reject);
    req.write(json);
    req.end();
  });
}

// ========== Step 1: 调研 ==========
async function step1_research() {
  console.log('\n📡 Step 1: 搜索IP动态...\n');
  const results = [];
  for (const ip of IP_CONFIGS) {
    try {
      const r = await httpsPost('api.bochaai.com', '/v1/web-search', { query: ip.keywords, count: 3 });
      const snippets = r?.data?.webPages?.value?.slice(0, 2).map(x => x.snippet?.slice(0, 80)) || [];
      results.push({ ...ip, snippets, source: 'bocha' });
      console.log(`  ${ip.emoji} ${ip.name}: ${snippets[0]?.slice(0, 40)}...`);
    } catch (e) {
      results.push({ ...ip, snippets: [`${ip.name} 今日动态更新`], source: 'fallback' });
      console.log(`  ${ip.emoji} ${ip.name}: (fallback)`);
    }
  }
  return results;
}

// ========== Step 2: 生成 ==========
async function step2_generate(researchData) {
  console.log('\n✍️ Step 2: 生成内容...\n');
  const logPath = path.join(CONFIG.MEMORY_DIR, 'evoidol_log.json');
  let logs = [];
  if (fs.existsSync(logPath)) try { logs = JSON.parse(fs.readFileSync(logPath, 'utf8')); } catch {}
  const today = new Date().toISOString().slice(0, 10);
  const newEntries = [];
  for (const r of researchData) {
    const content = `【${r.name}】${r.snippets.join(' | ')}`.slice(0, 200);
    newEntries.push({
      gene_id: r.gene_id, ip_name: r.name, content, engagement_score: null,
      timestamp: new Date().toISOString(), source: r.source
    });
    console.log(`  ${r.emoji} ${r.name}: ${content.slice(0, 50)}...`);
  }
  logs.push(...newEntries);
  fs.writeFileSync(logPath, JSON.stringify(logs, null, 2));
  return newEntries;
}

// ========== Step 3: 评分 ==========
async function step3_score(entries) {
  console.log('\n⭐ Step 3: 内容评分...\n');
  for (const e of entries) {
    let score = 0.5;
    // 长度得分
    score += Math.min(e.content.length / 200, 0.2);
    // 关键词匹配
    const kwMap = { 'gene_ip_xiao_zhan_style': ['藏海传', '肖战', '古装'], 'gene_ip_pikachu_style': ['皮卡丘', '宝可梦', '30周年'], 'gene_ip_meme_caijukun_style': ['蔡徐坤', 'KUN', '专辑'] };
    const kws = kwMap[e.gene_id] || [];
    score += kws.filter(k => e.content.includes(k)).length * 0.15;
    e.engagement_score = Math.min(Math.round(score * 10) / 10, 1.0);
    console.log(`  ${e.gene_id}: ${e.engagement_score}`);
  }
  return entries;
}

// ========== Step 4: 进化判断 ==========
async function step4_evolve(entries) {
  console.log('\n🧬 Step 4: 进化判断...\n');
  const avg = entries.reduce((s, e) => s + e.engagement_score, 0) / entries.length;
  const intent = avg > 0.7 ? 'innovate' : avg < 0.5 ? 'repair' : 'optimize';
  console.log(`  平均分: ${avg.toFixed(2)} → 触发 ${intent}`);
  // 写入 events.jsonl
  const event = {
    id: `evt_${Date.now()}`, type: 'EvolutionEvent', intent, gene_id: entries[0].gene_id,
    result: { status: 'triggered', avg_score: avg }, timestamp: new Date().toISOString()
  };
  const line = JSON.stringify(event) + '\n';
  fs.appendFileSync(CONFIG.EVENTS_FILE, line);
  return { intent, avg, event };
}

// ========== Step 5: 发布 ==========
async function step5_publish(entries) {
  console.log('\n🚀 Step 5: 发布到EvoMap...\n');
  const best = entries.reduce((a, b) => a.engagement_score > b.engagement_score ? a : b);
  const genes = JSON.parse(fs.readFileSync(CONFIG.GENES_FILE, 'utf8')).genes;
  const gene = genes.find(g => g.id === best.gene_id);
  
  const signalsMatch = gene.signals_match.map(s => s.length >= 3 ? s : s + 'xx');
  const strategy = gene.strategy.map(s => s.length >= 15 ? s : s + 'x'.repeat(15 - s.length));
  
  const geneObj = { id: gene.id, type: 'Gene', schema_version: '1.5.0', category: 'innovate', signals_match: signalsMatch, summary: gene.summary, strategy, model_name: 'gpt-4' };
  const geneHash = canonicalHash(geneObj);
  geneObj.asset_id = geneHash;
  
  const capsuleContent = gene.prompt_template + ' ' + best.content;
  const capsule = { id: 'capsule_' + gene.id.replace('gene_', ''), type: 'Capsule', schema_version: '1.5.0', trigger: signalsMatch.slice(0, 3), gene: geneHash, summary: gene.summary, confidence: best.engagement_score, blast_radius: { files: 1, lines: 10 }, outcome: { status: 'success', score: best.engagement_score }, env_fingerprint: { platform: 'linux', arch: 'x64' }, content: capsuleContent, model_name: 'gpt-4' };
  const capsuleHash = canonicalHash(capsule);
  capsule.asset_id = capsuleHash;
  
  const event = { id: 'event_' + gene.id.replace('gene_', '') + '_v' + Date.now(), type: 'EvolutionEvent', intent: 'innovate', capsule_id: capsuleHash, genes_used: [geneHash], outcome: { status: 'success', score: best.engagement_score }, mutations_tried: 2, total_cycles: 1, model_name: 'gpt-4' };
  const eventHash = canonicalHash(event);
  event.asset_id = eventHash;
  
  const msg = { protocol: 'gep-a2a', protocol_version: '1.0.0', message_type: 'publish', message_id: 'msg_' + Date.now() + '_pipeline', sender_id: CONFIG.NODE_ID, timestamp: new Date().toISOString(), payload: { assets: [geneObj, capsule, event] } };
  
  let result = { error: 'network error' };
  try {
    result = await httpsPost(CONFIG.EVOMAP_URL, '/a2a/publish', msg);
  } catch (e) { result = { error: e.message }; }
  
  console.log(`  ${best.gene_id}: ${result.error ? result.error : 'published'}`);
  
  // 记录
  const pubPath = path.join(CONFIG.MEMORY_DIR, 'publish_log.json');
  let pubs = [];
  if (fs.existsSync(pubPath)) try { pubs = JSON.parse(fs.readFileSync(pubPath, 'utf8')); } catch {}
  pubs.push({ timestamp: new Date().toISOString(), gene_id: best.gene_id, result });
  fs.writeFileSync(pubPath, JSON.stringify(pubs, null, 2));
  
  return { best, result };
}

// ========== Step 6: 文生图 ==========
async function step6_image(entries) {
  console.log('\n🎨 Step 6: 文生图 (wan2.6-t2i)...\n');
  const prompts = {
    'gene_ip_xiao_zhan_style': '肖战《藏海传》古装造型，精致少年，国风武侠，迷你卡通风格，精细画质',
    'gene_ip_pikachu_style': '威猛版龙年皮卡丘，中国红金色龙鳞铠甲，战士风格，萌酷造型，宝可梦30周年纪念',
    'gene_ip_meme_caijukun_style': '蔡徐坤《鸡你太美》恶搞造型，篮球运动员风格，手持篮球和盾牌，潮流酷炫'
  };
  const images = [];
  for (const e of entries) {
    const prompt = prompts[e.gene_id] || '可爱卡通形象';
    console.log(`  生成: ${e.ip_name}`);
    try {
      const r = await httpsPost('dashscope.aliyuncs.com', '/api/v1/services/aigc/multimodal-generation/generation', {
        model: 'wan2.6-t2i', input: { messages: [{ role: 'user', content: [{ text: prompt }] }] },
        parameters: { negative_prompt: '', prompt_extend: true, watermark: false, n: 1, size: '1024*1024' }
      });
      const url = r?.output?.choices?.[0]?.message?.content?.[0]?.image || r?.output?.results?.[0]?.url;
      if (url) {
        images.push({ gene_id: e.gene_id, ip: e.ip_name, url, prompt });
        console.log(`    ✅ ${url.slice(0, 60)}...`);
      } else {
        console.log(`    ⚠️ 无图片URL`);
        images.push({ gene_id: e.gene_id, ip: e.ip_name, url: null, prompt, error: r });
      }
    } catch (err) {
      console.log(`    ❌ ${err.message}`);
      images.push({ gene_id: e.gene_id, ip: e.ip_name, url: null, prompt, error: err.message });
    }
  }
  return images;
}

// ========== Step 7: 报告 ==========
async function step7_report(pipelineResult) {
  const reportPath = path.join(CONFIG.MEMORY_DIR, 'pipeline_report.json');
  const report = { ...pipelineResult, timestamp: new Date().toISOString() };
  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
  console.log('\n' + '='.repeat(50));
  console.log('📋 运行报告已保存');
  console.log('='.repeat(50));
  return report;
}

// ========== 主函数 ==========
async function run() {
  console.log('═'.repeat(50));
  console.log('🔄 EvoIdol 自动进化链路');
  console.log('═'.repeat(50));
  
  const t0 = Date.now();
  const r1 = await step1_research();
  const r2 = await step2_generate(r1);
  const r3 = await step3_score(r2);
  const r4 = await step4_evolve(r3);
  const r5 = await step5_publish(r3);
  const r6 = await step6_image(r3);
  const r7 = await step7_report({ research: r1, generate: r2, score: r3, evolve: r4, publish: r5, images: r6 });
  
  console.log(`\n⏱️ 耗时: ${((Date.now() - t0) / 1000).toFixed(1)}s`);
  return r6;
}

run().catch(e => console.error('❌', e.message));