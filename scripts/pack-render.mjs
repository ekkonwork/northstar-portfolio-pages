/* A short map of recorded links, not a reconstruction or a model-execution claim. */
import {readFileSync} from 'node:fs';
import {repository,revision,traces} from './pack-index.mjs';
const catalog=JSON.parse(readFileSync(new URL('./pack-topology.json',import.meta.url),'utf8'));
export function sourcePaths({tr,tag,esc,label,link}){
  const entry=(item,index)=>{
    const source=catalog[index];
    if(item.slug!==source.slug||source.nodes!==item.nodes||source.links!==item.links)throw Error('Refresh source audit: '+item.slug);
    const file=repository+'/blob/'+revision+'/workflows/'+item.slug+'/workflow.json';
    const branch=(steps,i)=>`<div class="code-branch">
      <h4>${tr(item.headings[i])}</h4>
      <ol>${steps.map(step=>`<li>
        <a href="${esc(file)}#L${step.line}" data-no-campaign ${label(
          'View node '+step.id+', '+step.type+', line '+step.line+' on GitHub',
          'Открыть узел '+step.id+', '+step.type+', строка '+step.line+' на GitHub')}>
          <span class="code-node-id">${step.id}</span>
          <code>${esc(step.type)}</code>
          <span class="code-line" aria-hidden="true">L${step.line} ↗</span>
        </a>
      </li>`).join('')}</ol>
    </div>`;
    return `<details name="source-trace" data-trace-entry="${item.slug}">
      <summary><span>${esc(item.title)}</span>
        <small>${tr([item.nodes+' nodes · '+item.links+' links',item.nodes+' узлов · '+item.links+' связей'])}</small>
        <span class="expand-source" aria-hidden="true"></span>
      </summary>
      <div class="source-body">
        <p>${tr(item.description)}</p>
        <div class="code-columns">${source.legs.map(branch).join('')}</div>
        <div class="source-citations">
          ${link(file,['Source JSON','Исходный JSON'],'text-link','data-no-campaign')}
          ${link(repository+'/blob/'+revision+'/notebooks/'+item.slug+'/comfy_'+item.slug+'.ipynb',['Colab notebook','Блокнот Colab'],'text-link','data-no-campaign')}
          <code>SHA-256 · ${source.sha256.slice(0,12)}…</code>
        </div>
      </div>
    </details>`;
  };
  return `<section class="wrap pack-traces" id="code-map">
    ${tag('Source review · No model run','Анализ кода · Без запуска моделей')}
    <h3>${tr('Inside three generation graphs','Как устроены три графа генерации')}</h3>
    <p>${tr('These are my adaptations of Comfy-Org templates. Open a row to trace two paths through the JSON. Each node links to its source line. File totals include notes, bypassed nodes and nested graphs.','Это мои адаптации шаблонов Comfy-Org. Раскройте строку, чтобы проследить два пути в графе. Каждый узел ведёт к строке JSON. В общие числа входят заметки, отключённые узлы и подграфы.')}</p>
    ${traces.map(entry).join('\n')}
  </section>`;
}
