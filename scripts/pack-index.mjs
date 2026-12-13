/* Static audit. Only structural fields are exported. No notebook cells or custom
 * node code run, and no prompts, images, model weights or credentials are published.
 * The upstream Comfy-Org templates and the adaptations are credited in the linked pack.
 */
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';

export const revision='9efd4c8ca7e3e845f6b74b2a2553f8f21ab4f756';
export const repository='https://github.com/ekkonwork/free-comfyui-colab-pack';
export const traces=[
  {slug:'qwen_image_edit_2511',title:'Qwen Image Edit 2511',nodes:26,links:40,
    paths:[[0,[162,149,147,169]],[0,[161,145,152,153,169,158]]],
    headings:[['Reference conditioning','Обработка референсов'],['Model to decode','От модели к изображению']],
    description:['Two image inputs feed a single edit graph. The reference and model paths meet at sampler 169. I switched both loaders to GGUF.','Два изображения входят в один граф правки. Ветви референсов и модели сходятся в семплере № 169. Оба загрузчика я заменил на GGUF.']},
  {slug:'flux2_klein9b_gguf',title:'FLUX.2 Klein 9B',nodes:39,links:56,
    paths:[[0,[70,63,64,65]],[1,[127,119,120,121]]],
    headings:[['Base · 9B','Base · 9B'],['Distilled · 9B','Distilled · 9B']],
    description:['Base and Distilled each have their own sampler and output. I adapted the UNet and Qwen3 loaders for GGUF in both branches.','У Base и Distilled отдельные семплеры и выходы. В обеих ветвях я адаптировал загрузчики UNet и Qwen3 под формат GGUF.']},
  {slug:'zimage_turbo_base',title:'Z-Image Turbo + Base',nodes:45,links:97,
    paths:[[0,[28,11,3,62,8]],[1,[66,70,69,96,65]]],
    headings:[['Turbo · Two samplers','Turbo · Два семплера'],['Base · Two samplers','Base · Два семплера']],
    description:['I brought two templates onto one canvas. Each keeps its own two-stage sampling chain. The numbers below stop at the VAE decoder, before detail refinement.','Я объединил два шаблона на одном холсте. У каждого сохранилась своя пара последовательно связанных семплеров. Ниже показан путь до декодера VAE, перед уточнением деталей.']}
];
export function auditPack(root){
  return traces.map(meta=>{
    const file=join(root,'workflows',meta.slug,'workflow.json');
    const raw=readFileSync(file);
    const value=raw.toString('utf8').replace(/^\uFEFF/,'');
    const rows=value.split(/\r?\n/);
    const graph=JSON.parse(value),sub=graph.definitions.subgraphs;
    let nodes=0,links=0;
    for(const canvas of [graph,...sub]){
      const ids=new Set(canvas.nodes.map(n=>n.id));
      assert.equal(ids.size,canvas.nodes.length);
      nodes+=ids.size;
      if(canvas!==graph){ids.add(canvas.inputNode.id);ids.add(canvas.outputNode.id);}
      const wires=new Set();
      for(const row of canvas.links){
        const [id,from,,to]=Array.isArray(row)?row:[row.id,row.origin_id,row.origin_slot,row.target_id];
        assert(!wires.has(id)&&ids.has(from)&&ids.has(to),meta.slug+': endpoint '+id);
        wires.add(id);links++;
      }
    }
    assert.equal(nodes,meta.nodes);assert.equal(links,meta.links);
    if(meta.slug==='qwen_image_edit_2511'){
      for(const id of [41,83]){
        assert(graph.nodes.some(n=>n.id===id&&n.type==='LoadImage'));
        assert(graph.links.some(l=>l[1]===id&&l[3]===170&&l[5]==='IMAGE'));
      }
    }
    const legs=meta.paths.map(([sheet,ids])=>{
      const g=sub[sheet];
      assert(graph.nodes.some(n=>n.type===g.id));
      return ids.map((id,i)=>{
        const node=g.nodes.find(n=>n.id===id);
        assert(node&&node.mode===0&&/^[A-Za-z0-9_]+$/.test(node.type));
        const edge=i?g.links.find(l=>l.origin_id===ids[i-1]&&l.target_id===id):null;
        if(i)assert(edge,meta.slug+': missing edge '+id);
        const line=rows.findIndex((s,j)=>s.trim()==='"type": "'+node.type+'",'&&rows[j-1]?.trim()==='"id": '+id+',');
        assert(line>0,meta.slug+': line '+id);
        return {id,type:node.type,line:line+1,via:edge?.id??null};
      });
    });
    return {slug:meta.slug,sha256:createHash('sha256').update(raw).digest('hex'),nodes,links,legs};
  });
}
