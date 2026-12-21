export const fmt=(x,d=2)=>x==null?'—':x.toLocaleString('fr-FR',{maximumFractionDigits:d});
const sum=v=>v.reduce((a,b)=>a+b,0);
const err=v=>v.toExponential(2);
export const labels={
  conversion:['Conversion','%'], recovery:['Cu dans l’hydrate / Cu entrant','%'], purity:['Pureté théorique','%'],
  moisture:['Humidité libre','%'], annual:['Produit annuel','t/an'],hydrateAnnual:['Hydrate annuel','t/an'],
  crystals:['Hydrate formé','kg/h'],washed:['Après redissolution','kg/h'],lost:['Hydrate dissous','kg/h'],
  evaporated:['Eau évaporée','kg/h'], residual:['Cu résiduel','kg/h'],target:['Cible Cu résiduel','kg/h'],
  product:['Produit brut','kg/h'], drying:['Eau au séchage','kg/h'],concentrate:['Concentrat','kg/h'],
  concentration:['Cu concentré estimé','g/L'], latent:['Puissance latente EV','kW'],heating:['Apport thermique','kW'],
  cooling:['Chaleur retirée par seconde','kW'], specific:['Besoin thermique spécifique','kWh/kg produit'],
  annualHeat:['Chaleur annuelle apportée','kWh/an'],boiling:['Ébullition eau pure','°C'],
  residence:['Séjour TK-101','h'],size:['Volume utile CR estimé','m³'],waste:['Eaux mères + filtrat','kg/h']};
export const value=(r,k)=>labels[k][0]+' · '+fmt(r.metrics[k],3)+' '+labels[k][1];
const cells=(m,keys)=>'<div class="values">'+keys.map(k=>'<div>'+labels[k][0]+'<strong>'+fmt(m[k],3)+' '+labels[k][1]+'</strong></div>').join('')+'</div>';
function table(head,rows){
  return '<div class="scroll"><table><thead><tr>'+head.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+
    rows.map(row=>'<tr>'+row.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
}
export const equations=String.raw`
<p>Débits massiques en kg/h, masses molaires en kg/kmol. Débits thermiques en kW avec Cp en kJ/(kg·K).</p>
\[\mathrm{CuSO_4+5H_2O\rightarrow CuSO_4\cdot5H_2O}\]
\[r=16.2/469.1,\quad n=\min\left(\max(0,(m_{Cu}-r m_{H_2SO_4})/63.546),m_{eau}/(5\times18.01528)\right)\]
\[m_h=n(159.609+5\times18.01528),\quad X=159.609n/m_{CuSO_4}\]
\[R=\frac{63.546\,m_{h,produit}}{249.6854\,m_{Cu,entrée}},\quad w_h=m_{h,produit}/m_{produit}\]
\[P_s=\dot m c_p\Delta T/3600,\quad P_{lat}=\dot m_v L_v/3600,\quad P_{pompe}=Q_{m^3/h}\Delta p_{bar}/(36\eta)\]`;
export function render(r,species,panes){
  const s=r.streams,m=r.metrics,p=r.params,b=r.balances;
  const notes='<p class="notice">'+r.notes.join(' ')+'</p>';
  panes[0].innerHTML=table(['Flux','Origine → Destination','Phase','kg/h','≈ m³/h','°C','bar abs.',...species,'Eau liée','Cu (kg/h)','Fe (kg/h)','Base du volume'],
    Object.entries(s).map(([k,a])=>[k,a.src+' → '+a.dst,a.phase,fmt(a.mass),fmt(a.volume,4),fmt(a.t),fmt(a.p,3),
      ...a.v.map((v,i)=>fmt(v)+' · '+fmt(a.fractions[i]==null?null:100*a.fractions[i],3)+' %'),fmt(a.bound),fmt(a.elements.Cu,4),fmt(a.elements.Fe,4),a.basis]))+
    '<p>Espèces en kg/h et % massique. Eau liée incluse dans l’hydrate. Tiret = donnée inconnue ou fraction indéfinie. TK, W et AIR sont auxiliaires.</p>';
  panes[2].innerHTML='<h2>Fermeture · kg/h</h2>'+table(['Périmètre','Entrées','Sorties',...Object.keys(b.Global.errors)],
    ['Global',...Object.keys(b).filter(k=>k!=='Global')].map(k=>[k,fmt(sum(b[k].inlet)),fmt(sum(b[k].outlet)),...Object.values(b[k].errors).map(err)]))+
    '<p>Écarts = entrée + formation nette − sortie. Eau liée comptée dans l’hydrate.</p>'+
    table(['Équipement / espèce','Entrée kg/h','Sortie kg/h','Formation nette kg/h'],Object.entries(b).flatMap(([k,a])=>species.map((sp,i)=>[k+' · '+sp,fmt(a.inlet[i],5),fmt(a.outlet[i],5),fmt(a.outlet[i]-a.inlet[i],5)])));
  panes[3].innerHTML=cells(m,['latent','heating','cooling','specific','annualHeat'])+
    table(['Équipement','Nature','Puissance signée (kW)','Énergie (kWh/an)'],Object.entries(r.power).map(([k,v])=>[k,k.startsWith('P-')?'Arbre':'Thermique',fmt(v,5),fmt(v*p.hours)]))+
    '<p>Apport positif, retrait négatif. Besoin spécifique sur produit brut, hors pompes. EV inclut le sensible. D-101 limité au latent. Pas de chaleur de cristallisation ou dissolution, de pertes ni de récupération thermique.</p>';
  panes[4].innerHTML=notes+cells(m,['boiling','target','residual','concentration'])+
    '<p>Rapport massique local 16,2/469,1. Aucun calcul d’activité ou de solubilité. Eau pure par Antoine (NIST, 334–363 K), sans élévation ébullioscopique. Cp solution supposé '+fmt(p.cp)+' et eau 4,18 kJ/(kg·K). Latent constant 2 300 kJ/kg. Densité liquide supposée '+fmt(p.rho)+' kg/m³. Vapeur idéale. Pressions absolues, pertes limitées aux échangeurs renseignés.</p>'+
    '<p>Cu, Fe et acide de l’étude. Débit et densité hypothétiques. Sels recalés sur les masses nominales arrondies. Fer soluble, sans précipitation sélective.</p>';
  panes[5].innerHTML=cells(m,['residence','size'])+'<p>Cuve : V/Q. Cristalliseur : débit volumique estimé du concentrat × séjour. Hors volume de garde et effets de suspension.</p>';
  panes[6].innerHTML=equations+notes;
  panes[7].innerHTML=cells(m,['product','annual','hydrateAnnual','conversion','recovery','purity','moisture','crystals','washed','lost','drying','evaporated','concentrate','waste'])+notes;
}
export function download(r,species){
  const rows=[['Flux','Origine','Destination','Phase','kg/h','m³/h','°C','bar abs.',...species.map(k=>k+' kg/h'),...species.map(k=>k+' fraction'), 'Eau liée kg/h','Cu kg/h','Fe kg/h','Base volume']];
  for(const [k,s] of Object.entries(r.streams))if(/^K\d\d$/.test(k))
    rows.push([k,s.src,s.dst,s.phase,s.mass,s.volume,s.t,s.p,...s.v,...s.fractions,s.bound,s.elements.Cu,s.elements.Fe,s.basis]);
  const csv=rows.map(row=>row.map(v=>typeof v==='number'?String(v).replace('.',','):v).join(';')).join('\r\n');
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob(['\ufeff',csv],{type:'text/csv;charset=utf-8'}));
  a.download='CuCrystal-A-K01-K19.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
}
