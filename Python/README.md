# Modèles scientifiques Python

Déposer les sources, les données d'entrée et un fichier `requirements.txt` avec les versions des dépendances. Indiquer la version Python retenue et la commande de lancement réelle.

Séparer les bilans, les propriétés thermodynamiques, les équilibres solide-liquide, le solveur et les scénarios. Ajouter les contrôles utiles : fermeture des bilans, cohérence des unités, valeurs limites et comparaison à des données de référence.

## W1 · scénario A

Depuis la racine sous Python 3.11, sans dépendance scientifique externe :

    python -m unittest Python.test_scenario_a -v
    python -c "from Python.scenario_a import simulate; print(simulate({})['metrics'])"

inputs_a.py contient les paramètres et les bornes numériques.
properties_a.py fournit la stœchiométrie, les éléments et les puissances.
scenario_a.py relie 16 appareils et vérifie les bilans. Les fractions sont
comprises entre 0 et 1. Voir docs/05_python.rst pour les limites.
