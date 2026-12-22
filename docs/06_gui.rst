.. _gui:

CuCrystal Studio : architecture Flask et guide utilisateur
===========================================================

CuCrystal Studio est une application Flask locale qui relie une interface web
aux calculs de :ref:`Python <python>`. Elle ne pilote pas DWSIM et ne persiste
pas les paramètres sur un serveur. Le navigateur est compatible WebGL pour la
vue 3D; les bilans restent utilisables lorsque cette vue n'est pas le point
d'entrée de l'utilisateur.

Installation
------------

Prérequis : Python 3.11.9 a été testé sous Windows, un terminal PowerShell et
un navigateur récent. L'installation initiale des bibliothèques nécessite un
accès Internet; l'exécution ultérieure utilise les ressources téléchargées
dans ``GUI/static/vendor``.

.. code-block:: powershell

   python -m venv .venv
   .\.venv\Scripts\python -m pip install --upgrade pip
   .\.venv\Scripts\python -m pip install -r GUI/requirements.txt
   .\.venv\Scripts\python GUI/install_assets.py
   .\.venv\Scripts\python GUI/app.py

Ouvrir ensuite `http://127.0.0.1:5050/ <http://127.0.0.1:5050/>`_. Le terminal
doit rester ouvert pendant l'utilisation; l'arrêt se fait avec ``Ctrl+C``.
Après la première installation des ressources frontales, seule la dernière
commande est nécessaire pour relancer l'application.

Les dépendances déclarées sont Flask 3.0.3, ReportLab 4.4.3, SciPy 1.18.1 et
pymoo 0.6.2. Three.js, Plotly, MathJax et Lucide sont installés localement par
``install_assets.py`` avec leurs licences. Il ne faut pas remplacer ces copies
par des versions CDN durant une démonstration hors ligne.

Architecture technique
----------------------

.. list-table:: Composants de CuCrystal Studio
   :header-rows: 1
   :widths: 25 31 44

   * - Élément
     - Fonction
     - Interface avec le reste du projet
   * - ``GUI/app.py``
     - Application Flask, routes HTML et API JSON.
     - Appelle ``simulate`` et ``optimize``; ne modifie pas le flowsheet DWSIM.
   * - ``templates/studio.html``
     - Gabarit Jinja de l'écran principal.
     - Reçoit les paramètres, résultats de référence et catalogue au chargement.
   * - ``static/*.js``
     - Maquette 3D, graphiques Plotly, interactions, exports et laboratoire
       virtuel.
     - Interroge les routes Flask puis met à jour les vues côté navigateur.
   * - ``equipment.py``
     - Libellés, rôles, relations et limites des équipements.
     - Alimente les fiches d'équipement de l'interface.
   * - ``scenarios.py``
     - Liste des huit sections de navigation.
     - Définit la structure de l'interface, sans calcul scientifique.
   * - ``reporting.py``
     - Exports CSV et PDF à partir du même objet résultat.
     - Évite les divergences entre écran et rapport exporté.
   * - ``Python/``
     - Bilan, validation et optimisation.
     - Source unique des valeurs calculées; décrite dans :ref:`python`.

Routes et recalcul interactif
-----------------------------

``GET /`` construit la page principale. ``POST /api/a`` reçoit un objet JSON
dont les clés sont celles du tableau :ref:`des paramètres modifiables
<python>`; les clés absentes prennent les valeurs nominales. Le navigateur
envoie les consignes modifiées, Flask appelle ``simulate`` puis retourne les
courants, les bilans, les charges, les métriques et les messages de validité.
Ainsi, un changement de consigne recalcule le bilan complet avant de modifier
les graphiques et les tableaux; il ne modifie aucune donnée dans le dépôt.

``POST /api/csv`` et ``POST /api/pdf`` utilisent la même configuration pour
produire respectivement un CSV UTF-8 à séparateur ``;`` et un rapport PDF.
``POST /api/optimize`` reçoit ``mode`` et, en option, ``params``. Une réponse
HTTP 422 signifie qu'une entrée est invalide ou qu'une dépendance d'optimisation
est absente. Une requête vers une route inexistante n'est pas une fonction
cachée de calcul.

Parcours des interfaces
-----------------------

1. **Installation industrielle 3D** : sélectionner un équipement pour lire sa
   fonction, son équation de fiche, ses limites et ses courants associés.
   Les commandes isométrie, vue de dessus, centrage, repères et flux sont des
   aides de visualisation. L'icône appareil photo exporte un PNG 4K de la scène
   WebGL, sous réserve de la mémoire graphique du poste.
2. **Conditions et simulation** : saisir les paramètres avec leurs unités,
   choisir le mode calibré ou imposé, puis lancer le recalcul. Le bouton
   réinitialiser restaure la base de décembre 2026; il ne récupère pas une
   configuration enregistrée automatiquement.
3. **Bilans matière** : lire les courants, espèces, fractions et résidus par
   équipement. Un préfixe ``~`` désigne une liaison interne au modèle.
4. **Bilans énergétiques** : consulter les charges de référence et leur
   estimation au débit choisi. Les valeurs positives sont des apports et les
   valeurs négatives des extractions; elles ne constituent pas un bilan
   enthalpique fermé.
5. **Thermodynamique et cristallisation** : interpréter le calage local à
   25 °C, l'hydratation et les avertissements. Les limites NRTL/DWSIM sont
   rappelées dans :ref:`dwsim`.
6. **Optimisation scientifique** : lancer une campagne de récupération, de
   pureté, d'énergie spécifique ou de compromis multiobjectif. Son usage est
   expliqué dans :ref:`optimisation`.
7. **Virtual Crystal Lab** : suivre une représentation pédagogique de la
   cristallisation. Elle n'affiche ni taille de particule calculée ni cinétique.
8. **Validation et méthode scientifique** : consulter les hypothèses, les
   résidus et les limites d'interprétation du scénario.

.. figure:: _static/twin.png
   :alt: Capture de l'implantation 3D de CuCrystal Studio
   :width: 100%

   Capture locale de la vue physique. Les trois représentations de ``DRY-2``
   partagent le même bilan calculé : elles rendent visible la contrainte de
   capacité adoptée dans le scénario, sans constituer un calcul de conception.

.. figure:: _static/lab.png
   :alt: Capture du laboratoire virtuel des cristaux de pentahydrate
   :width: 100%

   Capture du laboratoire virtuel, utilisée comme support explicatif. Elle ne
   doit pas être interprétée comme une image expérimentale des cristaux.

Modifier, enregistrer et interpréter les résultats
---------------------------------------------------

Commencer par ne modifier qu'une variable, conserver l'export JSON de la
configuration et comparer ensuite les indicateurs au point nominal. En mode
``calibrated``, le rendement résulte de :eq:`cristallisation_locale`; en mode
``imposed``, ``yieldPct`` remplace cette relation et le résultat est marqué
comme tel. Les sorties fondamentales sont :

* le débit d'hydrate et le débit de produit, en kg/h;
* la récupération de cuivre et la pureté apparente, en %;
* l'énergie thermique spécifique estimée, en kWh/t d'hydrate;
* les notes de validité, notamment les extrapolations hors base nominale;
* les résidus de bilan, à interpréter comme contrôle numérique.

Le bouton dossier charge une configuration JSON exportée par l'application;
les données saisies ne sont sinon pas persistées. Exporter les bilans ou le PDF
après chaque scénario retenu afin d'assurer la traçabilité de la démonstration.

Utiliser l'optimiseur
---------------------

Choisir l'objectif puis lancer le calcul en laissant constantes l'alimentation,
le cuivre, le fer et l'acidité. Les variables effectivement optimisées sont
l'eau évaporée, les deux rétentions liquides et la fraction d'eau libre retirée
au séchage. La campagne monoobjectif emploie SciPy; le compromis emploie
NSGA-II de pymoo. Sélectionner un point feasible dans le résultat et appliquer
sa configuration pour la visualiser dans les autres sections. Le front de
Pareto montre des solutions non dominées du modèle, pas des réglages validés
en usine.

Erreurs courantes
-----------------

.. list-table:: Diagnostic local
   :header-rows: 1
   :widths: 32 36 32

   * - Symptôme
     - Cause probable
     - Action
   * - ``python`` ou ``pip`` introuvable
     - Python ou l'environnement virtuel n'est pas actif.
     - Vérifier ``python --version`` puis employer ``.\.venv\Scripts\python``.
   * - Module Flask, SciPy ou pymoo absent
     - Installation incomplète ou mauvais interpréteur.
     - Réexécuter l'installation de ``GUI/requirements.txt`` avec l'interpréteur
       de ``.venv``.
   * - Page blanche, erreur de ressources ou icônes absentes
     - Ressources frontales non téléchargées.
     - Exécuter ``python GUI/install_assets.py`` dans l'environnement virtuel.
   * - Vue 3D noire ou lente
     - WebGL désactivé ou mémoire graphique insuffisante.
     - Tester un navigateur récent, fermer les autres onglets ou poursuivre via
       les onglets de bilan.
   * - Réponse 422 ou message « Eau libre insuffisante »
     - Consigne incompatible avec le bilan ou l'hydratation.
     - Réduire l'évaporation ou la concentration, puis vérifier les fractions.
   * - Optimisation indisponible
     - SciPy/pymoo non installés, ou scénario hors contraintes.
     - Installer les dépendances et repartir des paramètres nominaux.
   * - PDF/CSV non téléchargé
     - Le navigateur bloque le téléchargement ou la configuration est invalide.
     - Autoriser le téléchargement local puis vérifier le message de validation.
