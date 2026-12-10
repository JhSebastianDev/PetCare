import { PawPrint } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

export function Logo({ to = '/' }: { to?: string }) {
  return (
    <Link to={to} className="logo" aria-label="PetCare, ir al inicio">
      <span className="logo-mark">
        <PawPrint size={22} />
      </span>
      PetCare
    </Link>
  );
}

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <div className="page-header">
      <div>
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {actions}
    </div>
  );
}

/** Bloque de relleno para marcar dónde irá cada sección. */
export function Placeholder({ title, height = 140 }: { title: string; height?: number }) {
  return (
    <div className="card placeholder" style={{ minHeight: height }}>
      <span className="muted small">{title}</span>
    </div>
  );
}
