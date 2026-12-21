let ready;
const cyan='#52cbff',orange='#ff985d',green='#26d8b9';
const names=['Flux (kg/h) · C condensat · P produit · R rejet · V eau de séchage','Cuivre sortant · kg/h','Température · °C','Pression absolue · bar',
  'Puissances · kW (+ apport, − retrait)','Alimentation et produit · kg/h','Performances · %'];

export async function graphs(r){
  ready??=new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    script.src='/static/vendor/plotly.js-dist-min/plotly.min.js';
    script.onload=resolve;script.onerror=reject;document.head.append(script);
  });
  await ready;
  const host=document.getElementById('plots');
  if(!r){
    document.querySelectorAll('.chart').forEach(el=>Plotly.react(el,[],layout(el.dataset.title,{
      annotations:[{text:'En attente des calculs',showarrow:false,xref:'paper',yref:'paper',x:.5,y:.5}],
      xaxis:{visible:false},yaxis:{visible:false}}),config));
    return;
  }
  if(!host.children.length) host.innerHTML=names.map(()=>'<div class="plot"></div>').join('');
  const s=r.streams, m=r.metrics, links=Object.values(s).filter(a=>a.mass>0);
  const nodes=[...new Set(links.flatMap(a=>[a.src,a.dst]))];
  const plot=(i,data,opts={})=>Plotly.react(host.children[i],data,layout(names[i],opts),config);
  plot(0,[{type:'sankey',orientation:'h',valueformat:'.2f',
    node:{label:nodes.map(n=>({Produit:'P',Rejet:'R','Eau extraite':'V',Condensat:'C'})[n]||n),customdata:nodes,hovertemplate:'%{customdata} · %{value} kg/h<extra></extra>',color:cyan,thickness:10,pad:18},
    link:{source:links.map(a=>nodes.indexOf(a.src)),target:links.map(a=>nodes.indexOf(a.dst)),
      value:links.map(a=>a.mass),color:'rgba(60,158,241,.35)'}}],{margin:{l:18,r:18,t:52,b:18}});
  const bar=(x,y,color=cyan)=>({x,y,type:'bar',marker:{color}});
  plot(1,[bar(['Hydrate','Liquide du produit','Rejet'],[s.K18.elements.Cu-s.K18.v[1]*63.546/159.609,s.K18.v[1]*63.546/159.609,s.K19.elements.Cu],[cyan,orange,green])]);
  const line=['K01','K02','K03','K04','K05','K08','K09','K10','K11','K12','K14','K15','K16','K18'];
  for(const [i,k] of ['t','p'].entries()){
    const trace=(keys,name,color)=>({type:'scatter',mode:'lines+markers',name,x:keys,y:keys.map(id=>s[id][k]),line:{color}});
    plot(i+2,[trace(line,'Procédé',cyan),trace(['K05','K06','K07'],'Condenseur',orange)],
      {xaxis:{gridcolor:'#1b3045',categoryorder:'category ascending',tickangle:-55}});
  }
  const power=Object.values(r.power);
  plot(4,[bar(Object.keys(r.power),power,power.map(v=>v<0?cyan:orange))]);
  plot(5,['K01','K18'].map((k,i)=>({...bar(['Total','Cu','Fe','Eau libre','Hydrate'],[s[k].mass,s[k].elements.Cu,s[k].elements.Fe,s[k].v[0],s[k].v[4]],i?green:cyan),name:k})));
  plot(6,[bar(['Conversion','Récupération','Pureté'],[m.conversion,m.recovery,m.purity],[cyan,orange,green])],{yaxis:{range:[0,100]}});
}
const config={responsive:true,displaylogo:false,displayModeBar:'hover'};
function layout(title,opts){
  return {title:{text:title,font:{size:14}},font:{color:'#c9d9ef',size:11},paper_bgcolor:'#0b1727',
    plot_bgcolor:'#0b1727',margin:{t:52,l:55,b:65,r:20},legend:{orientation:'h',y:-.25},
    xaxis:{gridcolor:'#233651'},yaxis:{gridcolor:'#233651'},...opts};
}
