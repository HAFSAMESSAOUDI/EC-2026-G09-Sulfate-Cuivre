"""Repères, géométrie, principe, réglages, formule, limite, résultat associé."""
UNITS = {
    "TK-101": ["Cuve d’alimentation", "tank", -10, -2, "Tampon continu à volume utile constant.", ["volume","rho","tank","temperature","pressure","cu","fe","acid"], r"\tau=V/Q", "Mélange homogène sans accumulation.", "residence"],
    "P-101": ["Pompe d’alimentation", "pump", -10, 2, "Compression centrifuge du liquide.", ["p1","eta1","pressure"], r"P=Q\Delta p/\eta", "Débit en m³/s, pression en Pa. Échauffement négligé."],
    "E-101": ["Préchauffeur", "heat", -6.6, 2, "Échange sensible à température de sortie imposée.", ["pre","dp1","cp"], r"\dot Q=\dot m c_p(T_s-T_e)", "Cp constant. Aucune vaporisation."],
    "V-101": ["Détente", "valve", -6, -.6, "Réduire la pression par laminage.", ["vac","pre"], r"\Delta p=p_e-p_s", "Température conservée par approximation, sans calcul de flash."],
    "EV-101": ["Évaporateur", "evap", -6, -3.7, "Chauffer et vaporiser l’eau libre au débit imposé.", ["evap","vac","cp"], r"P_{lat}=\dot m_v L_v", "Élévation ébullioscopique et précipitation dans EV non modélisées.", "latent"],
    "V-102": ["Séparateur vapeur-liquide", "separator", -2.9, -3.5, "Désengagement gravitaire de la vapeur.", ["vac","evap"], r"\dot m_l=\dot m_e-\dot m_v", "Vapeur d’eau pure, sans entraînement.", "concentrate"],
    "E-102": ["Condenseur", "heat", 1, -3.7, "Condenser puis sous-refroidir l’eau.", ["cond","vac"], r"\dot Q=-\dot m_v[L_v+c_{p,eau}(T_b-T_s)]", "Condensation totale, sans pertes."],
    "P-102": ["Pompe de concentrat", "pump", -2.9, -.5, "Relever la pression du concentrat.", ["p2","eta2"], r"P=Q\Delta p/\eta", "Masse volumique assimilée à celle de l’alimentation."],
    "E-103": ["Refroidisseur", "heat", -2.5, 2, "Refroidir avant cristallisation.", ["cool","dp2","cp"], r"\dot Q=\dot m c_p(T_s-T_e)", "Sans cristallisation anticipée."],
    "CR-101": ["Cristalliseur", "crystal", 1.5, 1.3, "Former le pentahydrate par cristallisation en continu.", ["cryst","time","acid","cu"], r"n=\min\left(\max(0,(m_{Cu}-r m_{acide})/M_{Cu}),m_{eau}/(5M_{eau})\right)", "Rapport local à 25 °C. Séjour utilisé pour le volume, sans cinétique.", "crystals"],
    "F-101": ["Centrifugeuse primaire", "centrifuge", 4.6, 2, "Séparer le gâteau de la liqueur mère.", ["r1","l1"], r"m_g=\eta m_h+f m_l", "Même fraction retenue pour chaque espèce dissoute."],
    "M-102": ["Lavage", "mixer", 5, -2, "Mélanger le gâteau et l’eau de lavage.", ["wash","washT"], r"m_s=m_g+m_{lav}", "Température de mélange non déterminée."],
    "R-102": ["Redissolution", "reactor", 8.3, -2.8, "Redissoudre une fraction de l’hydrate et libérer son eau liée.", ["loss"], r"m_{diss}=f m_h", "Taux imposé, sans modèle de solubilité.", "lost"],
    "F-102": ["Centrifugeuse finale", "centrifuge", 8.5, .6, "Extraire le filtrat de lavage.", ["r2","l2"], r"m_g=\eta m_h+f m_l", "Rétention uniforme, pas de sélectivité."],
    "D-101": ["Sécheur", "dryer", 10.3, 3.8, "Évaporer une fraction de l’eau libre du gâteau.", ["dryT","dry","hours"], r"m_{vap}=f m_{eau,libre}", "Hydrate préservé. Besoin latent seul, sans air ni pertes.", "drying"],
    "M-103": ["Collecteur", "mixer", 6, 4.7, "Réunir les eaux mères et le filtrat.", ["l1","l2"], r"m_{19}=m_{13}+m_{17}", "Aucune réaction. Réglages en amont.", "waste"],
}
