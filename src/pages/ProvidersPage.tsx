import { SearchX } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ProviderCard } from '../components/ProviderCard';
import { CategoryChips, PriceSortFilters, SearchBar, type CategoryFilter } from '../components/ProviderFilters';
import { PageHeader } from '../components/ui';
import { listProviders, type ProviderSort } from '../data/providerService';
import { CATEGORY_LABELS, type Provider } from '../types';

const SORTS: ProviderSort[] = ['rating', 'price-asc', 'price-desc'];

/**
 * Directorio de proveedores (RF03).
 * Los filtros viven en la URL (?q=&cat=&max=&sort=) para que el buscador
 * del Inicio pueda enviar al usuario aquí con la búsqueda ya aplicada.
 */
export function ProvidersPage() {
  const [params, setParams] = useSearchParams();
  const query = params.get('q') ?? '';
  const catParam = params.get('cat');
  const category: CategoryFilter = catParam && catParam in CATEGORY_LABELS ? (catParam as CategoryFilter) : 'todas';
  const maxPrice = Number(params.get('max')) || 0;
  const sortParam = params.get('sort') as ProviderSort | null;
  const sort: ProviderSort = sortParam && SORTS.includes(sortParam) ? sortParam : 'rating';

  const [providers, setProviders] = useState<Provider[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    listProviders({ query, category, maxPrice, sort }).then((list) => {
      if (!active) return;
      setProviders(list);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [query, category, maxPrice, sort]);

  /** Actualiza un filtro en la URL; los valores por defecto se quitan para dejarla limpia. */
  const setFilter = (key: string, value: string, defaultValue = '') => {
    const next = new URLSearchParams(params);
    if (value === defaultValue) next.delete(key);
    else next.set(key, value);
    setParams(next, { replace: true });
  };

  const hasFilters = query || category !== 'todas' || maxPrice > 0;

  return (
    <div className="page">
      <PageHeader title="Proveedores" subtitle="Encuentra especialistas de confianza cerca de ti" />

      <section className="card filters-card">
        <SearchBar value={query} onChange={(v) => setFilter('q', v)} />
        <CategoryChips value={category} onChange={(v) => setFilter('cat', v, 'todas')} />
        <PriceSortFilters
          maxPrice={maxPrice}
          sort={sort}
          onMaxPriceChange={(v) => setFilter('max', String(v), '0')}
          onSortChange={(v) => setFilter('sort', v, 'rating')}
        />
      </section>

      <div className="section-header">
        <p className="muted" aria-live="polite">
          {loading ? 'Buscando proveedores…' : `${providers.length} ${providers.length === 1 ? 'proveedor encontrado' : 'proveedores encontrados'}`}
        </p>
        {hasFilters && (
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setParams({}, { replace: true })}>
            Limpiar filtros
          </button>
        )}
      </div>

      {!loading && providers.length === 0 ? (
        <div className="card empty-state">
          <SearchX size={40} />
          <h3>No encontramos proveedores con esos filtros</h3>
          <p className="muted">Prueba con otra categoría, un precio mayor o una búsqueda diferente.</p>
          <button type="button" className="btn btn-secondary" onClick={() => setParams({}, { replace: true })}>
            Ver todos los proveedores
          </button>
        </div>
      ) : (
        <div className="grid grid-3">
          {providers.map((p) => (
            <ProviderCard key={p.id} provider={p} />
          ))}
        </div>
      )}
    </div>
  );
}
