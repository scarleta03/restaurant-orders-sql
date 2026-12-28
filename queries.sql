-- Taste of the World Cafe: one quarter of orders, Jan to Mar 2023
-- Written for SQLite. Each block starts with "-- Q:" so run.py and the page can split them.

-- Q: How much did the cafe sell?
SELECT COUNT(DISTINCT o.order_id)                               AS orders,
       COUNT(m.menu_item_id)                                    AS items_sold,
       ROUND(SUM(m.price), 2)                                   AS revenue,
       ROUND(SUM(m.price) / COUNT(DISTINCT CASE WHEN m.menu_item_id IS NOT NULL THEN o.order_id END), 2) AS avg_order
FROM order_details o
LEFT JOIN menu_items m ON m.menu_item_id = o.item_id;

-- Q: Is any data missing?
SELECT COUNT(*)                                                 AS rows_total,
       SUM(item_id IS NULL)                                     AS rows_without_item,
       ROUND(100.0 * SUM(item_id IS NULL) / COUNT(*), 1)        AS pct_missing
FROM order_details;

-- Q: Which dishes sell the most, and which earn the most?
WITH sales AS (
  SELECT m.item_name, m.category, COUNT(*) AS sold, SUM(m.price) AS revenue
  FROM order_details o
  JOIN menu_items m ON m.menu_item_id = o.item_id
  GROUP BY m.menu_item_id
)
SELECT item_name, category, sold,
       ROUND(revenue, 2)                                        AS revenue,
       RANK() OVER (ORDER BY sold DESC)                         AS sold_rank,
       RANK() OVER (ORDER BY revenue DESC)                      AS revenue_rank
FROM sales
ORDER BY revenue_rank
LIMIT 10;

-- Q: Which dishes could come off the menu?
WITH sales AS (
  SELECT m.item_name, m.category, m.price, COUNT(o.order_details_id) AS sold
  FROM menu_items m
  LEFT JOIN order_details o ON o.item_id = m.menu_item_id
  GROUP BY m.menu_item_id
)
SELECT item_name, category, price, sold,
       ROUND(price * sold, 2)                                   AS revenue
FROM sales
ORDER BY revenue
LIMIT 6;

-- Q: Which cuisine brings in the most money?
SELECT m.category,
       COUNT(*)                                                 AS items_sold,
       ROUND(SUM(m.price), 2)                                   AS revenue,
       ROUND(100.0 * SUM(m.price) / SUM(SUM(m.price)) OVER (), 1) AS pct_of_revenue
FROM order_details o
JOIN menu_items m ON m.menu_item_id = o.item_id
GROUP BY m.category
ORDER BY revenue DESC;

-- Q: When is the kitchen busiest?
SELECT CAST(strftime('%H', order_time) AS INTEGER)              AS hour,
       COUNT(DISTINCT order_id)                                 AS orders
FROM order_details
GROUP BY hour
ORDER BY hour;

-- Q: Which weekday is busiest, per day open?
WITH days AS (
  SELECT order_date, COUNT(DISTINCT order_id) AS orders
  FROM order_details
  GROUP BY order_date
)
SELECT CASE strftime('%w', order_date)
         WHEN '0' THEN 'Sunday'   WHEN '1' THEN 'Monday' WHEN '2' THEN 'Tuesday'
         WHEN '3' THEN 'Wednesday' WHEN '4' THEN 'Thursday' WHEN '5' THEN 'Friday'
         ELSE 'Saturday' END                                    AS weekday,
       COUNT(*)                                                 AS days_open,
       ROUND(AVG(orders), 1)                                    AS avg_orders_per_day
FROM days
GROUP BY strftime('%w', order_date)
ORDER BY avg_orders_per_day DESC;

-- Q: What do the biggest spenders order?
WITH totals AS (
  SELECT o.order_id, SUM(m.price) AS total
  FROM order_details o JOIN menu_items m ON m.menu_item_id = o.item_id
  GROUP BY o.order_id
), ranked AS (
  SELECT order_id, NTILE(20) OVER (ORDER BY total DESC, order_id) AS bucket FROM totals
)
SELECT m.category,
       ROUND(100.0 * SUM(r.bucket = 1) / SUM(SUM(r.bucket = 1)) OVER (), 1) AS pct_in_top_5pct_orders,
       ROUND(100.0 * SUM(r.bucket > 1) / SUM(SUM(r.bucket > 1)) OVER (), 1) AS pct_in_other_orders
FROM ranked r
JOIN order_details o ON o.order_id = r.order_id
JOIN menu_items m ON m.menu_item_id = o.item_id
GROUP BY m.category
ORDER BY pct_in_top_5pct_orders DESC;

-- Q: Which dishes get ordered together more than chance?
WITH baskets AS (
  SELECT DISTINCT order_id, item_id FROM order_details WHERE item_id IS NOT NULL
), n AS (
  SELECT COUNT(DISTINCT order_id) * 1.0 AS orders FROM baskets
), item AS (
  SELECT item_id, COUNT(*) AS c FROM baskets GROUP BY item_id
), pairs AS (
  SELECT a.item_id AS a, b.item_id AS b, COUNT(*) AS together
  FROM baskets a JOIN baskets b ON b.order_id = a.order_id AND b.item_id > a.item_id
  GROUP BY a.item_id, b.item_id
)
SELECT ma.item_name AS dish_1, mb.item_name AS dish_2, p.together,
       ROUND(p.together * n.orders / (ia.c * ib.c), 2)          AS lift
FROM pairs p
JOIN n
JOIN item ia ON ia.item_id = p.a
JOIN item ib ON ib.item_id = p.b
JOIN menu_items ma ON ma.menu_item_id = p.a
JOIN menu_items mb ON mb.menu_item_id = p.b
WHERE p.together >= 50                -- skip rare pairs, their lift is mostly noise
ORDER BY lift DESC
LIMIT 8;

-- Q: Did sales grow month to month?
WITH months AS (
  SELECT strftime('%Y-%m', o.order_date) AS month,
         SUM(m.price) AS revenue, COUNT(DISTINCT o.order_date) AS days
  FROM order_details o JOIN menu_items m ON m.menu_item_id = o.item_id
  GROUP BY month
)
SELECT month, ROUND(revenue, 2)                                 AS revenue,
       ROUND(revenue / days, 2)                                 AS revenue_per_day,
       ROUND(100.0 * (revenue / days / LAG(revenue / days) OVER (ORDER BY month) - 1), 1) AS pct_change_per_day
FROM months
ORDER BY month;
