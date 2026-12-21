from .properties_a import add, change, elements, SPECIES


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
