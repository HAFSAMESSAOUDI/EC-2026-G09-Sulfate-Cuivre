import unittest
from Python.scenario_a import simulate
from Python.properties_a import elements


class TestScenarioA(unittest.TestCase):
    def test_nominal(self):
        r = simulate()
        for k, ref in dict(evaporated=5800, concentrate=6700, crystals=1523.90,
                           washed=1516.28, product=1518.96, waste=5273.16, drying=7.87,
                           conversion=86.19, recovery=85.76, purity=99.82, latent=3705.56).items():
            self.assertAlmostEqual(r["metrics"][k], ref, places=2)
        for a,b in zip(r["streams"]["K01"]["v"], [9501.73,1130.27,68,1800,0]):
            self.assertAlmostEqual(a,b)
        self.assertEqual(len(r["balances"]), 17)

    def test_conservation(self):
        for data in ({}, {"evap":9400}, {"cu":0}, {"acid":0}, {"r1":0,"l1":0},
                     {"r2":60,"l2":23,"r1":80,"loss":16}, {"loss":100},
                     {"wash":0,"loss":0}, {"volume":22,"fe":7}):
            r = simulate(data)
            for b in r["balances"].values():
                self.assertLess(max(map(abs,b["errors"].values())),1e-8)
            for s in r["streams"].values():
                self.assertGreaterEqual(min(s["v"]),0)
                self.assertAlmostEqual(sum(elements(s["v"]).values()),s["mass"])
                if s["mass"]:
                    self.assertAlmostEqual(sum(s["fractions"]),1)
            for k in ("conversion","recovery","purity","moisture"):
                self.assertTrue(0 <= (r["metrics"][k] or 0) <= 100)

    def test_water_limit(self):
        r=simulate({"evap":9500})
        self.assertAlmostEqual(r["streams"]["K11"]["v"][0],0)
        self.assertLess(r["metrics"]["conversion"],1)

    def test_drying(self):
        for d in (0,100):
            r=simulate({"dry":d})
            self.assertEqual(r["streams"]["K16"]["bound"],r["streams"]["K18"]["bound"])
            self.assertAlmostEqual(r["metrics"]["drying"],r["streams"]["K16"]["v"][0]*d/100)

    def test_energy(self):
        r=simulate()
        self.assertAlmostEqual(r["power"]["P-101"],10*98700/3600000/.75)
        self.assertLess(r["power"]["E-102"],0)
        self.assertAlmostEqual(simulate({"hours":4000})["metrics"]["annual"],r["metrics"]["annual"]/2)
        self.assertEqual(simulate({"time":5})["metrics"]["conversion"],r["metrics"]["conversion"])

    def test_invalid(self):
        for data in ({"evap":9600},{"cu":800},{"dry":-2},{"eta1":0},{"pressure":3},
                     {"l2":101},{"rho":None},{"vac":0.01},{"wash":float("nan")}):
            with self.assertRaises(ValueError):
                simulate(data)
