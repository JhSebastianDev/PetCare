/* =========================================================
   Servicio de citas / reservas (RF04, HU1)
   Persistencia local en localStorage con estado inicial 'pendiente'.
   ========================================================= */
import type { Appointment, AppointmentInput, Provider } from '../types';
import { listProviders } from './providerService';
import { delay, newId, readCollection, writeCollection } from './storage';

const APPOINTMENTS_KEY = 'appointments';

function clean(input: AppointmentInput): AppointmentInput {
  return {
    petId: input.petId.trim(),
    providerId: input.providerId.trim(),
    date: input.date.trim(),
    time: input.time.trim(),
    notes: input.notes?.trim() || undefined,
  };
}

/** Proveedores disponibles para agendar (el catálogo vive en providerService, RF03). */
export function listProvidersForBooking(): Promise<Provider[]> {
  return listProviders();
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