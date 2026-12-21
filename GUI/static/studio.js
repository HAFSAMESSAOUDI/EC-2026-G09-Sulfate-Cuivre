const $=id=>document.getElementById(id);
lucide.createIcons();
const settings=$('settings');
document.querySelectorAll('details').forEach(section=>{
  section.ontoggle=()=>{
    if(section.open) section.parentElement.scrollTop=section.offsetTop-section.parentElement.firstElementChild.offsetTop;
  };
});
function report(message){document.querySelector('[role=status]').textContent=message}
function refreshDetail(){
  const id=$('detail')?.dataset.id;
  if(id) showDetail(id);
}
if(settings){
  settings.onsubmit=e=>{e.preventDefault();report('Simulation indisponible · Moteur à intégrer')};
  settings.onreset=()=>{report('Paramètres réinitialisés · Calculs indisponibles');setTimeout(refreshDetail)};
  settings.oninput=()=>{report('Calculs indisponibles · Moteur à intégrer');refreshDetail()};
  $('export').onclick=()=>report('Export indisponible · Aucun résultat calculé');
}
const scripts={};
function load(name){
  return scripts[name]??=new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    script.src='/static/vendor/'+name; script.onload=resolve; script.onerror=reject;
    document.head.append(script);
  });
}
async function charts(){
  await load('plotly.js-basic-dist-min/plotly-basic.min.js');
  document.querySelectorAll('.chart').forEach(el=>{
    if(el.data) return Plotly.Plots.resize(el);
    Plotly.newPlot(el,[],{
      title:{text:el.dataset.title,font:{size:14}},paper_bgcolor:'transparent',
      plot_bgcolor:'transparent',font:{color:'#bbd0e8'},margin:{t:45,b:20,l:20,r:20},
      xaxis:{visible:false},yaxis:{visible:false},
      annotations:[{text:'En attente des calculs',showarrow:false,xref:'paper',yref:'paper',x:.5,y:.5}]
    },{responsive:true,displayModeBar:false,staticPlot:true});
  });
}
if(document.querySelector('.comparison')) charts();
const tabs=[...document.querySelectorAll('.tabs button')];
tabs.forEach((tab,i)=>tab.onclick=()=>{
  tabs.forEach((b,k)=>{
    b.classList.toggle('active',k===i);
    document.querySelectorAll('.pane')[k].hidden=k!==i;
  });
  if(document.querySelector('.pane:not([hidden]) .chart')) charts();
  if(tab.textContent==='Équations' && $('scene')) load('mathjax/tex-svg.js');
});
tabs[0]?.click();

const [units,streams]=JSON.parse($('data')?.textContent||'[{},[]]');
function showDetail(id){
  const [name,,,,description,fields,calc]=units[id];
  const panel=$('detail');
  panel.hidden=false;
  panel.dataset.id=id;
  const article=panel.querySelector('article');
  article.replaceChildren();
  function line(tag,text){
    const el=document.createElement(tag);
    el.textContent=text; article.append(el);
  }
  line('h2',id+' · '+name);
  line('p',description);
  line('h3','Paramètres opératoires');
  for(const key of fields){
    const input=settings.elements[key], label=input.closest('label');
    line('div',label.firstElementChild.textContent+' · '+(input.value||'—')+' '+input.parentNode.textContent.trim());
  }
  if(!fields.length) line('div','À définir');
  line('h3','Flux associés');
  streams.forEach(([a,b,kind],i)=>{
    if(a===id||b===id) line('div','S-'+String(i+1).padStart(2,'0')+' · '+a+' → '+b+' · '+kind);
  });
  line('h3','Calcul à intégrer');
  line('div',calc);
}
if($('scene')){
  let select=showDetail;
  $('close').onclick=()=>{$('detail').hidden=true;delete $('detail').dataset.id};
  document.querySelectorAll('.unit').forEach(b=>b.onclick=()=>{
    select(b.dataset.unit);$('scene').scrollIntoView({block:'nearest'});
  });
  import('./scene.js').then(module=>{select=module.mount(units,streams,showDetail)}).catch(error=>{
    console.error(error);
    $('scene').innerHTML='<p style="margin-top:160px">Vue 3D indisponible. Vérifiez WebGL et les dépendances locales.</p>';
  });
}
