import { Bell, CalendarDays, FileHeart, House, LogOut, PawPrint, Stethoscope } from 'lucide-react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { Logo } from './ui';

const navItems = [
  { to: '/', label: 'Inicio', short: 'Inicio', icon: House },
  { to: '/mascotas', label: 'Mascotas', short: 'Mascotas', icon: PawPrint },
  { to: '/citas', label: 'Citas', short: 'Citas', icon: CalendarDays },
  { to: '/proveedores', label: 'Proveedores', short: 'Expertos', icon: Stethoscope },
  { to: '/historial', label: 'Historial', short: 'Historial', icon: FileHeart },
];

/** Estructura general: barra superior + sidebar (escritorio) o barra inferior (móvil). */
export function AppLayout() {
  return (
    <div className="app-shell">
      <header className="topbar">
        <Logo />
        <div className="spacer" />
        <button className="icon-btn" aria-label="Notificaciones">
          <Bell size={22} />
        </button>
      </header>

      <div className="app-body">
        <nav className="sidebar" aria-label="Navegación principal">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} end={to === '/'}>
              <Icon size={20} /> {label}
            </NavLink>
          ))}
          <div className="sidebar-footer">
            <Link to="/login">
              <LogOut size={20} /> Cerrar sesión
            </Link>
          </div>
        </nav>

        <main className="main">
          <Outlet />
        </main>
      </div>

      <nav className="bottom-nav" aria-label="Navegación principal">
        {navItems.map(({ to, short, icon: Icon }) => (
          <NavLink key={to} to={to} end={to === '/'}>
            <Icon size={22} />
            {short}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
