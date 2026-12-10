import { PageHeader, Placeholder } from '../components/ui';

export function ProvidersPage() {
  return (
    <div className="page">
      <PageHeader title="Proveedores" subtitle="Encuentra especialistas de confianza cerca de ti" />
      <Placeholder title="Buscador y filtros por categoría" height={100} />
      <div className="list">
        <Placeholder title="Proveedor" height={110} />
        <Placeholder title="Proveedor" height={110} />
        <Placeholder title="Proveedor" height={110} />
      </div>
    </div>
  );
}
