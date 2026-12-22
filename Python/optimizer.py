"""Optimisation bornée du scénario A par le moteur scientifique Python.

Les variables retenues sont uniquement celles déjà reliées à un bilan ou à une
relation explicite dans :mod:`Python.scenario_a`. L'alimentation reste fixe pour
toutes les évaluations d'une même campagne.
"""
from __future__ import annotations

from math import ceil

from .inputs_a import validate
from .scenario_a import simulate


# Bornes opératoires retenues pour le domaine de validité du scénario A.
# Elles ne prétendent pas décrire une cinétique ou un équilibre non présent
# dans le moteur.
DECISION_VARIABLES = {
    "evap": {
        "label": "Eau évaporée",
        "unit": "kg/h",
        "bounds": (5200.0, 6500.0),
        "reason": "agit sur la concentration, la solubilité locale et la charge thermique",
    },
    "l1": {
        "label": "Liqueur retenue primaire",
        "unit": "%",
        "bounds": (0.5, 5.0),
        "reason": "agit sur le bilan du gâteau humide",
    },
    "l2": {
        "label": "Liquide retenu final",
        "unit": "%",
        "bounds": (1.0, 8.0),
        "reason": "agit sur la rétention après filtration et la pureté apparente",
    },
    "dry": {
        "label": "Eau libre retirée",
        "unit": "%",
        "bounds": (88.0, 99.0),
        "reason": "agit sur l'humidité du produit et la charge du séchage",
    },
}

MODES = {
    "recovery": {
        "label": "Mode 1 · Récupération cuivre",
        "objective": "Maximiser la récupération du cuivre",
        "engine": "SciPy · differential_evolution",
    },
    "purity": {
        "label": "Mode 2 · Pureté apparente",
        "objective": "Maximiser la pureté apparente du produit",
        "engine": "SciPy · differential_evolution",
    },
    "energy": {
        "label": "Mode 3 · Énergie spécifique",
        "objective": "Minimiser la consommation thermique spécifique",
        "engine": "SciPy · differential_evolution",
    },
    "multi": {
        "label": "Mode 4 · Compromis multiobjectif",
        "objective": "Maximiser récupération et pureté, minimiser l'énergie spécifique",
        "engine": "pymoo · NSGA-II",
    },
}


def _number(value):
    """Convertit également les scalaires NumPy en nombres JSON natifs."""
    return float(value) if value is not None else None


def _result_summary(params, result):
    metrics = result["metrics"]
    return {
        "params": {key: _number(params[key]) for key in DECISION_VARIABLES},
        "metrics": {
            key: _number(metrics[key])
            for key in ("hydrate", "product", "recovery", "purity", "specific", "heat", "moisture", "units")
        },
    }


def _constraints(baseline):
    """Contraintes garantissant qu'une baisse d'énergie reste un vrai compromis."""
    m = baseline["metrics"]
    return {
        "min_hydrate": 0.99 * m["hydrate"],
        "min_recovery": max(80.0, m["recovery"] - 0.75),
        "min_purity": max(99.5, m["purity"] - 0.10),
        "max_dryers": 3,
    }


def _constraint_values(metrics, limits):
    """Valeurs g <= 0 utilisées par SciPy (via pénalité) et pymoo."""
    return {
        "production": (limits["min_hydrate"] - metrics["hydrate"]) / limits["min_hydrate"],
        "recovery": (limits["min_recovery"] - metrics["recovery"]) / 100.0,
        "purity": (limits["min_purity"] - metrics["purity"]) / 100.0,
        "capacity": (metrics["units"] - limits["max_dryers"]) / limits["max_dryers"],
    }


def _violation(constraints):
    return sum(max(0.0, value) for value in constraints.values())


class _Evaluator:
    def __init__(self, base, limits):
        self.base = base
        self.limits = limits
        self.keys = tuple(DECISION_VARIABLES)
        self.tested = []

    def parameters(self, vector):
        return self.base | {key: _number(value) for key, value in zip(self.keys, vector)}

    def evaluate(self, vector):
        params = self.parameters(vector)
        try:
            result = simulate(params)
            constraints = _constraint_values(result["metrics"], self.limits)
            row = _result_summary(params, result)
            row["constraints"] = {key: _number(value) for key, value in constraints.items()}
            row["violation"] = _number(_violation(constraints))
            row["feasible"] = row["violation"] <= 1e-10
            row["result"] = result
        except (ValueError, ArithmeticError):
            # Les domaines physiquement impossibles sont rejetés, pas transformés
            # en une prétendue prédiction scientifique.
            row = {
                "params": {key: _number(value) for key, value in zip(self.keys, vector)},
                "metrics": {key: None for key in ("hydrate", "product", "recovery", "purity", "specific", "heat", "moisture", "units")},
                "constraints": {"physical": 1.0},
                "violation": 1.0,
                "feasible": False,
                "result": None,
            }
        self.tested.append(row)
        return row


def _objective(row, mode):
    metrics = row["metrics"]
    if not row["result"]:
        return 1e6
    raw = {
        "recovery": -metrics["recovery"],
        "purity": -metrics["purity"],
        "energy": metrics["specific"],
    }[mode]
    # Pénalité seulement pour l'algorithme monoobjectif : les contraintes
    # complètes sont communiquées séparément dans la réponse.
    return raw + 1e5 * row["violation"]


def _compact(row):
    return {key: value for key, value in row.items() if key != "result"}


def _sample(rows, maximum=180):
    if len(rows) <= maximum:
        return [_compact(row) for row in rows]
    step = ceil(len(rows) / maximum)
    sample = rows[::step]
    if sample[-1] is not rows[-1]:
        sample.append(rows[-1])
    return [_compact(row) for row in sample]


def _select(rows, mode):
    feasible = [row for row in rows if row["feasible"]]
    candidates = feasible or rows
    return min(candidates, key=lambda row: _objective(row, mode))


def _single_objective(mode, evaluator):
    try:
        from scipy.optimize import differential_evolution
    except ImportError as exc:  # pragma: no cover - message exposed by Flask
        raise RuntimeError("SciPy est requis pour l'optimisation. Installez GUI/requirements.txt.") from exc

    history = []
    bounds = [DECISION_VARIABLES[key]["bounds"] for key in evaluator.keys]

    def fun(vector):
        return _objective(evaluator.evaluate(vector), mode)

    def callback(vector, convergence):
        row = evaluator.evaluate(vector)
        history.append({"iteration": len(history) + 1, "convergence": _number(convergence), **_compact(row)})
        return False

    outcome = differential_evolution(
        fun,
        bounds=bounds,
        strategy="best1bin",
        maxiter=28,
        popsize=8,
        tol=0.003,
        polish=True,
        seed=20261221,
        callback=callback,
        workers=1,
        updating="immediate",
    )
    selected = _select(evaluator.tested + [evaluator.evaluate(outcome.x)], mode)
    return {
        "selected": _compact(selected),
        "history": history,
        "tested": _sample(evaluator.tested),
        "algorithm": {"evaluations": int(outcome.nfev), "iterations": int(outcome.nit), "success": bool(outcome.success)},
    }


def _pareto_select(rows, baseline):
    """Point équilibré par normalisation min-max, sans masquer tout le front."""
    feasible = [row for row in rows if row["feasible"]] or rows
    keys = ("recovery", "purity", "specific")
    values = {key: [row["metrics"][key] for row in feasible] for key in keys}

    def score(row):
        def scale(key):
            lo, hi = min(values[key]), max(values[key])
            return (row["metrics"][key] - lo) / (hi - lo or 1.0)
        return scale("recovery") + scale("purity") - scale("specific")

    return max(feasible, key=score)


def _multi_objective(evaluator, baseline):
    try:
        import numpy as np
        from pymoo.algorithms.moo.nsga2 import NSGA2
        from pymoo.core.problem import ElementwiseProblem
        from pymoo.optimize import minimize
        from pymoo.termination import get_termination
    except ImportError as exc:  # pragma: no cover - message exposed by Flask
        raise RuntimeError("pymoo est requis pour NSGA-II. Installez GUI/requirements.txt.") from exc

    class CrystalProblem(ElementwiseProblem):
        def __init__(self):
            super().__init__(
                n_var=len(evaluator.keys),
                n_obj=3,
                n_ieq_constr=4,
                xl=np.array([DECISION_VARIABLES[key]["bounds"][0] for key in evaluator.keys]),
                xu=np.array([DECISION_VARIABLES[key]["bounds"][1] for key in evaluator.keys]),
            )

        def _evaluate(self, vector, out, *args, **kwargs):
            row = evaluator.evaluate(vector)
            metrics = row["metrics"]
            if row["result"] is None:
                out["F"] = [1e6, 1e6, 1e6]
                out["G"] = [1.0, 1.0, 1.0, 1.0]
                return
            out["F"] = [-metrics["recovery"], -metrics["purity"], metrics["specific"]]
            out["G"] = list(row["constraints"].values())

    outcome = minimize(
        CrystalProblem(),
        NSGA2(pop_size=56),
        get_termination("n_gen", 34),
        seed=20261221,
        save_history=True,
        verbose=False,
    )
    vectors = np.atleast_2d(outcome.X)
    pareto = [evaluator.evaluate(vector) for vector in vectors]
    selected = _pareto_select(pareto, baseline)
    history = []
    for generation, state in enumerate(outcome.history, start=1):
        vectors = state.opt.get("X")
        if vectors is None or not len(vectors):
            continue
        rows = [evaluator.evaluate(vector) for vector in np.atleast_2d(vectors)]
        best = _pareto_select(rows, baseline)
        history.append({"generation": generation, **_compact(best)})
    return {
        "selected": _compact(selected),
        "pareto": [_compact(row) for row in pareto],
        "history": history,
        "tested": _sample(evaluator.tested),
        "algorithm": {"evaluations": len(evaluator.tested), "generations": 34, "population": 56},
    }


def optimize(mode, data=None):
    """Exécute une optimisation reproductible depuis l'API Flask.

    L'alimentation et les qualités d'entrée fournies dans ``data`` restent
    identiques pour la référence et chaque essai. Le mode imposé est remplacé
    par le calcul calibré : un rendement fixé sans relation d'équilibre ne
    constitue pas une variable optimisable.
    """
    if mode not in MODES:
        raise ValueError("Mode d'optimisation inconnu.")
    base = validate({} if data is None else data) | {"mode": "calibrated"}
    baseline = simulate(base)
    limits = _constraints(baseline)
    evaluator = _Evaluator(base, limits)
    payload = _multi_objective(evaluator, baseline) if mode == "multi" else _single_objective(mode, evaluator)
    return {
        "mode": mode,
        "mode_info": MODES[mode],
        "variables": {
            key: {field: value for field, value in spec.items() if field != "bounds"} | {"bounds": list(spec["bounds"])}
            for key, spec in DECISION_VARIABLES.items()
        },
        "constraints": {key: _number(value) for key, value in limits.items()},
        "baseline": _result_summary(base, baseline),
        "fixed_feed": {key: _number(base[key]) for key in ("feed", "cu", "fe", "acid")},
        **payload,
    }

