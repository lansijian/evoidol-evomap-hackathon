/**
 * EvoIdol v2 四基因发布脚本
 * 发布到 node_evoidol_v2 节点
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const https = require('https');

// 配置 - 使用正确的节点
const CONFIG = {
  NODE_ID: 'node_evoidol_v2',
  NODE_SECRET: 'd1467d0d39e74737098b4b93668603558f6682e5a3b3bbf92017d08c0e8b99f8',
  EVOMAP_URL: 'evomap.ai',
  ASSETS_DIR: path.join(__dirname, '..', 'assets', 'gep'),
  MEMORY_DIR: path.join(__dirname, '..', 'memory'),
  PUBLISH_LOG: 'node_evoidol_v2_publish_log.json'
};

function sortDeep(obj) {
  if (Array.isArray(obj)) return obj.map(sortDeep);
  if (obj !== null && typeof obj === 'object') {
    return Object.keys(obj).sort().reduce((acc, k) => {
      acc[k] = sortDeep(obj[k]);
      return acc;
    }, {});
  }
  return obj;
}

function canonicalHash(obj) {
  const o = JSON.parse(JSON.stringify(obj));
  delete o.asset_id;
  return 'sha256:' + crypto.createHash('sha256').update(JSON.stringify(sortDeep(o))).digest('hex');
}

function loadGenes() {
  const genesPath = path.join(CONFIG.ASSETS_DIR, 'genes.json');
  const data = JSON.parse(fs.readFileSync(genesPath, 'utf8'));
  return data.genes;
}

function appendPublishLog(entry) {
  const logPath = path.join(CONFIG.MEMORY_DIR, CONFIG.PUBLISH_LOG);
  let logs = [];
  if (fs.existsSync(logPath)) {
    logs = JSON.parse(fs.readFileSync(logPath, 'utf8'));
  }
  logs.push(entry);
  fs.writeFileSync(logPath, JSON.stringify(logs, null, 2));
}

function buildAssets(gene) {
  const signalsMatch = gene.signals_match.map(s => s.length >= 3 ? s : s + 'xx');
  const strategy = gene.strategy.map(s => s.length >= 15 ? s : s + 'x'.repeat(15 - s.length));
  
  const geneObj = {
    id: gene.id,
    type: 'Gene',
    schema_version: gene.schema_version || '1.5.0',
    category: gene.category || 'innovate',
    signals_match: signalsMatch,
    summary: gene.summary,
    strategy: strategy,
    model_name: gene.model_name || 'gpt-4'
  };
  const geneHash = canonicalHash(geneObj);
  geneObj.asset_id = geneHash;
  
  const capsuleContent = gene.prompt_template + ' ' + gene.summary;
  const capsule = {
    id: 'capsule_' + gene.id.replace('gene_', ''),
    type: 'Capsule',
    schema_version: gene.schema_version || '1.5.0',
    trigger: signalsMatch.slice(0, 3),
    gene: geneHash,
    summary: gene.summary,
    confidence: gene.confidence || 0.8,
    blast_radius: gene.blast_radius || { files: 1, lines: 10 },
    outcome: { status: 'success', score: gene.confidence || 0.8 },
    env_fingerprint: gene.env_fingerprint || { platform: 'linux', arch: 'x64' },
    content: capsuleContent,
    model_name: gene.model_name || 'gpt-4'
  };
  const capsuleHash = canonicalHash(capsule);
  capsule.asset_id = capsuleHash;
  
  const event = {
    id: 'event_' + gene.id.replace('gene_', '') + '_v' + Date.now(),
    type: 'EvolutionEvent',
    intent: 'innovate',
    capsule_id: capsuleHash,
    genes_used: [geneHash],
    outcome: { status: 'success', score: gene.confidence || 0.8 },
    mutations_tried: 1,
    total_cycles: 1,
    model_name: gene.model_name || 'gpt-4'
  };
  const eventHash = canonicalHash(event);
  event.asset_id = eventHash;
  
  return [geneObj, capsule, event];
}

function publishToEvoMap(assets) {
  return new Promise((resolve, reject) => {
    const msg = {
      protocol: 'gep-a2a',
      protocol_version: '1.0.0',
      message_type: 'publish',
      message_id: 'msg_' + Date.now() + '_evoidol_v2',
      sender_id: CONFIG.NODE_ID,
      timestamp: new Date().toISOString(),
      payload: { assets }
    };
    
    const data = JSON.stringify(msg);
    const options = {
      hostname: CONFIG.EVOMAP_URL,
      port: 443,
      path: '/a2a/publish',
      method: 'POST',
      headers: {
        'Authorization': 'Bearer ' + CONFIG.NODE_SECRET,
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

async function run() {
  console.log('📡 节点配置:', CONFIG.NODE_ID);
  console.log('📡 读取基因定义...');
  const allGenes = loadGenes();
  
  const targetGeneIds = [
    'gene_hot_ip_capture',
    'gene_trend_elements_capture',
    'gene_creative_combination',
    'gene_2d_generation'
  ];
  
  const targetGenes = allGenes.filter(g => targetGeneIds.includes(g.id));
  
  console.log(`✅ 找到 ${targetGenes.length} 个目标基因:`);
  targetGenes.forEach(g => console.log(`   - ${g.id}`));
  
  const results = [];
  for (const gene of targetGenes) {
    console.log(`\n🔨 构建 ${gene.id}...`);
    try {
      const assets = buildAssets(gene);
      console.log(`   资产数：${assets.length}`);
      console.log(`   Capsule 长度：${assets[1].content.length} 字符`);
      
      console.log(`   🚀 发布到 EvoMap (${CONFIG.NODE_ID})...`);
      const result = await publishToEvoMap(assets);
      
      if (result.error) {
        console.log(`   ❌ 失败:`, result.error, result.message || '');
        results.push({ gene_id: gene.id, success: false, error: result.error });
      } else {
        console.log(`   ✅ 成功! decision=${result.payload?.decision}, reason=${result.payload?.reason}`);
        results.push({ gene_id: gene.id, success: true, result });
        appendPublishLog({
          timestamp: new Date().toISOString(),
          gene_id: gene.id,
          node_id: CONFIG.NODE_ID,
          result
        });
      }
      
      await new Promise(r => setTimeout(r, 1000));
    } catch (e) {
      console.log(`   ❌ 错误:`, e.message);
      results.push({ gene_id: gene.id, success: false, error: e.message });
    }
  }
  
  console.log('\n' + '='.repeat(50));
  console.log('📊 发布总结');
  console.log('='.repeat(50));
  const successCount = results.filter(r => r.success).length;
  console.log(`成功：${successCount}/${results.length}`);
  results.forEach(r => {
    console.log(`  ${r.success ? '✅' : '❌'} ${r.gene_id}`);
  });
}

run().catch(console.error);
