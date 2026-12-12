import { Cat, Dog, HeartPulse, PawPrint, Pencil, Plus, Trash2, TriangleAlert } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Modal } from '../components/Modal';
import { PetForm } from '../components/PetForm';
import { ProfileCard } from '../components/ProfileCard';
import { PageHeader } from '../components/ui';
import { useAuth } from '../context/authContextValue';
import { createPet, deletePet, listPets, updatePet } from '../data/petService';
import { SPECIES_LABELS, type Pet, type PetInput } from '../types';

const SPECIES_ICON = { perro: Dog, gato: Cat, otro: PawPrint };

type Dialog = { type: 'create' } | { type: 'edit'; pet: Pet } | { type: 'delete'; pet: Pet } | null;

export function PetsPage() {
  const { user } = useAuth();
  const [pets, setPets] = useState<Pet[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialog, setDialog] = useState<Dialog>(null);
  const [message, setMessage] = useState('');
  const [deleting, setDeleting] = useState(false);

  const refresh = useCallback(async () => {
    if (!user) return;
    setPets(await listPets(user.id));
  }, [user]);

  useEffect(() => {
    if (!user) return;
    let active = true;
    listPets(user.id).then((list) => {
      if (!active) return;
      setPets(list);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [user]);

  const close = useCallback(() => setDialog(null), []);

  const notify = (text: string) => {
    setMessage(text);
    window.setTimeout(() => setMessage(''), 3500);
  };

  const handleCreate = async (data: PetInput) => {
    if (!user) return;
    await createPet(user.id, data);
    await refresh();
    close();
    notify(`${data.name} fue agregado a tus mascotas.`);
  };

  const handleUpdate = (pet: Pet) => async (data: PetInput) => {
    await updatePet(pet.id, data);
    await refresh();
    close();
    notify(`La ficha de ${data.name} se actualizó.`);
  };

  const handleDelete = async (pet: Pet) => {
    setDeleting(true);
    await deletePet(pet.id);
    await refresh();
    setDeleting(false);
    close();
    notify(`${pet.name} fue eliminado.`);
  };

  return (
    <div className="page">
      <PageHeader title="Mi Perfil y Mascotas" subtitle="Datos del dueño y fichas de tus mascotas" />

      <ProfileCard />

      <div className="section-header">
        <h2>Mis Mascotas {pets.length > 0 && <span className="count-badge">{pets.length}</span>}</h2>
        <button type="button" className="btn btn-primary" onClick={() => setDialog({ type: 'create' })}>
          <Plus size={18} /> Agregar mascota
        </button>
      </div>

      {message && <div className="alert alert-success" role="status">{message}</div>}

      {loading ? (
        <p className="muted">Cargando mascotas…</p>
      ) : pets.length === 0 ? (
        <div className="card empty-state">
          <PawPrint size={40} />
          <h3>Aún no tienes mascotas registradas</h3>
          <p className="muted">Agrega la ficha de tu mascota para poder agendar servicios para ella.</p>
          <button type="button" className="btn btn-primary" onClick={() => setDialog({ type: 'create' })}>
            <Plus size={18} /> Agregar mi primera mascota
          </button>
        </div>
      ) : (
        <div className="grid grid-2">
          {pets.map((pet) => {
            const Icon = SPECIES_ICON[pet.species];
            return (
              <article key={pet.id} className="card pet-card">
                <div className="pet-card-head">
                  <span className="pet-avatar"><Icon size={26} /></span>
                  <div className="pet-card-title">
                    <h3>{pet.name}</h3>
                    <p className="small muted">
                      {SPECIES_LABELS[pet.species]} · {pet.breed} · {pet.age} {pet.age === 1 ? 'año' : 'años'}
                    </p>
                  </div>
                  <div className="pet-card-actions">
                    <button type="button" className="icon-btn icon-btn-muted" aria-label={`Editar ${pet.name}`} onClick={() => setDialog({ type: 'edit', pet })}>
                      <Pencil size={18} />
                    </button>
                    <button type="button" className="icon-btn icon-btn-danger" aria-label={`Eliminar ${pet.name}`} onClick={() => setDialog({ type: 'delete', pet })}>
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
                <div className="medical-notes">
                  <strong><HeartPulse size={16} /> Notas Médicas</strong>
                  <p>{pet.medicalNotes || 'Sin notas registradas.'}</p>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {dialog?.type === 'create' && (
        <Modal title="Agregar mascota" onClose={close}>
          <PetForm submitLabel="Guardar mascota" onSubmit={handleCreate} onCancel={close} />
        </Modal>
      )}

      {dialog?.type === 'edit' && (
        <Modal title={`Editar a ${dialog.pet.name}`} onClose={close}>
          <PetForm initial={dialog.pet} submitLabel="Guardar cambios" onSubmit={handleUpdate(dialog.pet)} onCancel={close} />
        </Modal>
      )}

      {dialog?.type === 'delete' && (
        <Modal title="Eliminar mascota" onClose={close}>
          <div className="form-stack">
            <div className="alert alert-error">
              <TriangleAlert size={18} />
              ¿Seguro que quieres eliminar la ficha de <strong>{dialog.pet.name}</strong>? Esta acción no se puede deshacer.
            </div>
            <div className="form-actions">
              <button type="button" className="btn btn-ghost" onClick={close}>Cancelar</button>
              <button type="button" className="btn btn-danger" disabled={deleting} onClick={() => handleDelete(dialog.pet)}>
                <Trash2 size={18} /> {deleting ? 'Eliminando…' : 'Eliminar'}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
