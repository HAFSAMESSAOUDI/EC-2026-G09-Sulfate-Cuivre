.. _dwsim:

Simulation DWSIM : contenu, paramètres et limites
==================================================

Le fichier natif est ``DWSIM/crista.dwxmz``. Il a été enregistré avec DWSIM
11.0.1 sous Windows et contient un flowsheet amont calculé. Cette page décrit
strictement ce qui est présent dans l'archive et distingue les résultats
exploitables du sous-modèle aval reconstruit en Python.

Ouverture et périmètre
----------------------

1. Installer DWSIM 11.0.1 ou une version compatible.
2. Ouvrir ``DWSIM/crista.dwxmz`` depuis DWSIM, sans remplacer les composants
   ni le paquet de propriétés.
3. Consulter le journal de calcul avant de réexécuter le flowsheet.
4. Relever les courants et charges en précisant la base d'unités de DWSIM.

Le flowsheet contient l'alimentation ``FEED-001``, P-101, E-101, V-101,
HT-2, V-1, P-102, E-103 et le réacteur de conversion CR-101. Les courants
graphiques sont notamment ``3``, ``A-02``, ``EV-101``, ``A-04``, ``vapeur``,
``liquide``, ``A-07``, ``A-08``, ``11`` et ``12``. Il ne contient pas les
blocs de lavage, filtration, séchage et collecte affichés dans l'interface.
Ces derniers sont des opérations équivalentes du moteur :ref:`Python
<python>`.

Constituants et paquet thermodynamique
--------------------------------------

Les cinq constituants déclarés sont l'eau, le sulfate de cuivre(II), le
sulfate de fer(II), l'acide sulfurique et le sulfate de cuivre(II)
pentahydraté. Les sels proviennent de la base électrolytes de DWSIM, l'acide
est enregistré comme composé utilisateur et l'eau de ChemSep, d'après les
métadonnées du fichier.

Deux paquets NRTL sont archivés; les objets du procédé sont associés au paquet
``NRTL (1)``. Le pentahydrate est forcé dans la phase solide et l'approche de
flash est ``NestedLoops``. Cette configuration justifie que la phase liquide
ne soit pas traitée comme idéale par construction. Sa portée reste limitée :
NRTL ne fournit pas à lui seul une spéciation électrolytique fiable des ions,
des complexes ou du pH. La formulation et le sens des paramètres d'activité
sont rappelés dans :eq:`nrtl`.

.. warning::

   Le journal intégré au fichier signale l'échec de l'estimation NRTL pour la
   paire eau/acide sulfurique (IPOPT); cette paire est alors traitée comme
   idéale. Il signale aussi des propriétés COSTALD manquantes pour les sels et
   l'hydrate, ainsi que des échecs de flash PT avec solides. DWSIM bascule dans
   certains cas sur un calcul de secours qui ne comporte pas de phase solide.
   Les résultats solides du fichier ne peuvent donc pas être pris comme une
   validation thermodynamique de la cristallisation.

Paramètres opératoires archivés
-------------------------------

.. list-table:: Sous-ensemble effectivement représenté dans DWSIM
   :header-rows: 1
   :widths: 16 23 31 30

   * - Élément
     - Rôle
     - Spécification ou état lu
     - Usage dans la documentation
   * - FEED-001
     - Alimentation liquide
     - 3,47222 kg/s (12 500 kg/h), 298,15 K, 101 325 Pa.
     - Base commune avec le scénario Python.
   * - P-101
     - Mise sous pression
     - Courant aval à 200 000 Pa; rendement de 75 % repris dans la fiche GUI.
     - Valeur de travail reconstruite dans Python.
   * - E-101
     - Préchauffeur
     - Courant ``A-02`` à 338,15 K et 190 000 Pa.
     - Température nominale 65 °C.
   * - V-101
     - Détente
     - Courant ``EV-101`` à environ 60 000 Pa.
     - Amène la solution au niveau de pression de HT-2.
   * - HT-2
     - Chauffage / évaporation
     - Courant ``A-04`` à 362,145 K et 60 000 Pa.
     - La charge est comparée à l'estimation locale Python, pas redéduite ici.
   * - V-1
     - Séparation vapeur-liquide
     - ``vapeur`` : 1,61110 kg/s; ``liquide`` : 1,86112 kg/s.
     - Correspond aux ordres de grandeur 5 800 et 6 700 kg/h.
   * - P-102
     - Reprise du liquide
     - ``A-07`` à 120 000 Pa.
     - Alimentation du refroidisseur.
   * - E-103
     - Refroidisseur
     - ``A-08`` à 298,15 K et 110 000 Pa.
     - Il n'est pas le condenseur ``E-102`` construit dans Python.
   * - CR-101
     - Réacteur de conversion
     - Réaction stockée : 5 H₂O + CuSO₄ → CuSO₄·5H₂O.
     - À interpréter avec les avertissements de flash solide ci-dessus.

Les débits affichés dans ce tableau proviennent du fichier stocké au dernier
enregistrement; ils ne sont pas issus d'une nouvelle exécution par la présente
documentation. Les températures et pressions sont converties de K et Pa, sans
arrondir les calculs Python.

Réaction et cristallisation
---------------------------

Le fichier définit une réaction d'équilibre nommée ``CRISTALLISATION_CUSO4``
et une chaleur de réaction stockée de :math:`-299\,270` dans les unités
internes du fichier. L'unité et l'état de référence ne sont pas documentés
dans le dépôt; cette valeur n'est donc pas intégrée au bilan énergétique
Python. La stœchiométrie est la suivante :

.. math::
   :label: dwsim_hydration

   \mathrm{CuSO_4 + 5H_2O \rightleftharpoons CuSO_4\cdot5H_2O}.

Les coefficients sont molaires (1 mol de CuSO₄ et 5 mol d'eau pour 1 mol de
pentahydrate). La réaction est compatible avec le bilan comptable décrit par
:eq:`hydrate_mass`; elle ne prouve pas que DWSIM a résolu une cristallisation
solide-liquide convergée. Les messages de flash et l'absence de données
de solubilité validées interdisent cette conclusion.

Correspondance avec CuCrystal Studio
------------------------------------

.. list-table:: Traçabilité des résultats selon leur moteur
   :header-rows: 1
   :widths: 25 28 47

   * - Élément affiché
     - Source de calcul
     - Conséquence
   * - États amont pression/température
     - Flowsheet DWSIM, puis valeurs nominales transcrites.
     - Utiles pour situer le procédé, sans nouvelle convergence exécutée.
   * - Eau évaporée et concentrat
     - Paramètre et bilan de masse Python, calés sur les lectures du rapport.
     - Le condensat inclut une trace d'acide imposée de 0,141 kg/h.
   * - Cristaux, liqueur mère, lavage, filtrat, produit
     - ``Python/scenario_a.py``.
     - Pas de sortie native DWSIM correspondant à ces opérations aval.
   * - Charges, pureté, récupération et optimisation
     - ``Python/reference.py`` et ``Python/optimizer.py``.
     - Estimations locales et objectifs de calcul, non validation DWSIM.

Les incohérences d'identifiants (``E-103``/``CR-101`` dans le fichier contre
``E-102``/``CRY-1``/``RCONV-1`` dans la GUI) sont documentées plutôt que
masquées. Toute comparaison quantitative future devra définir une même base
d'alimentation, la même convention de constituants, la même réaction et des
paramètres d'interaction vérifiés.
