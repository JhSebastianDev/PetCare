import { CalendarCheck, Check, ClipboardList, HeartPulse, Phone, TriangleAlert, UserRound, X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { AppointmentCard } from '../components/AppointmentCard';
import { Modal } from '../components/Modal';
import { StatusTabs } from '../components/StatusTabs';
import { PageHeader } from '../components/ui';
import { useAuth } from '../context/authContextValue';
import { listRequestsByProvider, updateAppointmentStatus, type AppointmentRequest } from '../data/appointmentService';
import { canTransition, isFinalStatus } from '../data/appointmentStatus';
import { getProviderByUserId } from '../data/providerService';
import { SPECIES_LABELS, type AppointmentStatus } from '../types';

const tabs = ['Pendientes', 'Confirmadas', 'Historial'] as const;
type Tab = (typeof tabs)[number];

const EMPTY_TEXT: Record<Tab, string> = {
  Pendientes: 'Cuando un dueño solicite una cita contigo aparecerá aquí.',
  Confirmadas: 'Aquí verás las citas que aceptes.',
  Historial: 'Aquí quedarán las citas finalizadas y rechazadas.',
};

type Message = { type: 'success' | 'error'; text: string };

/** Panel de solicitudes del proveedor (HU2 / RF05). */
export function ProviderRequestsPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState<Tab>('Pendientes');
  const [requests, setRequests] = useState<AppointmentRequest[]>([]);
  const [linked, setLinked] = useState(true);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [rejecting, setRejecting] = useState<AppointmentRequest | null>(null);
  const [message, setMessage] = useState<Message | null>(null);

  useEffect(() => {
    if (!user) return;
    let active = true;
    (async () => {
      const provider = await getProviderByUserId(user.id);
      const list = provider ? await listRequestsByProvider(provider.id) : [];
      if (!active) return;
      setLinked(Boolean(provider));
      setRequests(list);
      setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [user]);

  const closeDialog = useCallback(() => setRejecting(null), []);

  const changeStatus = async (request: AppointmentRequest, status: AppointmentStatus) => {
    if (!user) return;
    setMessage(null);
    setUpdatingId(request.appointment.id);
    try {
      const updated = await updateAppointmentStatus(user.id, request.appointment.id, status);
      setRequests((prev) => prev.map((r) => (r.appointment.id === updated.id ? { ...r, appointment: updated } : r)));
      setMessage({ type: 'success', text: `La cita de ${request.pet?.name ?? 'la mascota'} quedó ${status}.` });
    } catch (err) {
      setMessage({ type: 'error', text: err instanceof Error ? err.message : 'No se pudo actualizar la cita.' });
    } finally {
      setUpdatingId(null);
      setRejecting(null);
    }
  };

  const groups: Record<Tab, AppointmentRequest[]> = {
    Pendientes: requests.filter((r) => r.appointment.status === 'pendiente'),
    Confirmadas: requests.filter((r) => r.appointment.status === 'confirmada'),
    Historial: requests.filter((r) => isFinalStatus(r.appointment.status)).reverse(),
  };
  const counts: Record<Tab, number> = {
    Pendientes: groups.Pendientes.length,
    Confirmadas: groups.Confirmadas.length,
    Historial: groups.Historial.length,
  };
  const visible = groups[tab];
  const busy = updatingId !== null;

  const renderActions = (request: AppointmentRequest) => {
    const { status } = request.appointment;
    if (isFinalStatus(status)) return undefined;
    return (
      <>
        {canTransition(status, 'rechazada') && (
          <button type="button" className="btn btn-danger btn-sm" disabled={busy} onClick={() => setRejecting(request)}>
            <X size={16} /> Rechazar
          </button>
        )}
        {canTransition(status, 'confirmada') && (
          <button type="button" className="btn btn-success btn-sm" disabled={busy} onClick={() => changeStatus(request, 'confirmada')}>
            <Check size={16} /> Confirmar
          </button>
        )}
        {canTransition(status, 'finalizada') && (
          <button type="button" className="btn btn-cobalt btn-sm" disabled={busy} onClick={() => changeStatus(request, 'finalizada')}>
            <CalendarCheck size={16} /> Marcar como finalizada
          </button>
        )}
      </>
    );
  };

  return (
    <div className="page">
      <PageHeader title="Solicitudes" subtitle="Acepta o rechaza las reservas que recibes" />

      {message && (
        <div className={`alert alert-${message.type}`} role={message.type === 'error' ? 'alert' : 'status'}>
          {message.text}
        </div>
      )}

      {loading ? (
        <p className="muted">Cargando solicitudes…</p>
      ) : !linked ? (
        <div className="card empty-state">
          <ClipboardList size={36} />
          <h3>Tu cuenta aún no está en el catálogo</h3>
          <p className="muted">Recibirás solicitudes cuando tu cuenta esté vinculada a un proveedor del catálogo.</p>
        </div>
      ) : (
        <div>
          <StatusTabs tabs={tabs} value={tab} counts={counts} onChange={setTab} />

          {visible.length === 0 ? (
            <div className="card empty-state">
              <ClipboardList size={36} />
              <h3>No hay solicitudes en "{tab}"</h3>
              <p className="muted">{EMPTY_TEXT[tab]}</p>
            </div>
          ) : (
            <div className="grid grid-2">
              {visible.map((request) => {
                const { appointment, pet, owner } = request;
                return (
                  <AppointmentCard
                    key={appointment.id}
                    appointment={appointment}
                    title={pet?.name ?? 'Mascota'}
                    subtitle={pet ? `${SPECIES_LABELS[pet.species]} · ${pet.breed}` : 'Ficha no disponible'}
                    actions={renderActions(request)}
                  >
                    <ul className="info-list small">
                      <li><UserRound size={16} /> {owner?.name ?? 'Dueño'}</li>
                      {owner?.phone && <li><Phone size={16} /> {owner.phone}</li>}
                    </ul>
                    {pet?.medicalNotes && (
                      <div className="medical-notes">
                        <strong><HeartPulse size={16} /> Notas Médicas</strong>
                        <p>{pet.medicalNotes}</p>
                      </div>
                    )}
                  </AppointmentCard>
                );
              })}
            </div>
          )}
        </div>
      )}

      {rejecting && (
        <Modal title="Rechazar solicitud" onClose={closeDialog}>
          <div className="form-stack">
            <div className="alert alert-error">
              <TriangleAlert size={18} />
              <span>
                ¿Seguro que quieres rechazar la cita de <strong>{rejecting.pet?.name ?? 'esta mascota'}</strong>? Esta acción no se puede deshacer.
              </span>
            </div>
            <div className="form-actions">
              <button type="button" className="btn btn-ghost" onClick={closeDialog}>Cancelar</button>
              <button type="button" className="btn btn-danger" disabled={busy} onClick={() => changeStatus(rejecting, 'rechazada')}>
                <X size={18} /> {busy ? 'Rechazando…' : 'Rechazar solicitud'}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
