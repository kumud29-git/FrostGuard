FrostGuard AI starter dataset
================================

Files:
- frostguard_starter_dataset.csv
- frostguard_starter_dataset.json

Important:
This is a source-backed starter dataset, not a complete validated frost-threshold dataset.
Null threshold values are intentional. Do not replace them with guessed values.
The wheat temperature ranges are PAU productivity-associated climatic ranges, NOT frost danger thresholds.
Mustard has crop-calendar information here, but a verified mustard frost threshold/action is still pending.
The potato entries contain PAU advisory observations and recommendations, but no universal numeric frost threshold.

Sources:
1. PAU KVK Kapurthala potato frost advisory (18 Jan 2023):
   https://pau.edu/index.php?DO=viewEventDetail&_act=manageEvent&intID=7281
2. PAU frost occurrence advisory (22 Dec 2023):
   https://pau.edu/index.php?DO=viewEventDetail&_act=manageEvent&intID=8498
3. PAU Package of Practices for Crops of Punjab, Rabi 2025-26:
   https://pau.edu/content/ccil/pf/pp_rabi.pdf
4. IMD KALP operational material:
   https://mausam.imd.gov.in/imd_latest/contents/agromet/kalp/kalp.pdf

Suggested use:
- Use the source-backed action records as retrieval cards.
- Keep all records with pending thresholds out of automated risk-trigger logic.
- Before production use, have an agricultural expert validate thresholds and actions for each crop, variety, stage, and local condition.
