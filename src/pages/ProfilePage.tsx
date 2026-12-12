import { ProfileCard } from '../components/ProfileCard';
import { PageHeader } from '../components/ui';

/** Perfil del proveedor (datos de contacto). */
export function ProfilePage() {
  return (
    <div className="page">
      <PageHeader title="Mi Perfil" subtitle="Tus datos de contacto como proveedor" />
      <ProfileCard />
    </div>
  );
}
