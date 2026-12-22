.. _contexte:

Présentation, contexte et périmètre
===================================

CuCrystal Studio étudie la récupération du cuivre sous forme de sulfate de
cuivre(II) pentahydraté, :math:`\mathrm{CuSO_4\cdot5H_2O}`, par concentration
d'une solution aqueuse puis cristallisation à 25 °C. Le travail couvre un
flowsheet DWSIM fourni avec le dépôt, un modèle massique et énergétique Python
et une interface Flask de consultation des résultats.

Le but est pédagogique : établir un modèle traçable, tester sa cohérence par
bilans et explorer des compromis opératoires. Il ne s'agit ni d'une
qualification industrielle, ni d'une campagne expérimentale réalisée par le
groupe. Cette distinction est essentielle pour interpréter tous les résultats
présentés dans la suite du document.

Contexte industriel
-------------------

Les solutions aqueuses contenant du cuivre constituent une ressource à
valoriser lorsque le cuivre peut être concentré puis récupéré dans une forme
solide manipulable. Dans le périmètre étudié, l'évaporation réduit la masse
d'eau libre, la cristallisation transfère le CuSO₄ vers le solide hydraté, puis
les séparations solides-liquides cherchent à limiter le départ de cuivre avec
la liqueur mère. Le lavage et le séchage agissent enfin sur les impuretés
retenues et l'eau libre du produit.

La problématique de génie des procédés est donc un compromis : évaporer assez
pour séparer du sel sans confondre une règle de calcul avec une solubilité
mesurée, conserver le cuivre dans le gâteau tout en limitant la liqueur
résiduelle, et comparer la production à une estimation énergétique. Le projet
ne dispose pas de données de site, de coûts, de capacités réelles ni de
spécifications commerciales du produit; ces éléments ne sont pas supposés.

Étude bibliographique dans le périmètre du dépôt
------------------------------------------------

Le dépôt trace une source laboratoire secondaire, Cutipa Calcino (2018), pour
la composition de l'essai 8 [CUTIPA2018]_. Sa référence complète n'est pas
archivée : elle est signalée de façon transparente dans :ref:`references`.
Les connaissances effectivement exploitables pour ce projet sont donc les
conditions d'alimentation transcrites, le fichier DWSIM et le code Python. Le
principe physicochimique, le choix NRTL et les limites de la cristallisation
sont développés dans :ref:`modelisation`, sans présenter une corrélation non
présente dans ces sources comme une donnée bibliographique.

Produit et problématique
------------------------

Le pentahydrate est un solide cristallin obtenu lorsque le sulfate de cuivre
anhydre dissous et l'eau s'associent selon la stœchiométrie :

.. math::
   :label: reaction_hydratation

   \mathrm{CuSO_4 + 5H_2O \rightleftharpoons CuSO_4\cdot5H_2O}.

Dans :eq:`reaction_hydratation`, les quantités stœchiométriques sont exprimées
en moles. La réaction sert ici à fermer le bilan de matière de l'hydrate ; elle
ne fournit pas une cinétique de nucléation, de croissance ou de dissolution.
La difficulté du procédé est de concentrer suffisamment la liqueur, d'obtenir
un solide hydraté, puis de limiter les pertes de cuivre vers les eaux mères et
le lavage.

Le cas de référence retenu dans le dépôt reprend la composition d'un essai
publié à l'échelle laboratoire par Cutipa Calcino [CUTIPA2018]_. Il est mis à
l'échelle de façon hypothétique, avec un débit volumique de 10 m³/h et une
masse volumique fixée à 1 250 kg/m³. Ces deux derniers paramètres ne sont pas
des mesures de l'étude de laboratoire.

Objectifs du projet
-------------------

Les objectifs opérationnels sont les suivants :

* représenter l'enchaînement alimentation, évaporation, séparation vapeur-
  liquide, refroidissement, cristallisation, lavage, filtration et séchage ;
* calculer les débits, compositions massiques, fermeture des bilans et une
  estimation de charges thermiques locales ;
* comparer les valeurs Python aux valeurs de référence transcrites du rapport
  technique du groupe, sans les présenter comme une contre-validation DWSIM ;
* analyser quatre objectifs d'optimisation sous contraintes : récupération,
  pureté apparente, énergie spécifique et compromis multiobjectif.

Sources et niveau de preuve
---------------------------

Les données sont hiérarchisées afin d'éviter de confondre mesure, hypothèse et
sortie de calcul.

.. list-table:: Origine des informations utilisées
   :header-rows: 1
   :widths: 24 31 45

   * - Niveau
     - Source dans le projet
     - Utilisation et limite
   * - Données expérimentales de référence
     - Essai 8 de Cutipa Calcino [CUTIPA2018]_
     - Composition 45 g/L Cu, 2,5 g/L Fe et 180 g/L H₂SO₄ ; les résultats
       laboratoire guident le calage local, mais ne sont pas reproduits ici.
   * - Données transcrites du rapport interne
     - ``Python/reference.py`` et commentaires des équipements
     - Valeurs nominales de débits, charges et comparaisons ; le rapport source
       n'est pas déposé séparément dans le dépôt.
   * - Hypothèses de scénario
     - ``Python/inputs_a.py``
     - Débit 12 500 kg/h, masse volumique 1 250 kg/m³, fonctionnement
       8 000 h/an, rétentions, lavage et séchage.
   * - Résultats simulés
     - ``Python/scenario_a.py`` et ``Python/optimizer.py``
     - Calculs déterministes du modèle ; ils ne constituent pas une mesure.
   * - Flowsheet logiciel
     - ``DWSIM/crista.dwxmz``
     - Le fichier DWSIM 11.0.1 contient le sous-ensemble amont ; les étapes
       comptables aval sont explicitées par Python.

Données expérimentales et passage à l'échelle
----------------------------------------------

Le tableau suivant sépare les valeurs expérimentales rapportées de celles qui
sont imposées par le scénario industriel pédagogique.

.. list-table:: Données d'entrée nominales
   :header-rows: 1
   :widths: 29 18 16 37

   * - Grandeur
     - Valeur
     - Unité
     - Statut
   * - Cuivre élémentaire
     - 45
     - g/L
     - Donnée de l'essai de référence.
   * - Fer élémentaire
     - 2,5
     - g/L
     - Donnée de l'essai de référence, sans étape de purification dédiée.
   * - Acide sulfurique libre
     - 180
     - g/L
     - Donnée de l'essai de référence ; son effet n'est pas recalculé par la
       corrélation de solubilité Python.
   * - Débit massique de solution
     - 12 500
     - kg/h
     - Hypothèse de passage à l'échelle.
   * - Masse volumique
     - 1 250
     - kg/m³
     - Hypothèse utilisée seulement pour convertir débit massique et volumique.
   * - Température de cristallisation
     - 25
     - °C
     - Point de calage local du modèle Python.
   * - Heures annuelles de fonctionnement
     - 8 000
     - h/an
     - Hypothèse de production annuelle, non une disponibilité démontrée.

Le passage du débit massique au débit volumique est appliqué par :

.. math::
   :label: debit_volumique

   \dot V = \frac{\dot m_{\mathrm{alim}}}{\rho}.

Avec :math:`\dot m_{\mathrm{alim}}=12\,500\ \mathrm{kg\,h^{-1}}` et
:math:`\rho=1\,250\ \mathrm{kg\,m^{-3}}`, on obtient
:math:`\dot V=10\ \mathrm{m^3\,h^{-1}}`. Cette application numérique est une
conversion d'hypothèse ; elle ne démontre pas la masse volumique d'une liqueur
industrielle réelle.

Périmètre et exclusions
-----------------------

La cristallisation est modélisée comme une séparation à l'équilibre local
calibrée à 25 °C. Les activités ioniques, la spéciation aqueuse, les courbes de
solubilité complètes, les distributions granulométriques, les temps de séjour,
les cinétiques et les propriétés de transfert ne sont pas identifiés. Les
paramètres d'interaction NRTL pour ce système multisalé ne sont pas publiés
dans le dépôt ; aucune prédiction d'activité ionique, de pH ou de solubilité
hors calage n'est donc revendiquée.
