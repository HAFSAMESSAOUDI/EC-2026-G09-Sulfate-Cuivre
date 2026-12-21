"""Cristallisation directe. kg/h, kmol/h, °C, bar absolus, kW."""
from math import ceil

from .balances import balance, ratio
from .inputs_a import DEFAULTS, validate
from .properties_a import (WATER, SALT, IRON_SALT, ACID, BOUND, FRACTION,
                           add, change, elements, split)
from .reference import SOLUBILITY, TARGETS, estimate, totals

MW = (WATER, SALT, IRON_SALT, ACID, SALT*(1+BOUND))


def simulate(data=None):
    p = validate({} if data is None else data)
    q = p["feed"]/1250
    salt = q*p["cu"]/FRACTION
    iron = q*p["fe"]*IRON_SALT/55.845
    acid = q*p["acid"]
    water = p["feed"]-salt-iron-acid
    evap = p["evap"]
    if water <= evap:
        raise ValueError("Eau libre insuffisante. Réduire l’évaporation ou les concentrations.")
    feed = [water,salt,iron,acid,0]
    trace = min(acid, 0.141*evap/5799.809)
    vapor = [evap,0,0,trace,0]
    conc = [water-evap,salt,iron,acid-trace,0]
    calibrated = max(0, salt-SOLUBILITY*conc[0])
    imposed = p["mode"] == "imposed"
    recovered = salt*(p["yieldPct"]/100) if imposed else calibrated
    if recovered*BOUND > conc[0]:
        raise ValueError("Eau insuffisante pour les cinq molécules d’hydratation.")
    solid = [0,recovered,0,0,0]
    liquor = [conc[0],salt-recovered,iron,conc[3],0]
    linked = [recovered*BOUND,0,0,0,0]
    lean = [liquor[0]-linked[0],*liquor[1:]]
    blend = add(solid,linked)
    hydrate = change(blend,recovered)
    retained, mother = split(lean,0,p["l1"])
    cake = add(hydrate,retained)
    wash = [p["wash"],0,0,0,0]
    mixture = add(cake,wash)
    lost = recovered*(p["loss"]/100)
    if lost and not mixture[0]:
        raise ValueError("Dissolution sans eau libre impossible.")
    washed = change(mixture,-lost)
    wet, filtrate = split(washed,100,p["l2"])
    removed = wet[0]*(p["dry"]/100)
    product = [wet[0]-removed,*wet[1:]]
    waste = add(mother,filtrate)
    streams = {}

    def stream(key, src, dst, vec, t=None, pressure=None):
        if min(vec)<-1e-8:
            raise ValueError("Masse négative dans "+key)
        v = [max(0,x) for x in vec]
        mol = [x/m for x,m in zip(v,MW)]
        streams[key] = dict(src=src,dst=dst,mass=sum(v),v=v,mol=mol,t=t,p=pressure,
                            w=[ratio(x,sum(v)) for x in v],x=[ratio(n,sum(mol)) for n in mol],
                            elements=elements(v),bound=v[4]*BOUND/(1+BOUND))

    # Préfixe « ~ » pour les connexions internes non numérotées dans le rapport.
    stream("FEED-001","Alimentation","P-101",feed,25,1.013)
    stream("~P1","P-101","E-101",feed,None,2)
    stream("~E1","E-101","V-101",feed,65,1.9)
    stream("~V","V-101","HT-2",feed,None,.6)
    stream("~HT","HT-2","V-1",feed,88.994,.6)
    stream("~Vap","V-1","E-102",vapor,88.994,.6)
    stream("CONDENSAT","E-102","Condensat",vapor,35,.6)
    stream("~L","V-1","P-102",conc,88.994,.6)
    stream("A-07","P-102","CRY-1",conc,None,1.2)
    stream("16","CRY-1","MIX-1",solid,25)
    stream("17","CRY-1","CS-2",liquor,25)
    stream("19","CS-2","MIX-1",linked,25)
    stream("20","CS-2","SPL-1",lean,25)
    stream("22","MIX-1","RCONV-1",blend,25)
    stream("18","RCONV-1","MIX-2",hydrate,25)
    stream("23","SPL-1","MIX-2",retained)
    stream("24","SPL-1","M-103",mother)
    stream("26","MIX-2","MIX-3",cake)
    stream("EAU-LAVAGE","Lavage","MIX-3",wash,20,1.2)
    stream("28","MIX-3","R-102",mixture)
    stream("27","R-102","CS-3",washed)
    stream("30","CS-3","DRY-2",wet)
    stream("31","CS-3","M-103",filtrate)
    stream("29","DRY-2","Produit",product,33.26,.04)
    stream("32","DRY-2","Vapeur", [removed,0,0,0,0],None,.04)
    stream("35","M-103","Rejet",waste,25,1.2)
    nodes = {s["dst"] for s in streams.values()} & {s["src"] for s in streams.values()}
    balances = {}
    for key in sorted(nodes):
        ins = [s["v"] for s in streams.values() if s["dst"]==key]
        outs = [s["v"] for s in streams.values() if s["src"]==key]
        balances[key] = balance(ins,outs,{"RCONV-1":recovered,"R-102":-lost}.get(key,0))
    balances["Global"] = balance([feed,wash],[vapor,product,waste,streams["32"]["v"]],recovered-lost)
    m = dict(salt=recovered,hydrate=product[4],product=sum(product),feed=sum(feed),
             conversion=ratio(100*recovered,salt),purity=ratio(100*product[4],sum(product)),
             recovery=ratio(100*(recovered-lost),salt),condensate=sum(vapor),trace=trace,
             waste=sum(waste),lost=lost*(1+BOUND),copperLoss=elements(waste)["Cu"],
             concentrate=sum(conc),cake=sum(wet),filtrate=sum(filtrate),removed=removed,
             moisture=ratio(product[0]*100,sum(product[1:])),annual=product[4]*8,
             units=ceil(sum(wet)/690),supersaturation=salt/conc[0]/SOLUBILITY,
             free=conc[0],calibrated=calibrated,waterBound=linked[0],q=q)
    power = estimate(p,m)
    m.update(totals(power))
    m.update(specific=ratio(1000*m["heat"],m["hydrate"]),
             potential=min(power["E-101"],-power["E-102"]))
    errors = balances["Global"]["errors"]
    m.update(error=errors["Masse"],relative=abs(errors["Masse"])*100/(sum(feed)+sum(wash)))
    notes = []
    if any(p[k]!=DEFAULTS[k] for k in ("cu","fe","acid","feed","evap")):
        notes.append("Extrapolation locale à 25 °C. Effets de l’acidité et du fer non prédits.")
    if imposed:
        notes.append("Conversion imposée indépendamment de la saturation.")
    if m["units"] != 3:
        notes.append("La maquette conserve les trois sécheurs de référence.")
    if not product[4]:
        notes.append("Aucun hydrate produit. Énergie spécifique indéfinie.")
    comparison = {k:[name,ref,unit,source,m[k],abs(m[k]-ref) if m[k]!=None else None,
                     100*abs(m[k]-ref)/ref if m[k]!=None else None]
                  for k,(name,ref,unit,source) in TARGETS.items()}
    return dict(params=p,streams=streams,balances=balances,metrics=m,power=power,
                notes=notes,comparison=comparison)


def explore(data, weight=.5):
    """Balayage local, sans régression cinétique ni optimisation DWSIM."""
    p = validate(data)
    if type(weight) not in (float,int) or not 0 <= weight <= 1:
        raise ValueError("Pondération invalide.")
    rows = []
    for i in range(-10,11):
        evap = p["evap"]*(1+i/100)
        try:
            m = simulate(p | {"evap":evap})["metrics"]
        except ValueError:
            continue
        if m["specific"] is not None and m["units"]<=3:
            rows.append(dict(evap=evap,recovery=m["recovery"],specific=m["specific"],
                             hydrate=m["hydrate"],purity=m["purity"]))
    def normalized(row,k):
        vals = [v[k] for v in rows]
        return (row[k]-min(vals))/(max(vals)-min(vals) or 1)
    for row in rows:
        row["score"] = weight*normalized(row,"recovery")-(1-weight)*normalized(row,"specific")
    return dict(rows=rows,best=max(rows,key=lambda v:(v["score"],-v["specific"],v["recovery"],
                                                       -abs(v["evap"]-p["evap"]))) if rows else None)
