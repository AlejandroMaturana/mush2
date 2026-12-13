# M0.3 — Implementation Plan — Mush2

> **Tipo:** Implementation Plan (plan técnico ejecutable y trazable). **No autoriza por sí solo escribir código.**
> **Fuentes obligatorias:**
> 1. `docs/project/m0-1-product-decisions-gate.md` (decisiones D1–D4 aprobadas + orden).
> 2. `docs/project/m0-2-camera-state-semantic-spec.md` (modelo semántico cerrrado de cámara).
> 3. `docs/design/ux-audit-blueprint.md` (hallazgos C/H).
> 4. Código fuente real (backend/frontend) solo para determinar puntos de integración.
> **Orden obligatorio:** D2 → D1 → D3 → D4.
> **Estado:** LISTO PARA REVISIÓN/APROBACIÓN. **No** se escribió código, firmware, hardware, migraciones ni contratos en esta fase.

---

## 0. Gating y reglas transversales (no negociables)

- **No escribir código** en M0.3; el plan solo define tareas, archivos y criterios para la etapa de implementación (que comienza tras aprobar este plan).
- **No modificar firmware ni hardware** en ninguna decisión (prohibición explícita M0.1 y D4 condicional).
- **No ejecutar migraciones** ni **modificar contratos/API todavía** — todo cambio de contrato/endpoint/modelo queda descrito y **bloqueado** a una etapa posterior autorizada.
- **No inventar** endpoints, campos, estados ni reglas de negocio. Todo mapeo usa valores reales verificados (esta sección referencia las fuentes exactas).
- **Diferenciar explícitamente lo existente (EXISTE/FACT) de lo que debe construirse (BUILD).**
- **Decisiones abiertas Q1, Q2, Q3 (M0.2 §15) permanecen ABIERTAS** y no se convierten silenciosamente en requisitos; cada bloque que depende de ellas las lista como **bloqueador de decisión abierta** con opción por defecto explícita.
- **Backend es la fuente de verdad semántica** del estado de cámara; **frontend NO reimplementa la precedencia**.
- Las tareas pueden ejecutarse en paralelo solo cuando sus dependencias lo permitan; el **orden D2 → D1 → D3 → D4** es obligatorio en cuanto a **inicio de implementación de D1** (depende de D2). D3 y D4 pueden diseñarse/planificarse desde ya, pero su tramo de implementación respeta las dependencias indicadas.

---

## 1. Arquitectura de implementación propuesta

### 1.1 Principio rector: una sola fuente de verdad semántica en backend

El estado compuesto `{ connectivity, health, lifecycle }` **ya** se computa en backend (`backend/src/services/deviceHealthService.js` `computeStatus`, ADR-025). La precedencia **hoy también existe duplicada en frontend** (`frontend/src/shared/constants/deviceStatus.js` `getPrimaryStatus`). M0.2 §9 y la regla M0.1 establecen que la precedencia/mapping deben vivir en **una única fuente (backend)**.

**Estrategia:** introducir una **capa de derivación semántica en backend** (función/select puro junto a `computeStatus`) que, a partir del status compuesto, produzca `primaryStatus`, `primaryLabel`, `primaryReason` y `secondaryStates`. Esta capa se serializa en los payloads existentes de `GET /devices`, `GET /devices/:id` y `/connectivity` como **enriquecimiento no destructivo** (añadir campos, no eliminar ninguno). El frontend, por su parte, deja de reimplementar la precedencia y solo mapea presentación (color/jerarquía/Progressive Disclosure) a partir de esos campos — **cuando se implemente**, el componente `CameraStatus` consumirá `primaryStatus`/`secondaryStates`, sin re-derivar.

> **Nota de alcance M0.3:** este plan **no ejecuta** la adición de campos ni la creación del componente; solo los especifica como tareas (T2/T3/T6) para la fase de implementación autorizada posterior. Todo cambio de contrato permanece **bloqueado** hasta dicha autorización.

### 1.2 Bloques de la arquitectura

| Bloque | Capa | Responsabilidad |
| --- | --- | --- |
| B1 · Derivación semántica de cámara | Backend (nuevo módulo junto a `deviceHealthService`) | `primaryStatus`/`primaryLabel`/`primaryReason`/`secondaryStates` a partir de `status` (decision table M0.2 §6). |
| B2 · Serialización (enrich SDK) | Backend (`api.js`, `analytics.js`) | Añadir campos derivados a payloads existentes, sin romper campos actuales. |
| B3 · Componente compartido `CameraStatus` | Frontend (nuevo componente) | Render una lectura principal + desglose por ejes + Progressive Disclosure; **sin lógica de negocio**. |
| B4 · Consumidores | Frontend (`DashboardPage`, `DeviceConnectivityPanel`, `DeviceDetailPage`, listas) | Reemplazar la derivación local por el consumo de B3 / campos derivados. |
| B5 · Vista General (D1) | Frontend (`DashboardPage`) + datos de `analytics.js` | Rediseño orientado al cultivo; bienestar derivado (no arbitrario). |
| B6 · Alertas Quick Win UX (D3 N1) | Frontend (`AlarmsPage`, `EventFeed`, `EventsPage`) | Traducción 5 niveles con datos existentes; jerarquía visual. |
| B7 · Onboarding UX (D4) | Frontend (`HomeRedirect`, rutas, nuevas vistas) | Flujo guiado progresivo; **paso de provisioning BLOCKED** hasta validar firmware/hardware. |

> B1/B2 y B3/B4 son las dos caras del "contrato semántico" de D2. B3 NO debe implementarse antes de que exista B1/B2 (o, si se va a fondo técnico primero, debe coexistir con una derivación única — ver T3 dependencia de contrato).

---

## 2. Secuencia de tareas (D2 → D1 → D3 → D4)

> Cada tarea indica **origen**: `M0.1 D2/D1/D3/D4`, `M0.2 §N`, y `Audit C-x/H-x`.

### FASE A — D2 · Componente semántico de estado de cámara

#### T1 — Consolidar glosario de términos UI (prerequisito transversal)
- **Origen:** Audit §24.1, principio P2.
- **Objetivo:** definir vocabulario único (cámara→dispositivo, telemetría→datos, alarmas→alertas, severidad→crítico/observación/información, etc.) que D2/D1/D3/D4 usarán.
- **Archivos afectados:** `docs/design/` (nuevo glosario) + referencia en contratos. Sin código.
- **Backend:** ninguno. **Frontend:** ninguno (solo referencia).
- **API/contrato:** ninguno (documento normativo).
- **Datos/modelos:** ninguno (vocabulario).
- **Dependencias:** ninguna.
- **Riesgos:** bajo.
- **Tests:** ninguno (documento). **Criterios de aceptación:** glosario aprobado y usado en copies de T3/T6/T8/T10.

#### T2 — Derivación semántica en backend (`primaryStatus/primaryLabel/primaryReason/secondaryStates`)
- **Origen:** M0.1 D2; M0.2 §4, §5, §6, §7, §8, §9.
- **Objetivo:** empezar el "contrato semántico" en backend (fuente única de verdad); convertir la decision table (M0.2 §6) y la resolución de ambiguos (§7) en una función pura determinista, junto a `computeStatus`.
- **Archivos/componentes afectados (BUILD):** nuevo módulo (p. ej. `backend/src/services/cameraStatusSemantics.js` o extensión de `deviceHealthService.js`) con la decision table y el mapping técnico→humano de M0.2 §8. **No** toca el DOMINIO existente.
- **Backend:** función `derivePrimaryStatus(status, extra)` → `{ primaryStatus, primaryLabel, primaryReason, secondaryStates }`. Valores reales de status compuesto (`CONNECTIVITY`, `HEALTH_CONDITION`, `LIFECYCLE`).
- **Frontend:** ninguno en esta tarea.
- **API/contrato:** NO se agrega campos todavía; la función solo existe (autorizada a implementarse como artefacto de backend interno). La **serialización** se hace en T3 cuando se autorice el cambio de payload.
- **Datos/modelos involucrados:** `Device` (lifecycle, lastSeen, heartbeatInterval, staleMultiplier, offlineMultiplier), `DeviceHealth` (i2cHealthy, sensorAht21, sensorEns160, heartbeatsHealthy, bootTestPassed, staleTaskMask, freeHeap), `status` compuesto.
- **Dependencias:** T1 (glosario para labels). **Bloqueador abierto:** Q1, Q2, Q3 (usar default recomendado: Q1 `OPERATIVA`+nota, Q2 device-level, Q3 no diferenciar; marcado como pendiente de confirmación).
- **Riesgos:** divergencia entre la decision table implementada y `getPrimaryStatus` actual (mitigar con test de paridad T14). **No** inventar estados: solo los 6 + `DATOS_NO_DISPONIBLES`.
- **Tests requeridos (BUILD):** `backend/src/__tests__/cameraStatusSemantics.test.js` — tabla completa §6 (15 filas) + casos §7 (ambiguos) + §14 (límite). Test de paridad con la decision table.
- **Criterios de aceptación:** la función produce exactamente los estados de M0.2 §6 para todas las combinaciones reales; no introduce estados nuevos; resuelve ambigüedades de §7.
- **Fuera de alcance:** serialización en payload (T3), componente frontend (T6).

#### T3 — Enriquecimiento no destructivo de payloads (contrato semántico habilitado)
- **Origen:** M0.1 D2; M0.2 §9; Audit C-1.
- **Objetivo:** exponer `primaryStatus/primaryLabel/primaryReason/secondaryStates/lastTransmission` en los payloads existentes, **sin eliminar** ningún campo actual (`status`, `secondsSinceLastSeen`, `diagnostics`, etc.) para mantener compatibilidad backward.
- **Archivos afectados (BUILD):** `backend/src/routes/api.js:52` (GET /devices enriquecido), `api.js:227` (GET /devices/:id), `deviceHealthService.js` `buildHealthPayload` (para `/connectivity`), y `analytics.js:102` (GET /:id/analytics) — **corrigiendo** además que `analytics.js` hoy llama `getStatusFromDevice(device)` **sin** `latestHealth` (gap real detectado): pasar el health para consistencia.
- **Backend:** aplicar B2 (fill de campos derivados) en los 3 puntos de serialización.
- **Frontend:** ninguno en esta tarea (solo se preparan consumidores en T6).
- **API/contrato:** **Este es el único cambio de contrato previsto en el plan D2, y queda BLOQUEADO** hasta autorización de implementación de la etapa correspondiente (M0.1 §7.3 prohíbe implementar endpoints/cambios de modelo sin fase posterior que lo autorice). Aquí solo se especifica el esquema; no se ejecuta.
- **Datos/modelos:** mismos que T2 + `sensor`/`lastTelemetryAt`/`lastAckAt`/`lastCommandAt`/`diagnostics`.
- **Dependencias:** T2. **Bloqueador:** autorización de implementación de contrato + Q2 (si se decide per-sensor, cambia `secondaryStates`).
- **Riesgos:** romper consumidores si algún frontend asume shapes fijos (mitigar con contrato test `rest-api-contract.test.ts`); no regresión de campos existentes (mitigar con `backward-compatibility.test.ts`).
- **Tests (BUILD):** actualizar `contract/rest-api-contract.test.ts` y `regression/REG-003` si aplica; añadir aserciones de que `status` se conserva y se añaden los 4 campos derivados.
- **Criterios de aceptación:** payload antiguo íntegro + 4 campos nuevos; `analytics.js` usa el health real.
- **Fuera de alcance:** cualquier endpoint nuevo; cambio de tipos de campo.

#### T4 — (Verificación) sin regresión del DOMINIO de estado existente
- **Origen:** M0.2 §5, ADR-025.
- **Objetivo:** asegurar que la nueva derivación **no altera** `computeStatus` (conectividad/salud/ciclo) que el backend ya computa correctamente.
- **Archivos afectados (BUILD/EXISTE):** `backend/src/services/deviceHealthService.js` (solo añadir, no modificar lógica base).
- **Tests (BUILD):** mantener/extender `__tests__/deviceHealthService.test.js` y `deviceHealthServiceBatch.test.js` verificando que `computeStatus` no cambia su contrato.
- **Criterios de aceptación:** suite existente de `deviceHealthService` en verde sin cambios de comportamiento.

#### T5 — (Trazabilidad de datos para D1) `GET /:id/analytics` consistente con D2
- **Origen:** M0.1 D1 (depende D2); Audit H-5, C-5.
- **Objetivo:** el endpoint analítico que alimenta la Vista General (B5/D1) expone el estado de cámara conforme a D2 (misma fuente), además de telemetría, riesgos y ciclo.
- **Archivos (BUILD):** `backend/src/routes/analytics.js` (inyectar `latestHealth` en `getStatusFromDevice` y añadir campos derivados cuando T3 lo permita).
- **Dependencias:** T2, T3. **Riesgos:** cambio de comportamiento percibido en la pestaña de análisis (real; documentar).
- **Tests:** actualizar contrato de analytics; test de que el estado derivado coincide con `/devices/:id`.
- **Criterios de aceptación:** `analytics` y device detail producen el mismo `primaryStatus` para la misma cámara.

> **M0.2 §12 — D1 no crea métrica:** el `primaryStatus/primaryReason/anomalías` producen por D2 son la base; `analytics.js` ya agrega `risks` (condensación/estrés térmico/hídrico) + `cycle` (fase, días) — suficiente para que D1 derive bienestar sin métrica arbitraria (T8).

### FASE B — D1 · Vista General híbrida (consume D2)

#### T6 — Componente compartido `CameraStatus` (frontend)
- **Origen:** M0.1 D2; M0.2 §10, §11; Audit C-1, P2, P3.
- **Objetivo:** componente único que representa el estado de una cámara: badge primario (`primaryLabel`), desglose por ejes (`secondaryStates`), última transmisión, `primaryReason`, y vista experta (`technicalDetails`) bajo Progressive Disclosure. **Input = objetos del contrato de T2/T3; sin lógica de negocio.**
- **Archivos (BUILD):** nuevo `frontend/src/shared/components/CameraStatus.jsx` (+ `__tests__/CameraStatus.test.jsx`). Sustituye usos locales de `getPrimaryStatus` en superficies.
- **Frontend:** renderiza los 6 estados + `DATOS_NO_DISPONIBLES`; colores/tokens semánticos (verde/ámbar/rojo/info/outline). NO reimplementa precedencia.
- **API/contrato:** consume `primaryStatus/primaryLabel/primaryReason/secondaryStates/lastTransmission/technicalDetails`.
- **Dependencias:** T2/T3 (contrato). **Bloqueador abierto:** Q2/Q3 (afectan a qué muestra el desglose).
- **Riesgos:** duplicar visual si no se adopta globalmente (mitigar: usarlo en Dashboard, Connectivity, Detail).
- **Tests (BUILD):** render de los 6 estados + datos ausentes; verifica que muestra `primaryReason` para AVISO; no `—` crudo.
- **Criterios de aceptación:** acepta M0.2 §13 casos 1–13 como casos de acep. de UI.
- **Fuera de alcance:** cambiar el modelo de negocio; fetching.

#### T7 — Refactor de `DeviceConnectivityPanel` y detalle para usar `CameraStatus`
- **Origen:** M0.1 D2; M0.2 §10; Audit C-1, C-2.
- **Objetivo:** alinear la superficie de detalle (que ya tiene desglose por ejes + diagnóstico, `DeviceConnectivityPanel.jsx:74-122`) con el componente compartido; el diagnóstico técnico (I2C/AHT21/ENS160/heap, `DiagChip`) pasa a la **vista experta**.
- **Archivos (BUILD):** `frontend/src/features/devices/components/DeviceConnectivityPanel.jsx`, `DeviceDetailPage.jsx`.
- **Frontend:** reemplazar `getPrimaryStatus` por `CameraStatus`; mover diagnóstico técnico a Progressive Disclosure (M0.2 §11 experto).
- **Riesgos:** cambiar el layout actual (real). Mitigar con prueba de regresión visual.
- **Tests (BUILD):** snapshot/component test de que el desglose por ejes sigue accesible (secundario).
- **Criterios de aceptación:** el detalle muestra una lectura principal clara + desglose colapsable + diagnóstico técnico bajo demanda.

#### T8 — Rediseño Vista General orientada al cultivo + indicador de bienestar derivado (D1)
- **Origen:** M0.1 D1; M0.2 §12; Audit C-5, H-5 (N+1), P1.
- **Objetivo:** el dashboard responde primero "¿cómo está mi cultivo?" (ciclo activo + fase + alertas pendientes + 1 bienestar derivado) y después "¿cómo están mis cámaras?" usando D2. **Bienestar NO es métrica arbitraria.**
- **Archivos (BUILD):** `frontend/src/features/dashboard/pages/DashboardPage.jsx` (re-layout + tarjetas de cultivo + lista de cámaras con `CameraStatus`).
- **Backend:** resolver **H-5 (N+1)** — hoy `DashboardPage.jsx:95` hace `Promise.all(getLatestTelemetry)` por dispositivo; requiere un **endpoint agregado de estado/telemetría** (nuevo; **BLOQUEADO** hasta autorización, M0.1 §7.3). Se especifica aquí como tarea separada T9.
- **Datos/modelos:** `CultivationCycle` (status, currentPhase, daysElapsed, species), `analytics` `risks`, `Alarm` (activas), `status` derivado D2.
- **Derivación de bienestar (regla, no inventa métrica):** combina (pesos por definir en DoD/producto, no inventar umbrales biológicos): estado primario de cámaras (D2) + alertas activas + riesgos biológicos de `analytics` + estado/fase del ciclo. **Q de producto:** la fórmula exacta de pesos es una **decisión abierta** (ver §7 “Decisiones abiertas” D-5); este plan la deja parametrizable, no fija umbrales biológicos no respaldados.
- **Dependencias:** D2 (T2/T3/T6), T5 (analytics), T9 (agregado). **Bloqueador:** T9 (contrato nuevo) para eliminar N+1; sin él, fallback funcional mantiene Dashboard actual.
- **Riesgos:** romper la tabla existente si se descarta; mantener Vista experta/dispositivos accesible (P3). Mitigar conservando la vista de dispositivos tras un expandir.
- **Tests (BUILD):** `DashboardPage.test.jsx` — render estado vacío, con ciclo activo, con alarmas, con cámara AVISO (muestra primaryReason), bienestar derivado coherente.
- **Criterios de aceptación:** un neófito responde "¿cómo está mi cultivo?" con una lectura; cámaras muestran D2; la vista experta conserva los datos crudos; sin `—` crudo.
- **Fuera de alcance:** modificar telemetría; inventar métricas biológicas.

#### T9 — Endpoint agregado de estado/telemetría para el dashboard (resuelve H-5)
- **Origen:** Audit H-5, C-5; M0.1 D1 (dependencia técnica).
- **Objetivo:** una sola petición que devuelva, por cámara del usuario, `status` derivado D2 + última telemetría, evitando N+1.
- **Archivos/contrato:** **NUEVO endpoint** (p. ej. `GET /dashboard/summary` o reutilización de `/devices` + telemetría agregada). **Diseño especificado, implementación BLOQUEADA** (M0.1 §7.3 prohíbe endpoints sin fase autorizada).
- **Datos/modelos:** `Device`, `Telemetry`, `DeviceHealth`, `Alarm`, `CultivationCycle`.
- **Dependencias:** T2/T3 (estado derivado). **Riesgos:** costo de mantenimiento; regresión de contrato.
- **Tests:** ruta agregada en `rest-api-contract.test.ts` (cuando se implemente).
- **Criterios de aceptación:** 1 request en vez de N+1 para el dashboard; campos D2 incluidos.

### FASE C — D3 · Alertas (tramo UX como Quick Win; backend planificado)

#### T10 — Traducción 5 niveles de alerta (Quick Win UX) — Nivel 1 D3
- **Origen:** M0.1 D3 (Nivel 1 Quick Win); Audit C-3, H-4, M-14; M0.2 §4.4 (AVISO conecta con D3).
- **Objetivo:** sin tocar backend, renderizar cada alerta con el patrón **Qué ocurrió → Qué significa → Qué impacto → Qué debería hacer → Cómo verificar**, usando la información ya disponible (`type`, `severity`, `message`, `sensorType`, `currentValue`, `threshold`, `resolvedAt`, `isAcknowledged`, `Device`).
- **Archivos (BUILD):** `frontend/src/features/alarms/pages/AlarmsPage.jsx`, y el feed de eventos `shared/components/EventFeed.jsx` / `events/pages/EventsPage.jsx` (para H-4 ponerlo detrás de Progressive Disclosure).
- **Frontend:** mapear `type` (SENSOR_FAULT/OUT_OF_RANGE/DISCONNECTED/SYSTEM_ERROR/THRESHOLD_CROSSED) y `severity` (LOW/MEDIUM/HIGH/CRITICAL) a lenguaje cotidiano (Crítico/Observación/Información) con copy accionable. **No inventar recomendaciones de hardware no respaldadas** (límite M0.1 D3).
- **Backend:** ninguno en N1.
- **Datos/modelos:** `Alarm` (todos los campos reales), `Device` (chamberName).
- **Dependencias:** T1 (glosario), T6 (si la alerta enlaza estado de cámara → D2). **Bloqueador abierto:** Q3 (si se quiere diferenciar AVISO grave/leve se delega aquí).
- **Riesgos:** severidades/acciones curatoriales; sin datos backend → algunos de los 5 niveles quedan aproximados por copy (permitido; no inventar hardware).
- **Tests (BUILD):** `AlarmsPage.test.jsx` — render de cada tipo/severidad con 5 niveles; acciones ACK/RESOLVE intactas; sin jerga.
- **Criterios de aceptación:** un neófito entiende "qué debería hacer" ante una alarma; las acciones existentes (ack/resolve) no cambian.
- **Fuera de alcance:** Nivel 2 backend (T11).

#### T11 — Capacidad backend de alertas (planificada, NO implementada) — Nivel 2 D3
- **Origen:** M0.1 D3 (Nivel 2 planificado); Audit C-3, M-14.
- **Objetivo (plan):** centralizar la acción recomendada en servicio, normalizar mensaje, exponer `isAcknowledged`/`resolvedAt`/`acknowledgedBy` de forma adecuada, e integrar con riesgo biológico.
- **Archivos (PLAN):** `backend/src/services/` (nuevo `alertTranslationService` o campos derivados en serializer de alarmas), `backend/src/routes/` (serialización de alarmas).
- **Backend:** derivación de `what/meaning/impact/action/verify` en servicio (fuente única), a partir del modelo `Alarm`.
- **API/contrato:** **NUEVOS campos en respuesta de alarmas; BLOQUEADO** (no se implementa; se planifica).
- **Dependencias:** T10 (copy validado), T2 (lenguaje compartido), riesgo biológico existente (`analytics`).
- **Riesgos:** duplicar lógica de traducción entre N1 (frontend) y N2 (backend) → mitigar: N1 es provisional por definición M0.1; N2 lo sustituye.
- **Tests (PLAN, cuando se implemente):** `alertTranslation` unit + contrato de alarmas.
- **Criterios de aceptación (cuando se implemente):** la acción recomendada vive en backend; mismo message en todas las superficies.
- **Fuera de alcance (ahora):** implementar N2; tocar `Alarm` model.

### FASE D — D4 · Onboarding (UX diseñado; provisioning BLOCKED)

#### T12 — Diseño y primer tramo UX del onboarding (Registro → … → Primer ciclo)
- **Origen:** M0.1 D4 (AUTORIZADO: diseñar UX); Audit C-6, H-3; Audit §20 Fase D.
- **Objetivo:** flujo guiado progresivo, no técnico, para el neófito. **No** modifica firmware/hardware.
- **Archivos (BUILD):** `frontend/src/features/auth/pages/HomeRedirect.jsx` (routing de primer-cultivo, hoy solo redirige a `/overview`), `app/routes.jsx`, nuevas vistas de onboarding (paso 1 enrutado), `DashboardPage.jsx` EmptyState (hoy "Sin dispositivos — Conecte su primera cámara").
- **Frontend:** pasos Registro → Primera cámara → Conexión (UNABLE: sistema) → Configuración → Cámara operativa → Primer ciclo; Progressive Disclosure para técnico.
- **Backend:** none (UX pura en este tramo).
- **Datos/modelos:** `CultivationCycle` (para "Primer ciclo"), `Device` (para estado cámaras D2).
- **Dependencias:** T1 (glosario), T6 (estado D2 en "cámara operativa"), T8 (Vista General destino).
- **Riesgos:** la UX depende de poder completar "Conexión/Provisioning" (BLOCKED). Mitigar: diseñar los pasos pre-provisioning (Registro, Registro de cámara, guía) y dejar el paso de provisioning con un "próximamente/ver manual" hasta validar firmware/hardware.
- **Tests (BUILD, para pasos habilitados):** `HomeRedirect` enruta a onboarding si hay 0 cámaras; vista de bienvenida; paso "primer ciclo" enlaza a creación.
- **Criterios de aceptación (tramo UX):** el usuario llega desde registro a una guía, no a una pantalla vacía técnica; sin asumir BLE/RED.
- **Fuera de alcance (ahora):** paso de provisioning funcional (T13 BLOCKED).

#### T13 — Provisioning guiado (BLOCKED: depende de validación firmware/hardware)
- **Origen:** M0.1 D4 (CONDICIÓN); Audit H-3, M-4.
- **Objetivo (BLOCKED):** rediseñar la UX de `ProvisioningPage.jsx` para orientar al neófito (dónde está el botón físico, cómo activar modo aprovisionamiento, qué navegador usar), SIN modificar el mecanismo.
- **Archivos (BUILD/PLAN):** `frontend/src/features/devices/pages/ProvisioningPage.jsx` (copies, pasos, a11y `aria-label` en factory-reset M-4), `docs/manual` si aplica.
- **Backend/firmware/hardware:** **NINGÚN** cambio. El paso queda **BLOCKED** hasta validar/docuchar el mecanismo real (M0.1 D4: validar cómo se activa el modo provisioning + mecanismo físico existente).
- **Dependencias:** validación/documentación de firmware/hardware (fuera de este plan técnico; requiere el paso de la condición D4).
- **Riesgos:** asumir MQTT/BLE internos ante el neófito (mitigar: copy no técnico); `Web Bluetooth` no soportado (validar proactivamente, hoy `ProvisioningPage.jsx:34`).
- **Tests (cuando se desbloquee):** a11y del flujo; copy no técnico.
- **Criterios de aceptación:** al validarse el mecanismo, la UX guía el paso; sin jerga; aria-label en factory-reset.
- **Fuera de alcance:** modificar firmware/hardware (prohibido).

---

## 3. Dependencias y bloqueadores

| Bloqueador | Naturaleza | Afecta | Acción |
| --- | --- | --- | --- |
| Aprobación de este plan | Gobernanza | Todas | Review/approve M0.3 antes de implementar. |
| Autorización de implementación de contrato/endpoints | M0.1 §7.3 | T3, T9, T11 | Se especifica; la implementación queda para fase posterior autorizada. |
| Aprobación del diseño de D1 (bienestar fórmula) | Producto | T8 | Dejar fórmula parametrizable; decisión abierta D-5. |
| Q1 (salud desconocida) | Producto abierta (M0.2) | T2, T6 | Default: `OPERATIVA` + nota; confirmar. |
| Q2 (por sensor vs device) | Producto abierta (M0.2) | T2, T3, T6 | Default: device-level; confirmar. |
| Q3 (severidad dentro de AVISO) | Producto abierta (M0.2) | T2, T10 | Default: delegar a D3; confirmar. |
| Validación firmware/hardware provisioning | M0.1 D4 condición | T13 (BLOCKED) | Documentar mecanismo actual; sin firmware/hardware now. |
| `analytics.js` sin `latestHealth` (gap real) | Técnico | T5 | Inyectar health real (no cambia contrato). |
| N+1 telemetría (H-5) | Técnico | T8/T9 | Endpoint agregado bloqueado hasta contrato autorizado. |

---

## 4. Estrategia de testing

**Infra existente (FACT):** backend usa Vitest/Jest (`backend/src/__tests__`) con suites de contrato (`contract/rest-api-contract.test.ts`, `backward-compatibility.test.ts`, `REG-003`, `RBAC`, y `deviceHealthService.test.js`); frontend usa Vitest/RTL (`frontend/src/**/__tests__`, p. ej. `deviceStatus.test.js`). El repo tiene también pruebas de arquitectura/invariantes.

- **TDD (ley de hierro, gate quality-engineering):** para cada BUILD (T2, T3, T5, T6, T7, T8, T10, T12) escribir el test primero (rojo), luego implementar (verde).
- **Unit (backend):** `cameraStatusSemantics` (T2) — tabla completa + ambiguos + límite + **paridad** con la decision table de M0.2 §6.
- **Contrato (backend):** verificar que la adición de campos derivados **no altera** los campos existentes; mantener `backward-compatibility` en verde.
- **Componente (frontend):** `CameraStatus` (T6) — render de 6 estados, datos ausentes → `DATOS_NO_DISPONIBLES`, sin `—` crudo.
- **Integración/UI (frontend):** `DashboardPage` (T8), `AlarmsPage` (T10), `DeviceConnectivityPanel` (T7), `HomeRedirect/onboarding` (T12).
- **Accesibilidad:** gate de DoD de UI (audit §19): texto en español, aria-label en icon-buttons, foco visible, sin jerga no traducida, sin valores hardcodeados (M-2).
- **Regresión:** correr suites existentes de `deviceHealthService`, contrato REST, y componentes afectados antes de aprobar cada tarea.

---

## 5. Estrategia de compatibilidad / no-regresión

- **Backward compatibility de contratos:** T3/T9/T11 **solo añaden** campos; nunca eliminan/renombran. `backward-compatibility.test.ts` y `rest-api-contract.test.ts` deben pasar con los payloads anteriores.
- **Dominio del estado:** la derivación semántica de D2 es **aditiva** sobre `computeStatus`; no modifica la lógica base (T4). `deviceHealthService` suites en verde sin cambios de comportamiento.
- **Progressive Disclosure** (P3, M0.2 §11): se conserva la información técnica; solo cambia jerarquía. Ninguna superficie pierde datos (audit ético §22: no ocultar fallas).
- **Vista experta:** para la audiencia técnica existente (riesgo del audit §18), se mantiene accesible bajo demanda.
- **Frontend:** reemplazo de `getPrimaryStatus` por `CameraStatus` es incremental; el componente usa el mismo objeto `status` mientras el contrato backend no esté autorizado (el `getPrimaryStatus` existente puede servir de presentación mientras no se haya movido la precedencia, preservando compat).

---

## 6. Riesgos técnicos

| Riesgo | Impacto | Mitigación |
| --- | --- | --- |
| Duplicar la precedencia (frontend sigue derivando) | Inconsistencia multi-superficie | Mover precedencia a backend (T2/T3); `CameraStatus` no deriva; test de paridad. |
| Romper payloads existentes al enriquecer | Regresión contratos | Enriquecimiento no destructivo + contract tests. |
| `analytics.js` estado sin health (gap) | Estado inconsistente en D1 | T5 inyecta health real. |
| N+1 sin resolver | Dashboard lento (audit H-5) | T9 endpoint agregado (bloqueado hasta contrato). |
| Inventar recomendaciones de hardware en D3 | Riesgo de error de dominio | Límite M0.1 D3: solo copy accionable no-hardware. |
| Inventar métrica de bienestar arbitraria en D1 | Violación M0.1 | Bienestar derivado de estado D2 + riesgos + ciclo; fórmula parametrizable (decisión abierta D-5). |
| D4 provisioning asumir BLE interno, sin confirmar | UX rota | T13 BLOCKED hasta validación firmware/hardware; pre-provisioning solo. |
| Divergencia decision table vs `getPrimaryStatus` | Estado distinto según superficie | T2 test de paridad explícito. |
| Cambio de contrato no autorizado prematuro | Violación M0.1 §7.3 | Campos/endpoints especificados pero no implementados en M0.3. |

---

## 7. Lista explícita de decisiones aún abiertas

**Del gate M0.1 / M0.2 (no se cierran aquí):**
1. **Q1** — Salud desconocida (ONLINE + health=null): ¿`OPERATIVA`+nota (default) o `AVISO`?
2. **Q2** — Anomalías por sensor vs device-level en `secondaryStates`.
3. **Q3** — Diferenciar `AVISO` leve/grave dentro de los 6 estados o delegar a D3 (default delega).

**Nuevas (identificadas en M0.3, se mantienen abiertas a producto):**
4. **D-4** — Fórmula/umbrales exactos del indicador de bienestar de D1 (pesos combinando estado D2 + riesgos + ciclo). **No** fijar umbrales biológicos sin respaldo.
5. **D-5** — Orden/nivel de detalle del onboarding pre-provisioning (qué pasos se habilitan antes de desbloquear T13).
6. **D-6** — Si el endpoint agregado de D1 reutiliza `/devices` con telemetría embebida o crea `/dashboard/summary` (impacta T9).

> Ninguna se convierte en requisito aquí.

---

## 8. Definition of Done por etapa (gate de cada fase de implementación)

### Fase A (D2)
- Decision table (M0.2 §6) implementada y testeada matriz completa.
- Enriquecimiento no destructivo con contract + backward-compat en verde.
- Precedencia viviendo en backend; `CameraStatus` no deriva.
- C-1/C-2 trajectory de estados: una lectura principal + desglose colapsable + vista experta.

### Fase B (D1)
- Dashboard responde "¿cómo está mi cultivo?" primero.
- Cámaras usan D2 (mismo estado en todas las superficies).
- Bienestar derivado (no arbitrario), fórmula revisada por producto.
- N+1 resuelto (o fallback documentado) y Vista experta accesible (P3).

### Fase C (D3)
- N1: cada alerta muestra los 5 niveles con copy accionable; sin jerga; ack/resolve intactos; sin hardware no respaldado.
- N2: planificado en backend, **no implementado** en este plan.

### Fase D (D4)
- UX de pre-provisioning diseñado y funcional; onboarding guiado no técnico.
- Paso de provisioning **BLOCKED** (sin cambio firmware/hardware) con documentación del mecanismo.

**DoD transversal (audit §19):** loading/empty/error/offline en cada página; español; aria-label en icon-buttons; foco visible; sin jerga no traducida; sin valores hardcodeados.

---

## 9. Matriz final: Decisión → Tarea → Artefactos → Tests → Dependencia → Estado

| Decisión | Tarea | Artefactos | Tests | Dependencia | Estado |
| --- | --- | --- | --- | --- | --- |
| D2 | T1 Glosario | `docs/design` glosario | — | — | PLAN |
| D2 | T2 Derivación semántica backend | `cameraStatusSemantics` (o en `deviceHealthService`) | unit matriz §6/§7 + paridad | T1, Q1/Q2/Q3 | PLAN (BUILD autorizable) |
| D2 | T3 Enrich payloads | `api.js:52,227`, `buildHealthPayload`, contrato | rest-api-contract + backward-compat | T2, autorización contrato | PLAN (BLOQUEADO contrato) |
| D2 | T4 No-regresión dominio | `deviceHealthService.js` | suites existentes | — | PLAN |
| D1 | T5 Analytics consistente D2 | `analytics.js` (+ health real) | contrato analytics | T2/T3 | PLAN |
| D2 | T6 Componente `CameraStatus` | `shared/components/CameraStatus.jsx` | component test 6 estados | T2/T3, Q2/Q3 | PLAN |
| D2 | T7 Refactor connectivity/detail | `DeviceConnectivityPanel.jsx`, `DeviceDetailPage.jsx` | snapshot/component | T6 | PLAN |
| D1 | T8 Vista General + bienestar | `DashboardPage.jsx` | DashboardPage.test | T3/T5/T6/T9, D-4 | PLAN |
| D1 | T9 Endpoint agregado | nuevo endpoint | contract (futuro) | T2/T3, D-6 | PLAN (BLOQUEADO contrato) |
| D3 | T10 Alertas 5 niveles UX (N1) | `AlarmsPage.jsx`, `EventFeed`, `EventsPage` | AlarmsPage.test | T1/T6, Q3 | PLAN |
| D3 | T11 Capacidad backend alertas (N2) | `alertTranslation` service, serializer | unit + contract (futuro) | T10, riesgo biológico | PLAN (BLOQUEADO contrato) |
| D4 | T12 Onboarding UX primer tramo | `HomeRedirect.jsx`, `routes.jsx`, vistas | HomeRedirect/onboard test | T1/T6/T8 | PLAN |
| D4 | T13 Provisioning guiado | `ProvisioningPage.jsx` | a11y (cuando se desbloquee) | validación firmware/hw | PLAN (BLOCKED) |

**Leyenda de estado:** `PLAN` = especificado en M0.3, no implementado; `BLOQUEADO` = requiere autorización de contrato/endpoint o decisión abierta; `BLOCKED` = D4 condicional, requiere validación firmware/hardware.

---

## 10. Regla de cierre y siguiente paso

- **M0.3 queda LISTO PARA REVISIÓN/APROBACIÓN.**
- **No se implementó nada** (ni código, firmware, hardware, migraciones ni contratos).
- **Governance respetada:** M0.1 Product Decision → M0.2 Semantic Specification → **M0.3 Implementation Plan** → aprobación → código.
- La **próxima etapa** será la **aprobación de este Implementation Plan** por parte del equipo/producto antes de comenzar cualquier implementación de D2. Tras aprobarse, se abre la implementación respetando el orden **D2 → D1 → D3 → D4**, con los bloqueadores listados y las decisiones abiertas Q1/Q2/Q3/D-4/D-5/D-6 pendientes de confirmación.
