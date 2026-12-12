/* =========================================================
   Página de Agendamiento de Citas (RF04, HU1)
   Formulario en Modal para elegir mascota, proveedor, fecha
   y hora, validar "Campo obligatorio" y guardar como 'pendiente'.
   ========================================================= */
import { CalendarPlus, PawPrint } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Modal } from '../components/Modal';
import { PageHeader } from '../components/ui';
import { useAuth } from '../context/authContextValue';
import {
  createAppointment,
  listProvidersForBooking,
} from '../data/appointmentService';
import { listPets } from '../data/petService';
import { SPECIES_LABELS, type Pet, type Provider } from '../types';

interface FormErrors {
  petId?: string;
  providerId?: string;
  date?: string;
  time?: string;
}

export function BookingPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [pets, setPets] = useState<Pet[]>([]);
  const [providers, setProviders] = useState<Provider[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [petId, setPetId] = useState('');
  const [providerId, setProviderId] = useState(searchParams.get('providerId') ?? '');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    if (!user) return;
    let active = true;
    Promise.all([listPets(user.id), listProvidersForBooking()]).then(
      ([ownerPets, availableProviders]) => {
        if (!active) return;
        setPets(ownerPets);
        setProviders(availableProviders);
        setLoading(false);
      },
    );
    return () => {
      active = false;
    };
  }, [user]);

  function validate(): boolean {
    const nextErrors: FormErrors = {};
    if (!petId.trim()) nextErrors.petId = 'Campo obligatorio';
    if (!providerId.trim()) nextErrors.providerId = 'Campo obligatorio';
    if (!date.trim()) nextErrors.date = 'Campo obligatorio';
    if (!time.trim()) nextErrors.time = 'Campo obligatorio';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitError('');
    if (!user || !validate()) return;

    try {
      setSubmitting(true);
      await createAppointment(user.id, {
        petId,
        providerId,
        date,
        time,
        notes,
      });
      navigate('/citas');
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'No se pudo agendar la cita.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="page">
      <PageHeader
        title="Agendar Cita"
        subtitle="Selecciona tu mascota, el servicio, fecha y hora para solicitar tu reserva"
      />

      {loading ? (
        <p className="muted">Cargando mascotas y servicios disponibles…</p>
      ) : pets.length === 0 ? (
        <div className="card empty-state">
          <PawPrint size={40} />
          <h3>Aún no tienes mascotas registradas</h3>
          <p className="muted">Registra primero la ficha de tu mascota para poder agendar una cita.</p>
          <Link to="/mascotas" className="btn btn-primary">
            Ir a Mis Mascotas
          </Link>
        </div>
      ) : (
        <Modal title="Agendar Cita" onClose={() => navigate('/citas')}>
          <form onSubmit={handleSubmit} className="form-stack" noValidate>
            <div className="form-grid">
              <div className="field">
                <label htmlFor="booking-pet">Mascota</label>
                <select
                  id="booking-pet"
                  className={`select ${errors.petId ? 'invalid' : ''}`}
                  value={petId}
                  onChange={(e) => {
                    setPetId(e.target.value);
                    if (errors.petId) setErrors((prev) => ({ ...prev, petId: undefined }));
                  }}
                >
                  <option value="">Selecciona una mascota</option>
                  {pets.map((pet) => (
                    <option key={pet.id} value={pet.id}>
                      {pet.name} ({SPECIES_LABELS[pet.species]} · {pet.breed})
                    </option>
                  ))}
                </select>
                {errors.petId && <span className="error">{errors.petId}</span>}
              </div>

              <div className="field">
                <label htmlFor="booking-provider">Servicio / Proveedor</label>
                <select
                  id="booking-provider"
                  className={`select ${errors.providerId ? 'invalid' : ''}`}
                  value={providerId}
                  onChange={(e) => {
                    setProviderId(e.target.value);
                    if (errors.providerId) setErrors((prev) => ({ ...prev, providerId: undefined }));
                  }}
                >
                  <option value="">Selecciona un proveedor</option>
                  {providers.map((prov) => (
                    <option key={prov.id} value={prov.id}>
                      {prov.name} ({prov.category})
                    </option>
                  ))}
                </select>
                {errors.providerId && <span className="error">{errors.providerId}</span>}
              </div>

              <div className="field">
                <label htmlFor="booking-date">Fecha</label>
                <input
                  id="booking-date"
                  type="date"
                  className={`input ${errors.date ? 'invalid' : ''}`}
                  value={date}
                  onChange={(e) => {
                    setDate(e.target.value);
                    if (errors.date) setErrors((prev) => ({ ...prev, date: undefined }));
                  }}
                />
                {errors.date && <span className="error">{errors.date}</span>}
              </div>

              <div className="field">
                <label htmlFor="booking-time">Hora</label>
                <input
                  id="booking-time"
                  type="time"
                  className={`input ${errors.time ? 'invalid' : ''}`}
                  value={time}
                  onChange={(e) => {
                    setTime(e.target.value);
                    if (errors.time) setErrors((prev) => ({ ...prev, time: undefined }));
                  }}
                />
                {errors.time && <span className="error">{errors.time}</span>}
              </div>
            </div>

            <div className="field">
              <label htmlFor="booking-notes">
                Notas adicionales <span className="muted">(opcional)</span>
              </label>
              <textarea
                id="booking-notes"
                className="textarea"
                placeholder="Ej. Síntomas, vacunas pendientes o indicaciones especiales…"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>

            {submitError && <div className="alert alert-error">{submitError}</div>}

            <div className="form-actions">
              <button type="button" className="btn btn-ghost" onClick={() => navigate('/citas')}>
                Cancelar
              </button>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                <CalendarPlus size={18} />
                {submitting ? 'Guardando…' : 'Confirmar Agendamiento'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}