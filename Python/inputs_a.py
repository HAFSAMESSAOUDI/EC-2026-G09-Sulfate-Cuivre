"""Bases du rapport technique G09, décembre 2026, pages 2 à 7."""
from math import isfinite

PARAMETERS = {
    "Alimentation": [
        ("feed", "Solution fraîche", "kg/h", 12500, "Hypothèse industrielle · ρ = 1 250 kg/m³"),
        ("cu", "Cuivre", "g/L", 45, "Cu élémentaire · Cutipa Calcino, essai 8"),
        ("fe", "Fer", "g/L", 2.5, "Fe élémentaire · sans purification"),
        ("acid", "Acide libre", "g/L", 180, "H₂SO₄ · la corrélation ne prédit pas son effet")],
    "Cristallisation": [
        ("evap", "Eau évaporée", "kg/h", 5799.809, "Condensat moins les traces d’acide estimées p. 4"),
        ("yieldPct", "Rendement imposé", "%", 86.1848, "Actif uniquement en mode imposé, sur CuSO₄ anhydre")],
    "Lavage et séchage": [
        ("l1", "Liqueur retenue", "%", 2, "SPL-1 · fraction de liqueur vers le gâteau"),
        ("wash", "Eau de lavage", "kg/h", 100, "MIX-3 · eau pure à 20 °C"),
        ("loss", "Hydrate redissous", "%", 0.5, "R-102 · perte prescrite, indépendante du débit de lavage"),
        ("l2", "Liquide retenu", "%", 5, "CS-3 · fraction de liquide retenue après filtration"),
        ("dry", "Eau libre retirée", "%", 95, "DRY-2 · aucune déshydratation chimique")],
}
DEFAULTS = {k:v for fields in PARAMETERS.values() for k,_,_,v,_ in fields}
DEFAULTS["mode"] = "calibrated"


def validate(data):
    if not isinstance(data, dict) or data.keys() - DEFAULTS.keys():
        raise ValueError("Configuration invalide ou ancienne.")
    p = DEFAULTS | data
    if p["mode"] not in ("calibrated", "imposed"):
        raise ValueError("Mode de calcul inconnu.")
    for fields in PARAMETERS.values():
        for k, name, unit, _, _ in fields:
            x = p[k]
            if type(x) not in (int, float) or not 0 <= x <= 1e9 or not isfinite(x):
                raise ValueError(f"{name} : nombre positif ou nul requis.")
            if unit == "%" and x > 100:
                raise ValueError(f"{name} : maximum 100 %.")
    if p["feed"] < 1e-6:
        raise ValueError("Débit d’alimentation strictement positif requis.")
    return p
