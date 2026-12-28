# Café orders in SQL

Ten business questions about three months of café orders, answered in SQL. The page runs the queries in your browser, so you can change them.

**Main findings**

- Hamburgers sell the most (622). Korean Beef Bowls earn the most ($10,554.60).
- Italian is 24% of dishes sold but 31% of revenue.
- Wednesday is the slowest day: 52.5 orders, against 68.1 on Monday.
- Chicken Tacos are the first dish to consider cutting: 123 sold in three months.

## How to use it

Press **Show me how** on the page for a guided tour, or:

1. Pick a question.
2. Read its SQL, then the answer below it.
3. Change the SQL and press **Run it** (or Ctrl/Cmd + Enter).
4. Press **Put my query back** to undo your changes.

## Run it

```
python run.py            # prints every answer, no installs needed
python -m http.server    # then open http://localhost:8000
```

If you edit `queries.sql`, run `python build_page.py` to update the page.

## SQL used

Joins, CTEs, window functions (`RANK`, `NTILE`, `LAG`, share of total), a self-join for dishes ordered together, and null handling.

Data: Maven Analytics' Restaurant Orders practice set. The café is fictional. 137 of 12,234 lines have no dish recorded.

Built with Claude Code.
