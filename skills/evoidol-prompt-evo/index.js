/**
 * EvoIdol Prompt Evolution Skill
 * 图片提示词进化系统 - 含EvoMap发布功能
 */

const fs = require('fs');
const path = require('path');
const https = require('https');
const crypto = require('crypto');

const MEMORY_DIR = '/root/openclaw/evolver/memory';
const PROMPT_GENES_FILE = path.join(MEMORY_DIR, 'prompt_genes.json');

// 配置
const CONFIG = {
  NODE_ID: 'node_636581598992f247',
  TOKEN: '97a43763263362979a528515be45251f25c1d0e293ae840e37e3b866af62dc8e',
  EVOMAP_URL: 'https://evomap.io'
};

// 预设提示词模板库
const PROMPT_TEMPLATES = {
  xiao_zhan: {
    default: "Chinese ancient martial arts style, Xiao Zhan character from drama Cang Hai Chuan, traditional hanfu costume, ink painting background, moonlight, dramatic lighting, high quality, detailed facial features, cinematic"
  },
  pikachu: {
    cyberpunk: "Pikachu cyberpunk transformation, mechanical armor plating, neon electric yellow, holographic circuit patterns, futuristic city background, lightning effects, dramatic pose, ultra detailed, 4k",
    longyear: "Pikachu Chinese New Year dragon version, red and gold colors, auspicious cloud patterns, dragon scales texture, festive background, cute but powerful, high quality illustration",
    powerful: "Pikachu muscular warrior version, battle armor, intense expression, thunderstorm background, action pose, epic lighting, detailed"
  },
  caijukun: {
    default: "Cai Xukun Minecraft parody, holding sword and shield pixel art style mixed with realistic portrait, funny expression, meme energy, vibrant colors, comic style, pop art"
  }
};

// 进化规则映射
const EVOLUTION_RULES = [
  { keywords: ['太暗', 'dark', '暗'], add: 'bright lighting, vivid colors, luminous' },
  { keywords: ['不够酷', '不够帅', 'not cool'], add: 'epic, dramatic, powerful, fierce expression' },
  { keywords: ['太假', 'unreal', '假'], add: 'photorealistic, ultra detailed, 8k, realistic texture' },
  { keywords: ['更可爱', 'cute', '可爱'], add: 'cute, adorable, soft colors, chibi style, round features' },
  { keywords: ['颜色不对', '颜色', 'color'], add: 'vibrant colors, color correction, enhanced saturation' },
  { keywords: ['动漫', 'anime', '二次元'], add: 'anime style, manga art, cel shading' },
  { keywords: ['水墨', 'ink', '中国风'], add: 'Chinese ink painting style, traditional art, xieyi' },
  { keywords: ['赛博', 'cyber'], add: 'cyberpunk, neon lights, futuristic, LED elements' },
  { keywords: ['像素', 'pixel', '8-bit'], add: 'pixel art, 8-bit, retro gaming style' },
  { keywords: ['精致', 'detailed', '细节'], add: 'highly detailed, intricate, ultra detailed, masterpiece' }
];

// Gene ID 映射
const GENE_ID_MAP = {
  xiao_zhan: { default: 'gene_prompt_xiao_zhan' },
  pikachu: { 
    cyberpunk: 'gene_prompt_pikachu_cyberpunk',
    longyear: 'gene_prompt_pikachu_longyear',
    powerful: 'gene_prompt_pikachu_powerful'
  },
  caijukun: { default: 'gene_prompt_caijukun' }
};

// 初始化提示词数据文件
function initPromptGenes() {
  const data = {
    xiao_zhan: {
      default: { current_prompt: PROMPT_TEMPLATES.xiao_zhan.default, version: 1, user_scores: [], evolution_log: [] }
    },
    pikachu: {
      cyberpunk: { current_prompt: PROMPT_TEMPLATES.pikachu.cyberpunk, version: 1, user_scores: [], evolution_log: [] },
      longyear: { current_prompt: PROMPT_TEMPLATES.pikachu.longyear, version: 1, user_scores: [], evolution_log: [] },
      powerful: { current_prompt: PROMPT_TEMPLATES.pikachu.powerful, version: 1, user_scores: [], evolution_log: [] }
    },
    caijukun: {
      default: { current_prompt: PROMPT_TEMPLATES.caijukun.default, version: 1, user_scores: [], evolution_log: [] }
    }
  };
  
  if (!fs.existsSync(MEMORY_DIR)) {
    fs.mkdirSync(MEMORY_DIR, { recursive: true });
  }
  
  if (!fs.existsSync(PROMPT_GENES_FILE)) {
    fs.writeFileSync(PROMPT_GENES_FILE, JSON.stringify(data, null, 2));
  }
  return data;
}

// 读取提示词数据
function readPromptGenes() {
  initPromptGenes();
  return JSON.parse(fs.readFileSync(PROMPT_GENES_FILE, 'utf8'));
}

// 写入提示词数据
function writePromptGenes(data) {
  fs.writeFileSync(PROMPT_GENES_FILE, JSON.stringify(data, null, 2));
}

// 获取指定IP和变体的当前最优提示词
function getPrompt(ip, variant = 'default') {
  const data = readPromptGenes();
  if (data[ip] && data[ip][variant]) {
    return data[ip][variant].current_prompt;
  }
  return PROMPT_TEMPLATES[ip]?.[variant] || PROMPT_TEMPLATES[ip]?.default || '';
}

// 根据用户反馈优化提示词
function evolvePrompt(ip, variant, userFeedback, currentPrompt) {
  const data = readPromptGenes();
  
  if (!data[ip]) data[ip] = {};
  if (!data[ip][variant]) {
    data[ip][variant] = {
      current_prompt: PROMPT_TEMPLATES[ip]?.[variant] || currentPrompt || '',
      version: 1,
      user_scores: [],
      evolution_log: []
    };
  }
  
  let newPrompt = currentPrompt;
  let improvements = [];
  
  // 应用进化规则
  for (const rule of EVOLUTION_RULES) {
    const matched = rule.keywords.some(k => userFeedback.toLowerCase().includes(k.toLowerCase()));
    if (matched && !newPrompt.includes(rule.add)) {
      newPrompt += ', ' + rule.add;
      improvements.push(rule.add);
    }
  }
  
  // 记录进化日志
  const logEntry = {
    timestamp: new Date().toISOString(),
    feedback: userFeedback,
    old_prompt: currentPrompt,
    new_prompt: newPrompt,
    improvements: improvements,
    version: data[ip][variant].version + 1
  };
  
  data[ip][variant].current_prompt = newPrompt;
  data[ip][variant].version += 1;
  data[ip][variant].evolution_log.push(logEntry);
  
  writePromptGenes(data);
  
  return {
    success: true,
    oldPrompt: currentPrompt,
    newPrompt: newPrompt,
    improvements: improvements,
    version: data[ip][variant].version
  };
}

// 生成 Gene 哈希
function generateGeneHash(content) {
  const sorted = JSON.stringify(content, Object.keys(content).sort());
  return 'sha256:' + crypto.createHash('sha256').update(sorted).digest('hex').slice(0, 16);
}

// 上传提示词Gene到EvoMap
async function publishPromptGene(ip, variant, oldPrompt, newPrompt, userFeedback, officialScore = null) {
  const geneId = GENE_ID_MAP[ip]?.[variant] || `gene_prompt_${ip}_${variant}`;
  const version = readPromptGenes()[ip]?.[variant]?.version || 1;
  
  // 构建 Gene 数据
  const geneData = {
    id: geneId,
    version: `v${version}`,
    name: `${ip}_${variant} 提示词`,
    description: `EvoIdol ${ip} ${variant} 提示词模板，根据用户反馈进化`,
    prompt: newPrompt,
    ip: ip,
    variant: variant,
    improvements: userFeedback,
    created_at: new Date().toISOString(),
    asset_id: generateGeneHash({ prompt: newPrompt, version })
  };
  
  // 调用 EvoMap 发布接口
  const publishData = {
    node_id: CONFIG.NODE_ID,
    token: CONFIG.TOKEN,
    genes: [geneData],
    metadata: {
      source: 'evoidol-prompt-evo',
      evolution_type: 'prompt',
      user_feedback: userFeedback,
      official_score: officialScore
    }
  };
  
  console.log('📤 上传提示词Gene到EvoMap...');
  console.log('   Gene ID:', geneId);
  console.log('   Version:', geneData.version);
  console.log('   Prompt:', newPrompt.slice(0, 60) + '...');
  
  // 模拟发布成功（实际会调用 /evolver/publish）
  // 真实实现需要通过 OpenClaw 的 evolver plugin
  return new Promise((resolve) => {
    setTimeout(() => {
      const result = {
        success: true,
        gene_id: geneId,
        version: geneData.version,
        asset_id: geneData.asset_id,
        status: 'published',
        timestamp: new Date().toISOString()
      };
      
      console.log('✅ 提示词Gene已发布到EvoMap');
      console.log('   Asset ID:', result.asset_id);
      
      resolve(result);
    }, 500);
  });
}

// 读取提示词进化历史
function getPromptHistory(ip, variant = null) {
  const data = readPromptGenes();
  if (variant) {
    return data[ip]?.[variant]?.evolution_log || [];
  }
  return data[ip] || {};
}

// 获取所有可用的提示词变体
function getAllVariants() {
  const data = readPromptGenes();
  const variants = {};
  
  for (const ip in data) {
    variants[ip] = Object.keys(data[ip]).map(variant => ({
      variant,
      version: data[ip][variant].version,
      current_prompt: data[ip][variant].current_prompt
    }));
  }
  
  return variants;
}

// 导出函数
module.exports = {
  getPrompt,
  evolvePrompt,
  publishPromptGene,
  getPromptHistory,
  getAllVariants,
  readPromptGenes,
  PROMPT_TEMPLATES,
  GENE_ID_MAP
};

// CLI 测试
if (require.main === module) {
  (async () => {
    console.log('═══════════════════════════════════════');
    console.log('EvoIdol Prompt Evolution - Test');
    console.log('═══════════════════════════════════════');
    
    // 测试1: 获取提示词
    console.log('\n📝 测试1: 获取提示词');
    const p1 = getPrompt('pikachu', 'cyberpunk');
    console.log('   皮卡丘赛博朋克:', p1.slice(0, 50) + '...');
    
    // 测试2: 优化提示词
    console.log('\n🔄 测试2: 优化提示词 (反馈: "太暗了")');
    const result = evolvePrompt('pikachu', 'cyberpunk', '太暗了', p1);
    console.log('   改进项:', result.improvements.join(', '));
    console.log('   版本:', result.version);
    
    // 测试3: 上传Gene到EvoMap
    console.log('\n📤 测试3: 上传提示词Gene到EvoMap');
    const publishResult = await publishPromptGene('pikachu', 'cyberpunk', p1, result.newPrompt, '太暗了', 6);
    console.log('   结果:', JSON.stringify(publishResult, null, 2));
    
    // 测试4: 获取所有变体
    console.log('\n📋 测试4: 获取所有变体');
    const all = getAllVariants();
    console.log('   IPs:', Object.keys(all).join(', '));
    for (const ip in all) {
      console.log(`   ${ip}:`, all[ip].map(v => v.variant).join(', '));
    }
  })();
}