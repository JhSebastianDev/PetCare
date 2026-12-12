import { Mail, MapPin, Pencil, Phone, Save, UserRound } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useAuth } from '../context/authContextValue';
import { ROLE_LABELS } from '../types';

/** Bloque "Datos del Dueño / Proveedor": ver y editar los datos de contacto. */
export function ProfileCard() {
  const { user, updateProfile } = useAuth();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  if (!user) return null;

  const startEdit = () => {
    setName(user.name);
    setPhone(user.phone ?? '');
    setAddress(user.address ?? '');
    setError('');
    setSaved(false);
    setEditing(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Campo obligatorio');
      return;
    }
    setSaving(true);
    await updateProfile({ name, phone, address });
    setSaving(false);
    setEditing(false);
    setSaved(true);
  };

  const title = user.role === 'owner' ? 'Datos del Dueño' : 'Datos del Proveedor';

  return (
    <section className="card">
      <div className="card-header">
        <h2>{title}</h2>
        {!editing && (
          <button type="button" className="btn btn-secondary btn-sm" onClick={startEdit}>
            <Pencil size={16} /> Editar
          </button>
        )}
      </div>

      {saved && !editing && <div className="alert alert-success">Datos actualizados correctamente.</div>}

      {editing ? (
        <form className="form-stack" onSubmit={handleSubmit} noValidate>
          <div className="form-grid">
            <div className="field">
              <label htmlFor="pf-name">Nombre completo</label>
              <input id="pf-name" className={`input ${error ? 'invalid' : ''}`} value={name} onChange={(e) => setName(e.target.value)} />
              {error && <span className="error">{error}</span>}
            </div>
            <div className="field">
              <label htmlFor="pf-phone">Teléfono</label>
              <input id="pf-phone" type="tel" className="input" placeholder="300 000 0000" value={phone} onChange={(e) => setPhone(e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="pf-address">Dirección</label>
              <input id="pf-address" className="input" placeholder="Barrio, ciudad" value={address} onChange={(e) => setAddress(e.target.value)} />
            </div>
          </div>
          <div className="form-actions">
            <button type="button" className="btn btn-ghost" onClick={() => setEditing(false)}>Cancelar</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              <Save size={18} /> {saving ? 'Guardando…' : 'Guardar cambios'}
            </button>
          </div>
        </form>
      ) : (
        <div className="profile-info">
          <div className="avatar" aria-hidden="true">{user.name.charAt(0).toUpperCase()}</div>
          <ul className="info-list">
            <li><UserRound size={18} /> <strong>{user.name}</strong> <span className="chip">{ROLE_LABELS[user.role]}</span></li>
            <li><Mail size={18} /> {user.email}</li>
            <li><Phone size={18} /> {user.phone || <span className="muted">Sin teléfono</span>}</li>
            <li><MapPin size={18} /> {user.address || <span className="muted">Sin dirección</span>}</li>
          </ul>
        </div>
      )}
    </section>
  );
}
