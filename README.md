# 🐾 PetCare — Frontend

Plataforma web integral para la gestión de salud y bienestar de mascotas. Conecta a dueños de mascotas con veterinarios, paseadores, peluquerías y guarderías.

> **Estado:** MVP en desarrollo. Ya funcionan el registro y el inicio de sesión con roles y la gestión de mascotas. Las pantallas que aún muestran `Placeholder` están asignadas a otros integrantes (ver [División del trabajo](#-división-del-trabajo)).

## 🛠️ Tecnologías

- [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- [Vite](https://vite.dev/) — entorno de desarrollo y build
- [React Router](https://reactrouter.com/) — navegación entre pantallas
- [Lucide React](https://lucide.dev/) — íconos
- [Oxlint](https://oxc.rs/) — linter
- Variables CSS para el sistema de diseño (sin frameworks de estilos)

## 🚀 Cómo ejecutarlo

Requisitos: **Node.js 20+** y **npm**.

```bash
# 1. Clonar el repositorio
git clone https://github.com/JhSebastianDev/PetCare.git
cd PetCare

# 2. Instalar dependencias
npm install

# 3. Levantar el servidor de desarrollo
npm run dev
```

Abrir [http://localhost:5173](http://localhost:5173).

### Cuentas de prueba

Se crean solas la primera vez que se abre la app. También se puede entrar con los botones de la pantalla de login.

| Rol | Correo | Contraseña |
|---|---|---|
| Dueño de Mascota | `camila@petcare.com` | `petcare123` |
| Proveedor | `carlos@petcare.com` | `petcare123` |

## 💾 Datos

Por ahora los datos se guardan en el navegador (`localStorage`) mediante una capa de servicios en [`src/data/`](src/data/). Todas las funciones son `async`, así que más adelante se pueden reemplazar por llamadas a una API sin cambiar las pantallas.

- Los tipos compartidos por todo el equipo están en [`src/types.ts`](src/types.ts) (`User`, `Pet`, `Provider`, `Appointment`…).
- Las contraseñas se guardan como hash SHA-256 con sal, nunca en texto plano (RNF01).
- Para reiniciar los datos: DevTools → Application → Local Storage → borrar las claves `petcare:*`.

### Scripts

| Comando | Descripción |
|---|---|
| `npm run dev` | Servidor de desarrollo con recarga en caliente |
| `npm run build` | Verifica tipos y genera la versión de producción en `dist/` |
| `npm run preview` | Sirve localmente la versión de producción |
| `npm run lint` | Revisa el código con Oxlint |

## 🎨 Sistema de diseño

Basado en el UI Kit de Figma, con enfoque **Mobile First**. Todos los colores y medidas están en [`src/styles/theme.css`](src/styles/theme.css): si se cambia un valor ahí, se actualiza en toda la app.

| Variable | Color | Uso |
|---|---|---|
| `--color-primary` | `#2B5F8C` Azul Cobalto | Barra superior y navegación |
| `--color-accent` | `#F97316` Naranja | Botones de acción principal ("Entrar", "Agendar Servicio") |
| `--color-bg` | `#F8FAFC` Gris claro | Fondo de la aplicación |
| `--color-surface` | `#FFFFFF` Blanco | Tarjetas y superficies |

**Tipografía** (Google Fonts): **Nunito** para títulos, **Inter** para textos.

**Clases base** disponibles en [`components.css`](src/styles/components.css):

- Botones: `btn` + `btn-primary` (naranja), `btn-secondary`, `btn-cobalt`, `btn-success`, `btn-danger`, `btn-ghost`, `btn-sm`, `btn-block`
- Tarjetas: `card`, `card-header`
- Formularios: `field`, `input`, `select`, `textarea`, `input-icon`, `form-grid`, `form-stack`
- Otros: `tabs` / `tab`, `chip`, `grid grid-2`, `grid grid-3`

**Navegación responsive:** en móvil y tablet hay una barra inferior; en escritorio (≥ 1024 px), un menú lateral.

## 📁 Estructura

```
src/
├── components/
│   ├── AppLayout.tsx      Barra superior + sidebar (escritorio) / barra inferior (móvil), menú por rol
│   ├── ProtectedRoute.tsx Protege rutas por sesión y por rol
│   ├── Modal.tsx          Ventana modal
│   ├── ProfileCard.tsx    Datos de contacto del usuario (ver / editar)
│   ├── PetForm.tsx        Formulario de mascota
│   ├── AppointmentCard.tsx  Tarjeta de cita (dueño y proveedor)
│   ├── StatusTabs.tsx     Pestañas con contador por estado
│   └── ui.tsx             Logo, PageHeader, Placeholder
├── context/
│   ├── AuthContext.tsx    Proveedor de sesión (AuthProvider)
│   └── authContextValue.ts  Hook useAuth()
├── data/
│   ├── storage.ts         Persistencia en localStorage
│   ├── authService.ts     Registro, login, sesión y perfil
│   ├── petService.ts      CRUD de mascotas
│   ├── appointmentService.ts  Citas, solicitudes y cambio de estado
│   └── appointmentStatus.ts   Máquina de estados de las citas
├── pages/
│   ├── LoginPage.tsx      Inicio de sesión
│   ├── RegisterPage.tsx   Registro con selección de rol
│   ├── DashboardPage.tsx  Inicio
│   ├── PetsPage.tsx       Mi Perfil y Mascotas
│   ├── AppointmentsPage.tsx  Citas (Pendientes / Próximas / Historial)
│   ├── ProvidersPage.tsx  Directorio de proveedores
│   ├── HistoryPage.tsx    Historial médico
│   ├── ProviderRequestsPage.tsx  Solicitudes recibidas (proveedor)
│   └── ProfilePage.tsx    Perfil del proveedor
├── styles/
│   ├── theme.css          Variables de diseño (colores, fuentes, espaciado)
│   ├── base.css           Estilos globales
│   ├── components.css     Botones, inputs, tarjetas, tabs
│   ├── layout.css         Estructura y navegación
│   └── pages.css          Estilos por pantalla
├── types.ts             Modelo de datos compartido
├── App.tsx                Rutas
└── main.tsx               Punto de entrada
```

## 🧭 Rutas

| Ruta | Pantalla | Acceso |
|---|---|---|
| `/login` | Inicio de sesión | Sin sesión |
| `/registro` | Crear cuenta | Sin sesión |
| `/` | Inicio (Dashboard) | Ambos roles |
| `/mascotas` | Mi Perfil y Mascotas | Dueño |
| `/citas` | Mis Citas | Dueño |
| `/proveedores` | Proveedores | Dueño |
| `/historial` | Historial médico | Dueño |
| `/solicitudes` | Solicitudes recibidas | Proveedor |
| `/perfil` | Mi Perfil | Proveedor |

## 🧩 División del trabajo

Cada integrante desarrolla una funcionalidad completa en su propia rama, nombrada `feature/<funcionalidad>-<responsable>`, y la integra a `main` mediante un Pull Request.

| Integrante | Funcionalidad | Requisitos | Rama |
|---|---|---|---|
| Jhoan | Login, registro con roles, rutas protegidas y gestión de mascotas | RF01, RF02 | `feature/login-mascotas-jhoan` |
| Mayda | Inicio, catálogo de proveedores con filtros y perfil del proveedor | RF03 | `feature/catalogo-mayda` |
| Juan Camilo | Agendamiento de citas (fecha, hora, validaciones) | RF04, HU1 | `feature/agendamiento-juancamilo` |
| Kevin | Mis Citas y panel de solicitudes del proveedor (máquina de estados) | RF05, HU2 | `feature/citas-solicitudes-kevin` |

## 👥 Equipo

Proyecto de **Análisis y Diseño de Sistemas** — Corporación Universitaria Iberoamericana, 2026.

- Mayda Alexandra Chaparro Montenegro
- Jhoan Sebastián Velandia Velandia
- Juan Camilo Esguerra Barrera
- Kevin Santiago Mesa Urrego
