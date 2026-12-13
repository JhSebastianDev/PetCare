import { ArrowRight, CalendarCheck, ClipboardList, HeartPulse, UserRound } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ProviderCard } from '../components/ProviderCard';
import { CategoryChips, SearchBar } from '../components/ProviderFilters';
import { PageHeader } from '../components/ui';
import { useAuth } from '../context/authContextValue';
import { listAppointmentsByOwner } from '../data/appointmentService';
import { listPets } from '../data/petService';
import { getProvider, listFeaturedProviders } from '../data/providerService';
import type { Appointment, Pet, Provider } from '../types';

function todayISO(): string {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

function formatDate(iso: string): string {
  return new Date(`${iso}T00:00:00`).toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' });
}

interface NextAppointment {
  appointment: Appointment;
  provider?: Provider;
  pet?: Pet;
}

/** Inicio del dueño: buscador, alertas rápidas y proveedores destacados (RF03). */
function OwnerDashboard({ userId, firstName }: { userId: string; firstName: string }) {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [featured, setFeatured] = useState<Provider[]>([]);
  const [pets, setPets] = useState<Pet[]>([]);
  const [next, setNext] = useState<NextAppointment | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      const [top, ownerPets, appointments] = await Promise.all([
        listFeaturedProviders(3),
        listPets(userId),
        listAppointmentsByOwner(userId),
      ]);
      const today = todayISO();
      const upcoming = appointments.find(
        (a) => (a.status === 'pendiente' || a.status === 'confirmada') && a.date >= today,
      );
      const nextInfo = upcoming
        ? { appointment: upcoming, provider: await getProvider(upcoming.providerId), pet: ownerPets.find((p) => p.id === upcoming.petId) }
        : null;
      if (!active) return;
      setFeatured(top);
      setPets(ownerPets);
      setNext(nextInfo);
      setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [userId]);

  const search = () => navigate(query.trim() ? `/proveedores?q=${encodeURIComponent(query.trim())}` : '/proveedores');
  const petWithNotes = pets.find((p) => p.medicalNotes);

  return (
    <div className="page">
      <PageHeader title={`Hola, ${firstName}`} subtitle="¿Qué necesita tu mascota hoy?" />

      <section className="card filters-card">
        <SearchBar value={query} onChange={setQuery} onSubmit={search} />
        <CategoryChips value="todas" onChange={(cat) => navigate(cat === 'todas' ? '/proveedores' : `/proveedores?cat=${cat}`)} />
      </section>

      <div className="grid grid-2">
        <section className="card alert-card alert-card-primary">
          <span className="alert-card-icon"><CalendarCheck size={24} /></span>
          <div className="alert-card-body">
            <h3>Próxima cita programada</h3>
            {loading ? (
              <p className="muted small">Cargando…</p>
            ) : next ? (
              <>
                <p>
                  <strong>{next.pet?.name ?? 'Tu mascota'}</strong> con {next.provider?.name ?? 'el proveedor'}
                </p>
                <p className="small muted">
                  {formatDate(next.appointment.date)} · {next.appointment.time} ·{' '}
                  <span className={`status status-${next.appointment.status}`}>{next.appointment.status}</span>
                </p>
                <Link to="/citas" className="small">Ver mis citas <ArrowRight size={14} /></Link>
              </>
            ) : (
              <>
                <p className="small muted">No tienes citas próximas.</p>
                <Link to="/proveedores" className="small">Buscar un servicio <ArrowRight size={14} /></Link>
              </>
            )}
          </div>
        </section>

        <section className="card alert-card alert-card-accent">
          <span className="alert-card-icon"><HeartPulse size={24} /></span>
          <div className="alert-card-body">
            <h3>Recordatorio de salud</h3>
            {loading ? (
              <p className="muted small">Cargando…</p>
            ) : pets.length === 0 ? (
              <>
                <p className="small muted">Registra a tu mascota para llevar su información médica a cada cita.</p>
                <Link to="/mascotas" className="small">Agregar mascota <ArrowRight size={14} /></Link>
              </>
            ) : petWithNotes ? (
              <>
                <p><strong>{petWithNotes.name}</strong></p>
                <p className="small muted clamp-2">{petWithNotes.medicalNotes}</p>
                <Link to="/mascotas" className="small">Ver ficha <ArrowRight size={14} /></Link>
              </>
            ) : (
              <>
                <p className="small muted">Agrega notas médicas (vacunas, alergias) a las fichas de tus mascotas.</p>
                <Link to="/mascotas" className="small">Ir a mis mascotas <ArrowRight size={14} /></Link>
              </>
            )}
          </div>
        </section>
      </div>

      <div className="section-header">
        <h2>Especialistas y Proveedores Destacados</h2>
        <Link to="/proveedores" className="btn btn-ghost btn-sm">
          Ver todos <ArrowRight size={16} />
        </Link>
      </div>
      <div className="grid grid-3">
        {featured.map((p) => (
          <ProviderCard key={p.id} provider={p} />
        ))}
      </div>
    </div>
  );
}

/** Inicio del proveedor: accesos a sus funcionalidades. */
function ProviderDashboard({ firstName }: { firstName: string }) {
  return (
    <div className="page">
      <PageHeader title={`Hola, ${firstName}`} subtitle="Gestiona las reservas de tus clientes" />
      <div className="grid grid-2">
        <Link to="/solicitudes" className="card alert-card alert-card-accent card-link">
          <span className="alert-card-icon"><ClipboardList size={24} /></span>
          <div className="alert-card-body">
            <h3>Solicitudes de reserva</h3>
            <p className="small muted">Acepta o rechaza las citas que te envían los dueños.</p>
          </div>
        </Link>
        <Link to="/perfil" className="card alert-card alert-card-primary card-link">
          <span className="alert-card-icon"><UserRound size={24} /></span>
          <div className="alert-card-body">
            <h3>Mi perfil</h3>
            <p className="small muted">Mantén actualizados tus datos de contacto.</p>
          </div>
        </Link>
      </div>
    </div>
  );
}

export function DashboardPage() {
  const { user } = useAuth();
  if (!user) return null;
  const firstName = user.name.split(' ')[0];
  return user.role === 'owner' ? <OwnerDashboard userId={user.id} firstName={firstName} /> : <ProviderDashboard firstName={firstName} />;
}
