# DoR Readiness Review — Ciclo 0 (Foundations)

**Auditoría de Definition of Ready (DoR) de los ISSUEs del primer ciclo de ejecución.**

- **Fecha:** 2026-08-07
- **Criterio:** los 9 checks del DoR del backlog (`docs/project/engineering-backlog.md` §1).
- **Alcance:** Ciclo 0 "Foundations" (`engineering-execution-plan.md` §Fase 9) = 16 ISSUEs (14 P0 + ISSUE-017/BE-017 + ISSUE-106/TST-002).
- **Resultado general:** tras la Revisión 2 (2026-08-07) **15 de 16 ISSUEs cumplen los 9 checks documentalmente**; ISSUE-070 sigue bloqueado por DECISION-011 pendiente. Ningún ISSUE promovido a `READY`.
- **Cierre formal:** emitido el 2026-08-08 (ver §9). Re-auditoría limpia: 15/16 ISSUEs pasan los 9 checks; único bloqueo = ISSUE-070 (DECISION-011). Ciclo 0 habilitado para Fase 2 / estructuración operativa.
- **Nota de estado:** no se promovió ningún ISSUE a `READY`; este documento solo audita y registra lo que falta.

---

## 1. Los 9 checks del DoR

1. Alcance definido (elimina exactamente un problema; sin mezclar dominios).
2. Contrato(s) afectado(s) identificado(s) **y versión correcta**.
3. ADR(s) afectado(s) evaluado(s) (nuevo ADR o supersesión si aplica).
4. DDD(s) afectado(s) evaluado(s).
5. Riesgos conocidos y documentados (incl. riesgo de tránsito).
6. Estrategia de pruebas definida (tests que fallan primero, verde→rojo→verde).
7. Archivos afectados listados.
8. Dependencias satisfechas o plan de desbloqueo.
9. No requiere decisión pendiente sin resolver (DECISION-NNN abierta).

---

## 2. Resumen por ISSUE (Ciclo 0)

Leyenda: ✅ cumple · ⚠️ parcial (hay dato, insuficiente) · ❌ no cumple/bloqueado. *Estado tras Revisión 2 (2026-08-07): checks 1–7 completos en los 16 ISSUes; checks 8–9 solo fallan en ISSUE-070.*

| ISSUE | Hallazgo | Prio | Decisión | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | Gap residual |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| ISSUE-001 | BE-001 | P0 | NONE | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | — |
| ISSUE-002 | BE-002 | P0 | NONE | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | — |
| ISSUE-003 | BE-003 | P0 | NONE | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | — (RBAC funcional = middleware `rbac.js` existente) |
| ISSUE-004 | BE-004 | P0 | NONE | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | — |
| ISSUE-005 | BE-005 | P0 | NONE | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | — |
| ISSUE-017 | BE-017 | P2* | DECISION-005 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | — |
| ISSUE-029 | FE-001 | P0 | DECISION-005 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | — |
| ISSUE-030 | FE-002 | P0 | NONE | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | — (N/A de contrato justificado) |
| ISSUE-050 | FW-001 | P0 | NONE | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | — |
| ISSUE-051 | FW-002 | P0 | DECISION-007 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | — |
| ISSUE-060 | INF-001 | P0 | DECISION-008 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | — |
| ISSUE-061 | INF-002 | P0 | DECISION-004 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | — (plan desbloqueo: snapshot manual pre-deploy) |
| ISSUE-065 | INF-006 | P0 | DECISION-006 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | — |
| ISSUE-068 | INF-009 | P0 | DECISION-008 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | — |
| ISSUE-070 | INF-011 | P0 | DECISION-011 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ | **Bloqueado: DECISION-011 PENDING** (cadena 070→071) |
| ISSUE-106 | TST-002 | P1 | NONE | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | — |

**Conteo (Revisión 2):** 16 ISSUEs auditados · **15** cumplen los 9 checks documentalmente · **1** bloqueado por decisión pendiente (ISSUE-070 → DECISION-011) · **0** promovidos a `READY`. *Actualizado 2026-08-07: gaps transversales completados (contrato/versión, riesgos, VRV, ADR/DDD); DECISION-005/006/007/008 resueltas (ACCEPTED).*

\* ISSUE-017 (BE-017) es P2 por etiqueta pero es requisito del Ciclo 0 (EPIC-CREDENTIALS, Ini 1.10).

---

## 3. Gaps transversales — **CORREGIDOS (Revisión 2, 2026-08-07)**

*Estado inicial de la Revisión 1 y cómo quedó resuelto en cada ISSUE del Ciclo 0:*

| Check | Gap (Revisión 1) | Resolución aplicada (Revisión 2) |
|---|---|---|
| 2 · Contrato | Ningún ISSUE declaraba la **versión** del contrato afectado (API v1, MQTT 3.1.1, BLE v1). | Añadido campo `Contrato/versión` a los 16 ISSUes: versión actual, estado de cambio (compatible/restrictivo) y resultado. N/A con justificación donde no aplica (ISSUE-030, 060, 061, 068, 070). |
| 5 · Riesgos | No existía campo `Riesgos` per-issue. | Añadido campo `Riesgos` (concretos + mitigación, incl. riesgo de tránsito) a los 16 ISSUes. |
| 6 · Estrategia de pruebas | Ninguno explicitaba verde→rojo→verde. | Añadido campo `Verificación (verde→rojo→verde)`: qué test prueba el estado actual (verde), qué falla al introducir la condición de problema (rojo) y qué pasa tras el fix (verde). Sin ejecución de código. |
| 3 · ADR evaluado | Los ISSUes listaban ADR(s) sin etiqueta. | Cada ADR etiquetado `REQUIRED` / `INFORMATIVE` con justificación y vínculo a decisión ACCEPTED (DECISION-NNN o el ADR aceptado como decisión rectora). |
| 4 · DDD evaluado | Varios ISSUes sin DDD listado (003, 004, 017, 029, 030, 050, 051, 060, 065, 068, 070). | Cada ISSUe con DDD etiquetado o `NOT_APPLICABLE` con justificación explícita. |

*Verificación de evidencia usada para los labels: `middlewares/rbac.js` existe y se usa en 9 routers (dep ISSUE-003 satisfecha); `api-contract.md` = "Contrato API REST — Mush2 v1" (base `/api/v1`); `mqtt-contract.md` = MQTT 3.1.1 con payloads `protocol`; `ble-contract.md` = "BLE Contract v1 — Provisioning" (v1.0.0, 2026-07-06).*

---

## 4. Hallazgos de dependencias (Ciclo 0 y adyacentes)

*Corregidos en `engineering-backlog.md` y registrados aquí para trazabilidad. D11 se registra sin corregir (fuera del alcance Ciclo 0); D1–D10 y D12 corregidos.*

| # | Hallazgo | Detalle | Corrección aplicada (2026-08-07) |
|---|---|---|---|
| D1 | Circularidad ISSUE-008 ⇄ ISSUE-009 | `ISSUE-008 → ISSUE-009` y `ISSUE-009 → ISSUE-008` (ambos EPIC-ENTITLEMENT). Contradice backlog §5 "sin ciclos". | ISSUE-009 pasa a `Dependencias: ninguna`; ISSUE-008 conserva `→ ISSUE-009` (orden: cuotas primero, flujo de confirmación después). |
| D2 | ISSUE-062 dep errónea | `ISSUE-062` (INF-003 release) refiere `ISSUE-081 (release manual)`; el release manual es ISSUE-082. | Corregido a `ISSUE-082 (release manual)`. |
| D3 | ISSUE-065 dep errónea | `ISSUE-065` (INF-006 broker) refiere `ISSUE-082 (provisioning contenedor)`; el provisioning es ISSUE-081. | Corregido a `ISSUE-081 (provisioning contenedor)`. |
| D4 | ISSUE-032 dep errónea | `ISSUE-032` (FE-004 SSE) refiere `ISSUE-093/013`; ISSUE-093 es DOC-009 (footer), no backend `/events`. | Corregido a `ISSUE-013 (BE-013)`. |
| D5 | ISSUE-015 dep a verificar | `ISSUE-015` (BE-015 MQTT TLS) refiere `ISSUE-076` (INF-017 CI gates) sin relación evidente con broker. | Corregido a `ISSUE-065/074/075 (broker)` (broker + TLS + compose). |
| D6 | ISSUE-017 prioridad P2 en Ciclo 0 | BE-017 es requisito del Ciclo 0 (EPIC-CREDENTIALS) pero está etiquetado P2. | Añadida nota `(prioridad real P1; requisito del Ciclo 0, ver plan §Fase 9)`. |
| D7 | ISSUE-070 → ISSUE-071 (decisión de negocio) | ISSUE-070 (backups) depende de ISSUE-071 (plan pago/VPS). Cambio de infra con costo → candidato a DECISION-NNN, no estaba registrado. | Registrada **DECISION-011 · PENDING** en `architecture-decisions-pending.md`; ISSUE-070 e ISSUE-071 llevan campo `Decisión`. |
| D8 | ISSUE-061 → 070 → 071 | ISSUE-061 (migraciones, P1.2) exige backup pre-deploy (ISSUE-070), que exige ISSUE-071. Riesgo de encadenar la primera tarea P0 a un pago de plan. | Añadido plan de desbloqueo en ISSUE-061: snapshot manual pre-deploy cubre el check antes de resolver ISSUE-071. |
| D9 | Circularidad ISSUE-060 ⇄ ISSUE-068 | `ISSUE-060 → ISSUE-068` y `ISSUE-068 → ISSUE-060` (ambos EPIC-BOOTSTRAP/seed). Contradice backlog §5 "sin ciclos". | ISSUE-060 elimina `ISSUE-068` de sus dependencias (queda ISSUE-061, ISSUE-073); ISSUE-068 conserva `→ ISSUE-060` (orden: guard bootstrap primero, separación de catálogo/fixtures después). |
| D10 | Circularidad ISSUE-017 ⇄ ISSUE-029 | `ISSUE-017 → ISSUE-029` y `ISSUE-029 → ISSUE-017` (ambos EPIC-CREDENTIALS). Contradice backlog §5 "sin ciclos". | ISSUE-017 elimina `ISSUE-029` de sus dependencias (queda DECISION-005); ISSUE-029 conserva `→ ISSUE-017` (el FE requiere el backend con cookie/refresh; el backend de refresh es independiente del FE). |
| D11 | Ciclos de coordinación pre-existentes fuera del Ciclo 0 (reportado, **no corregido**) | El grafo completo conserva ciclos fuera del par deliberado `2⇄106` (mismo PR, ver backlog §5): (a) bootstrap/release/infra: `61→70→71→67→62→82→68→60→61`, `70→71→67→62→82→68→60→70`, `62⇄82`, `67⇄62`; (b) broker: `65→75→74→65`, `65→75→74→81→65`; (c) firmware: `1→50→59→1`, `50→59→50`, `50→59→52→50`, `55⇄57`; (d) datos/integridad: `6⇄12`; (e) estado de dispositivo: `7⇄28`. Contradicen backlog §5 "sin ciclos" y son previos a esta auditoría. | No corregidos (romperlos exige editar dependencias de ISSUEs fuera del Ciclo 0, fuera de alcance; son clusters de coordinación intra-Epic equivalentes a los nodos colapsados del plan §5). Se registran como deuda documental. Acción sugerida: auditoría de dependencias dedicada. |
| D12 | ISSUE-060 ref errónea a ISSUE-073 | `ISSUE-060` dependía de `ISSUE-073 (JWT_SECRET)`, pero JWT_SECRET es `ISSUE-072` (INF-013); ISSUE-073 es Lockfile (INF-014). | Corregido: ISSUE-060 queda con `ISSUE-061 (sync)`; el vínculo de validación de configuración queda cubierto por `ISSUE-072 → ISSUE-060` (no se añade `060 → 072` para evitar ciclo, ver D11). |

---

## 5. Decisiones que bloquean el Ciclo 0

*Actualizado 2026-08-07: DECISION-005/006/007/008 resueltas (ACCEPTED) en el orden recomendado. Solo DECISION-011 permanece PENDING.*

| Decisión | Estado | ISSUEs bloqueados (Ciclo 0) | Bloqueo transitivo |
|---|---|---|---|
| DECISION-011 (plan de infraestructura) | PENDING | ISSUE-070, ISSUE-071 | ISSUE-061 (cadena pre-deploy) |

**Orden aplicado:** DECISION-008 → 006 → 005 → 007 (todas ACCEPTED; resoluciones en `architecture-decisions-pending.md`). DECISION-011 queda pendiente por involucrar costo/negocio (plan Render).

---

## 6. ISSUEs del Ciclo 0 con decisión ya resuelta (listos en decisión)

- **ISSUE-061** (INF-002) → DECISION-004 **ACCEPTED** (Sequelize migration CLI + snapshot inicial).
- **ISSUE-017 / ISSUE-029** → DECISION-005 **ACCEPTED** (access en memoria + refresh cookie httpOnly).
- **ISSUE-065 / ISSUE-074** → DECISION-006 **ACCEPTED** (contenedor Mosquitto + volumen + TLS).
- **ISSUE-051** → DECISION-007 **ACCEPTED** (HTTPS + CA por ahora).
- **ISSUE-060 / ISSUE-068** → DECISION-008 **ACCEPTED** (seed solo dev + catálogo separado).
- **ISSUE-085 / ISSUE-086 / ISSUE-095** (P1, no Ciclo 0) → DECISION-002/003/010 **ACCEPTED**.
- **ISSUE-070** (INF-011) → DECISION-011 **PENDING** — único bloqueo de decisión restante del Ciclo 0.

---

## 7. Siguientes pasos

1. ~~Corregir los hallazgos de dependencias D1–D8 en el backlog~~ — **hecho (2026-08-07)**.
2. ~~Resolver las decisiones pendientes (DECISION-008 → 006 → 005 → 007)~~ — **hecho (2026-08-07)**. DECISION-011 queda pendiente (costo/negocio).
3. ~~Añadir a cada ISSUE del Ciclo 0 los campos que faltan: versión de contrato, riesgos, estrategia VRV, evaluación ADR/DDD~~ — **hecho (Revisión 2, 2026-08-07)**.
4. **Re-auditar:** los 16 ISSUes del Ciclo 0 están documentalmente listos para una nueva evaluación DoR; solo ISSUE-070 queda bloqueado por DECISION-011. — **hecho (cierre formal, 2026-08-08, ver §9)**.
5. Resolver DECISION-011 (plan de infraestructura: Render free → pay/VPS/IaC) para desbloquear ISSUE-070/071 y la cadena pre-deploy de ISSUE-061.
6. Promover a `READY` únicamente los ISSUes que cumplan los 9 checks tras la re-auditoría (sin promoción en esta etapa).

---

## 8. Revisión 2 (2026-08-07) — Gaps transversales completados

**Estado anterior (Revisión 1):** 0/16 ISSUes cumplían los 9 checks; los 16 tenían gap de versión de contrato, 16 sin campo de riesgos, 16 sin estrategia verde→rojo→verde explícita, y ADR/DDD sin etiqueta ni evaluación explícita.

**Gaps corregidos (documentación, sin código ni promoción a READY):**
- Campo `Contrato/versión` en los 16 ISSUes (versión vigente + tipo de cambio; N/A justificado donde no aplica).
- Campo `Riesgos` en los 16 ISSUes (riesgo concreto + mitigación, incl. riesgo de tránsito).
- Campo `Verificación (verde→rojo→verde)` en los 16 ISSUes (estado actual verde → condición de problema rojo → fix verde).
- Etiquetas `REQUIRED` / `INFORMATIVE` / `NOT_APPLICABLE` para ADR y DDD en los 16 ISSUes, con justificación y vínculo a decisión ACCEPTED.
- ISSUE-003: dep "RBAC funcional" verificada como middleware existente (`middlewares/rbac.js`, usado en 9 routers) → satisfecha.
- ISSUE-061: plan de desbloqueo (snapshot manual pre-deploy) → check 8 satisfecho.
- ISSUE-051: dep TLS acotada a ISSUE-015/075 (ISSUes del backlog) → satisfecha.
- ISSUE-001: dep ISSUE-065 ahora desbloqueada (DECISION-006 ACCEPTED).

**Gaps pendientes:**
- **ISSUE-070** (INF-011, backups): sigue bloqueado — check 8 ❌ (dep ISSUE-071 sin plan de desbloqueo) y check 9 ❌ (DECISION-011 PENDING). No se promueve a READY.
- **ISSUE-071** (INF-012, plan free): fuera del Ciclo 0, pero es la causa raíz del bloqueo de ISSUE-070.

**ISSUEs del Ciclo 0 que ahora cumplen los 9 checks documentalmente (15):** ISSUE-001, 002, 003, 004, 005, 017, 029, 030, 050, 051, 060, 061, 065, 068, 106.

**ISSUEs que siguen bloqueados (1):** ISSUE-070 → DECISION-011 PENDING.

**Nuevas inconsistencias detectadas (registradas, no modificadas):**
- `mqtt-contract.md` no declara versión de protocolo propia en el encabezado (el valor `2.0.0` del campo `protocol` solo aparece en `docs/contracts/conformance/examples/divergent/command-legacy-array.json` y `ADR-008:77`); los ISSUes del Ciclo 0 lo referencian como "MQTT 3.1.1 (payloads con `protocol`)". Acción sugerida: versionar explícitamente el contrato MQTT en `mqtt-contract.md` (propuesta para revisión, no ejecutada).
- ADR-006 figura como "Completado" (no "Aceptado") en su encabezado; se usó como INFORMATIVE en ISSUE-003.
- ISSUE-051 puede requerir **supersesión de ADR-004** si se consolida ThingSpeak por MQTT (decisión registrada en el ISSUE, no ejecutada).
- ISSUE-061 requiere **nota de supersesión en ADR-005** (sección de sincronización) al adoptar migraciones versionadas (registrado en el ISSUE).
- **D9/D10 (corregidos):** se detectaron y rompieron dos ciclos de dependencia pre-existentes en el Ciclo 0 que contradecían backlog §5 ("sin ciclos"): ISSUE-060 ⇄ ISSUE-068 y ISSUE-017 ⇄ ISSUE-029 (detalle en §4). Los pares de mismo PR `P1.3 ⇄ P2.1` (ISSUE-002/004/005 ⇄ ISSUE-106) se mantienen como coordinación deliberada y quedaron aclarados en §5 del backlog.
- **D11 (reportado, sin corregir):** el grafo completo conserva ciclos de coordinación pre-existentes (bootstrap/release/infra, broker, firmware, datos, estado de dispositivo; detalle en §4); se registran como deuda documental y se sugiere una auditoría de dependencias dedicada fuera del alcance Ciclo 0.
- **D12 (corregido):** ISSUE-060 referenciaba `ISSUE-073 (JWT_SECRET)`, pero JWT_SECRET es ISSUE-072 (INF-013); corregido a `ISSUE-061 (sync)` (detalle en §4).

**Resultado esperado alcanzado:** el backlog del Ciclo 0 queda documentalmente listo para una nueva evaluación DoR; ningún ISSUE fue promovido a `READY`.

*Auditoría sin cambios de código ni promociones a READY. Restricciones de etapa respetadas.*

---

## 9. Cierre formal — Re-auditoría DoR del Ciclo 0 (2026-08-08)

**Motivo:** el usuario solicitó re-ejecutar la auditoría DoR del Ciclo 0 con los cambios actuales y, si quedaba limpia, emitir el cierre formal antes de pasar a Fase 2 / estructuración operativa (sin tocar código).

**Procedimiento:** verificación independiente sobre el estado actual de `engineering-backlog.md`, ISSUE por ISSUE, de los 9 checks del DoR (§1). Cada check se evaluó contra los campos presentes en el ISSUE (`Objetivo`, `Contratos afectados`, `Contrato/versión`, `ADR/DDD`, `Riesgos`, `Verificación (verde→rojo→verde)`, `Archivos afectados`, `Dependencias`, `Decisión`).

**Resultado por ISSUE:**

| ISSUE | Checks 1–7 | Check 8 (deps) | Check 9 (decisión) | Veredicto |
|---|---|---|---|---|
| ISSUE-001 | ✅ | ✅ | ✅ | READY* |
| ISSUE-002 | ✅ | ✅ | ✅ | READY* |
| ISSUE-003 | ✅ | ✅ | ✅ | READY* |
| ISSUE-004 | ✅ | ✅ | ✅ | READY* |
| ISSUE-005 | ✅ | ✅ | ✅ | READY* |
| ISSUE-017 | ✅ | ✅ | ✅ | READY* |
| ISSUE-029 | ✅ | ✅ | ✅ | READY* |
| ISSUE-030 | ✅ | ✅ | ✅ | READY* |
| ISSUE-050 | ✅ | ✅ | ✅ | READY* |
| ISSUE-051 | ✅ | ✅ | ✅ | READY* |
| ISSUE-060 | ✅ | ✅ | ✅ | READY* |
| ISSUE-061 | ✅ | ✅ | ✅ | READY* |
| ISSUE-065 | ✅ | ✅ | ✅ | READY* |
| ISSUE-068 | ✅ | ✅ | ✅ | READY* |
| ISSUE-070 | ✅ | ❌ (dep ISSUE-071 sin plan de desbloqueo) | ❌ (DECISION-011 PENDING) | **BLOQUEADO** |
| ISSUE-106 | ✅ | ✅ | ✅ | READY* |

\* Cumple los 9 checks documentalmente. **No se promovió a `READY`** (decisión de etapa: la promoción queda para la Fase 2 / estructuración operativa).

**Ajuste de trazabilidad aplicado en esta re-auditoría:** ISSUE-001 no llevaba la anotación `Decisión: NONE (…decisión rectora)` en su campo ADR/DDD, presente en el resto de ISSUEs sin DECISION-NNN; se añadió para consistencia (documentación, sin cambio de contenido técnico).

**Veredicto final:** re-auditoría **limpia**. 15/16 ISSUEs del Ciclo 0 cumplen los 9 checks del DoR documentalmente; el único bloqueo es ISSUE-070 (DECISION-011 PENDING, decisión de costo/negocio de infraestructura) y su cadena transitiva de pre-deploy en ISSUE-061 ya tiene plan de desbloqueo (snapshot manual). Sin cambios de código, sin promociones a `READY`.

**Cierre del Ciclo 0 (auditoría):** se habilita la **Fase 2 — Estructuración operativa** (organización de la ejecución sobre el backlog, sin tocar código) con el estado conocido: 15 ISSUEs elegibles a READY en Fase 2, 1 bloqueado por decisión de negocio (DECISION-011), y deuda documental registrada (D11, ciclos pre-existentes fuera del Ciclo 0) pendiente de una auditoría de dependencias dedicada.
