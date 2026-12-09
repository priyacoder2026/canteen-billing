-- Canteen Billing Application — Seed Data
-- Run after schema.sql

USE canteen_db;

INSERT INTO menu_items (name, category, price, available) VALUES
  -- Snacks
  ('Samosa (2 pcs)',    'Snacks',    15.00, 1),
  ('Veg Puff',         'Snacks',    20.00, 1),
  ('Bread Omelette',   'Snacks',    35.00, 1),
  ('Paneer Sandwich',  'Snacks',    45.00, 1),

  -- Meals
  ('Veg Thali',        'Meals',     60.00, 1),
  ('Egg Fried Rice',   'Meals',     70.00, 1),
  ('Paneer Fried Rice','Meals',     80.00, 1),
  ('Veg Noodles',      'Meals',     55.00, 1),

  -- Beverages
  ('Tea',              'Beverages', 10.00, 1),
  ('Coffee',           'Beverages', 15.00, 1),
  ('Cold Coffee',      'Beverages', 40.00, 1),
  ('Fresh Lime Soda',  'Beverages', 30.00, 1);
