from pathlib import Path
import shutil

ROOT = Path(__file__).resolve().parent.parent
DEST = ROOT / "lambda_src"

if DEST.exists():
    shutil.rmtree(DEST)

DEST.mkdir()

# Copy backend application code
shutil.copytree(
    ROOT / "backend",
    DEST / "backend",
    ignore=shutil.ignore_patterns(
        "__pycache__",
        "*.pyc",
        "*.pyo",
        ".env",
        ".env.*"
    )
)

# Copy Lambda dependencies
shutil.copy2(
    ROOT / "requirements.txt",
    DEST / "requirements.txt"
)

print("Lambda source prepared successfully.")
print(f"Source directory: {DEST}")

for item in DEST.iterdir():
    print(f" - {item.name}")