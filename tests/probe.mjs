// An adversarial diagnostic fixture, including a one-code-value error in an
// area meant to stay unchanged. No canvas API is needed for these checks.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {anchors} from '../scripts/probe-points.mjs';
const ctx={window:{}};
vm.runInNewContext(fs.readFileSync(new URL('../js/probe.js',import.meta.url),'utf8'),ctx);
const {paintMap,probe}=ctx.window.NorthstarProofLens;
assert.equal(Object.keys(anchors).length,9);
assert(Object.values(anchors).every(p=>p.length===2&&p.every(([x,y,en,ru])=>Number.isSafeInteger(x)&&Number.isSafeInteger(y)&&en&&ru)));
const a=new Uint8ClampedArray([10,20,30,255,86,67,3,255,0,9,83,255,50,45,79,255]);
const b=new Uint8ClampedArray([10,20,30,255,87,67,3,255,0,10,83,255,50,45,1,255]);
const m=new Uint8ClampedArray([0,0,0,255,0,0,0,255,75,75,75,255,255,255,255,255]);
const view=new Uint8ClampedArray(a.length);
const result=paintMap(a,m,b,view);
assert.equal(result.held,2);assert.equal(result.changed,3);assert.equal(result.outside,1);
assert.deepEqual([...view.slice(4,8)],[255,24,73,255]);
assert(view[8]>200&&view[9]>=115);
for(const [x,y,level,delta] of [[0,0,0,0],[1,0,0,1],[0,1,75,1],[1,1,255,78]]){
  const spot=probe(a,m,b,x,y,2,2);
  assert.equal(spot.d,delta);assert.equal(spot.matte,level);
}
assert.throws(()=>probe(a,m,b,-1,1,2,2));assert.throws(()=>probe(a,m,b,0,2,2,2));
assert.throws(()=>paintMap(a,m,b,new Uint8ClampedArray(14)));
console.log('PASS: difference audit detects one-level changes, distinguishes a protected pixel violation and checks point lookup.');
