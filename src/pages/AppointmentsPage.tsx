import { Calendar, Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AppointmentCard } from '../components/AppointmentCard';
import { StatusTabs } from '../components/StatusTabs';
import { PageHeader } from '../components/ui';
import { useAuth } from '../context/authContextValue';
import { listAppointmentsByOwner, listProvidersForBooking } from '../data/appointmentService';
import { isFinalStatus } from '../data/appointmentStatus';
import { listPets } from '../data/petService';
import { CATEGORY_LABELS, type Appointment, type AppointmentStatus, type Pet, type Provider } from '../types';

const tabs = ['Pendientes', 'Próximas', 'Historial'] as const;
type Tab = (typeof tabs)[number];

/** Explica al dueño qué significa el estado de su cita. */
const STATUS_HINTS: Record<AppointmentStatus, string> = {
  pendiente: 'Esperando respuesta del proveedor.',
  confirmada: 'El proveedor confirmó tu cita.',
  rechazada: 'El proveedor no pudo atender esta solicitud.',
  finalizada: 'El servicio ya fue prestado.',
};

/** Mis Citas: seguimiento de las reservas del dueño según su estado (RF05). */
export function AppointmentsPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState<Tab>('Pendientes');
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

  const groups: Record<Tab, Appointment[]> = {
    Pendientes: appointments.filter((a) => a.status === 'pendiente'),
    Próximas: appointments.filter((a) => a.status === 'confirmada'),
    Historial: appointments.filter((a) => isFinalStatus(a.status)).reverse(),
  };
  const counts: Record<Tab, number> = {
    Pendientes: groups.Pendientes.length,
    Próximas: groups.Próximas.length,
    Historial: groups.Historial.length,
  };
  const visible = groups[tab];

  return (
    <div className="page">
      <div className="section-header">
        <PageHeader title="Mis Citas" subtitle="Haz seguimiento a tus reservas" />
        <Link to="/agendar" className="btn btn-primary">
          <Plus size={18} /> Agendar Cita
        </Link>
      </div>

      <div>
        <StatusTabs tabs={tabs} value={tab} counts={counts} onChange={setTab} />

        {loading ? (
          <p className="muted">Cargando citas…</p>
        ) : visible.length === 0 ? (
          <div className="card empty-state">
            <Calendar size={36} />
            <h3>No hay citas en "{tab}"</h3>
            <p className="muted">Cuando agendes una cita aparecerá aquí para hacerle seguimiento.</p>
          </div>
        ) : (
          <div className="grid grid-2">
            {visible.map((app) => {
              const provider = providersMap[app.providerId];
              return (
                <AppointmentCard
                  key={app.id}
                  appointment={app}
                  title={petsMap[app.petId]?.name ?? 'Mascota'}
                  subtitle={provider ? `${provider.name} · ${CATEGORY_LABELS[provider.category]}` : 'Proveedor'}
                >
                  <p className="small">{STATUS_HINTS[app.status]}</p>
                </AppointmentCard>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
