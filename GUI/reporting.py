"""Exports calculés sur la même configuration que l'écran."""
import csv
from io import BytesIO, StringIO

from reportlab.pdfgen.canvas import Canvas
from reportlab.lib.pagesizes import A4
from reportlab.lib.colors import HexColor
from Python.reference import POWER
from Python.properties_a import SPECIES
from Python.inputs_a import PARAMETERS


def csv_report(r):
    out = StringIO()
    w = csv.writer(out,delimiter=";")
    def row(*items):
        w.writerow([str(x).replace(".",",") if isinstance(x,float) else x for x in items])
    row("Flux","Origine","Destination","kg/h","°C","bar abs.",
        *(s+" "+u for u in ("kg/h","kmol/h","fraction massique","fraction molaire") for s in SPECIES),
        "H₂O liée kg/h","Cu kg/h","Fe kg/h","S kg/h","O kg/h","H kg/h")
    for k,a in r["streams"].items():
        row(k,a["src"],a["dst"],a["mass"],a["t"],a["p"],*a["v"],*a["mol"],*a["w"],*a["x"],
            a["bound"],*(a["elements"][j] for j in ("Cu","Fe","S","O","H")))
    row()
    row("Fermeture kg/h","Entrée","Sortie",*r["balances"]["Global"]["errors"])
    for k,b in r["balances"].items():
        row(k,sum(b["inlet"]),sum(b["outlet"]),*b["errors"].values())
    row()
    row("Puissance","Référence kW","Estimation Python kW","Statut")
    for k,v in r["power"].items():
        row(k,POWER[k][0],v,POWER[k][1])
    row()
    row("Configuration",*r["params"])
    row("Valeurs",*r["params"].values())
    return out.getvalue().encode("utf-8-sig")


def pdf_report(r):
    out = BytesIO()
    c = Canvas(out,pagesize=A4)
    c.setTitle("CuCrystal Studio | Cristallisation directe")
    m = r["metrics"]
    def fmt(x):
        return "n.d." if x is None else f"{x:,.4f}".replace(","," ").replace(".",",")
    def text(x,y,s,size=10,bold=False,color="#17324b"):
        c.setFillColor(HexColor(color))
        c.setFont("Helvetica-Bold" if bold else "Helvetica",size)
        c.drawString(x,y,str(s))
    def page(n,title):
        c.setFillColor(HexColor("#0c2237"))
        c.rect(0,733,596,110,fill=1,stroke=0)
        text(34,804,"CuCrystal Studio    /    DIGITAL INDUSTRIAL TWIN",11,True,"#5fe2f5")
        text(34,761,title,21,True,"#ffffff")
        text(34,27,"Groupe 09   /   Rapport DWSIM de décembre 2026, p. 2 à 10   /   Projection Python",9)
        text(530,27,str(n)+" / 3",9,True)
    def line(y,xs,items,head=False):
        c.setFillColor(HexColor("#d6ecf3" if head else "#f1f6fa"))
        c.rect(32,y-6,531,18,stroke=0,fill=1)
        for x,s in zip(xs,items):
            text(x,y,s,8.5,head)
    page(1,"Cristallisation directe | Résultats")
    text(34,704,"Écarts avec les lectures et reconstructions du rapport",13,True)
    xs=[38,199,263,344,427,509]
    line(676,xs,["Indicateur","Unité","Rapport","Python","Écart abs.","Rel. %"],True)
    for i,(k,v) in enumerate(r["comparison"].items()):
        name,ref,u,src,val,delta,rel=v
        line(655-21*i,xs,[name.replace("₄","4"),u,*map(fmt,[ref,val,delta,rel])])
    text(34,402,"Configuration | "+("rendement imposé" if r["params"]["mode"]=="imposed" else "corrélation à 25 °C"),13,True)
    fields=[item for group in PARAMETERS.values() for item in group]
    for i,(key,label,u,_,_) in enumerate(fields):
        x=35+265*(i%2)
        v=fmt(r["params"][key])
        if key=="yieldPct" and r["params"]["mode"]!="imposed":
            v="inactif"
        text(x,374-24*(i//2),f"{label} : {v} {u}")
    text(34,222,"Portée du calcul",12,True)
    for i,s in enumerate(["Base nominale 1 250 kg/m³. Solubilité locale 0,04218 g/g à 25 °C, sans prédiction ionique.",
        "Les conversions et rétentions imposées ne mesurent ni la pureté réelle ni une cinétique.",
        "Les valeurs de référence proviennent de captures et de reconstructions, sans relance de DWSIM.",
        *r["notes"]]):
        text(34,198-18*i,s,9)
    c.showPage()
    page(2,"Courants | Débits massiques en kg/h")
    xs=[36,109,177,243,311,377,437,502]
    line(702,xs,["Courant","Total","Eau libre","CuSO4","FeSO4","H2SO4","Hydrate","Eau liée"],True)
    for i,(k,s) in enumerate(r["streams"].items()):
        line(681-i*20,xs,[k,*map(fmt,[s["mass"],*s["v"],s["bound"]])])
    text(34,145,"Eau liée incluse dans le pentahydrate. Le préfixe ~ désigne un raccord interne.",9)
    text(34,118,"Écart global : %.3e kg/h   |   %.3e %%"%(m["error"],m["relative"]),11,True)
    text(34,94,"Résidus élémentaires en kg/h",10,True)
    text(34,74,"     ".join("%s : %.2e"%(k,r["balances"]["Global"]["errors"][k]) for k in ["Cu","Fe","H","O","S"]),9)
    c.showPage()
    page(3,"Énergie et séchage | Estimations")
    xs=[38,125,218,321]
    line(693,xs,["Bloc","Rapport kW","Python kW","Statut de référence"],True)
    for i,(k,power) in enumerate(r["power"].items()):
        line(670-23*i,xs,[k,fmt(POWER[k][0]),fmt(power),POWER[k][1]])
    for i,(key,name) in enumerate([("heat","Chaleur apportée (kW)"),("cold","Chaleur extraite (kW)"),
                                ("pumps","Pompes (kW)"),("specific","Thermique spécifique (kWh/t hydrate)")]):
        text(35,438-i*22,name+" : "+fmt(m[key]),11,True)
    for i,s in enumerate(["Apports positifs, extractions négatives. Ces sommes ne ferment pas le bilan d'enthalpie.",
        "Charges proportionnelles aux débits locaux. HT-2 : latent de 2 300 kJ/kg et sensible au prorata.",
        "Pompes assimilées au travail électrique idéal. Paroi DRY-2 comptée une seule fois.",
        "Aucune économie de chaleur déduite. Les propriétés et enthalpies restent à confirmer."]):
        text(35,333-i*18,s)
    text(35,227,"Séchage par contact",13,True)
    text(35,197,"Gâteau : "+fmt(m["cake"])+" kg/h. Capacité unitaire indicative 690 kg/h. Unités : "+str(m["units"]))
    text(35,173,"30 m² par unité, 1 500 kg secs par lot, cycle de 2,1847 h. Stabilité sous vide à vérifier.")
    c.save()
    return out.getvalue()
