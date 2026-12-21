"""Scénario A stationnaire, sans précipitation du fer."""
from .inputs_a import validate, DEFAULTS
from .properties_a import (SPECIES, BOUND, FRACTION, RATIO, add, change, elements,
                           energy, sat, split)


def ratio(a, b):
    return a / b if b else None


def balance(inlets, outlets, reaction=0):
    before, after = add(*inlets), add(*outlets)
    expected = change(before, reaction)
    ein, eout = elements(before), elements(after)
    errors = {"Masse": sum(before) - sum(after)}
    errors.update({k: ein[k] - eout[k] for k in ein})
    errors.update({s: a - b for s, a, b in zip(SPECIES, expected, after)})
    if max(map(abs, errors.values())) > 1e-9 * max(sum(before), 1):
        raise ArithmeticError("Bilan non fermé")
    return dict(inlet=before, outlet=after, errors=errors, reaction=reaction)


def simulate(data=None):
    p = validate({} if data is None else data)
    q, rho, ev = p["volume"], p["rho"], p["evap"]
    # Reconstruction sur la base des masses nominales arrondies de l'étude.
    salt, iron, acid = q * 113.027 * (p["cu"] / 45), q * 6.8 * (p["fe"] / 2.5), q * p["acid"]
    free = q * rho - salt - iron - acid
    if free < 0 or ev > free:
        raise ValueError("Eau libre insuffisante. Vérifier composition, densité et évaporation.")
    feed = [free, salt, iron, acid, 0]
    conc = [free - ev, salt, iron, acid, 0]
    if not sum(conc):
        raise ValueError("Aucun concentrat disponible.")
    vacuum = p["vac"]
    boiling = sat(vacuum)
    if not p["temperature"] <= p["pre"] <= boiling or max(p["cool"], p["cond"]) > boiling:
        raise ValueError("Températures incompatibles avec le préchauffage ou la condensation sans flash.")
    available = max(0, salt - RATIO * acid / FRACTION)
    reacted = min(salt, available, conc[0] / BOUND)
    slurry = change(conc, reacted)
    cake, mother = split(slurry, p["r1"], p["l1"])
    wash = [p["wash"], 0, 0, 0, 0]
    mixture = add(cake, wash)
    if not p["wash"] and p["loss"] and cake[4] and not sum(cake[:4]):
        raise ValueError("Dissolution impossible sans liquide de lavage.")
    dissolved = cake[4] * (p["loss"] / 100) / (1 + BOUND)
    washed = change(mixture, -dissolved)
    wet, filtrate = split(washed, p["r2"], p["l2"])
    removed = wet[0] * (p["dry"] / 100)
    product = [wet[0] - removed, *wet[1:]]
    waste = add(mother, filtrate)
    power = energy(p, boiling, sum(conc), removed)
    streams = {}

    def stream(key, src, dst, v, t, pressure, phase="liquide"):
        if min(v) < -1e-9:
            raise ValueError("Masse négative dans " + key)
        v = [max(x, 0) for x in v]
        total = sum(v)
        volume = total / rho
        basis = "ρ alimentation"
        if phase == "eau":
            volume, basis = total / 1000, "ρ eau ≈ 1 000 kg/m³"
        elif phase == "vapeur":
            volume = total * 0.46152 * (273.15 + t) / (100 * pressure) if pressure else None
            basis = "gaz parfait" if pressure else "pression inconnue"
        elif phase == "diphasique":
            volume = sum(conc) / rho + ev * 0.46152 * (273.15 + t) / (100 * pressure)
            basis = "volumes additifs, vapeur idéale"
        elif v[4]:
            volume, basis = None, "densité du mélange solide inconnue"
        streams[key] = dict(src=src, dst=dst, mass=total, v=v, t=t, p=pressure, phase=phase,
                            volume=volume, basis=basis, fractions=[ratio(x, total) for x in v],
                            elements=elements(v), bound=v[4] * BOUND / (1 + BOUND))

    temp, pre, pressure = p["temperature"], p["pre"], p["pressure"]
    pc, tc = p["p2"] - p["dp2"], p["cryst"]
    steam = [ev, 0, 0, 0, 0]
    stream("K01", "Entrée", "TK-101", feed, temp, pressure)
    stream("TK", "TK-101", "P-101", feed, temp, pressure)
    stream("K02", "P-101", "E-101", feed, temp, p["p1"])
    stream("K03", "E-101", "V-101", feed, pre, p["p1"] - p["dp1"])
    stream("K04", "V-101", "EV-101", feed, pre, vacuum)
    stream("K05", "EV-101", "V-102", feed, boiling, vacuum, "diphasique")
    stream("K06", "V-102", "E-102", steam, boiling, vacuum, "vapeur")
    stream("K07", "E-102", "Condensat", steam, p["cond"], vacuum, "eau")
    stream("K08", "V-102", "P-102", conc, boiling, vacuum)
    stream("K09", "P-102", "E-103", conc, boiling, p["p2"])
    stream("K10", "E-103", "CR-101", conc, p["cool"], pc)
    stream("K11", "CR-101", "F-101", slurry, tc, pc, "suspension")
    stream("K12", "F-101", "M-102", cake, tc, pc, "gâteau")
    stream("K13", "F-101", "M-103", mother, tc, pc)
    stream("W", "Lavage", "M-102", wash, p["washT"], None, "eau")
    stream("K14", "M-102", "R-102", mixture, None, None, "suspension")
    stream("K15", "R-102", "F-102", washed, None, None, "suspension")
    stream("K16", "F-102", "D-101", wet, None, None, "gâteau")
    stream("K17", "F-102", "M-103", filtrate, None, None)
    stream("K18", "D-101", "Produit", product, p["dryT"], None, "solide")
    stream("AIR", "D-101", "Eau extraite", [removed, 0, 0, 0, 0], p["dryT"], None, "vapeur")
    stream("K19", "M-103", "Rejet", waste, None, None)
    balances = {}
    nodes = {s["dst"] for s in streams.values()} & {s["src"] for s in streams.values()}
    for key in sorted(nodes):
        ins = [s["v"] for s in streams.values() if s["dst"] == key]
        outs = [s["v"] for s in streams.values() if s["src"] == key]
        balances[key] = balance(ins, outs, {"CR-101": reacted, "R-102": -dissolved}.get(key, 0))
    balances["Global"] = balance([feed, wash], [steam, product, waste, streams["AIR"]["v"]],
                                 reacted - dissolved)
    final = sum(product)
    hot = sum(max(power[key], 0) for key in power if not key.startswith("P-"))
    metrics = dict(conversion=ratio(100 * reacted, salt), recovery=ratio(100 * product[4], salt*(1+BOUND)),
                   purity=ratio(100 * product[4], final), moisture=ratio(100 * product[0], final),
                   annual=final * p["hours"] / 1000, hydrateAnnual=product[4]*p["hours"]/1000,
                   crystals=slurry[4], washed=washed[4], lost=cake[4]-washed[4], evaporated=ev,
                   residual=(salt-reacted)*FRACTION, target=acid*RATIO, product=final, drying=removed,
                   concentrate=sum(conc), concentration=salt*FRACTION*rho/sum(conc),
                   latent=ev*2300/3600, heating=hot, cooling=-sum(min(x,0) for x in power.values()),
                   specific=ratio(hot,final), annualHeat=hot*p["hours"], boiling=boiling,
                   residence=p["tank"]/q, size=sum(conc)/rho*p["time"], waste=sum(waste))
    notes = ["Relation locale Cu/H₂SO₄ à 25 °C. Domaine expérimental étendu inconnu."]
    if any(p[k] != DEFAULTS[k] for k in ("cu","fe","acid","rho","cryst")) or ev/q != 580:
        notes.append("Hors du point de référence : extrapolation non validée.")
    if not acid or not salt or available == 0:
        notes.append("Rapport local inapplicable ou cible inaccessible. Conversion bornée.")
    if reacted < available:
        notes.append("Cristallisation limitée par l’eau disponible.")
    if tc != p["cool"]:
        notes.append("Conditionnement thermique dans CR-101 non chiffré.")
    if p["dryT"] != 35 or p["washT"] != 20 or p["time"] != 2:
        notes.append("Conditions modifiées : dissolution, séchage et conversion restent imposés par les hypothèses.")
    return dict(streams=streams, balances=balances, metrics=metrics, power=power, notes=notes, params=p)
