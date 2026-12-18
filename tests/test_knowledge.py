import pytest

from brain.knowledge import load_cards, retrieve_cards, validate_cards


def test_cards_load_and_have_https_sources():
    cards = load_cards()
    assert len(cards) >= 6
    assert all(c["source_url"].startswith("https://") for c in cards)


def test_duplicate_ids_rejected():
    c = load_cards()[0]
    with pytest.raises(ValueError):
        validate_cards([c, c])


def test_retrieval_crop_first_then_all():
    cards = load_cards()
    got = retrieve_cards(cards, "potato")
    ids = [c["record_id"] for c in got]
    assert ids[0].startswith("POTATO")
    assert "ALL_CROPS_WORKFLOW_001" in ids
    assert not any(i.startswith("WHEAT") for i in ids)


def test_stage_boosts_matching_card():
    cards = load_cards()
    got = retrieve_cards(cards, "wheat", stage="grain development")
    assert got[0]["record_id"] == "WHEAT_CLIMATE_002"


def test_mustard_has_no_frost_threshold_card():
    got = retrieve_cards(load_cards(), "mustard")
    assert all(c["risk_type"] != "frost_injury" for c in got)
