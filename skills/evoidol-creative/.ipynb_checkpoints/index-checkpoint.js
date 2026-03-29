/**
 * 脑洞创意 Agent
 * 基于热点 IP + 流行元素，生成创意组合方案
 */

const fs = require('fs');
const path = require('path');

// 加载热点数据
function loadHotspots() {
  const hotPath = '/root/openclaw/evolver/memory/hotspot_cache.json';
  if (!fs.existsSync(hotPath)) return null;
  return JSON.parse(fs.readFileSync(hotPath, 'utf8'));
}

// 加载流行元素数据
function loadTrendElements() {
  const trendPath = '/root/openclaw/evolver/memory/trend_elements_cache.json';
  if (!fs.existsSync(trendPath)) return null;
  return JSON.parse(fs.readFileSync(trendPath, 'utf8'));
}

// 创意组合生成
function generateCreativeCombinations(ip, trendCategory) {
  const hotspots = loadHotspots();
  const trends = loadTrendElements();
  
  if (!hotspots || !trends) {
    throw new Error('请先运行热点和流行元素捕捉');
  }

  const ipData = hotspots[ip];
  const trendData = trends[trendCategory || 'avatar'];
  
  if (!ipData || !trendData) {
    throw new Error(`未找到数据：${ip} 或 ${trendCategory}`);
  }

  // 提取热点关键词
  const ipKeywords = ipData.top_keywords || [];
  const ipThemes = trendData.elements.themes || [];
  const ipStyles = trendData.elements.styles || [];
  const ipColors = trendData.elements.colors || [];
  const ipTechniques = trendData.elements.techniques || [];

  // 生成创意组合
  const combinations = [];

  // 组合 1: 热点事件 + 流行风格
  if (ipKeywords[0] && ipStyles[0]) {
    combinations.push({
      type: 'style_fusion',
      title: `${ipKeywords[0]} × ${ipStyles[0]}`,
      description: `将${ip}的最新热点${ipKeywords[0]}与流行风格${ipStyles[0]}结合`,
      prompt_hint: `${ip}，${ipKeywords[0]}主题，${ipStyles[0]}风格，${ipColors[0] || '明亮配色'}，${ipTechniques[0] || '高清'}，创意融合`,
      confidence: 0.85
    });
  }

  // 组合 2: 热点事件 + 流行配色
  if (ipKeywords[0] && ipColors[0]) {
    combinations.push({
      type: 'color_theme',
      title: `${ipKeywords[0]} × ${ipColors[0]}主题`,
      description: `以${ipColors[0]}为主色调，呈现${ip}的${ipKeywords[0]}形象`,
      prompt_hint: `${ip}，${ipKeywords[0]}造型，${ipColors[0]}主色调，${ipStyles[0] || '现代'}风格，视觉冲击`,
      confidence: 0.82
    });
  }

  // 组合 3: 流行主题 + 流行技法
  if (ipThemes[0] && ipTechniques[0]) {
    combinations.push({
      type: 'theme_technique',
      title: `${ipThemes[0]} × ${ipTechniques[0]}`,
      description: `${ipThemes[0]}主题结合${ipTechniques[0]}表现技法`,
      prompt_hint: `${ip}，${ipThemes[0]}元素，${ipTechniques[0]}风格，${ipColors[0] || '丰富配色'}，艺术创作`,
      confidence: 0.80
    });
  }

  // 组合 4: 多重融合
  if (ipKeywords[0] && ipStyles[0] && ipColors[0]) {
    combinations.push({
      type: 'multi_fusion',
      title: `${ip}创意大融合`,
      description: `热点 + 风格 + 配色三重融合，打造独特 IP 形象`,
      prompt_hint: `${ip}，${ipKeywords[0]}热点主题，${ipStyles[0]}风格，${ipColors[0]}配色，${ipTechniques[0] || '精细'}细节，爆款创意`,
      confidence: 0.88
    });
  }

  return {
    ip,
    trend_category: trendCategory,
    timestamp: new Date().toISOString(),
    combinations,
    metadata: {
      ip_keywords: ipKeywords,
      styles: ipStyles,
      colors: ipColors,
      themes: ipThemes,
      techniques: ipTechniques
    }
  };
}

// 为所有 IP 生成创意组合
function generateAllCombinations() {
  const ips = ['xiao_zhan', 'pikachu', 'caijukun'];
  const categories = ['avatar', 'meme', 'wallpaper', 'sticker'];
  
  const allResults = {};
  
  for (const ip of ips) {
    allResults[ip] = {};
    for (const cat of categories) {
      try {
        allResults[ip][cat] = generateCreativeCombinations(ip, cat);
      } catch(e) {
        console.error(`${ip}/${cat} 生成失败:`, e.message);
      }
    }
  }

  // 保存到本地
  const savePath = '/root/openclaw/evolver/memory/creative_combinations_cache.json';
  fs.writeFileSync(savePath, JSON.stringify(allResults, null, 2));
  console.log('创意组合数据已保存:', savePath);
  
  return allResults;
}

module.exports = { generateCreativeCombinations, generateAllCombinations, loadHotspots, loadTrendElements };

if (require.main === module) {
  const ip = process.argv[2] || 'xiao_zhan';
  const cat = process.argv[3] || 'avatar';
  
  if (process.argv[2] === 'all') {
    generateAllCombinations().then(r => {
      console.log('\n=== 创意组合总览 ===');
      for (const [ip, cats] of Object.entries(r)) {
        console.log(`\n${ip}:`);
        for (const [cat, data] of Object.entries(cats)) {
          if (data?.combinations?.length) {
            console.log(`  ${cat}: ${data.combinations.length} 个创意`);
          }
        }
      }
    }).catch(console.error);
  } else {
    const result = generateCreativeCombinations(ip, cat);
    console.log('\n=== 创意组合 ===');
    console.log(`IP: ${ip}, 类别：${cat}`);
    result.combinations.forEach((c, i) => {
      console.log(`\n${i+1}. ${c.title} (${c.type})`);
      console.log(`   描述：${c.description}`);
      console.log(`   提示词：${c.prompt_hint}`);
      console.log(`   置信度：${c.confidence}`);
    });
  }
}
