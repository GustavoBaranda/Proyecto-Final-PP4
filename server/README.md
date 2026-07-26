# ⚙️ Backend — Restaurant Order System API

API REST construida con **Express 5 + Prisma + PostgreSQL** que gestiona el sistema de pedidos del restaurante, autenticación JWT, integración con MercadoPago y exposición de métricas para Prometheus.

---

## 📋 Tabla de Contenidos

- [Características](#características)
- [Tecnologías](#tecnologías)
- [Estructura del Proyecto](#estructura-del-proyecto)
- [Instalación y Desarrollo](#instalación-y-desarrollo)
- [Variables de Entorno](#variables-de-entorno)
- [Modelos de Base de Datos](#modelos-de-base-de-datos)
- [Endpoints de la API](#endpoints-de-la-api)
- [Autenticación y Roles](#autenticación-y-roles)
- [Middlewares](#middlewares)
- [Validaciones](#validaciones)
- [Seed de Base de Datos](#seed-de-base-de-datos)
- [Métricas Prometheus](#métricas-prometheus)
- [Docker y Deploy](#docker-y-deploy)

---

## ✨ Características

- 🔐 **Autenticación JWT** con cookies y headers (`Authorization` / `x-access-token`)
- 🛡️ **Autorización por roles** — `USER` y `ADMIN`
- 📦 **ORM con Prisma 6** sobre PostgreSQL
- 💳 **Integración MercadoPago** — Creación de preferencias, webhooks y redirecciones
- 📊 **Métricas Prometheus** con `prom-client` (latencia, errores, requests activas)
- 🚦 **Rate limiting** para proteger endpoints públicos
- ✅ **Validación de requests** con Zod
- 🌐 **CORS** configurable por ambiente

---

## 🛠️ Tecnologías

| Paquete | Versión | Uso |
|---------|---------|-----|
| `express` | 5.1.0 | Framework HTTP |
| `@prisma/client` | 6.16.1 | ORM / acceso a base de datos |
| `prisma` | 6.16.1 | CLI de migraciones |
| `jsonwebtoken` | 9.0.2 | Generación y verificación de JWT |
| `bcryptjs` | 3.0.2 | Hash de contraseñas |
| `zod` | 3.25.28 | Validación de schemas |
| `mercadopago` | ^2.9.0 | SDK oficial de MercadoPago |
| `prom-client` | ^15.1.3 | Métricas para Prometheus |
| `express-rate-limit` | 7.5.0 | Rate limiting |
| `cors` | 2.8.5 | Configuración de CORS |
| `cookie-parser` | ^1.4.7 | Parseo de cookies |
| `morgan` | 1.10.1 | Logging de requests HTTP |
| `dotenv` | 17.2.2 | Variables de entorno |

---

## 📁 Estructura del Proyecto

```
server/
├── index.js                    # Entry point — configura Express y middlewares
│
├── routes/
│   ├── config.js               # Variables de entorno exportadas (PORT, DB, MP...)
│   ├── index.js                # Ensamblador de rutas (router de /api)
│   ├── main.routes.js          # Importa y re-exporta index.js
│   ├── user.routes.js          # Rutas de /api/users
│   ├── product.routes.js       # Rutas de /api/products
│   ├── mesa.routes.js          # Rutas de /api/mesas
│   ├── order.routes.js         # Rutas de /api/orders
│   └── payment.routes.js       # Rutas de /api/payments
│
├── controllers/
│   ├── user.controller.js      # Login, logout, CRUD de usuarios
│   ├── product.controller.js   # CRUD de productos del menú
│   ├── mesa.controller.js      # CRUD de mesas
│   ├── order.controller.js     # Gestión de pedidos
│   └── payment.controller.js   # MercadoPago, webhook, registro de pedidos
│
├── services/
│   ├── user.service.js         # Lógica de negocio de usuarios (Prisma)
│   ├── product.service.js      # Lógica de negocio de productos
│   ├── mesa.service.js         # Lógica de negocio de mesas
│   ├── order.service.js        # Creación y actualización de pedidos
│   ├── detail-order.service.js # Creación de detalles de pedido
│   └── payment.service.js      # Registro de pagos y totales del día
│
├── middlewares/
│   ├── authHandler.js          # Verificación de JWT y control de roles
│   ├── corsHandler.js          # Configuración CORS unificada
│   ├── errorHandler.js         # Manejador global de errores
│   ├── prometheus.js           # Middleware de métricas + registro de prom-client
│   ├── rateLimiterHandler.js   # Configuración de rate limiting
│   └── validationHandler.js    # Middleware de validación con Zod
│
├── utils/
│   ├── auth.js                 # Helper de autenticación
│   ├── createAppError.js       # Factory de errores estructurados
│   ├── errors.js               # Definición de tipos de errores
│   ├── hashPassword.js         # bcryptjs wrapper
│   └── jwt.js                  # signToken / verifyToken
│
├── prisma/
│   ├── schema.prisma           # Modelos de la base de datos
│   ├── seed.js                 # Script de datos iniciales
│   └── migrations/             # Historial de migraciones SQL
│
├── test/                       # Tests del backend
├── Dockerfile                  # Imagen Node.js + Prisma
├── vercel.json                 # Headers CORS para deploy en Vercel
├── .prettierrc                 # Formato de código
└── package.json
```

---

## ⚙️ Instalación y Desarrollo

### 1. Instalar dependencias

```bash
cd server
npm install
```

### 2. Configurar variables de entorno

```bash
cp .env.example .env
# Editar .env con tus credenciales
```

### 3. Configurar la base de datos

```bash
# Generar el cliente de Prisma
npm run prisma:generate

# Crear las tablas en la base de datos
npm run prisma:migrate

# (Opcional) Cargar datos de prueba
npx prisma db seed
```

### 4. Iniciar el servidor

```bash
# Modo desarrollo (con hot reload)
npm run dev

# Modo producción
npm start
```

El servidor estará disponible en **http://localhost:8000**

### Scripts disponibles

| Script | Descripción |
|--------|-------------|
| `npm start` | Inicia con `node index.js` |
| `npm run dev` | Inicia con `node --watch index.js` (hot reload) |
| `npm run prisma:generate` | Genera el cliente de Prisma |
| `npm run prisma:migrate` | Crea y aplica migraciones |
| `npm run prisma:studio` | Abre Prisma Studio (UI visual de la DB) |

---

## 🔐 Variables de Entorno

Crear un archivo `.env` en la raíz de `server/`:

```env
# Base de datos PostgreSQL
DATABASE_URL=postgres://user:password@localhost:5432/mydb?sslmode=disable

# Servidor
PORT=8000
NODE_ENV=development

# JWT — clave secreta para firmar tokens
JWT_SECRET=mi_secreto_muy_seguro

# MercadoPago
MERCADOPAGO_ACCESS_TOKEN=APP_USR-XXXXXXXX-XXXXXXXX-XXXXXXXXXXXXXXXX
MERCADOPAGO_BASE_URL=https://tu-backend.onrender.com
MERCADOPAGO_NOTIFY_URL=https://tu-backend.onrender.com/api/payments/webhook

# URL del frontend (para redirecciones post-pago)
FRONTEND_URL=http://localhost:5173
```

---

## 🗄️ Modelos de Base de Datos

El schema de Prisma define los siguientes modelos:

```
┌──────────┐     ┌──────────┐     ┌──────────────────┐
│   User   │     │ Producto │     │  DetallePedido   │
│─────────-│     │──────────│     │──────────────────│
│ id       │     │ id       │     │ id               │
│ email    │     │ nombre   │     │ idPedido  ──────→│
│ name     │     │ descripción│   │ cantidad         │
│ password │     │ precio   │     │ subtotal         │
│ role     │     │ imagenUrl│     └──────────────────┘
└──────────┘     │ categoria│              │
                 │ estado   │     ┌────────▼─────────┐
┌──────────┐     └──────────┘     │ProductoDetalle   │
│  Mesa    │                      │Pedido            │
│──────────│     ┌──────────┐     │──────────────────│
│ id       │     │  Pedido  │     │ idProducto       │
│ numero   │     │──────────│     │ idDetalle        │
│ locacion │     │ id       │     └──────────────────┘
│ estado   │←────│ idMesa   │
│ capacity │     │ idCliente│     ┌──────────┐
└──────────┘     │ estado   │     │   Pago   │
                 │ fechaHora│     │──────────│
                 │ nombre   │←────│ idPedido │
                 │ email    │     │ metodo   │
                 └──────────┘     │ estado   │
                                  │ monto    │
                                  └──────────┘
```

### Enums

| Enum | Valores |
|------|---------|
| `Role` | `USER`, `ADMIN` |
| `RolUsuario` | `MESERO`, `COCINERO`, `ADMIN` |
| `EstadoMesa` | `HABILITADO`, `OCUPADO`, `RESERVADO` |
| `EstadoPedido` | `PENDIENTE`, `PAGADO`, `EN_PREPARACION`, `LISTO`, `ENTREGADO` |
| `Estado` (Producto) | `Disponible`, `Agotado`, `Proximamente` |
| `MetodoPago` | `EFECTIVO`, `TARJETA`, `MERCADOPAGO` |
| `EstadoPago` | `PENDIENTE`, `CONFIRMADO` |

---

## 📡 Endpoints de la API

**Base URL:** `http://localhost:8000/api`

### 🔑 Autenticación — `/api/users`

| Método | Ruta | Auth | Descripción |
|--------|------|------|-------------|
| `POST` | `/users/login` | ❌ Público | Login con email y contraseña. Retorna JWT en cookie |
| `POST` | `/users/logout` | ❌ Público | Limpia la cookie de sesión |
| `GET` | `/users` | 🔒 ADMIN | Lista todos los usuarios |
| `GET` | `/users/:id` | 🔒 ADMIN | Obtiene usuario por ID |
| `GET` | `/users/email/:email` | 🔒 ADMIN | Obtiene usuario por email |
| `POST` | `/users` | 🔒 ADMIN | Crea un nuevo usuario |
| `PUT` | `/users/:id` | 🔒 ADMIN | Actualiza un usuario |
| `DELETE` | `/users/:id` | 🔒 ADMIN | Elimina un usuario |

**Login — Body de ejemplo:**
```json
{
  "email": "admin@restaurant.com",
  "password": "admin123"
}
```

---

### 🍔 Productos — `/api/products`

| Método | Ruta | Auth | Descripción |
|--------|------|------|-------------|
| `GET` | `/products` | ❌ Público | Lista todos los productos del menú |
| `POST` | `/products` | 🔒 ADMIN | Crea un nuevo producto |
| `PUT` | `/products/:id` | 🔒 ADMIN | Actualiza un producto |
| `DELETE` | `/products/:id` | 🔒 ADMIN | Elimina un producto |

**Crear producto — Body de ejemplo:**
```json
{
  "nombre": "Hamburguesa Clásica",
  "descripcion": "Carne de res, lechuga, tomate y salsa especial",
  "precio": 12.99,
  "imagenUrl": "/classic-hamburger.jpg",
  "categoria": "hamburguesas",
  "estado": "Disponible"
}
```

---

### 🪑 Mesas — `/api/mesas`

| Método | Ruta | Auth | Descripción |
|--------|------|------|-------------|
| `GET` | `/mesas` | ❌ Público | Lista todas las mesas |
| `GET` | `/mesas/:id` | ❌ Público | Obtiene mesa por ID |
| `POST` | `/mesas` | 🔒 ADMIN | Crea una nueva mesa |
| `PUT` | `/mesas/:id` | 🔒 ADMIN | Actualiza estado/datos de una mesa |
| `DELETE` | `/mesas/:id` | 🔒 ADMIN | Elimina una mesa |

---

### 📋 Pedidos — `/api/orders`

| Método | Ruta | Auth | Descripción |
|--------|------|------|-------------|
| `GET` | `/orders` | ❌ Público | Lista pedidos (filtrable por estado: `?estado=PENDIENTE`) |

---

### 💳 Pagos — `/api/payments`

| Método | Ruta | Auth | Descripción |
|--------|------|------|-------------|
| `POST` | `/payments/create-order` | ❌ Público | Crea preferencia de pago en MercadoPago |
| `POST` | `/payments/create-order-db` | ❌ Público | Registra el pedido en la DB (post-pago exitoso) |
| `GET` | `/payments/create-order-db` | ❌ Público | Lista pedidos registrados (alias de orders) |
| `PATCH` | `/payments/create-order-db/:id` | ❌ Público | Actualiza estado de un pedido |
| `GET` | `/payments/success` | ❌ Público | Redirección post-pago exitoso de MercadoPago |
| `GET` | `/payments/failure` | ❌ Público | Redirección pago fallido |
| `GET` | `/payments/pending` | ❌ Público | Redirección pago pendiente |
| `POST` | `/payments/webhook` | ❌ Público | Webhook de MercadoPago |
| `GET` | `/payments/today` | 🔒 Auth | Total recaudado hoy |

**Crear orden MercadoPago — Body de ejemplo:**
```json
{
  "items": [
    {
      "title": "Hamburguesa Clásica",
      "unit_price": 12.99,
      "quantity": 2
    }
  ],
  "payer": {
    "email": "cliente@ejemplo.com"
  }
}
```

**Registrar pedido en DB — Body de ejemplo:**
```json
{
  "mesa": 3,
  "usuario": "Juan Pérez",
  "email": "juan@ejemplo.com",
  "fecha": "2026-07-26",
  "hora": "14:30:00",
  "items": [
    { "id": 1, "quantity": 2, "price": 12.99 }
  ],
  "total": 25.98,
  "metodoPago": "MERCADOPAGO",
  "estadoPago": "CONFIRMADO"
}
```

---

### 📊 Sistema

| Método | Ruta | Auth | Descripción |
|--------|------|------|-------------|
| `GET` | `/api/status` | ❌ Público | Health check de la API |
| `GET` | `/metrics` | ❌ Público | Métricas en formato Prometheus |
| `GET` | `/` | ❌ Público | Mensaje informativo |

---

## 🔐 Autenticación y Roles

El sistema usa **JWT** con soporte de múltiples formas de envío del token:

```
Cookie: token=eyJhbGciOiJIUzI1NiJ9...
  — o —
Authorization: Bearer eyJhbGciOiJIUzI1NiJ9...
  — o —
x-access-token: eyJhbGciOiJIUzI1NiJ9...
```

### Middlewares de autenticación

- **`authMiddleware(roles[])`** — Middleware configurable que verifica el token y valida que el rol del usuario esté en la lista de roles permitidos.
- **`adminMiddleware`** — Atajo de `authMiddleware(['ADMIN'])`.
- **`authHandler`** — Variante simplificada que acepta `USER` o `ADMIN`.

### Flujo de login

```
POST /api/users/login
  → Verifica email/password con bcryptjs
  → Genera JWT firmado con JWT_SECRET
  → Setea cookie httpOnly "token"
  → Retorna { token, user }
```

---

## 🔧 Middlewares

| Middleware | Archivo | Descripción |
|-----------|---------|-------------|
| **CORS** | `corsHandler.js` | Permite orígenes configurados (localhost + producción) |
| **Auth** | `authHandler.js` | Verificación JWT y roles |
| **Error Handler** | `errorHandler.js` | Captura todos los errores y retorna respuesta estructurada |
| **Prometheus** | `prometheus.js` | Captura latencia, total de requests, errores y requests activas |
| **Rate Limiter** | `rateLimiterHandler.js` | Protege contra abuso (configurable por endpoint) |
| **Validation** | `validationHandler.js` | Valida body de requests usando schemas Zod |

---

## ✅ Validaciones

Las validaciones usan **Zod**. El middleware de validación (`validationHandler.js`) recibe un schema y retorna un middleware de Express que rechaza requests con datos inválidos.

Ejemplo de uso en una ruta:

```js
router.post('/', adminMiddleware, validate(createProductSchema), createProduct);
```

---

## 🌱 Seed de Base de Datos

El archivo `prisma/seed.js` carga los datos iniciales:

### Productos sembrados (16 items)
- 🍔 **Hamburguesas** — Clásica, BBQ, Veggie, Doble
- 🍺 **Cervezas** — IPA, Lager, Stout, Sin Alcohol
- 🥤 **Gaseosas** — Coca Cola, Sprite, Fanta, Tónica, y sus variantes
- 🍟 **Acompañamientos** — Papas Fritas, Ensalada

### Mesas sembradas (5 mesas)
| N° | Ubicación | Capacidad |
|----|-----------|-----------|
| 1 | Interior | 4 |
| 2 | Interior | 2 |
| 3 | Terraza | 6 |
| 4 | Terraza | 4 |
| 5 | Interior | 8 |

### Usuario administrador inicial

| Campo | Valor |
|-------|-------|
| **Email** | `admin@restaurant.com` |
| **Password** | `admin123` |
| **Rol** | `ADMIN` |

> ⚠️ Cambiar la contraseña del administrador antes de llevar a producción.

**Ejecutar el seed manualmente:**
```bash
npx prisma db seed
# o
node prisma/seed.js
```

---

## 📊 Métricas Prometheus

El endpoint `GET /metrics` expone todas las métricas en formato texto de Prometheus:

| Métrica | Tipo | Labels |
|---------|------|--------|
| `http_request_duration_seconds` | Histogram | `method`, `route`, `status_code` |
| `http_requests_total` | Counter | `method`, `route`, `status_code` |
| `http_request_errors_total` | Counter | `method`, `route`, `status_code` |
| `http_response_size_bytes` | Histogram | `method`, `route`, `status_code` |
| `http_requests_in_progress` | Gauge | `method`, `route` |

Además se exponen automáticamente las **métricas por defecto de Node.js**: uso de CPU, memoria heap, garbage collector, event loop lag, etc.

---

## 🐳 Docker y Deploy

### Docker local

```bash
# Construir la imagen
docker build -t restaurant-backend ./server

# Correr el contenedor
docker run -p 8000:8000 \
  -e DATABASE_URL=postgres://user:password@host:5432/mydb \
  -e JWT_SECRET=mi_secreto \
  -e MERCADOPAGO_ACCESS_TOKEN=mi_token \
  restaurant-backend
```

### Deploy en Render

El backend está desplegado en **Render** como Web Service con las siguientes variables de entorno configuradas en el dashboard.

El redeploy se dispara automáticamente desde GitHub Actions en cada push a `master` mediante el **Render Deploy Hook**.

**URL de producción:** `https://server-ocdr.onrender.com`

### Migraciones en producción

En el contexto de Docker Compose, el servicio `seed` ejecuta automáticamente:

```bash
npx prisma migrate deploy && node prisma/seed.js
```
