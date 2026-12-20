from eval.run_eval import allowed_numbers, numbers_in
from brain.knowledge import load_cards


def test_numbers_in_handles_ranges_and_negatives():
    assert numbers_in("keep 4-11°C, then -3 C and 0.5°C") == {4.0, 11.0, -3.0, 0.5}


def test_years_in_cards_are_not_allowed_temperatures():
    allowed = allowed_numbers(load_cards(), [-1.0])
    assert 2023.0 not in allowed and 18.0 not in allowed and -1.0 in allowed and 11.0 in allowed
