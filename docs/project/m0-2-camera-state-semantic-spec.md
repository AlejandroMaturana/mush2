# M0.2 — D2 Camera State Semantic Specification — Mush2

> **Tipo:** Especificación semántica (fase de especificación, NO implementación).
> **Fuente de verdad:** `docs/design/ux-audit-blueprint.md` + `docs/project/m0-1-product-decisions-gate.md`.
> **Base técnica real (no inventada):** `backend/src/services/deviceHealthService.js` (computeStatus / ADR-025), `backend/src/models/Device.js`, `DeviceHealth.js`, `Sensor.js`, `Alarm.js`, y `frontend/src/shared/constants/deviceStatus.js`.
> **Estado:** LISTO PARA REVISIÓN/APROBACIÓN. **No** se ha modificado código, firmware, hardware, migraciones ni contratos.

---

## 1. Contexto y objetivo

La decisión **D2** (aprobada en M0.1) establece que el estado de una cámara se exprese como:

> **Una lectura principal + desglose por ejes.**

Esta especificación convierte D2 en un modelo semántico cerrado, determinista y ejecutable:
- Define los **6 estados principales** visibles al usuario (aprobados en M0.1, sin agregar ninguno).
- Formaliza los **3 ejes técnicos** tal como existen realmente en el sistema.
- Convierte la **regla de precedencia** en una **decision table** determinista.
- Resuelve **estados ambiguos e incompletos** sin nunca presentar `—` sin contexto.
- Define el **contrato semántico** frontend/backend con una única fuente de verdad.
- Especifica conceptualmente el componente compartido **`CameraStatus`**.
- Define la **relación D2 → D1** y los **casos de aceptación**.

**Punto de partida importante (FACT):** el sistema ya tiene una fuente de verdad para el estado compuesto:
- `deviceHealthService.computeStatus()` produce `{ connectivity, health, lifecycle }` por cámara.
- `deviceStatus.js getPrimaryStatus()` (frontend) ya implementa la precedencia **Lifecycle > Connectivity > Health** (ADR-025).
- Por tanto, esta especificación **formaliza y hace consistente** lo que hoy existe, **no introduce un modelo nuevo**.

---

## 2. Referencias normativas

- `docs/design/ux-audit-blueprint.md` — hallazgos C-1 (estado fusionado), C-3, C-5; principios §6 (P1, P2, P3); secciones 8, 10, 16.
- `docs/project/m0-1-product-decisions-gate.md` — D2 APPROVED (lectura principal + desglose; regla de precedencia; anomalía de salud no crítica → AVISO; no eliminar info técnica).
- `docs/project/m0-1-product-decisions-gate.md` D1 — la Vista General consume el estado principal de cámara sin reinterpretarlo; bienestar no es métrica arbitraria.
- Modelo real: `deviceHealthService.js`, `Device.js`, `DeviceHealth.js`, `Sensor.js`, `Alarm.js`, `deviceStatus.js`, `/connectivity` (`api.js`).

---

## 3. Modelo semántico general

Cada cámara (`Device`) tiene un **estado compuesto** ya producido por el backend:

```
status = { connectivity, health, lifecycle }
```

y datos auxiliares complementarios (`lastSeen`, `lastTelemetryAt`, `lastAckAt`, `secondsSinceLastSeen`, `diagnostics`, alarmas).

A partir del estado compuesto se deriva:

1. **Estado principal** (`primaryStatus`) — 6 valores aprobados: `OPERATIVA`, `SIN CONEXIÓN`, `EN MANTENIMIENTO`, `AVISO`, `PROVISIONANDO`, `RETIRADA`.
2. **Lectura principal** — copy corto legible por el neófito.
3. **Desglose por ejes** (secundario) — conectividad, salud, ciclo de vida, última transmisión, anomalía concreta.
4. **Vista experta** (Progressive Disclosure) — técnica sin eliminar.

**Jerarquía de derivación (una sola fuente):** el backend calcula el estado compuesto (`computeStatus`); el frontend **no re-deriva** la semántica de los ejes. El frontend solo recibe el estado compuesto + el `primaryStatus` derivado (ver §6) y lo representa.

> **Regla de oro:** la precedencia y el mapeo a lenguaje humano viven en **una única fuente** para que la misma combinación de datos produzca el mismo estado en todas las superficies.

---

## 4. Estados principales (aprobados en M0.1)

No se agregan estados más allá de los 6 aprobados. Documentación por estado:

### 4.1 `OPERATIVA`
- **Significado:** la cámara está en servicio, comunicándose normalmente y sin anomalías.
- **Condición de entrada:** `lifecycle=ACTIVE` y `connectivity=ONLINE` y `health=NORMAL` (o ausencia de anomalía).
- **Condición de salida:** cualquier cambio que active una condición de otro estado (conectividad distinta de ONLINE, health ≠ NORMAL, lifecycle ≠ ACTIVE).
- **Prioridad:** la más baja entre los estados "activos" (solo gana cuando nada superior dispara).
- **Copy visible:** "Operativa".
- **Descripción al usuario:** "Tu cámara está en línea y funcionando con normalidad."
- **Tratamiento visual:** verde (`--spore-green`), dot/badge online.
- **Permite acciones:** sí (operación normal).
- **Progressive Disclosure:** conectividad (en línea), salud (saludable), última transmisión, ciclo de vida (en servicio); y al pasar a vista experta, RSSI, heap, firmware, IDs, valores crudos.

### 4.2 `SIN CONEXIÓN`
- **Significado:** la cámara no está comunicándose dentro del umbral de desconexión.
- **Condición de entrada:** `lifecycle=ACTIVE` y `connectivity=OFFLINE` (con datos de `lastSeen` vencidos).
- **Condición de salida:** `connectivity` pasa a `ONLINE` o `DEGRADED`.
- **Prioridad:** inmediatamente después de lifecycle terminal/mantenimiento.
- **Copy visible:** "Sin conexión".
- **Descripción al usuario:** "La cámara no está transmitiendo desde hace un rato. Revisa que esté encendida y conectada a la red."
- **Tratamiento visual:** rojo (`--error-red`), dot/badge offline.
- **Permite acciones:** parcial (ver detalle, reintentar); no operar en tiempo real.
- **Progressive Disclosure:** última transmisión (hace X), ciclo de vida (en servicio), salud (última conocida si existe); vista experta con detalle de red.

### 4.3 `EN MANTENIMIENTO`
- **Significado:** la cámara fue puesta en mantenimiento manual; no se muestra conectividad/salud normal.
- **Condición de entrada:** `lifecycle=MAINTENANCE` (el backend fija `connectivity=null`, `health=null`).
- **Condición de salida:** `lifecycle` vuelve a `ACTIVE`.
- **Prioridad:** la más alta junto con terminal (`RETIRED`); gana sobre conectividad y salud.
- **Copy visible:** "En mantenimiento".
- **Descripción al usuario:** "Esta cámara está en mantenimiento. No se muestran datos en tiempo real hasta que salgas de mantenimiento."
- **Tratamiento visual:** azul/info (`--info`), badge info.
- **Permite acciones:** salir de mantenimiento; editar configuración.
- **Progressive Disclosure:** ciclo de vida; nota de que conectividad/salud están en pausa durante mantenimiento; vista experta con historial de health previo si existe.

### 4.4 `AVISO`
- **Significado (umbrella de anomalía):** la cámara comunica, pero existe una anomalía no terminal (conectividad degradada y/o salud con advertencia/error y/o sensor con fallo).
- **Condición de entrada:** `lifecycle=ACTIVE` y al menos una de: `connectivity=DEGRADED`, o `health=WARNING`, o `health=ERROR`, o anomalía de sensor.
- **Condición de salida:** todas las anomalías desaparecen (ONLINE + NORMAL) o cambia el lifecycle.
- **Prioridad:** gana sobre `OPERATIVA` cuando hay cualquier anomalía activa con lifecycle ACTIVE.
- **Copy visible:** "Aviso".
- **Descripción al usuario:** "La cámara está conectada, pero hay algo que requiere tu atención." + `primaryReason` concreta (p. ej. "señal intermitente", "sensor de temperatura con anomalía").
- **Tratamiento visual:** ámbar (`--amber`), badge warning.
- **Permite acciones:** sí; y acción recomendada ligada a la causa (conecta con D3).
- **Progressive Disclosure:** desglose por ejes (conectividad degradada OR salud WARNING/ERROR + causa), última transmisión; vista experta con diagnóstico.

> **Nota M0.1 (anomalía de salud no crítica → AVISO):** tanto `WARNING` como `ERROR` de salud elevan el primario a `AVISO`. La gravedad específica la `primaryReason`/desglose y se refleja mejor en el modelo de alertas (D3), no creando un estado adicional.

### 4.5 `PROVISIONANDO`
- **Significado:** cámara registrada pero aún sin comunicación inicial (no ha enviado su primer heartbeat).
- **Condición de entrada:** `lifecycle=PROVISIONING` (derivado: `device.lastSeen` es `null`).
- **Condición de salida:** `device.lastSeen` deja de ser `null` → pasa a `ACTIVE` (y entonces el estado lo decide conectividad/salud).
- **Prioridad:** alta, antes de conectividad/salud (que están `null` en este estado).
- **Copy visible:** "Aprovisionando".
- **Descripción al usuario:** "Esta cámara aún no ha conectado. Espera a que se encienda y se vincule a la red, o revisa el aprovisionamiento." (enlaza con D4).
- **Tratamiento visual:** neutro/gris (`--outline`), badge offline-ish.
- **Permite acciones:** ver instrucciones de aprovisionamiento.
- **Progressive Disclosure:** aviso de "sin comunicación inicial"; vista experta con fecha de registro.

### 4.6 `RETIRADA`
- **Significado:** cámara retirada de forma permanente.
- **Condición de entrada:** `lifecycle=RETIRED` (el backend fija `connectivity=null`, `health=null`).
- **Condición de salida:** solo una acción administrativa la vuelve a `ACTIVE` (restauración).
- **Prioridad:** la más alta de todas (nunca queda oculta por conectividad/salud).
- **Copy visible:** "Retirada".
- **Descripción al usuario:** "Esta cámara fue retirada y ya no está en servicio."
- **Tratamiento visual:** gris (`--outline`), badge offline.
- **Permite acciones:** mínimas (ver historial); no operar.
- **Progressive Disclosure:** ciclo de vida; fecha de retiro; historial.

---

## 5. Los tres ejes técnicos (tal como existen)

### 5.1 Conectividad (`connectivity`)
- **Valores reales (FACT, `deviceHealthService.js:16`):** `ONLINE`, `DEGRADED`, `OFFLINE`; y **`null`** cuando lifecycle es PROVISIONING/RETIRED/MAINTENANCE o cuando no hay `lastSeen`.
- **Cálculo real (FACT, `computeConnectivity`):** `elapsed = now - lastSeen`; con `hb=heartbeatInterval`, `degradedThreshold=hb*staleMultiplier`, `offlineThreshold=hb*offlineMultiplier`.
  - `elapsed <= hb` → `ONLINE`
  - `hb < elapsed <= degradedThreshold` → `DEGRADED`
  - `elapsed > degradedThreshold` → `OFFLINE`
- **Heartbeat / última transmisión:** el estado se deriva de `lastSeen`; el frontend recibe `secondsSinceLastSeen`, `heartbeatInterval`, `degradedThreshold`, `offlineThreshold` en `/connectivity`. Cuando no hay telemetría reciente pero sí heartbeat, la cámara puede estar `ONLINE` sin telemetría nueva → caso de "no data" sin desconexión (ver §8).
- **Diferencia semántica para el usuario:**
  - `ONLINE` → "en línea; está transmitiendo ahora".
  - `DEGRADED` → "comunicación intermitente o retrasada" (sigue llegando, pero con demora).
  - `OFFLINE` → "sin comunicación por tiempo prolongado".

### 5.2 Salud (`health`)
- **Valores reales (FACT, `deviceHealthService.js:22`):** `NORMAL`, `WARNING`, `ERROR`; y **`null`** cuando lifecycle es PROVISIONING/RETIRED/MAINTENANCE o cuando no existe registro `DeviceHealth` (datos incompletos).
- **Salud normal:** `NORMAL` = ninguno de los indicadores de anomalía activos.
- **Anomalía (`computeHealthFromMetrics`):**
  - `ERROR`: `heartbeatsHealthy === false` OR `i2cHealthy === false` OR `bootTestPassed === false`.
  - `WARNING`: `staleTaskMask > 0` OR `sensorAht21 === false` OR `sensorEns160 === false` OR `freeHeap < 30000`.
- **Sensores defectuosos/sin respuesta:** a nivel de device, `sensorAht21`/`sensorEns160` en `false` producen `WARNING` (fijados por `DeviceHealth`). El modelo `Sensor` (por separado) permite `ACTIVE/INACTIVE/FAULT`; el estado compuesto **no** expone health por sensor, por lo que un síntoma de sensor se refleja como salud `WARNING`/`ERROR` a nivel de cámara.
- **Información técnica que permanece oculta en primario:** heap, staleTaskMask, indicadores I2C/AHT21/ENS160 concretos, bootTest, uptime, rebootCount. Solo se muestran como causa (`primaryReason`) o en la vista experta/diagnóstico.
- **Cómo afecta al estado principal:** con lifecycle ACTIVE, `health != NORMAL` **eleva el primario a `AVISO`** (regla M0.1 y coherencia con `getPrimaryStatus`).

### 5.3 Ciclo de vida (`lifecycle`)
- **Valores reales (FACT, `deviceHealthService.js:28`):** `ACTIVE`, `MAINTENANCE`, `RETIRED` (persistidos en `Device.lifecycle`) y **`PROVISIONING`** (derivado cuando `device.lastSeen` es `null`, `computeLifecycle`).
- `ACTIVE` → "en servicio".
- `MAINTENANCE` → "en mantenimiento" (manual).
- `RETIRED` → "retirada" (permanente).
- `PROVISIONING` → "recién registrada, sin comunicación inicial".
- **Importante (FACT):** cuando el lifecycle es `PROVISIONING`/`RETIRED`/`MAINTENANCE`, el backend devuelve `connectivity=null` y `health=null`. Por eso estos estados **no tienen** ejes de conectividad/salud rellenados.

---

## 6. Regla de precedencia — Decision Table

**Regla determinista (confirmada M0.1 y coherente con ADR-025 / `getPrimaryStatus`):**

```
1. Lifecycle terminal / mantenimiento   (RETIRED, PROVISIONING, MAINTENANCE)
2. Conectividad                          (OFFLINE > DEGRADED)
3. Salud                                 (ERROR ≥ WARNING → AVISO)
4. Default                               (ONLINE + NORMAL → OPERATIVA)
```

El primario se resuelve en este orden; la primera condición que dispara define el estado.

**Decision table (combinaciones relevantes, usando los valores reales):**

| # | lifecycle | connectivity | health | Estado principal | Nota |
| -- | --------- | ------------ | ------ | ---------------- | ---- |
| 1 | ACTIVE | ONLINE | NORMAL | `OPERATIVA` | caso nominal |
| 2 | ACTIVE | ONLINE | WARNING | `AVISO` | anomalía de salud |
| 3 | ACTIVE | ONLINE | ERROR | `AVISO` | anomalía de salud grave |
| 4 | ACTIVE | DEGRADED | NORMAL | `AVISO` | señal intermitente |
| 5 | ACTIVE | DEGRADED | WARNING | `AVISO` | señal + salud |
| 6 | ACTIVE | DEGRADED | ERROR | `AVISO` | señal intermitente + salud grave |
| 7 | ACTIVE | OFFLINE | (cualquiera / null) | `SIN CONEXIÓN` | sin conexión |
| 8 | MAINTENANCE | null | null | `EN MANTENIMIENTO` | lifecycle domina |
| 9 | MAINTENANCE | (no aplica) | (no aplica) | `EN MANTENIMIENTO` | conectividad/salud no se computan |
| 10 | RETIRED | null | null | `RETIRADA` | terminal domina, no se oculta |
| 11 | PROVISIONING | null | null | `PROVISIONANDO` | `lastSeen=null` |
| 12 | ACTIVE | null | null | `AVISO` (datos incompletos) | health desconocida pero activa → número 12 ver §8 |
| 13 | ACTIVE | ONLINE | null | `OPERATIVA` (con nota de salud desconocida) | health sin registro aún |
| 14 | ACTIVE | null | NORMAL | `SIN CONEXIÓN`-ambiguo → `AVISO` | connectivity falta, ver §8 |
| 15 | (sin status / undefined) | — | — | `DATOS NO DISPONIBLES` (no `—` crudo) | ver §8 |

> **Decisiones de las filas dudosas (12, 13, 14) resueltas en §8 (Estados ambiguos).** La tabla aquí marca qué filas requieren reglas explícitas de datos incompletos.

---

## 7. Resolución de estados ambiguos e incompletos

**Regla fundamental (M0.1):** *Nunca presentar simplemente `—` sin contexto. Toda incertidumbre produce una lectura comprensible y explica qué dato falta.*

Casos a resolver explícitamente (valores reales):

| Caso | Comportamiento |
| ---- | -------------- |
| `lastSeen` es `null` | lifecycle se computa como `PROVISIONING` (`computeLifecycle`). Estado → `PROVISIONANDO`. No hay `—`. |
| Existe dispositivo pero todavía no transmite | Igual que arriba: `PROVISIONANDO` mientras `lastSeen=null`; tras el primer heartbeat pasa a `ACTIVE`. |
| `ONLINE` pero sin telemetría válida (`connectivity=ONLINE`, sin `lastTelemetryAt` reciente o sensores `null`) | **No es `SIN CONEXIÓN`.** La cámara comunica. → `OPERATIVA` con nota en desglose: "conectada pero aún sin datos de sensores" (progressive disclosure sobre `lastTelemetryAt`). |
| `DEGRADED` y simultáneamente anomalía de sensor | Estado → `AVISO`. `primaryReason` enumera la causa dominante (conectividad degradada y/o sensores). |
| lifecycle y conectividad aparentemente contradictorias (p. ej. `MAINTENANCE` con heartbeat reciente) | El backend no computa conectividad en MAINTENANCE (`connectivity=null`). Estado → `EN MANTENIMIENTO`. **Nunca `OPERATIVA` en mantenimiento.** |
| `ACTIVE` + `connectivity=null` + `health=null` (datos incompletos) | Estado → `AVISO` con `primaryReason` = "No hay datos suficientes para evaluar la cámara". Se explica que falta conectividad/salud. No `OPERATIVA`, no `SIN CONEXIÓN` (no probado). |
| `ACTIVE` + `health=null` (sin registro `DeviceHealth`) pero `ONLINE` | La cámara habla pero su salud es desconocida → `OPERATIVA` con nota "salud aún no evaluada" (o `AVISO` si se prioriza conservador; ver **OPEN PRODUCT QUESTION Q1** abajo). Por defecto: `OPERATIVA` + nota, porque no hay anomalía confirmada. |
| `ACTIVE` + `connectivity=null` + `health=NORMAL` | Datos parciales: no sabemos conectividad aunque la salud es buena → `AVISO` con "no hay datos de conectividad". (Fila 14.) |
| Dispositivo con `status` completamente ausente / undefined | No hay datos → mostar lectura `DATOS NO DISPONIBLES` con copy y opción de reintentar, **nunca `—` crudo**. |

> **Open Product Question Q1 (salud desconocida + ONLINE):** ¿una cámara ONLINE sin registro `DeviceHealth` debe mostrarse `OPERATIVA` (optimista, por defecto) o `AVISO` (conservador)? Se recomienda `OPERATIVA` + nota, pero requiere confirmación del producto.

---

## 8. Mapping técnico → lenguaje humano

Solo valores reales (FACT). Los identificadores técnicos permanecen en la vista experta; no dominan la superficie UX.

| Técnico | Usuario (copy) |
| ------- | -------------- |
| `connectivity=ONLINE` | En línea |
| `connectivity=DEGRADED` | Con conexión, pero con una anomalía (señal intermitente) |
| `connectivity=OFFLINE` | Sin conexión |
| `lifecycle=ACTIVE` | En servicio |
| `lifecycle=PROVISIONING` | Recién registrada / Aprovisionando |
| `lifecycle=MAINTENANCE` | En mantenimiento |
| `lifecycle=RETIRED` | Retirada |
| `health=NORMAL` | Saludable / Todo OK |
| `health=WARNING` | Advertencia |
| `health=ERROR` | Error / Fallo |
| `sensor AHT21 false` (vía health WARNING) | Sensor de temperatura/humedad con anomalía |
| `sensor ENS160 false` (vía health WARNING) | Sensor de aire (CO₂/VOC) con anomalía |
| `i2cHealthy false` (vía health ERROR) | Fallo de comunicación con los sensores |
| `heartbeatsHealthy false` (vía health ERROR) | La cámara no confirma su funcionamiento |
| `bootTestPassed false` (vía health ERROR) | Fallo al encender |

**Estados primarios derivados del mapping:**

| Estado principal | Copy |
| ---------------- | ---- |
| `OPERATIVA` | "Operativa" |
| `SIN CONEXIÓN` | "Sin conexión" |
| `EN MANTENIMIENTO` | "En mantenimiento" |
| `AVISO` | "Aviso" |
| `PROVISIONANDO` | "Aprovisionando" |
| `RETIRADA` | "Retirada" |
| (dato ausente) | "Datos no disponibles" |

---

## 9. Contrato semántico frontend/backend

Determinar dónde vive la derivación: **única fuente de verdad en el backend.**

### 9.1 Datos fuente (que debería recibir el frontend)
Por cámara, el backend ya entrega (FACT: `api.js` serrulización + `/connectivity`):

```
status:        { connectivity, health, lifecycle }   // ya computado por computeStatus
lifecycle:     ...
lastSeen:      ...
lastTelemetryAt, lastCommandAt, lastAckAt
secondsSinceLastSeen
heartbeatInterval, degradedThreshold, offlineThreshold
maintenanceMode
diagnostics:   { i2c, sensorAht21, sensorEns160, heartbeatsHealthy, staleTaskMask, bootTestPassed, freeHeap, rebootCount, uptime }
```

### 9.2 Estado derivado (que el frontend debe recibir o poder construir sin reinterpretar la precedencia)
Se propone que el backend (o una capa única de derivación) exponga el primario para **no duplicar la regla de precedencia**:

```
primaryStatus:   'OPERATIVA' | 'SIN CONEXIÓN' | 'EN MANTENIMIENTO' | 'AVISO' | 'PROVISIONANDO' | 'RETIRADA' | 'DATOS_NO_DISPONIBLES'
primaryLabel:    copy corto legible
primaryReason:   causa dominante legible (p. ej. "señal intermitente", "sensor de temperatura con anomalía", "datos insuficientes")
secondaryStates: { connectivity: {label, …}, health: {label, …}, lifecycle: {label, …} }
lastTransmission: { secondsSinceLastSeen, heartbeatInterval, degradedThreshold, offlineThreshold, lastTelemetryAt }
technicalDetails: { rssi, heap, ids, firmware, diagnostics, alarmas, control_eval refs... }   // vista experta
```

**Decisión de emplazamiento (justificada):**
- La **regla de precedencia y el mapping** se calculan en **backend** (junto a `computeStatus`), que ya es la fuente de verdad del estado compuesto. El frontend **consume** `primaryStatus`/`primaryLabel`/`primaryReason` y `secondaryStates` **sin reimplementar** la precedencia.
- Esto favorece: (a) una única fuente de verdad, (b) comportamiento idéntico en todas las superficies, (c) reglas de negocio versionables/auditables en backend.
- El frontend solo aplica **presentación** (color, jerarquía, Progressive Disclosure) según `primaryStatus`.

> **Nota de alcance:** la adición de `primaryStatus`/`primaryReason` al payload es un **enriquecimiento no destructivo** (añadir campos), compatible con el contrato actual y con la restricción M0.1 de "no implementar todavía / cambios de modelo requieren autorización posterior". Se documenta aquí como **dependencia de implementación futura**, no como cambio a ejecutar ahora.

---

## 10. Componente semántico compartido: `CameraStatus` (conceptual)

- **Propósito:** representar el estado de una cámara de forma única y consistente en todas las superficies, usando el contrato de §9.
- **Input (props):** el objeto de estado derivado de §9 (o `{ status, primaryStatus, primaryLabel, primaryReason, secondaryStates, lastTransmission, technicalDetails }`), sin lógica de negocio propia.
- **Output visual:**
  - Nivel primario: badge/dot + `primaryLabel` (de `primaryStatus`).
  - Nivel secundario (desplegable): `secondaryStates` por eje + `lastTransmission`.
  - Vista experta (expandible): `technicalDetails`.
  - Acción opcional ligada a `AVISO` (conecta a D3).
- **Estados internos que renderiza (no define):** los 6 `primaryStatus` + `DATOS_NO_DISPONIBLES`.
- **Responsabilidades:** presentar; aplicar Progressive Disclosure; mostrar `primaryReason`; enlazar acción; **NO** derivar precedencia.
- **Qué NO debe hacer:** NO computar `primaryStatus` a partir de `{connectivity,health,lifecycle}` en el frontend (eso vive en backend); NO ocultar ejes; NO definir `—` como estado.
- **Superficies que lo consumen (del audit):**
  - Dashboard / Vista General (D1).
  - Detalle de cámara (`DeviceDetailPage` — hoy `DeviceConnectivityPanel`).
  - Ciclos (`CyclesPage`, `CycleDetailPage`) — al asociar cámara a ciclo.
  - Alertas / Eventos (`AlarmsPage`, `EventsPage`) — estado de la cámara en contexto de alerta.
  - Cualquier lista de cámaras (dispositivos).
  - Aprovisionamiento (estado `PROVISIONANDO`).

---

## 11. Progressive Disclosure

**Regla:** *No eliminar información; cambiar su jerarquía.*

### Nivel primario (responde: "¿Cómo está esta cámara?")
- Badge/dot + `primaryLabel` (Operativa / Sin conexión / En mantenimiento / Aviso / Aprovisionando / Retirada).
- Sí/No claro con color semántico.

### Nivel secundario (operacional — expandible)
- Conectividad (En línea / Degradada / Sin conexión).
- Última transmisión (hace X / continua).
- Salud (Saludable / Advertencia / Error / No evaluada).
- Ciclo de vida (En servicio / En mantenimiento / Retirada / Aprovisionando).
- Anomalía concreta (`primaryReason`).

### Nivel experto (técnica — bajo demanda)
- RSSI/dBm, heap, firmware, Rev. HW, IDs, MAC.
- Valores crudos (ppm/ppb, telemetría exacta).
- `control_eval`, ACK, diagnóstico de subsistemas (I2C/AHT21/ENS160), uptime, reboot.
- Referencias a alarmas/eventos técnicos.

---

## 12. Relación D2 → D1

- **D1 (Vista General) consume el estado principal de cámara** producido por D2 **sin reinterpretarlo**: usa `primaryStatus`/`primaryLabel`/`primaryReason` para cada cámara de la lista.
- **Regla anti-métrica-arbitraria (M0.1):** D1 NO crea una métrica nueva. El **indicador de bienestar** de D1 se construye a partir de lo que D2 ya proporciona:
  - estado de cámara (`primaryStatus`),
  - razones (`primaryReason`),
  - anomalías (vía ejes/alarmas),
  - más ciclo y fase (del modelo de cultivo).
- **No duplicar lógica:** D1 agrega nivel de cultivo (ciclo + fase) sobre el estado de las cámaras; la semántica de estado de cámara vive únicamente en D2.
- **Efecto:** mismo estado en todas las superficies; D1 no rompe coherencia.

---

## 13. Casos de aceptación (verificables)

1. Un usuario puede identificar el estado de una cámara sin conocer `ONLINE`, `DEGRADED`, `ACTIVE`, etc.
2. `ONLINE + ACTIVE + health NORMAL` → representado como `OPERATIVA`.
3. `OFFLINE + ACTIVE` → representado como `SIN CONEXIÓN`.
4. `ONLINE + MAINTENANCE` → representado como `EN MANTENIMIENTO`.
5. `ONLINE + ACTIVE + sensor fault` → representado como `AVISO`.
6. `RETIRED` nunca queda oculto por conectividad/salud → `RETIRADA`.
7. Los tres ejes técnicos siguen siendo accesibles (Secondary/Experto).
8. Ningún estado ambiguo termina simplemente en `—` (ver §7).
9. La misma combinación de datos produce el mismo estado en todas las superficies.
10. `PROVISIONANDO` aparece mientras `lastSeen=null`.
11. `ACTIVE` + `health=ERROR` → `AVISO` con `primaryReason` que explica el fallo.
12. `ACTIVE` + `DEGRADED` → `AVISO` con "señal intermitente".
13. Estado con datos ausentes → lectura legible + explicación del dato que falta.

---

## 14. Casos límite (resultas de inspeccionar el modelo real)

| Caso límite | Resolución |
| ----------- | ---------- |
| Dispositivo nuevo (sin `lastSeen`) | `PROVISIONANDO`. |
| Dispositivo sin heartbeat | Con `lastSeen` vencido → conectividad `OFFLINE` → `SIN CONEXIÓN` (o `AVISO` si aún en ventana degradada). |
| Telemetría atrasada (heartbeat OK, telemetría no) | No es desconexión; `OPERATIVA` con nota "sin datos de sensores aún" (usa `lastTelemetryAt`). |
| Sensor individual fallando | Vía `DeviceHealth.sensorAht21/sensorEns160=false` → salud `WARNING` → `AVISO` con causa. |
| Múltiples sensores fallando | Salud `WARNING`/`ERROR` → `AVISO` con `primaryReason` que enumera los sensores afectados. |
| Lifecycle `RETIRED` | `RETIRADA`; conectividad/salud se ignoran (backend las pone a `null`). |
| `MAINTENANCE` + `OFFLINE` signal | No hay conflicto: en `MAINTENANCE` la conectividad no se computa → `EN MANTENIMIENTO`. |
| Datos parcialmente ausentes (`health=null` con `ACTIVE`) | `OPERATIVA` + nota "salud aún no evaluada" (por defecto; ver **Q1**). |
| Inconsistencia entre `Device` (lifecycle) y `DeviceHealth` (métricas) | Saluda el `lifecycle` de `Device` como autoridad de ciclo de vida; `DeviceHealth` solo alimenta `health`. El estado compuesto ya las combina (`computeStatus`). |
| Estado `undefined` / sin datos | `DATOS_NO_DISPONIBLES` con copy y reintentar; nunca `—` crudo. |
| `ACTIVE` + `connectivity=null` + `health=NORMAL` | `AVISO` con "no hay datos de conectividad" (fila 14 de la tabla). |

---

## 15. Open Product Questions

- **Q1 — Salud desconocida (ONLINE + health=null):** ¿`OPERATIVA` (optimista, recomendado) o `AVISO` (conservador)? Recomendado: `OPERATIVA` + nota "salud aún no evaluada", para no alarmar sin evidencia.
- **Q2 — Sensor-level vs device-level health:** el modelo `Sensor` permite `FAULT` por sensor, pero el estado compuesto expone solo `health` de dispositivo (`WARNING/ERROR`). ¿Se desea que `AVISO` desglose anomalías **por sensor** (exigir que el payload añada un resumen de sensores), o basta la causa a nivel de cámara derivada de `DeviceHealth`? (Afecta al contrato de §9).
- **Q3 — Severidad dentro de `AVISO`:** `AVISO` agrupa `DEGRADED`, `WARNING` y `ERROR`. ¿Se quiere diferenciar visualmente "aviso leve" de "aviso grave" dentro de los 6 estados, o se delega la gradación al modelo de alertas (D3)? Recomendado: delegar a D3, manteniendo 6 estados (M0.1 no aprobó más).

---

## 16. Decisiones explícitamente congeladas

- Los **6 estados principales** de M0.1 (no se agregan nuevos).
- **Una lectura principal + desglose por ejes.**
- **Regla de precedencia:** Lifecycle terminal/mantenimiento → Conectividad → Salud; anomalía no crítica eleva a `AVISO`.
- **No eliminar información técnica; re-jerarquizar mediante Progressive Disclosure.**
- **Única fuente de verdad para la semántica: backend** (junto a `computeStatus`); el frontend consume el estado derivado sin reimplementar la precedencia.
- **Nunca `—` sin contexto**; estados ambiguos producen lectura legible + explicación del dato faltante.
- **`RETIrada` nunca oculta por conectividad/salud.**
- **Relación D2 → D1:** Vista General consume el estado sin reinterpretarlo; bienestar NO es métrica arbitraria.

---

## 17. Elementos todavía fuera de alcance (implementación futura)

- Añadir `primaryStatus`/`primaryLabel`/`primaryReason`/`secondaryStates` al payload de backend (enriquecimiento no destructivo) — **requiere autorización de implementación posterior** (no es cambio a ejecutar en M0.2).
- Estandarizar el contrato para exponer anomalías por sensor (Q2), si se decide.
- Crear el componente frontend `CameraStatus`.
- Refactor de `DeviceConnectivityPanel` y de las superficies consumidoras.
- Definir el indicador de bienestar de D1 (fase D1 posterior).
- Integrar acción recomendada de `AVISO` con el modelo de alertas (D3).

---

## 18. Regla de cierre y siguiente paso

- **M0.2 queda LISTO PARA REVISIÓN/APROBACIÓN** antes de comenzar la implementación de D2.
- **No se implementó nada** (código, firmware, hardware, migraciones, contratos).
- **Governance respetada:** M0.1 Product Decision → **M0.2 Semantic Specification** → aprobación → Implementation Plan → código.

**Una vez aprobado M0.2**, el siguiente paso autorizado es el **Implementation Plan de D2** (que definirá, sin ejecutar aún, el enriquecimiento de contratos y el componente `CameraStatus`), quedando **bloqueado** cualquier cambio de firmware/hardware conforme al gate M0.1.
