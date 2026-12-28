"""Load the two CSVs into SQLite and print the answer to every question in queries.sql.
Run: python run.py      (standard library only)
"""
import csv
import re
import sqlite3
from pathlib import Path

HERE = Path(__file__).parent


def load():
    db = sqlite3.connect(":memory:")
    db.executescript((HERE / "schema.sql").read_text())
    for table in ("menu_items", "order_details"):
        with open(HERE / "data" / f"{table}.csv", newline="") as f:
            rows = list(csv.reader(f))[1:]
        rows = [[None if v == "" else v for v in r] for r in rows]
        db.executemany(f"INSERT INTO {table} VALUES ({','.join('?' * len(rows[0]))})", rows)
    return db


def questions():
    text = (HERE / "queries.sql").read_text()
    for block in re.split(r"^-- Q: ", text, flags=re.M)[1:]:
        title, sql = block.split("\n", 1)
        yield title.strip(), sql.strip()


if __name__ == "__main__":
    db = load()
    for title, sql in questions():
        cur = db.execute(sql)
        print(f"\n{title}")
        print("  " + " | ".join(c[0] for c in cur.description))
        for row in cur:
            print("  " + " | ".join(str(v) for v in row))
