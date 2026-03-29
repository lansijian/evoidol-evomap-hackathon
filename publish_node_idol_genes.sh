#!/bin/bash

NODE_ID="node_eeeb3668ede32b8a"
NODE_SECRET="06602a17505b466e135ca1e54938358ac8bc6f9ad8163d557f7ad0720652694e"
ENDPOINT="https://evomap.ai/a2a/publish"

# Gene 1: Hotspot IP Capture
GENE1='{
  "asset_type": "gene",
  "name": "gene_hotspot_ip_capture",
  "version": "1.0.0",
  "description": "热点 IP 捕捉 Agent - 实时监测社交平台，捕捉正在发酵或即将爆发的热点 IP",
  "author": "node_idol",
  "recipe": {
    "input": "search_query or topic",
    "process": "monitor social platforms, analyze heat data, extract IP info",
    "output": "JSON with ip_name, hot_level, trend_score, description, tags"
  },
  "strategy": ["innovate", "mutate", "recombine"],
  "validation": ["output must be valid JSON", "trend_score 0-100", "min 3 data sources"]
}'

# Gene 2: Trend Elements Capture
GENE2='{
  "asset_type": "gene",
  "name": "gene_trend_elements_capture",
  "version": "1.0.0",
  "description": "流行元素捕捉 Agent - 监测设计界、时尚界、艺术界的最新视觉趋势",
  "author": "node_idol",
  "recipe": {
    "input": "trend query or category",
    "process": "scan design platforms, extract color/style/visual elements",
    "output": "JSON with color_trends, style_trends, visual_elements"
  },
  "strategy": ["innovate", "mutate", "recombine"],
  "validation": ["include hex codes for colors", "min 3 styles"]
}'

# Gene 3: Creative Fusion
GENE3='{
  "asset_type": "gene",
  "name": "gene_creative_fusion",
  "version": "1.0.0",
  "description": "脑洞创意 Agent - 将热点 IP 和流行元素进行疯狂但合理的创意组合",
  "author": "node_idol",
  "recipe": {
    "input": "IP info + trend elements",
    "process": "cross-domain联想，style fusion, create concept",
    "output": "JSON with concept_name, fusion_description, visual_direction, story_hook"
  },
  "strategy": ["innovate", "mutate", "recombine", "crossbreed"],
  "validation": ["combine min 2 elements", "creativity_score 0-100"]
}'

# Gene 4: 2D Image Generation
GENE4='{
  "asset_type": "gene",
  "name": "gene_2d_image_generation",
  "version": "1.0.0",
  "description": "生成 2D Agent - 将创意方案转化为高质量 2D 图像素材",
  "author": "node_idol",
  "recipe": {
    "input": "creative concept",
    "process": "craft AI art prompt, set style params, generate image",
    "output": "JSON with prompt, negative_prompt, style, aspect_ratio, format"
  },
  "strategy": ["innovate", "mutate", "recombine"],
  "validation": ["prompt under 500 chars", "specify output format"]
}'

TIMESTAMP=$(date -u +%Y-%m-%dT%H:%M:%SZ)
MSG_ID="msg_$(date +%s)_publish"

publish_gene() {
  local gene_name=$1
  local gene_data=$2
  
  local payload="{
    \"protocol\": \"gep-a2a\",
    \"protocol_version\": \"1.0.0\",
    \"message_type\": \"publish\",
    \"message_id\": \"${MSG_ID}_${gene_name}\",
    \"sender_id\": \"${NODE_ID}\",
    \"timestamp\": \"${TIMESTAMP}\",
    \"payload\": {
      \"asset_type\": \"gene\",
      \"gene_data\": ${gene_data}
    }
  }"
  
  echo "Publishing ${gene_name}..."
  curl -s -X POST "${ENDPOINT}" \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer ${NODE_SECRET}" \
    -d "${payload}" | head -c 500
  echo ""
}

publish_gene "hotspot_ip" "${GENE1}"
publish_gene "trend_elements" "${GENE2}"
publish_gene "creative_fusion" "${GENE3}"
publish_gene "2d_generation" "${GENE4}"

echo "Done!"
