import { PageHeader, Placeholder } from '../components/ui';

export function DashboardPage() {
  return (
    <div className="page">
      <PageHeader title="Inicio" subtitle="¿Qué necesita tu mascota hoy?" />
      <Placeholder title="Buscador y filtros" height={100} />
      <div className="grid grid-2">
        <Placeholder title="Próxima cita programada" />
        <Placeholder title="Recordatorio de salud" />
      </div>
      <h2>Especialistas y Proveedores Destacados</h2>
      <div className="grid grid-3">
        <Placeholder title="Tarjeta de proveedor" height={220} />
        <Placeholder title="Tarjeta de proveedor" height={220} />
        <Placeholder title="Tarjeta de proveedor" height={220} />
      </div>
    </div>
  );
}
