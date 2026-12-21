import {cat,indicators,detail,block,massSection,heat,thermo,sizing,validation} from './results.js';
import {simulation,search,sankey,energy} from './plots.js';

const $=id=>document.getElementById(id);
const form=$('settings'),buttons=[...document.querySelectorAll('nav button')];
let current=cat.reference, page='plant', scope='Global', unit='CRY-1';
let selector, math, disposeLab, ticket=0, delay, timer;
function mathjax(el){
  math??=new Promise((resolve,reject)=>{
    window.MathJax={startup:{typeset:false}};
    const tag=document.createElement('script');
    tag.src='/static/vendor/mathjax/tex-svg.js';
    tag.onload=()=>resolve(MathJax.startup.promise);tag.onerror=reject;document.head.append(tag);
  });
  math=math.then(()=>MathJax.typesetPromise([el]));
}
function toast(msg){
  const n=$('notice');
  (document.fullscreenElement||document.body).append(n);
  n.textContent=msg;n.hidden=false;clearTimeout(timer);timer=setTimeout(()=>n.hidden=true,4200);
}
function status(error=''){
  document.body.classList.toggle('invalid',!!error);
  $('warning').textContent=error||current.notes.join(' ');
  $('warning').hidden=!$('warning').textContent;
  for(const id of ['save','csv','pdf'])$(id).disabled=!!error;
  if(error)$('detail').hidden=true;
}
function show(id){
  unit=id;
  const article=$('detail').querySelector('article');
  window.MathJax?.typesetClear?.([article]);
  article.innerHTML=detail(id,current);
  $('detail').hidden=false;mathjax(article);
}
function render(){
  const view=$('results');
  disposeLab?.();disposeLab=null;
  window.MathJax?.typesetClear?.([view]);
  const editing=['intel','sim'].includes(page);
  $('work').hidden=page==='plant';$('plant').hidden=page!=='plant';
  form.hidden=!editing;$('work').classList.toggle('with-form',editing);
  const selected=buttons.find(b=>b.dataset.page===page);
  buttons.forEach(b=>b.classList.toggle('active',b===selected));
  $('heading').textContent=selected.textContent;
  $('crumb').textContent=page==='plant'?'CuSO₄·5H₂O   /   Cristallisation directe':'Digital Industrial Twin   /   '+String(buttons.indexOf(selected)+1).padStart(2,'0');
  $('mode').textContent=current.params.mode==='imposed'?'Rendement imposé':'Calibré à 25 °C';
  $('kpis').innerHTML=indicators(current);
  lucide.createIcons();
  view.innerHTML='';
  if(page==='plant'){if(!$('detail').hidden)show(unit);return}
  if(editing)view.innerHTML=simulation(current,page==='intel');
  if(page==='intel')search(current,v=>{form.elements.evap.value=v;recalculate()}).catch(()=>toast('Recherche indisponible.'));
  if(page==='mass'){
    view.innerHTML=massSection(current,scope);
    $('scope').onchange=()=>{scope=$('scope').value;render()};
    sankey(current);
  }
  if(page==='heat'){view.innerHTML=heat(current);energy(current)}
  if(page==='thermo')view.innerHTML=thermo(current);
  if(page==='size')view.innerHTML=sizing(current,unit);
  if(page==='check')view.innerHTML=validation(current);
  if(page==='lab'){
    view.innerHTML=block('Microscopie illustrative · CuSO₄·5H₂O',$('labTemplate').innerHTML)+thermo(current);
    const host=view.firstElementChild;
    import('./lab.js').then(({microscope})=>{if(host.isConnected)disposeLab=microscope(host)}).catch(()=>toast('Le laboratoire nécessite WebGL.'));
  }
  if(view.querySelector('.formula'))mathjax(view);
}
function navigate(next){
  if(page==='plant'&&next!=='plant'){
    if(document.fullscreenElement)document.exitFullscreen();
    $('close').click();
  }
  page=next;render();window.scrollTo(0,0);
}
buttons.forEach(b=>b.onclick=()=>navigate(b.dataset.page));
$('mode').onclick=()=>navigate('sim');
document.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(b?.dataset.unit){
    unit=b.dataset.unit;
    if(page==='size')render();else navigate('size');
    $('sheet').scrollIntoView({block:'center'});
  }
  if(b?.dataset.balance){scope=b.dataset.balance;navigate('mass')}
});
function setForm(p){
  for(const [k,v] of Object.entries(p))form.elements[k].value=v;
  form.elements.yieldPct.disabled=p.mode!=='imposed';
}
async function post(action,params){
  const res=await fetch('/api/'+action,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(params)});
  if(!res.ok)throw Error((await res.json()).error||'Échec du calcul.');
  return res;
}
function recalculate(){
  const n=++ticket;clearTimeout(delay);
  form.elements.yieldPct.disabled=form.elements.mode.value!=='imposed';
  const data=Object.fromEntries(Object.keys(cat.defaults).map(k=>[k,k==='mode'?form.elements.mode.value:form.elements[k].valueAsNumber]));
  status('Calcul en cours…');
  delay=setTimeout(async()=>{
    try{
      const result=await (await post('a',data)).json();
      if(ticket!==n)return;
      current=result;selector?.update(current);status();render();
    }catch(error){if(ticket===n)status(error.message+' Résultats suspendus.')}
  },230);
}
form.oninput=recalculate;form.onsubmit=e=>e.preventDefault();
function restore(){
  ++ticket;clearTimeout(delay);current=cat.reference;setForm(current.params);status();selector?.update(current);render();toast('Paramètres de référence restaurés.');
}
form.onreset=e=>{e.preventDefault();restore()};
$('restore').onclick=restore;
function download(blob,ext){
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='CuCrystal.'+ext;a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),4000);
}
for(const ext of ['pdf','csv'])$(ext).onclick=async()=>{
  try{download(await (await post(ext,current.params)).blob(),ext)}
  catch(error){toast(error.message)}
};
$('save').onclick=()=>download(new Blob([JSON.stringify(current.params,null,2)],{type:'application/json'}),'json');
$('open').onclick=()=>$('file').click();
$('file').onchange=async()=>{
  const file=$('file').files[0];$('file').value='';
  if(!file)return;
  try{
    if(file.size>64000)throw Error();
    const params=JSON.parse(await file.text());
    if(!Object.keys(cat.defaults).every(k=>Object.hasOwn(params,k)))throw Error();
    const result=await (await post('a',params)).json();
    ++ticket;clearTimeout(delay);current=result;setForm(current.params);status();selector?.update(current);render();
    toast('Configuration chargée.');
  }catch{toast('Configuration invalide. Données conservées.')}
};
setForm(current.params);render();status();
import('./scene.js').then(({mount})=>{
  selector=mount(cat.layout,current.streams,show);selector.update(current);
}).catch(error=>{
  console.error(error);$('scene').innerHTML='<p style="padding:90px 20px">WebGL indisponible. Les calculs et les fiches restent accessibles.</p>';
});
