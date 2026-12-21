# Interface graphique

## CuCrystal Studio · scénario A · W1

Flask sert les quatre vues et les catalogues depuis une application Python légère.
Ce choix permet de partager les gabarits Jinja et de raccorder ensuite les modèles
de `Python/` sans dupliquer les calculs dans le navigateur.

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

1. Après I1, relancer python GUI/install_assets.py pour Plotly complet.
   Arrêter le serveur précédent avant de lancer W1.
2. Ouvrir A. Cliquer sur CR-101, modifier le cuivre, vérifier la fiche et
   les performances. Réinitialiser restaure les paramètres W1.
3. Consulter Matière, Énergie, Produit et Graphiques. Exporter CSV télécharge
   K01 à K19 (UTF-8, séparateur point-virgule). Saisies temporaires.
4. Les deux autres procédés et la comparaison restent à définir.

POST /api/a reçoit un objet JSON de paramètres numériques (clés et unités
dans Python/inputs_a.py). Les champs omis prennent leur valeur nominale.
Une réponse 422 indique une combinaison invalide. L'interface suspend les
résultats et l'export jusqu'à correction.

## Consignes initiales

Déposer tout le code de la GUI. Préciser l'outil retenu, les dépendances, la commande de lancement, les entrées avec unités, les plages de validité et l'interprétation des sorties.

Ajouter un scénario de démonstration reproductible et des captures dans `docs/_static/`. Ajouter ici et dans le README principal un lien d'application uniquement lorsqu'un déploiement fonctionnel existe.
