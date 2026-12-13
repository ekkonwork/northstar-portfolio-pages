/* Independent reverse mapping; no browser, ZIP extraction or Comfy installation required. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const schemas={
  LoadImage:[[],['image']],LoadImageMask:[[],['image','channel']],
  ImageCompositeMasked:[['destination','source','mask'],['x','y','resize_source']],
  SaveImage:[['images'],['filename_prefix']],ImageScale:[['image'],['upscale_method','width','height','crop']],
  MaskToImage:[['mask'],[]],ImageStitch:[['image1','image2'],['direction','match_image_size','spacing_width','spacing_color']],
  ImageToMask:[['image'],['channel']],ImageGrid:[['images'],['columns','cell_width','cell_height','padding']]
};
const staging=process.argv.length===3&&process.argv[2]==='--staging';
assert(process.argv.length===2||staging);
const expected=['air','meringue','vela','pli','pli-clasp','orelle','vyra-cherry','vyra-peach','vyra-sleeve','pli-motion'].sort();
const folder=new URL('../canvas/',import.meta.url);
const files=fs.readdirSync(folder).sort();
assert(files.includes('README.md'));
const selected=files.filter(p=>p.endsWith('.json')).map(p=>p.slice(0,-5)).sort();
assert.equal(files.length,selected.length+1);
assert(selected.includes('air')&&selected.includes('meringue'));
if(!staging)assert.deepEqual(selected,expected);
for(const key of selected){
  assert(expected.includes(key));
  const filename='canvas/'+key+'.json',source=read(filename),sheet=JSON.parse(source);
  const api=JSON.parse(read((key==='pli-motion'?'sequence/pli':'evidence/'+key)+'/graph-api.json'));
  assert.equal(sheet.version,.4);assert(!/\/workspace\/|\/tmp\/|file:\/\/|https?:|C:\\Users\\/.test(source));
  assert.equal(sheet.nodes.length,Object.keys(api).length);
  assert.equal(sheet.last_link_id,sheet.links.length);
  assert.equal(sheet.last_node_id,sheet.nodes.length);
  assert.equal(new Set(sheet.links.map(x=>x[0])).size,sheet.links.length);
  const graph={},used=[];
  for(const node of sheet.nodes){
    const [ports,settings]=schemas[node.type];
    assert.equal(node.mode,0);assert.equal(node.properties.cnr_id,'comfy-core');
    assert.equal(node.inputs.length,ports.length);
    assert.deepEqual(node.inputs.map(p=>p.name),ports);
    const upload=node.type.startsWith('LoadImage');
    assert.equal(node.widgets_values.length,settings.length+Number(upload));
    if(upload)assert.equal(node.widgets_values.at(-1),'image');
    for(const v of [...node.size,...node.pos])assert(Number.isFinite(v)&&v>0);
    for(const prev of sheet.nodes.filter(n=>n.id<node.id)){
      const [x,y]=node.pos,[w,h]=node.size,[a,b]=prev.pos,[c,d]=prev.size;
      assert(x+w<a||a+c<x||y+h+30<b||b+d+30<y,'Canvas nodes overlap: '+node.id+' and '+prev.id);
    }
    const inputs=Object.fromEntries(settings.map((field,i)=>[field,node.widgets_values[i]]));
    for(const [index,socket] of node.inputs.entries()){
      const [id,from,slot,to,port,type]=sheet.links.find(l=>l[0]===socket.link);
      const origin=sheet.nodes.find(n=>n.id===from);
      assert(from<to&&node.id===to&&port===index);
      assert(origin.outputs[slot].links.includes(id)&&origin.outputs[slot].type===type&&socket.type===type);
      inputs[socket.name]=[String(from),slot];used.push(id);
    }
    graph[node.id]={class_type:node.type,inputs,_meta:{title:node.title}};
  }
  assert.deepEqual(used.sort((a,b)=>a-b),sheet.links.map(l=>l[0]).sort((a,b)=>a-b));
  assert.deepEqual(graph,api,'Editable graph changed the measured request: '+key);
  const route=key==='pli-motion'?'case-pli.html':'workflow.html';
  assert(read(route).includes('href="'+filename+'"'));
}
console.log((staging?'STAGING ONLY':'PASS')+': '+selected.length+' editable canvases match the measured requests, including all sockets, links, literal inputs and node titles.');
