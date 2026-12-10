import { useState } from 'react';
import { PageHeader, Placeholder } from '../components/ui';

const tabs = ['Pendientes', 'Próximas', 'Historial'];

export function AppointmentsPage() {
  const [tab, setTab] = useState(tabs[0]);

  return (
    <div className="page">
      <PageHeader title="Mis Citas" subtitle="Haz seguimiento a tus reservas" />
      <div>
        <div className="tabs" role="tablist">
          {tabs.map((t) => (
            <button key={t} role="tab" aria-selected={tab === t} className={`tab ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
              {t}
            </button>
          ))}
        </div>
        <div className="grid grid-2">
          <Placeholder title={`Cita (${tab})`} height={180} />
          <Placeholder title={`Cita (${tab})`} height={180} />
        </div>
      </div>
    </div>
  );
}
