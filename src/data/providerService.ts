/* =========================================================
   Servicio de proveedores / catálogo (RF03)
   - Listado centralizado de proveedores con filtros por
     búsqueda, categoría, precio máximo y orden.
   - Un proveedor puede estar ligado a una cuenta con rol
     "provider" mediante `userId` (lo usa el panel de solicitudes).
   ========================================================= */
import type { Provider, ServiceCategory, User } from '../types';
import { ensureSeedUsers } from './authService';
import { delay, readCollection, writeCollection } from './storage';

const PROVIDERS_KEY = 'providers';
const USERS_KEY = 'users';

/** Proveedor de la cuenta demo carlos@petcare.com. */
const DEMO_PROVIDER_EMAIL = 'carlos@petcare.com';
const DEMO_PROVIDER_ID = 'prov-walk-1';

const DEFAULT_PROVIDERS: Provider[] = [
  {
    id: 'prov-vet-1',
    name: 'Clínica Veterinaria San Bernardo',
    category: 'veterinaria',
    description: 'Consulta general, vacunación y atención de urgencias con más de 10 años de experiencia.',
    price: 65000,
    rating: 4.8,
    reviewCount: 124,
    location: 'Bogotá - Chapinero',
    verified: true,
    phone: '573001112233',
    schedule: 'Lun a Sáb · 7:00 a 19:00',
    services: ['Consulta general', 'Vacunación', 'Urgencias', 'Desparasitación'],
  },
  {
    id: 'prov-vet-2',
    name: 'Hospital Veterinario PetSalud',
    category: 'veterinaria',
    description: 'Especialistas en medicina interna, diagnóstico por imágenes y cirugía.',
    price: 80000,
    rating: 4.9,
    reviewCount: 211,
    location: 'Bogotá - Usaquén',
    verified: true,
    phone: '573002223344',
    schedule: 'Todos los días · 24 horas',
    services: ['Medicina interna', 'Rayos X y ecografía', 'Cirugía', 'Hospitalización'],
  },
  {
    id: 'prov-groom-1',
    name: 'Estética Canina Huellas',
    category: 'peluqueria',
    description: 'Baño medicado, corte de raza y cuidado de uñas con productos hipoalergénicos.',
    price: 45000,
    rating: 4.7,
    reviewCount: 89,
    location: 'Bogotá - Engativá',
    verified: true,
    phone: '573003334455',
    schedule: 'Mar a Dom · 9:00 a 18:00',
    services: ['Baño medicado', 'Corte de raza', 'Corte de uñas', 'Limpieza de oídos'],
  },
  {
    id: DEMO_PROVIDER_ID,
    name: 'Carlos Gómez · Paseador',
    category: 'paseo',
    description: 'Paseador canino y cuidador independiente. Paseos individuales o en grupos pequeños por parques cercanos.',
    price: 20000,
    rating: 4.6,
    reviewCount: 57,
    location: 'Bogotá - Suba',
    verified: true,
    phone: '573001234567',
    schedule: 'Lun a Vie · 6:00 a 18:00',
    services: ['Paseo de 1 hora', 'Paseo grupal', 'Cuidado a domicilio'],
  },
  {
    id: 'prov-walk-2',
    name: 'Patitas al Parque',
    category: 'paseo',
    description: 'Paseos con seguimiento y reporte fotográfico al terminar cada recorrido.',
    price: 25000,
    rating: 4.4,
    reviewCount: 33,
    location: 'Bogotá - Teusaquillo',
    verified: false,
    phone: '573004445566',
    schedule: 'Lun a Sáb · 7:00 a 17:00',
    services: ['Paseo de 1 hora', 'Paseo de 30 minutos'],
  },
  {
    id: 'prov-day-1',
    name: 'Guardería Canina Mundo Peludo',
    category: 'guarderia',
    description: 'Guardería diurna con zonas verdes, juegos supervisados y alimentación incluida.',
    price: 55000,
    rating: 4.8,
    reviewCount: 102,
    location: 'Chía - Cundinamarca',
    verified: true,
    phone: '573005556677',
    schedule: 'Lun a Vie · 7:00 a 19:00',
    services: ['Guardería por día', 'Transporte', 'Adiestramiento básico'],
  },
  {
    id: 'prov-groom-2',
    name: 'Spa Felino Michis',
    category: 'peluqueria',
    description: 'Estética especializada en gatos, en un ambiente tranquilo y libre de perros.',
    price: 50000,
    rating: 4.5,
    reviewCount: 41,
    location: 'Bogotá - Kennedy',
    verified: false,
    phone: '573006667788',
    schedule: 'Mar a Sáb · 10:00 a 18:00',
    services: ['Baño para gatos', 'Deslanado', 'Corte de uñas'],
  },
];

let seeding: Promise<void> | null = null;

/**
 * Crea el catálogo base la primera vez y completa los proveedores
 * que falten, sin borrar los datos ya guardados. También liga el
 * proveedor demo con la cuenta de Carlos.
 */
function ensureSeedProviders(): Promise<void> {
  seeding ??= (async () => {
    await ensureSeedUsers();
    const carlos = readCollection<User>(USERS_KEY).find((u) => u.email === DEMO_PROVIDER_EMAIL);
    const stored = readCollection<Provider>(PROVIDERS_KEY);

    const merged = DEFAULT_PROVIDERS.map((def) => {
      const existing = stored.find((p) => p.id === def.id);
      return { ...def, ...existing };
    });
    const extra = stored.filter((p) => !DEFAULT_PROVIDERS.some((def) => def.id === p.id));
    const all = [...merged, ...extra].map((p) =>
      p.id === DEMO_PROVIDER_ID && carlos && !p.userId ? { ...p, userId: carlos.id } : p,
    );

    writeCollection(PROVIDERS_KEY, all);
  })();
  return seeding;
}

export type ProviderSort = 'rating' | 'price-asc' | 'price-desc';

export interface ProviderFilters {
  query?: string;
  category?: ServiceCategory | 'todas';
  maxPrice?: number;
  sort?: ProviderSort;
}

/** Quita tildes y pasa a minúsculas para comparar textos. */
function normalize(text: string): string {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

/** Lista proveedores aplicando filtros (RF03). */
export async function listProviders(filters: ProviderFilters = {}): Promise<Provider[]> {
  await ensureSeedProviders();
  await delay(150);
  const { query = '', category = 'todas', maxPrice, sort = 'rating' } = filters;
  const q = normalize(query.trim());

  const result = readCollection<Provider>(PROVIDERS_KEY).filter((p) => {
    if (category !== 'todas' && p.category !== category) return false;
    if (maxPrice && p.price > maxPrice) return false;
    if (!q) return true;
    const haystack = normalize([p.name, p.description, p.location, ...(p.services ?? [])].join(' '));
    return haystack.includes(q);
  });

  return result.sort((a, b) => {
    if (sort === 'price-asc') return a.price - b.price;
    if (sort === 'price-desc') return b.price - a.price;
    return b.rating - a.rating;
  });
}

/** Proveedores mejor calificados para la sección "Destacados" del inicio. */
export async function listFeaturedProviders(limit = 3): Promise<Provider[]> {
  const all = await listProviders({ sort: 'rating' });
  return all.filter((p) => p.verified).slice(0, limit);
}

export async function getProvider(id: string): Promise<Provider | undefined> {
  await ensureSeedProviders();
  await delay(100);
  return readCollection<Provider>(PROVIDERS_KEY).find((p) => p.id === id);
}

/** Perfil de proveedor ligado a una cuenta con rol "provider" (para el panel de solicitudes). */
export async function getProviderByUserId(userId: string): Promise<Provider | undefined> {
  await ensureSeedProviders();
  return readCollection<Provider>(PROVIDERS_KEY).find((p) => p.userId === userId);
}

/** Formatea un precio en pesos colombianos. */
export function formatPrice(value: number): string {
  return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(value);
}
