CREATE TABLE menu_items (
  menu_item_id INTEGER PRIMARY KEY,
  item_name    TEXT NOT NULL,
  category     TEXT NOT NULL,
  price        REAL NOT NULL
);

CREATE TABLE order_details (
  order_details_id INTEGER PRIMARY KEY,
  order_id         INTEGER NOT NULL,
  order_date       TEXT NOT NULL,
  order_time       TEXT NOT NULL,
  item_id          INTEGER REFERENCES menu_items(menu_item_id)  -- NULL when the till lost the item
);

CREATE INDEX idx_orders_item  ON order_details(item_id);
CREATE INDEX idx_orders_order ON order_details(order_id);
