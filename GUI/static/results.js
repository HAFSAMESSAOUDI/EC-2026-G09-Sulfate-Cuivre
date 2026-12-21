export const cat=JSON.parse(document.querySelector('#catalog').textContent);
export const f=(x,n=3)=>x==null||!Number.isFinite(x)?'—':x.toLocaleString('fr-FR',{maximumFractionDigits:n});
const exp=x=>x.toExponential(2);
const sum=v=>v.reduce((a,b)=>a+b,0);
export const block=(title,content)=>'<section class="panel block"><h2>'+title+'</h2>'+content+'</section>';
export const cards=items=>'<div class="cards">'+items.map(([key,v,u='',d=3])=>'<div>'+key+'<b>'+f(v,d)+' '+u+'</b></div>').join('')+'</div>';
export const table=(head,rows)=>'<div class="scroll"><table><thead><tr>'+head.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const eq=s=>'<div class="formula">\\('+s+'\\)</div>';
const link=id=>'<button data-unit="'+id+'">'+id+'</button>';
const plot=id=>'<div class="plot" id="'+id+'"></div>';
const tap=(k,r)=>Object.entries(r.streams).filter(([,s])=>s.src===k||s.dst===k);

export function indicators(r){
  const m=r.metrics;
  return [['gem','Pentahydrate',m.hydrate,'kg/h','Réf. 1 516,23 kg/h'],
    ['circle-gauge','Récupération Cu',m.recovery,'%','Réf. 85,75 %'],
    ['droplets','Pureté apparente',m.purity,'%','Réf. 99,82 %'],
    ['zap','Besoin thermique',m.specific,'kWh/t','Réf. ≈ 3 000 kWh/t']].map(([icon,name,val,u,note])=>
    '<div class="stat"><div>'+name+'<i data-lucide="'+icon+'"></i></div><strong>'+f(val,2)+'</strong><small>'+u+'</small><footer>Python · '+note+'</footer></div>').join('');
}

export function detail(id,r){
  const [name,type,principle,formula,limit]=cat.units[id],m=r.metrics,s=r.streams,p=r.params;
  const application={
    'P-101':f(m.q)+' × 0,987 / (36 × 0,75) = '+f(m.q*.987/27)+' kW hydrauliques corrigés du rendement',
    'E-101':'A = '+f(r.power[id])+' / (U ΔTlm) m² pour U en kW/(m²·K)',
    'V-101':'1,90 − 0,60 = 1,30 bar',
    'HT-2':f(p.evap)+' × 2 300 / 3 600 = '+f(p.evap*2300/3600)+' kW',
    'V-1':f(s['~Vap'].mass)+' kg/h de vapeur · '+f(m.concentrate)+' kg/h de concentrat',
    'E-102':'A = '+f(-r.power[id])+' / (U ΔTlm) m² pour U en kW/(m²·K)',
    'P-102':f(5.9717*m.concentrate/6700.05,4)+' × 0,60 / 27 = '+f(5.9717*m.concentrate/6700.05*.6/27,4)+' kW',
    'CRY-1':f(m.salt)+' kg/h de CuSO₄ · V ≈ '+f(5.9717*m.concentrate/6700.05)+' × τ(h) m³',
    'CS-2':f(m.salt)+' × 90,0765 / 159,609 = '+f(m.waterBound)+' kg/h',
    'MIX-1':f(m.salt)+' + '+f(m.waterBound)+' = '+f(s[22].mass)+' kg/h',
    'RCONV-1':f(m.salt)+' / 159,609 = '+f(s[18].mol[4])+' kmol/h',
    'SPL-1':f(s[20].mass)+' × '+f(p.l1)+' % = '+f(s[23].mass)+' kg/h',
    'MIX-2':f(s[18].mass)+' + '+f(s[23].mass)+' = '+f(s[26].mass)+' kg/h',
    'MIX-3':f(p.wash)+' / '+f(s[18].mass)+' = '+f(p.wash/s[18].mass)+' kg/kg',
    'R-102':f(s[18].mass)+' × '+f(p.loss)+' % = '+f(m.lost)+' kg/h',
    'CS-3':'A = '+f(m.filtrate)+' / Jm m² pour Jm en kg/(h·m²)',
    'DRY-2':'⌈'+f(m.cake)+' / 690⌉ = '+m.units+' unités estimées · '+m.units*30+' m²',
    'M-103':f(s[24].mass)+' + '+f(s[31].mass)+' = '+f(m.waste)+' kg/h'
  };
  return '<h2>'+id+' · '+name+'</h2><small>'+type+' · DWSIM</small><p>'+principle+'</p>'+
    table(['Flux','kg/h','°C','bar abs.'],tap(id,r).map(([k,a])=>[(a.dst===id?'→ ':'← ')+k,f(a.mass),f(a.t),f(a.p)]))+
    '<small>→ entrée · ← sortie · — non documenté</small>'+eq(formula)+'<h3>Application Python</h3>'+application[id]+
    (id in r.power?'<p>Charge estimée '+f(r.power[id])+' kW</p>':'')+'<p>'+limit+'</p>'+
    '<button data-balance="'+id+'">Bilan par constituant</button>';
}

export function massSection(r,id){
  const b=r.balances[id],m=r.metrics;
  const list=Object.entries(r.streams).filter(([,s])=>id==='Global'||s.src===id||s.dst===id);
  const head=['Courant','Origine → Destination','kg/h','kmol/h','Eau liée kg/h','Cu kg/h','Fe kg/h','°C','bar abs.'];
  const balance=cards([['Entrées',sum(b.inlet),'kg/h'],['Sorties',sum(b.outlet),'kg/h'],['Écart',b.errors.Masse,'kg/h',10]])+
    eq(String.raw`\epsilon_i=\sum \dot m_{i,e}+\nu_i M_i\dot\xi-\sum \dot m_{i,s}`)+
    table(['Espèce · kg/h','Entrée','Formation nette','Sortie','Écart'],cat.species.map((sp,i)=>[sp,f(b.inlet[i],6),f(b.outlet[i]-b.inlet[i]+b.errors[sp],6),f(b.outlet[i],6),exp(b.errors[sp])]))+
    table(['Élément','Entrée kg/h','Sortie kg/h','Écart kg/h'],['Cu','Fe','H','O','S'].map(e=>{
      const total=side=>sum(list.filter(([,s])=>id==='Global'?!cat.units[s[side==='dst'?'src':'dst']]:s[side]===id).map(([,s])=>s.elements[e]));
      return [e,f(total('dst'),6),f(total('src'),6),exp(b.errors[e])];
    }));
  return block('Fermeture du bilan · Python','<select id="scope" aria-label="Périmètre">'+['Global',...Object.keys(cat.units)].map(k=>'<option '+(id===k?'selected':'')+'>'+k+'</option>').join('')+'</select>'+balance+
    '<p>Résidu massique '+exp(b.errors.Masse)+' kg/h · global '+exp(m.relative)+' %. Eau liée incluse dans l’hydrate. Perte Cu dans 35 : '+f(m.copperLoss)+' kg/h.</p>')+
    block('Diagramme de Sankey · kg/h','<div class="scroll">'+plot('sankey')+'</div>')+
    block('Courants · températures et pressions de référence',table(head,list.map(([k,s])=>[k,s.src+' → '+s.dst,f(s.mass),f(sum(s.mol)),f(s.bound),f(s.elements.Cu),f(s.elements.Fe),f(s.t),f(s.p)]))+
    '<p>~ indique une connexion sans numéro communiqué. Les conditions sont celles du rapport, sans recalcul thermodynamique. — indique une propriété inconnue.</p>')+
    block('Compositions · Python','<p>Pour chaque espèce, débit massique, débit molaire, fraction massique et fraction molaire.</p>'+
    table(['Courant','Constituant','kg/h','kmol/h','w (%)','x (%)'],list.flatMap(([k,a])=>cat.species.map((sp,i)=>[k,sp,f(a.v[i],6),f(a.mol[i],6),f(a.w[i]===null?null:100*a.w[i],6),f(a.x[i]===null?null:100*a.x[i],6)]))));
}

export function heat(r){
  const m=r.metrics,t=cat.totals;
  return block('Charges de référence · rapport p. 10',cards([['Chaleur apportée',t.heat,'kW'],['Chaleur extraite',t.cold,'kW'],['Pompes',t.pumps,'kW'],['Thermique spécifique',t.heat/1.51623,'kWh/t']])+
    table(['Bloc','Rapport kW','Python kW','Statut du rapport'],Object.entries(cat.power).map(([k,[v,status]])=>[link(k),f(v),f(r.power[k],5),status]))+
    '<p>Apport positif, extraction négative. Les pompes représentent le travail fourni, assimilé à une consommation électrique avec moteur idéal. La paroi de DRY-2 est comptée une fois.</p>')+
    block('Charges estimées · Python',cards([['Apport',m.heat,'kW'],['Extraction',m.cold,'kW'],['Pompes',m.pumps,'kW'],['Apport + travail',m.heat+m.pumps,'kW']])+plot('energy')+
    eq(String.raw`\sum_s \dot m h-\sum_e \dot m h=\dot Q+\dot W\qquad e_{th}=1000\dot Q_+/\dot m_h`)+
    '<p>'+f(m.heat)+' + '+f(m.pumps)+' − '+f(m.cold)+' = '+f(m.heat+m.pumps-m.cold)+' kW. La fermeture enthalpique exige les enthalpies de tous les flux sur une base commune.</p>'+
    '<p>Projection linéaire locale. P-101 et E-101 suivent le débit entrant, P-102 et CRY-1 le concentrat, E-102 le condensat, RCONV-1 le sel, R-102 la masse dissoute et DRY-2 l’eau retirée. HT-2 utilise 2 300 kJ/kg d’eau et un résidu sensible proportionnel à l’alimentation.</p>')+
    block('Récupération de chaleur · borne idéale',eq(String.raw`P_{max}=\min(|P_{E102}|,P_{E101})`)+
    '<p>Au plus '+f(m.potential)+' kW si toute la chaleur requise est transférable sans pertes. La vapeur arrive vers 89 °C pour un préchauffage à 65 °C. Les profils de température, le pincement et la surface restent à vérifier. Aucune économie déduite.</p>');
}

export function thermo(r){
  const m=r.metrics;
  return block('CRY-1 · solubilité calibrée à 25 °C',eq(String.raw`C_{sat}=A+B(T-298)+C(T-298)^2,\quad A=0{,}04218,\quad B=C=0`)+
    '<p>Rapport p. 5 · 156,13 / 3 701,73 ≈ 0,04218 g de CuSO₄ par g d’eau. Calage local sur l’essai 8. Les coefficients nuls ne prouvent pas une solubilité constante en température.</p>'+
    eq(String.raw`S=\frac{m_{sel}}{m_{eau}A},\qquad m_{16}=\max(0,m_{sel}-A m_{eau})`)+
    '<p>'+f(r.streams['A-07'].v[1])+' − 0,04218 × '+f(m.free)+' → '+f(m.calibrated)+' kg/h après borne à zéro. Mode '+(r.params.mode==='imposed'?'imposé, résultat remplacé par la consigne':'calibré')+'.</p>'+
    cards([['Rapport S',m.supersaturation,'',5],['Sel séparé',m.salt,'kg/h'],['Conversion',m.conversion,'%']]))+
    block('Hydratation et dissolution inverse',eq(String.raw`\mathrm{CuSO_4+5H_2O\rightleftharpoons CuSO_4\cdot5H_2O}`)+
    '<p>'+f(m.salt)+' × 5 × 18,0153 / 159,609 = '+f(m.waterBound)+' kg/h d’eau incorporée. Le lavage redissout '+f(m.lost)+' kg/h d’hydrate.</p>'+
    '<p>CS-2, MIX-1 et RCONV-1 corrigent le bilan de CRY-1. L’eau s’incorpore physiquement pendant la cristallisation. NRTL (1) traite des constituants moléculaires équivalents sans spéciation ionique rigoureuse.</p>');
}

export function sizing(r,id){
  const m=r.metrics;
  return block('Dimensionnement préliminaire · DRY-2',cards([['Gâteau entrant',m.cake,'kg/h'],['Appareils en parallèle',m.units],['Surface totale indicative',m.units*30,'m²']])+
    eq(String.raw`N=\lceil \dot m_{30}/690\rceil`)+
    '<p>À la référence, 1 526,79 / 690 ≈ 2,21, soit trois sécheurs. Charge sèche 1 500 kg par lot, surface 30 m² par unité, lit agité de 100 mm. Cycle 2,1847 h dont 1 h de manutention et 1,1847 h de séchage. Paroi 35 °C, ébullition 28,94 °C, lit ≈ 33,26 °C à 0,04 bar.</p>'+
    '<p>Hypothèses p. 7 · 500 kg/m³, 0,15 W/(m·K), Cp 1 200 J/(kg·K), particules 200 µm. Capacité constante supposée. La géométrie et la stabilité du pentahydrate sous vide restent à valider.</p>')+
    block('Fiches des 18 blocs · correspondance physique','<div class="tabs">'+Object.keys(cat.units).map(link).join('')+'</div><article id="sheet">'+detail(id,r)+'</article>');
}
export function validation(r){
  return block('Validation numérique · rapport et Python',table(['Indicateur','Rapport','Python','Unité','Écart absolu','Relatif %','Origine'],Object.values(r.comparison).map(([name,ref,u,source,v,d,rel])=>[name,f(ref,5),f(v,5),u,f(d,6),f(rel,6),source]))+
    '<p>Référence fixe issue des captures du 21 décembre 2026. Les écarts hors point nominal incluent vos modifications. Aux arrondis du rapport, 12 600 − 12 599,97 = 0,03 kg/h, soit 0,00024 %. Python ferme à '+exp(r.metrics.error)+' kg/h.</p>'+
    eq(String.raw`w_h=100m_{h,29}/m_{29},\quad R_{Cu}=100m_{h,29}M_{Cu}/(M_h m_{Cu,0})`)+
    '<p>Python · 100 × '+f(r.metrics.hydrate)+' / '+f(r.metrics.product)+' → '+f(r.metrics.purity)+' % de pureté apparente. Cu dans l’hydrate : '+f(r.metrics.hydrate*63.546/249.6855)+' kg/h sur '+f(r.streams['FEED-001'].elements.Cu)+' kg/h entrants.</p>'+
    '<p>Le rapport estime le courant 29 à partir des fractions molaires. La pureté apparente ne mesure ni inclusions, ni co-cristallisation, ni déshydratation. Les références ne sont pas une exécution indépendante de DWSIM.</p>')+
    block('Traçabilité · rapport technique du groupe 09, décembre 2026',
    '<h3>Littérature · p. 2</h3><p>Cutipa Calcino (2018), essai 8, tableaux 15–16. Sur 260 mL, Cu 45, Fe 2,5 et acide 180 g/L. Évaporation 4 h vers 80 g/L, cristallisation 1 h à 25 °C. Rendement publié 92,91 %, pureté 95,80 %. Le bilan du Cu résiduel donne 84,77 %. Le rapport 16,2 / 469,1 guide le calibrage local.</p>'+
    '<h3>Hypothèses industrielles et consignes · p. 2–7</h3><p>10 m³/h, 1 250 kg/m³, 8 000 h/an, 25 °C, 1,013 bar. À la référence, 450 kg/h Cu, 25 kg/h Fe, 1 800 kg/h acide. Rétentions 2 et 5 %, dissolution 0,5 %, 100 kg/h de lavage et retrait de 95 % de l’eau libre. Traces acides reconstruites à 0,141 kg/h dans le condensat, supposées proportionnelles à l’eau et bornées par l’acide disponible.</p>'+
    '<h3>Résolution DWSIM · p. 4–8</h3><p>Sulfate absent de la recherche initiale, import du sel et contrôle des CAS 7758-98-7 et 7758-99-8. Les essais adiabatiques, SVLE et NRTL (2) ont perturbé la convergence. Retour à NRTL (1) et mode isotherme. La cause logicielle exacte reste inconnue.</p>'+
    '<p>Hydrate classé liquide dans la première voie. CRY-1 calibré et bilan d’hydratation équivalent remplacent cette voie. SET_LAVAGE isole la réaction inverse. La correction de charge sèche de 100 à 1 500 kg par lot fait passer l’estimation de 17 à 3 unités.</p>'+
    '<h3>Limites</h3><p>Python recalcule les sels avec les masses molaires, utilise le coefficient arrondi et alloue exactement cinq eaux par sel. Confirmer dans le fichier natif les débits, les enthalpies et la densité NRTL (5,9717 m³/h de concentrat, soit 75,36 g/L de Cu à la référence).</p>');
}
