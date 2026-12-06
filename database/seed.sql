-- Tienda virtual · Datos iniciales (ejecutar DESPUÉS de schema.sql)
-- Las contraseñas son solo de demostración: admin123 y cliente123.

INSERT INTO users (id, name, email, password_hash, role) VALUES
  (1, 'Admin Tienda', 'admin@tienda.com',  crypt('admin123',   gen_salt('bf', 10)), 'admin'),
  (2, 'Laura Gómez',  'laura@correo.com',  crypt('cliente123', gen_salt('bf', 10)), 'cliente'),
  (3, 'Carlos Ruiz',  'carlos@correo.com', crypt('cliente123', gen_salt('bf', 10)), 'cliente');

INSERT INTO categories (id, name) VALUES
  (1, 'Tecnología'),
  (2, 'Ropa'),
  (3, 'Hogar'),
  (4, 'Deportes');

INSERT INTO products (id, name, description, price, stock, image_url, category_id) VALUES
  (1,  'Auriculares Bluetooth Pro', 'Cancelación de ruido y 30 horas de batería.', 189900, 15, '/images/products/auriculares.jpg', 1),
  (2,  'Teclado mecánico',          'Switches rojos, retroiluminado RGB.',          249900,  8, '/images/products/teclado.jpg',     1),
  (3,  'Mouse inalámbrico',         'Ergonómico, sensor de 1600 DPI.',               79900, 25, '/images/products/mouse.jpg',       1),
  (4,  'Cargador USB-C 65W',        'Carga rápida para portátil y celular.',         59900,  0, '/images/products/cargador.jpg',    1),
  (5,  'Camiseta de algodón',       'Corte clásico, 100% algodón.',                  39900, 40, '/images/products/camiseta.jpg',    2),
  (6,  'Chaqueta impermeable',      'Ligera, con capucha y bolsillos térmicos.',    219900,  6, '/images/products/chaqueta.jpg',    2),
  (7,  'Jeans clásicos',            'Denim resistente, corte recto.',               129900, 18, '/images/products/jeans.jpg',       2),
  (8,  'Lámpara de escritorio LED', 'Tres niveles de brillo y puerto USB.',          89900, 12, '/images/products/lampara.jpg',     3),
  (9,  'Set de ollas 3 piezas',     'Acero inoxidable con tapa de vidrio.',         159900,  5, '/images/products/ollas.jpg',       3),
  (10, 'Cojín decorativo',          'Funda removible y lavable.',                    29900, 22, '/images/products/cojin.jpg',       3),
  (11, 'Termo de acero 750 ml',     'Mantiene el frío 24 horas.',                    49900,  3, '/images/products/termo.jpg',       4),
  (12, 'Balón de fútbol',           'Tamaño 5, costura reforzada.',                  79900, 14, '/images/products/balon.jpg',       4);

INSERT INTO orders (id, user_id, status, shipping_name, shipping_address, shipping_city, shipping_phone, total, created_at) VALUES
  (1, 2, 'entregado', 'Laura Gómez', 'Calle 5 # 10-20',  'Popayán', '3001234567', 349700, '2026-11-02 10:30:00-05'),
  (2, 2, 'enviado',   'Laura Gómez', 'Calle 5 # 10-20',  'Popayán', '3001234567', 119700, '2026-11-15 16:45:00-05'),
  (3, 3, 'pendiente', 'Carlos Ruiz', 'Carrera 9 # 4-50', 'Cali',    '3109876543', 279700, '2026-11-18 09:15:00-05');

INSERT INTO order_items (id, order_id, product_id, product_name, quantity, unit_price) VALUES
  (1, 1, 1,  'Auriculares Bluetooth Pro', 1, 189900),
  (2, 1, 3,  'Mouse inalámbrico',         2,  79900),
  (3, 2, 5,  'Camiseta de algodón',       3,  39900),
  (4, 3, 6,  'Chaqueta impermeable',      1, 219900),
  (5, 3, 10, 'Cojín decorativo',          2,  29900);

-- Como insertamos ids a mano, hay que avanzar los contadores de cada tabla
SELECT setval(pg_get_serial_sequence('users', 'id'),       (SELECT MAX(id) FROM users));
SELECT setval(pg_get_serial_sequence('categories', 'id'),  (SELECT MAX(id) FROM categories));
SELECT setval(pg_get_serial_sequence('products', 'id'),    (SELECT MAX(id) FROM products));
SELECT setval(pg_get_serial_sequence('orders', 'id'),      (SELECT MAX(id) FROM orders));
SELECT setval(pg_get_serial_sequence('order_items', 'id'), (SELECT MAX(id) FROM order_items));