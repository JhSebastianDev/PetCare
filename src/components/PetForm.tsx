import { useState, type FormEvent } from 'react';
import { SPECIES_LABELS, type PetInput, type Species } from '../types';

type Errors = Partial<Record<keyof PetInput, string>>;

const EMPTY: PetInput = { name: '', species: 'perro', breed: '', age: 0, medicalNotes: '' };

/** Formulario para crear o editar la ficha de una mascota (RF02). */
export function PetForm({
  initial,
  submitLabel,
  onSubmit,
  onCancel,
}: {
  initial?: PetInput;
  submitLabel: string;
  onSubmit: (data: PetInput) => Promise<void>;
  onCancel: () => void;
}) {
  const [data, setData] = useState<PetInput>(initial ?? EMPTY);
  const [age, setAge] = useState(initial ? String(initial.age) : '');
  const [errors, setErrors] = useState<Errors>({});
  const [saving, setSaving] = useState(false);

  const set = <K extends keyof PetInput>(key: K, value: PetInput[K]) => setData((d) => ({ ...d, [key]: value }));

  const validate = (): Errors => {
    const e: Errors = {};
    if (!data.name.trim()) e.name = 'Campo obligatorio';
    if (!data.breed.trim()) e.breed = 'Campo obligatorio';
    const n = Number(age);
    if (age.trim() === '') e.age = 'Campo obligatorio';
    else if (!Number.isFinite(n) || n < 0 || n > 40) e.age = 'Ingresa una edad entre 0 y 40 años';
    return e;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    setSaving(true);
    try {
      await onSubmit({ ...data, age: Number(age) });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="form-stack" onSubmit={handleSubmit} noValidate>
      <div className="form-grid">
        <div className="field">
          <label htmlFor="pet-name">Nombre</label>
          <input id="pet-name" className={`input ${errors.name ? 'invalid' : ''}`} placeholder="Ej. Max" value={data.name} onChange={(e) => set('name', e.target.value)} autoFocus />
          {errors.name && <span className="error">{errors.name}</span>}
        </div>
        <div className="field">
          <label htmlFor="pet-species">Especie</label>
          <select id="pet-species" className="select" value={data.species} onChange={(e) => set('species', e.target.value as Species)}>
            {Object.entries(SPECIES_LABELS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="pet-breed">Raza</label>
          <input id="pet-breed" className={`input ${errors.breed ? 'invalid' : ''}`} placeholder="Ej. Golden Retriever" value={data.breed} onChange={(e) => set('breed', e.target.value)} />
          {errors.breed && <span className="error">{errors.breed}</span>}
        </div>
        <div className="field">
          <label htmlFor="pet-age">Edad (años)</label>
          <input id="pet-age" type="number" min={0} max={40} inputMode="numeric" className={`input ${errors.age ? 'invalid' : ''}`} placeholder="Ej. 3" value={age} onChange={(e) => setAge(e.target.value)} />
          {errors.age && <span className="error">{errors.age}</span>}
        </div>
      </div>
      <div className="field">
        <label htmlFor="pet-notes">Notas médicas <span className="muted">(opcional)</span></label>
        <textarea id="pet-notes" className="textarea" placeholder="Alergias, vacunas, medicamentos, cuidados especiales…" value={data.medicalNotes} onChange={(e) => set('medicalNotes', e.target.value)} />
      </div>
      <div className="form-actions">
        <button type="button" className="btn btn-ghost" onClick={onCancel}>Cancelar</button>
        <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Guardando…' : submitLabel}</button>
      </div>
    </form>
  );
}
