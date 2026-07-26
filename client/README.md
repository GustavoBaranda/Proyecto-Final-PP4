# 🖥️ Frontend — Restaurant Order System

Aplicación web progresiva (PWA) construida con **React 19 + Vite** que permite a los clientes de un restaurante escanear un QR de mesa, explorar el menú, armar su pedido y pagar con MercadoPago. También incluye un panel de administración completo para gestionar el restaurante.

---

## 📋 Tabla de Contenidos

- [Características](#características)
- [Tecnologías](#tecnologías)
- [Estructura del Proyecto](#estructura-del-proyecto)
- [Instalación y Desarrollo](#instalación-y-desarrollo)
- [Variables de Entorno](#variables-de-entorno)
- [Rutas de la Aplicación](#rutas-de-la-aplicación)
- [Componentes](#componentes)
- [Flujo de Pagos](#flujo-de-pagos)
- [Build y Docker](#build-y-docker)
- [Deploy en Vercel](#deploy-en-vercel)

---

## ✨ Características

- 📱 **PWA** — Instalable como app en dispositivos móviles
- 📷 **Escáner de QR** — El cliente escanea el QR de su mesa para acceder al menú
- 🛒 **Carrito de compras** — Manejo de items, cantidades y totales en tiempo real
- 💳 **Integración MercadoPago** — Pago online con redirección y manejo de estados
- 🔐 **Panel de Administración** protegido por login con JWT
- 🍔 **Gestión de menú** — CRUD de productos con categorías y estados
- 🪑 **Gestión de mesas** — CRUD con código QR generado por mesa
- 📋 **Gestión de pedidos** — Vista en tiempo real con cambio de estados
- 👥 **Gestión de usuarios** — Administración de cuentas del staff

---

## 🛠️ Tecnologías

| Paquete | Versión | Uso |
|---------|---------|-----|
| `react` | ^19.0.0 | Framework UI |
| `react-dom` | ^19.0.0 | Renderizado DOM |
| `react-router-dom` | ^7.9.1 | Navegación y rutas |
| `vite` | ^7.1.5 | Bundler y dev server |
| `tailwindcss` | ^3.4.17 | Framework de estilos |
| `lucide-react` | ^0.544.0 | Librería de íconos |
| `html5-qrcode` | ^2.3.8 | Escáner de QR (cámara) |
| `react-qr-code` | ^2.0.18 | Generador de QR (admin) |
| `vite-plugin-pwa` | ^1.0.3 | Soporte PWA |
| `class-variance-authority` | 0.7.1 | Variantes de estilos |

---

## 📁 Estructura del Proyecto

```
client/
├── public/                     # Imágenes estáticas de productos
│   ├── classic-hamburger.jpg
│   ├── bbq-hamburger-with-bacon.jpg
│   ├── cerveza-artesanal-ipa.jpg
│   └── ...
│
├── src/
│   ├── components/
│   │   ├── AdminDashboard.jsx  # Contenedor principal del panel admin
│   │   ├── BurgerMenu.jsx      # Menú hamburguesa de navegación
│   │   ├── Cart.jsx            # Carrito + checkout + integración MercadoPago
│   │   ├── Login.jsx           # Formulario de login del administrador
│   │   ├── MenuManagement.jsx  # CRUD de productos del menú
│   │   ├── MenuSection.jsx     # Visualización del menú para el cliente
│   │   ├── OrderManagement.jsx # Gestión y seguimiento de pedidos
│   │   ├── QRScanner.jsx       # Escáner de QR de mesa via cámara
│   │   ├── RestaurantApp.jsx   # App principal del cliente (menú + carrito)
│   │   ├── TableManagement.jsx # CRUD de mesas + generador de QR
│   │   └── UserManagement.jsx  # CRUD de usuarios del sistema
│   │
│   ├── config/
│   │   └── api.js              # URL base de la API (dev vs producción)
│   │
│   ├── App.jsx                 # Router raíz + páginas de resultado de pago
│   ├── main.jsx                # Entry point de React
│   ├── index.css               # Estilos globales base
│   └── vite-pwa-config.js      # Configuración del Service Worker (PWA)
│
├── Dockerfile                  # Build multi-stage: Node (build) → Nginx (serve)
├── vercel.json                 # Configuración de routing SPA para Vercel
├── vite.config.js              # Configuración de Vite + PWA plugin
├── tailwind.config.js          # Configuración de TailwindCSS
├── postcss.config.js           # PostCSS (autoprefixer)
├── eslint.config.js            # Reglas de ESLint
└── package.json
```

---

## ⚙️ Instalación y Desarrollo

### 1. Instalar dependencias

```bash
cd client
npm install
```

### 2. Configurar variables de entorno

```bash
# Crear archivo de entorno local
echo "REACT_APP_API_URL=http://localhost:8000" > .env
```

### 3. Iniciar el servidor de desarrollo

```bash
npm run dev
```

La aplicación estará disponible en **http://localhost:5173**

### Scripts disponibles

| Script | Descripción |
|--------|-------------|
| `npm run dev` | Servidor de desarrollo con HMR |
| `npm run build` | Build de producción en `dist/` |
| `npm run preview` | Preview del build de producción |
| `npm run lint` | Análisis estático con ESLint |

---

## 🔐 Variables de Entorno

```env
# URL del backend (se usa en modo desarrollo)
REACT_APP_API_URL=http://localhost:8000
```

> En **producción** (`NODE_ENV=production`), la URL del backend apunta automáticamente a `https://server-ocdr.onrender.com`.

La lógica está en [`src/config/api.js`](./src/config/api.js):

```js
const API_BASE =
  process.env.NODE_ENV === "production"
    ? "https://server-ocdr.onrender.com"
    : process.env.REACT_APP_API_URL || "http://localhost:8000";
```

---

## 🗺️ Rutas de la Aplicación

| Ruta | Componente | Acceso | Descripción |
|------|-----------|--------|-------------|
| `/` | `QRScanner` / `RestaurantApp` | Público | Si no hay mesa: muestra el escáner. Si hay `?mesa=N`: muestra el menú |
| `/?mesa=N` | `RestaurantApp` | Público | Menú de la mesa N con carrito |
| `/login` | `Login` | Público | Login del administrador |
| `/admin` | `AdminDashboard` | 🔒 Admin | Panel de administración |
| `/success` | `SuccessPage` | Público | Resultado exitoso de pago MercadoPago |
| `/failure` | `FailurePage` | Público | Pago rechazado de MercadoPago |
| `/pending` | `PendingPage` | Público | Pago pendiente de MercadoPago |

---

## 🧩 Componentes

### `QRScanner`
Utiliza la cámara del dispositivo mediante `html5-qrcode` para leer el código QR de la mesa. Extrae el número de mesa de la URL codificada en el QR.

### `RestaurantApp`
Componente raíz de la experiencia del cliente. Orquesta el menú por categorías y el carrito lateral.

### `MenuSection`
Lista los productos del menú agrupados por categorías (hamburguesas, cervezas, gaseosas, acompañamientos). Permite agregar items al carrito.

### `Cart`
Carrito completo con:
- Lista de items con control de cantidades
- Resumen de totales
- Formulario de datos del cliente (nombre, email)
- Selector de método de pago (MercadoPago / Efectivo / Tarjeta)
- Llamada a la API para crear preferencia de pago en MercadoPago

### `Login`
Formulario de autenticación que llama a `POST /api/users/login`. Almacena el estado de sesión en `localStorage`.

### `AdminDashboard`
Panel de control con pestañas de navegación hacia los módulos de administración:
- 📋 Gestión de Pedidos
- 🍔 Gestión del Menú
- 🪑 Gestión de Mesas
- 👥 Gestión de Usuarios

### `MenuManagement`
CRUD completo de productos. Permite crear/editar/eliminar productos con nombre, descripción, precio, categoría, imagen y estado (Disponible / Agotado / Próximamente).

### `TableManagement`
CRUD de mesas con generación automática de códigos QR descargables. Cada QR codifica la URL `/?mesa=N`.

### `OrderManagement`
Vista en tiempo real de los pedidos con filtros por estado. Permite cambiar el estado del pedido (PENDIENTE → EN_PREPARACION → LISTO → ENTREGADO).

### `UserManagement`
CRUD de usuarios del sistema (meseros, cocineros, administradores).

### Páginas de pago (`SuccessPage`, `FailurePage`, `PendingPage`)
Manejan la redirección de retorno desde MercadoPago. La página `/success` además registra automáticamente el pedido en la base de datos vía `POST /api/payments/create-order-db` usando los datos guardados en `localStorage`.

---

## 💳 Flujo de Pagos

```
Cliente confirma pedido en Cart
        │
        ▼
POST /api/payments/create-order
(items + payer enviados al backend)
        │
        ▼
Backend crea preferencia en MercadoPago
retorna { init_point: "https://mpago.la/..." }
        │
        ▼
Cliente redirigido a MercadoPago
        │
        ▼
Pago completado → MercadoPago redirige a:
  ✅ /success?status=approved&payment_id=...
  ❌ /failure?status=rejected
  ⏳ /pending?status=pending
        │
        ▼ (solo si approved)
POST /api/payments/create-order-db
(registra pedido en la base de datos)
```

---

## 🐳 Build y Docker

El Dockerfile usa un **build multi-stage**:

1. **Stage `build`** — Node.js 18 Alpine compila el proyecto con `npm run build`
2. **Stage final** — Nginx Alpine sirve los archivos estáticos del directorio `dist/`

```bash
# Construir la imagen manualmente
docker build -t restaurant-frontend ./client

# Correr el contenedor
docker run -p 5173:80 restaurant-frontend
```

---

## ☁️ Deploy en Vercel

El archivo `vercel.json` asegura que el routing de la SPA funcione correctamente:

```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/" }]
}
```

El deploy se dispara automáticamente desde GitHub Actions en cada push a `master` mediante el **Vercel Deploy Hook**.

**URL de producción:** https://proyecto-final-pp-4.vercel.app

---

## 👤 Credenciales de prueba

| Campo | Valor |
|-------|-------|
| **Email** | `admin@restaurant.com` |
| **Password** | `admin123` |

> Estas credenciales son creadas por el seed inicial y deben cambiarse en producción.
