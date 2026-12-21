from math import isfinite

# clé, libellé, unité, valeur de référence
PARAMETERS = {
    "Alimentation": [
        ("volume", "Débit volumique", "m³/h", 10), ("rho", "Masse volumique", "kg/m³", 1250),
        ("temperature", "Température", "°C", 25), ("pressure", "Pression absolue", "bar", 1.013),
        ("hours", "Fonctionnement", "h/an", 8000)],
    "Composition": [("cu", "Cuivre", "g/L", 45), ("fe", "Fer", "g/L", 2.5),
                    ("acid", "H₂SO₄ libre", "g/L", 180)],
    "Cuve et pompes": [
        ("tank", "Volume TK-101", "m³", 15), ("p1", "Sortie P-101", "bar", 2),
        ("eta1", "Rendement P-101", "%", 75), ("p2", "Sortie P-102", "bar", 1.2),
        ("eta2", "Rendement P-102", "%", 75)],
    "Chauffage et évaporation": [
        ("pre", "Sortie E-101", "°C", 65), ("dp1", "ΔP E-101", "bar", 0.1),
        ("vac", "V-101 / V-102", "bar", 0.6), ("evap", "Eau évaporée", "kg/h", 5800),
        ("cond", "Sortie E-102", "°C", 35), ("cp", "Cp liquide estimé", "kJ/(kg·K)", 4.18)],
    "Cristallisation": [
        ("cool", "Sortie E-103", "°C", 25), ("dp2", "ΔP E-103", "bar", 0.1),
        ("cryst", "Température CR-101", "°C", 25), ("time", "Séjour", "h", 2)],
    "Séparation et lavage": [
        ("r1", "Récupération F-101", "%", 100), ("l1", "Rétention F-101", "%", 2),
        ("wash", "Eau de lavage", "kg/h", 100), ("washT", "Eau de lavage", "°C", 20),
        ("loss", "Dissolution R-102", "%", 0.5), ("r2", "Récupération F-102", "%", 100),
        ("l2", "Rétention F-102", "%", 5)],
    "Séchage": [("dryT", "Température", "°C", 35), ("dry", "Eau libre retirée", "%", 95)],
}
DEFAULTS = {k: v for group in PARAMETERS.values() for k, _, _, v in group}


def validate(data):
    if not isinstance(data, dict) or data.keys() - DEFAULTS.keys():
        raise ValueError("Paramètres inconnus.")
    p = DEFAULTS | data
    for group in PARAMETERS.values():
        for k, name, unit, _ in group:
            x = p[k]
            if type(x) not in (float, int) or not -1e12 <= x <= 1e12 or not isfinite(x):
                raise ValueError(f"{name} : valeur numérique requise.")
            if x < 0 or (unit == "%" and x > 100) or (unit == "°C" and x > 100):
                raise ValueError(f"{name} : valeur hors limites (0 à 100 pour °C et %).")
            if k in ("rho","volume","pressure","eta1","eta2","time","tank","cp","vac") and x < 1e-9:
                raise ValueError(f"{name} doit être strictement positif.")
    if p["hours"] > 8784:
        raise ValueError("Durée annuelle excessive.")
    if not (p["p1"] >= p["pressure"] and p["p1"] - p["dp1"] >= p["vac"]
            and p["p2"] >= p["vac"] and p["p2"] > p["dp2"]):
        raise ValueError("Vérifier pressions de pompage, détente et pertes de charge.")
    return p
