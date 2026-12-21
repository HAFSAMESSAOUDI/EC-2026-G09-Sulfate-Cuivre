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

Après I1, relancer le script d'installation pour ajouter Plotly complet.
Les paramètres du scénario A déclenchent un calcul Flask après chaque
modification. Sélectionner CR-101, modifier le cuivre, observer le produit,
puis réinitialiser. L'export CSV contient K01 à K19. Les tirets indiquent
les propriétés inconnues ou les fractions indéfinies.

.. figure:: _static/w1-a.png
   :alt: Scénario A et flux calculés
   :width: 100%

   Maquette W1. Les animations illustrent le sens des transferts.

.. figure:: _static/w1-cr.png
   :alt: Consultation du cristalliseur
   :width: 100%

   Fiche du cristalliseur et application numérique.

Consignes pour la suite
-----------------------

Présenter l'outil retenu, les écrans, les entrées avec unités et plages admissibles,
les sorties et les messages d'erreur. Ajouter des captures commentées.

Fournir la commande de lancement locale, les dépendances et un scénario d'utilisation.
Si l'application est publiée, ajouter son URL et expliquer les limites de l'hébergement.
Une application avec serveur Python nécessite un hébergement distinct de GitHub Pages.
