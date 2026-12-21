"""Références figées. Rapport technique du scénario A, Groupe 09, décembre 2026."""
SOLUBILITY = 0.04218  # A arrondi du rapport, p. 5, g/g d'eau
POWER = {
    "P-101": (0.42, "Pompe · affiché p. 4"),
    "E-101": (531.37, "Apport · affiché p. 4"),
    "HT-2": (4005.40, "Apport ajusté p. 4"),
    "E-102": (-4054.04, "Extraction lue p. 4"),
    "P-102": (0.13, "Pompe · relevé et recoupé p. 10"),
    "CRY-1": (-415.747, "Extraction lue p. 5"),
    "RCONV-1": (-507.40, "Extraction équivalente p. 10"),
    "R-102": (2.54, "Signe réinterprété E7 p. 10"),
    "DRY-2": (9.58, "Paroi affichée p. 7, sans multiplicateur"),
}
TARGETS = {
    "salt": ("CuSO₄ séparé", 974.108, "kg/h", "Lu · p. 5"),
    "hydrate": ("Hydrate final", 1516.23, "kg/h", "Reconstruit · p. 9"),
    "product": ("Produit brut", 1518.92, "kg/h", "Lu · p. 3"),
    "purity": ("Pureté apparente", 99.82, "%", "Reconstruite · p. 9"),
    "recovery": ("Récupération Cu", 85.75, "%", "Reconstruite · p. 9"),
    "condensate": ("Condensat", 5799.95, "kg/h", "Lu · p. 4"),
    "waste": ("Eaux résiduelles", 5273.23, "kg/h", "Lu · p. 7"),
    "removed": ("Vapeur du sécheur", 7.87, "kg/h", "Déduite · p. 9"),
    "cake": ("Gâteau lavé", 1526.79, "kg/h", "Déduit · p. 7"),
    "filtrate": ("Filtrat", 200.611, "kg/h", "Lu · p. 7"),
    "supersaturation": ("Rapport de sursaturation", 7.2384, "–", "Lu · p. 5"),
}


def totals(power):
    return dict(heat=sum(v for k,v in power.items() if v>0 and not k.startswith("P-")),
                pumps=sum(v for k,v in power.items() if k.startswith("P-")),
                cold=-sum(v for v in power.values() if v<0))


def estimate(p, m):
    """Approximation proportionnelle locale, sans extrapolation des enthalpies."""
    feed = p["feed"]/12500
    vapor = m["condensate"]/5799.95
    conc = m["concentrate"]/6700.05
    loads = [feed,feed,vapor,vapor,conc,conc,m["salt"]/974.108,
             m["lost"]/(1523.85*.005),m["removed"]/7.87]
    power = {k:POWER[k][0]*x for k,x in zip(POWER,loads)}
    # Part sensible de HT-2 au débit d'alimentation, part latente à l'eau retirée.
    latent = 2300/3600
    power["HT-2"] = (4005.40-5799.809*latent)*feed + latent*p["evap"]
    return power
