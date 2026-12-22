.. _modelisation:

Modélisation thermodynamique, cristallisation et hydratation
============================================================

.. contents::
   :local:
   :depth: 2

Statut des modèles
------------------

Le dépôt emploie deux niveaux qui ne doivent pas être confondus. Le flowsheet
``DWSIM/crista.dwxmz`` utilise le paquet NRTL pour ses flashs et comporte un
pentahydrate forcé en solide. Le calcul aval exposé par CuCrystal Studio est un
modèle massique déterministe : sa cristallisation est calée à une seule
température, 25 °C, par un coefficient de solubilité local. Les deux approches
partagent les constituants, mais leurs résultats ne constituent pas deux
prédictions thermodynamiques indépendantes.

Les concentrations d'alimentation proviennent de l'essai de référence cité
dans :ref:`contexte`; les paramètres de débit, de lavage, de rétention et de
séchage sont des hypothèses de scénario. Les valeurs ci-dessous sont donc soit
des données d'entrée, soit des sorties de ``simulate({})`` et jamais des
mesures réalisées par le groupe.

Choix de NRTL dans DWSIM
------------------------

NRTL est une formulation par coefficients d'activité de phase liquide. Sa
forme usuelle pour un mélange liquide est :

.. math::
   :label: nrtl

   ln gamma_i =
   \sum_j \frac{x_j\tau_{ji}G_{ji}}{\sum_k x_kG_{ki}}
   + \sum_j \frac{x_jG_{ij}}{\sum_k x_kG_{kj}}
   \left(\tau_{ij}-\frac{\sum_m x_m\tau_{mj}G_{mj}}
   {\sum_kx_kG_{kj}}\right),
   \qquad G_{ij}=\exp(-\alpha_{ij}\tau_{ij}).

Ici :math:`x_i` est la fraction molaire liquide (sans unité),
:math:`\gamma_i` le coefficient d'activité (sans unité), :math:`\tau_{ij}`
un paramètre d'interaction (sans unité dans cette écriture) et
:math:`\alpha_{ij}` le paramètre de non-aléatoire (sans unité). Cette relation
s'applique à une phase liquide homogène ; elle n'est pas une équation de
nucléation ni une loi de solubilité d'un électrolyte concentré.

Le choix est cohérent avec la nécessité de représenter, au moins
qualitativement, une non-idéalité liquide eau--sels--acide plutôt qu'un modèle
idéal. Toutefois, l'inspection du fichier natif montre que les paires NRTL ne
sont pas une base validée pour ce système : la paire eau/acide sulfurique est
signalée comme idéale après échec d'estimation et plusieurs paramètres ont des
valeurs par défaut. NRTL est donc documenté comme **paquet de calcul du
flowsheet**, non comme validation d'un modèle électrolytique de CuSO₄/H₂SO₄.
Voir les limites précises dans :ref:`dwsim`.

Base de calcul et conversion de l'alimentation
------------------------------------------------

La base est :math:`\dot m_F=12\,500\ \mathrm{kg\,h^{-1}}` de solution à
:math:`\rho=1\,250\ \mathrm{kg\,m^{-3}}`, soit :math:`10\ \mathrm{m^3\,h^{-1}}`.
La masse de cuivre élémentaire vaut :math:`450\ \mathrm{kg\,h^{-1}}`; elle
est convertie en sulfate anhydre dans le bilan Python. Avec
:math:`M_{\mathrm{Cu}}=63{,}546\ \mathrm{kg\,kmol^{-1}}` et
:math:`M_{\mathrm{CuSO_4}}=159{,}609\ \mathrm{kg\,kmol^{-1}}` :

.. math::
   :label: conversion_cu_sulfate

   \dot m_{\mathrm{CuSO_4},F}=
   \dot m_{\mathrm{Cu},F}
   \frac{M_{\mathrm{CuSO_4}}}{M_{\mathrm{Cu}}}.

Les variables sont des débits massiques en :math:`\mathrm{kg\,h^{-1}}` et
les masses molaires sont en :math:`\mathrm{kg\,kmol^{-1}}`. L'hypothèse est
que tout le cuivre dissous est comptabilisé sous forme CuSO₄. Numériquement,
:math:`450\times159{,}609/63{,}546=1\,130{,}269\ \mathrm{kg\,h^{-1}}`, ce
qui est la masse de CuSO₄ du courant ``FEED-001`` du scénario nominal. Ce
n'est pas une spéciation aqueuse : Cu²⁺, SO₄²⁻, complexes et dissociation de
l'acide ne sont pas résolus.

Cristallisation locale à 25 °C
------------------------------

Dans ``Python/reference.py``, la quantité soluble restante est posée égale à
:math:`A m_{eau}` avec :math:`A=0{,}04218\ \mathrm{kg\ CuSO_4\,kg^{-1}\ H_2O}`.
La masse séparée par ``CRY-1`` est :

.. math::
   :label: cristallisation_locale

   \dot m_{16}=\max\left(0,
   \dot m_{\mathrm{CuSO_4},c}-A\,\dot m_{\mathrm{H_2O},c}\right).

:math:`\dot m_{16}` est le débit de CuSO₄ anhydre séparé et les grandeurs
notées :math:`c` correspondent au concentrat, toutes en
:math:`\mathrm{kg\,h^{-1}}`. Cette relation suppose un équilibre instantané à
25 °C, une eau libre correctement comptabilisée et un coefficient constant.
Elle ne prédit pas l'effet de la température, de l'acidité, du fer, du temps
de séjour ou de la taille des cristaux.

Dans le cas nominal, après évaporation, le concentrat contient
:math:`3\,701{,}918\ \mathrm{kg\,h^{-1}}` d'eau libre et
:math:`1\,130{,}269\ \mathrm{kg\,h^{-1}}` de CuSO₄. L'application donne
:math:`\dot m_{16}=974{,}122\ \mathrm{kg\,h^{-1}}`. Physiquement, il s'agit
d'une quantité *reconstruite* pour reproduire le scénario de référence, pas
d'une courbe de solubilité mesurée dans ce projet.

Hydratation comptable
---------------------

Le bilan transfère cinq molécules d'eau libre à chaque mole de CuSO₄ solide :

.. math::
   :label: hydrate_mass

   \dot m_{19}=\dot m_{16}\frac{5M_{\mathrm{H_2O}}}{M_{\mathrm{CuSO_4}}},
   \qquad
   \dot m_{18}=\dot m_{16}+\dot m_{19}.

Avec :math:`M_{\mathrm{H_2O}}=18{,}0153\ \mathrm{kg\,kmol^{-1}}`,
:math:`\dot m_{19}` est l'eau liée et :math:`\dot m_{18}` le pentahydrate,
en :math:`\mathrm{kg\,h^{-1}}`. L'hypothèse est la formation quantitative du
pentahydrate sans hydrate intermédiaire ni eau incluse dans les impuretés.
Pour le point nominal, :math:`\dot m_{19}=549{,}753\ \mathrm{kg\,h^{-1}}`
et :math:`\dot m_{18}=1\,523{,}874\ \mathrm{kg\,h^{-1}}`. Le bloc
``RCONV-1`` de l'application est donc un artifice de bilan ; il ne représente
pas un réacteur industriel additionnel.

Sursaturation affichée
----------------------

L'indicateur affiché par l'application est :

.. math::
   :label: supersaturation

   S=\frac{\dot m_{\mathrm{CuSO_4},c}}
   {A\,\dot m_{\mathrm{H_2O},c}}.

:math:`S` est sans unité. Sous les mêmes hypothèses que
:eq:`cristallisation_locale`, il indique un excès massique relatif à la
solubilité locale, pas une sursaturation d'activité. Au point nominal,
:math:`S=1\,130{,}269/(0{,}04218\times3\,701{,}918)=7{,}2385`.
La valeur élevée reflète le calage choisi et ne permet pas d'inférer un régime
de nucléation, une vitesse de croissance ou une granulométrie.

Rendement, pureté apparente et humidité
----------------------------------------

Après perte prescrite au lavage, le rendement de récupération du cuivre est
calculé sur le CuSO₄, ce qui est équivalent à un bilan cuivre car le rapport
massique Cu/CuSO₄ est constant :

.. math::
   :label: recovery

   R_{\mathrm{Cu}}=100\,
   \frac{\dot m_{\mathrm{CuSO_4},16}-\dot m_{\mathrm{CuSO_4},perdu}}
   {\dot m_{\mathrm{CuSO_4},F}}.

La pureté dite apparente est une fraction massique calculée ; elle ne remplace
pas une analyse chimique du produit :

.. math::
   :label: apparent_purity

   P_{app}=100\,
   \frac{\dot m_{\mathrm{CuSO_4\cdot5H_2O},29}}
   {\dot m_{29}}.

Les débits sont en :math:`\mathrm{kg\,h^{-1}}`; :math:`R_{\mathrm{Cu}}` et
:math:`P_{app}` sont en %. Au point nominal,
:math:`R_{\mathrm{Cu}}=85{,}754\ \%` et :math:`P_{app}=99{,}823\ \%`.
Ils traduisent les règles de séparation et de rétention imposées par le code.
La teneur de 99,823 % est donc une pureté **apparente** ; elle ne certifie ni
la composition cristalline ni les impuretés solubles adsorbées.

Portée
------

Les équations précédentes assurent une fermeture de masse et d'éléments dans
le code. Elles ne remplacent pas une base électrolytique, un bilan
enthalpique, des données de solubilité sur l'intervalle de température ou une
validation expérimentale. Les conséquences pratiques sont détaillées dans
:ref:`resultats` et :ref:`conclusion`.
