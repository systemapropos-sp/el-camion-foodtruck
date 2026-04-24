-- Seed data for El Camion Food Truck

INSERT INTO categories (name, slug, sort_order) VALUES
  ('Hamburguesas', 'hamburguesas', 1),
  ('Perros & Salchipapas', 'perros', 2),
  ('Arepas & Empanadas', 'arepas', 3)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO menu_items (name, description, price, image_url, category_id, is_vegetarian, spice_level, is_popular) VALUES
  ('Burger Clasica', 'Carne 150g, queso cheddar, lechuga, tomate, cebolla caramelizada, salsa especial.', 6.50, '/burger.jpg', 1, false, 0, true),
  ('Burger Bacon BBQ', 'Doble carne, bacon crispy, cebolla crispy, queso americano, salsa BBQ ahumada.', 8.00, '/burger.jpg', 1, false, 0, true),
  ('Burger Picante', 'Carne 180g, jalapeños, queso pepper jack, salsa chipotle, cebolla morada.', 7.50, '/burger.jpg', 1, false, 2, false),
  ('Perro Full', 'Salchicha premium, tocineta, cebolla caramelizada, queso derretido, papas cabello.', 5.00, '/hotdog.jpg', 2, false, 0, true),
  ('Salchipapas Supreme', 'Papas fritas crujientes, salchicha, queso cheddar, salsa de ajo, cilantro.', 5.50, '/fries.jpg', 2, false, 1, true),
  ('Arepa Reina Pepiada', 'Arepa venezolana con pollo desmechado, aguacate, mayonesa y cilantro.', 4.50, '/arepa.jpg', 3, false, 0, true),
  ('Empanada de Carne', 'Masa dorada rellena de carne molida con aceitunas, huevo y pasas.', 3.50, '/empanada.jpg', 3, false, 0, false),
  ('Empanada de Queso', 'Masa crujiente rellena de queso mozzarella derretido.', 3.00, '/empanada.jpg', 3, true, 0, false)
ON CONFLICT DO NOTHING;

INSERT INTO drinks (name, description, price, image_url, is_alcoholic) VALUES
  ('Limonada de Mango Biche', 'Limonada con mango verde, hierbabuena y panela.', 2.50, '/drinks-truck.jpg', false),
  ('Jugo de Maracuya', 'Maracuya fresca, pulpa natural, hielo.', 2.50, '/drinks-truck.jpg', false),
  ('Coca-Cola Personal', '350ml bien fria.', 1.50, '/drinks-truck.jpg', false),
  ('Cerveza Nacional', '355ml, bien fria.', 2.50, '/drinks-truck.jpg', true)
ON CONFLICT DO NOTHING;
