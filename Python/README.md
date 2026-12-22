# Moteur scientifique Python

Le dossier `Python/` contient le modèle massique et énergétique utilisé par
CuCrystal Studio. Il s'exécute indépendamment de DWSIM et ferme les bilans de
masse, espèces et éléments pour le scénario A.

## Modules

| Fichier | Fonction |
| --- | --- |
| `inputs_a.py` | Paramètres nominaux, unités et validation des saisies. |
| `properties_a.py` | Espèces, masses molaires, hydratation et bilan élémentaire. |
| `balances.py` | Contrôle de fermeture des bilans massiques et élémentaires. |
| `reference.py` | Coefficient de solubilité local et charges de référence transcrites. |
| `scenario_a.py` | Construction des courants, opérations et indicateurs. |
| `optimizer.py` | Optimisation récupération, pureté, énergie et compromis Pareto. |
| `test_scenario_a.py` | Tests du scénario nominal et des entrées invalides. |

Les cinq espèces sont : eau libre, CuSO₄, FeSO₄, H₂SO₄ et CuSO₄·5H₂O. Les
débits sont principalement en kg/h, les charges en kW et les fractions en
0--1 dans les vecteurs internes.

## Calcul de référence

Depuis la racine du dépôt, avec Python 3.11 :

```powershell
python -m unittest Python.test_scenario_a -v
python -c "from Python.scenario_a import simulate; print(simulate({})['metrics'])"
```

Le scénario nominal calcule notamment 1 516,255 kg/h de pentahydrate, une
récupération de cuivre de 85,754 % et une pureté apparente de 99,823 %. Ces
valeurs sont des sorties du modèle à 25 °C; elles ne sont pas des mesures.

## Hypothèses principales

* Le débit nominal est 12 500 kg/h, soit 10 m³/h avec une masse volumique
  hypothétique de 1 250 kg/m³.
* La cristallisation utilise un coefficient de solubilité local de
  0,04218 kg CuSO₄/kg d'eau à 25 °C.
* L'hydratation est stœchiométrique : une mole de CuSO₄ reçoit cinq moles
  d'eau pour former CuSO₄·5H₂O.
* Le lavage, les rétentions liquides et le séchage sont des règles de bilan
  prescrites; aucune cinétique ni granulométrie n'est calculée.
* Les charges énergétiques sont mises à l'échelle localement et ne constituent
  pas un bilan d'enthalpie complet.

## Optimisation depuis l'interface

L'optimiseur est appelé par Flask avec les dépendances de `GUI/requirements.txt`
(SciPy et pymoo). Il conserve l'alimentation, les concentrations de cuivre, fer
et acide constantes pendant une campagne, et varie uniquement l'eau évaporée,
les rétentions liquides et l'eau libre retirée au séchage.

Les détails des équations, contrôles, paramètres et limites sont dans
[`docs/05_python.rst`](../docs/05_python.rst) et
[`docs/08_optimisation.rst`](../docs/08_optimisation.rst).
