/* =========================================================
   Máquina de estados de una cita (RF05, HU2)

     pendiente ──> confirmada ──> finalizada
         └───────> rechazada

   "rechazada" y "finalizada" son estados finales.
   ========================================================= */
import type { AppointmentStatus } from '../types';

const TRANSITIONS: Record<AppointmentStatus, readonly AppointmentStatus[]> = {
  pendiente: ['confirmada', 'rechazada'],
  confirmada: ['finalizada'],
  rechazada: [],
  finalizada: [],
};

/** Indica si una cita puede pasar de un estado a otro. */
export function canTransition(from: AppointmentStatus, to: AppointmentStatus): boolean {
  return TRANSITIONS[from].includes(to);
}

/** Indica si la cita ya terminó su ciclo y no admite más cambios. */
export function isFinalStatus(status: AppointmentStatus): boolean {
  return TRANSITIONS[status].length === 0;
}
