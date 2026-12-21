Interface graphique et utilisation
==================================

CuCrystal Studio
----------------

Flask permet de conserver les routes et les futurs appels aux modèles en
Python. Les gabarits Jinja partagent la navigation et les composants. Le
navigateur utilise Three.js pour la maquette, MathJax pour les équations
et Plotly pour les emplacements graphiques. Les icônes proviennent de Lucide.

Depuis la racine du dépôt, avec Python 3.11.9 sous Windows, créer un
environnement virtuel puis installer les dépendances avec Internet.

.. code-block:: powershell

   python -m venv .venv
   .\.venv\Scripts\python -m pip install -r GUI/requirements.txt
   .\.venv\Scripts\python GUI/install_assets.py
   .\.venv\Scripts\python GUI/app.py

Ouvrir ``http://127.0.0.1:5050/`` dans un navigateur compatible WebGL.
Le scénario A s'affiche par défaut. Les scénarios B et C restent à définir.
La comparaison présente les indicateurs sans classement.

.. figure:: _static/cucrystal-a.png
   :alt: Maquette du scénario A, panneau de saisie et flux
   :width: 100%

   Vue de conception du scénario A. Le tracé des conduites et la géométrie
   sont provisoires. La vitesse des points animés ne représente aucun débit.

Faire pivoter la scène par glissement, zoomer à la molette et déplacer la
caméra avec le bouton droit. Sélectionner TK-01 et saisir un débit massique
en kg/h. La fiche reprend la saisie. Réinitialiser remet le champ à vide.
Les saisies ne persistent pas après un changement de page.

.. figure:: _static/cucrystal-fiche.png
   :alt: Fiche de la cuve et flux associés
   :width: 100%

   Consultation de la cuve d'alimentation avant toute saisie.

Les champs indiquent leurs unités. Les plages de validité scientifique
restent à établir. Les tirets indiquent des valeurs absentes. Le moteur
de calcul et l'export des résultats sont indisponibles à ce stade.

Consignes pour la suite
-----------------------

Présenter l'outil retenu, les écrans, les entrées avec unités et plages admissibles,
les sorties et les messages d'erreur. Ajouter des captures commentées.

Fournir la commande de lancement locale, les dépendances et un scénario d'utilisation.
Si l'application est publiée, ajouter son URL et expliquer les limites de l'hébergement.
Une application avec serveur Python nécessite un hébergement distinct de GitHub Pages.
