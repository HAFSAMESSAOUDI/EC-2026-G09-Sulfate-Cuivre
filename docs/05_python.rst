Développement et simulation avec Python
=======================================

Décrire l'architecture du code, les méthodes numériques, les dépendances et les données.
Indiquer les commandes d'installation et d'exécution réellement utilisées.

Expliquer la correspondance entre les équations et les fonctions du code.
Présenter les contrôles de fermeture des bilans, de cohérence physique et de convergence.

Un extrait peut être inclus avec ``literalinclude`` ; adapter le chemin au code réel :

.. code-block:: rst

   .. literalinclude:: ../Python/modele.py
      :language: python
      :linenos:

L'inclusion présente du code sans l'exécuter. La compilation initiale n'importe
aucun module scientifique du groupe.

Cristallisation directe
-----------------------

Depuis la racine avec Python 3.11, exécuter les tests et le calcul de référence.

.. code-block:: powershell

   python -m unittest Python.test_scenario_a -v
   python -c "from Python.scenario_a import simulate; print(simulate({})['metrics'])"

Source principale : Groupe 09, Rapport technique du scénario A, décembre
2026, p. 2 à 11. Les résultats de référence proviennent de captures et
de reconstructions. Aucun fichier natif DWSIM n'est exécuté. Cutipa Calcino
(2018), essai 8, tableaux 15 et 16, est cité via ce rapport.

Le débit de 10 m³/h et la masse volumique de 1 250 kg/m³ sont hypothétiques.
Les concentrations de Cu, Fe et acide sont de 45, 2,5 et 180 g/L. Les sels
sont reconstruits à partir des masses molaires et l'eau par différence.
La masse de condensat de 5 799,95 kg/h comprend 0,141 kg/h d'acide estimé.
Les traces suivent le débit évaporé et sont bornées par l'acide disponible.

À 25 °C, CRY-1 sépare le sel à partir du coefficient local arrondi
A = 0,04218 g/g d'eau. En mode imposé, la fraction X remplace la corrélation.

.. math::

   m_{16}=\max(0,m_{sel}-A m_{eau}),\qquad
   m_{19}=5m_{16}M_{eau}/M_{sel}.

CS-2, MIX-1 et RCONV-1 assurent le transfert comptable vers l'hydrate.
SPL-1 et MIX-2 représentent la rétention du gâteau. MIX-3 et R-102
modélisent le lavage et une fraction de dissolution prescrite. CS-3
retient l'hydrate et une partie du liquide. DRY-2 retire seulement de
l'eau libre. Les résidus entrée + formation nette − sortie sont contrôlés
sur les 18 blocs, la masse globale, cinq espèces et Cu, Fe, H, O, S.
Les identifiants préfixés par un tilde sont internes à l'application.

Les charges thermiques sont ramenées au prorata des débits du bloc.
Pour HT-2, la partie latente utilise 2 300 kJ/kg. Le complément est
proportionnel au débit frais. Le calcul ne ferme pas les enthalpies.
L'énergie spécifique est rapportée à la tonne d'hydrate final.
La recherche balaie 21 valeurs entre 90 et 110 % du débit d'eau évaporée.
Elle écarte les points sans hydrate, sans eau suffisante ou nécessitant plus
de trois sécheurs. Le score pondère la récupération et l'opposé de l'énergie
spécifique après normalisation min-max. Il s'agit d'une exploration locale,
sans extrapolation validée de la solubilité, des activités ou des cinétiques.
