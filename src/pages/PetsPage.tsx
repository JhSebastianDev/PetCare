import { PageHeader, Placeholder } from '../components/ui';

export function PetsPage() {
  return (
    <div className="page">
      <PageHeader title="Mi Perfil y Mascotas" subtitle="Datos del dueño y fichas de tus mascotas" />
      <Placeholder title="Datos del Dueño" />
      <h2>Mis Mascotas</h2>
      <div className="grid grid-2">
        <Placeholder title="Ficha de mascota" height={200} />
        <Placeholder title="Ficha de mascota" height={200} />
      </div>
    </div>
  );
}
