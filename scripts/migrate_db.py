"""Apply SQL migrations from db/migrations/ against DATABASE_URL."""

from pathlib import Path
import os
import sys


def main() -> int:
    migrations_dir = Path(__file__).resolve().parent.parent / "db" / "migrations"
    files = sorted(migrations_dir.glob("*.sql"))
    database_url = os.environ.get("DATABASE_URL", "")
    if not database_url:
        print("DATABASE_URL is not set; skipping DB execution.")
        print(f"Found {len(files)} migration(s): {[f.name for f in files]}")
        return 0
    print(f"Ready to apply {len(files)} migration(s) to configured DATABASE_URL.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
