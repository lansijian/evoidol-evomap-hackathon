/**
 * 检查已发布资产的 source_node_id
 */

const fs = require('fs');
const path = require('path');

const logPath = '/root/openclaw/evolver/memory/node_evoidol_v2_publish_log.json';

if (!fs.existsSync(logPath)) {
  console.log('日志文件不存在:', logPath);
  process.exit(1);
}

const logs = JSON.parse(fs.readFileSync(logPath, 'utf8'));

console.log('发布日志分析:\n');
console.log('='.repeat(60));

logs.forEach((log, i) => {
  console.log(`\n[${i+1}] ${log.gene_id}`);
  console.log(`    时间：${log.timestamp}`);
  console.log(`    节点：${log.node_id || 'N/A'}`);
  
  if (log.result) {
    const r = log.result;
    console.log(`    decision: ${r.payload?.decision}`);
    console.log(`    reason: ${r.payload?.reason}`);
    console.log(`    source_node_id: ${r.payload?.source_node_id || 'N/A'}`);
    console.log(`    target_asset_id: ${r.payload?.target_asset_id?.slice(0, 20) || 'N/A'}...`);
  }
});

console.log('\n' + '='.repeat(60));

// 检查是否有发布到 node_evoidol_v2
const v2Publishes = logs.filter(l => l.node_id === 'node_evoidol_v2');
console.log(`\n发布到 node_evoidol_v2 的记录：${v2Publishes.length} 条`);

// 检查 source_node_id
const sourceNodes = {};
logs.forEach(log => {
  const src = log.result?.payload?.source_node_id;
  if (src) sourceNodes[src] = (sourceNodes[src] || 0) + 1;
});
console.log('\nsource_node_id 分布:');
Object.entries(sourceNodes).forEach(([node, count]) => {
  console.log(`  ${node}: ${count} 次`);
});
