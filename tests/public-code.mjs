import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {traces,auditPack,repository,revision} from '../scripts/pack-index.mjs';
const at=relative=>readFileSync(new URL('../'+relative,import.meta.url),'utf8');
const raw=at('scripts/pack-topology.json'),records=JSON.parse(raw);
assert.equal(createHash('sha256').update(raw).digest('hex'),'1bb95c44698ea0c46fd860971bf00a159008db4d83b107944b1de5911ffbe2ff');
const html=at('workflow.html'),prefix=repository+'/blob/'+revision+'/';
assert.equal(records.length,3);
assert.equal(records.reduce((n,r)=>n+r.nodes,0),110);
assert.equal(records.reduce((n,r)=>n+r.links,0),193);
for(const [i,r] of records.entries()){
  const spec=traces[i],part=html.split('data-trace-entry="'+spec.slug+'"')[1].split('</details>')[0];
  const file=prefix+'workflows/'+spec.slug+'/workflow.json';
  assert.equal(r.slug,spec.slug);
  assert.equal(r.nodes,spec.nodes);assert.equal(r.links,spec.links);
  assert(part.includes('href="'+file+'"'));
  assert(part.includes('href="'+prefix+'notebooks/'+spec.slug+'/comfy_'+spec.slug+'.ipynb"'));
  for(const [j,leg] of r.legs.entries()){
    assert.deepEqual(leg.map(n=>n.id),spec.paths[j][1]);
    for(const [k,node] of leg.entries()){
      assert(k?Number.isInteger(node.via):node.via===null);
      assert(part.includes('href="'+file+'#L'+node.line+'"'));
      assert(part.includes('<code>'+node.type+'</code>'));
    }
  }
}
assert(!/widgets_values|models\/|\.safetensors|\.gguf|\.png|<script/.test(raw));
if(process.argv[2]){
  assert.deepEqual(auditPack(process.argv[2]),records);
  console.log('PASS: three upstream file hashes, every declared endpoint, and six ordered source paths.');
}
console.log('PASS: local source-map manifest, 110 node records and 193 links; no inference claims.');
