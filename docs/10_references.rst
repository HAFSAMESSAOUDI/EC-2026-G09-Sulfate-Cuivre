.. _references:

Références et traçabilité des sources
=====================================

La bibliographie ci-dessous distingue les sources effectivement présentes dans
le dépôt des références secondaires dont la notice complète n'y est pas
archivée. Cette distinction évite de compléter artificiellement des DOI, titres
ou résultats non vérifiables.

Sources internes primaires
--------------------------

* **Groupe 09, FST Settat (décembre 2026).** ``Python/inputs_a.py``,
  ``reference.py``, ``scenario_a.py``, ``optimizer.py`` et tests associés.
  Sources exécutables des hypothèses, calculs, valeurs de référence transcrites
  et optimisation.
* **Groupe 09, FST Settat (décembre 2026).** ``DWSIM/crista.dwxmz``.
  Flowsheet natif, métadonnées DWSIM 11.0.1, composants, paramètres NRTL,
  réaction et journal de calcul analysés dans :ref:`dwsim`.
* **Groupe 09, FST Settat (décembre 2026).**
  ``Presentation/cristallisation de cuivre .pptx``. Présentation finale
  archivée, composée de diapositives visuelles; elle ne fournit pas un tableau
  de résultats machine lisible séparément.
* **Groupe 09, FST Settat (décembre 2026).** ``GUI/``. Sources Flask,
  gabarits et ressources de CuCrystal Studio décrits dans :ref:`gui`.
* **Groupe 09, FST Settat (décembre 2026).** ``Resultats/comparaison.csv``.
  Gabarit de comparaison à compléter par des calculs sur une base commune; il
  ne contient pas de valeurs au moment de la rédaction.

Source expérimentale citée indirectement
-----------------------------------------

.. [CUTIPA2018] Cutipa Calcino (2018), essai 8, tableaux 15 et 16, cité dans
   le rapport technique interne du Groupe 09. Le dépôt indique les
   concentrations 45 g/L Cu, 2,5 g/L Fe et 180 g/L H₂SO₄, mais ne contient ni
   le titre complet, ni l'éditeur ou revue, ni DOI/URL de cette source. Cette
   référence est donc utilisée uniquement comme trace d'origine des conditions
   d'alimentation, et non comme preuve indépendante des résultats calculés.

Références logicielles et de méthode
------------------------------------

* **DWSIM Project.** DWSIM, fichier de simulation 11.0.1 archivé ci-dessus.
  La configuration effective prévaut sur les possibilités générales du
  logiciel; les limites observées dans le journal sont rapportées sans les
  masquer.
* **Python Software Foundation.** Python 3.11 (version testée par le projet)
  et Python 3.12 (version du workflow de documentation). Les versions exactes
  de bibliothèques sont figées dans ``GUI/requirements.txt`` et
  ``docs/requirements.txt``.
* **SciPy** et **pymoo**, versions respectivement 1.18.1 et 0.6.2 déclarées
  par le projet. Ils exécutent les algorithmes documentés dans
  :ref:`optimisation`; ils ne sont pas sources de données thermodynamiques.

Référencement dans les chapitres
--------------------------------

Les données de l'essai de référence sont citées par ``[CUTIPA2018]_`` dans le
contexte. Pour les nombres produits par le logiciel, la référence la plus
précise est le module Python ou le fichier DWSIM indiqué dans le texte. Les
figures affichées sont soit des captures présentes dans ``docs/_static``, soit
le schéma vectoriel explicatif ``procede.svg`` créé pour cette documentation.
