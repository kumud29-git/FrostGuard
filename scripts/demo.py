"""Try the whole brain. Examples (run from the project root):

  python -m scripts.demo --crop potato --simulate-min -1 --demo-thresholds --offline
  python -m scripts.demo --crop wheat --stage vegetative --lat 30.9 --lon 75.85 --demo-thresholds
"""
import argparse
import json

from brain.knowledge import load_cards
from brain.llm import BedrockLLM, OfflineDemoLLM
from brain.risk import DEFAULT_THRESHOLDS, DEMO_THRESHOLDS, load_thresholds
from brain.weather import get_forecast, simulate_to_min
from brain.workflow import run_assessment

p = argparse.ArgumentParser()
p.add_argument("--crop", default="potato")
p.add_argument("--stage", default=None)
p.add_argument("--lat", type=float, default=30.9)   # Ludhiana, Punjab
p.add_argument("--lon", type=float, default=75.85)
p.add_argument("--simulate-min", type=float, default=None, help="SIMULATE the lowest temperature (C)")
p.add_argument("--demo-thresholds", action="store_true", help="use UNVALIDATED demo thresholds")
p.add_argument("--offline", action="store_true", help="fake LLM, no AWS (not a real model)")
a = p.parse_args()

forecast = get_forecast(a.lat, a.lon)
if a.simulate_min is not None:
    forecast = simulate_to_min(forecast, a.simulate_min)
thresholds = load_thresholds(DEMO_THRESHOLDS if a.demo_thresholds else DEFAULT_THRESHOLDS)
llm = OfflineDemoLLM() if a.offline else BedrockLLM()
res = run_assessment({"farm_id": "demo-farm", "crop": a.crop, "growth_stage": a.stage},
                     forecast, thresholds, load_cards(), llm)
print(json.dumps(res.to_dict(), indent=2, ensure_ascii=False))
