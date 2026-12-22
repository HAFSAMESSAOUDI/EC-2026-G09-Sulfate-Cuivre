# Simulation DWSIM

Le flowsheet natif du projet est [`crista.dwxmz`](crista.dwxmz). Il a été
enregistré avec **DWSIM 11.0.1** sous Windows et représente la section amont du
procédé de concentration et de conversion.

## Ouvrir le flowsheet

1. Installer DWSIM 11.0.1 ou une version compatible.
2. Ouvrir `crista.dwxmz`.
3. Vérifier les composants, le paquet thermodynamique, les unités et le journal
   de calcul avant une nouvelle exécution.
4. Exporter les courants avec leurs unités et conditions si une comparaison est
   ensuite réalisée avec le moteur Python.

## Configuration archivée

| Élément | Valeur présente dans le fichier |
| --- | --- |
| Composants | Eau, sulfate de cuivre(II), sulfate de fer(II), acide sulfurique et CuSO₄·5H₂O. |
| Paquet thermodynamique | NRTL, avec le pentahydrate forcé dans la phase solide. |
| Méthode de flash | `NestedLoops`. |
| Réaction stockée | `5 H₂O + CuSO₄ → CuSO₄·5H₂O`. |
| Alimentation | 12 500 kg/h, 298,15 K, 101 325 Pa. |
| Équipements principaux | P-101, E-101, V-101, HT-2, V-1, P-102, E-103 et CR-101. |

Le séparateur V-1 enregistre au point sauvegardé environ 1,61110 kg/s de
vapeur et 1,86112 kg/s de liquide, soit les ordres de grandeur 5 800 et
6 700 kg/h utilisés pour la reconstruction Python.

## Périmètre et limites

Le fichier ne contient pas les opérations aval identifiées `CRY-1`, `SPL-1`,
`CS-3` et `DRY-2` dans CuCrystal Studio. La cristallisation locale, le lavage,
la filtration et le séchage sont des bilans calculés par `Python/scenario_a.py`.

Le journal sauvegardé indique notamment :

* l'échec de l'estimation NRTL de la paire eau/acide sulfurique, traitée alors
  comme idéale;
* des propriétés COSTALD manquantes pour les sels et l'hydrate;
* des échecs de flash PT avec solides, suivis dans certains cas d'un calcul de
  secours sans phase solide.

Le flowsheet ne doit donc pas être interprété comme une validation complète de
la cristallisation solide-liquide. La description des paramètres, la
correspondance avec Python et les limites sont détaillées dans le
[chapitre DWSIM de la documentation](../docs/04_dwsim.rst).

## Comparaison future avec Python

Une comparaison quantitative ne doit être ajoutée dans
`../Resultats/comparaison.csv` qu'après une exécution DWSIM sur une base
strictement commune : alimentation, unités, pression, température, composants,
réaction, paramètres NRTL et critère de convergence. Le fichier CSV est laissé
sans valeurs fictives tant que cette condition n'est pas satisfaite.
