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
  (1,  'Auriculares Bluetooth Pro', 'Cancelación de ruido y 30 horas de batería.', 189900, 15, 'https://picsum.photos/seed/auriculares/400/300', 1),
  (2,  'Teclado mecánico',          'Switches rojos, retroiluminado RGB.',          249900,  8, 'https://picsum.photos/seed/teclado/400/300',     1),
  (3,  'Mouse inalámbrico',         'Ergonómico, sensor de 1600 DPI.',               79900, 25, 'https://picsum.photos/seed/mouse/400/300',       1),
  (4,  'Cargador USB-C 65W',        'Carga rápida para portátil y celular.',         59900,  0, 'https://picsum.photos/seed/cargador/400/300',    1),
  (5,  'Camiseta de algodón',       'Corte clásico, 100% algodón.',                  39900, 40, 'https://picsum.photos/seed/camiseta/400/300',    2),
  (6,  'Chaqueta impermeable',      'Ligera, con capucha y bolsillos térmicos.',    219900,  6, 'https://picsum.photos/seed/chaqueta/400/300',    2),
  (7,  'Jeans clásicos',            'Denim resistente, corte recto.',               129900, 18, 'https://picsum.photos/seed/jeans/400/300',       2),
  (8,  'Lámpara de escritorio LED', 'Tres niveles de brillo y puerto USB.',          89900, 12, 'https://picsum.photos/seed/lampara/400/300',     3),
  (9,  'Set de ollas 3 piezas',     'Acero inoxidable con tapa de vidrio.',         159900,  5, 'https://picsum.photos/seed/ollas/400/300',       3),
  (10, 'Cojín decorativo',          'Funda removible y lavable.',                    29900, 22, 'https://picsum.photos/seed/cojin/400/300',       3),
  (11, 'Termo de acero 750 ml',     'Mantiene el frío 24 horas.',                    49900,  3, 'https://picsum.photos/seed/termo/400/300',       4),
  (12, 'Balón de fútbol',           'Tamaño 5, costura reforzada.',                  79900, 14, 'https://picsum.photos/seed/balon/400/300',       4);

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