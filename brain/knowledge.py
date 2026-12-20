"""Knowledge cards: load and retrieve."""
from __future__ import annotations

import json
import re
from pathlib import Path

DATA_DIR = Path(__file__).resolve().parent.parent / "data"
DEFAULT_CARDS = DATA_DIR / "knowledge_cards.json"

REQUIRED_FIELDS = {"record_id", "crop", "recommended_action", "source_name", "source_url"}


def load_cards(path: Path | str = DEFAULT_CARDS) -> list[dict]:
    with open(path, encoding="utf-8") as f:
        cards = json.load(f)
    validate_cards(cards)
    return cards


def validate_cards(cards: list[dict]) -> None:
    ids = set()
    for c in cards:
        missing = REQUIRED_FIELDS - c.keys()
        if missing:
            raise ValueError(f"card {c.get('record_id')} missing {sorted(missing)}")
        if c["record_id"] in ids:
            raise ValueError(f"duplicate record_id {c['record_id']}")
        ids.add(c["record_id"])
        if not str(c["source_url"]).startswith("https://"):
            raise ValueError(f"card {c['record_id']} has a non-https source_url")


def _tokens(text: str | None) -> set[str]:
    return set(re.findall(r"[a-z]{3,}", (text or "").lower()))


def retrieve_cards(
    cards: list[dict],
    crop: str,
    stage: str | None = None,
    max_cards: int = 10,
    context_text: str | None = None,
) -> list[dict]:
    """Crop-specific cards first, then cards that apply to all crops. Stage and context words boost matches."""
    crop = crop.strip().lower()
    stage_tokens = _tokens(stage)
    context_tokens = _tokens(context_text)
    scored = []
    for i, c in enumerate(cards):
        card_crop = str(c["crop"]).lower()
        if card_crop == crop:
            score = 10
        elif card_crop == "all":
            score = 1
        else:
            continue
        score += 2 * len(stage_tokens & _tokens(c.get("growth_stage")))
        if context_tokens:
            card_blob = " ".join(
                str(c.get(k) or "") for k in ("growth_stage", "recommended_action", "action_conditions", "risk_type")
            )
            score += min(3, len(context_tokens & _tokens(card_blob)))
        scored.append((-score, i, c))
    scored.sort(key=lambda t: (t[0], t[1]))
    return [c for _, _, c in scored[:max_cards]]
