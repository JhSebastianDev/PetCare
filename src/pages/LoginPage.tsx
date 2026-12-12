import { CircleAlert, Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Logo } from '../components/ui';
import { useAuth } from '../context/authContextValue';
import { DEMO_ACCOUNTS } from '../data/authService';
import { ROLE_LABELS } from '../types';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Errors = { email?: string; password?: string };

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState('');
  const [info, setInfo] = useState('');
  const [loading, setLoading] = useState(false);

  const validate = (): Errors => {
    const e: Errors = {};
    if (!email.trim()) e.email = 'Campo obligatorio';
    else if (!EMAIL_RE.test(email.trim())) e.email = 'Ingresa un correo válido';
    if (!password) e.password = 'Campo obligatorio';
    return e;
  };

  const doLogin = async (mail: string, pass: string) => {
    setFormError('');
    setLoading(true);
    try {
      await login(mail, pass);
      navigate(from, { replace: true });
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'No fue posible iniciar sesión.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length === 0) doLogin(email, password);
  };

  return (
    <div className="auth">
      <section className="auth-hero">
        <Logo to="/login" />
        <div className="auth-hero-content">
          <h1>Todo lo que tu mascota necesita en un solo lugar</h1>
          <p className="auth-hero-text">Encuentra veterinarios, paseadores y peluquerías de confianza y agenda en minutos.</p>
        </div>
      </section>

      <section className="auth-panel">
        <form className="card auth-card form-stack" onSubmit={handleSubmit} noValidate>
          <div>
            <h2>Iniciar sesión</h2>
            <p className="muted">Bienvenido a PetCare</p>
          </div>

          {formError && (
            <div className="alert alert-error" role="alert">
              <CircleAlert size={18} /> {formError}
            </div>
          )}
          {info && <div className="alert alert-info">{info}</div>}

          <div className="field">
            <label htmlFor="email">Correo electrónico</label>
            <div className="input-icon">
              <Mail size={18} />
              <input
                id="email"
                type="email"
                autoComplete="email"
                className={`input ${errors.email ? 'invalid' : ''}`}
                placeholder="tu@correo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-invalid={!!errors.email}
              />
            </div>
            {errors.email && <span className="error">{errors.email}</span>}
          </div>

          <div className="field">
            <label htmlFor="password">Contraseña</label>
            <div className="input-icon">
              <Lock size={18} />
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                className={`input input-with-action ${errors.password ? 'invalid' : ''}`}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                aria-invalid={!!errors.password}
              />
              <button
                type="button"
                className="input-action"
                aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                onClick={() => setShowPassword((v) => !v)}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {errors.password && <span className="error">{errors.password}</span>}
          </div>

          <button
            type="button"
            className="link-btn small"
            style={{ alignSelf: 'flex-end' }}
            onClick={() => setInfo('La recuperación de contraseña estará disponible en la siguiente versión.')}
          >
            ¿Olvidaste tu contraseña?
          </button>

          <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
            {loading ? 'Entrando…' : 'Entrar'}
          </button>

          <p className="small" style={{ textAlign: 'center' }}>
            ¿No tienes cuenta? <Link to="/registro"><strong>Crear cuenta nueva</strong></Link>
          </p>

          <div className="demo-box">
            <p className="small muted">Cuentas de prueba:</p>
            <div className="demo-actions">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.email}
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={loading}
                  onClick={() => doLogin(acc.email, acc.password)}
                >
                  Entrar como {ROLE_LABELS[acc.role]}
                </button>
              ))}
            </div>
          </div>
        </form>
      </section>
    </div>
  );
}
