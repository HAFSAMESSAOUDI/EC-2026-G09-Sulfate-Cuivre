# CuCrystal Studio — Groupe 09

**Récupération du cuivre sous forme de sulfate de cuivre(II) pentahydraté,
CuSO₄·5H₂O, par évaporation, cristallisation, lavage, filtration et séchage.**

FST Settat · Évaporation et Cristallisation 2026

Étudiants : Israa AOUIFI et Walid KHAOUDI

Encadrement : Pr. Hafsa MESSAOUDI

[Documentation scientifique](https://HAFSAMESSAOUDI.github.io/EC-2026-G09-Sulfate-Cuivre/) ·
[Guide de contribution](CONTRIBUTING.md) ·
[Catalogue du module](https://github.com/HAFSAMESSAOUDI/Evaporation-Cristallisation-2026)

> Statut scientifique : projet académique de simulation. Les résultats Python
> sont des calculs traçables sur un scénario nominal; ils ne constituent pas
> une validation industrielle ni une campagne expérimentale du procédé.

## Objectif

Le projet met en cohérence un flowsheet DWSIM, un moteur Python de bilan et une
interface Flask, afin d'étudier l'effet de l'évaporation et des opérations aval
sur la récupération de cuivre, la pureté apparente et l'énergie spécifique.

Au point nominal du modèle Python :

| Indicateur calculé | Valeur |
| --- | ---: |
| Pentahydrate dans le produit | 1 516,255 kg/h |
| Récupération de cuivre | 85,754 % |
| Pureté apparente | 99,823 % |
| Énergie thermique spécifique estimée | 3 000,087 kWh/t d'hydrate |

Ces indicateurs et leurs limites sont expliqués dans la
[documentation des résultats](https://HAFSAMESSAOUDI.github.io/EC-2026-G09-Sulfate-Cuivre/07_resultats.html).

## Contenu du dépôt

| Dossier | Contenu réel |
| --- | --- |
| `DWSIM/` | Flowsheet `crista.dwxmz` (DWSIM 11.0.1), composants et configuration NRTL. |
| `Python/` | Bilans massiques, hydratation, propriétés simplifiées, scénario et optimisation. |
| `GUI/` | CuCrystal Studio : serveur Flask, interface 3D, graphiques et exports. |
| `Resultats/` | Gabarit CSV de comparaison à renseigner après une comparaison DWSIM/Python homogène. |
| `docs/` | Documentation Sphinx scientifique et guide utilisateur en français. |
| `Presentation/` | Présentation finale du groupe au format PowerPoint. |

## Démarrage rapide

Créer un environnement Python, installer les dépendances de l'interface, puis
lancer les tests et l'application locale :

```powershell
python -m venv .venv
.\.venv\Scripts\python -m pip install -r GUI/requirements.txt
.\.venv\Scripts\python -m unittest Python.test_scenario_a GUI.test_app -v
.\.venv\Scripts\python GUI/install_assets.py
.\.venv\Scripts\python GUI/app.py
```

Ouvrir ensuite <http://127.0.0.1:5050/>. L'application est locale : elle
appelle le moteur Python et ne lance pas DWSIM.

## Documentation locale

```powershell
.\.venv\Scripts\python -m pip install -r docs/requirements.txt
.\.venv\Scripts\python -m sphinx -n -W --keep-going -b html docs docs/_build/html
```

Ouvrir `docs/_build/html/index.html`. Cette commande est aussi celle vérifiée
par le workflow GitHub Actions `docs-build`.

## DWSIM et périmètre du modèle

Ouvrir `DWSIM/crista.dwxmz` avec DWSIM 11.0.1. Le flowsheet contient la section
amont (pompage, préchauffage, détente, évaporation, séparation,
refroidissement et conversion). Les bilans de cristallisation, lavage,
filtration et séchage affichés dans CuCrystal Studio sont calculés par Python.

Le fichier DWSIM utilise NRTL mais son journal indique des limites importantes,
dont un traitement idéal de la paire eau/acide après échec d'estimation et des
flashs solides défaillants. Il ne faut donc pas présenter le flowsheet comme
une validation complète de la cristallisation solide-liquide. Voir le
[chapitre DWSIM](https://HAFSAMESSAOUDI.github.io/EC-2026-G09-Sulfate-Cuivre/04_dwsim.html).

## Reproductibilité et contribution

Les paramètres nominaux, les unités, les tests et les commandes de
reproduction sont documentés dans le
[chapitre dédié](https://HAFSAMESSAOUDI.github.io/EC-2026-G09-Sulfate-Cuivre/11_reproductibilite.html).
Avant toute Pull Request, suivre [CONTRIBUTING.md](CONTRIBUTING.md) et vérifier
la documentation avec Sphinx.
