# Café orders in SQL

**Ten questions a café owner would ask, answered in SQL.** The queries run in your browser, so you can change them and see what happens.

**[Try it live](https://restaurant-orders-sql.vercel.app)**

![A SQL query and its results on an order ticket, next to a list of ten questions](preview.png)

## What I found

- Hamburgers sell the most (622). Korean Beef Bowls earn the most ($10,554.60).
- Italian is 24% of dishes sold but 31% of revenue.
- Wednesday is the slowest day: 52.5 orders, against 68.1 on Monday. That's the day to test a deal.
- Chicken Tacos are the first dish to consider cutting: 123 sold in three months.

## How to use it

Press **Show me how** on the page for a guided tour, or:

1. Pick a question.
2. Read its SQL, then the answer below it.
3. Change the SQL and press **Run it** (or Ctrl/Cmd + Enter).
4. Press **Put my query back** to undo your changes.

## How it works

There are two tables. `menu_items` has 32 dishes with prices. `order_details` has 12,234 lines, one for each dish ordered. Most questions join them, then group and rank.

| Question | SQL it uses |
|---|---|
| Which dishes sell and earn the most? | `JOIN`, CTE, `RANK` |
| What do the biggest spenders order? | `NTILE` to split orders into 20 groups |
| Did sales grow month to month? | `LAG` to compare with the month before |
| Which dishes get ordered together? | A self-join, compared with what chance would give |

| File | What it does |
|---|---|
| `queries.sql` | All ten queries, with comments |
| `schema.sql` | The two tables |
| `run.py` | Prints every answer in the terminal |
| `build_page.py` | Copies the queries into the page |
| `index.html` | The page. It runs SQLite in the browser with sql.js |

**Built with:** SQL, SQLite, Python, JavaScript, sql.js, Claude Code

## Run it

```
python run.py            # prints every answer, no installs needed
python -m http.server    # then open http://localhost:8000
```

If you edit `queries.sql`, run `python build_page.py` to update the page.

## Limits

- The café is fictional. The data is Maven Analytics' Restaurant Orders practice set.
- 137 lines (1.1%) have no dish recorded, so sales totals leave them out.
- There are no ingredient costs, so this shows sales, not profit.

## Next

- Add ingredient costs to find the dishes that make the most profit.
- Test whether a Wednesday deal would pay for itself.
