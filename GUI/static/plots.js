import {cat,f,table,block,cards} from './results.js';
let loaded;
export function plot(id,data,opts={}){
  loaded??=new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    script.src='/static/vendor/plotly.js-dist-min/plotly.min.js';
    script.onload=resolve;script.onerror=reject;document.head.append(script);
  });
  const el=document.getElementById(id);
  return loaded.then(()=>{
    if(!el?.isConnected)return;
    const axis={gridcolor:'#263d55',zerolinecolor:'#6c8199'};
    return Plotly.react(el,data,{paper_bgcolor:'#101e2f',plot_bgcolor:'#101e2f',font:{color:'#cbdfef',size:12},
      colorway:['#55d8f6','#ffac74','#5c94ff'],margin:{t:24,l:65,b:68,r:25},xaxis:{...axis},yaxis:{...axis,type:"linear"},
      legend:{orientation:'h',y:-.22},...opts},{responsive:true,displaylogo:false});
  });
}
export function sankey(r){
  const links=Object.entries(r.streams).filter(([,s])=>s.mass>0);
  const nodes=[...new Set(links.flatMap(([,s])=>[s.src,s.dst]))];
  plot('sankey',[{type:'sankey',valueformat:'.3f',valuesuffix:' kg/h',
    node:{label:nodes,color:nodes.map(n=>cat.units[n]?.[1]==='Comptable'?'#ffac74':'#59d7ef'),thickness:12,pad:24},
    link:{source:links.map(([,s])=>nodes.indexOf(s.src)),target:links.map(([,s])=>nodes.indexOf(s.dst)),
      label:links.map(([k])=>k),value:links.map(([,s])=>s.mass),
      color:links.map(([,s])=>s.v[4]?'rgba(41,139,255,.6)':'rgba(69,187,220,.31)')}}],
      {margin:{l:15,r:20,t:20,b:20},font:{size:11,color:'#efefff'}});
}
export function energy(r){
  const x=Object.keys(cat.power);
  plot('energy',[{type:'bar',x,y:x.map(k=>cat.power[k][0]),name:'Rapport · kW'},
    {type:'bar',x,y:x.map(k=>r.power[k]),name:'Python · kW'}]);
}
export function simulation(r,intel){
  const m=r.metrics,ref=cat.reference.metrics;
  const names=[['hydrate','Production d’hydrate','kg/h'],['product','Produit total','kg/h'],
    ['annual','Production annuelle d’hydrate','t/an'],['recovery','Récupération Cu','%'],['purity','Pureté apparente','%'],
    ['heat','Apport thermique','kW'],['specific','Chaleur spécifique','kWh/t'],['waste','Eaux résiduelles','kg/h'],
    ['copperLoss','Cu dans les eaux','kg/h'],['moisture','Humidité sur sec','%'],['lost','Hydrate dissous','kg/h']];
  const change=block('Effets des paramètres · Python',table(['Indicateur','Nominal','Actuel','Écart','Unité'],
    names.map(([key,name,u])=>[name,f(ref[key],4),f(m[key],4),m[key]==null?'—':f(m[key]-ref[key],5),u]))+
    '<p>Écarts en points pour les pourcentages. En mode imposé, la quantité de sel ne dépend pas de l’évaporation tant que l’eau suffit. La perte au lavage est prescrite.</p>');
  if(!intel)return block('Simulation stationnaire · 25 °C',cards([['Volume entrant',m.q,'m³/h'],['Conversion',m.conversion,'%'],['Eau liée finale',r.streams[29].bound,'kg/h'],['Condensat',m.condensate,'kg/h']])+
    '<p>Recalcul automatique. Les infobulles des champs indiquent leur origine. Modifiez les paramètres ici ou dans Process Intelligence.</p>')+change;
  return block('Recherche de compromis', '<label>Poids de la récupération <input id="weight" type="range" min="0" max="100" value="50"><b id="pct">50 %</b></label>'+
    '<p>21 points entre −10 % et +10 % d’eau évaporée. Même mode de cristallisation et autres paramètres fixes. Hydrate positif, eau disponible et trois sécheurs au maximum.</p>'+
    '<p>Score = poids × récupération normalisée − (1 − poids) × chaleur spécifique normalisée. Normalisation min–max sur les points admissibles. Une série constante contribue pour zéro.</p>'+
    '<div id="best"></div><div id="trade" class="plot"></div><small>Compromis local sous hypothèses, sans garantie industrielle. Le modèle ne prédit aucune variation cinétique.</small>')+change;
}
let preference=50;
export async function search(r,apply){
  const host=document.getElementById('best');
  const range=document.getElementById('weight');
  range.value=String(preference);
  let request=0;
  async function run(){
    preference=Number(range.value);
    const n=++request;
    document.getElementById('pct').textContent=range.value+' %';
    host.textContent='Calcul des points admissibles…';
    const res=await fetch('/api/search',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...r.params,weight:range.value/100})});
    const {rows,best,error}=await res.json();
    if(!host.isConnected||n!==request)return;
    if(!best){host.textContent=error||'Aucun point admissible dans cette plage.';return}
    host.innerHTML=cards([['Évaporation retenue',best.evap,'kg/h'],['Récupération',best.recovery,'%'],['Chaleur spécifique',best.specific,'kWh/t']])+
      '<button id="apply">Appliquer ce point · '+rows.length+' admissibles</button>';
    document.getElementById('apply').onclick=()=>apply(best.evap);
    plot('trade',[{x:rows.map(v=>v.specific),y:rows.map(v=>v.recovery),type:'scatter',mode:'lines+markers',
      text:rows.map(v=>f(v.evap)+' kg/h évaporés'),name:'Admissibles'},
      {x:[best.specific],y:[best.recovery],mode:'markers',marker:{size:13},name:'Choix'}],
      {showlegend:false,xaxis:{title:{text:'Chaleur spécifique (kWh/t)'},gridcolor:'#263d55'},yaxis:{title:{text:'Récupération (%)'},gridcolor:'#263d55'}});
  }
  range.oninput=run;await run();
}
