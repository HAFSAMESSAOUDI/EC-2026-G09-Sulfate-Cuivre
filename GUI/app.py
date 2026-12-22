from pathlib import Path
import sys

from flask import Flask, jsonify, render_template, request, Response
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from GUI.equipment import UNITS, LAYOUT
from GUI.scenarios import SECTIONS
from GUI.reporting import csv_report, pdf_report
from Python.inputs_a import DEFAULTS, PARAMETERS
from Python.properties_a import SPECIES
from Python.reference import POWER, totals
from Python.scenario_a import simulate
from Python.optimizer import DECISION_VARIABLES, MODES, optimize

app = Flask(__name__)
app.json.sort_keys = False
app.config.update(TEMPLATES_AUTO_RELOAD=True, MAX_CONTENT_LENGTH=64000)


@app.after_request
def disable_static_cache(response):
    """Recharge les modules de l'interface après une modification locale."""
    if request.path.startswith("/static/"):
        response.headers["Cache-Control"] = "no-store, max-age=0"
    return response


@app.get("/")
def studio():
    return render_template("studio.html", sections=SECTIONS, parameters=PARAMETERS,
                           catalog=dict(units=UNITS, layout=LAYOUT, species=SPECIES,
                                        defaults=DEFAULTS, reference=simulate(), power=POWER,
                                        totals=totals({k:v[0] for k,v in POWER.items()}),
                                        optimizer=dict(modes=MODES, variables=DECISION_VARIABLES)))


@app.post("/api/<any(a,csv,pdf,optimize):action>")
def calculate(action):
    data = request.get_json(silent=True)
    if not isinstance(data,dict):
        return jsonify(error="Objet JSON attendu."),400
    try:
        if action == "optimize":
            params = data.get("params", {})
            if not isinstance(params, dict):
                raise ValueError("Paramètres d'optimisation invalides.")
            return jsonify(optimize(data.get("mode"), params))
        result = simulate(data)
        if action=="a":
            return jsonify(result)
        body = pdf_report(result) if action=="pdf" else csv_report(result)
        return Response(body,mimetype="application/pdf" if action=="pdf" else "text/csv",
                        headers={"Content-Disposition":f"attachment; filename=CuCrystal.{action}"})
    except (ValueError, ArithmeticError, RuntimeError) as exc:
        return jsonify(error=str(exc)),422


if __name__=="__main__":
    app.run(port=5050)
