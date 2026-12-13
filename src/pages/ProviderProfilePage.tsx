import { ArrowLeft, BadgeCheck, CalendarPlus, Check, Clock, MapPin, MessageCircle, SearchX } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CATEGORY_ICONS } from '../components/categoryIcons';
import { StarRating } from '../components/ProviderCard';
import { formatPrice, getProvider } from '../data/providerService';
import { CATEGORY_LABELS, type Provider } from '../types';

/** Perfil detallado de un proveedor, con acceso directo a agendar (RF03 → RF04). */
export function ProviderProfilePage() {
  const { id = '' } = useParams();
  const [provider, setProvider] = useState<Provider | null | undefined>(undefined);

  useEffect(() => {
    let active = true;
    getProvider(id).then((p) => active && setProvider(p ?? null));
    return () => {
      active = false;
    };
  }, [id]);

  if (provider === undefined) {
    return (
      <div className="page">
        <p className="muted">Cargando perfil…</p>
      </div>
    );
  }

  if (provider === null) {
    return (
      <div className="page">
        <div className="card empty-state">
          <SearchX size={40} />
          <h3>Este proveedor no existe</h3>
          <Link to="/proveedores" className="btn btn-secondary">Volver a proveedores</Link>
        </div>
      </div>
    );
  }

  const Icon = CATEGORY_ICONS[provider.category];
  const whatsapp = provider.phone
    ? `https://wa.me/${provider.phone}?text=${encodeURIComponent(`Hola, te encontré en PetCare y quiero información sobre ${provider.name}.`)}`
    : null;

  return (
    <div className="page">
      <Link to="/proveedores" className="back-link">
        <ArrowLeft size={18} /> Volver a proveedores
      </Link>

      <section className="card profile-hero">
        <span className={`provider-avatar provider-avatar-lg cat-${provider.category}`}>
          <Icon size={36} />
        </span>
        <div className="profile-hero-info">
          <h1>{provider.name}</h1>
          <div className="provider-meta">
            <span className="chip">{CATEGORY_LABELS[provider.category]}</span>
            {provider.verified && (
              <span className="chip chip-success">
                <BadgeCheck size={14} /> Verificado
              </span>
            )}
          </div>
          <StarRating rating={provider.rating} reviewCount={provider.reviewCount} />
        </div>
        <div className="profile-hero-actions">
          <p className="provider-price">
            {formatPrice(provider.price)} <span className="small muted">/ servicio</span>
          </p>
          <Link to={`/agendar?providerId=${provider.id}`} className="btn btn-primary">
            <CalendarPlus size={18} /> Agendar Servicio
          </Link>
          {whatsapp && (
            <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="btn btn-secondary">
              <MessageCircle size={18} /> Contactar
            </a>
          )}
        </div>
      </section>

      <div className="grid grid-2">
        <section className="card">
          <h2>Sobre el servicio</h2>
          <p className="profile-text">{provider.description}</p>
          {provider.services && provider.services.length > 0 && (
            <ul className="service-list">
              {provider.services.map((s) => (
                <li key={s}>
                  <Check size={16} /> {s}
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card">
          <h2>Ubicación y horario</h2>
          <ul className="info-list profile-text">
            <li><MapPin size={18} /> {provider.location}</li>
            {provider.schedule && <li><Clock size={18} /> {provider.schedule}</li>}
          </ul>
          <p className="small muted profile-text">
            Los pagos se acuerdan directamente con el proveedor. PetCare gestiona la reserva y su seguimiento.
          </p>
        </section>
      </div>
    </div>
  );
}
