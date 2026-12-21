import sys
from pathlib import Path

from flask import Flask, jsonify, render_template, request

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from GUI.scenarios import SECTIONS, METRICS
from GUI.equipment import UNITS
from Python.inputs_a import PARAMETERS
from Python.scenario_a import simulate
from Python.properties_a import SPECIES

app = Flask(__name__)
app.json.sort_keys = False
PAGES = {"a": "Scénario A", "b": "Scénario B", "c": "Scénario C",
         "comparison": "Étude comparative"}


@app.get("/")
@app.get("/<any(b,c,comparison):page>")
def studio(page="a"):
    return render_template("studio.html", page=page, pages=PAGES, parameters=PARAMETERS,
                           units=UNITS, species=SPECIES, sections=SECTIONS, metrics=METRICS)


@app.post("/api/a")
def calculate():
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return jsonify(error="Objet JSON attendu."), 400
    try:
        return jsonify(simulate(payload))
    except (ValueError, ArithmeticError) as exc:
        return jsonify(error=str(exc)), 422


if __name__ == "__main__":
    app.run(port=5050)
