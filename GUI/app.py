from flask import Flask, render_template
from scenarios import PARAMETERS, SECTIONS, METRICS
from equipment import UNITS, STREAMS

app = Flask(__name__)
PAGES = {"a": "Scénario A", "b": "Scénario B", "c": "Scénario C",
         "comparison": "Étude comparative"}


@app.get("/")
@app.get("/<any(b,c,comparison):page>")
def studio(page="a"):
    return render_template("studio.html", page=page, pages=PAGES, parameters=PARAMETERS,
                           units=UNITS, streams=STREAMS, sections=SECTIONS, metrics=METRICS)


if __name__ == "__main__":
    app.run(port=5050)
