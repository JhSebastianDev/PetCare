/* =========================================================
   Servicio de citas / reservas (RF04, HU1)
   Persistencia local en localStorage con estado inicial 'pendiente'.
   ========================================================= */
import type { Appointment, AppointmentInput, Provider } from '../types';
import { delay, newId, readCollection, writeCollection } from './storage';

const APPOINTMENTS_KEY = 'appointments';
const PROVIDERS_KEY = 'providers';

const DEFAULT_PROVIDERS: Provider[] = [
  {
    id: 'prov-vet-1',
    name: 'Clínica Veterinaria San Bernardo',
    category: 'veterinaria',
    description: 'Consulta general, vacunación y urgencias.',
    price: 65000,
    rating: 4.8,
    location: 'Bogotá - Chapinero',
    verified: true,
  },
  {
    id: 'prov-vet-2',
    name: 'Hospital Veterinario PetSalud',
    category: 'veterinaria',
    description: 'Especialistas en medicina interna y diagnóstico.',
    price: 80000,
    rating: 4.9,
    location: 'Bogotá - Usaquén',
    verified: true,
  },
  {
    id: 'prov-groom-1',
    name: 'Estética Canina Huellas',
    category: 'peluqueria',
    description: 'Baño medicado, corte y cuidado de uñas.',
    price: 45000,
    rating: 4.7,
    location: 'Bogotá - Engativá',
    verified: true,
  },
];

function clean(input: AppointmentInput): AppointmentInput {
  return {
    petId: input.petId.trim(),
    providerId: input.providerId.trim(),
    date: input.date.trim(),
    time: input.time.trim(),
    notes: input.notes?.trim() || undefined,
  };
}

/** Obtiene los proveedores disponibles (si aún no hay en storage, inicializa los base). */
export async function listProvidersForBooking(): Promise<Provider[]> {
  await delay(100);
  const stored = readCollection<Provider>(PROVIDERS_KEY);
  if (stored.length > 0) return stored;
  writeCollection(PROVIDERS_KEY, DEFAULT_PROVIDERS);
  return DEFAULT_PROVIDERS;
}

/** Lista todas las citas de un dueño ordenadas por fecha y hora. */
export async function listAppointmentsByOwner(ownerId: string): Promise<Appointment[]> {
  await delay();
  return readCollection<Appointment>(APPOINTMENTS_KEY)
    .filter((a) => a.ownerId === ownerId)
    .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));
}

/** Crea una nueva cita en estado 'pendiente' (RF04 - HU1 Criterio 2). */
export async function createAppointment(
  ownerId: string,
  input: AppointmentInput,
): Promise<Appointment> {
  await delay();
  const cleaned = clean(input);
  if (!cleaned.petId || !cleaned.providerId || !cleaned.date || !cleaned.time) {
    throw new Error('Campo obligatorio');
  }

  const appointment: Appointment = {
    id: newId(),
    ownerId,
    ...cleaned,
    status: 'pendiente',
    createdAt: new Date().toISOString(),
  };

  writeCollection(APPOINTMENTS_KEY, [...readCollection<Appointment>(APPOINTMENTS_KEY), appointment]);
  return appointment;
}