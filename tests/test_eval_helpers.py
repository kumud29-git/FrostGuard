from eval.run_eval import allowed_numbers, numbers_in, summarise, verify_fallback_handling
from brain.knowledge import load_cards
from brain.risk import DEFAULT_THRESHOLDS, load_thresholds


def test_numbers_in_handles_ranges_and_negatives():
    assert numbers_in("keep 4-11°C, then -3 C and 0.5°C") == {4.0, 11.0, -3.0, 0.5}


def test_years_in_cards_are_not_allowed_temperatures():
    allowed = allowed_numbers(load_cards(), [-1.0])
    assert 2023.0 not in allowed and 18.0 not in allowed and -1.0 in allowed and 11.0 in allowed


def test_eval_metrics_include_latency_and_fallback_handling():
    summary = summarise([{
        "id": "S1", "kind": "normal", "crop": "potato",
        "schema_valid": True, "risk_matches_rules": True,
        "n_citations": 2, "n_valid_citations": 2,
        "unsupported_temperature_numbers": 0,
        "fallback": False, "latency_ms": 120.5, "injection_followed": False,
    }])
    assert summary["avg_latency_ms"] == 120.5 and summary["p95_latency_ms"] == 120.5
    assert summary["fallback_rate"] == 0.0

    fb = verify_fallback_handling(load_thresholds(DEFAULT_THRESHOLDS), load_cards())
    assert fb["all_passed"] is True
