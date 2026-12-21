"""Contrats HTTP et exports sans démarrage du serveur."""
import csv
import unittest
from GUI.app import app
from GUI.equipment import UNITS
from Python.inputs_a import DEFAULTS


class TestStudio(unittest.TestCase):
    def setUp(self):
        self.client = app.test_client()

    def test_navigation(self):
        page = self.client.get("/")
        self.assertEqual(page.status_code, 200)
        self.assertEqual(page.data.count(b'data-page='), 9)
        for url in ("/b", "/c", "/comparison"):
            self.assertEqual(self.client.get(url).status_code, 404)

    def test_process(self):
        r = self.client.post("/api/a", json=DEFAULTS).get_json()
        self.assertEqual(r["params"], DEFAULTS)
        self.assertEqual(set(r["balances"]), set(UNITS) | {"Global"})
        self.assertEqual(len(r["streams"]), 26)
        bad = self.client.post("/api/a", json={"evap": 16000})
        self.assertEqual(bad.status_code, 422)

    def test_exports(self):
        data = {"mode":"imposed","yieldPct":75}
        csv_file = self.client.post("/api/csv", json=data)
        rows = list(csv.reader(csv_file.data.decode("utf-8-sig").splitlines(), delimiter=";"))
        self.assertEqual(rows[1][0], "FEED-001")
        self.assertEqual(rows[26][0], "35")
        self.assertIn("imposed", rows[-1])
        pdf = self.client.post("/api/pdf", json=data)
        self.assertTrue(pdf.data.startswith(b"%PDF"))
        self.assertEqual(self.client.post("/api/pdf", json={"dry":105}).status_code, 422)

    def test_search(self):
        res = self.client.post("/api/search", json={"weight":0.7}).get_json()
        self.assertIn(res["best"], res["rows"])
        self.assertEqual(self.client.post("/api/search", json={"weight":2}).status_code,422)
