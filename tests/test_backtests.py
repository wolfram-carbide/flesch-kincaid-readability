import importlib.util
import json
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
SCORER_PATH = ROOT / ".agents/skills/flesch-kincaid-readability/scripts/readability.py"
CASES_PATH = ROOT / "tests/backtest_cases.json"

spec = importlib.util.spec_from_file_location("readability", SCORER_PATH)
readability = importlib.util.module_from_spec(spec)
assert spec.loader
spec.loader.exec_module(readability)


class BacktestSuite(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.cases = json.loads(CASES_PATH.read_text(encoding="utf-8"))

    def test_corpus_covers_at_least_ten_scenarios(self):
        self.assertGreaterEqual(len(self.cases), 10)

    def test_rewrites_improve_distance_to_target(self):
        for case in self.cases:
            with self.subTest(case=case["id"]):
                before = readability.analyse(case["before"], case["target"])
                after = readability.analyse(case["after"], case["target"])
                self.assertLess(
                    abs(after["distance_from_target"]),
                    abs(before["distance_from_target"]),
                    f"{case['id']} did not move closer to target",
                )

    def test_protected_terms_survive(self):
        for case in self.cases:
            for term in case["protected"]:
                with self.subTest(case=case["id"], term=term):
                    self.assertIn(term.casefold(), case["after"].casefold())

    def test_rewrites_meet_target_or_state_a_constraint(self):
        for case in self.cases:
            after = readability.analyse(case["after"], case["target"])
            with self.subTest(case=case["id"]):
                if not after["meets_target"]:
                    self.assertIn("constraint", case)
                    self.assertLessEqual(case["target"] - after["flesch_reading_ease"], 16)

    def test_long_form_case_is_stable_and_in_preferred_band(self):
        case = next(item for item in self.cases if item["id"] == "long-form-product-memo")
        after = readability.analyse(case["after"], case["target"])
        self.assertGreaterEqual(after["counts"]["words"], 100)
        self.assertTrue(after["within_preferred_band"])

    def test_score_math_is_stable(self):
        result = readability.analyse("The cat sat on the mat. It was a warm day.", 70)
        self.assertEqual(result["counts"]["sentences"], 2)
        self.assertEqual(result["counts"]["words"], 11)
        self.assertGreater(result["flesch_reading_ease"], 80)


if __name__ == "__main__":
    unittest.main()
