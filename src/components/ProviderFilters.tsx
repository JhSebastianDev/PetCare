import { Search, X } from 'lucide-react';
import type { FormEvent } from 'react';
import type { ProviderSort } from '../data/providerService';
import { CATEGORY_LABELS, type ServiceCategory } from '../types';
import { CATEGORY_ICONS } from './categoryIcons';

export type CategoryFilter = ServiceCategory | 'todas';

const PRICE_OPTIONS = [
  { value: 0, label: 'Cualquier precio' },
  { value: 30000, label: 'Hasta $30.000' },
  { value: 50000, label: 'Hasta $50.000' },
  { value: 70000, label: 'Hasta $70.000' },
];

const SORT_OPTIONS: { value: ProviderSort; label: string }[] = [
  { value: 'rating', label: 'Mejor calificados' },
  { value: 'price-asc', label: 'Menor precio' },
  { value: 'price-desc', label: 'Mayor precio' },
];

/** Barra de búsqueda con texto libre. */
export function SearchBar({
  value,
  onChange,
  onSubmit,
  placeholder = 'Busca por nombre, servicio o barrio…',
}: {
  value: string;
  onChange: (value: string) => void;
  onSubmit?: () => void;
  placeholder?: string;
}) {
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit?.();
  };

  return (
    <form className="search-bar" role="search" onSubmit={handleSubmit}>
      <div className="input-icon">
        <Search size={18} />
        <input
          type="search"
          className="input input-with-action"
          placeholder={placeholder}
          aria-label="Buscar proveedores"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
        {value && (
          <button type="button" className="input-action" aria-label="Limpiar búsqueda" onClick={() => onChange('')}>
            <X size={18} />
          </button>
        )}
      </div>
      {onSubmit && (
        <button type="submit" className="btn btn-primary">
          Buscar
        </button>
      )}
    </form>
  );
}

/** Botones de categoría (Tipo de servicio). */
export function CategoryChips({ value, onChange }: { value: CategoryFilter; onChange: (value: CategoryFilter) => void }) {
  const options: CategoryFilter[] = ['todas', ...(Object.keys(CATEGORY_LABELS) as ServiceCategory[])];

  return (
    <div className="category-chips" role="group" aria-label="Tipo de servicio">
      {options.map((cat) => {
        const Icon = cat === 'todas' ? null : CATEGORY_ICONS[cat];
        return (
          <button
            key={cat}
            type="button"
            className={`filter-chip ${value === cat ? 'active' : ''}`}
            aria-pressed={value === cat}
            onClick={() => onChange(cat)}
          >
            {Icon && <Icon size={16} />}
            {cat === 'todas' ? 'Todos' : CATEGORY_LABELS[cat]}
          </button>
        );
      })}
    </div>
  );
}

/** Filtros de precio máximo y orden. */
export function PriceSortFilters({
  maxPrice,
  sort,
  onMaxPriceChange,
  onSortChange,
}: {
  maxPrice: number;
  sort: ProviderSort;
  onMaxPriceChange: (value: number) => void;
  onSortChange: (value: ProviderSort) => void;
}) {
  return (
    <div className="filter-selects">
      <div className="field">
        <label htmlFor="filter-price">Precio</label>
        <select id="filter-price" className="select" value={maxPrice} onChange={(e) => onMaxPriceChange(Number(e.target.value))}>
          {PRICE_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      </div>
      <div className="field">
        <label htmlFor="filter-sort">Ordenar por</label>
        <select id="filter-sort" className="select" value={sort} onChange={(e) => onSortChange(e.target.value as ProviderSort)}>
          {SORT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      </div>
    </div>
  );
}
