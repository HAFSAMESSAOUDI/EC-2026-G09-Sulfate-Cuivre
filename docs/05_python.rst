.. _python:

Moteur Python : architecture, calculs et contrôles
===================================================

Le moteur scientifique est autonome du logiciel DWSIM : il calcule un scénario
de bilan massique, des indicateurs et des estimations de charges à partir de
paramètres explicitement fournis. Il est appelé par Flask, mais peut être
utilisé directement pour les tests et les calculs reproductibles.

Architecture
------------

.. list-table:: Modules et responsabilités
   :header-rows: 1
   :widths: 25 30 45

   * - Module
     - Responsabilité
     - Résultat ou contrôle
   * - ``inputs_a.py``
     - Paramètres nominaux et validation des saisies.
     - Rejette une clé inconnue, une fraction hors 0--100 %, une valeur non finie
       ou un débit d'alimentation nul.
   * - ``properties_a.py``
     - Espèces, masses molaires, transferts d'hydratation et bilan atomique.
     - Vecteurs ordonnés : eau libre, CuSO₄, FeSO₄, H₂SO₄, CuSO₄·5H₂O.
   * - ``balances.py``
     - Fermeture massique, par espèce et par élément.
     - Lève une erreur si le résidu dépasse la tolérance numérique relative.
   * - ``reference.py``
     - Coefficient de solubilité local, valeurs de référence transcrites et
       estimation proportionnelle des charges.
     - Ne contient pas une base de données de propriétés complète.
   * - ``scenario_a.py``
     - Construction des 26 courants, 18 bilans d'équipements et bilan global.
     - ``simulate`` renvoie paramètres, courants, bilans, métriques et charges.
   * - ``optimizer.py``
     - Recherche monoobjectif et multiobjectif bornée.
     - Réutilise exclusivement ``simulate``; voir :ref:`optimisation`.

Le flux de calcul est ``validate → simulate → balances/metrics → API Flask ou
export``. Les fonctions ne lancent pas DWSIM, n'accèdent pas au réseau et ne
modifient pas les fichiers de résultats durant un calcul.

Paramètres modifiables
----------------------

.. list-table:: Entrées acceptées par ``Python.inputs_a.validate``
   :header-rows: 1
   :widths: 22 16 17 45

   * - Clé
     - Défaut
     - Unité
     - Rôle et restriction
   * - ``feed``
     - 12 500
     - kg/h
     - Débit frais, strictement positif.
   * - ``cu`` / ``fe`` / ``acid``
     - 45 / 2,5 / 180
     - g/L
     - Concentrations d'entrée; le modèle reconstruit les sels et ne prédit pas
       les activités ioniques.
   * - ``evap``
     - 5 799,809
     - kg/h
     - Eau évaporée; doit laisser assez d'eau libre pour le bilan et l'hydrate.
   * - ``mode``
     - ``calibrated``
     - –
     - ``calibrated`` emploie la solubilité locale; ``imposed`` emploie le
       rendement ``yieldPct``.
   * - ``yieldPct``
     - 86,1848
     - %
     - Actif seulement en mode imposé, sur CuSO₄ anhydre séparé.
   * - ``l1`` / ``l2``
     - 2 / 5
     - %
     - Rétentions liquides prescrites après égouttage et filtration.
   * - ``wash``
     - 100
     - kg/h
     - Eau ajoutée au lavage à 20 °C.
   * - ``loss``
     - 0,5
     - %
     - Fraction d'hydrate redissoute, imposée indépendamment du lavage.
   * - ``dry``
     - 95
     - %
     - Fraction d'eau libre retirée au séchage; pas d'eau de cristallisation.

Les concentrations font partie du domaine de scénario, pas d'une corrélation
généralisable. Toute modification de ``cu``, ``fe``, ``acid``, ``feed`` ou
``evap`` est signalée par le moteur comme extrapolation locale à 25 °C.

Bilans programmés
-----------------

Pour un équipement sans réaction, le résidu massique contrôlé est :

.. math::
   :label: python_mass_closure

   \varepsilon_m=\sum_i \dot m_{i,in}-\sum_i\dot m_{i,out}.

Pour les blocs d'hydratation et de dissolution, le vecteur attendu est obtenu
après application de la stœchiométrie de :eq:`hydrate_mass`. Les variables
:math:`\dot m_i` sont en :math:`\mathrm{kg\,h^{-1}}` et
:math:`\varepsilon_m` dans la même unité. La condition de succès appliquée par
``balance`` est :

.. math::
   :label: python_balance_tolerance

   \max_j |\varepsilon_j| \leq 10^{-9}\max(\dot m_{in},1).

Les :math:`\varepsilon_j` couvrent la masse, les cinq espèces et les éléments
Cu, Fe, H, O et S. Cette tolérance est numérique; elle démontre la cohérence
algébrique du modèle, non la validité des hypothèses physiques. Au nominal, le
résidu de masse global retourné est 0,0 kg/h à la précision flottante affichée.

Énergie estimée
---------------

``reference.estimate`` applique les charges de référence au prorata des débits
locaux. Pour HT-2, elle sépare une part latente de :math:`L_v=2\,300\
\mathrm{kJ\,kg^{-1}}` et une part sensible ajustée. La consommation thermique
spécifique affichée est :

.. math::
   :label: specific_energy

   e_{th}=\frac{1000\sum_{k\in\mathcal{H}^{+}}\dot Q_k}
   {\dot m_{hydrate}}.

:math:`\dot Q_k` est en kW, :math:`\dot m_{hydrate}` en kg/h et
:math:`e_{th}` en kWh/t de pentahydrate. :math:`\mathcal{H}^{+}` ne contient
que les charges positives non-pompes du dictionnaire de référence. Au nominal,
la somme vaut 4 548,896 kW et :math:`e_{th}=3\,000{,}087\ \mathrm{kWh\,t^{-1}}`.
Les hypothèses sont une proportionnalité locale, des charges de référence
transcrites et l'absence de récupération de chaleur. Le résultat sert à
comparer les scénarios de ce modèle; ce n'est pas une consommation mesurée.

API Python documentée par Autodoc
---------------------------------

Les entrées suivantes sont générées depuis les modules réellement importables
du dépôt. Napoleon est activé dans ``conf.py`` pour interpréter d'éventuelles
docstrings Google ou NumPy, sans exiger de dépendance scientifique lors de la
construction de cette page.

.. autofunction:: Python.inputs_a.validate

.. autofunction:: Python.scenario_a.simulate

.. autofunction:: Python.scenario_a.explore

.. autofunction:: Python.optimizer.optimize

Exécuter et tester
------------------

Depuis la racine du dépôt, sous Python 3.11 :

.. code-block:: powershell

   python -m unittest Python.test_scenario_a -v
   python -c "from Python.scenario_a import simulate; print(simulate({})['metrics'])"

Le premier appel vérifie les références internes, les bilans de tous les blocs,
le mode imposé, le calcul énergétique, l'exploration et les entrées invalides.
Le second affiche les indicateurs du scénario nominal. Les unités retournées
sont précisées dans les clés : les débits sont majoritairement en kg/h, les
charges en kW, les fractions en 0--1 et les indicateurs affichés en % lorsque
leur nom le spécifie.

Les objets retournés sont sérialisables par Flask. ``streams`` contient les
compositions massiques et molaires, ``balances`` les résidus, ``metrics`` les
indicateurs synthétiques, ``power`` les charges par bloc et ``notes`` les
avertissements de validité. Les calculs invalides produisent une exception
``ValueError`` plutôt qu'une valeur fictive.
