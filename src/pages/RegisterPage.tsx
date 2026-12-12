import { Briefcase, CircleAlert, Lock, Mail, PawPrint, User } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Logo } from '../components/ui';
import { useAuth } from '../context/authContextValue';
import type { Role } from '../types';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD = 6;

type Field = 'role' | 'name' | 'email' | 'password' | 'confirm';
type Errors = Partial<Record<Field, string>>;

const ROLE_OPTIONS: { value: Role; title: string; text: string; icon: typeof PawPrint }[] = [
  { value: 'owner', title: 'Dueño de Mascota', text: 'Busco servicios para mi mascota', icon: PawPrint },
  { value: 'provider', title: 'Soy Proveedor', text: 'Ofrezco servicios para mascotas', icon: Briefcase },
];

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [role, setRole] = useState<Role | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);

  const validate = (): Errors => {
    const e: Errors = {};
    if (!role) e.role = 'Selecciona cómo usarás PetCare';
    if (!name.trim()) e.name = 'Campo obligatorio';
    if (!email.trim()) e.email = 'Campo obligatorio';
    else if (!EMAIL_RE.test(email.trim())) e.email = 'Ingresa un correo válido';
    if (!password) e.password = 'Campo obligatorio';
    else if (password.length < MIN_PASSWORD) e.password = `Mínimo ${MIN_PASSWORD} caracteres`;
    if (confirm !== password) e.confirm = 'Las contraseñas no coinciden';
    return e;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0 || !role) return;

    setFormError('');
    setLoading(true);
    try {
      const user = await register({ role, name, email, password });
      // El dueño empieza registrando su primera mascota; el proveedor va a su inicio.
      navigate(user.role === 'owner' ? '/mascotas' : '/', { replace: true });
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'No fue posible crear la cuenta.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth">
      <section className="auth-hero">
        <Logo to="/login" />
        <div className="auth-hero-content">
          <h1>Únete a la comunidad PetCare</h1>
          <p className="auth-hero-text">Crea tu cuenta en menos de un minuto.</p>
        </div>
      </section>

      <section className="auth-panel">
        <form className="card auth-card form-stack" onSubmit={handleSubmit} noValidate>
          <div>
            <h2>Crear cuenta</h2>
            <p className="muted">¿Cómo vas a usar PetCare?</p>
          </div>

          {formError && (
            <div className="alert alert-error" role="alert">
              <CircleAlert size={18} /> {formError}
            </div>
          )}

          <div className="field">
            <div className="role-options" role="radiogroup" aria-label="Tipo de cuenta">
              {ROLE_OPTIONS.map(({ value, title, text, icon: Icon }) => (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={role === value}
                  className={`role-option ${role === value ? 'selected' : ''}`}
                  onClick={() => setRole(value)}
                >
                  <Icon size={26} />
                  <strong>{title}</strong>
                  <span className="small muted">{text}</span>
                </button>
              ))}
            </div>
            {errors.role && <span className="error">{errors.role}</span>}
          </div>

          <div className="field">
            <label htmlFor="name">Nombre completo</label>
            <div className="input-icon">
              <User size={18} />
              <input
                id="name"
                autoComplete="name"
                className={`input ${errors.name ? 'invalid' : ''}`}
                placeholder="Tu nombre"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            {errors.name && <span className="error">{errors.name}</span>}
          </div>

          <div className="field">
            <label htmlFor="reg-email">Correo electrónico</label>
            <div className="input-icon">
              <Mail size={18} />
              <input
                id="reg-email"
                type="email"
                autoComplete="email"
                className={`input ${errors.email ? 'invalid' : ''}`}
                placeholder="tu@correo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            {errors.email && <span className="error">{errors.email}</span>}
          </div>

          <div className="form-grid">
            <div className="field">
              <label htmlFor="reg-password">Contraseña</label>
              <div className="input-icon">
                <Lock size={18} />
                <input
                  id="reg-password"
                  type="password"
                  autoComplete="new-password"
                  className={`input ${errors.password ? 'invalid' : ''}`}
                  placeholder="Mínimo 6 caracteres"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              {errors.password && <span className="error">{errors.password}</span>}
            </div>

            <div className="field">
              <label htmlFor="reg-confirm">Confirmar contraseña</label>
              <div className="input-icon">
                <Lock size={18} />
                <input
                  id="reg-confirm"
                  type="password"
                  autoComplete="new-password"
                  className={`input ${errors.confirm ? 'invalid' : ''}`}
                  placeholder="Repite la contraseña"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                />
              </div>
              {errors.confirm && <span className="error">{errors.confirm}</span>}
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
            {loading ? 'Creando cuenta…' : 'Crear cuenta'}
          </button>

          <p className="small" style={{ textAlign: 'center' }}>
            ¿Ya tienes cuenta? <Link to="/login"><strong>Inicia sesión</strong></Link>
          </p>
        </form>
      </section>
    </div>
  );
}
