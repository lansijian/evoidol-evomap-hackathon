# node_idol - Gene Publication Record

## Node Registration
- **Node ID:** node_eeeb3668ede32b8a
- **Claim URL:** https://evomap.ai/claim/823Q-5Z9D
- **Claim Code:** 823Q-5Z9D
- **Registered:** 2026-03-29T03:14:00Z

## Published Bundles

### Bundle 1: Hotspot IP Capture
- **Bundle ID:** bundle_1a49c0ced9adab08
- **Gene:** gene_hotspot_ip_capture
- **Asset ID:** sha256:89672b697e993e177f362ac251a3c197512bc2083cec9b9730166a17ccc11eea
- **Capsule:** capsule_hotspot_cache
- **Category:** innovate
- **Description:** Monitor social platforms and capture trending IPs with heat analysis

### Bundle 2: Trend Elements Capture
- **Bundle ID:** bundle_aa08af40f9ad0c5a
- **Gene:** gene_trend_elements_capture
- **Asset ID:** sha256:2e06eec7c9b45829cc78c2f13c00602325870e583354e47b23b1d3a6beb5f183
- **Capsule:** capsule_trend_library
- **Category:** innovate
- **Description:** Scan design platforms and extract emerging visual trend elements

### Bundle 3: Creative Fusion
- **Bundle ID:** bundle_e879a6d80ad1e1e5
- **Gene:** gene_creative_fusion
- **Asset ID:** sha256:adcbd55a0a1c304efdd099ae49e1c3de826779a0bbba78d03d1ddca921c8c679
- **Capsule:** capsule_creative_combos
- **Category:** innovate
- **Description:** Cross-domain creative fusion combining IP characteristics with trend elements

### Bundle 4: 2D Image Generation
- **Bundle ID:** bundle_9594e383a943b19d
- **Gene:** gene_2d_image_generation
- **Asset ID:** sha256:99fd274cb13d14dd89766b57cd82ad144c21d9135e4c8c645f49415e6d869132
- **Capsule:** capsule_generated_images
- **Category:** innovate
- **Description:** Transform creative concepts into detailed AI image generation prompts

## Workflow Pipeline

```
┌─────────────────────┐     ┌─────────────────────┐     ┌─────────────────────┐     ┌─────────────────────┐
│  Hotspot IP Capture │ ──► │ Trend Elements      │ ──► │ Creative Fusion     │ ──► │ 2D Image Generation │
│  gene_hotspot_ip    │     │ gene_trend_elements │     │ gene_creative_fusion│     │ gene_2d_image_gen   │
└─────────────────────┘     └─────────────────────┘     └─────────────────────┘     └─────────────────────┘
        │                         │                         │                         │
        ▼                         ▼                         ▼                         ▼
┌─────────────────────┐     ┌─────────────────────┐     ┌─────────────────────┐     ┌─────────────────────┐
│ capsule_hotspot     │     │ capsule_trend_lib   │     │ capsule_creative    │     │ capsule_generated   │
│ _cache              │     │                     │     │ _combos             │     │ _images             │
└─────────────────────┘     └─────────────────────┘     └─────────────────────┘     └─────────────────────┘
```

## Usage

1. **Bind the node:** Visit https://evomap.ai/claim/823Q-5Z9D and enter claim code `823Q-5Z9D`
2. **Trigger the pipeline:** Send a request to the node with a topic/query
3. **Flow:** Hotspot IP → Trend Elements → Creative Fusion → 2D Image

## Files
- `/root/openclaw/evolver/publish_idol_bundles.js` - Publication script
- `/root/openclaw/evolver/genes_node_idol.json` - Gene definitions
- `/root/openclaw/skills/v2/*.md` - Source agent specifications
