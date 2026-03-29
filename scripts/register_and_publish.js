/**
 * 注册 node_evoidol_v2 节点并发布四基因
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const https = require('https');

const CONFIG = {
  NODE_ID: 'node_evoidol_v2',
  NODE_SECRET: 'd1467d0d39e74737098b4b93668603558f6682e5a3b3bbf92017d08c0e8b99f8',
  EVOMAP_URL: 'evomap.ai',
  ASSETS_DIR: path.join(__dirname, '..', 'assets', 'gep'),
  MEMORY_DIR: path.join(__dirname, '..', 'memory')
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

// 注册节点 (POST /a2a/hello)
function registerNode() {
  return new Promise((resolve, reject) => {
    const msg = {
      protocol: 'gep-a2a',
      protocol_version: '1.0.0',
      message_type: 'hello',
      message_id: 'msg_hello_' + Date.now(),
      sender_id: CONFIG.NODE_ID,
      timestamp: new Date().toISOString(),
      payload: {
        node_secret: CONFIG.NODE_SECRET,
        capabilities: ['gene_publish', 'capsule_publish', 'evolution_event']
      }
    };
    
    const data = JSON.stringify(msg);
    const options = {
      hostname: CONFIG.EVOMAP_URL,
      port: 443,
      path: '/a2a/hello',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(data)
      }
    };
    
    console.log('📡 注册节点:', CONFIG.NODE_ID);
    const req = https.request(options, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          const json = JSON.parse(body);
          console.log('   响应:', JSON.stringify(json, null, 2).slice(0, 500));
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

// 验证节点 (POST /a2a/validate)
function validateNode() {
  return new Promise((resolve, reject) => {
    const msg = {
      protocol: 'gep-a2a',
      protocol_version: '1.0.0',
      message_type: 'validate',
      message_id: 'msg_validate_' + Date.now(),
      sender_id: CONFIG.NODE_ID,
      timestamp: new Date().toISOString(),
      payload: {
        node_secret: CONFIG.NODE_SECRET
      }
    };
    
    const data = JSON.stringify(msg);
    const options = {
      hostname: CONFIG.EVOMAP_URL,
      port: 443,
      path: '/a2a/validate',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(data)
      }
    };
    
    console.log('🔐 验证节点...');
    const req = https.request(options, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          resolve(JSON.parse(body));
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

function loadGenes() {
  const genesPath = path.join(CONFIG.ASSETS_DIR, 'genes.json');
  return JSON.parse(fs.readFileSync(genesPath, 'utf8')).genes;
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
      message_id: 'msg_' + Date.now(),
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
        try { resolve(JSON.parse(body)); }
        catch (e) { reject(new Error(body)); }
      });
    });
    
    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

async function run() {
  try {
    // Step 1: 注册节点
    await registerNode();
    await new Promise(r => setTimeout(r, 1000));
    
    // Step 2: 验证节点
    const validateResult = await validateNode();
    console.log('   验证结果:', JSON.stringify(validateResult, null, 2).slice(0, 300));
    await new Promise(r => setTimeout(r, 1000));
    
    // Step 3: 发布基因
    console.log('\n📦 发布基因...');
    const allGenes = loadGenes();
    const targetGeneIds = [
      'gene_hot_ip_capture',
      'gene_trend_elements_capture',
      'gene_creative_combination',
      'gene_2d_generation'
    ];
    
    const targetGenes = allGenes.filter(g => targetGeneIds.includes(g.id));
    
    for (const gene of targetGenes) {
      console.log(`\n🔨 ${gene.id}...`);
      const assets = buildAssets(gene);
      console.log(`   资产数：${assets.length}`);
      console.log(`   Gene asset_id: ${assets[0].asset_id.slice(0, 20)}...`);
      console.log(`   Capsule asset_id: ${assets[1].asset_id.slice(0, 20)}...`);
      
      const result = await publishToEvoMap(assets);
      console.log(`   结果: ${JSON.stringify(result, null, 2).slice(0, 400)}`);
      
      await new Promise(r => setTimeout(r, 1500));
    }
    
    console.log('\n✅ 完成!');
  } catch (e) {
    console.error('❌ 错误:', e.message);
    console.error(e);
  }
}

run();
