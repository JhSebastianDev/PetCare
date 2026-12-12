import { Calendar, Clock, Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/ui';
import { useAuth } from '../context/authContextValue';
import { listAppointmentsByOwner, listProvidersForBooking } from '../data/appointmentService';
import { listPets } from '../data/petService';
import type { Appointment, Pet, Provider } from '../types';

const tabs = ['Pendientes', 'Próximas', 'Historial'] as const;

export function AppointmentsPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState<(typeof tabs)[number]>(tabs[0]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [petsMap, setPetsMap] = useState<Record<string, Pet>>({});
  const [providersMap, setProvidersMap] = useState<Record<string, Provider>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    let active = true;
    Promise.all([
      listAppointmentsByOwner(user.id),
      listPets(user.id),
      listProvidersForBooking(),
    ]).then(([apps, pets, providers]) => {
      if (!active) return;
      setAppointments(apps);
      setPetsMap(Object.fromEntries(pets.map((p) => [p.id, p])));
      setProvidersMap(Object.fromEntries(providers.map((pr) => [pr.id, pr])));
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [user]);

  const filtered = appointments.filter((app) => {
    if (tab === 'Pendientes') return app.status === 'pendiente';
    if (tab === 'Próximas') return app.status === 'confirmada';
    return app.status === 'finalizada' || app.status === 'rechazada';
  });

  return (
    <div className="page">
      <div className="section-header">
        <PageHeader title="Mis Citas" subtitle="Haz seguimiento a tus reservas" />
        <Link to="/agendar" className="btn btn-primary">
          <Plus size={18} /> Agendar Cita
        </Link>
      </div>

      <div>
        <div className="tabs" role="tablist">
          {tabs.map((t) => (
            <button
              key={t}
              role="tab"
              aria-selected={tab === t}
              className={`tab ${tab === t ? 'active' : ''}`}
              onClick={() => setTab(t)}
            >
              {t}
            </button>
          ))}
        </div>

        {loading ? (
          <p className="muted">Cargando citas…</p>
        ) : filtered.length === 0 ? (
          <div className="card empty-state" style={{ marginTop: '1rem' }}>
            <Calendar size={36} />
            <h3>No hay citas en "{tab}"</h3>
            <p className="muted">Cuando agendes una cita aparecerá aquí para hacerle seguimiento.</p>
          </div>
        ) : (
          <div className="grid grid-2" style={{ marginTop: '1rem' }}>
            {filtered.map((app) => (
              <article key={app.id} className="card">
                <div className="section-header">
                  <h3>{petsMap[app.petId]?.name ?? 'Mascota'}</h3>
                  <span className="count-badge" style={{ textTransform: 'capitalize' }}>
                    {app.status}
                  </span>
                </div>
                <p className="muted">{providersMap[app.providerId]?.name ?? 'Proveedor'}</p>
                <p className="small">
                  <Calendar size={14} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
                  {app.date} ·{' '}
                  <Clock size={14} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
                  {app.time}
                </p>
                {app.notes && <p className="small muted">{app.notes}</p>}
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}