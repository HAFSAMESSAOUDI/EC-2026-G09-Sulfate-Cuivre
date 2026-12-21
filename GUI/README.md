# Interface graphique

## CuCrystal Studio · Digital Industrial Twin

Flask relie les neuf sections d'un seul procédé au moteur de Python/.
Les calculs sont locaux. Aucune interrogation du logiciel DWSIM.

### Installation depuis la racine du dépôt sous PowerShell

Python 3.11.9 testé avec Flask 3.0.3. Utiliser un navigateur avec WebGL.

```powershell
python -m venv .venv
.\.venv\Scripts\python -m pip install -r GUI/requirements.txt
.\.venv\Scripts\python GUI/install_assets.py
.\.venv\Scripts\python GUI/app.py
```

Ouvrir http://127.0.0.1:5050/ et arrêter le serveur avec Ctrl+C.
Seule l'installation demande Internet. Le script récupère Three.js, Lucide,
Plotly et MathJax depuis le registre npm, avec leurs licences et versions
fixées. Les copies locales dans `GUI/static/vendor/` sont ignorées par Git.
Après installation, seule la dernière commande est nécessaire.

### Parcours de démonstration

1. Après W1, réinstaller les dépendances pour ReportLab et redémarrer Flask.
2. Sélectionner CRY-1 dans la vue physique. Ouvrir son bilan. Les blocs
   comptables sont accessibles par Dimensionnement.
3. Dans Simulation, modifier le cuivre ou choisir le rendement imposé.
   Réinitialiser restaure la base de décembre 2026.
4. Exporter les bilans CSV (UTF-8, point-virgule), le rapport PDF ou
   la configuration JSON. Recharger le JSON avec le bouton dossier.
   L'appareil photo produit un PNG 4K de la scène sans les éléments HTML,
   sous réserve des capacités WebGL. Les données ne sont pas persistées.
5. Dans Process Intelligence, ajuster le poids puis appliquer le point.
   La recherche reste limitée au domaine décrit dans docs/05_python.rst.

POST /api/a reçoit les clés de Python/inputs_a.py. Les champs omis prennent
leur valeur nominale. Les routes POST /api/search, /api/pdf et /api/csv
réutilisent les mêmes paramètres. Une réponse 422 indique une combinaison
invalide. L'interface suspend les sorties jusqu'à correction.

## Consignes initiales

Déposer tout le code de la GUI. Préciser l'outil retenu, les dépendances, la commande de lancement, les entrées avec unités, les plages de validité et l'interprétation des sorties.

Ajouter un scénario de démonstration reproductible et des captures dans `docs/_static/`. Ajouter ici et dans le README principal un lien d'application uniquement lorsqu'un déploiement fonctionnel existe.
