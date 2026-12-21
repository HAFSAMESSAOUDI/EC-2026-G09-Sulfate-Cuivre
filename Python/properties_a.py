"""Base massique en kg/h. Ordre fixe pour les cinq espèces."""
from math import log10

SPECIES = ("H₂O libre", "CuSO₄", "FeSO₄", "H₂SO₄", "CuSO₄·5H₂O")
CU, SALT, WATER, FE = 63.546, 159.609, 18.01528, 55.845
BOUND = 5 * WATER / SALT
FRACTION = CU / SALT
RATIO = 16.2 / 469.1
# Masses atomiques cohérentes avec les masses molaires imposées.
O = 15.9994
H = (WATER - O) / 2
S = SALT - CU - 4 * O
IRON_SALT = FE + S + 4 * O
ACID = 2 * H + S + 4 * O


def elements(v):
    w, c, f, a, h = v
    n = (c + h / (1 + BOUND)) / SALT
    water = (w + h * BOUND / (1 + BOUND)) / WATER
    sulfate = n + f / IRON_SALT + a / ACID
    return dict(Cu=n * CU, Fe=f / IRON_SALT * FE, S=sulfate * S,
                H=2 * H * (water + a / ACID), O=O * (water + 4 * sulfate))


def add(*vectors):
    return [sum(col) for col in zip(*vectors)]


def change(v, salt):
    """Transfert signé du sulfate anhydre vers le pentahydrate."""
    return add(v, [-salt * BOUND, -salt, 0, 0, salt * (1 + BOUND)])


def split(v, recovery, retention):
    cake = [x * retention / 100 for x in v[:4]] + [v[4] * recovery / 100]
    return cake, [x - y for x, y in zip(v, cake)]


def sat(p):
    # NIST WebBook, Antoine eau pure, P en bar, T en K.
    k = 45.854 + 1659.793 / (5.0768 - log10(p)) if p < 1.5 else 0
    if not 334 <= k <= 363:
        raise ValueError("Pression hors du domaine Antoine de l’eau (334 à 363 K).")
    return k - 273.15


def energy(p, boiling, concentrate, removed):
    cp, latent = p["cp"], 2300
    def pump(volume, dp, efficiency):
        return volume * dp * 100000 / (3600 * 1000 * efficiency / 100)
    mass = p["volume"] * p["rho"]
    return {
        "P-101": pump(p["volume"], p["p1"] - p["pressure"], p["eta1"]),
        "E-101": mass * cp * (p["pre"] - p["temperature"]) / 3600,
        "EV-101": (mass * cp * (boiling - p["pre"]) + p["evap"] * latent) / 3600,
        "E-102": -p["evap"] * (latent + 4.18 * (boiling - p["cond"])) / 3600,
        "P-102": pump(concentrate / p["rho"], p["p2"] - p["vac"], p["eta2"]),
        "E-103": concentrate * cp * (p["cool"] - boiling) / 3600,
        "D-101": removed * latent / 3600,
    }
