import { Bell, CalendarDays, ClipboardList, FileHeart, House, LogOut, PawPrint, Stethoscope, UserRound } from 'lucide-react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/authContextValue';
import { ROLE_LABELS, type Role } from '../types';
import { Logo } from './ui';

type NavItem = { to: string; label: string; short: string; icon: typeof House };

/** Menú según el rol: el dueño y el proveedor tienen flujos distintos. */
const NAV_BY_ROLE: Record<Role, NavItem[]> = {
  owner: [
    { to: '/', label: 'Inicio', short: 'Inicio', icon: House },
    { to: '/mascotas', label: 'Mascotas', short: 'Mascotas', icon: PawPrint },
    { to: '/citas', label: 'Citas', short: 'Citas', icon: CalendarDays },
    { to: '/proveedores', label: 'Proveedores', short: 'Expertos', icon: Stethoscope },
    { to: '/historial', label: 'Historial', short: 'Historial', icon: FileHeart },
  ],
  provider: [
    { to: '/', label: 'Inicio', short: 'Inicio', icon: House },
    { to: '/solicitudes', label: 'Solicitudes', short: 'Solicitudes', icon: ClipboardList },
    { to: '/perfil', label: 'Mi Perfil', short: 'Perfil', icon: UserRound },
  ],
};

/** Estructura general: barra superior + sidebar (escritorio) o barra inferior (móvil). */
export function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const navItems = user ? NAV_BY_ROLE[user.role] : [];

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <Logo />
        <div className="spacer" />
        {user && (
          <div className="topbar-user">
            <span className="topbar-user-name">{user.name}</span>
            <span className="topbar-user-role">{ROLE_LABELS[user.role]}</span>
          </div>
        )}
        <button className="icon-btn" aria-label="Notificaciones">
          <Bell size={22} />
        </button>
        <button className="icon-btn topbar-logout" aria-label="Cerrar sesión" onClick={handleLogout}>
          <LogOut size={22} />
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
            <button type="button" onClick={handleLogout}>
              <LogOut size={20} /> Cerrar sesión
            </button>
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
