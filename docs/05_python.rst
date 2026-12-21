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

Exécution de W1 depuis la racine
--------------------------------

.. code-block:: powershell

   python -m unittest Python.test_scenario_a -v
   python -c "from Python.scenario_a import simulate; print(simulate({})['metrics'])"

Le module utilise uniquement la bibliothèque standard de Python 3.11.
Les écarts entrée + formation nette − sortie sont vérifiés pour chaque
équipement et globalement pour la masse, Cu, Fe, H, O, S et cinq espèces.
TK désigne la liaison cuve-pompe, W l'eau de lavage et AIR l'eau extraite.
Le bilan global inclut W et AIR. K05 contient les deux phases avant séparation.

Le débit de 10 m³/h et la masse volumique de 1 250 kg/m³ sont hypothétiques.
Les teneurs 45 g/L de Cu, 2,5 g/L de Fe et 180 g/L d'acide libre proviennent
des données communiquées par le groupe. La référence primaire reste à préciser.
Les débits de sels sont proportionnels aux teneurs sur la base arrondie de
1 130,27 kg/h de CuSO₄ et 68 kg/h de FeSO₄. Les masses élémentaires sont
recalculées à partir des sels. Le fer demeure en solution.

En kg/h et kmol/h, avec r = 16,2 / 469,1, la quantité formée est

.. math::

   n = \min\left[\max(0,(m_{Cu}-r m_{acide})/63{,}546),
   m_{eau,libre}/(5\times18{,}01528)\right].

Chaque kmol incorpore 159,609 kg de sel et 90,0764 kg d'eau. La dissolution
inverse ce transfert. Les centrifugeuses répartissent séparément les solides
et le liquide homogène. Seule l'eau libre est éliminée au séchage.
Le rapport local à 25 °C ne prédit ni cinétique ni équilibre généralisé.
L'évaporation agit sur la concentration et l'eau disponible. À rapport
et acidité fixés, elle ne change pas directement la cible de cuivre.

Cp est estimé à 4,18 kJ/(kg·K) par analogie avec l'eau. Le latent imposé
vaut 2 300 kJ/kg. Le calcul utilise les
`coefficients Antoine du NIST <https://webbook.nist.gov/cgi/cbook.cgi?ID=C7732185&Mask=4>`_
pour l'eau pure (334 à 363 K, pression en bar). La détente est sans flash.
Les effets des électrolytes, chaleurs de mélange, de dissolution et de
cristallisation, pertes et air de séchage sont exclus. Le besoin thermique
par kg de produit brut exclut les pompes. La densité de l'alimentation
sert d'approximation pour les solutions. Les volumes contenant des solides
restent indéterminés. La vapeur est supposée idéale et l'eau liquide pure
à 1 000 kg/m³. La validation physique et DWSIM restent à réaliser.
