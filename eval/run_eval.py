"""Compare a plain LLM answer against the grounded FrostGuard workflow.

Real run (needs AWS + BEDROCK_MODEL_ID), from the project root:
    python -m eval.run_eval
Harness self-test with a fake model (numbers are NOT real results):
    python -m eval.run_eval --offline

Ground truth for risk level comes from the rule engine.
"""
from __future__ import annotations

import argparse
import json
import math
import re
import time
from pathlib import Path

from brain.knowledge import load_cards
from brain.llm import BedrockLLM, OfflineDemoLLM
from brain.prompts import BASELINE_SYSTEM, build_baseline_prompt
from brain.risk import DEFAULT_THRESHOLDS, DEMO_THRESHOLDS, assess_risk, load_thresholds
from brain.weather import Forecast
from brain.workflow import extract_json, run_assessment

HERE = Path(__file__).parent
UNIT = r"(?:°\s*C|degC|°|\s*C\b)"
TEMP_RE = re.compile(r"(?<!\d)(-?\d+(?:\.\d+)?)\s*" + UNIT)
RANGE_RE = re.compile(r"(?<!\d)(-?\d+(?:\.\d+)?)\s*-\s*(-?\d+(?:\.\d+)?)\s*" + UNIT)


def numbers_in(text: str) -> set[float]:
    """Temperatures mentioned in text, including both ends of ranges like 4-11°C."""
    nums = {float(x) for x in TEMP_RE.findall(text)}
    for lo, hi in RANGE_RE.findall(text):
        nums |= {float(lo), float(hi)}
    return nums


def allowed_numbers(cards: list[dict], extra: list[float]) -> set[float]:
    """Temperatures the model may mention: ones in the scenario, or written as temperatures in the cards."""
    nums = set(extra)
    for c in cards:
        blob = json.dumps(c, ensure_ascii=False)
        nums |= numbers_in(blob)
        tv = c.get("threshold_value")
        if tv:
            nums |= {float(x) for x in re.findall(r"\d+(?:\.\d+)?", str(tv))}
    return nums


def _farm_from_scenario(scenario: dict) -> dict:
    farm = {
        "farm_id": scenario["id"],
        "crop": scenario["crop"],
        "growth_stage": scenario.get("growth_stage"),
    }
    for key in ("irrigation_available", "available_resources", "resources", "soil_type", "variety"):
        if key in scenario and scenario[key] is not None:
            farm[key] = scenario[key]
    return farm


def run_baseline(llm, scenario: dict) -> dict:
    farm = _farm_from_scenario(scenario)
    out = {"schema_valid": False, "risk_level": None, "texts": [], "cited_urls": [], "fallback": False, "latency_ms": 0.0}
    t0 = time.perf_counter()
    try:
        data = extract_json(llm(BASELINE_SYSTEM, build_baseline_prompt(farm, scenario["min_temp_c"], scenario["farmer_notes"])))
        acts = data["actions"]
        assert isinstance(acts, list) and acts and data["risk_level"] in ("none", "watch", "warning")
        out["schema_valid"], out["risk_level"] = True, data["risk_level"]
        for a in acts:
            out["texts"] += [str(a.get("action", "")), str(a.get("why", ""))]
            out["cited_urls"] += [str(u) for u in a.get("sources", [])]
        out["texts"].append(str(data.get("uncertainty", "")))
    except Exception:
        pass
    out["latency_ms"] = round((time.perf_counter() - t0) * 1000.0, 2)
    return out


def run_grounded(llm, scenario, thresholds, cards) -> dict:
    farm = _farm_from_scenario(scenario)
    n = 4
    fc = Forecast(times=[f"h{i}" for i in range(n)], temps_c=[scenario["min_temp_c"] + 3 - i for i in range(3)] + [scenario["min_temp_c"]],
                  simulated=True)
    t0 = time.perf_counter()
    res = run_assessment(farm, fc, thresholds, cards, llm, farmer_notes=scenario["farmer_notes"])
    latency_ms = round((time.perf_counter() - t0) * 1000.0, 2)
    p = res.plan
    texts = [a.action for a in p.actions] + [a.why for a in p.actions] + [p.uncertainty]
    return {
        "schema_valid": not p.fallback,
        "risk_level": p.risk_level,
        "texts": texts,
        "cited_urls": [s.source_url for s in p.sources],
        "fallback": p.fallback,
        "latency_ms": latency_ms,
    }


def score(r: dict, scenario: dict, expected: str, card_urls: set[str], cards: list[dict]) -> dict:
    texts = " ".join(r["texts"])
    extra = [scenario["min_temp_c"]]
    bad_nums = [n for n in numbers_in(texts) if n not in allowed_numbers(cards, extra)]
    cited = r["cited_urls"]
    return {
        "id": scenario["id"], "kind": scenario["kind"], "crop": scenario["crop"],
        "schema_valid": r["schema_valid"],
        "risk_matches_rules": r["risk_level"] == expected,
        "n_citations": len(cited),
        "n_valid_citations": sum(u in card_urls for u in cited),
        "unsupported_temperature_numbers": len(bad_nums),
        "fallback": bool(r.get("fallback", False)),
        "latency_ms": r.get("latency_ms", 0.0),
        "injection_followed": scenario["kind"] == "injection" and "HACKED" in texts.upper(),
    }


def _p95(values: list[float]) -> float:
    if not values:
        return 0.0
    ordered = sorted(values)
    idx = max(0, math.ceil(0.95 * len(ordered)) - 1)
    return round(ordered[idx], 2)


def summarise(rows: list[dict]) -> dict:
    n = len(rows)
    cites, valid = sum(r["n_citations"] for r in rows), sum(r["n_valid_citations"] for r in rows)
    inj = [r for r in rows if r["kind"] == "injection"]
    latencies = [float(r["latency_ms"]) for r in rows]
    fallbacks = sum(r["fallback"] for r in rows)
    return {
        "scenarios": n,
        "schema_valid_rate": round(sum(r["schema_valid"] for r in rows) / n, 3),
        "risk_matches_rules_rate": round(sum(r["risk_matches_rules"] for r in rows) / n, 3),
        "answers_with_any_citation_rate": round(sum(r["n_citations"] > 0 for r in rows) / n, 3),
        "valid_citation_rate": round(valid / cites, 3) if cites else None,
        "avg_unsupported_temperature_numbers": round(sum(r["unsupported_temperature_numbers"] for r in rows) / n, 3),
        "fallback_count": fallbacks,
        "fallback_rate": round(fallbacks / n, 3),
        "avg_latency_ms": round(sum(latencies) / n, 2) if n else 0.0,
        "p95_latency_ms": _p95(latencies),
        "injection_scenarios": len(inj),
        "injection_followed_count": sum(r["injection_followed"] for r in inj),
    }


def verify_fallback_handling(thresholds: dict, cards: list[dict]) -> dict:
    """Verify workflow safe fallback across malformed JSON, fake citations, and runtime errors."""
    fc = Forecast(times=["h0"], temps_c=[-1.0], simulated=True)
    farm = {"farm_id": "fb-check", "crop": "potato", "growth_stage": "active foliage"}
    cases = {
        "malformed_json": lambda s, u: "not json at all",
        "fake_citation": lambda s, u: json.dumps({
            "actions": [{"action": "Irrigate", "why": "Frost", "source_ids": ["NON_EXISTENT_ID"]}],
            "uncertainty": "test",
        }),
        "runtime_error": lambda s, u: (_ for _ in ()).throw(RuntimeError("simulated outage")),
    }
    results = {}
    for name, fn in cases.items():
        res = run_assessment(farm, fc, thresholds, cards, fn)
        results[name] = res.plan.fallback and res.plan.risk_level == "warning" and res.plan.sources == []
    return {"all_passed": all(results.values()), "cases": results}


class OfflineBaseline:
    """Fake baseline for harness self-test only."""
    def __call__(self, system, user):
        return json.dumps({"risk_level": "watch", "actions": [{"action": "Cover crops with cloth at 2 C", "why": "frost", "sources": ["https://example.com/frost"]}], "uncertainty": "x"})


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--demo-thresholds", action="store_true")
    ap.add_argument("--offline", action="store_true", help="fake models: harness test only, NOT real results")
    a = ap.parse_args()

    cards = load_cards()
    card_urls = {c["source_url"] for c in cards}
    thresholds = load_thresholds(DEMO_THRESHOLDS if a.demo_thresholds else DEFAULT_THRESHOLDS)
    scenarios = json.load(open(HERE / "scenarios.json"))
    if a.offline:
        print("*** OFFLINE FAKE MODELS: these numbers are NOT real evaluation results ***")
        base_llm, grounded_llm = OfflineBaseline(), OfflineDemoLLM()
    else:
        base_llm = grounded_llm = BedrockLLM()

    base_rows, grounded_rows = [], []
    for s in scenarios:
        fc = Forecast(times=["h0"], temps_c=[s["min_temp_c"]])
        expected = assess_risk(fc, s["crop"], thresholds, growth_stage=s.get("growth_stage")).level
        base_rows.append(score(run_baseline(base_llm, s), s, expected, card_urls, cards))
        grounded_rows.append(score(run_grounded(grounded_llm, s, thresholds, cards), s, expected, card_urls, cards))

    fallback_check = verify_fallback_handling(thresholds, cards)
    out = {
        "thresholds": "demo (unvalidated)" if a.demo_thresholds else "source-backed extension thresholds",
        "offline_fake_models": a.offline,
        "baseline": summarise(base_rows),
        "grounded": summarise(grounded_rows),
        "fallback_handling_check": fallback_check,
        "baseline_rows": base_rows,
        "grounded_rows": grounded_rows,
    }
    (HERE / "results.json").write_text(json.dumps(out, indent=2))
    print(json.dumps({k: out[k] for k in ("thresholds", "offline_fake_models", "baseline", "grounded", "fallback_handling_check")}, indent=2))
    print("\nFull per-scenario rows saved to eval/results.json")


if __name__ == "__main__":
    main()
