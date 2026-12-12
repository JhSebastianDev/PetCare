/* =========================================================
   Servicio de mascotas (RF02)
   Crear, listar, editar y eliminar fichas técnicas.
   ========================================================= */
import type { Pet, PetInput } from '../types';
import { delay, newId, readCollection, writeCollection } from './storage';

const PETS_KEY = 'pets';

function clean(input: PetInput): PetInput {
  return {
    name: input.name.trim(),
    species: input.species,
    breed: input.breed.trim(),
    age: Number(input.age),
    medicalNotes: input.medicalNotes.trim(),
  };
}

export async function listPets(ownerId: string): Promise<Pet[]> {
  await delay();
  return readCollection<Pet>(PETS_KEY)
    .filter((p) => p.ownerId === ownerId)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

export async function getPet(id: string): Promise<Pet | undefined> {
  return readCollection<Pet>(PETS_KEY).find((p) => p.id === id);
}

export async function createPet(ownerId: string, input: PetInput): Promise<Pet> {
  await delay();
  const pet: Pet = { id: newId(), ownerId, createdAt: new Date().toISOString(), ...clean(input) };
  writeCollection(PETS_KEY, [...readCollection<Pet>(PETS_KEY), pet]);
  return pet;
}

export async function updatePet(id: string, input: PetInput): Promise<Pet> {
  await delay();
  const pets = readCollection<Pet>(PETS_KEY);
  const index = pets.findIndex((p) => p.id === id);
  if (index === -1) throw new Error('Mascota no encontrada.');
  pets[index] = { ...pets[index], ...clean(input) };
  writeCollection(PETS_KEY, pets);
  return pets[index];
}

export async function deletePet(id: string): Promise<void> {
  await delay();
  writeCollection(
    PETS_KEY,
    readCollection<Pet>(PETS_KEY).filter((p) => p.id !== id),
  );
}
