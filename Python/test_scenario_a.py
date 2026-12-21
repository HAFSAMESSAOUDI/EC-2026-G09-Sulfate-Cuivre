import unittest

from Python.inputs_a import DEFAULTS
from Python.reference import POWER, totals
from Python.scenario_a import simulate, explore
from Python.properties_a import elements


class TestProcess(unittest.TestCase):
    def test_reference(self):
        r=simulate()
        for key,(_,ref,unit,_,value,delta,_) in r["comparison"].items():
            self.assertLess(delta,.04,key)
        self.assertEqual(r["metrics"]["units"],3)
        self.assertEqual(len(r["balances"]),19)
        self.assertAlmostEqual(r["streams"]["FEED-001"]["elements"]["Cu"],450)
        self.assertAlmostEqual(r["streams"]["FEED-001"]["elements"]["Fe"],25)

    def test_closure(self):
        for params in [{},{"wash":0},{"loss":100},{"dry":100},{"cu":0},
                       {"l1":0,"l2":100},{"cu":38,"fe":5,"feed":14200},
                       {"mode":"imposed","yieldPct":100},{"evap":0}]:
            r=simulate(params)
            for b in r["balances"].values():
                self.assertLess(max(map(abs,b["errors"].values())),1e-8)
            for s in r["streams"].values():
                self.assertGreaterEqual(min(s["v"]),0)
                self.assertAlmostEqual(sum(elements(s["v"]).values()),s["mass"])
                if s["mass"]:
                    self.assertAlmostEqual(sum(s["w"]),1)
                    self.assertAlmostEqual(sum(s["x"]),1)
            self.assertEqual(r["streams"]["29"]["bound"],r["streams"]["30"]["bound"])

    def test_imposed(self):
        for evap in [4000,6000]:
            m=simulate(dict(mode="imposed",yieldPct=80,evap=evap))["metrics"]
            self.assertAlmostEqual(m["conversion"],80)
            self.assertAlmostEqual(m["recovery"],79.6)

    def test_energy(self):
        t=totals({k:v[0] for k,v in POWER.items()})
        for k,v in dict(pumps=.55,heat=4548.89,cold=4977.187).items():
            self.assertAlmostEqual(t[k],v)
        self.assertIsNone(simulate({"cu":0})["metrics"]["specific"])

    def test_search(self):
        for weight in (0,.5,1):
            result=explore(DEFAULTS,weight)
            self.assertEqual(len(result["rows"]),21)
            self.assertEqual(result["best"]["score"],max(v["score"] for v in result["rows"]))
        self.assertIsNone(explore({"cu":0})["best"])

    def test_invalid(self):
        for data in ({"evap":9600},{"evap":9400},{"feed":0},{"dry":-2},{"cu":900},
                     {"l2":101},{"mode":None},{"wash":float("nan")}):
            with self.assertRaises(ValueError):
                simulate(data)
