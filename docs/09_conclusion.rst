.. _conclusion:

Conclusion et perspectives
==========================

CuCrystal Studio formalise un scénario pédagogique de récupération du cuivre
sous forme de CuSO₄·5H₂O par évaporation, cristallisation, lavage, filtration
et séchage. Sur la base imposée de 12 500 kg/h de solution, le moteur Python
obtient 1 516,255 kg/h de pentahydrate chimique dans un produit de
1 518,937 kg/h. Les indicateurs calculés sont une récupération de cuivre de
85,754 %, une pureté apparente de 99,823 % et une énergie thermique spécifique
estimée de 3 000,087 kWh/t d'hydrate. Ces chiffres sont des sorties de modèle,
à interpréter avec les hypothèses de :ref:`modelisation` et les bilans de
:ref:`resultats`.

Le projet fournit une chaîne de calcul traçable : le fichier DWSIM conserve un
flowsheet amont avec NRTL, Python ferme les bilans de matière et l'interface
Flask rend les paramètres, courants, graphiques, exports et compromis
d'optimisation accessibles. La documentation établit que les résultats aval
(cristaux, lavage, filtration, séchage, pureté et optimisation) proviennent
de Python et non d'un calcul natif complet de DWSIM.

Limites à conserver dans toute présentation
-------------------------------------------

* Le coefficient de solubilité est un calage local à 25 °C; l'effet de
  l'acidité, du fer et de la température n'est pas prédit.
* Le fichier DWSIM rapporte une paire eau/acide traitée idéale après échec
  d'estimation et des flashs solides défaillants; NRTL n'est donc pas validé
  pour ce mélange dans le dépôt.
* La pureté est une fraction massique apparente. Elle ne remplace pas une
  analyse de composition, de phase, d'humidité ou d'impuretés adsorbées.
* Les charges énergétiques sont des estimations mises à l'échelle et ne
  ferment pas un bilan d'enthalpie complet.
* Les résultats de l'optimiseur sont des compromis sous contraintes de
  scénario, non des réglages qualifiés à l'échelle industrielle.
* Aucune campagne expérimentale ni validation industrielle du procédé n'est
  déposée. Les correspondances très proches aux valeurs de référence mesurent
  seulement une reconstruction interne.

Perspectives vérifiables
------------------------

La priorité scientifique est de constituer un jeu de mesures dans le domaine
CuSO₄--H₂SO₄--FeSO₄ : solubilité du pentahydrate selon la température et
l'acidité, analyse de la liqueur mère, humidité/pureté du solide et rendement
de lavage. Ces données permettraient de remplacer le coefficient unique par
une relation d'équilibre documentée et de réexaminer les paramètres
thermodynamiques.

Une étape suivante devrait établir un bilan énergétique avec propriétés,
utilités, pertes et récupération de chaleur cohérents, puis confronter chaque
courant Python à une exécution DWSIM contrôlée. Enfin, des essais de filtration
et de séchage apporteraient les paramètres de transfert, le comportement du
gâteau et la stabilité du pentahydrate nécessaires pour élargir le domaine de
validité. Ces améliorations doivent rester accompagnées des fichiers source,
unités, versions et conditions de calcul décrits dans :ref:`reproductibilite`.
