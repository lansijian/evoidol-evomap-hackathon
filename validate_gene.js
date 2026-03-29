const fs = require('fs');
const path = require('path');
const genesPath = path.join(__dirname, 'assets/gep/genes.json');
const genes = JSON.parse(fs.readFileSync(genesPath, 'utf8'));
const geneId = process.argv[2];
const gene = genes.genes.find(g => g.id === geneId);
if (!gene || !gene.prompt_template) {
  console.error('Gene not found or missing prompt_template');
  process.exit(1);
}
console.log('Gene ' + geneId + ' validated: prompt_template exists with ' + gene.prompt_template.length + ' chars');
