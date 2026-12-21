"""Identifiants stables pour le futur adaptateur du moteur Python."""
PARAMETERS = {
    "Alimentation": [
        ("mass", "Débit massique", "kg/h"), ("volume", "Débit volumique", "m³/h"),
        ("temperature", "Température", "°C"), ("pressure", "Pression absolue", "bar"),
        ("ph", "pH", ""), ("composition", "Composition", "texte")],
    "Concentrations": [
        ("cu", "Cuivre", "g/L"), ("fe", "Fer", "g/L"), ("so4", "Sulfates", "g/L")],
    "Traitement et séparation": [
        ("loss", "Pertes de charge", "bar"), ("reagent", "Débit de réactifs", "kg/h"),
        ("filter", "Rendement du filtre", "%"), ("centrifuge", "Rendement centrifuge", "%"),
        ("time", "Temps de séjour", "min")],
    "Évaporation": [("evapT", "Température", "°C"), ("evapP", "Pression absolue", "bar")],
    "Cristallisation": [("crystT", "Température finale", "°C"), ("crystTime", "Temps de séjour", "min")],
}
SECTIONS = {
    "Flux": [], "Équipements": [],
    "Matière": ["Bilan de matière", "Entrées (kg/h)", "Sorties (kg/h)", "Écart (kg/h)"],
    "Énergie": ["Bilan énergétique", "Chauffage (kW)", "Refroidissement (kW)", "Bilan net (kW)"],
    "Thermodynamique": ["Thermodynamique", "Solubilité", "Sursaturation", "Activité"],
    "Dimensionnement": ["Dimensionnement", "Volume (m³)", "Surface (m²)", "Puissance (kW)"],
    "Équations": [],
    "Produit": ["Produit final et performances", "Production (kg/h)", "Pureté (%)", "Récupération (%)"],
    "Graphiques": [],
}
METRICS = ["Récupération du cuivre (%)", "Pureté du produit (%)", "Production de CuSO₄·5H₂O (kg/h)",
           "Énergie spécifique (kWh/kg de produit)", "Consommation d’eau (m³/h)",
           "Consommation de réactifs (kg/h)", "Déchets (kg/h)", "Comparaison économique",
           "Comparaison thermodynamique"]
