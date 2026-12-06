"""Backend tests for the recommendation flow.

Run from the backend directory:
    python -m tests.test_recommendations

Uses a temporary SQLite database so the dev/prod database is never touched.
"""
import os
import sys
import tempfile
import unittest

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

# Point the app at a throwaway database BEFORE the app is created.
import config
_TMP = tempfile.mktemp(suffix=".db")
config.Config.SQLALCHEMY_DATABASE_URI = "sqlite:///" + _TMP

from app import create_app  # noqa: E402
from app.models import db, Vehicle, User  # noqa: E402

PAYLOAD = {
    "budget_min": 400000, "budget_max": 900000, "vehicle_type": "Any",
    "fuel_type": "Any", "seating_capacity": 5, "expected_mileage": 18,
    "max_speed_preference": 160, "transmission": "Any",
    "brand_preference": "Any", "primary_usage": "Both",
    "maintenance_budget": 15000,
}


class RecommendationTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.app = create_app()
        cls.client = cls.app.test_client()

    def test_01_engine_recommend_returns_five(self):
        with self.app.app_context():
            payload = self.app.engine.recommend(PAYLOAD, top_n=5)
        self.assertEqual(len(payload["results"]), 5)
        self.assertIn("highlights", payload)
        self.assertIn("match_score", payload["results"][0])
        self.assertIn("reasons", payload["results"][0])
        self.assertFalse(payload["budget_relaxed"])

    def test_02_low_budget_degrades_to_cheapest(self):
        with self.app.app_context():
            payload = self.app.engine.recommend(
                {**PAYLOAD, "budget_min": 0, "budget_max": 50000}, top_n=5)
        self.assertTrue(payload["budget_relaxed"])
        self.assertEqual(len(payload["results"]), 5)
        self.assertLessEqual(payload["results"][0]["price"], 80000)
        self.assertTrue(any("affordable" in r for r in payload["results"][0]["reasons"]))

    def test_03_api_success_shape(self):
        r = self.client.post("/api/recommendations", json=PAYLOAD)
        self.assertEqual(r.status_code, 200)
        data = r.get_json()
        self.assertTrue(data["success"])
        self.assertEqual(len(data["results"]), 5)
        self.assertIn("ai_explanation", data)
        self.assertIn("highlights", data)

    def test_04_invalid_budget_range(self):
        r = self.client.post("/api/recommendations",
                             json={**PAYLOAD, "budget_min": 500000, "budget_max": 100000})
        self.assertEqual(r.status_code, 400)
        self.assertEqual(r.get_json()["message"], "Invalid budget range")

    def test_05_non_numeric_budget(self):
        r = self.client.post("/api/recommendations",
                             json={**PAYLOAD, "budget_max": "cheap"})
        self.assertEqual(r.status_code, 400)
        self.assertEqual(r.get_json()["message"], "Budget values must be numeric")

    def test_06_invalid_vehicle_type(self):
        r = self.client.post("/api/recommendations",
                             json={**PAYLOAD, "vehicle_type": "Truck"})
        self.assertEqual(r.status_code, 400)
        self.assertIn("vehicle_type", r.get_json()["message"])

    def test_07_missing_body(self):
        r = self.client.post("/api/recommendations", data="", content_type="application/json")
        self.assertEqual(r.status_code, 400)  # empty budget -> invalid range

    def test_08_low_budget_api_still_succeeds(self):
        r = self.client.post("/api/recommendations",
                             json={**PAYLOAD, "budget_min": 0, "budget_max": 50000})
        self.assertEqual(r.status_code, 200)
        data = r.get_json()
        self.assertTrue(data["success"])
        self.assertTrue(data["budget_relaxed"])

    def test_09_history_requires_auth(self):
        r = self.client.get("/api/recommendations/history")
        self.assertEqual(r.status_code, 401)

    def test_10_vehicles_listed(self):
        r = self.client.get("/api/vehicles")
        self.assertEqual(r.status_code, 200)
        self.assertGreater(r.get_json()["count"], 0)

    @classmethod
    def tearDownClass(cls):
        with cls.app.app_context():
            db.session.remove()
            db.engine.dispose()
        try:
            if os.path.exists(_TMP):
                os.remove(_TMP)
        except PermissionError:
            pass  # Windows may hold the file briefly; temp dir cleans it


if __name__ == "__main__":
    unittest.main(verbosity=2)
