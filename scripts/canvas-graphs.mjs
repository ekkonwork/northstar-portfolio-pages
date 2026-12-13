/* Editable companions to measured API submissions, not additional execution logs.
 * Socket order, widget order and output names were read from the pinned local
 * ComfyUI 0.48.0 /object_info definitions, never inferred from wire positions.
 */
const schema={
  LoadImage:{"inputs":[],"widgets":[["image","COMBO"]],"outputs":[["IMAGE","IMAGE"],["MASK","MASK"]]},
  LoadImageMask:{"inputs":[],"widgets":[["image","COMBO"],["channel","COMBO"]],"outputs":[["MASK","MASK"]]},
  ImageCompositeMasked:{"inputs":[["destination","IMAGE"],["source","IMAGE"],["mask","MASK"]],"widgets":[["x","INT"],["y","INT"],["resize_source","BOOLEAN"]],"outputs":[["IMAGE","IMAGE"]]},
  SaveImage:{"inputs":[["images","IMAGE"]],"widgets":[["filename_prefix","STRING"]],"outputs":[["images","IMAGE"]]},
  ImageScale:{"inputs":[["image","IMAGE"]],"widgets":[["upscale_method","COMBO"],["width","INT"],["height","INT"],["crop","COMBO"]],"outputs":[["IMAGE","IMAGE"]]},
  MaskToImage:{"inputs":[["mask","MASK"]],"widgets":[],"outputs":[["IMAGE","IMAGE"]]},
  ImageStitch:{"inputs":[["image1","IMAGE"],["image2","IMAGE"]],"widgets":[["direction","COMBO"],["match_image_size","BOOLEAN"],["spacing_width","INT"],["spacing_color","COMBO"]],"outputs":[["IMAGE","IMAGE"]]},
  ImageToMask:{"inputs":[["image","IMAGE"]],"widgets":[["channel","COMBO"]],"outputs":[["MASK","MASK"]]},
  ImageGrid:{"inputs":[["images","IMAGE"]],"widgets":[["columns","INT"],["cell_width","INT"],["cell_height","INT"],["padding","INT"]],"outputs":[["images","IMAGE"]]},
};
const still={
  1:[64,72,365,320],2:[64,508,365,320],3:[64,944,365,320],
  4:[543,508,326,192],5:[982,72,366,325],6:[982,536,324,169],7:[1420,460,366,325],
  8:[543,1052,288,92],9:[982,876,324,168],10:[982,1152,324,168],11:[982,1428,324,168],
  12:[1420,946,331,184],13:[1872,1242,331,184],14:[2320,1166,375,325]
};
const batch={
  1:[64,72,365,320],2:[64,508,365,320],3:[64,944,365,320],7:[64,1380,365,320],
  4:[530,1041,314,108],5:[960,478,324,182],6:[1410,411,370,330],
  8:[1410,90,320,174],9:[1908,72,374,284],
  10:[1410,901,320,174],11:[1908,796,374,284],
  12:[1410,1244,320,174],13:[1908,1150,374,284],
  14:[1410,1600,320,174],15:[1908,1502,374,284]
};
export function canvasWorkflow(graph,sequence=false){
  const coords=sequence?batch:still;
  const ids=Object.keys(graph).map(Number).sort((a,b)=>a-b);
  if(ids.length!==(sequence?15:14)||ids.some((v,i)=>v!==i+1))throw Error('Unexpected shape of the submitted graph');
  const links=[];
  const nodes=ids.map((n,order)=>{
    const {class_type:type,inputs:params,_meta}=graph[n];
    const fields=schema[type];
    if(!fields)throw Error('Unapproved canvas node: '+type);
    const [x,y,w,h]=coords[n];
    const inputs=fields.inputs.map(([name,kind],port)=>{
      const [from,slot]=params[name];
      const origin=schema[graph[from].class_type];
      if(!(Number(from)<n&&slot===0&&origin.outputs[slot][1]===kind))throw Error('Wire mismatch: '+n);
      const link=links.length+1;
      links.push([link,Number(from),slot,n,port,kind]);
      return {name,type:kind,link};
    });
    const outputs=fields.outputs.map(([name,kind],slot_index)=>({name,type:kind,links:[],slot_index}));
    const widgets_values=fields.widgets.map(([name])=>params[name]);
    if(widgets_values.some(v=>!['boolean','string','number'].includes(typeof v)))throw Error('Unknown widget on '+type);
    if(type==='LoadImage'||type==='LoadImageMask')widgets_values.push('image');
    const ink=type==='SaveImage'?['#583d25','#332719']:type.includes('Mask')?['#513041','#2d1f2c']:['#1b4848','#182e33'];
    return {id:n,type,pos:[x,y],size:[w,h],flags:{},order,mode:0,inputs,outputs,
      title:_meta.title,properties:{'Node name for S&R':type,cnr_id:'comfy-core',ver:'0.48.0'},
      widgets_values,color:ink[0],bgcolor:ink[1]};
  });
  for(const [id,n,slot] of links)nodes[n-1].outputs[slot].links.push(id);
  for(const node of nodes)for(const outlet of node.outputs)if(!outlet.links.length)outlet.links=null;
  return {last_node_id:nodes.length,last_link_id:links.length,nodes,links,groups:[],config:{},
    extra:{ds:{scale:sequence?.392:.435,offset:[75,88]}},version:.4};
}

export function companionSheets({lab,sequence,read,write}){
  for(const item of lab){
    const sheet=canvasWorkflow(JSON.parse(item.graph));
    write('canvas/'+item.id+'.json',JSON.stringify(sheet,null,2));
  }
  if(sequence){
    const sheet=canvasWorkflow(JSON.parse(read('sequence/pli/graph-api.json')),true);
    write('canvas/pli-motion.json',JSON.stringify(sheet,null,2));
  }
}
