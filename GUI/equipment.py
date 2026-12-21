"""Disposition illustrative. Les coordonnées servent uniquement au rendu."""
UNITS = {
    "TK-01": ["Cuve d’alimentation", "tank", -9, 1, "Stocker la solution.", ["mass", "volume", "cu", "fe", "so4"], "Inventaire"],
    "P-01": ["Pompe centrifuge", "pump", -6, 3, "Transférer la solution.", ["volume", "loss"], "Puissance hydraulique"],
    "R-01": ["Réacteur agité", "reactor", -5, -2, "Préparer la purification du fer.", ["ph", "reagent", "time"], "Bilan du fer"],
    "F-01": ["Filtre-presse", "filter", -2, 3, "Retenir les précipités.", ["filter", "loss"], "Masse de gâteau"],
    "HX-01": ["Échangeur", "heat", -1, -2, "Réchauffer le filtrat.", ["temperature", "pressure"], "Charge thermique"],
    "EV-01": ["Évaporateur", "evap", 2, -3, "Concentrer la solution.", ["evapT", "evapP"], "Eau évaporée"],
    "V-01": ["Séparateur", "separator", 5, -3, "Séparer liquide et vapeur.", ["evapP"], "Bilan de phases"],
    "CR-01": ["Cristalliseur", "crystal", 3, 2, "Former les cristaux hydratés.", ["crystT", "crystTime"], "Équilibre solide-liquide"],
    "CF-01": ["Centrifugeuse", "centrifuge", 7, 2, "Séparer cristaux et liqueur mère.", ["centrifuge"], "Récupération des solides"],
    "DR-01": ["Sécheur rotatif", "dryer", 9, -2, "Retirer l’humidité superficielle.", ["time"], "Bilan d’humidité"],
    "TK-02": ["Silo de produit", "silo", 11, 2, "Stocker le pentahydrate.", [], "Capacité de stockage"],
}
STREAMS = [
    ("Entrée", "TK-01", "Solution"), ("TK-01", "P-01", "Solution"),
    ("P-01", "R-01", "Solution"), ("R-01", "F-01", "Solution"),
    ("F-01", "HX-01", "Solution"), ("HX-01", "EV-01", "Solution"),
    ("EV-01", "V-01", "Mélange"), ("V-01", "CR-01", "Solution"),
    ("CR-01", "CF-01", "Suspension"), ("CF-01", "DR-01", "Cristaux"),
    ("DR-01", "TK-02", "Cristaux"), ("V-01", "Sortie", "Vapeur"),
    ("Utilités", "CR-01", "Eau"), ("Utilités", "EV-01", "Vapeur"),
    ("F-01", "Résidus", "Gâteau"), ("CF-01", "Sortie", "Liqueur mère"),
]
