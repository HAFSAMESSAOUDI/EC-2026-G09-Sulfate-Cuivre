Analyse critique et optimisation
================================

L'optimisation réutilise strictement ``Python.scenario_a.simulate``. Elle ne
représente donc pas une optimisation DWSIM et ne crée pas de corrélation
cinétique ou thermodynamique supplémentaire. Les essais sont initialisés avec
les paramètres de la simulation active, puis recalculés en mode calibré à 25 °C.

Variables et contraintes
------------------------

Les variables de décision sont l'eau évaporée (5 200--6 500 kg/h), la liqueur
retenue primaire (0,5--5 %), le liquide retenu final (1--8 %) et l'eau libre
retirée au séchage (88--99 %). Le débit d'alimentation et les teneurs en Cu,
Fe et acide sont figés pendant une campagne. Le lavage, la perte imposée et le
rendement imposé sont exclus car le moteur ne fournit pas de relation
prédictive permettant de les optimiser.

La production d'hydrate doit rester à au moins 99 % de la référence, la
récupération à la référence moins 0,75 point (plancher 80 %), la pureté à la
référence moins 0,10 point (plancher 99,5 %) et le séchage à trois appareils
au plus.

Méthodes et limites
-------------------

Les objectifs simples maximisent la récupération ou la pureté, ou minimisent
l'énergie spécifique avec ``scipy.optimize.differential_evolution``. Le
compromis à trois objectifs utilise NSGA-II de ``pymoo``. La graine fixée à
20261221 rend les campagnes reproductibles. Le front affiché représente
l'énergie spécifique, la récupération et la pureté ; un clic sélectionne le
point à appliquer à la simulation.

Les résultats présentent la référence, le point retenu, les marges de
contrainte et un échantillon des évaluations. Ils restent locaux au domaine du
scénario A : activités, solubilité thermique, cinétiques et capacité réelle
des équipements ne sont pas validées par cette recherche.
