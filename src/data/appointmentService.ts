/* =========================================================
   Servicio de citas / reservas (RF04, HU1 · RF05, HU2)
   Persistencia local en localStorage con estado inicial 'pendiente'.
   El proveedor cambia el estado según la máquina de estados.
   ========================================================= */
import type { Appointment, AppointmentInput, AppointmentStatus, Pet, Provider, User } from '../types';
import { canTransition } from './appointmentStatus';
import { getUser } from './authService';
import { getPet } from './petService';
import { getProviderByUserId, listProviders } from './providerService';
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

function byDateTime(a: Appointment, b: Appointment): number {
  return `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`);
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
    .sort(byDateTime);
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

/** Solicitud recibida por un proveedor, con los datos de la mascota y su dueño. */
export interface AppointmentRequest {
  appointment: Appointment;
  pet?: Pet;
  owner?: User;
}

/** Lista las solicitudes de un proveedor ordenadas por fecha y hora (RF05). */
export async function listRequestsByProvider(providerId: string): Promise<AppointmentRequest[]> {
  await delay();
  const appointments = readCollection<Appointment>(APPOINTMENTS_KEY)
    .filter((a) => a.providerId === providerId)
    .sort(byDateTime);
  return Promise.all(
    appointments.map(async (appointment) => ({
      appointment,
      pet: await getPet(appointment.petId),
      owner: await getUser(appointment.ownerId),
    })),
  );
}

/**
 * Cambia el estado de una cita (RF05 - HU2). Solo puede hacerlo el
 * proveedor que la recibió, respetando la máquina de estados y sin
 * confirmar dos citas en la misma fecha y hora.
 */
export async function updateAppointmentStatus(
  providerUserId: string,
  appointmentId: string,
  status: AppointmentStatus,
): Promise<Appointment> {
  const provider = await getProviderByUserId(providerUserId);
  await delay();

  const appointments = readCollection<Appointment>(APPOINTMENTS_KEY);
  const index = appointments.findIndex((a) => a.id === appointmentId);
  if (index === -1) throw new Error('Cita no encontrada.');

  const current = appointments[index];
  if (!provider || current.providerId !== provider.id) {
    throw new Error('No tienes permiso para gestionar esta cita.');
  }
  if (!canTransition(current.status, status)) {
    throw new Error(`Una cita ${current.status} no puede pasar a ${status}.`);
  }
  const hasConflict = appointments.some(
    (a) =>
      a.id !== current.id &&
      a.providerId === current.providerId &&
      a.status === 'confirmada' &&
      a.date === current.date &&
      a.time === current.time,
  );
  if (status === 'confirmada' && hasConflict) {
    throw new Error('Ya tienes una cita confirmada en esa fecha y hora.');
  }

  appointments[index] = { ...current, status };
  writeCollection(APPOINTMENTS_KEY, appointments);
  return appointments[index];
}
