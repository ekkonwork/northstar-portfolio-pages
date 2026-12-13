/* Object groups in the baked model, never a screen-space cutout.
 * One rigid action is evaluated per group, not per vertex. The run table is a
 * compact restatement of the vertex groups exported with the Blender studies.
 */
(()=>{
  'use strict';
  function unpack(record){
    if(!record||!record.parts?.length||record.parts.length>12||record.parts.length+1!==record.counts?.length)
      throw Error('Invalid rigid part definition');
    const total=record.counts.reduce((sum,n)=>sum+n,0);
    if(!Number.isSafeInteger(total)||total<1||total>250000)throw Error('Part count mismatch');
    const tags=new Uint8Array(total),histogram=record.counts.map(()=>0);
    const str=atob(record.runs);
    let at=0,shift=0,code=0;
    for(let i=0;i<str.length;i++){
      const n=str.charCodeAt(i);
      if(shift>21)throw Error('Invalid part run');
      code|=(n&127)<<shift;
      if(n&128){shift+=7;continue;}
      const tag=code&15,count=(code>>>4)+1;
      if(tag>=histogram.length||at+count>total)throw Error('Part overrun');
      tags.fill(tag,at,at+count);
      histogram[tag]+=count;at+=count;
      shift=code=0;
    }
    if(shift||at!==total||histogram.some((n,i)=>n!==record.counts[i]))
      throw Error('Part map mismatch');
    return tags;
  }
  const clamp=x=>Math.min(1,Math.max(0,x));
  const ZERO=[0,0,0];
  const unit=q=>{const s=Math.hypot(...q);return s>1e-8?q.map(x=>x/s):[0,0,0,1];};
  function interpolate(list,p){
    const t=clamp(p)*(list.length-1);
    const i=Math.floor(t),a=list[i],b=list[Math.min(list.length-1,i+1)];
    const sign=a.reduce((n,x,k)=>n+x*b[k],0)<0?-1:1;
    return a.map((n,k)=>n+(b[k]*sign-n)*(t-i));
  }
  // Returns an affine column-major matrix, with pivot and axis in glTF coordinates.
  function matrix(part,amount){
    let t=part.window?clamp((amount-part.window[0])/(part.window[1]-part.window[0])):clamp(amount);
    if(part.ease)t=t*t*(3-2*t);
    const move=part.translate||ZERO,pivot=part.pivot||ZERO;
    let q=[0,0,0,1];
    if(part.quats)q=interpolate(part.quats,t);
    else if(part.axis){
      let theta=((part.start||0)+(part.angle||0)*t)*Math.PI/360;
      if(part.samples){
        const index=t*(part.samples.length-1),k=Math.floor(index);
        const first=part.samples[k],second=part.samples[k+1]??first;
        theta=.5*(first+(second-first)*(index-k));
      }
      const factor=Math.sin(theta)/Math.hypot(...part.axis);
      q=[...part.axis.map(k=>k*factor),Math.cos(theta)];
    }
    const [x,y,z,w]=unit(q);
    const out=new Float32Array([
      1-2*(y*y+z*z),2*(x*y+w*z),2*(x*z-w*y),0,
      2*(x*y-w*z),1-2*(x*x+z*z),2*(y*z+w*x),0,
      2*(x*z+w*y),2*(y*z-w*x),1-2*(x*x+y*y),0,
      0,0,0,1
    ]);
    const translation=part.path?interpolateLinear(part.path,t):move.map(x=>x*t);
    for(let j=0;j<3;j++)
      out[j+12]=translation[j]+pivot[j]-pivot[0]*out[j]-pivot[1]*out[j+4]-pivot[2]*out[j+8];
    return out;
  }
  function interpolateLinear(list,p){
    const v=p*(list.length-1),i=Math.floor(v),a=list[i],b=list[Math.min(i+1,list.length-1)];
    return a.map((n,k)=>n+(b[k]-n)*(v-i));
  }
  function bind(stem,desc){
    const record=window.NORTHSTAR_PARTS?.[stem];
    if(!record)return null;
    const ids=unpack(record);
    let at=0;
    const groups=desc.meshes[0].primitives.map(p=>{
      const length=desc.accessors[p.attributes.POSITION].count;
      const section=ids.subarray(at,at+length);
      at+=length;
      return section;
    });
    if(at!==ids.length)throw Error('Part map for a different exhibit');
    // WebGL 1 does not require dynamically indexed uniform arrays. Compile a
    // few fixed branches once, keeping the draw calls and static buffers intact.
    const names=record.parts.map((_,n)=>'rigid'+String(n+1));
    const declare='attribute float layer;\n'+names.map(x=>'uniform mat4 '+x+';').join('\n');
    const select=names.map((x,i)=>'if (abs(layer-'+(i+1)+'.)<.25) pose='+x+';').join('\n');
    return {record,groups,names,declare,select,matrices:t=>record.parts.map(part=>matrix(part,t))};
  }
  window.NorthstarParts=Object.freeze({bind,matrix,unpack});
})();
