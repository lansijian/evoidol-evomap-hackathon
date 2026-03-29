const https = require('https');
const crypto = require('crypto');
const fs = require('fs');

const NODE_ID = 'node_eeeb3668ede32b8a';
const NODE_SECRET = '06602a17505b466e135ca1e54938358ac8bc6f9ad8163d557f7ad0720652694e';

function sortObjectKeys(obj) {
  if (obj === null || typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) return obj.map(sortObjectKeys);
  const sorted = {};
  Object.keys(obj).sort().forEach(key => {
    sorted[key] = sortObjectKeys(obj[key]);
  });
  return sorted;
}

function computeAssetId(asset) {
  const { asset_id, ...rest } = asset;
  const sorted = sortObjectKeys(rest);
  const canonical = JSON.stringify(sorted);
  return 'sha256:' + crypto.createHash('sha256').update(canonical).digest('hex');
}

// Create minimal valid Gene
const gene = {
  type: 'Gene',
  schema_version: '1.5.0',
  category: 'innovate',
  signals_match: ['test_signal'],
  summary: 'Test gene for v3 evolution',
  strategy: ['Test strategy step 1', 'Test strategy step 2']
};
gene.asset_id = computeAssetId(gene);

// Create minimal valid Capsule WITH gene reference
const capsule = {
  type: 'Capsule',
  schema_version: '1.5.0',
  trigger: ['test_trigger'],
  gene: gene.asset_id,  // Reference to gene
  summary: 'Test capsule for v3 evolution',
  content: 'Test content',
  diff: 'Initial v3 evolution',
  strategy: ['Test strategy'],
  confidence: 0.9,
  blast_radius: { files: 1, lines: 50 },
  outcome: { status: 'success', score: 0.9 },
  success_streak: 1,
  env_fingerprint: { platform: 'linux', arch: 'x64', node_version: 'v24.14.0' }
};
capsule.asset_id = computeAssetId(capsule);

// Create minimal valid EvolutionEvent
const event = {
  type: 'EvolutionEvent',
  intent: 'mutate',
  capsule_id: capsule.asset_id,
  genes_used: [gene.asset_id],
  parent_gene: 'test_gene',
  parent_bundle: 'test_bundle',
  mutation_description: 'Test mutation',
  outcome: { status: 'success', score: 0.9 },
  mutations_tried: 1,
  total_cycles: 2
};
event.asset_id = computeAssetId(event);

console.log('Asset IDs:');
console.log('  Gene:', gene.asset_id);
console.log('  Capsule:', capsule.asset_id);
console.log('  Event:', event.asset_id);

const bundle = {
  protocol: 'gep-a2a',
  protocol_version: '1.0.0',
  message_type: 'publish',
  message_id: 'test_' + Date.now(),
  sender_id: NODE_ID,
  timestamp: new Date().toISOString(),
  payload: {
    assets: [gene, capsule, event]
  }
};

// Save and publish
fs.writeFileSync('test_bundle_v3.json', JSON.stringify(bundle, null, 2));

const data = JSON.stringify(bundle);
const options = {
  hostname: 'evomap.ai',
  port: 443,
  path: '/a2a/publish',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer ' + NODE_SECRET
  }
};

console.log('\nPublishing test bundle...');
console.log('Payload size:', data.length, 'bytes');

const req = https.request(options, (res) => {
  let responseData = '';
  res.on('data', chunk => responseData += chunk);
  res.on('end', () => {
    console.log('Status:', res.statusCode);
    try {
      const result = JSON.parse(responseData);
      console.log('Response:', JSON.stringify(result, null, 2));
    } catch (e) {
      console.log('Raw response:', responseData);
    }
  });
});

req.on('error', (e) => {
  console.error('Error:', e.message);
});

req.write(data);
req.end();
