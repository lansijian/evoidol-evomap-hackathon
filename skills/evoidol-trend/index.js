/**
 * 流行元素捕捉 Agent
 * 捕捉当前流行的视觉元素、风格、配色、设计趋势
 */

const https = require('https');
const fs = require('fs');

const BOCHA_KEY = process.env.BOCHA_API_KEY || 'sk-191b6787acdd4888ad0c0c111547cbdd';

// 搜索流行元素
async function searchTrendElements(category) {
  const queries = {
    avatar: ['2026 头像流行趋势', '头像设计风格 最新', '卡通头像 流行元素'],
    meme: ['2026 表情包流行', '梗图设计趋势', '搞笑图片风格'],
    wallpaper: ['2026 壁纸流行趋势', '手机壁纸设计风格', '动漫壁纸 热门'],
    sticker: ['2026 贴纸设计', '可爱贴纸 流行', 'IP 周边设计趋势']
  };

  const results = [];
  for (const query of queries[category] || queries.avatar) {
    try {
      const body = JSON.stringify({ query, count: 5, freshness: 'oneWeek' });
      const res = await new Promise((resolve, reject) => {
        const options = {
          hostname: 'api.bochaai.com',
          path: '/v1/web-search',
          method: 'POST',
          headers: {
            'Authorization': 'Bearer ' + BOCHA_KEY,
            'Content-Type': 'application/json',
            'Content-Length': Buffer.byteLength(body)
          }
        };
        const req = https.request(options, resolve);
        req.on('error', reject);
        req.write(body);
        req.end();
      });
      
      const items = res?.data?.webPages?.value || [];
      results.push(...items.map(item => ({
        title: item.name,
        snippet: item.snippet,
        url: item.url,
        date: item.datePublished
      })));
      
      await new Promise(r => setTimeout(r, 500));
    } catch(e) {
      console.error('搜索失败:', query, e.message);
    }
  }
  return results;
}

// 提取流行元素关键词
function extractTrendElements(results) {
  const text = results.map(r => r.title + ' ' + r.snippet).join(' ');
  
  // 提取风格关键词
  const styleKeywords = text.match(/[\u4e00-\u9fa5]{2,6}/g) || [];
  const freq = {};
  styleKeywords.forEach(w => { freq[w] = (freq[w] || 0) + 1; });
  
  // 提取英文风格词
  const enKeywords = text.match(/[a-zA-Z]{3,15}/g) || [];
  enKeywords.forEach(w => { 
    const lower = w.toLowerCase();
    freq[lower] = (freq[lower] || 0) + 1; 
  });
  
  const topKeywords = Object.entries(freq)
    .sort((a,b) => b[1]-a[1])
    .slice(0, 10)
    .map(e => e[0]);

  // 识别流行元素类别
  const elements = {
    styles: [],
    colors: [],
    themes: [],
    techniques: []
  };

  topKeywords.forEach(k => {
    if (['赛博', 'cyber', '蒸汽', '蒸汽波', '复古', 'vintage', '极简', 'minimal', '可爱', 'cute'].some(s => k.includes(s))) {
      elements.styles.push(k);
    } else if (['红', '蓝', '绿', '紫', '金', '银', 'red', 'blue', 'pink', 'purple', 'gold'].some(s => k.includes(s))) {
      elements.colors.push(k);
    } else if (['国风', '中国', 'chinese', '武侠', '龙', 'dragon', '节日', 'festival'].some(s => k.includes(s))) {
      elements.themes.push(k);
    } else if (['3D', '立体', '扁平', 'flat', '手绘', '手绘', 'vector', '渐变', 'gradient'].some(s => k.includes(s))) {
      elements.techniques.push(k);
    }
  });

  return { topKeywords, elements };
}

// 获取所有类别的流行元素
async function getAllTrendElements() {
  const categories = ['avatar', 'meme', 'wallpaper', 'sticker'];
  const results = {};

  for (const cat of categories) {
    console.log(`搜索${cat}流行元素...`);
    const items = await searchTrendElements(cat);
    const extracted = extractTrendElements(items);
    
    results[cat] = {
      category: cat,
      timestamp: new Date().toISOString(),
      items: items.slice(0, 5),
      top_keywords: extracted.topKeywords,
      elements: extracted.elements
    };
  }

  // 保存到本地
  const savePath = '/root/openclaw/evolver/memory/trend_elements_cache.json';
  fs.writeFileSync(savePath, JSON.stringify(results, null, 2));
  console.log('流行元素数据已保存:', savePath);
  
  return results;
}

module.exports = { getAllTrendElements, searchTrendElements, extractTrendElements };

if (require.main === module) {
  getAllTrendElements().then(r => {
    for (const [cat, data] of Object.entries(r)) {
      console.log('\n=== ' + cat + ' ===');
      console.log('流行元素:', data.elements.styles.join(', '));
      console.log('热门配色:', data.elements.colors.join(', '));
      console.log('核心关键词:', data.top_keywords.slice(0, 5).join(', '));
    }
  }).catch(console.error);
}
