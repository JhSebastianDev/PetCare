import { Calendar, Clock } from 'lucide-react';
import type { ReactNode } from 'react';
import type { Appointment } from '../types';

function formatDate(iso: string): string {
  return new Date(`${iso}T00:00:00`).toLocaleDateString('es-CO', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

interface AppointmentCardProps {
  appointment: Appointment;
  title: string;
  subtitle: string;
  /** Información adicional (contacto, notas médicas, aviso de estado…). */
  children?: ReactNode;
  /** Botones disponibles según el estado. */
  actions?: ReactNode;
}

/** Tarjeta de una cita, compartida por Mis Citas (dueño) y Solicitudes (proveedor). */
export function AppointmentCard({ appointment, title, subtitle, children, actions }: AppointmentCardProps) {
  return (
    <article className="card appointment-card">
      <div className="appointment-card-head">
        <div>
          <h3>{title}</h3>
          <p className="small muted">{subtitle}</p>
        </div>
        <span className={`status status-${appointment.status}`}>{appointment.status}</span>
      </div>
      <ul className="info-list small">
        <li><Calendar size={16} /> {formatDate(appointment.date)}</li>
        <li><Clock size={16} /> {appointment.time}</li>
      </ul>
      {appointment.notes && <p className="small muted appointment-notes">{appointment.notes}</p>}
      {children}
      {actions && <div className="form-actions appointment-card-actions">{actions}</div>}
    </article>
  );
}
