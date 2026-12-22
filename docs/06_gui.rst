Interface graphique et utilisation
==================================

CuCrystal Studio
----------------

Flask permet de conserver les routes et les appels aux modèles en
Python. Les gabarits Jinja partagent la navigation et les composants. Le
navigateur utilise Three.js pour la maquette, MathJax pour les équations
et Plotly pour les graphiques. Les icônes proviennent de Lucide.

Depuis la racine du dépôt, avec Python 3.11.9 sous Windows, créer un
environnement virtuel puis installer les dépendances avec Internet.

.. code-block:: powershell

   python -m venv .venv
   .\.venv\Scripts\python -m pip install -r GUI/requirements.txt
   .\.venv\Scripts\python GUI/install_assets.py
   .\.venv\Scripts\python GUI/app.py

Ouvrir ``http://127.0.0.1:5050/`` dans un navigateur compatible WebGL.
La navigation regroupe les huit sections de la cristallisation directe.
Sélectionner CRY-1, consulter son bilan par constituant, puis modifier le
cuivre en g/L ou le rendement dans Conditions et simulation. L'onglet
Optimisation scientifique exécute quatre campagnes reproductibles :
récupération, pureté, énergie spécifique et compromis multiobjectif. Pendant
une campagne, l'alimentation et ses qualités restent fixes. Le bouton de
réinitialisation restaure le point nominal. Les saisies sont temporaires.
Enregistrer le JSON pour les recharger. Exporter les bilans en CSV et
le rapport de trois pages en PDF. Le PNG 4K nécessite une mémoire graphique
suffisante. Les tirets indiquent des valeurs inconnues ou indéfinies.

.. figure:: _static/twin.png
   :alt: Implantation physique et sécheurs en parallèle
   :width: 100%

   Les trois appareils de DRY-2 correspondent au pré-dimensionnement.
   L'animation indique le sens du transfert sans représenter sa vitesse.

.. figure:: _static/lab.png
   :alt: Illustration du pentahydrate
   :width: 100%

   Virtual Crystal Lab illustre les étapes de cristallisation sans modèle
   de cinétique ou de granulométrie.

Consignes pour la suite
-----------------------

Présenter l'outil retenu, les écrans, les entrées avec unités et plages admissibles,
les sorties et les messages d'erreur. Ajouter des captures commentées.

Fournir la commande de lancement locale, les dépendances et un scénario d'utilisation.
Si l'application est publiée, ajouter son URL et expliquer les limites de l'hébergement.
Une application avec serveur Python nécessite un hébergement distinct de GitHub Pages.
