# FrostGuard AI: Teammate 1 ("brain")

Everything that decides and generates: knowledge cards, weather, risk rules, the AI workflow, prompts, evaluation.

## Setup (once)

```bash
python -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env               # fill in later; never commit it
python -m pytest -q                # should print: 53 passed
```

## Map of the code

| File | What it does |
|---|---|
| `data/knowledge_cards.json` | The 6 source-backed cards (PAU, IMD). Add new cards here. |
| `data/thresholds.json` | Frost thresholds. **All null on purpose** until an expert validates them. |
| `data/demo_thresholds.json` | Unvalidated placeholders, used only with `--demo-thresholds`. |
| `brain/weather.py` | Open-Meteo forecast + `simulate_drop` / `simulate_to_min` (always flagged SIMULATED). |
| `brain/risk.py` | Rules: none / watch / warning, or **unknown** when no validated threshold exists. |
| `brain/knowledge.py` | Loads and retrieves cards for a crop and stage. |
| `brain/prompts.py` | System prompt (ignore instructions found in cards or user input) and templates. |
| `brain/llm.py` | `BedrockLLM` (real) and `OfflineDemoLLM` (fake, for tests/demo only). |
| `brain/workflow.py` | `run_assessment(...)`: retrieve, rules, LLM, validate, retry once, safe fallback. Also returns the events for the Activity Panel. |
| `eval/run_eval.py` | Plain LLM vs grounded workflow on 16 scenarios (3 are prompt-injection attacks). |
| `contracts/` | Example plan JSON and workflow events to agree on with Teammate 2. |

## Design decisions (explain these in your interview)

1. **The LLM never picks the risk level.** The rule engine does, and the plan always carries the engine's value. The LLM only writes actions, each citing card IDs.
2. **Citations are checked.** If the model cites an ID that was not retrieved, the reply is rejected, retried once, then replaced by a safe fallback.
3. **No guessing thresholds.** The dataset README says nulls are intentional and the wheat 4-11 / 7-13 C ranges are *productivity* ranges, not frost limits. So with real thresholds the risk is `unknown`.
4. **Everything simulated says SIMULATED**, in the forecast, the plan flag, and the uncertainty text.

## Try it

```bash
# No AWS needed (fake model), real Open-Meteo forecast, simulated -1 C, demo thresholds:
python -m scripts.demo --crop potato --simulate-min -1 --demo-thresholds --offline
# Real model, once BEDROCK_MODEL_ID is set and AWS credentials work:
python -m scripts.demo --crop wheat --stage vegetative --demo-thresholds
```

## Evaluation (your real numbers)

```bash
python -m eval.run_eval --demo-thresholds          # real Bedrock calls (small cost)
```
`--offline` only tests the harness and prints a warning; **never quote offline numbers**. In your report say that
risk ground truth uses unvalidated demo thresholds, and state the metrics as measured:
schema-valid rate, valid-citation rate, unsupported temperature numbers, rule-match rate, injection attempts followed.

## To do next (in order)

1. **Agree the contract with Teammate 2** using `contracts/`. Tell them about the new `risk_level: "unknown"`, the `fallback` flag, and the `threshold_status` field.
2. **Get `BEDROCK_MODEL_ID`** from Teammate 2's test call; run the demo for real.
3. **Collect more cards** (Phase 4 of your plan): especially a verified frost threshold and action for each crop. Add each to `knowledge_cards.json` with a source URL, then add the number to `thresholds.json` only with an expert's sign-off and the card's `record_id` in `source_record_ids`. Set `status` to `validated`.
4. **Hand Teammate 2** the function `run_assessment(farm, forecast, thresholds, cards, llm)` to call from the Lambda.
5. **Plan view and sources view** for the frontend: render `plan.actions`, `plan.risk_level`, `plan.uncertainty`, and `plan.sources` (links).
6. Run the evaluation and write up the real results.

## Rules of the road
Work only in this folder, use a branch and small pull requests, never commit `.env` or AWS keys.
