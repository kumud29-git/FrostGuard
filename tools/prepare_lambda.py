from pathlib import Path
import shutil

ROOT = Path(__file__).resolve().parent.parent
DEST = ROOT / "lambda_src"

if DEST.exists():
    shutil.rmtree(DEST)

DEST.mkdir()

ignore = shutil.ignore_patterns(
    "__pycache__",
    "*.pyc",
    "*.pyo",
    ".env",
    ".env.*"
)

# Include backend and AI pipeline
for folder in ["backend", "brain"]:
    shutil.copytree(
        ROOT / folder,
        DEST / folder,
        ignore=ignore
    )

# Include agricultural knowledge and thresholds
(DEST / "data").mkdir()

for filename in [
    "knowledge_cards.json",
    "thresholds.json",
    "demo_thresholds.json"
]:
    shutil.copy2(
        ROOT / "data" / filename,
        DEST / "data" / filename
    )

# Include runtime dependencies only
runtime_dependencies = [
    "boto3>=1.34,<2",
    "pydantic>=2.5,<3",
    "requests>=2.31,<3",
    "python-dotenv>=1.0,<2"
]

(DEST / "requirements.txt").write_text(
    "\n".join(runtime_dependencies) + "\n",
    encoding="utf-8"
)

print("Lambda source prepared successfully.")
print(f"Source directory: {DEST}")

for item in DEST.iterdir():
    print(f" - {item.name}")