# M0.5 — D2 Implementation Closure & D1 Readiness Gate — Mush2

> **Tipo:** Gate de GOVERNANCE / CIERRE (auditoría y formalización del cierre de D2, evaluación de readiness para D1).
> **Fuentes revisadas:**
> 1. `docs/project/m0-1-product-decisions-gate.md`
> 2. `docs/project/m0-2-camera-state-semantic-spec.md`
> 3. `docs/project/m0-3-implementation-plan.md`
> 4. `docs/project/m0-4-implementation-plan-approval.md`
> 5. `docs/design/ux-audit-blueprint.md`
> 6. `docs/project/m0-5-d2-implementation-closure.md`
> 7. `docs/design/ui-glossary.md`
> **Regla fundamental:** este gate audita y formaliza el cierre de D2 (T1–T7). No implementa D1, D3 ni D4; no modifica firmware/hardware; no resuelve decisiones de producto abiertas.

---

## 1. Estado final de D2

> **D2 = CLOSED / IMPLEMENTED (T1–T7)**

La implementación de D2 (T1–T7) del Implementation Plan M0.3, autorizada por M0.4, está **realizada y verificada**. La semántica coincide con M0.2, no existen correcciones funcionales pendientes, los tests relevantes pasan, no existe regresión atribuible a D2, el backend continúa siendo la Single Source of Truth, el frontend no duplicó la precedencia, y Q1/Q2/Q3 permanecen formalmente OPEN (con comportamiento provisional únicamente para Q1).

---

## 2. Evidencia de implementación

### 2.1 Backend — Single Source of Truth (D2 T2/T3/T5)

| Entregable | Ubicación | Estado |
| --- | --- | --- |
| Módulo de derivación semántica (autoridad de precedencia) | `backend/src/services/cameraStatusSemantics.js` | ✅ nuevo |
| Enriquecimiento no destructivo GET /devices y GET /devices/:id | `backend/src/routes/api.js` (`enrichDeviceJson`) | ✅ aditivo |
| Enriquecimiento `/connectivity` (`buildHealthPayload`) + `lastTransmission` | `backend/src/services/deviceHealthService.js` | ✅ aditivo |
| Consistencia analytics con `latestHealth` (gap corregido) | `backend/src/routes/analytics.js` (usa `getStatusFromDevice(device, latestHealth)` + `derivePrimaryStatus`) | ✅ |

Campos añadidos (no se elimina ninguno): `primaryStatus`, `primaryLabel`, `primaryReason`, `secondaryStates`, `lastTransmission`. Los campos existentes (`status`, `secondsSinceLastSeen`, `diagnostics`, etc.) se conservan.

### 2.2 Frontend — presentación sin precedencia (D2 T6/T7)

| Entregable | Ubicación | Estado |
| --- | --- | --- |
| `CameraStatus` puramente presentacional | `frontend/src/shared/components/CameraStatus.jsx` | ✅ nuevo |
| `DeviceConnectivityPanel` consume campos derivados backend + Progressive Disclosure | `frontend/src/features/devices/components/DeviceConnectivityPanel.jsx` | ✅ refactor |
| `DeviceDetailPage` mapea `primaryStatus` → variante (presentación) | `frontend/src/features/devices/pages/DeviceDetailPage.jsx` | ✅ refactor |

---

## 3. Matriz M0.1 → M0.2 → M0.3 → implementación

| Requisito (M0.1/M0.2) | Plan M0.3 | Implementación | Verdict |
| --- | --- | --- | --- |
| Backend como SSOT (M0.2 §9) | T2/T3/T5 | `cameraStatusSemantics.js` + serialización backend | **PASS** |
| `derivePrimaryStatus` como autoridad semántica | T2 | presente, consumida en api.js, deviceHealthService, analytics | **PASS** |
| Precedencia Lifecycle → Connectivity → Health (M0.2 §6) | T2 | ramas en orden: lifecycle terminal/mant → OFFLINE → anomalía (AVISO) → default | **PASS** |
| Seis estados primarios aprobados (M0.2 §4) | T2 | OPERATIVA/SIN CONEXIÓN/EN MANTENIMIENTO/AVISO/PROVISIONANDO/RETIRADA | **PASS** |
| `DATOS_NO_DISPONIBLES` solo como sentinel (M0.2 §7/§9.2) | T2 | sentinel en `!status`, nunca `—` crudo | **PASS** |
| `AVISO` como umbrella con `primaryReason` (M0.2 §4.4/§8) | T2 | DEGRADED/WARNING/ERROR → AVISO + causa | **PASS** |
| `primaryReason` legible | T2 | causas del `DeviceHealth` (sensores, i2c, heartbeats, boot, heap) | **PASS** |
| `secondaryStates` desglose por ejes | T2/T3 | `{lifecycle, connectivity, health}` con label humano | **PASS** |
| `lastTransmission` | T2/T3 | presente en `buildHealthPayload` | **PASS** |
| Enrichment no destructivo (M0.2 §9.2 notal) | T3 | aditivo, sin eliminar campos | **PASS** |
| Backward compatibility (M0.4 §8.3) | T3/T4 | `rest-api-contract` en verde; suites de dominio en verde | **PASS** |
| `CameraStatus` puramente presentacional (M0.2 §9/§10) | T6 | solo color/icono, sin precedencia | **PASS** |
| Ausencia de precedence en frontend (C-1) | T6/T7 | refactor Connectividad+Detalle; sin `getPrimaryStatus` re-implementado | **PASS** |
| Progressive Disclosure diagnóstico técnico (M0.2 §11) | T6/T7 | "Vista experta" colapsable en el panel | **PASS** |
| Corrección gap analytics con `latestHealth` (M0.3 T5) | T5 | `getStatusFromDevice(device, latestHealth)` | **PASS** |
| Tests y no-regresión | T2–T7 | ver §4 | **PASS** |

### Paridad con la decision table de M0.2 §6 (15 filas)

Verificada fila a fila contra `derivePrimaryStatus`: filas 1–15 mapean correctamente (nominal, anomalías→AVISO, OFFLINE→SIN CONEXIÓN, mantenimiento/retirada/aprovisionando por lifecycle, datos incompletos→AVISO, Q1→OPERATIVA+nota, sin status→DATOS_NO_DISPONIBLES).

---

## 4. Tests y resultados (verificados en esta auditoría)

| Suite | Resultado | Detalle |
| --- | --- | --- |
| Backend Jest (total) | **32 suites / 334 tests** | 1 suite falla: `controlEngine.test.js` (3 fallos, preexistente, no relacionado con D2; verificado vía `git stash` en T4) |
| Semantics (`cameraStatusSemantics.test.js`) | **32/32** | ✅ |
| Contract D2 (`rest-api-contract.test.ts`) | incluido en 515 | ✅ enriquecimiento no destructivo + gap analytics |
| DDD Vitest (backend, 51 archivos) | **515/515** | ✅ |
| Frontend Vitest (11 archivos) | **70/70** | ✅ (CameraStatus 8, DeviceConnectivityPanel 4) |
| Lint frontend | **limpio** | ✅ (`eslint src/`) |
| Build frontend | **exitoso** | ✅ (`vite build`) |
| Cobertura declarada (nuevo módulo) | **96.4% stmts / 100% lines** | cargado vía jest `--coverage` en `cameraStatusSemantics.js` |

Los 3 fallos de `controlEngine.test.js` se consideran **preexistentes y no atribuibles a D2** (evidencia `git stash`), por lo que **no** constituyen fallo de D2.

---

## 5. Compatibilidad

- **Enrichment aditivo:** se añaden 4 campos + `lastTransmission`; ningún campo existente se elimina ni renombra.
- **Backward compatibility:** las suites `rest-api-contract` y de dominio existentes permanecen en verde; no se alteró `computeStatus`/`getStatusFromDevice` (base intacta).
- **Sin migraciones, sin cambios de modelo, sin firmware/hardware** (conforme M0.4 §8.1/§7).

---

## 6. Q1 / Q2 / Q3

| Pregunta | Estado | Comportamiento en implementación |
| --- | --- | --- |
| **Q1** — ACTIVE + ONLINE + health=null | **OPEN** (comportamiento provisional aplicado) | `OPERATIVA` + reason "Conectada, pero su salud aún no evaluada." Ver §6.1 |
| **Q2** — desglose sensor vs device-level en `secondaryStates` | **OPEN** | device-level (default provisional de M0.3) |
| **Q3** — severidad dentro de AVISO | **OPEN** | sin diferenciación (delegado a D3, default M0.3) |

### 6.1 Q1 — análisis del comportamiento provisional

- **No constituye decisión de producto nueva:** es el default provisional recomendado por M0.3 §7 y M0.4 §6/§8.5, aplicado solo como presentación transitoria.
- **Dónde está implementado:** única ubicación `backend/src/services/cameraStatusSemantics.js` (rama `connectivity === 'ONLINE'` y `health` null → OPERATIVA, líneas 141-148).
- **Riesgo introducido:** ninguno funcional; es una lectura provisional que puede mostrarse como OPERATIVA cuando Q1 podría decidir AVISO (conservador). No bloquea ni corrompe datos; el estado técnico real (`status`) se preserva.
- **Sustituibilidad posterior:** **alta** — al ser una sola rama en la autoridad semántica del backend (SSOT), decidir Q1 equivale a cambiar esa rama + sus tests de paridad. No queda acoplada en el frontend (este solo consume el valor derivado). **No requiere CORRECTION REQUIRED.**
- **Cuándo sustituir:** cuando Q1 sea formalmente decidida por el producto, antes de que D1 consuma `primaryStatus` de forma definitiva (M0.4 §6: "antes de T3/T6 definitivos"; ya aplica provisionalmente).

---

## 7. Working tree / out-of-scope

### 7.1 Cambios atribuibles a D2 (T1–T7)

**Modificados:**
- `backend/src/routes/api.js`
- `backend/src/services/deviceHealthService.js`
- `backend/src/routes/analytics.js`
- `backend/src/__tests__/contract/rest-api-contract.test.ts`
- `frontend/src/features/devices/components/DeviceConnectivityPanel.jsx`
- `frontend/src/features/devices/pages/DeviceDetailPage.jsx`

**Nuevos:**
- `backend/src/services/cameraStatusSemantics.js`
- `backend/src/__tests__/cameraStatusSemantics.test.js`
- `frontend/src/shared/components/CameraStatus.jsx`
- `frontend/src/shared/components/__tests__/CameraStatus.test.jsx`
- `frontend/src/features/devices/components/__tests__/DeviceConnectivityPanel.test.jsx`
- `docs/design/ui-glossary.md` (T1)

### 7.2 Modificaciones preexistentes (NO atribuibles a D2, NO modificadas)

- `docs/project/architecture-decisions-pending.md` — modificación preexistente en el working tree, anterior a D2. **No se alteró en D2 ni en este gate.**

### 7.3 Documentos/docs preexistentes no rastreados (fuera de D2)

- `docs/project/m0-1…m0-4`, `docs/design/ux-audit-blueprint.md`, `PROMPT.md` y demás archivos `docs/project/*` no rastreados: entregables previos. **No se modificaron ni eliminaron.**

### 7.4 Fuera de alcance (no implementado — correcto)

- `DeviceListPage.jsx:152` y `DashboardPage.jsx` (D1/T8) — **sin cambios** (fuera de D2 strict scope).
- D1 / D3 / D4 — **no implementados** (no se abrió nuevo scope).
- Firmware / hardware — **sin cambios**.

---

## 8. Hallazgos clasificados

| Clase | Hallazgo |
| --- | --- |
| **PASS** | SSOT backend, precedencia, 6 estados + sentinel, AVISO-umbrella, `primaryReason`, `secondaryStates`, `lastTransmission`, enrichment no destructivo, backward compat, `CameraStatus` presentacional, sin precedencia en frontend, Progressive Disclosure, gap analytics corregido, tests/no-regresión. |
| **CORRECTION REQUIRED** | **ninguno.** |
| **PRODUCT DECISION REQUIRED** | Q1 (OPEN, provisional aplicado), Q2 (OPEN), Q3 (OPEN). No bloquean el cierre de D2; Q1 sustituible fácilmente. |
| **TECHNICAL BLOCKER** | **ninguno.** |
| **OUT OF SCOPE** | DeviceListPage/DashboardPage (D1), D1/D3/D4, firmware/hardware, `architecture-decisions-pending.md` (preexistentes). |

---

## 9. D1 readiness assessment

D2 queda **CLOSED/IMPLEMENTED**. Evaluación de readiness de D1:

- **Consumir `primaryStatus` ya implementado:** ✅ disponible en API y consumible por D1.
- **No reconstruir la semántica de cámara:** ✅ la precedencia vive en backend.
- **Diseñar dashboard híbrido con primacía del cultivo:** D1 (T8) — depende de la fórmula de bienestar (D-4, abierta).
- **Progressive Disclosure:** patrón ya establecido en D2 (reutilizable en D1).
- **Resolver N+1 identificado** (`DashboardPage.jsx:95`, T9): requiere **endpoint agregado nuevo** (D-6/D-1), que necesita su propio gate de contrato (M0.4 §7). **Bloqueador pendiente de autorización de contrato.**
- **Definir indicador de bienestar conforme a M0.1/M0.2:** D-4 abierta (decisión de producto).

**Conclusión:** existen dependencias/decisiones que deben resolverse antes de preparar/ejecutar D1 (fórmula de bienestar D-4 y diseño/autorización del endpoint agregado D-6/T9). Como el gate M0.5 no autoriza automáticamente escribir D1 ni resolver decisiones de producto por inferencia, el resultado es:

> **D1 BLOCKED** (por decisiones abiertas D-4/D-6 y autorización de contrato del endpoint agregado), para ser desbloqueado antes de preparar/ejecutar D1.

---

## 10. Autorización final

No se modifica código, no se resuelven decisiones de producto, no se inicia D1/D3/D4 ni se toca firmware/hardware en este gate.

---

## Resumen ejecutivo

D2 (T1–T7) fue revisado contra M0.1/M0.2/M0.3/M0.4. La implementación cumple: backend como SSOT, `derivePrimaryStatus` como autoridad semántica, precedencia correcta, 6 estados + sentinel `DATOS_NO_DISPONIBLES`, `AVISO` umbrella con `primaryReason`, `secondaryStates`, `lastTransmission`, enrichment no destructivo, backward compatibility, `CameraStatus` puramente presentacional, ausencia de precedencia en frontend, Progressive Disclosure y corrección del gap de analytics con `latestHealth`. Tests: Jest 32 suites/334 tests (controlEngine fallos preexistentes no relacionados), DDD Vitest 515/515, Frontend Vitest 70/70, lint y build limpios, cobertura 96.4%/100% del nuevo módulo.

**Hallazgos:** 0 CORRECTION REQUIRED, 0 TECHNICAL BLOCKER. Q1/Q2/Q3 permanecen PRODUCT DECISION REQUIRED no bloqueantes (Q1 con comportamiento provisional sustituible). El cierre de D2 no presenta brecha objetiva. D1 queda **BLOCKED** por D-4/D-6/contrato de endpoint.

**Resultado: M0.5 = APPROVED / D2 CLOSED / D1 READY (condicionado → D1 BLOCKED para su preparación/ejecución).**
