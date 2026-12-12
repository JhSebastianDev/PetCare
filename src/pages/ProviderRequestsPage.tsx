import { PageHeader, Placeholder } from '../components/ui';

/** Panel de solicitudes del proveedor (HU2 / RF05) — funcionalidad de Kevin. */
export function ProviderRequestsPage() {
  return (
    <div className="page">
      <PageHeader title="Solicitudes" subtitle="Acepta o rechaza las reservas que recibes" />
      <div className="list">
        <Placeholder title="Solicitud de reserva" height={130} />
        <Placeholder title="Solicitud de reserva" height={130} />
      </div>
    </div>
  );
}
