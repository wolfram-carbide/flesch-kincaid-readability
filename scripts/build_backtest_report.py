#!/usr/bin/env python3
"""Create the public backtest JSON consumed by the test artifact."""

from __future__ import annotations

import importlib.util
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SCORER = ROOT / ".agents/skills/flesch-kincaid-readability/scripts/readability.py"
CASES = ROOT / "tests/backtest_cases.json"
OUTPUT = ROOT / "app/backtest-results.json"

spec = importlib.util.spec_from_file_location("readability", SCORER)
readability = importlib.util.module_from_spec(spec)
assert spec.loader
spec.loader.exec_module(readability)

cases = json.loads(CASES.read_text(encoding="utf-8"))
results = []
for case in cases:
    before = readability.analyse(case["before"], case["target"])
    after = readability.analyse(case["after"], case["target"])
    results.append({
        **case,
        "beforeScore": before["flesch_reading_ease"],
        "afterScore": after["flesch_reading_ease"],
        "beforeGrade": before["flesch_kincaid_grade"],
        "afterGrade": after["flesch_kincaid_grade"],
        "wordCount": after["counts"]["words"],
        "directional": after["counts"]["words"] < 100,
        "meetsTarget": after["meets_target"],
    })

payload = {
    "defaultTarget": 70,
    "caseCount": len(results),
    "passedProtectionChecks": sum(len(item["protected"]) for item in cases),
    "cases": results,
}
OUTPUT.write_text(json.dumps(payload, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
print(f"Wrote {OUTPUT.relative_to(ROOT)} with {len(results)} cases")
