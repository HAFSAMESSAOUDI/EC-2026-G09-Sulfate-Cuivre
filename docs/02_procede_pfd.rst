.. _procede:

Procédé industriel représenté et flux
=====================================

Le scénario relie une section amont décrite dans le flowsheet DWSIM à une
reconstruction Python des opérations de cristallisation et de séparation. Les
identifiants d'équipements et de courants sont conservés lorsque le dépôt les
fournit. Le symbole ``~`` dans Python désigne une connexion interne sans
numéro de courant documenté dans le rapport.

.. figure:: _static/dwsim-preview.png
   :alt: Aperçu intégré au fichier DWSIM du flowsheet de cristallisation
   :width: 100%

   Aperçu du flowsheet stocké dans ``DWSIM/crista.dwxmz``. Les opérations aval
   de lavage, filtration et séchage sont calculées dans Python ; elles ne sont
   pas toutes visibles dans ce fichier natif.

.. figure:: _static/procede.svg
   :alt: Schéma fonctionnel de la chaîne évaporation, cristallisation, lavage, filtration et séchage
   :width: 100%

   Schéma de lecture de la chaîne complète. Il décrit l'enchaînement de bilan
   du modèle Python ; il ne doit pas être interprété comme un plan de tuyauterie
   ni comme une implantation industrielle dimensionnée.

.. important::

   Le flowsheet DWSIM archivé s'arrête fonctionnellement après le refroidisseur
   ``E-103`` et le réacteur de conversion ``CR-101``. Les identifiants
   ``CRY-1``, ``CS-2``, ``SPL-1``, ``CS-3`` et ``DRY-2`` appartiennent à la
   reconstruction Python/GUI. Leurs résultats ne sont donc pas des sorties
   natives de DWSIM. La correspondance et les limites sont précisées dans
   :ref:`dwsim`.

Séquence opératoire
-------------------

La solution d'alimentation est pompée, préchauffée, détendue puis concentrée
par évaporation. Après séparation et condensation de la vapeur, le concentrat
est amené à 25 °C dans le modèle de cristallisation. Le solide est hydraté dans
le bilan, séparé d'une liqueur retenue, lavé, filtré puis séché sous vide. Les
eaux mères et le filtrat sont rassemblés dans le rejet.

.. list-table:: Opérations et représentation dans le modèle
   :header-rows: 1
   :widths: 13 22 24 25 16

   * - Bloc
     - Rôle
     - Entrée → sortie principale
     - Relation ou paramètre appliqué
     - Nature du bloc
   * - P-101
     - Pompe d'alimentation
     - FEED-001 → ~P1
     - Pression de sortie 2 bar abs. ; rendement indiqué 75 %.
     - Physique
   * - E-101
     - Préchauffage
     - ~P1 → ~E1
     - Température de sortie 65 °C ; perte de pression 0,10 bar.
     - Physique
   * - V-101
     - Détente
     - ~E1 → ~V
     - Pression de sortie 0,60 bar abs.
     - Physique
   * - HT-2
     - Évaporation
     - ~V → ~HT
     - Eau évaporée nominale 5 799,809 kg/h.
     - Physique, charge estimée
   * - V-1
     - Séparation vapeur-liquide
     - ~HT → ~Vap et ~L
     - Vapeur vers condensation ; concentrat vers P-102.
     - Physique
   * - E-102
     - Condensation
     - ~Vap → CONDENSAT
     - Condensat à 35 °C dans le scénario.
     - Physique
   * - P-102
     - Reprise du concentrat
     - ~L → A-07
     - Pression de sortie 1,20 bar abs.
     - Physique
   * - CRY-1
     - Cristallisation à refroidissement
     - A-07 → 16 et 17
     - Calage local à 25 °C ; séparation de CuSO₄ anhydre.
     - Physique équivalente
   * - CS-2, MIX-1, RCONV-1
     - Hydratation comptable
     - 16 et 17 → 18
     - Allocation exacte de cinq molécules d'eau par CuSO₄.
     - Comptable
   * - SPL-1, MIX-2
     - Égouttage primaire
     - 20 → 23 et 24 ; 18 + 23 → 26
     - Liqueur retenue nominale : 2 %.
     - Équivalent
   * - MIX-3, R-102
     - Lavage et dissolution prescrite
     - 26 + eau → 27
     - 100 kg/h d'eau ; 0,5 % d'hydrate redissous.
     - Physique / équivalent
   * - CS-3
     - Filtration finale
     - 27 → 30 et 31
     - Tout l'hydrate et 5 % du liquide sont retenus dans le gâteau.
     - Équivalent
   * - DRY-2
     - Séchage sous vide
     - 30 → 29 et 32
     - 95 % de l'eau libre du gâteau est retirée ; pas de déshydratation
       chimique calculée.
     - Physique équivalente
   * - M-103
     - Collecte des effluents
     - 24 + 31 → 35
     - Addition massique des eaux mères et du filtrat.
     - Physique

Courants principaux au point nominal
------------------------------------

Les valeurs suivantes sont les sorties de ``simulate({})``. Elles sont en kg/h
et ne doivent pas être confondues avec des mesures directes DWSIM.

.. list-table:: Débits, températures et pressions des courants structurants
   :header-rows: 1
   :widths: 17 27 16 16 14 10

   * - Courant
     - Origine → destination
     - Débit (kg/h)
     - Température (°C)
     - Pression (bar abs.)
     - Observation
   * - FEED-001
     - Alimentation → P-101
     - 12 500,000
     - 25,0
     - 1,013
     - Solution de référence.
   * - ~E1
     - E-101 → V-101
     - 12 500,000
     - 65,0
     - 1,900
     - Après préchauffage.
   * - ~HT
     - HT-2 → V-1
     - 12 500,000
     - 88,994
     - 0,600
     - État affiché par le scénario.
   * - CONDENSAT
     - E-102 → condensat
     - 5 799,950
     - 35,0
     - 0,600
     - Eau évaporée avec trace d'acide estimée.
   * - A-07
     - P-102 → CRY-1
     - 6 700,050
     - Non fournie
     - 1,200
     - Liqueur concentrée.
   * - 18
     - RCONV-1 → MIX-2
     - 1 523,874
     - 25,0
     - Non fournie
     - Pentahydrate avant lavage.
   * - 30
     - CS-3 → DRY-2
     - 1 526,812
     - Non fournie
     - Non fournie
     - Gâteau humide filtré.
   * - 29
     - DRY-2 → produit
     - 1 518,937
     - 33,26
     - 0,040
     - Produit final calculé.
   * - 35
     - M-103 → rejet
     - 5 273,238
     - 25,0
     - 1,200
     - Eaux mères et filtrat.

Les températures ou pressions marquées « non fournie » ne sont pas complétées
par interpolation. Leur absence est un élément de la limite du modèle, pas une
valeur nulle.

Relations de bilan par famille d'opérations
-------------------------------------------

Les équations suivantes explicitent les relations effectivement appliquées par
le moteur ; les notations de courant renvoient au tableau précédent.

**Pompage et détente.** Pour une pompe, l'ordre de grandeur du travail
hydraulique est donné dans la fiche de l'équipement par :

.. math::
   :label: pump_power

   P_{pompe}=\frac{Q_v\,\Delta p}{36\,\eta}.

:math:`P_{pompe}` est en kW lorsque :math:`Q_v` est en :math:`\mathrm{m^3\,h^{-1}}`,
:math:`\Delta p` en bar et :math:`\eta` sans unité. Avec
:math:`Q_v=10\ \mathrm{m^3\,h^{-1}}`, :math:`\Delta p\simeq0{,}987` bar et
:math:`\eta=0{,}75`, l'ordre de grandeur est 0,366 kW. Le modèle emploie
toutefois la valeur de référence transcrite de 0,420 kW pour P-101. Cette
relation néglige les pertes de ligne, la courbe de pompe et le NPSH ; elle est
une vérification d'ordre de grandeur, pas un dimensionnement.

**Évaporation et condensation.** Le bilan massique de la séparation vapeur-
liquide est :

.. math::
   :label: evaporation_balance

   \dot m_{F}=\dot m_{condensat}+\dot m_{concentrat}.

Au nominal, :math:`12\,500=5\,799{,}950+6\,700{,}050\ \mathrm{kg\,h^{-1}}`.
La vapeur comporte :math:`5\,799{,}809\ \mathrm{kg\,h^{-1}}` d'eau et
:math:`0{,}141\ \mathrm{kg\,h^{-1}}` d'acide, trace imposée par le code.
La charge latente d'ordre de grandeur est :

.. math::
   :label: latent_duty

   \dot Q_{lat}=\frac{\dot m_{evap}L_v}{3600}.

Avec :math:`\dot m_{evap}=5\,799{,}809\ \mathrm{kg\,h^{-1}}` et
:math:`L_v=2\,300\ \mathrm{kJ\,kg^{-1}}`, elle vaut 3 705,43 kW. Le code
ajoute une part sensible au prorata du débit afin de retrouver 4 005,40 kW
pour ``HT-2``. Il ne calcule pas un bilan d'enthalpie fermé ; voir
:ref:`resultats`.

**Égouttage, lavage, filtration.** L'égouttage primaire et la filtration sont
des scissions massiques prescrites. Pour chaque espèce liquide :

.. math::
   :label: liquid_retention

   \dot m_{cake,i}=f_L\,\dot m_{in,i},
   \qquad \dot m_{filtrat,i}=(1-f_L)\,\dot m_{in,i}.

:math:`f_L` est la fraction de liquide retenue, sans unité. Les hypothèses
nominales sont 2 % dans ``SPL-1`` puis 5 % dans ``CS-3``; l'hydrate est retenu
à 100 % au filtre final. Le laveur ajoute 100 kg/h d'eau et dissout 0,5 % de
l'hydrate avant filtration. La dissolution est une perte imposée, indépendante
du débit de lavage : elle ne représente pas une cinétique.

**Séchage.** Seule l'eau libre du gâteau est évaporée :

.. math::
   :label: dryer_balance

   \dot m_{eau,32}=f_{sec}\,\dot m_{eau,30},
   \qquad \dot m_{eau,29}=(1-f_{sec})\,\dot m_{eau,30}.

:math:`f_{sec}=0{,}95` est sans unité. Sur 8,290 kg/h d'eau libre du courant
30, le modèle retire 7,875 kg/h ; l'eau de cristallisation du pentahydrate est
conservée. Aucune déshydratation chimique du CuSO₄·5H₂O n'est évaluée.
