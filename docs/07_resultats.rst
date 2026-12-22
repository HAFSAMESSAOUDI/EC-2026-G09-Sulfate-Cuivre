.. _resultats:

Résultats calculés, bilans et validation interne
================================================

Cette page rapporte la sortie de ``Python.scenario_a.simulate({})`` sur la
base nominale de décembre 2026. Les résultats sont des sorties simulées. Les
quelques valeurs de comparaison sont des lectures ou reconstructions du
rapport technique interne transcrites dans ``Python/reference.py``; elles ne
sont pas une seconde exécution de DWSIM et ne constituent pas des données
expérimentales.

Bilans de matière globaux
-------------------------

Le bilan global englobe l'alimentation fraîche et l'eau de lavage :

.. math::
   :label: global_mass_balance

   \dot m_{FEED}+\dot m_{lavage}=
   \dot m_{condensat}+\dot m_{produit}+
   \dot m_{rejet}+\dot m_{vapeur,sec}.

Tous les débits sont en :math:`\mathrm{kg\,h^{-1}}`. L'hypothèse est un régime
stationnaire, sans accumulation et avec l'hydratation traitée comme transfert
interne d'eau. L'application numérique est :

.. math::
   :label: global_mass_application

   12\,500{,}000+100{,}000=
   5\,799{,}950+1\,518{,}937+5\,273{,}238+7{,}875
   =12\,600{,}000.

Le résidu global retourné est 0,0 kg/h à la précision numérique. Cette
fermeture confirme que les règles de split, d'hydratation et de séchage sont
compatibles entre elles; elle ne valide pas les paramètres qui les gouvernent.

.. list-table:: Courants structurants du scénario nominal
   :header-rows: 1
   :widths: 13 18 14 14 14 14 13

   * - Courant
     - Débit total (kg/h)
     - H₂O libre
     - CuSO₄
     - FeSO₄
     - H₂SO₄
     - CuSO₄·5H₂O
   * - FEED-001
     - 12 500,000
     - 9 501,727
     - 1 130,269
     - 68,004
     - 1 800,000
     - 0,000
   * - CONDENSAT
     - 5 799,950
     - 5 799,809
     - 0,000
     - 0,000
     - 0,141
     - 0,000
   * - A-07, concentrat
     - 6 700,050
     - 3 701,918
     - 1 130,269
     - 68,004
     - 1 799,859
     - 0,000
   * - 18, hydrate avant lavage
     - 1 523,874
     - 0,000
     - 0,000
     - 0,000
     - 0,000
     - 1 523,874
   * - 30, gâteau filtré
     - 1 526,812
     - 8,290
     - 0,400
     - 0,068
     - 1,800
     - 1 516,255
   * - 29, produit
     - 1 518,937
     - 0,414
     - 0,400
     - 0,068
     - 1,800
     - 1 516,255
   * - 35, rejet
     - 5 273,238
     - 3 246,625
     - 160,618
     - 67,936
     - 1 798,059
     - 0,000

Le pentahydrate du courant 18 provient de 974,122 kg/h de CuSO₄ et de
549,753 kg/h d'eau liée, selon :eq:`hydrate_mass`. Le rejet contient encore
160,618 kg/h de CuSO₄ compté dans la liqueur mère et le filtrat; c'est le
principal poste de cuivre non récupéré dans ce modèle.

Bilans par équipement
----------------------

``scenario_a.py`` construit 18 bilans de nœuds et un bilan global. Chaque
nœud ferme simultanément la masse, les cinq espèces et les éléments Cu, Fe, H,
O et S, avec la tolérance de :eq:`python_balance_tolerance`.

.. list-table:: Résumé par opération au point nominal
   :header-rows: 1
   :widths: 17 29 28 26

   * - Bloc
     - Entrée(s)
     - Sortie(s) et résultat
     - Hypothèse déterminante
   * - P-101, E-101, V-101
     - 12 500 kg/h de solution.
     - Débit conservé; 2 bar, 65 °C, puis 0,60 bar selon les consignes.
     - Pas de perte de matière dans ces blocs.
   * - HT-2, V-1, E-102
     - 12 500 kg/h à l'évaporation.
     - 5 799,950 kg/h de condensat et 6 700,050 kg/h de concentrat.
     - Eau évaporée et trace acide prescrites.
   * - CRY-1
     - 6 700,050 kg/h de concentrat.
     - 974,122 kg/h de CuSO₄ séparé et 5 725,928 kg/h de liqueur.
     - Solubilité locale constante à 25 °C.
   * - CS-2, MIX-1, RCONV-1
     - CuSO₄ séparé et eau liée.
     - 1 523,874 kg/h de pentahydrate.
     - Hydratation stœchiométrique, sans cinétique.
   * - SPL-1, MIX-2
     - Hydrate et liqueur résiduelle.
     - 1 627,398 kg/h de gâteau humide avant lavage.
     - 2 % de liqueur retenue.
   * - MIX-3, R-102
     - Gâteau + 100 kg/h d'eau.
     - 1 727,398 kg/h vers filtration, dont 1 516,255 kg/h d'hydrate.
     - 0,5 % d'hydrate redissous.
   * - CS-3
     - Suspension lavée.
     - 1 526,812 kg/h de gâteau et 200,586 kg/h de filtrat.
     - Hydrate intégralement retenu, 5 % du liquide conservé.
   * - DRY-2
     - Gâteau humide.
     - 1 518,937 kg/h de produit et 7,875 kg/h de vapeur.
     - 95 % de l'eau libre retirée, hydrate conservé.
   * - M-103
     - Liqueur mère et filtrat.
     - 5 273,238 kg/h de rejet.
     - Addition sans réaction ni traitement aval.

Bilans énergétiques et énergie spécifique
------------------------------------------

Les charges suivantes sont des estimations locales issues de
``reference.estimate``. Une charge négative est une extraction. Elles ne
ferment pas un bilan d'enthalpie, car les enthalpies des espèces, utilités,
pertes thermiques et chaleur réelle de cristallisation ne sont pas calculées.

.. list-table:: Charges nominales utilisées par le modèle
   :header-rows: 1
   :widths: 17 20 20 43

   * - Bloc
     - Charge (kW)
     - Signe
     - Statut
   * - P-101
     - 0,420
     - pompe
     - Valeur de référence transcrite.
   * - E-101
     - 531,370
     - apport
     - Charge de préchauffage transcrite.
   * - HT-2
     - 4 005,400
     - apport
     - Estimation contenant une part latente à 2 300 kJ/kg.
   * - E-102
     - −4 054,040
     - extraction
     - Valeur de condensation transcrite.
   * - P-102
     - 0,130
     - pompe
     - Valeur de référence transcrite.
   * - CRY-1
     - −415,747
     - extraction
     - Valeur lue, non une chaleur de cristallisation recalculée.
   * - RCONV-1
     - −507,407
     - extraction
     - Valeur équivalente mise à l'échelle par le débit d'hydrate.
   * - R-102
     - 2,540
     - apport
     - Estimation liée au lavage imposé.
   * - DRY-2
     - 9,586
     - apport
     - Charge de paroi mise à l'échelle, sans modèle de transfert.

La somme des apports thermiques hors pompes est 4 548,896 kW; les extractions
totalisent 4 977,194 kW et les pompes 0,550 kW. En appliquant
:eq:`specific_energy`, l'énergie thermique spécifique est
3 000,087 kWh/t de pentahydrate. Ce chiffre est utile pour comparer des
scénarios *dans le même code*; il ne doit pas être converti en coût ou en
consommation d'usine sans données d'utilités et rendement énergétique.

Récupération, pureté et production
----------------------------------

.. list-table:: Indicateurs calculés
   :header-rows: 1
   :widths: 32 20 20 28

   * - Indicateur
     - Valeur
     - Unité
     - Interprétation
   * - CuSO₄ séparé par CRY-1
     - 974,122
     - kg/h
     - Solide anhydre avant hydratation.
   * - Pentahydrate final
     - 1 516,255
     - kg/h
     - Masse chimique CuSO₄·5H₂O dans le produit.
   * - Produit humide résiduel
     - 1 518,937
     - kg/h
     - Inclut les impuretés et l'eau libre restante.
   * - Récupération cuivre
     - 85,754
     - %
     - Calcul de :eq:`recovery`, fondé sur le bilan de CuSO₄.
   * - Pureté apparente
     - 99,823
     - %
     - Calcul de :eq:`apparent_purity`, non analyse chimique.
   * - Humidité calculée
     - 0,0273
     - % sur matière non aqueuse
     - Rapport de l'eau libre du produit à sa masse non aqueuse.
   * - Production annuelle d'hydrate
     - 12 130,040
     - t/an
     - Produit hydraté × 8 000 h/an, hypothèse de disponibilité.

Comparaison disponible et limites
---------------------------------

.. list-table:: Contrôle de reconstruction interne
   :header-rows: 1
   :widths: 28 18 17 17 20

   * - Grandeur
     - Référence interne
     - Python
     - Écart relatif
     - Nature de la référence
   * - CuSO₄ séparé
     - 974,108 kg/h
     - 974,122 kg/h
     - 0,0014 %
     - Valeur lue.
   * - Hydrate final
     - 1 516,230 kg/h
     - 1 516,255 kg/h
     - 0,0017 %
     - Valeur reconstruite.
   * - Produit brut
     - 1 518,920 kg/h
     - 1 518,937 kg/h
     - 0,0011 %
     - Valeur lue.
   * - Pureté apparente
     - 99,820 %
     - 99,823 %
     - 0,0034 %
     - Valeur reconstruite.
   * - Récupération Cu
     - 85,750 %
     - 85,754 %
     - 0,0047 %
     - Valeur reconstruite.
   * - Condensat
     - 5 799,950 kg/h
     - 5 799,950 kg/h
     - 0,0000 %
     - Valeur lue.

Les faibles écarts mesurent la fidélité d'une reconstruction aux valeurs qui
l'ont alimentée. Ils ne mesurent pas un écart DWSIM/Python indépendant et ne
valident ni NRTL ni la solubilité. Le fichier ``Resultats/comparaison.csv`` ne
contient intentionnellement qu'un en-tête : aucun tableau DWSIM/Python avec
conditions identiques n'a été déposé. Il faudra le remplir seulement après une
relance documentée de DWSIM avec les mêmes constituants, unités et conditions.
