/* =========================================================
   Persistencia local (localStorage)
   Capa mínima de almacenamiento para el MVP. Los servicios
   (authService, petService, ...) la usan y exponen funciones
   async, así se puede cambiar por una API real sin tocar las
   pantallas.
   ========================================================= */

const PREFIX = 'petcare:';

export function readCollection<T>(key: string): T[] {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    return raw ? (JSON.parse(raw) as T[]) : [];
  } catch {
    return [];
  }
}

export function writeCollection<T>(key: string, items: T[]): void {
  localStorage.setItem(PREFIX + key, JSON.stringify(items));
}

export function readValue<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function writeValue<T>(key: string, value: T): void {
  localStorage.setItem(PREFIX + key, JSON.stringify(value));
}

export function removeValue(key: string): void {
  localStorage.removeItem(PREFIX + key);
}

export function newId(): string {
  return crypto.randomUUID();
}

/** Simula la latencia de red para que la interfaz muestre estados de carga. */
export function delay(ms = 250): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
