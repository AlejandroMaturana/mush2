# Glosario de términos UI — Mush2

> **Origen:** M0.3 T1 (Glosario de términos UI, prerequisito transversal) · Audit §24.1 · Principio P2.
> **Ámbito:** D2 (estado de cámara) + vocabulario base que D1/D3/D4 usarán.
> **Naturaleza:** documento normativo. Sin código.
> **Fuente técnica:** M0.2 §8 (mapping técnico → humano).

Este glosario consolida el **vocabulario único** que todas las superficies deben usar. Su objetivo es que un neófito entienda el estado de la cámara **sin conocer** los identificadores técnicos (`ONLINE`, `DEGRADED`, `ACTIVE`, etc.), manteniendo un único lenguaje en todas las superficies (dashboard, detalle, listas, alertas, eventos, aprovisionamiento).

---

## 1. Vocabulario base (términos de producto)

| Término | Uso preferido | Evitar | Nota |
| ------- | ------------- | ------ | ---- |
| **Cámara** | Cámara | — | El término de producto para un `Device`. |
| **Dispositivo** | Compatible | — | Sinónimo técnico de cámara (interno/contratos). |
| **Datos** | Datos | Telemetría | "Telemetría" queda para contexto técnico/experto (D2 §11). |
| **Alertas** | Alertas | Alarmas | "Alarmas" queda para contexto técnico (D3). |
| **Aviso** | Aviso (estado `AVISO`) | — | Estado principal umbrella de anomalía no terminal. |
| **Crítico** | Crítico | — | Severidad máxima en contexto de alerta (D3). |
| **Observación** | Observación | — | Severidad media/baja en contexto de alerta (D3). |
| **Información** | Información | — | Severidad baja en contexto de alerta (D3). |
| **Mantenimiento** | Mantenimiento | — | Estado lifecycle manual. |

> El copy legible para el usuario no usa los identificadores técnicos del contrato; estos quedan en la vista experta (Progressive Disclosure, M0.2 §11).

---

## 2. Vocabulario del estado de cámara (D2)

### 2.1 Lectura principal (`primaryStatus`)

Los 6 estados principales aprobados (M0.1) + el centinela de datos ausentes. El copy visible es `primaryLabel`.

| `primaryStatus` | `primaryLabel` (copy) | Uso en UI |
| ---------------- | --------------------- | --------- |
| `OPERATIVA` | Operativa | verde, badge/dot online |
| `SIN CONEXIÓN` | Sin conexión | rojo, badge/dot offline |
| `EN MANTENIMIENTO` | En mantenimiento | azul/info, badge info |
| `AVISO` | Aviso | ámbar, badge warning |
| `PROVISIONANDO` | Aprovisionando | neutro/gris, badge offline-ish |
| `RETIRADA` | Retirada | gris, badge offline |
| `DATOS_NO_DISPONIBLES` | Datos no disponibles | neutro (nunca `—` crudo) |

> El centinela `DATOS_NO_DISPONIBLES` **no** es un 7º estado de negocio: es la lectura cuando no hay datos. Nunca se muestra `—` sin contexto (M0.2 §7).

### 2.2 Campos semánticos derivados (backend, fuente única)

| Campo | Significado | Ejemplo |
| ----- | ----------- | ------- |
| `primaryStatus` | Estado principal derivado (6 + centinela). | `AVISO` |
| `primaryLabel` | Copy corto legible de `primaryStatus`. | `Aviso` |
| `primaryReason` | Causa dominante legible (por qué ese estado). | `señal intermitente` |
| `secondaryStates` | Desglose por ejes técnicos con su copy. | `{ connectivity: { label: 'Degradado' }, health: { … }, lifecycle: { … } }` |
| `lastTransmission` | Datos de última transmisión (heartbeat + telemetría). | `{ secondsSinceLastSeen, heartbeatInterval, … }` |

> **Regla de oro (M0.2 §3/§9):** la precedencia y el mapeo vivien en **una única fuente (backend)** junto a `computeStatus`. El frontend **consume** estos campos sin reimplementar la precedencia.

### 2.3 Ejes técnicos (desglose secundario)

| Eje | `secondaryStates` key | Valores técnicos | Copy legible |
| --- | --------------------- | ---------------- | ------------ |
| Ciclo de vida | `lifecycle` | `ACTIVE` | En servicio |
| | | `PROVISIONING` | Recién registrada / Aprovisionando |
| | | `MAINTENANCE` | En mantenimiento |
| | | `RETIRED` | Retirada |
| Conectividad | `connectivity` | `ONLINE` | En línea |
| | | `DEGRADED` | Con conexión, pero con una anomalía (señal intermitente) |
| | | `OFFLINE` | Sin conexión |
| Salud | `health` | `NORMAL` | Saludable / Todo OK |
| | | `WARNING` | Advertencia |
| | | `ERROR` | Error / Fallo |

### 2.4 Última transmisión

- **Definición:** qué tan reciente es la última comunicación confirmada de la cámara, expresada en el tiempo transcurrido (`lastTransmission.secondsSinceLastSeen`) y el intervalo de heartbeat esperado.
- **Copy típico:** "Hace un momento", "Hace 3m", "Sin datos".
- **Nota conceptual (M0.2 §5.1):** una cámara puede estar `ONLINE` (heartbeat reciente) sin telemetría de sensores nueva → no es desconexión; es "conectada pero aún sin datos de sensores" (Progressive Disclosure sobre `lastTelemetryAt`).

### 2.5 Anomalía

- **Definición (umbrella `AVISO`):** cualquier condición no terminal que requiere atención pero la cámara sigue comunicando.
- **Causas (vía `primaryReason`):**
  - conectividad `DEGRADED` → "señal intermitente";
  - salud `WARNING` (sensor AHT21/ENS160 con anomalía, staleTaskMask, heap bajo) → "sensor de temperatura/humedad con anomalía", "sensor de aire (CO₂/VOC) con anomalía";
  - salud `ERROR` (i2cHealthy, heartbeatsHealthy, bootTestPassed) → "fallo de comunicación con los sensores", "la cámara no confirma su funcionamiento", "fallo al encender";
  - datos incompletos (`connectivity=null` y/o `health=null` con `ACTIVE`) → "no hay datos suficientes para evaluar la cámara".
- **Regla M0.1:** tanto salud `WARNING` como `ERROR` elevan el primario a `AVISO`. La gravedad la expresa la `primaryReason`/desglose y el modelo de alertas (D3), **no** un estado adicional.

---

## 3. Progresión de jerarquía (Progressive Disclosure, M0.2 §11)

| Nivel | Responde a | Contenido |
| ----- | ---------- | --------- |
| Primario | "¿Cómo está esta cámara?" | badge/dot + `primaryLabel` |
| Secundario | "¿Por qué?" | desglose por ejes (`secondaryStates`), `lastTransmission`, `primaryReason` |
| Experto | "¿Qué dice técnicamente?" | RSSI, heap, firmware, IDs, MAC, valores crudos, diagnostics (bajo demanda) |

La información técnica **no se elimina**: solo se re-jerarquiza.

---

## 4. Criterios de aceptación

1. El glosario es la referencia de copy para T3/T6/T7 (y futuros T8/T10).
2. Ningún copy de superficie usa identificadores técnicos sin su equivalencia humana.
3. El glosario se actualiza cuando se acepta un término nuevo (proceso de gobernanza de docs).

---

## 5. Referencia a contratos

- `docs/contracts/api-contract.md` — forma de los payloads (los campos semánticos se añaden en T3 como enriquecimiento no destructivo).
- `docs/project/m0-2-camera-state-semantic-spec.md` — spec semántica completa (D2).
- `docs/project/m0-3-implementation-plan.md` — plan de implementación (T1–T7).
