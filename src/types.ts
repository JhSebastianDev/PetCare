/* =========================================================
   PetCare — Modelo de datos compartido (contrato del equipo)
   Todas las funcionalidades usan estos tipos. Si cambias uno,
   avisa al equipo porque afecta a las demás ramas.
   ========================================================= */

/** Roles del sistema (RF01). */
export type Role = 'owner' | 'provider';

export const ROLE_LABELS: Record<Role, string> = {
  owner: 'Dueño de Mascota',
  provider: 'Proveedor',
};

/** Usuario registrado. La contraseña nunca se guarda en texto plano (RNF01). */
export interface User {
  id: string;
  role: Role;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  createdAt: string;
}

/** Ficha técnica de una mascota (RF02). */
export type Species = 'perro' | 'gato' | 'otro';

export const SPECIES_LABELS: Record<Species, string> = {
  perro: 'Perro',
  gato: 'Gato',
  otro: 'Otro',
};

export interface Pet {
  id: string;
  ownerId: string;
  name: string;
  species: Species;
  breed: string;
  age: number;
  medicalNotes: string;
  createdAt: string;
}

/** Datos para crear o editar una mascota (sin campos generados por el sistema). */
export type PetInput = Pick<Pet, 'name' | 'species' | 'breed' | 'age' | 'medicalNotes'>;

/* ---------- Tipos para las demás funcionalidades ---------- */

/** Categorías del catálogo (RF03). */
export type ServiceCategory = 'veterinaria' | 'paseo' | 'peluqueria' | 'guarderia';

export const CATEGORY_LABELS: Record<ServiceCategory, string> = {
  veterinaria: 'Veterinaria',
  paseo: 'Paseo',
  peluqueria: 'Peluquería',
  guarderia: 'Guardería',
};

/** Proveedor de servicios (RF03). */
export interface Provider {
  id: string;
  userId?: string;
  name: string;
  category: ServiceCategory;
  description: string;
  price: number;
  rating: number;
  location: string;
  verified: boolean;
  /** Número de reseñas que respaldan la calificación. */
  reviewCount?: number;
  /** Teléfono de contacto (botón "Contactar" por WhatsApp). */
  phone?: string;
  /** Horario de atención, ej. "Lun a Sáb · 8:00 a 18:00". */
  schedule?: string;
  /** Servicios que ofrece. */
  services?: string[];
}

/** Máquina de estados de una cita (RF05). */
export type AppointmentStatus = 'pendiente' | 'confirmada' | 'rechazada' | 'finalizada';

/** Cita o solicitud de reserva (RF04). */
export interface Appointment {
  id: string;
  ownerId: string;
  petId: string;
  providerId: string;
  date: string; // AAAA-MM-DD
  time: string; // HH:mm
  notes?: string;
  status: AppointmentStatus;
  createdAt: string;
}

/** Datos para agendar una cita (sin campos generados por el sistema). */
export type AppointmentInput = Pick<Appointment, 'petId' | 'providerId' | 'date' | 'time' | 'notes'>;
