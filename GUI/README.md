# Interface graphique

## CuCrystal Studio · première contribution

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

1. Ouvrir A, faire tourner la caméra par glissement, zoomer à la molette et
   déplacer la vue avec le bouton droit. Tester la vue de dessus et le retour
   à la vue initiale. Les points montrent un sens de transfert illustratif.
2. Ouvrir la fiche TK-01 et saisir un débit massique en kg/h. Vérifier sa
   reprise dans la fiche, puis réinitialiser. Les saisies sont locales à la page.
3. Consulter les onglets Flux, Équipements, Équations et Graphiques.
   Les tirets représentent des données manquantes. Lancer et Exporter
   signalent l'absence du moteur et de résultats.
4. Consulter les espaces B et C et la comparaison. Aucun classement n'est établi.

### Intégration scientifique future

`app.py` définit les routes. Les gabarits se trouvent dans `templates/`.
`scenarios.py` définit les noms de champs, unités et indicateurs.
`equipment.py` décrit la maquette provisoire et ses courants.
`static/equipment.js` construit les machines, `static/scene.js` associe les
trajets aux courants dans le même ordre. Adapter les deux catalogues ensemble
quand le PFD sera validé. Les dimensions et vitesses sont graphiques.

Un futur adaptateur Flask devra lire les champs par identifiant, valider
les unités et domaines scientifiques, appeler les modèles de `Python/` et
associer les sorties à un scénario et une version dans `Resultats/`.
Les plages de validité, données initiales et hypothèses restent à déterminer.

## Consignes initiales

Déposer tout le code de la GUI. Préciser l'outil retenu, les dépendances, la commande de lancement, les entrées avec unités, les plages de validité et l'interprétation des sorties.

Ajouter un scénario de démonstration reproductible et des captures dans `docs/_static/`. Ajouter ici et dans le README principal un lien d'application uniquement lorsqu'un déploiement fonctionnel existe.
