# M0.4 — Implementation Plan Approval Gate — Mush2

> **Tipo:** Gate de GOVERNANCE / REVIEW (aprobación del plan, **no** implementación).
> **Fuentes revisadas:**
> 1. `docs/project/m0-1-product-decisions-gate.md`
> 2. `docs/project/m0-2-camera-state-semantic-spec.md`
> 3. `docs/project/m0-3-implementation-plan.md`
> 4. `docs/design/ux-audit-blueprint.md`
> 5. Código real del repo, solo para verificar que los puntos de integración indicados por M0.3 **existen**.
> **Regla fundamental:** este gate no escribe ni modifica código, firmware, hardware, migraciones ni contratos. El único resultado posible es APPROVED (autorizar comenzar T1) o REJECTED (correcciones antes de implementar).

---

## 1. Estado del gate

> **M0.4 — APPROVED**
>
> Se autoriza formalmente la **implementación de D2** conforme al Implementation Plan M0.3. La **siguiente etapa** es ejecutar **T1** del plan. Escopo preciso de la autorización en §7.

---

## 2. Fuentes revisadas (con verificación de código)

| Fuente | Estado |
| --- | --- |
| `m0-1-product-decisions-gate.md` | Releída (D1–D4, orden D2→D1→D3→D4, bloqueadores §7, alcance §8). |
| `m0-2-camera-state-semantic-spec.md` | Releída (6 estados, 3 ejes, decision table, ambiguos, contrato, Q1/Q2/Q3, casos de aceptación). |
| `m0-3-implementation-plan.md` | Releída (arquitectura B1–B7, tareas T1–T13, matriz final, bloqueadores, DoD). |
| `ux-audit-blueprint.md` | Releída (C-1/2/3/4/5/6/7, H-3/4/5, M-4/14, principios, roadmap). |
| **Código real (integración)** | Verificación puntual de que los puntos que M0.3 referencia existen (ver §5). |

---

## 3. Checklist de conformidad

### D2
| Criterio | Cumple | Evidencia |
| --- | --- | --- |
| Backend como Single Source of Truth | **PASS** | M0.3 §1.1/§6: derivación en backend junto a `computeStatus`; M0.2 §9. Verificado: `deviceHealthService.js` `computeStatus`/`buildHealthPayload` existen. |
| No duplicación de precedence en frontend | **PASS** | M0.3 T6/§1.1/§6: `CameraStatus` no deriva; paridad con decision table. Verificado: `DeviceListPage.jsx:152` y `DashboardPage.jsx` usan `getPrimaryStatus` hoy (se consolidará en T6/T7/T8). |
| Estados primarios = los 6 aprobados | **PASS** | M0.3 T2/§1.1/§8: solo OPERATIVA/SIN CONEXIÓN/EN MANTENIMIENTO/AVISO/PROVISIONANDO/RETIRADA + `DATOS_NO_DISPONIBLES` como **centinela de datos ausentes** (M0.2 §9.2/§7/§14), no es un 7.º estado de negocio. |
| `AVISO` como umbrella con `primaryReason` | **PASS** | M0.3 T2 hereda M0.2 §4.4/§8: DEGRADED/WARNING/ERROR → AVISO con causa. Verificado contra M0.2 §6. |
| Lifecycle → connectivity → health | **PASS** | M0.3 §1.1/§6 y M0.2 §6 tabla 15 filas; se implementa y testea matrix completa. |
| Q1/Q2/Q3 siguen abiertas | **PASS** | M0.3 §7 las lista abiertas con default recomendado, no como requisito (ver §6 de M0.4). |
| Enrichment no destructivo | **PASS** | M0.3 T3: añade campos, no elimina (`status`, `diagnostics`, etc. se conservan). |
| Compatibilidad hacia atrás | **PASS** | M0.3 §4/§5: `backward-compatibility.test.ts` + `rest-api-contract.test.ts` en verde; aditivo. |

### D1
| Criterio | Cumple | Evidencia |
| --- | --- | --- |
| Depende explícitamente de D2 | **PASS** | M0.3 §1.2/Fase B/T8: prima de D2 (T2/T3/T6/T5). |
| Dashboard híbrido con primacía del cultivo | **PASS** | M0.3 T8/T5: primero "cómo está mi cultivo", luego cámaras. |
| Bienestar derivado sin métrica arbitraria | **PASS** | M0.3 T8/D-4: derivado de estado D2 + riesgos `analytics` + ciclo; fórmula abierta, no inventa umbrales. |
| Progressive Disclosure de ingeniería cruda | **PASS** | M0.3 T8/§5/§8: vista experta conserva datos; P3. |
| Resolución del N+1 identificada | **PASS** | M0.3 T9/H-5: `DashboardPage.jsx:95` verificado; endpoint agregado `BLOQUEADO` hasta autorización de contrato. |

### D3
| Criterio | Cumple | Evidencia |
| --- | --- | --- |
| Patrón 5 niveles | **PASS** | M0.3 T10: Qué ocurrió/…/Cómo verificar con datos ya disponibles. |
| Quick Win UX separado de backend estructural | **PASS** | M0.3 T10 (N1) vs T11 (N2 planificado, BLOQUEADO). |
| No inventar recomendaciones de hardware | **PASS** | M0.3 T10/§6: límite M0.1 D3 explícito. |
| Integración futura con D2 sin acoplamiento incorrecto | **PASS** | M0.3: enlace opcional AVISO→D3 vía `primaryReason`, sin contratar el modelo D2 a D3; N2 se integra con riesgo biológico existente. |

### D4
| Criterio | Cumple | Evidencia |
| --- | --- | --- |
| UX puede diseñarse | **PASS** | M0.3 T12 (AUTORIZADO por M0.1 D4). |
| Provisioning permanece BLOCKED | **PASS** | M0.3 T13 BLOCKED; no se toca firmware/hardware. |
| Sin autorización para modificar firmware/hardware | **PASS** | M0.3 §0/T13. |
| Dependencia de validación del mecanismo actual identificada | **PASS** | M0.3 §3/T13: documentar el mecanismo real antes de desbloquear. |

### Auditoría transversal
| Criterio | Cumple | Evidencia |
| --- | --- | --- |
| Trazabilidad M0.1→M0.2→M0.3 | **PASS** | Cada tarea etiqueta origen (M0.1 Dx / M0.2 §N / Audit C-x/H-x) en M0.3. |
| Orden D2→D1→D3→D4 | **PASS** | M0.3 §2 fases A→D y §0. |
| Dependencias y bloqueadores | **PASS** | M0.3 §3 tabla. |
| Contract/backward compatibility | **PASS** | M0.3 §4/§5 + checklist D2. |
| Estrategia TDD y tests de paridad | **PASS** | M0.3 §4 (ley de hierro) + T2 paridad con decision table §6. |
| Definition of Done | **PASS** | M0.3 §8 por fase + transversal. |
| Riesgos técnicos | **PASS** | M0.3 §6. |
| Criterios de aceptación | **PASS** | Presentes en T1–T13 (+ acepta M0.2 §13). |
| Sin tareas ambiguas que permitan decidir producto por su cuenta | **PASS** | Q1/Q2/Q3/D-4/D-5/D-6 explícitas como abiertas; defaults marcados "pendiente de confirmación"; el implementador queda impedido de resolverlas en silencio. |

---

## 4. Hallazgos clasificados

**PASS (conformidad):** los ítems de la §3, todos verificados (varios contra código real).

**OUT OF SCOPE (no bloquea):**
- **O-1 · Fórmula de bienestar de D1 (D-4):** decisión de producto para la fase D1 (T8). M0.3 la deja abierta y parametrizable; correcto que no se resuelva en este gate (afecta D1, no D2).
- **O-2 · Endpoint agregado D1 (T9) y capacidad backend D3 (T11):** pertenecen a D1/D3, no a D2; se mantienen bloqueados (endpoints nuevos), fuera de la autorización de D2. Correcto.

**PRODUCT DECISION REQUIRED (no bloquea la aprobación; bloquea tareas específicas posteriores):**
- **1 · Q1 (salud desconocida ONLINE+health=null):** afecta T2/T6. Default M0.3: `OPERATIVA`+nota. **Debe confirmarse antes de que T3 serialize / T6 consuma definitivamente.**
- **2 · Q2 (anomalías por sensor vs device-level):** afecta T2/T3/T6 (`secondaryStates`). Default: device-level. **Debe confirmarse antes de T3/T6.**
- **3 · Q3 (severidad dentro de AVISO):** afecta T2/T10. Default: delegar a D3. **Debe confirmarse (puede confirmarse en la fase D3).**
- **4 · D-5 (nivel de detalle pre-provisioning del onboarding):** fase D4, no bloquea D2.
- **5 · D-6 (diseño del endpoint agregado):** fase D1, no bloquea D2.

**CORRECTION REQUIRED:** **ninguno.**

**TECHNICAL BLOCKER:** **ninguno.**

---

## 5. Verificación de puntos de integración contra código real

Puntos que M0.3 afirma y que fueron **confirmados en el repo** (solo lectura):

| Punto de integración (M0.3) | Ubicación real | Verificado |
| --- | --- | --- |
| `computeStatus` / `buildHealthPayload` en backend | `backend/src/services/deviceHealthService.js` | ✅ |
| Serialización `GET /devices` → `status` | `backend/src/routes/api.js:38-61` (enrich en :52) | ✅ |
| Serialización `GET /devices/:id` → `status` | `backend/src/routes/api.js:221-233` (:227) | ✅ |
| `analytics.js` usa `getStatusFromDevice(device)` **sin** `latestHealth` (gap que M0.3 T5 corrige) | `backend/src/routes/analytics.js:102` | ✅ (gap real) |
| Precedencia duplicada en frontend (`getPrimaryStatus`) | `frontend/src/shared/constants/deviceStatus.js:142`, consumida en `DeviceListPage.jsx:152` y `DashboardPage.jsx:11,29` | ✅ |
| Per-page status mapping (C-1) | `DeviceDetailPage.jsx:250-252` (`isOnline/isStale/isMaintenance`) | ✅ |
| N+1 telemetría en dashboard | `frontend/src/features/dashboard/pages/DashboardPage.jsx:95` | ✅ |
| Desglose por ejes ya existente (base del refactor T7) | `DeviceConnectivityPanel.jsx:74-122` | ✅ |
| AlarmsPage: tipo se muestra crudo (`alarm.type`, para T10) + acciones ack/resolve | `AlarmsPage.jsx:30-33,45-75`, `client.js` (re-exporta alarm API) | ✅ |
| Provisioning UX técnica (para T13) | `ProvisioningPage.jsx` (BLE UUIDS, paso ESCANEO/configuración, factory-reset sin aria-label :215) | ✅ |
| Entry de onboarding hoy vacío | `frontend/src/features/auth/pages/HomeRedirect.jsx` (solo → `/overview`) | ✅ |
| Infra de tests backend (contrato/backward/devicesHealth) | `backend/src/__tests__/*` (verificado nombrados) | ✅ |
| No existe `CameraStatus` (es BUILD, correcto) | glob `**/CameraStatus*` = 0 resultados | ✅ |

**Conclusión de verificación:** todos los puntos de integración que M0.3 referencia existen en el código real; no se detectó ningún punto de integración inventado.

---

## 6. Decisiones abiertas que permanecen abiertas

Ninguna se convirtió en requisito implícito en M0.3. Permanecen abiertas para el proceso:
- **Q1** — Salud desconocida (ONLINE + health=null) → `OPERATIVA`+nota (default) vs `AVISO`. *(Debe confirmarse antes de T3/T6.)*
- **Q2** — Desglose por sensor vs device-level en `secondaryStates`. *(Antes de T3/T6.)*
- **Q3** — Diferenciar AVISO leve/grave vs delegar a D3 (default). *(Antes de T10 o fase D3.)*
- **D-4** — Fórmula de bienestar de D1. *(Antes de T8.)*
- **D-5** — Alcance del onboarding pre-provisioning. *(Antes de T12.)*
- **D-6** — Diseño del endpoint agregado de D1. *(Antes de T9/T8.)*

> El implementador de D2 (T1–T7) podrá avanzar usando los defaults recomendados **solo como valor provisional de presentación, sin fijarlos como decisión final**, y deberá marcar en cada PR dependiente la decisión abierta involucrada.

---

## 7. Autorización / rechazo de implementación

**→ M0.4 APPROVED.**

**Autorización formal de implementación de D2** (tareas T1 a T7 del Implementation Plan M0.3):
- **T1** Glosario de términos UI.
- **T2** Derivación semántica en backend (analógica a `computeStatus`).
- **T3** Enriquecimiento no destructivo de payloads (único cambio de contrato dentro del alcance D2) + sus tests de contrato/backward-compat.
- **T4** Test de no-regresión del dominio de estado existente.
- **T5** Consistencia de `GET /:id/analytics` con D2 (incl. corregir el uso de `latestHealth`).
- **T6** Componente `CameraStatus` (frontend) — **consumiendo** los campos derivados o el objeto `status` existente de forma transitoria, **sin** reconocer la precedence.
- **T7** Refactor de `DeviceConnectivityPanel` y `DeviceDetailPage` para usar `CameraStatus`.

**Interpretación de gobernanza:** este gate constituye la "fase posterior que autoriza explícitamente" (M0.1 §7.3) el enriquecimiento no destructivo de D2 (T3). Los **nuevos endpoints** (T9, D1) y la **capacidad backend de D3 (T11)** quedan **fuera** del alcance de esta autorización y requieren sus propios gates al iniciar D1 y D3.

**No se autoriza** en este gate: implementación de D1 (T8/T9), D3 (T10/T11), D4 (T12/T13), ni cambio alguno de firmware/hardware/migraciones/modelos de dominio.

---

## 8. Condición exacta para avanzar

La implementación de D2 (T1–T7) puede comenzar **inmediatamente** tras esta aprobación, con los siguientes condicionantes:
1. **Ningún** cambio de firmware/hardware, migración o modificación de modelos de dominio existentes.
2. La derivación semántica (T2) se construye **junto a** `computeStatus` (backend, fuente única), sin alterar su lógica base.
3. T3 mantiene **estrictamente** enriquecimiento no destructivo y deja las suites `backward-compatibility` y `rest-api-contract` en verde.
4. T6/T7 **no** reintroducen la precedencia en frontend (C-1 resuelto en la dirección correcta).
5. Q1/Q2/Q3 se gestionan como defaults provisionales (ver §6), **nunca** como decisión cerrada por el implementador; cada PR que las toque las referencia.
6. Orden estricto T1→T7; D1/D3/D4 no se implementan en esta etapa.
7. TDD (ley de hierro): tests primero para cada tarea BUILD, incluido el test de paridad con la decision table de M0.2 §6.

**No existe ningún `CORRECTION REQUIRED`, `PRODUCT DECISION REQUIRED` bloqueante de D2, ni `TECHNICAL BLOCKER`.**

---

## 9. Siguiente acción autorizada

> **Ejecutar T1 del Implementation Plan** (consolidar el glosario de términos UI), seguido de T2→T7, respetando la §8. **No** se comienza ninguna tarea de D1/D3/D4 hasta que se autorice su fase correspondiente. **No** se escribe código hasta confirmar el arranque formal de implementación de D2 (T1 es documento; T2 y siguientes requieren que se confirme la apertura de la fase de implementación).

---

## 10. Resumen ejecutivo

M0.4 fue revisado como **gate de gobernanza** (sin tocar código). Se leyeron las cuatro fuentes obligatorias y se **verificaron en el repositorio** cada punto de integración que M0.3 invoca (serialización `api.js`, gap real de `analytics.js:102` sin `latestHealth`, precedencia duplicada en `deviceStatus.js`/`DeviceListPage`/`DeviceDetailPage`, N+1 en `DashboardPage.jsx:95`, desglose ya existente en `DeviceConnectivityPanel`, provisioning BLE, `HomeRedirect`, no-existencia de `CameraStatus`).

El plan cumple: **D2** (fuente única en backend, no duplicación, 6 estados + centinela de datos ausentes, AVISO-umbrella con `primaryReason`, precedencia lifecycle→connectivity→health, Q1/Q2/Q3 abiertas, enrichment no destructivo, backward-compat), **D1** (depende de D2, dashboard híbrido, bienestar derivado sin métrica arbitraria, Progressive Disclosure, N+1 identificado), **D3** (5 niveles, Quick Win UX separado de backend, sin recomendaciones de hardware, integración no acoplada con D2) y **D4** (UX diseñable, provisioning BLOCKED, sin firmware/hardware, validación del mecanismo identificada).

**Hallazgos:** 0 `CORRECTION REQUIRED`, 0 `TECHNICAL BLOCKER`; los hallazgos de decisión (Q1/Q2/Q3/D-4/D-5/D-6) se clasifican como `PRODUCT DECISION REQUIRED` **no bloqueantes de D2** (bloquean solo sus tareas dependientes posteriores), y los puntos T9/T11 se marcan `OUT OF SCOPE` para esta autorización.

**Resultado: M0.4 APPROVED.** Se autoriza formalmente la implementación de D2 (T1–T7), quedando los nuevos endpoints de D1/D3 y las fases D1/D3/D4 para sus propios gates. La siguiente etapa es **ejecutar T1** del plan.

*Este gate no implementa nada; no se modifica código, firmware, hardware, migraciones ni contratos.*
