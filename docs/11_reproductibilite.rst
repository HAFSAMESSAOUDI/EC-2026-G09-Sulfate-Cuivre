.. _reproductibilite:

Reproduction du travail
=======================

Cette procédure permet de reconstruire les calculs, l'interface et la
documentation à partir de la racine du dépôt. Elle distingue les exécutions
réellement automatisées des fichiers qui doivent être ouverts avec un logiciel
tiers.

Fichiers et versions
--------------------

.. list-table:: Éléments nécessaires
   :header-rows: 1
   :widths: 28 32 40

   * - Élément
     - Version ou emplacement
     - Usage
   * - Python de calcul
     - Python 3.11 testé dans les READMEs.
     - Tests du scénario, GUI et exports.
   * - Documentation
     - Sphinx 9.1.0, ``docs/requirements.txt``.
     - Construction HTML locale et dans ``docs-build``.
   * - Workflow GitHub Actions
     - Python 3.12, ``.github/workflows/documentation.yml``.
     - Exécute ``sphinx -n -W --keep-going`` sur les push/PR vers ``main``.
   * - DWSIM
     - 11.0.1 indiqué par ``DWSIM/crista.dwxmz``.
     - Consultation/recalcul prudent du flowsheet natif.
   * - Moteur scientifique
     - ``Python/inputs_a.py`` à ``Python/optimizer.py``.
     - Source des valeurs présentées dans cette documentation.
   * - Interface
     - ``GUI/app.py``, ``GUI/requirements.txt``.
     - Consultation interactive et exports CSV/PDF.
   * - Résultats
     - ``Resultats/comparaison.csv``.
     - Gabarit de comparaison, volontairement sans données inventées.

Calcul de référence et tests
----------------------------

Créer un environnement pour la GUI et les optimisations :

.. code-block:: powershell

   python -m venv .venv
   .\.venv\Scripts\python -m pip install -r GUI/requirements.txt
   .\.venv\Scripts\python -m unittest Python.test_scenario_a GUI.test_app -v
   .\.venv\Scripts\python -c "from Python.scenario_a import simulate; print(simulate({})['metrics'])"

Le test de scénario vérifie les bilans, les valeurs de référence internes et
les entrées invalides. Le test Flask vérifie les routes, exports et les quatre
modes d'optimisation. À défaut de SciPy ou pymoo, les tests d'optimisation ne
peuvent pas passer : l'installation de ``GUI/requirements.txt`` est donc
requise avant cette étape.

Pour reproduire l'exemple d'optimisation présenté dans :ref:`optimisation` :

.. code-block:: powershell

   .\.venv\Scripts\python -c "from Python.optimizer import optimize; print(optimize('multi'))"

Conserver l'objet JSON retourné avec la version des dépendances et les
paramètres d'entrée. Les résultats sont déterministes à graine fixée, sous la
réserve habituelle d'implémentations numériques différentes.

Application locale
------------------

.. code-block:: powershell

   .\.venv\Scripts\python GUI/install_assets.py
   .\.venv\Scripts\python GUI/app.py

Naviguer vers `http://127.0.0.1:5050/ <http://127.0.0.1:5050/>`_. Pour un
scénario à archiver, modifier les paramètres, lancer le recalcul, exporter le
JSON de configuration, puis exporter les bilans CSV et le PDF. La configuration
ne demeure pas enregistrée après l'arrêt du serveur.

DWSIM
-----

Ouvrir ``DWSIM/crista.dwxmz`` avec DWSIM 11.0.1. Avant toute interprétation,
vérifier les composants, le paquet NRTL, les messages du journal, les unités
et les avertissements de flash solide. Une relance doit être accompagnée du
nom de version, de la base de calcul, des courants exportés et des paramètres
d'interaction utilisés. Ne pas remplacer les résultats Python aval par des
sorties DWSIM non comparables; la portée du fichier est décrite dans
:ref:`dwsim`.

Construire la documentation
---------------------------

La commande suivante est celle du workflow ``docs-build`` et doit être lancée
depuis la racine :

.. code-block:: powershell

   .\.venv\Scripts\python -m pip install -r docs/requirements.txt
   .\.venv\Scripts\python -m sphinx -n -W --keep-going -b html docs docs/_build/html

Le fichier à ouvrir localement est ``docs/_build/html/index.html``. L'option
``-n`` signale les références ambiguës et ``-W`` transforme tout avertissement
Sphinx en erreur, conformément au workflow. Si l'environnement ``.venv`` a
été créé avec une version Python incompatible avec une dépendance, recréer un
environnement avec Python 3.11 ou utiliser Python 3.12 pour reproduire au plus
près l'intégration continue de la documentation.

Traçabilité des contributions
-----------------------------

Le projet attribue les auteurs à Israa AOUIFI et Walid KHAOUDI, sous
l'encadrement de la Pr. Hafsa MESSAOUDI. Le dépôt inspecté ne contient pas de
registre fiable qui attribue chaque fichier à un auteur; cette documentation
n'invente donc pas une répartition individuelle. Pour figer un jeu de
résultats, noter avant export :

.. code-block:: powershell

   git rev-parse --short HEAD
   git status --short

Ajouter cet identifiant de commit, les exports, les versions de dépendances et
la configuration JSON au compte rendu de l'essai. Les règles de contribution,
la revue et le contrôle ``docs-build`` sont définis dans ``CONTRIBUTING.md`` et
``.github/CODEOWNERS``; cette procédure ne réalise aucun push ni modification
de branche.
