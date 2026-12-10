# 🐾 PetCare — Frontend

Plataforma web integral para la gestión de salud y bienestar de mascotas. Conecta a dueños de mascotas con veterinarios, paseadores, peluquerías y guarderías.

> **Estado:** base del proyecto (tema visual, layout, login y estructura de pantallas). Las secciones de cada pantalla están marcadas con `Placeholder` para ir construyéndolas.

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
│   ├── AppLayout.tsx      Barra superior + sidebar (escritorio) / barra inferior (móvil)
│   └── ui.tsx             Logo, PageHeader, Placeholder
├── pages/
│   ├── LoginPage.tsx      Inicio de sesión
│   ├── DashboardPage.tsx  Inicio
│   ├── PetsPage.tsx       Mi Perfil y Mascotas
│   ├── AppointmentsPage.tsx  Citas (Pendientes / Próximas / Historial)
│   ├── ProvidersPage.tsx  Directorio de proveedores
│   └── HistoryPage.tsx    Historial médico
├── styles/
│   ├── theme.css          Variables de diseño (colores, fuentes, espaciado)
│   ├── base.css           Estilos globales
│   ├── components.css     Botones, inputs, tarjetas, tabs
│   ├── layout.css         Estructura y navegación
│   └── pages.css          Estilos por pantalla
├── App.tsx                Rutas
└── main.tsx               Punto de entrada
```

## 🧭 Rutas

| Ruta | Pantalla |
|---|---|
| `/login` | Inicio de sesión |
| `/` | Inicio (Dashboard) |
| `/mascotas` | Mi Perfil y Mascotas |
| `/citas` | Mis Citas |
| `/proveedores` | Proveedores |
| `/historial` | Historial médico |

## 👥 Equipo

Proyecto de **Análisis y Diseño de Sistemas** — Corporación Universitaria Iberoamericana, 2026.

- Mayda Alexandra Chaparro Montenegro
- Jhoan Sebastián Velandia Velandia
- Juan Camilo Esguerra Barrera
- Kevin Santiago Mesa Urrego
