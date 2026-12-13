/* Offline selection handoff. One QR profile, not a general-purpose URL encoder:
 * version 6-L, byte mode, ASCII project links only. Two 68+18 codeword blocks.
 * The print SVG never touches an external service or the visitor's clipboard.
 */
(()=>{
  'use strict';
  const size=41,capacity=134,parity=18;
  function multiply(a,b){
    let out=0;
    while(b){
      if(b&1)out^=a;
      a=(a<<1)^((a&128)?0x11d:0);
      b>>>=1;
    }
    return out;
  }
  // Factor the degree-18 generator polynomial in GF(256).
  let generator=[1],root=1;
  for(let n=0;n<parity;n++){
    const next=[...generator,0];
    generator.forEach((g,i)=>next[i+1]^=multiply(g,root));
    generator=next;root=multiply(root,2);
  }
  function block(data){
    const remainders=[...data,...Array(parity).fill(0)];
    for(let i=0;i<data.length;i++){
      const lead=remainders[i];
      if(lead)for(let k=0;k<=parity;k++)remainders[i+k]^=multiply(lead,generator[k]);
    }
    return data.concat(remainders.slice(data.length));
  }
  function stream(value){
    const data=[0x40|(value.length>>4)];
    let lo=value.length&15;
    for(const letter of value){
      const byte=letter.charCodeAt(0);
      data.push((lo<<4)|(byte>>4));lo=byte&15;
    }
    data.push(lo<<4); // four zero terminator bits
    for(let k=0;data.length<136;k++)data.push(k%2?0x11:0xec);
    const a=block(data.slice(0,68)),b=block(data.slice(68)),out=[];
    a.forEach((x,i)=>out.push(x,b[i]));
    return out;
  }
  const masks=[
    (x,y)=>(x+y)%2===0,(x,y)=>y%2===0,(x)=>x%3===0,
    (x,y)=>(x+y)%3===0,(x,y)=>(Math.floor(x/3)+Math.floor(y/2))%2===0,
    (x,y)=>x*y%2+x*y%3===0,(x,y)=>(x*y%2+x*y%3)%2===0,
    (x,y)=>((x+y)%2+x*y%3)%2===0
  ];
  function stamp(words,m){
    const rows=Array.from({length:size},()=>new Int8Array(size).fill(-1));
    for(let i=8;i<33;i++)rows[6][i]=rows[i][6]=1-i%2;
    for(const [x,y,r] of [[3,3,4],[37,3,4],[3,37,4],[34,34,2]]){
      for(let dx=-r;dx<=r;dx++)for(let dy=-r;dy<=r;dy++){
        if(x+dx<0||x+dx>=size||y+dy<0||y+dy>=size)continue;
        const d=Math.max(Math.abs(dx),Math.abs(dy));
        rows[y+dy][x+dx]=+(r===2?d!==1:d!==2&&d!==4);
      }
    }
    const header=(8|m)<<10;
    let check=header;
    for(let i=14;i>=10;i--)if((check>>i)&1)check^=0x537<<(i-10);
    const format=header^check^0x5412;
    for(let i=0;i<15;i++){
      const bit=(format>>i)&1;
      if(i<8)rows[i+(i>=6?1:0)][8]=bit;
      else rows[8][i===8?7:14-i]=bit;
      if(i<8)rows[8][40-i]=bit;
      else rows[26+i][8]=bit;
    }
    rows[33][8]=1;
    let bit=0,up=true;
    for(let right=size-1;right>0;right-=2){
      if(right===6)right--;
      for(let i=0;i<size;i++){
        const y=up?size-1-i:i;
        for(let x=right;x>right-2;x--){
          if(rows[y][x]!==-1)continue;
          const source=words[bit>>3]||0; // seven final remainder modules
          rows[y][x]=((source>>(7-bit%8))&1)^+masks[m](x,y);
          bit++;
        }
      }
      up=!up;
    }
    if(bit!==words.length*8+7)throw Error('QR layout');
    return rows;
  }
  function cost(rows){
    let penalty=0,black=0;
    for(let a=0;a<2;a++)for(let n=0;n<size;n++){
      let color=-1,run=0,signal=0;
      for(let j=0;j<size;j++){
        const b=a?rows[n][j]:rows[j][n];
        if(!a){
          black+=b;
          if(n&&j&&rows[j-1][n]===b&&rows[j][n-1]===b&&rows[j-1][n-1]===b)penalty+=3;
        }
        run=color===b?run+1:1;color=b;
        if(run>=5)penalty+=run===5?3:1;
        signal=((signal<<1)|b)&0x7ff;
        if(j>=10&&(signal===0x5d0||signal===0x05d))penalty+=40;
      }
    }
    return penalty+10*Math.floor(10*Math.abs(2*black/(size*size)-1));
  }
  window.selectionCode=value=>{
    if(typeof value!=='string'||value.length>capacity||
       !/^https:\/\/ekkonwork\.github\.io\/northstar-portfolio-pages\/campaigns\.html\?lang=(?:ru|en)#set=[a-z0-9-]{1,16}(?:,[a-z0-9-]{1,16}){0,3}$/.test(value))return null;
    let best=Infinity,modules,mask;
    const words=stream(value);
    for(let i=0;i<8;i++){
      const candidate=stamp(words,i),score=cost(candidate);
      if(score<best){best=score;modules=candidate;mask=i;}
    }
    // Four-module blank border on all sides. Emit integer coordinates only.
    let path='';
    modules.forEach((row,y)=>{
      let start=0;
      for(let x=0;x<=size;x++)if(!row[x]){
        if(start<x)path+='M'+(start+4)+' '+(y+4)+'h'+(x-start)+'v1H'+(start+4)+'z';
        start=x+1;
      }
    });
    return {path,mask};
  };
})();

