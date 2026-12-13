import { BadgeCheck, MapPin, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatPrice } from '../data/providerService';
import { CATEGORY_LABELS, type Provider } from '../types';
import { CATEGORY_ICONS } from './categoryIcons';

/** Calificación en estrellas con el valor numérico al lado. */
export function StarRating({ rating, reviewCount }: { rating: number; reviewCount?: number }) {
  return (
    <span className="rating" aria-label={`Calificación ${rating} de 5`}>
      <Star size={16} className="rating-star" fill="currentColor" />
      <strong>{rating.toFixed(1)}</strong>
      {reviewCount !== undefined && <span className="muted">({reviewCount} reseñas)</span>}
    </span>
  );
}

/** Tarjeta de proveedor: perfil, calificación, tarifa, "Ver Perfil" y "Agendar Servicio". */
export function ProviderCard({ provider }: { provider: Provider }) {
  const Icon = CATEGORY_ICONS[provider.category];

  return (
    <article className="card provider-card">
      <div className="provider-card-head">
        <span className={`provider-avatar cat-${provider.category}`}>
          <Icon size={24} />
        </span>
        <div className="provider-card-title">
          <h3>{provider.name}</h3>
          <div className="provider-meta">
            <span className="chip">{CATEGORY_LABELS[provider.category]}</span>
            {provider.verified && (
              <span className="chip chip-success">
                <BadgeCheck size={14} /> Verificado
              </span>
            )}
          </div>
        </div>
      </div>

      <p className="small muted provider-desc">{provider.description}</p>

      <div className="provider-facts">
        <StarRating rating={provider.rating} reviewCount={provider.reviewCount} />
        <span className="small muted">
          <MapPin size={14} /> {provider.location}
        </span>
      </div>

      <div className="provider-card-foot">
        <div>
          <span className="small muted">Desde</span>
          <p className="provider-price">{formatPrice(provider.price)}</p>
        </div>
        <div className="provider-actions">
          <Link to={`/proveedores/${provider.id}`} className="btn btn-secondary btn-sm">
            Ver Perfil
          </Link>
          <Link to={`/agendar?providerId=${provider.id}`} className="btn btn-primary btn-sm">
            Agendar Servicio
          </Link>
        </div>
      </div>
    </article>
  );
}
