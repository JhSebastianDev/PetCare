import { Lock, Mail } from 'lucide-react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Logo } from '../components/ui';

export function LoginPage() {
  const navigate = useNavigate();

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    // TODO: conectar con la API de autenticación
    navigate('/');
  };

  return (
    <div className="auth">
      <section className="auth-hero">
        <Logo to="/login" />
        <div className="auth-hero-content">
          <h1>Todo lo que tu mascota necesita en un solo lugar</h1>
        </div>
      </section>

      <section className="auth-panel">
        <form className="card auth-card form-stack" onSubmit={handleSubmit}>
          <div>
            <h2>Iniciar sesión</h2>
            <p className="muted">Bienvenido a PetCare</p>
          </div>

          <div className="field">
            <label htmlFor="email">Correo electrónico</label>
            <div className="input-icon">
              <Mail size={18} />
              <input id="email" type="email" className="input" placeholder="tu@correo.com" />
            </div>
          </div>

          <div className="field">
            <label htmlFor="password">Contraseña</label>
            <div className="input-icon">
              <Lock size={18} />
              <input id="password" type="password" className="input" placeholder="••••••••" />
            </div>
          </div>

          <a href="#" className="small" style={{ alignSelf: 'flex-end' }}>¿Olvidaste tu contraseña?</a>

          <button type="submit" className="btn btn-primary btn-block">Entrar</button>

          <p className="small" style={{ textAlign: 'center' }}>
            ¿No tienes cuenta? <a href="#"><strong>Crear cuenta nueva</strong></a>
          </p>
        </form>
      </section>
    </div>
  );
}
