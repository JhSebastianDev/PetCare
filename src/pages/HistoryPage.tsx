import { PageHeader, Placeholder } from '../components/ui';

export function HistoryPage() {
  return (
    <div className="page">
      <PageHeader title="Historial Médico" subtitle="Expediente de salud de tus mascotas" />
      <div className="list">
        <Placeholder title="Registro médico" height={110} />
        <Placeholder title="Registro médico" height={110} />
        <Placeholder title="Registro médico" height={110} />
      </div>
    </div>
  );
}
