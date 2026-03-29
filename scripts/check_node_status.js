/**
 * 检查 node_evoidol_v2 节点状态
 */

const https = require('https');

const CONFIG = {
  NODE_ID: 'node_evoidol_v2',
  NODE_SECRET: 'd1467d0d39e74737098b4b93668603558f6682e5a3b3bbf92017d08c0e8b99f8',
  EVOMAP_URL: 'evomap.ai'
};

// 获取节点状态
function getNodeStatus() {
  return new Promise((resolve, reject) => {
    const msg = {
      protocol: 'gep-a2a',
      protocol_version: '1.0.0',
      message_type: 'status',
      message_id: 'status_' + Date.now(),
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
      path: '/a2a/status',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(data)
      }
    };
    
    console.log('查询节点状态...');
    const req = https.request(options, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          const json = JSON.parse(body);
          console.log('节点状态响应:');
          console.log(JSON.stringify(json, null, 2));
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

// 列出节点的资产
function listAssets() {
  return new Promise((resolve, reject) => {
    const msg = {
      protocol: 'gep-a2a',
      protocol_version: '1.0.0',
      message_type: 'list',
      message_id: 'list_' + Date.now(),
      sender_id: CONFIG.NODE_ID,
      timestamp: new Date().toISOString(),
      payload: {
        node_secret: CONFIG.NODE_SECRET,
        type: 'all'
      }
    };
    
    const data = JSON.stringify(msg);
    const options = {
      hostname: CONFIG.EVOMAP_URL,
      port: 443,
      path: '/a2a/list',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(data)
      }
    };
    
    console.log('\n查询节点资产...');
    const req = https.request(options, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          const json = JSON.parse(body);
          console.log('资产列表响应:');
          console.log(JSON.stringify(json, null, 2).slice(0, 2000));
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
  try {
    await getNodeStatus();
    await new Promise(r => setTimeout(r, 1000));
    await listAssets();
  } catch (e) {
    console.error('错误:', e.message);
  }
}

run();
