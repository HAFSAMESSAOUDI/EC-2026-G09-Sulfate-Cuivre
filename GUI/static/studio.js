import {fmt,render,download,value} from './results.js';
import {graphs} from './plots.js';

const $=id=>document.getElementById(id);
lucide.createIcons();
const form=$('settings'), tabs=[...document.querySelectorAll('.tabs button')];
const panes=[...document.querySelectorAll('.pane')];
const [units,species]=JSON.parse($('data')?.textContent||'[{},[]]');
let current, active=0, select=showDetail, sceneReady=false, version=0, timer, math;
const report=text=>document.querySelector('[role=status]').textContent=text;
function typeset(el){
  math??=new Promise(resolve=>{
    const script=document.createElement('script');
    window.MathJax={startup:{typeset:false}};
    script.src='/static/vendor/mathjax/tex-svg.js';
    script.onload=()=>resolve(MathJax.startup.promise);
    document.head.append(script);
  });
  math.then(()=>MathJax.typesetPromise([el]));
}
function extra(){
  if(!current)return;
  if(active===6) typeset(panes[6]);
  if(active===8) graphs(current);
}
if(document.querySelector('.comparison'))graphs(null);
tabs.forEach((tab,i)=>tab.onclick=()=>{
  active=i;
  tabs.forEach((b,k)=>{
    b.classList.toggle('active',k===i);
    panes[k].hidden=k!==i;
  });
  extra();
});
tabs[0]?.click();
document.querySelectorAll('details').forEach(section=>{
  section.ontoggle=()=>{
    if(section.open) section.parentElement.scrollTop=section.offsetTop-section.parentElement.firstElementChild.offsetTop;
  };
});

function application(id,r){
  const p=r.params,s=r.streams,m=r.metrics,f=fmt;
  const examples={
    'TK-101':f(p.tank)+' / '+f(p.volume)+' = '+f(m.residence)+' h',
    'V-101':f(s.K03.p)+' − '+f(p.vac)+' = '+f(s.K03.p-p.vac)+' bar',
    'EV-101':f(p.evap)+' × 2 300 / 3 600 = '+f(m.latent)+' kW',
    'V-102':f(s.K05.mass)+' − '+f(p.evap)+' = '+f(m.concentrate)+' kg/h',
    'CR-101':f(s.K10.elements.Cu)+' − '+f(m.residual)+' = '+f(s.K10.elements.Cu-m.residual)+' kg Cu/h incorporé',
    'R-102':f(s.K14.v[4])+' × '+f(p.loss)+' % = '+f(m.lost)+' kg/h',
    'D-101':f(s.K16.v[0])+' × '+f(p.dry)+' % = '+f(m.drying)+' kg/h',
  };
  const streams=Object.values(s),ins=streams.filter(a=>a.dst===id),out=streams.find(a=>a.src===id);
  if(id.startsWith('P-')) return f(ins[0].volume,4)+' × '+f(out.p-ins[0].p,3)+' / (36 × '+f(p[id==='P-101'?'eta1':'eta2']/100,4)+') = '+f(r.power[id],4)+' kW';
  if(id.startsWith('F-')){
    const i=id==='F-101'?1:2;
    return f(ins[0].v[4])+' × '+f(p['r'+i])+' % + '+f(ins[0].mass-ins[0].v[4])+' × '+f(p['l'+i])+' % = '+f(out.mass)+' kg/h';
  }
  if(id.startsWith('E-'))return f(out.mass)+' × '+(id==='E-102'?'[−2300 + 4,18 × ':f(p.cp)+' × ')+
    '('+f(out.t)+' − '+f(ins[0].t)+')'+(id==='E-102'?']':'')+' / 3600 = '+f(r.power[id])+' kW';
  return examples[id]||ins.map(a=>f(a.mass)).join(' + ')+' = '+f(out.mass)+' kg/h';
}
function showDetail(id){
  if(!current)return;
  const [name,,,,principle,keys,formula,limit,metric]=units[id],panel=$('detail');
  const article=panel.querySelector('article'),newPanel=panel.dataset.id!==id;
  panel.hidden=false; panel.dataset.id=id;
  if(newPanel){
    MathJaxClear(article);
    article.innerHTML='<h2>'+id+' · '+name+'</h2><p>'+principle+'</p><div class="edits"></div>'+
      '<div class="formula">\\('+formula+'\\)</div><div class="outputs"></div><p>'+limit+'</p>';
    for(const key of keys){
      const ref=form.elements[key],label=ref.closest('label').cloneNode(true),field=label.querySelector('input');
      field.value=ref.value;field.oninput=()=>{ref.value=field.value;queue()};
      article.querySelector('.edits').append(label);
    }
    typeset(article.querySelector('.formula'));
  }
  article.querySelectorAll('input').forEach(i=>{if(document.activeElement!==i)i.value=form.elements[i.name].value});
  const r=current;
  let html='<h3>Application numérique</h3>'+application(id,r);
  if(metric)html+='<div>'+value(r,metric)+'</div>';
  if(id in r.power)html+='<div>Puissance · '+fmt(r.power[id],4)+' kW</div>';
  for(const [k,s] of Object.entries(r.streams)){
    if(s.dst!==id&&s.src!==id)continue;
    html+='<h3>'+k+' · '+(s.dst===id?'Entrée':'Sortie')+' · '+fmt(s.mass)+' kg/h</h3>'+
      fmt(s.t)+' °C · '+fmt(s.p,3)+' bar abs. · ≈ '+fmt(s.volume,4)+' m³/h<small>'+
      species.map((sp,i)=>sp+' '+fmt(s.v[i],4)).join(' · ')+' kg/h</small>';
  }
  article.querySelector('.outputs').innerHTML=html;
}
function MathJaxClear(el){window.MathJax?.typesetClear?.([el])}
function queue(delay=240){
  const request=++version;
  clearTimeout(timer);
  $('export').disabled=true;
  document.body.classList.add('stale');
  report('Recalcul…');
  timer=setTimeout(async()=>{
    try{
      const data=Object.fromEntries([...form.querySelectorAll('input')].map(i=>[i.name,i.valueAsNumber]));
      const res=await fetch('/api/a',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
      const r=await res.json();
      if(request!==version)return;
      if(!res.ok)throw Error(r.error);
      current=r;
      MathJaxClear(panes[6]);
      render(r,species,panes);
      $('summary').textContent=fmt(r.metrics.product)+' kg/h · Cu récupéré '+fmt(r.metrics.recovery)+' %';
      if($('detail').dataset.id)showDetail($('detail').dataset.id);
      report(r.notes.length>1?r.notes.slice(1).join(' '):'Projection locale · Bilan fermé à '+fmt(Math.abs(r.balances.Global.errors.Masse),9)+' kg/h');
      document.body.classList.remove('stale');
      $('export').disabled=false;
      extra();
      if(!sceneReady){
        sceneReady=true;
        import('./scene.js').then(module=>{
          select=module.mount(units,r.streams,showDetail);select.update(current);
        }).catch(e=>{console.error(e);$('summary').textContent='WebGL indisponible · Fiches dans Équipements'});
      }
      select.update?.(r);
    }catch(e){
      if(request===version)report(e.message+' · Résultats suspendus');
    }
  },delay);
}
if($('scene')){
  form.onsubmit=e=>{e.preventDefault();queue(0)};
  form.onreset=()=>queue(0);
  form.oninput=()=>queue();
  $('export').onclick=()=>download(current,species);
  $('close').onclick=()=>{$('detail').hidden=true;delete $('detail').dataset.id};
  document.querySelectorAll('.unit').forEach(b=>b.onclick=()=>{
    select(b.dataset.unit);$('scene').scrollIntoView({block:'nearest'});
  });
  queue(0);
}else if(form)form.onsubmit=e=>e.preventDefault();
