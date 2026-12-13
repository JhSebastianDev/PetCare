/* =========================================================
   Servicio de autenticación (RF01)
   - Registro e inicio de sesión con correo y contraseña.
   - Roles: Dueño de Mascota / Proveedor.
   - Contraseñas guardadas como hash SHA-256 con sal (RNF01).
   - Sesión mediante token aleatorio.
   ========================================================= */
import type { Role, User } from '../types';
import { delay, newId, readCollection, readValue, removeValue, writeCollection, writeValue } from './storage';

interface StoredUser extends User {
  passwordHash: string;
  salt: string;
}

interface Session {
  token: string;
  userId: string;
  createdAt: string;
}

const USERS_KEY = 'users';
const SESSION_KEY = 'session';

export class AuthError extends Error {}

export interface RegisterInput {
  role: Role;
  name: string;
  email: string;
  password: string;
}

async function hashPassword(password: string, salt: string): Promise<string> {
  const data = new TextEncoder().encode(`${salt}:${password}`);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}

function toPublicUser({ passwordHash: _hash, salt: _salt, ...user }: StoredUser): User {
  return user;
}

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

/** Cuentas de demostración para las pruebas y el video. */
export const DEMO_ACCOUNTS = [
  { role: 'owner' as Role, name: 'Camila Rodríguez', email: 'camila@petcare.com', password: 'petcare123' },
  { role: 'provider' as Role, name: 'Carlos Gómez', email: 'carlos@petcare.com', password: 'petcare123' },
];

let seeding: Promise<void> | null = null;

/** Crea las cuentas de demostración la primera vez que se abre la app. */
export function ensureSeedUsers(): Promise<void> {
  seeding ??= (async () => {
    const users = readCollection<StoredUser>(USERS_KEY);
    let changed = false;
    for (const demo of DEMO_ACCOUNTS) {
      if (users.some((u) => u.email === demo.email)) continue;
      const salt = newId();
      users.push({
        id: newId(),
        role: demo.role,
        name: demo.name,
        email: demo.email,
        phone: '300 123 4567',
        address: 'Bogotá, Colombia',
        createdAt: new Date().toISOString(),
        salt,
        passwordHash: await hashPassword(demo.password, salt),
      });
      changed = true;
    }
    if (changed) writeCollection(USERS_KEY, users);
  })();
  return seeding;
}

function startSession(userId: string) {
  const session: Session = { token: newId(), userId, createdAt: new Date().toISOString() };
  writeValue(SESSION_KEY, session);
}

export async function register(input: RegisterInput): Promise<User> {
  await ensureSeedUsers();
  await delay();
  const email = normalizeEmail(input.email);
  const users = readCollection<StoredUser>(USERS_KEY);
  if (users.some((u) => u.email === email)) {
    throw new AuthError('Ya existe una cuenta con este correo electrónico.');
  }
  const salt = newId();
  const user: StoredUser = {
    id: newId(),
    role: input.role,
    name: input.name.trim(),
    email,
    createdAt: new Date().toISOString(),
    salt,
    passwordHash: await hashPassword(input.password, salt),
  };
  writeCollection(USERS_KEY, [...users, user]);
  startSession(user.id);
  return toPublicUser(user);
}

export async function login(email: string, password: string): Promise<User> {
  await ensureSeedUsers();
  await delay();
  const user = readCollection<StoredUser>(USERS_KEY).find((u) => u.email === normalizeEmail(email));
  if (!user || (await hashPassword(password, user.salt)) !== user.passwordHash) {
    throw new AuthError('Correo o contraseña incorrectos.');
  }
  startSession(user.id);
  return toPublicUser(user);
}

export function logout(): void {
  removeValue(SESSION_KEY);
}

/** Usuario de la sesión activa, o null si no hay sesión. */
export function getCurrentUser(): User | null {
  const session = readValue<Session>(SESSION_KEY);
  if (!session) return null;
  const user = readCollection<StoredUser>(USERS_KEY).find((u) => u.id === session.userId);
  return user ? toPublicUser(user) : null;
}

/** Datos públicos de un usuario (para mostrar el contacto del dueño en una solicitud). */
export async function getUser(id: string): Promise<User | undefined> {
  const user = readCollection<StoredUser>(USERS_KEY).find((u) => u.id === id);
  return user && toPublicUser(user);
}

/** Actualiza los datos de contacto del usuario (bloque "Datos del Dueño"). */
export async function updateProfile(userId: string, data: Pick<User, 'name' | 'phone' | 'address'>): Promise<User> {
  await delay();
  const users = readCollection<StoredUser>(USERS_KEY);
  const index = users.findIndex((u) => u.id === userId);
  if (index === -1) throw new AuthError('Usuario no encontrado.');
  users[index] = { ...users[index], name: data.name.trim(), phone: data.phone?.trim(), address: data.address?.trim() };
  writeCollection(USERS_KEY, users);
  return toPublicUser(users[index]);
}
