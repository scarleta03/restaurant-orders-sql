# Ten questions about a café's orders

Three months of orders from a café, and ten things the owner might ask about them. The SQL for each answer is on the page and you can edit it and run it.

https://restaurant-orders-sql.vercel.app

![A green diner guest check with a SQL query and its results](preview.png)

If it were my café I'd do three things: stop making Chicken Tacos (123 sold in three months, when the next lowest dish sold 205), try a deal on Wednesdays because that's the slowest day, and sell Steak Torta with Chips & Salsa as a combo.

The café isn't real. The orders are a practice set from Maven Analytics. 137 of the 12,234 lines don't say which dish was ordered, so I left those out of the sales totals. There's nothing about what the ingredients cost, so none of this tells you the profit.

## The files

- `queries.sql` has all ten queries. The ones I'd look at are number 3 (`RANK`), number 8 (`NTILE`, to find the top 5% of orders) and number 9 (joining the orders to themselves to see what gets bought together).
- `schema.sql` has the two tables.
- `run.py` prints every answer in the terminal. It doesn't need anything installed.
- `app.js` loads the data into SQLite inside the browser, using [sql.js](https://sql.js.org).

To see the page on your computer, run `python -m http.server` and open http://localhost:8000. If you change `queries.sql`, run `python build_page.py` after so the page picks it up.

Built with Claude Code.
