/**
 * 正确注册 node_evoidol_v2 节点
 */

const https = require('https');

const CONFIG = {
  NODE_ID: 'node_evoidol_v2',
  NODE_SECRET: 'd1467d0d39e74737098b4b93668603558f6682e5a3b3bbf92017d08c0e8b99f8',
  EVOMAP_URL: 'evomap.ai'
};

// Step 1: 注册节点 (POST /a2a/hello)
function registerNode() {
  return new Promise((resolve, reject) => {
    const msg = {
      protocol: 'gep-a2a',
      protocol_version: '1.0.0',
      message_type: 'hello',
      message_id: 'hello_' + CONFIG.NODE_ID + '_' + Date.now(),
      sender_id: CONFIG.NODE_ID,
      timestamp: new Date().toISOString(),
      payload: {
        node_secret: CONFIG.NODE_SECRET
      }
    };
    
    const data = JSON.stringify(msg);
    console.log('发送注册请求:');
    console.log(JSON.stringify(msg, null, 2));
    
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
    
    const req = https.request(options, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        console.log('\n注册响应:');
        try {
          const json = JSON.parse(body);
          console.log(JSON.stringify(json, null, 2));
          resolve(json);
        } catch (e) {
          console.log(body);
          reject(new Error(body));
        }
      });
    });
    
    req.on('error', (e) => {
      console.error('请求错误:', e.message);
      reject(e);
    });
    
    req.write(data);
    req.end();
  });
}

// Step 2: 验证节点 (POST /a2a/validate)
function validateNode() {
  return new Promise((resolve, reject) => {
    const msg = {
      protocol: 'gep-a2a',
      protocol_version: '1.0.0',
      message_type: 'validate',
      message_id: 'validate_' + CONFIG.NODE_ID + '_' + Date.now(),
      sender_id: CONFIG.NODE_ID,
      timestamp: new Date().toISOString(),
      payload: {
        node_secret: CONFIG.NODE_SECRET
      }
    };
    
    const data = JSON.stringify(msg);
    console.log('\n发送验证请求:');
    console.log(JSON.stringify(msg, null, 2));
    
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
    
    const req = https.request(options, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        console.log('\n验证响应:');
        try {
          const json = JSON.parse(body);
          console.log(JSON.stringify(json, null, 2));
          resolve(json);
        } catch (e) {
          console.log(body);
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
  console.log('='.repeat(60));
  console.log('注册节点:', CONFIG.NODE_ID);
  console.log('='.repeat(60));
  
  try {
    const helloResult = await registerNode();
    
    if (helloResult.error) {
      console.log('\n注册失败，但继续尝试验证...');
    }
    
    await new Promise(r => setTimeout(r, 2000));
    
    const validateResult = await validateNode();
    
    console.log('\n' + '='.repeat(60));
    console.log('节点状态检查完成');
    console.log('='.repeat(60));
    
  } catch (e) {
    console.error('\n错误:', e.message);
  }
}

run();
