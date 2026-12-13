// Check precise object-space motion against the exact published Blender exports.
// Read only local, known files. No third-party loader or GPU is necessary.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {createHash} from 'node:crypto';
import {partData} from '../scripts/part-data.mjs';
const load=p=>fs.readFileSync(new URL('../'+p,import.meta.url));
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const staging=process.argv.includes('--staging');
const paths={
  arc:['furniture',35,14,1.2],meridian:['accessories',20,-15,1.2],
  pull:['fashion',15,5,.8],vela:['vela',17,9,.8],vyra:['soda',-12,9,.8]
};
const ctx={window:{},atob};
for(const name of ['part-data','parts'])vm.runInNewContext(load('js/'+name+'.js').toString('utf8'),ctx);
const {NorthstarParts:runtime,NORTHSTAR_PARTS:publicParts}=ctx.window;
assert.deepEqual(Object.keys(partData).sort(),Object.keys(paths).sort());
for(const [stem,rig] of Object.entries(publicParts)){
  assert.equal(JSON.stringify(rig),JSON.stringify(partData[stem]));
}
if(!staging)assert.deepEqual(Object.keys(publicParts).sort(),Object.keys(paths).sort());
ctx.window.NORTHSTAR_PARTS=partData;
const near=(x,y,n=1e-5)=>assert(Math.abs(x-y)<n,String(x)+' ≠ '+y);
function point(m,v){
  if(!m)return v;
  return [0,1,2].map(j=>m[j]*v[0]+m[j+4]*v[1]+m[j+8]*v[2]+m[j+12]);
}
function verifyRigid(m){
  for(const n of m)assert(Number.isFinite(n));
  const A=m.slice(0,3),B=m.slice(4,7),C=m.slice(8,11);
  for(const v of [A,B,C])near(Math.hypot(...v),1);
  for(let i=0;i<3;i++)near(A[(i+1)%3]*B[(i+2)%3]-A[(i+2)%3]*B[(i+1)%3],C[i]);
  near(m[3],0);near(m[7],0);near(m[11],0);near(m[15],1);
}
function decode(bytes){
  assert.equal(bytes.readUInt32LE(0),0x46546c67);
  assert.equal(bytes.readUInt32LE(4),2);
  assert.equal(bytes.readUInt32LE(8),bytes.length);
  const end=20+bytes.readUInt32LE(12);
  const desc=JSON.parse(bytes.subarray(20,end).toString('utf8'));
  assert.equal(desc.meshes.length,1);
  function values(id){
    const a=desc.accessors[id],b=desc.bufferViews[a.bufferView];
    assert(!b.byteStride&&!a.sparse);
    const offset=end+8+(b.byteOffset||0)+(a.byteOffset||0);
    if(a.componentType===5126&&a.type==='VEC3'){
      return Array.from({length:a.count},(_,i)=>[0,4,8].map(j=>bytes.readFloatLE(offset+i*12+j)));
    }
    assert.equal(a.type,'SCALAR');assert.equal(a.componentType,5123);
    return Array.from({length:a.count},(_,i)=>bytes.readUInt16LE(offset+i*2));
  }
  return {desc,values};
}
function motion(stem,rig){
  for(let i=0;i<=47;i++){
    const pose=rig.matrices(i/47);
    assert.equal(pose.length,rig.record.parts.length);
    for(const [k,m] of pose.entries()){
      verifyRigid(m);
      const part=rig.record.parts[k];
      if(part.pivot){
        const center=point(m,part.pivot);
        for(let j=0;j<3;j++)near(center[j],part.pivot[j]);
      }
      if(part.samples){
        assert.equal(part.samples.length,48);
        near(m[5],Math.cos(part.samples[i]));
        near(m[6],Math.sin(part.samples[i]));
      }
      if(part.quats){
        assert.equal(part.quats.length,48);
        near(Math.hypot(...part.quats[i]),1);
      }
    }
  }
  const lo=rig.matrices(0),hi=rig.matrices(1);
  if(stem==='arc'){
    const tracks=[[0,.38,-.238,0,0],[0,.38,.238,0,0],[.12,.37,0,.089,-.287],[.28,.34,0,.385,.12],[.48,.32,0,.43,-.08]];
    for(let n=0;n<=40;n++){
      const poses=rig.matrices(1-n/40);
      for(const [k,[start,duration,...offset]] of tracks.entries()){
        const t=Math.min(1,Math.max(0,(n/40-start)/duration));
        for(let j=0;j<3;j++)near(poses[k][12+j],offset[j]*(1-t*t*(3-2*t)));
      }
    }
  }else if(stem==='meridian'){
    for(let i=0;i<3;i++){
      near(lo[i][14],0);near(hi[i][14],[.13505,.26085,.43475][i]);
    }
  }else if(stem==='pull'){
    assert.equal(rig.record.counts[0],292);
    const hinge=rig.record.parts[0];
    const sample=rig.matrices(12/47)[0];
    near(sample[6],-.59165567);near(sample[10],.80618739);
    for(const t of [.1,.4,.7]){
      const mid=rig.matrices(t)[0],k=Math.round(t*47);
      const neighbor=runtime.matrix(hinge,k/47);
      assert(Math.abs(mid[8]-neighbor[8])<.09);
    }
  }else if(stem==='vela'){
    near(Math.atan2(lo[0][1],lo[0][0])*180/Math.PI,53);
    near(Math.atan2(hi[0][1],hi[0][0])*180/Math.PI,-72);
  }else if(stem==='vyra'){
    near(rig.record.parts[0].samples[17],1.01985);
    near(rig.record.parts[1].samples[18],1.45426);
  }
}
// Check the full model at the default pose, then the active part (or assembly)
// at each inspection preset. Vyra's second preset deliberately isolates the lid.
function project(stem,vertices,ids,rig){
  const [,yaw,pitch,aspect]=paths[stem];
  const lo=[0,1,2].map(j=>vertices.reduce((v,p)=>Math.min(v,p[j]),Infinity));
  const hi=[0,1,2].map(j=>vertices.reduce((v,p)=>Math.max(v,p[j]),-Infinity));
  const chair=stem==='arc',lamp=stem==='vela',can=stem==='vyra';
  const center=chair?[0,.397,-.018]:lamp?[0,.202,0]:lo.map((x,k)=>(x+hi[k])*.5);
  const focal=chair?3.63:lamp?9:3.77/Math.max(...hi.map((x,k)=>x-lo[k]));
  let worst=0;
  const item=rig.record;
  for(const t of [-1,0,.1,.2,.3,.4,.5,.75,.9,1]){
    const [a,e]=(t<0||!item.preset?[yaw,pitch]:item.preset).map(x=>x*Math.PI/180);
    const close=t>=0&&can;
    const weight=Math.max(0,t);
    const matrices=rig.matrices(weight);
    const dir=[Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e)];
    let size=weight;
    if(item.framing){
      const [x,y]=item.framing,u=Math.min(1,Math.max(0,(weight-x)/(y-x)));
      size=u*u*(3-2*u);
    }
    const fit=1+((item.fit||1)-1)*size;
    const mid=close?[0,.43,0]:center.map((x,k)=>x+(item.center?.[k]||0)*size);
    const f=focal*(close?2.36:1)*fit*Math.min(1,(lamp?1.14:1)*aspect);
    let extent=0;
    for(let i=0;i<vertices.length;i++){
      const tag=ids[i];
      if(close&&!tag)continue;
      const p=point(matrices[tag-1],vertices[i]);
      const x=p[0]-mid[0],y=p[1]-mid[1],z=p[2]-mid[2];
      const d=2.48-x*dir[0]-y*dir[1]-z*dir[2];
      assert(d>.2);
      const u=x*Math.cos(a)-z*Math.sin(a);
      const v=-x*Math.sin(a)*Math.sin(e)+y*Math.cos(e)-z*Math.cos(a)*Math.sin(e);
      extent=Math.max(extent,f/d*Math.max(Math.abs(u)/aspect,Math.abs(v)));
    }
    worst=Math.max(worst,extent);
    if(!(extent<.982))throw Error(stem+' clipped at '+t+': '+extent);
  }
  return worst;
}
let total=0,faces=0;
for(const [stem,record] of Object.entries(partData)){
  const [folder]=paths[stem];
  const body=load('media/'+folder+'/'+stem+'.glb');
  assert.equal(sha(body),record.glb,'Model changed: '+stem);
  const {desc,values}=decode(body);
  const rig=runtime.bind(stem,desc),ids=runtime.unpack(record),positions=[];
  assert.equal(sha(ids),record.ids,'Vertex groups changed: '+stem);
  assert.throws(()=>runtime.unpack({...record,runs:''}));
  const primitives=desc.meshes[0].primitives;
  assert.equal(rig.groups.length,primitives.length);
  for(const [index,p] of primitives.entries()){
    const raw=values(p.attributes.POSITION),triangles=values(p.indices),groups=rig.groups[index];
    assert.equal(raw.length,groups.length);
    assert.equal(triangles.length%3,0);
    for(let j=0;j<triangles.length;j+=3){
      const first=groups[triangles[j]];
      assert.notEqual(first,undefined);assert.equal(groups[triangles[j+1]],first);assert.equal(groups[triangles[j+2]],first);
      faces++;
    }
    positions.push(...raw);total+=raw.length;
  }
  assert.equal(positions.length,ids.length);
  motion(stem,rig);
  if(stem==='pull'){
    // Measured extremes of the same tracer tip in the 48 Blender source poses.
    const tips=record.parts[0].quats.map((_,n)=>point(rig.matrices(n/47)[0],positions[20160])[0]);
    near(Math.min(...tips),-.1988851);near(Math.max(...tips),.5650383);
  }
  const extent=project(stem,positions,ids,rig);
  console.log(stem+' · '+ids.length+' vertices, '+record.parts.length+' moving groups, viewport max '+extent.toFixed(3));
}
console.log('PASS: '+total+' mapped vertices, '+faces+' whole triangles; all object-space pivots, poses, easing, preset framing and GLB/part hashes.');
