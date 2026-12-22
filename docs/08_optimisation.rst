.. _optimisation:

Optimisation scientifique et compromis de Pareto
================================================

L'optimisation est un calcul local sur le même moteur que les bilans :
``Python.optimizer.optimize`` appelle ``Python.scenario_a.simulate`` à chaque
évaluation. Elle ne relance pas DWSIM et elle n'ajoute aucune corrélation de
solubilité, de transfert ou de cinétique. Son intérêt est de comparer des
consignes compatibles avec les hypothèses explicites du scénario A.

Variables de décision et domaine
--------------------------------

.. list-table:: Variables réellement optimisées
   :header-rows: 1
   :widths: 23 18 19 40

   * - Variable
     - Domaine
     - Unité
     - Effet codé
   * - ``evap``
     - 5 200 à 6 500
     - kg/h
     - Concentration, masse cristallisée et charge de HT-2.
   * - ``l1``
     - 0,5 à 5,0
     - %
     - Rétention de liqueur au premier égouttage.
   * - ``l2``
     - 1,0 à 8,0
     - %
     - Liquide conservé par le gâteau après filtration.
   * - ``dry``
     - 88,0 à 99,0
     - %
     - Part d'eau libre retirée au séchage.

Le débit d'alimentation et les concentrations de cuivre, fer et acide sont
fixés pendant une campagne. Les paramètres ``wash``, ``loss`` et ``yieldPct``
ne sont pas des variables d'optimisation : le moteur ne contient pas de
relation prédictive permettant d'associer leur variation à la qualité ou à la
solubilité. Le mode imposé est remplacé par le mode calibré pour éviter
d'optimiser un rendement arbitrairement fixé.

Contraintes
-----------

À partir de la référence nominale, le code impose :

.. math::
   :label: optimization_constraints

   \begin{aligned}
   \dot m_{hydrate} &\geq 0{,}99\,\dot m_{hydrate,0},\\
   R_{Cu} &\geq \max(80, R_{Cu,0}-0{,}75),\\
   P_{app} &\geq \max(99{,}5, P_{app,0}-0{,}10),\\
   N_{sec} &\leq 3.
   \end{aligned}

Les débits sont en :math:`\mathrm{kg\,h^{-1}}`, :math:`R_{Cu}` et
:math:`P_{app}` en %, et :math:`N_{sec}` est le nombre entier de sécheurs
indicatif. Avec le cas nominal, les seuils calculés sont 1 501,092 kg/h
d'hydrate, 85,004 % de récupération, 99,723 % de pureté apparente et trois
sécheurs. Ce sont des contraintes de scénario, pas des limites de
fonctionnement démontrées d'un équipement industriel.

Les objectifs sont, selon le mode :

.. math::
   :label: optimization_objectives

   \max R_{Cu}, \qquad \max P_{app}, \qquad \min e_{th},
   \qquad \min\left(-R_{Cu},-P_{app},e_{th}\right).

:math:`e_{th}` est l'énergie spécifique de :eq:`specific_energy`. Les trois
premiers problèmes sont résolus par ``scipy.optimize.differential_evolution``;
le dernier emploie NSGA-II de pymoo. Une graine de 20261221 est définie par le
code. La fonction monoobjectif ajoute une pénalité aux violations; NSGA-II
reçoit les quatre contraintes directement.

Résultat reproductible de la campagne nominale
----------------------------------------------

La campagne suivante a été exécutée avec les versions déclarées dans
``GUI/requirements.txt`` et les paramètres nominaux. Les valeurs sont fournies
pour rendre compte du comportement réel de l'implémentation actuelle; de très
petites différences de dernier chiffre peuvent apparaître avec d'autres
versions de SciPy ou pymoo.

.. list-table:: Solutions sélectionnées par le moteur
   :header-rows: 1
   :widths: 18 13 12 12 12 13 13 13 13

   * - Objectif
     - ``evap``
     - ``l1``
     - ``l2``
     - ``dry``
     - Récup. (%)
     - Pureté (%)
     - Énergie (kWh/t)
     - Hydrate (kg/h)
   * - Récupération
     - 6 500,000
     - 1,932
     - 2,665
     - 94,856
     - 88,354
     - 99,913
     - 3 195,020
     - 1 562,226
   * - Pureté
     - 5 977,771
     - 0,500
     - 1,000
     - 99,000
     - 86,415
     - 99,989
     - 3 046,224
     - 1 527,939
   * - Énergie spécifique
     - 5 597,827
     - 0,616
     - 1,000
     - 91,906
     - 85,004
     - 99,982
     - 2 935,224
     - 1 502,994
   * - Compromis Pareto sélectionné
     - 6 225,380
     - 0,500
     - 1,014
     - 98,984
     - 87,334
     - 99,989
     - 3 116,620
     - 1 544,196

Tous les points du tableau sont marqués ``feasible`` par le code. Le maximum
de récupération est obtenu au plafond d'évaporation, avec une hausse de
l'énergie spécifique; le minimum énergétique s'approche logiquement des
contraintes de production et de récupération. Ces observations décrivent le
modèle local et non une recette de conduite industrielle.

Lecture du front de Pareto
--------------------------

Une solution est non dominée si aucune autre solution faisable n'améliore à la
fois la récupération et la pureté tout en diminuant l'énergie spécifique.
Formellement, pour les objectifs orientés :

.. math::
   :label: pareto_dominance

   a \prec b \Longleftrightarrow
   \left(R_a\geq R_b\right)\wedge
   \left(P_a\geq P_b\right)\wedge
   \left(e_a\leq e_b\right)
   \wedge\left[\left(R_a>R_b\right)\vee\left(P_a>P_b\right)
   \vee\left(e_a<e_b\right)\right].

Les trois indicateurs :math:`R`, :math:`P` et :math:`e` ont les unités
précédentes. Cette relation suppose que les contraintes sont satisfaites et
que les trois critères sont pertinents à comparer; elle n'exprime aucune
préférence économique. L'interface choisit un point équilibré après une
normalisation min--max de ces trois objectifs, mais l'utilisateur peut retenir
un autre point du front selon ses priorités.

Utilisation responsable
-----------------------

Avant d'appliquer une solution dans l'interface, comparer ses consignes au
domaine du tableau et vérifier les notes de validité de ``simulate``. Ne pas
extrapoler au-delà de 25 °C ni interpréter les résultats comme une validation
de NRTL, de la stabilité du pentahydrate, de la filtration ou du séchage. Une
optimisation industrielle nécessiterait au minimum des mesures de solubilité,
des données de transfert et de cycle, des coûts d'utilités et des contraintes
équipement vérifiées.
