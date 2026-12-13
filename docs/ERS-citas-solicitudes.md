# Especificación de Requisitos de Software (ERS) — Módulo de Citas y Solicitudes

## 1. Requisito Funcional RF05 — Gestión del Estado de las Citas
El sistema debe permitir al **Proveedor (`provider`)** gestionar las solicitudes que recibe y al **Dueño de Mascota (`owner`)** consultar el estado de sus citas.

### Máquina de estados

| Estado actual | Estados permitidos |
| :--- | :--- |
| `pendiente` | `confirmada`, `rechazada` |
| `confirmada` | `finalizada` |
| `rechazada` | Ninguno (estado final) |
| `finalizada` | Ninguno (estado final) |

## 2. Historia de Usuario HU2 — Gestionar Solicitudes
**Como** proveedor de servicios,  
**quiero** aceptar o rechazar las solicitudes de reserva que recibo,  
**para** organizar mi agenda sin cruces de horario.

### Criterios de Aceptación
* **Criterio 1 (Solicitudes propias):** El proveedor solo ve y gestiona las citas dirigidas a su perfil del catálogo (`Provider.userId`).
* **Criterio 2 (Transiciones válidas):** Solo se permiten los cambios de la máquina de estados; cualquier otro se bloquea con un mensaje de error.
* **Criterio 3 (Sin cruces de horario):** No se puede confirmar una cita si el proveedor ya tiene otra `confirmada` en la misma fecha y hora.
* **Criterio 4 (Confirmación del rechazo):** Antes de rechazar una solicitud, el sistema pide confirmación porque la acción no se puede deshacer.
* **Criterio 5 (Seguimiento del dueño):** El dueño ve el estado actualizado en Mis Citas, en las pestañas Pendientes, Próximas e Historial.

## 3. Implementación

| Archivo | Responsabilidad |
| :--- | :--- |
| `src/data/appointmentStatus.ts` | Máquina de estados |
| `src/data/appointmentService.ts` | Solicitudes por proveedor y cambio de estado |
| `src/pages/AppointmentsPage.tsx` | Mis Citas (dueño) |
| `src/pages/ProviderRequestsPage.tsx` | Panel de solicitudes (proveedor) |
