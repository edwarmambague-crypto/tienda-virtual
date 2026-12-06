# Mi Tienda · Tienda virtual de catálogo y pedidos

Proyecto final de **Desarrollo de Aplicaciones Web**.
Autores: José David Miranda, Jhonatan Steven Garzon y Edwar Andrés Mambagüe

## Descripción

Tienda web para explorar productos, administrar un carrito y registrar pedidos.
No incluye pasarela de pagos. Tiene dos perfiles: **cliente** (compra y consulta sus
pedidos) y **administrador** (gestiona productos, categorías y el estado de los pedidos).

**Estado:** Entrega 1 (Frontend) y Entrega 2 (solución Full Stack) completas.

## Tecnologías

| Capa | Tecnología | Justificación |
|---|---|---|
| Frontend | React + Vite + TypeScript | Componentes reutilizables y tipado estático |
| Enrutamiento | React Router | Navegación y rutas protegidas por sesión y rol |
| Estado | React Context | Carrito y sesión compartidos sin librerías extra |
| Backend | NestJS | Validación, guards y Swagger integrados |
| Acceso a datos | TypeORM | Mapeo de entidades; el esquema lo define `schema.sql` (`synchronize: false`) |
| Base de datos | PostgreSQL | Modelo relacional con restricciones e índices |
| Autenticación | JWT + bcrypt | Sesión sin estado; contraseñas con hash |
| Documentación | Swagger / OpenAPI | Documentación interactiva de la API |

## Estructura

```
tienda-virtual/
├── frontend/   Aplicación React
├── backend/    API REST NestJS
├── database/   schema.sql (tablas) y seed.sql (datos iniciales)
└── docs/       Modelo de datos (diagrama ER), endpoints y OpenAPI
```

## Requisitos

- Node.js LTS y npm (desarrollado con Node 26 y NestJS 12)
- PostgreSQL (desarrollado con la versión 19) y, opcionalmente, pgAdmin 4
- Git

## Puesta en marcha

### 1. Base de datos

1. Crea una base de datos llamada `tienda_db` (en pgAdmin: clic derecho en *Databases* →
   *Create* → *Database*).
2. Abre el Query Tool sobre `tienda_db` y ejecuta **`database/schema.sql`**.
3. Ejecuta **`database/seed.sql`**, **una sola vez** después del esquema.

> `schema.sql` borra y recrea las tablas. Para reiniciar los datos, ejecuta de nuevo
> `schema.sql` y luego `seed.sql`.

### 2. Backend

```bash
cd backend
cp .env.example .env     # en PowerShell: Copy-Item .env.example .env
npm install
npm run start:dev
```

Edita `backend/.env` y completa `DB_PASSWORD` y `JWT_SECRET`. Para generar un secreto:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

La API queda en http://localhost:3000 y la documentación Swagger en
http://localhost:3000/api

### 3. Frontend

```bash
cd frontend
cp .env.example .env     # en PowerShell: Copy-Item .env.example .env
npm install
npm run dev
```

Abre http://localhost:5173

## Variables de entorno

| Archivo | Variable | Descripción |
|---|---|---|
| `backend/.env` | `PORT` | Puerto de la API (3000) |
| | `DB_HOST`, `DB_PORT` | Servidor PostgreSQL (localhost, 5432) |
| | `DB_USER`, `DB_PASSWORD` | Credenciales de PostgreSQL |
| | `DB_NAME` | Nombre de la base (`tienda_db`) |
| | `JWT_SECRET` | Secreto para firmar los tokens (no compartir) |
| `frontend/.env` | `VITE_API_URL` | URL del backend (`http://localhost:3000`) |

Los archivos `.env` no se suben al repositorio; cada uno tiene su `.env.example`.

## Cuentas de prueba

| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | admin@tienda.com | admin123 |
| Cliente | laura@correo.com | cliente123 |
| Cliente | carlos@correo.com | cliente123 |

Son datos ficticios de demostración. En la base se guardan con hash bcrypt.

## Vistas del Frontend

| Ruta | Vista | Acceso |
|---|---|---|
| `/` | Catálogo con búsqueda y filtros (nombre, categoría, rango de precio) | Público |
| `/producto/:id` | Detalle de producto | Público |
| `/carrito` | Carrito con cantidades | Público |
| `/login` | Inicio de sesión | Público |
| `/checkout` | Datos de entrega y confirmación del pedido | Con sesión |
| `/mis-pedidos` | Historial del cliente | Con sesión |
| `/admin/pedidos` | Todos los pedidos, filtro y cambio de estado | Administrador |
| `/admin/productos` | CRUD de productos | Administrador |
| `/admin/categorias` | CRUD de categorías | Administrador |

## API REST

Documentación interactiva en `/api` y especificación en `docs/openapi.json`.

| Método y ruta | Acceso | Descripción |
|---|---|---|
| `POST /auth/login` | Público | Devuelve token y usuario |
| `GET /auth/me` | Sesión | Usuario autenticado |
| `GET /categories`, `GET /categories/:id` | Público | Consulta de categorías |
| `POST`, `PATCH /:id`, `DELETE /:id` en `/categories` | Admin | CRUD de categorías |
| `GET /products?search=&categoryId=&minPrice=&maxPrice=` | Público | Catálogo con filtros |
| `GET /products/:id` | Público | Detalle de producto |
| `POST`, `PATCH /:id`, `DELETE /:id` en `/products` | Admin | CRUD de productos |
| `POST /orders` | Cliente | Crear pedido (solo ids y cantidades) |
| `GET /orders/mine` | Cliente | Mis pedidos |
| `GET /orders?status=` | Admin | Todos los pedidos |
| `GET /orders/:id` | Dueño o admin | Detalle de un pedido |
| `PATCH /orders/:id/status` | Admin | Cambiar estado |

Códigos usados: 200, 201, 204, 400 (datos inválidos), 401 (sin sesión), 403 (sin permiso),
404 (no existe), 409 (conflicto de negocio) y 500 (error del servidor, sin detalles internos).
Todos los errores comparten el formato `{ statusCode, message, details?, path, timestamp }`.

## Reglas de negocio (aplicadas en el servidor)

- El **total** del pedido se calcula con los precios de la base de datos; el cliente solo
  envía ids y cantidades, y cualquier otro campo se rechaza.
- El **stock** se valida y se descuenta dentro de una **transacción** con bloqueo de filas
  (`FOR UPDATE`), así dos compras simultáneas no venden la misma unidad. Si algo falla, no
  queda nada a medias.
- Cada ítem guarda el **precio unitario vigente** y el nombre del producto al comprar.
- Estados válidos: pendiente → enviado → entregado, y pendiente → cancelado. Al cancelar,
  el stock se devuelve.
- Un cliente solo ve **sus** pedidos; solo los clientes compran y solo el admin gestiona
  catálogo y estados.
- No se puede eliminar una categoría con productos ni un producto con pedidos
  (`ON DELETE RESTRICT` en la base, traducido a 409).

## Casos límite para la demostración

| Caso | Resultado |
|---|---|
| Login con clave incorrecta o correo inexistente | 401, mismo mensaje en ambos |
| Formulario de checkout vacío o celular inválido | 400 con mensajes por campo |
| Producto o pedido inexistente | 404 |
| Cliente entra a una pantalla o endpoint de admin | 403 / «Acceso denegado» |
| Sin token o con token alterado | 401 y cierre automático de sesión |
| Comprar más unidades que el stock | 409 «Stock insuficiente» |
| Pedido con un producto válido y otro sin stock | 409 y el stock del válido no cambia |
| Cambiar de «pendiente» a «entregado» | 409 transición no permitida |
| Eliminar categoría con productos o producto con pedidos | 409 |
| Backend apagado | Mensaje de conexión en la interfaz |

## Decisiones de diseño

- **Capa `services` en el Frontend:** aísla el origen de los datos; en la Entrega 2 solo
  cambió su interior (de datos simulados a `fetch`) y las pantallas casi no se tocaron.
- **Esquema escrito a mano en SQL:** el modelo relacional es explícito y TypeORM no
  modifica la base.
- **Validación en dos capas:** en el cliente para respuesta inmediata y en el servidor
  (DTOs con `class-validator`) para seguridad.
- **Precios como enteros:** los pesos colombianos no usan decimales.
- **Filtro global de excepciones:** respuestas de error uniformes; los errores inesperados
  se registran en el servidor y no se muestran al cliente.
- **Imágenes de productos:** se guardan en `frontend/public/images/products/` y la base solo
  almacena la ruta; si falta o falla una imagen se muestra una de reemplazo. Fuentes: Unsplash, Pexels (licencia libre).

## Limitaciones conocidas

- El carrito se guarda en el navegador (`localStorage`), no en el servidor, y no se separa
  por usuario.
- El rol viaja dentro del JWT: un cambio de rol en la base se refleja cuando el token
  expira (8 horas).
- No hay paginación en el catálogo ni pruebas automáticas.