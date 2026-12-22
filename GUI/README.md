# Interface graphique

## CuCrystal Studio · Digital Industrial Twin

Flask relie les huit sections d'un seul procédé au moteur de Python/.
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

1. Installer les dépendances, puis démarrer Flask.
2. Sélectionner CRY-1 dans la vue physique et ouvrir son bilan par constituant.
3. Dans Conditions et simulation, modifier le cuivre ou choisir le rendement imposé.
   Réinitialiser restaure la base de décembre 2026.
4. Exporter les bilans CSV (UTF-8, point-virgule), le rapport PDF ou
   la configuration JSON. Recharger le JSON avec le bouton dossier.
   L'appareil photo produit un PNG 4K de la scène sans les éléments HTML,
   sous réserve des capacités WebGL. Les données ne sont pas persistées.
5. Dans Optimisation scientifique, choisir un objectif : récupération,
   pureté, énergie spécifique ou compromis multiobjectif. L'alimentation,
   le cuivre, le fer et l'acidité restent constants pendant une campagne.
   Appliquer une configuration retenue met à jour la simulation active.

POST /api/a reçoit les clés de Python/inputs_a.py. Les champs omis prennent
leur valeur nominale. Les routes POST /api/pdf et /api/csv réutilisent les
mêmes paramètres. POST /api/optimize reçoit ``mode`` et, facultativement,
``params``. Il exécute SciPy pour un objectif unique et pymoo/NSGA-II pour le
compromis multiobjectif. Une réponse 422 indique une combinaison invalide ou
une dépendance d'optimisation absente. L'interface suspend les sorties jusqu'à
correction.

## Paramètres, sorties et limites

Les saisies correspondent aux clés de `Python/inputs_a.py` : débit frais en
kg/h, cuivre/fer/acide en g/L, eau évaporée en kg/h et fractions de lavage,
rétention ou séchage en %. Une valeur invalide, une eau libre insuffisante ou
une combinaison empêchant l'hydratation produit une réponse HTTP 422 et aucun
résultat n'est affiché.

Les sorties comprennent les courants par espèce, les fermetures de bilans, les
charges par bloc, le débit de produit, la récupération de cuivre, la pureté
apparente et l'énergie spécifique estimée. La pureté et le rendement sont des
indicateurs calculés, non des analyses expérimentales. Le mode `imposed`
remplace le calage de solubilité par un rendement fixé; il est donc signalé
comme une hypothèse de scénario.

Les captures utilisées dans la documentation sont stockées dans `docs/_static/`.
La documentation complète de l'architecture, des interfaces, des exports, des
erreurs courantes et de l'optimiseur est disponible dans
[`docs/06_gui.rst`](../docs/06_gui.rst).
