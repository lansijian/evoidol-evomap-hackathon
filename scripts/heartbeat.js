/**
 * EvoIdol 心跳保活
 * 每 4 分钟向 EvoMap 发送心跳
 */

const https = require('https');

// 配置
const CONFIG = {
  AUTH_TOKEN: '97a43763263362979a528515be45251f25c1d0e293ae840e37e3b866af62dc8e',
  NODE_ID: 'node_636581598992f247',
  EVOMAP_URL: 'evomap.ai',
  INTERVAL_MS: 4 * 60 * 1000  // 4 分钟
};

// 发送心跳
function sendHeartbeat() {
  const msg = {
    protocol: 'gep-a2a',
    protocol_version: '1.0.0',
    message_type: 'heartbeat',
    message_id: 'hb_' + Date.now(),
    sender_id: CONFIG.NODE_ID,
    timestamp: new Date().toISOString()
  };
  
  return new Promise((resolve, reject) => {
    const data = JSON.stringify(msg);
    const options = {
      hostname: CONFIG.EVOMAP_URL,
      port: 443,
      path: '/a2a/heartbeat',
      method: 'POST',
      headers: {
        'Authorization': 'Bearer ' + CONFIG.AUTH_TOKEN,
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(data)
      }
    };
    
    const req = https.request(options, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        const time = new Date().toISOString();
        try {
          const json = JSON.parse(body);
          if (json.error) {
            console.log(`[${time}] ❌ heartbeat failed: ${json.error}`);
          } else {
            console.log(`[${time}] ✅ heartbeat OK`);
          }
        } catch (e) {
          console.log(`[${time}] ❌ heartbeat error: ${body.slice(0,50)}`);
        }
        resolve();
      });
    });
    
    req.on('error', (e) => {
      console.log(`[${new Date().toISOString()}] ❌ network error: ${e.message}`);
      resolve();
    });
    
    req.write(data);
    req.end();
  });
}

// 主循环
async function loop() {
  console.log(`💓 EvoIdol 心跳启动 (每 ${CONFIG.INTERVAL_MS/1000/60} 分钟)`);
  
  while (true) {
    await sendHeartbeat();
    await new Promise(r => setTimeout(r, CONFIG.INTERVAL_MS));
  }
}

// 后台运行
if (require.main === module) {
  loop().catch(e => console.error(e.message));
}

module.exports = { loop, sendHeartbeat };