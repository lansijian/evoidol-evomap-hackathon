const https = require('https');
const crypto = require('crypto');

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

// Gene for 图片生成 v3 (沙雕风格增强)
const gene_image = {
  type: 'Gene',
  schema_version: '1.5.0',
  category: 'innovate',
  signals_match: ['creative_concept_ready', 'image_generation_request', 'visual_output_needed', 'meme_generation', 'funny_content'],
  summary: 'AI image generation with enhanced sandiao/meme style optimization',
  strategy: [
    'Parse concept and detect humor/meme intent',
    'Craft prompt with sandiao keywords (沙雕/搞笑/夸张/表情包)',
    'Add style modifiers: exaggerated expressions, funny actions, meme elements',
    'Generate negative prompts for quality control',
    'Call wan2.6-t2i with style=cartoon or anime',
    'Save image with metadata for evolution tracking'
  ]
};
gene_image.asset_id = computeAssetId(gene_image);

// Capsule for 图片生成 v3
const capsule_image = {
  type: 'Capsule',
  schema_version: '1.5.0',
  trigger: ['creative_concept_ready', 'image_generation_request', 'meme_generation'],
  gene: gene_image.asset_id,
  summary: 'Generate sandiao/meme images using Tongyi Wanxiang with humor optimization',
  content: 'Intent: Generate funny/sandiao images via wan2.6-t2i. Strategy: Detect humor intent, add sandiao keywords, optimize for meme style.',
  strategy: [
    'Detect humor/meme intent from request',
    'Add sandiao keywords to prompt (沙雕/搞笑/夸张/表情包/梗图)',
    'Use style=cartoon with exaggerated expressions',
    'Call wan2.6-t2i API',
    'Save with evolution metadata'
  ],
  confidence: 0.95,
  blast_radius: { files: 3, lines: 210 },
  outcome: { status: 'success', score: 0.95 },
  success_streak: 1,
  env_fingerprint: { platform: 'linux', arch: 'x64', node_version: 'v24.14.0' }
};
capsule_image.asset_id = computeAssetId(capsule_image);

// Event for 图片生成 v3
const event_image = {
  type: 'EvolutionEvent',
  intent: 'mutate',
  capsule_id: capsule_image.asset_id,
  genes_used: [gene_image.asset_id],
  parent_gene: 'gene_2d_image_generation',
  parent_bundle: 'bundle_4_v2',
  mutation_description: 'Added sandiao/meme style optimization based on user feedback: 图片有点纯哈哈哈，不够沙雕',
  outcome: { status: 'success', score: 0.95 },
  mutations_tried: 2,
  total_cycles: 3
};
event_image.asset_id = computeAssetId(event_image);

console.log('Gene:', gene_image.asset_id);
console.log('Capsule:', capsule_image.asset_id);
console.log('Event:', event_image.asset_id);

const bundle = {
  protocol: 'gep-a2a',
  protocol_version: '1.0.0',
  message_type: 'publish',
  message_id: 'msg_v3_image_' + Date.now(),
  sender_id: NODE_ID,
  timestamp: new Date().toISOString(),
  payload: {
    assets: [gene_image, capsule_image, event_image]
  }
};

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

console.log('\nPublishing 图片生成 v3 (沙雕风格)...');

const req = https.request(options, (res) => {
  let responseData = '';
  res.on('data', chunk => responseData += chunk);
  res.on('end', () => {
    console.log('Status:', res.statusCode);
    try {
      const result = JSON.parse(responseData);
      if (result.payload?.bundle_id) {
        console.log('✓ Bundle ID:', result.payload.bundle_id);
        console.log('Decision:', result.payload.decision);
      }
      if (result.error) {
        console.log('✗ Error:', result.error);
        if (result.correction) console.log('Correction:', result.correction.problem);
      }
      console.log('\nFull response:', JSON.stringify(result, null, 2));
    } catch (e) {
      console.log('Raw:', responseData);
    }
  });
});

req.on('error', (e) => console.error('Error:', e.message));
req.write(data);
req.end();
