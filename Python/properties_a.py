"""Base massique en kg/h. Ordre fixe pour les cinq espèces."""


SPECIES = ("H₂O libre", "CuSO₄", "FeSO₄", "H₂SO₄", "CuSO₄·5H₂O")
CU, SALT, WATER, FE = 63.546, 159.609, 18.0153, 55.845
BOUND = 5 * WATER / SALT
FRACTION = CU / SALT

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
    cake = [x * (retention / 100) for x in v[:4]] + [v[4] * (recovery / 100)]
    return cake, [x - y for x, y in zip(v, cake)]
