# Especificación de Requisitos de Software (ERS) — Módulo de Agendamiento

## 1. Requisito Funcional RF04 — Agendamiento de Citas
El sistema debe permitir a los usuarios con rol **Dueño de Mascota (`owner`)** solicitar una cita seleccionando una de sus mascotas registradas, el proveedor/servicio, la fecha y la hora deseada. Toda solicitud registrada debe almacenarse en la capa de persistencia con el estado inicial **`pendiente`**.

## 2. Historia de Usuario HU1 — Solicitar Agendamiento
**Como** dueño de mascota registrado,  
**quiero** diligenciar un formulario seleccionando mi mascota, el proveedor, la fecha y la hora de atención,  
**para** registrar una solicitud de cita en el sistema.

### Criterios de Aceptación
* **Criterio 1 (Validación de campos obligatorios):** Al intentar enviar el formulario con cualquiera de los campos obligatorios vacíos (`mascota`, `proveedor`, `fecha` u `hora`), el sistema bloquea el envío y muestra el mensaje exacto `"Campo obligatorio"` debajo de cada campo sin completar.
* **Criterio 2 (Persistencia y estado inicial):** Cuando todos los campos obligatorios contienen datos válidos, el sistema persiste la cita en `localStorage` bajo la colección `petcare:appointments` asignándole un identificador único (`UUID`), la fecha de creación (`createdAt`) y el estado `"pendiente"`.

## 3. Modelo de Datos (Capa de Persistencia — DBA)

La capa de datos opera mediante `src/data/storage.ts` y `src/data/appointmentService.ts`, utilizando el prefijo `petcare:` en `localStorage` y contratos tipados en `src/types.ts`.

### Entidad `Pet` (`petcare:pets`)
| Campo | Tipo | Restricción | Descripción |
| :--- | :--- | :--- | :--- |
| `id` | `string` (UUID) | PK | Identificador único de la mascota |
| `ownerId` | `string` (UUID) | FK -> `User.id` | Dueño propietario de la mascota |
| `name` | `string` | Not Null | Nombre de la mascota |
| `species` | `Species` | Enum | `'perro' \| 'gato' \| 'otro'` |
| `breed` | `string` | Not Null | Raza |
| `age` | `number` | Not Null | Edad en años |
| `medicalNotes` | `string` | Nullable | Observaciones médicas |
| `createdAt` | `string` (ISO) | Not Null | Fecha de creación |

### Entidad `Provider` (`petcare:providers`)
| Campo | Tipo | Restricción | Descripción |
| :--- | :--- | :--- | :--- |
| `id