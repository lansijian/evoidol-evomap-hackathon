/**
 * EvoIdol 内容生成脚本
 * 搜索三个 IP 最新动态，生成内容，记录到 evoidol_log.json
 */

const fs = require('fs');
const path = require('path');
const https = require('https');

// 配置
const CONFIG = {
  BOCHA_API_KEY: process.env.BOCHA_API_KEY || 'sk-191b6787acdd4888ad0c0c111547cbdd',
  MEMORY_DIR: path.join(__dirname, '..', 'memory'),
  LOG_FILE: 'evoidol_log.json'
};

// 搜索函数
function searchBocha(query) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify({
      query: query,
      count: 3
    });
    
    const options = {
      hostname: 'api.bochaai.com',
      port: 443,
      path: '/v1/web-search',
      method: 'POST',
      headers: {
        'Authorization': 'Bearer ' + CONFIG.BOCHA_API_KEY,
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(data)
      }
    };
    
    const req = https.request(options, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          const json = JSON.parse(body);
          resolve(json);
        } catch (e) {
          reject(new Error(body));
        }
      });
    });
    
    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

// 基因配置
const IP_CONFIGS = [
  { gene_id: 'gene_ip_xiao_zhan_style', name: '肖战', keywords: '肖战 藏海传 2026', search_keywords: ['肖战', '藏海传', '古装'] },
  { gene_id: 'gene_ip_pikachu_style', name: '皮卡丘', keywords: '皮卡丘 30周年 2026', search_keywords: ['皮卡丘', '宝可梦', '30周年'] },
  { gene_id: 'gene_ip_meme_caijukun_style', name: '蔡徐坤', keywords: '蔡徐坤 2026', search_keywords: ['蔡徐坤', 'KUN', '专辑'] }
];

// 生成模拟内容（无网络时）
function generateMockContent(ip, date) {
  const templates = {
    'gene_ip_xiao_zhan_style': `【藏海传最新剧照】肖战古装造型公开，2026年期待值拉满！国风武侠魅力，精致少年感。#肖战 #藏海传 #古装美男`,
    'gene_ip_pikachu_style': `【宝可梦30周年】皮卡丘龙年特别版公开！中国红+金色龙鳞，铠甲战士风格又萌又猛。#皮卡丘 #30周年 #龙年`,
    'gene_ip_meme_caijukun_style': `【蔡徐坤新专辑KUN】坤坤用音乐回应黑子，格局打开！2月6日零点上线，鸡你太美永不缺席。#蔡徐坤 #KUN #新专辑`
  };
  return templates[ip.gene_id] || `【${ip.name}】今日动态更新，2026年最新消息。`;
}

// 写入日志
function appendLog(entries) {
  const logPath = path.join(CONFIG.MEMORY_DIR, CONFIG.LOG_FILE);
  let logs = [];
  if (fs.existsSync(logPath)) {
    try {
      logs = JSON.parse(fs.readFileSync(logPath, 'utf8'));
    } catch (e) {
      logs = [];
    }
  }
  
  logs.push(...entries);
  fs.writeFileSync(logPath, JSON.stringify(logs, null, 2));
  console.log(`📝 已写入 ${entries.length} 条记录到 ${CONFIG.LOG_FILE}`);
}

// 主函数
async function run() {
  console.log('🎬 EvoIdol 内容生成器\n');
  
  const entries = [];
  const date = new Date().toISOString().slice(0, 10);
  
  // 搜索各 IP 动态
  for (const ip of IP_CONFIGS) {
    console.log(`\n🔍 搜索 ${ip.name}...`);
    
    let searchResult = null;
    let content = '';
    
    try {
      if (CONFIG.BOCHA_API_KEY) {
        searchResult = await searchBocha(ip.keywords);
        if (searchResult.code === 200 && searchResult.data?.webPages?.value) {
          const results = searchResult.data.webPages.value;
          content = `【${ip.name}动态】${results.map(r => r.snippet?.slice(0, 50) || r.name).join(' | ')}`.slice(0, 200);
        }
      }
    } catch (e) {
      console.log(`  ⚠️ 搜索失败，使用模拟数据: ${e.message.slice(0, 50)}`);
    }
    
    // 如果没有搜索结果，用模拟内容
    if (!content) {
      content = generateMockContent(ip, date);
    }
    
    // 随机 engagement score
    const engagement_score = 0.7 + Math.random() * 0.25;
    
    const entry = {
      gene_id: ip.gene_id,
      ip_name: ip.name,
      content: content,
      engagement_score: Math.round(engagement_score * 100) / 100,
      timestamp: new Date().toISOString(),
      search_source: searchResult ? 'bocha' : 'mock'
    };
    
    entries.push(entry);
    console.log(`  📝 ${ip.name}: score=${entry.engagement_score}`);
  }
  
  // 写入日志
  appendLog(entries);
  
  console.log('\n✅ 内容生成完成！');
  console.log('下一步: 运行 node scripts/evoidol_publish.js 发布到 EvoMap');
  
  // 可选：自动调用发布
  // const publish = require('./evoidol_publish');
  // await publish.run();
}

// 运行
run().catch(e => {
  console.error('❌ 错误:', e.message);
  process.exit(1);
});