# Résultats et comparaison

Ce dossier conserve les résultats numériques destinés à être comparés sur une
base de calcul commune. Le fichier [`comparaison.csv`](comparaison.csv) définit
les colonnes suivantes : scénario, grandeur, unité, valeur DWSIM, valeur Python,
écart absolu, écart relatif et commentaire de référence.

## État actuel

Le CSV ne contient volontairement que son en-tête. Aucune série DWSIM/Python
strictement comparable n'est déposée : les sorties aval de cristallisation,
lavage, filtration et séchage proviennent actuellement du modèle Python, alors
que le fichier DWSIM couvre surtout la section amont.

Ne pas introduire de valeurs fictives pour remplir le tableau. Les résultats
nominalement calculés par Python sont documentés dans
[`docs/07_resultats.rst`](../docs/07_resultats.rst), avec leurs unités,
équations et limites d'interprétation.

## Méthode de comparaison à appliquer

Avant de renseigner une ligne :

1. figer la même alimentation, les mêmes composants, les mêmes unités, la même
   pression, la même température et les mêmes hypothèses dans les deux outils;
2. indiquer exactement le courant ou l'équipement concerné;
3. préciser si la valeur est calculée, lue dans un flowsheet ou mesurée;
4. calculer l'écart relatif seulement lorsque la valeur de référence est non
   nulle : `100 × |Python − DWSIM| / |DWSIM|`;
5. utiliser un écart absolu et l'expliquer lorsque la référence vaut zéro.

Un accord numérique entre deux modèles ne constitue pas, à lui seul, une
validation expérimentale du procédé.
