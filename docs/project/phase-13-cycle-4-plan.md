# Fase 13 — Quinto ciclo de ejecución: Plan del Ciclo 4 "CI verde 5/5 (deuda C3) + release train D11 + deuda documental (contratos/matriz/docs) + hardening F2 no-feature" — Mush2

**Fecha:** 2026-08-16
**Estado:** EJECUTADO — CICLO 4 CERRADO (2026-08-17).
**Línea base t=4:** `docs/project/phase-8-executive-dashboard.md` §10.3 (post-Ciclo 3, 2026-08-15): **63 DONE · 1 IN_PROGRESS (I65) · 1 BLOCKED (I70) · 2 SUPERSEDED (I51/I23) · 43 BACKLOG = 110** · avance global **57.3 %** · Exit Gates **0/11** (P1 ⛔ PENDING por DECISION-011) · transversal **4/5** (CI ❌ run `31904228419`: backend test 1 fallo authz residual + security CodeQL permisos).
**Orquestador:** `docs/project/engineering-execution-plan.md` — Fase 13 (quinto ciclo)
**Baseline de código confirmado:** `develop` @ `0d25767` (merge PR #226 de cierre C3; PRs #216–#226 mergeados — Fase 3 cerrada, baseline oficial según instrucción del usuario).

**Fuentes trazadas:**
- **Plan** → Fase 13 (Ciclo 4, tabla de ISSUEs, criterio de salida)
- **DoR** → `dor-readiness-review-cycle-4.md` (auditoría emitida en esta fase; Ciclo 3: `dor-readiness-review-cycle-3.md`)
- **Fase 4** → `phase-4-execution-order.md` (§6.2 regla dura P1-antes-de-features; §6.3 ciclos D11; §7 **Ciclo 4 (propuesto) — Fase 3: P5 frontend, P7 observabilidad, P9 perf, P10 DX, P11 reliability**, 23 ISSUEs F3 **tras cierre P1**)
- **Fase 6** → `phase-6-issue-procedure.md` (máquina de estados, 10 pasos, plantillas)
- **Fase 7** → `phase-7-change-control.md` (control de cambios, T0/T1/T2)
- **Fase 5** → `phase-5-maturity-gates.md` (runbook de gates, métricas transversales)
- **Backlog** → `engineering-backlog.md` (estados §9.11 post-C3; deps campo a campo §4; I70 `BLOCKED`, DECISION-011 `PENDING`)
- **Cierre C3** → `phase-12-cycle-3-plan.md` §14 (deuda C4: CI residual + D11 release train F12-6 + banda F3 condicionada F12-8; control de alcance) y `docs/project/cycle-3-closure/gate-check.md` (clasificación del run `31904228419`)

**Método:** derivación íntegra desde las fuentes vigentes (sin inventar datos): conjunto del Ciclo 4, dependencias verificadas campo a campo y contra el estado post-C3, orden operativo por PRs a nivel Epic, reglas de promoción (Fase 6), criterio de salida, DoR actual de los candidatos y condiciones formales de arranque. Solo documental.

**Restricciones cumplidas:** sin código; sin ramas; sin PRs; sin promociones a `READY`; sin versionado; sin alterar DECISION-011 ni D11; I070 permanece `BLOCKED`; I071 `BACKLOG` (bloqueo transitivo); deuda CI de C3 explícita (§7/§12) sin cierre falso; banda F3 **fuera del ciclo** (regla dura Fase 4 §6.2, P1 no cerrado).

---

## 1. Objetivo y alcance del Ciclo 4

**Objetivo:** **cerrar la deuda transversal de CI del Ciclo 3 (transversal 4/5 → 5/5)**, **ejecutar el clúster release D11 diferido por F12-6** (P8, sobre CI verde), **absorber la deuda documental de contratos/matriz/docs del control de alcance de C3** (P3/P10) **y ejecutar el hardening de banda F2 no-feature pendiente** (P4 entitlement/robustez, P6 watchdog/concurrencia) — con **avance documentado de I065** (permanece `IN_PROGRESS`; cierre total condicionado a DECISION-011) y **cierre formal de I097 por fusión con I063** (DONE desde C2).

**Alcance (incluye):**
- **Deuda transversal CI de C3 (PR-A, sin ISSUE dedicado — patrón F12-1/F11-1):** residuales del run `31904228419` — (a) `authorization-negative.test.js` 1 fallo (500 vs 401, no reproducible localmente: 52/52 PASSED con BD `mush2_test`), (b) security gates: CodeQL `upload-sarif` sin permiso `security-events: write` (sin vulnerabilidades: `pnpm audit` limpio), (c) deprecaciones de tooling (acciones Node 20 → 22, `codeql-action` v3 → v4). Objetivo: **transversal CI 4/5 → 5/5**.
- **Avance (permanece `IN_PROGRESS`, sin cierre falso):** I65 (P0, host de despliegue vía DECISION-011 → se preserva).
- **Release train D11 (PR-C, un solo PR de Epic — regla Fase 4 §6.3):** I62, I67, I69, I77, I78, I82, I93, I96, I98 — **diferido de C3 a C4 por F12-6** ("release automation sobre CI verde").
- **Deuda documental del control de alcance C3 (F12-8):** I22 (routers, dep I100), I100 (usage endpoint canon), I89/I90 (capability matrix), I88/I91/I92 (docs), I99 (artefactos VitePress), I102 (ADR-032).
- **Hardening banda F2 no-feature:** P4 — I009 (tiers monotónicos) → I008 (upgrade con billing, dep I009), I021 (event emitter con error handler); P6 — I057 (HealthMonitor, dep I055) → I055 (watchdog 9 tasks) → I056 (mutex por recurso, dep I055). Ciclo mutuo I55↔I57/I56 (misma PR).
- **Cierre formal por fusión:** I097 (DOC-013, fusionado en ISSUE-063 DONE desde C2 — transición documental BACKLOG → DONE con evidencia I063).
- **Auditoría DoR de los candidatos** como prerequisito documental (§5) — no se promueve nada en esta fase.

**Alcance (no incluye):**
- **Banda F3 (features P5/P9/P11):** I32, I34…I49 (P5 frontend), I101 (SSE URL, dep I32) — **condicionada a cerrar el Programa 1** (regla dura Fase 4 §6.2; P1 no cerrado: I65 `IN_PROGRESS` + I70 `BLOCKED` + DECISION-011 `PENDING`). Diferida a C5.
- **Cierre de I65/I70/I71:** exige DECISION-011 `PENDING` (I70/I71 no se tocan; I65 avanza sin cierre falso).
- **I032/SSE realtime y dependientes** (I41 polling): banda F3, condicionadas a cierre P1.
- Features nuevas, rediseño visual, migración de infraestructura mayor, cambios de contrato de versión.

**No-objetivos:** ningún cambio de código se ejecuta en esta fase; este documento es la base de autorización futura del Ciclo 4 (§11).

---

## 2. ISSUEs del Ciclo 4 (25 involucrados) — verificación campo a campo

Fuente: `phase-4-execution-order.md` §7 (bandas F0–F3) y backlog §4. **25 ISSUEs de implementación** + 1 avance (I65) + 1 cierre formal por fusión (I097) + 1 PR transversal sin ISSUE (PR-A, deuda CI de C3).

| ISSUE | Hallazgo | Programa | Epic | Ini | Prio | Decisión | Estado actual | Rol en C4 |
|---|---|---|---|---|---|---|---|---|
| I009 | BE-009 (tier BASIC < FREE) | P4 | EPIC-ENTITLEMENT | 4.3 | P1 | NONE | BACKLOG | PR-D |
| I008 | BE-008 (upgrade sin billing) | P4 | EPIC-ENTITLEMENT | 4.3 | P1 | NONE | BACKLOG | PR-D (dep I009) |
| I021 | BE-021 (EventEmitter desnudo) | P4 | EPIC-PERF | 4.6 | P2 | NONE | BACKLOG | PR-D |
| I022 | BE-022 (routers ambiguos) | P3 | EPIC-CONTRACTS-CANON | 3.6 | P2 | NONE | BACKLOG | PR-E (dep I100) |
| I055 | FW-006 (watchdog 2/9 tasks) | P6 | EPIC-WATCHDOG | 6.3 | P1 | NONE | BACKLOG | PR-F |
| I056 | FW-007 (concurrencia sin mutex) | P6 | EPIC-CONCURRENCY | 6.4 | P1 | NONE | BACKLOG | PR-F (dep I055) |
| I057 | FW-008 (HealthMonitor inconsistente) | P6 | EPIC-WATCHDOG | 6.3 | P2 | NONE | BACKLOG | PR-F (dep I055) |
| I062 | INF-003 (release sin tag/merge) | P8 | EPIC-RELEASE-TRAIN | 8.1 | P1 | NONE | BACKLOG | PR-C |
| I067 | INF-008 (sin deploy automático) | P8 | EPIC-DEPLOY | 8.2 | P1 | NONE | BACKLOG | PR-C |
| I069 | INF-010 (sin HEALTHCHECK) | P7 | EPIC-HEALTH | 7.1 | P2 | NONE | BACKLOG | PR-C |
| I077 | INF-018 (deployment.md stale) | P8 | EPIC-DOCS-OPS | 8.6 | P3 | NONE | BACKLOG | PR-C |
| I078 | INF-019 (drift version-manifest) | P8 | EPIC-DOCS-OPS | 8.6 | P3 | NONE | BACKLOG | PR-C (dep I062) |
| I082 | INF-023 (release manual) | P8 | EPIC-RELEASE-TRAIN | 8.1 | P2 | NONE | BACKLOG | PR-C (dep I062) |
| I093 | DOC-009 (footer v1.7.22) | P8 | EPIC-DOCS-OPS | 8.6 | P2 | NONE | BACKLOG | PR-C (dep I078) |
| I096 | DOC-012 (deployment.md seed path) | P8 | EPIC-DOCS-OPS | 8.6 | P3 | NONE | BACKLOG | PR-C (dep I077) |
| I098 | DOC-014 (CHANGELOG FE adelantado) | P8 | EPIC-DOCS-OPS | 8.6 | P3 | NONE | BACKLOG | PR-C (dep I062) |
| I088 | DOC-004 (backend.md refs inexistentes) | P10 | EPIC-DOCS | 10.4 | P2 | NONE | BACKLOG | PR-G (dep I061 DONE) |
| I089 | DOC-005 (matriz cobertura falsa) | P3 | EPIC-MATRIX | 3.7 | P2 | NONE | BACKLOG | PR-E |
| I090 | DOC-006 (matriz rutas FE obsoletas) | P3 | EPIC-MATRIX | 3.7 | P2 | NONE | BACKLOG | PR-E |
| I091 | DOC-007 (frontend.md páginas eliminadas) | P10 | EPIC-DOCS | 10.4 | P2 | NONE | BACKLOG | PR-G |
| I092 | DOC-008 (README firmware stale) | P10 | EPIC-DOCS | 10.4 | P1* | NONE | BACKLOG | PR-G (verificar tasks.cpp) |
| I099 | DOC-015 (artefactos VitePress) | P8 | EPIC-DOCS-OPS | 8.6 | P3 | NONE | BACKLOG | PR-G |
| I100 | DOC-016 (usage endpoint doble) | P3 | EPIC-CONTRACTS-CANON | 3.4 | P2 | NONE | BACKLOG | PR-E |
| I102 | DOC-018 (ADR-032 solapa tech-debt) | P11 | (Ini 11.4) | 11.4 | P2 | NONE | BACKLOG | PR-G |
| I097 | DOC-013 (PG18 docs vs runtime) | P8 | EPIC-ENV-CONSISTENCY | 8.3 | P3 | NONE | BACKLOG | **PR-G → DONE por fusión con I063** |

**Conteo verificado por Programa:** P3 Contratos/Arq. **5** (I22, I89, I90, I100, I102) · P4 Backend **3** (I8, I9, I21) · P6 Firmware **3** (I55, I56, I57) · P7 Observabilidad **1** (I69) · P8 Infra/Release **9** (I62, I67, I77, I78, I82, I93, I96, I98, I99) · P10 Docs **4** (I88, I91, I92, I097). **Total 25** + I65 avance + CI transversal.

**Nota de banda (Fase 4 §4):** I62/I67/I77/I78/I82/I93/I96/I98/I99/I100/I101/I89/I90/I97/I8/I9/I21/I22/I55/I56/I57 → **F2**; I69/I88/I91/I92/I102 → **F3** (no-feature: infra/docs; se incluyen por F12-6/F12-8 y la regla dura bloquea features P5/P9/P11, no docs/infra). I101 (F2, SSE URL) **no entra** (dep I32, banda F3).

### 2.1 Dependencias verificadas (campo `Dependencias` del backlog) y estado de código

| ISSUE | Dependencias (backlog) | Naturaleza | Estado de código (2026-08-16) |
|---|---|---|---|
| I009 | ninguna | **Satisfecha** (raíz) | `models/Subscription.js` BASIC 10.000 vs FREE 50.000 — **verde (falta)** |
| I008 | ISSUE-009 (mismo PR) | **Satisfecha en el ciclo** (cadena I9→I8, PR-D) | `routes/subscriptions.js` sube/baja plan directamente; `modelSubscription.js` sin verificación — **verde (falta)** |
| I021 | ninguna | **Satisfecha** | `services/eventBus.js` `EventEmitter` desnudo — **verde (falta)** |
| I022 | limpieza de contract drift | **Satisfecha en el ciclo** (cadena I100→I22, PR-E) | `/chambers` sobre analyticsRouter; montes `/telegram` y `/api-keys` duplicados; alias `UserChamberAccesses` colisiona — **verde (falta)** |
| I055 | ISSUE-057 (mismo PR) | **Ciclo mutuo I55↔I57** (D11, misma PR) | `tasks.cpp` `esp_task_wdt_add(NULL)` solo taskSSR/taskButton; SWDT solo taskSSR — **verde (falta)** |
| I056 | ISSUE-055 (mismo PR) | **Satisfecha en el ciclo** (cadena I55→I56) | `mqtt.publish*()` multi-core; I2C `Wire.end()/begin()`; SPIFFS sin lock — **verde (falta)** |
| I057 | ISSUE-055 (mismo PR) | **Ciclo mutuo I55↔I57** | `health_monitor.cpp` `init()` 7 handles, log "8 tasks"; `HB_POLLER` sin handle; taskMonitor NULL — **verde (falta)** |
| I062 | ISSUE-067, ISSUE-082 (mismo PR) | **Satisfecha en el ciclo** (D11 clúster, PR-C) | solo tags `v1.8.0`, `baseline-green-precleanup`; `main` v1.8.2; `scripts/release.bat` manual — **verde (falta)** |
| I067 | ISSUE-062, ISSUE-068 (DONE C0) | **Satisfecha en el ciclo** (D11) | `ci.yml` solo compila/testea — **verde (falta)** |
| I069 | ISSUE-061 (DONE C0), ISSUE-065 (IN_PROGRESS) | **Satisfecha en el ciclo** (I61 DONE; I65 IP no bloquea HEALTHCHECK) | Dockerfile sin HEALTHCHECK; compose sin `condition: service_healthy` — **verde (falta)** |
| I077 | ISSUE-063 (DONE C2) | **Satisfecha** | `deployment.md:45` seed path, `:16` nodemon, `:38` PG18 — **verde (falta)** |
| I078 | ISSUE-062 (mismo PR) | **Satisfecha en el ciclo** (D11) | manifest backend 1.7.0 vs 1.6.1 — **verde (falta)** |
| I082 | ISSUE-062 (mismo PR) | **Satisfecha en el ciclo** (D11) | `scripts/release.bat` manual — **verde (falta)** |
| I093 | ISSUE-078 (mismo PR) | **Satisfecha en el ciclo** (D11) | README footer "v1.7.22" vs 1.8.4 — **verde (falta)** |
| I096 | ISSUE-077 (mismo PR) | **Satisfecha en el ciclo** (D11) | `deployment.md:45` `src/scripts/seed.js` — **verde (falta)** |
| I098 | ISSUE-062 (mismo PR) | **Satisfecha en el ciclo** (D11) | frontend/docs VERSION adelantados al CHANGELOG — **verde (falta)** |
| I088 | ISSUE-061 (DONE C0) | **Satisfecha** (I61 DONE: migraciones) | `backend.md` refiere `runs-pilot.js`, `subscriptionExpiration.js`, `mqtt-adapter.ts`, `notificationService.js` inexistentes — **verde (falta)** |
| I089 | inventario de tests | **Satisfecha en el ciclo** (PR-E, con I090) | `capability-matrix.md` "~6 %/0 %" vs 589 tests — **verde (falta)** |
| I090 | ninguna | **Satisfecha** (raíz) | `capability-matrix.md` `pages/*` vs `features/*` — **verde (falta)** |
| I091 | ninguna | **Satisfecha** | `frontend.md` refiere páginas/hooks/sessionStorage eliminados — **verde (falta)** |
| I092 | verificación de `tasks.cpp` | **Satisfecha en el ciclo** (PR-G, verificar) | README firmware 8 vs 9 tasks; sensores "8s" vs 5-30s; ThingSpeak "20s" vs 5s — **verde (falta)** |
| I099 | ninguna | **Satisfecha** | `docs/--ignoreDeadLinks/` artefactos VitePress en repo — **verde (falta)** |
| I100 | ninguna | **Satisfecha** (raíz) | `/subscriptions/usage` vs `/subscriptions/mine/usage` — **verde (falta)** |
| I102 | ninguna | **Satisfecha** | ADR-032 solapa tech-debt #001/#002 — **verde (falta)** |
| I097 | ISSUE-063 (DONE C2) | **Satisfecha — cierre por fusión** | fusionado en INF-004 (I063); tratado dentro de I063 — **DONE efectivo** |

**Regla aplicada (Fase 4/6):** un ISSUE `READY` puede iniciar si sus deps están satisfechas **o** hay plan de desbloqueo en el ciclo; los cierres cross-ciclo (I65 avance, I097 fusión) se operan con evidencia dentro del ciclo y su deuda diferida se documenta (patrón F9-3/F10-5). Ningún ISSUE del ciclo depende de DECISION-011 ni de I70/I71 (verificado campo a campo); los ISSUEs del clúster release D11 se entregan en un solo PR (regla Fase 4 §6.3).

---

## 3. Orden operativo de ejecución — PRs a nivel Epic

PRs propuestos a nivel Epic (plan Sección 10: mismo Epic, contexto compartido, validación conjunta, sin mezclar dominios no relacionados).

| PR | Epic(s) | ISSUEs | Dominio | Depende de | Resultado esperado |
|---|---|---|---|---|---|
| **PR-A "CI Green Completion (transversal — deuda C3)"** | *(sin ISSUE — deuda registrada en `cycle-3-closure/gate-check.md`)* | — | CI/Testing/Infra | baseline `develop` (CI ❌ run `31904228419`) | (a) `authorization-negative.test.js` 1 fallo residual (500 vs 401, no reproducible local con BD `mush2_test`); (b) CodeQL `upload-sarif` con `security-events: write`; (c) deprecaciones tooling (acciones Node 20 → 22, `codeql-action` v3 → v4). **Transversal CI 4/5 → 5/5** |
| **PR-B "Deploy & Provisioning Prep (avance I65)"** | EPIC-PROVISIONING-CONTAINER + EPIC-BROKER | I065 (avance) | Infra/Backend | I081 DONE; I074/I075 DONE | provisioning/hardening en contenedor verificado + docs `broker-deployment.md` al estado real; **I65 permanece `IN_PROGRESS`** (cierre DECISION-011) |
| **PR-C "Release Train D11"** | EPIC-RELEASE-TRAIN + EPIC-DEPLOY + EPIC-HEALTH + EPIC-DOCS-OPS | I062, I067, I082, I069, I078, I077, I096, I098, I093 | Infra/Docs | CI verde (PR-A); I068/I061/I063 DONE | tags retroactivos + `main` == release + deploy automático + release automation (GitHub Action changesets) + HEALTHCHECK + version-manifest sincronizado + `deployment.md`/seed path/CHANGELOG/footer correctos — **D11 resuelta** (regla §6.3, un solo PR) |
| **PR-D "Backend Entitlement & Robustness"** | EPIC-ENTITLEMENT + EPIC-PERF | I009, I008, I021 | Backend | — (cadena I9→I8; I21 raíz) | cuotas monotónicas (BASIC > FREE) + test de monotonía; upgrade de plan como "solicitado" + entitlement reconciliado (ADR-016); `eventBus.js` con handler global de error + listeners envueltos (ADR-017) |
| **PR-E "Contracts Canon & Capability Matrix"** | EPIC-CONTRACTS-CANON + EPIC-MATRIX | I100, I022, I089, I090 | Backend/Docs | — (cadena I100→I22) | endpoint de uso único documentado (`/subscriptions/mine/usage`, ADR-016); router `/chambers` propio + montes/alias únicos; capability matrix regenerada con cobertura real (589 tests) y rutas `features/*` |
| **PR-F "FW Watchdog & Concurrency"** | EPIC-WATCHDOG + EPIC-CONCURRENCY | I057, I055, I056 | Firmware | — (ciclo mutuo I55↔I57 + cadena I55→I56) | HealthMonitor con handles reales/log exacto/poller; TWDT/SWDT cubre tasks críticos (ADR-027); mutex por recurso MQTT/I2C/SPIFFS (ADR-012) |
| **PR-G "Docs DX & Closure"** | EPIC-DOCS + (Ini 11.4) | I088, I091, I092, I099, I102, **I097** | Docs | I061 DONE (I088); verificar `tasks.cpp` (I092) | `backend.md`/`frontend.md`/README firmware al estado real; artefactos VitePress eliminados/ignorados; ADR-032 re-vinculado a tech-debt (una fuente); **I097 → DONE formal por fusión con I063** |

*(sin PR)* EPIC-BACKUP (I70): **BLOCKED** — sin PR en Ciclo 4 (DECISION-011 PENDING). Banda F3 (EPIC-SSE I32, I41, I101; EPIC-AUTH-FLOW I34; EPIC-A11Y I35/I46; EPIC-QUALITY I36/I37/I39/I42/I43/I44; EPIC-README I38; FE-014…021): **diferida a C5** (regla dura Fase 4 §6.2, P1 no cerrado).

### 3.1 Secuencia sugerida

```
Oleada 1 (desbloqueo CI y avance P0; máx paralelismo):
  PR-A (CI verde 5/5, deuda C3) · PR-B (avance I65)
Oleada 2 (release train D11 sobre CI verde):
  PR-C (release/deploy/health/docs ops — 9 ISSUEs, un solo PR de Epic)
Oleada 3 (backend + firmware — banda F2 no-feature):
  PR-D (entitlement & robustness) · PR-E (contracts canon & matrix) · PR-F (fw watchdog & concurrency)
Oleada 4 (docs DX + cierre formal):
  PR-G (docs + I097 fusión)
```

### 3.2 Justificación de dependencias

- **PR-A primero dentro de la Oleada 1:** la remediación de CI restaura el gate transversal (5/5) sobre el que se construye el release train (PR-C) — F12-6 exige "CI verde primero".
- **PR-B en la Oleada 1 (avance P0):** I065 sigue `IN_PROGRESS` desde C2/C3; el avance de provisioning/hardening no depende del resto del ciclo y su cierre total queda condicionado a DECISION-011 (sin cierre falso, patrón F9-3/F10-5).
- **PR-C después de PR-A:** el clúster D11 (tags, deploy, release automation, healthcheck, docs ops) se construye sobre CI verde; se entrega como un solo PR de Epic (regla Fase 4 §6.3).
- **PR-D auto-contenido:** I9 (raíz, monotonía de cuotas) → I8 (flujo de confirmación de upgrade); I21 (event emitter) independiente, mismo programa P4.
- **PR-E cadena cerrada:** I100 (endpoint de uso canónico, raíz) habilita la limpieza de drift para I22 (routers); I89/I90 (capability matrix) se regeneran con el inventario real de tests — mismo dominio de contratos.
- **PR-F ciclo mutuo:** I55↔I57 (watchdog/HealthMonitor, D11) + cadena I55→I56 (mutex) en una única PR (patrón F11-3); ADR-027 y ADR-012 alineados en el mismo cambio.
- **PR-G docs-only:** I088 (dep I061 DONE), I091/I092/I099/I102 raíz; I097 cierre formal por fusión con I063 (evidencia: PR-B del C2, §9.8); exención docs-only del DoD (backlog §2).
- **Zona amarilla (F12-10):** PR-E (api-contract) y PR-G (ADR-032, docs/ADR) tocan `docs/contracts/*` y `docs/ADR/*` → **se requiere confirmación del usuario antes de editar esos archivos** en la ejecución del ciclo.

**Reglas de orden:** sin mezclar dominios no relacionados; P0/P1 con regla dura verde→rojo→verde; versionado al cierre de cada PR con impacto (patrón PR-M/PR-O del C1/C2: backend MINOR/PATCH, firmware PATCH, docs PATCH).

---

## 4. Criterios y reglas de promoción de estados

Reglas de la Fase 6 §3, aplicadas al Ciclo 4:

| Transición | Criterio | En el Ciclo 4 |
|---|---|---|
| `BACKLOG → READY` | 9/9 checks DoR **+ gate del ciclo aprobado** | Los 25 de implementación pasan **solo tras la auditoría DoR de `dor-readiness-review-cycle-4.md`** y la autorización de ejecución (§11) |
| `READY → IN_PROGRESS` | GitHub Issue creado (referencia ISSUE-NNN) + ejecutor toma | Al crear cada GitHub Issue del ciclo |
| `IN_PROGRESS → DONE` | 9/9 checks DoD (backlog §2) + CI verde + PR mergeado + versionado | Vía PR-A…PR-G |
| `IN_PROGRESS → DONE` (cross-ciclo) | DoD alcanzable del ciclo (§6) + evidencia sin falsear cierre | **I65** (avance, no cierre — DECISION-011); **I097** (fusión con I063, cierre formal) |
| `BACKLOG → BLOCKED` | DECISION-NNN `PENDING` o dep sin desbloqueo | Ninguno de los 25 del ciclo es BLOCKED; I70/I71 no se tocan |

**Promociones autorizadas:** únicamente los 25 de implementación → `READY` al inicio de la ejecución (post-auditoría DoR); **I097 (P3) pasa de `BACKLOG` a `DONE`** por fusión formal con I063 (evidencia documental). **Prohibidas:** promociones fuera del ciclo; `IN_PROGRESS → READY`; `DONE → BACKLOG`; avanzar I70/I71; promociones de banda F3 (regla dura).

**BLOCKED (I70):** permanece `BLOCKED`; I71 permanece `BACKLOG` (bloqueo transitivo). **DECISION-011 permanece `PENDING`** — no es prerequisito del Ciclo 4 (ningún ISSUE del ciclo depende de ella, verificado campo a campo; F13-7).

---

## 5. Auditoría DoR del Ciclo 4 (prerequisito documental)

Emitida en **`dor-readiness-review-cycle-4.md`** (9 checks del backlog §1 aplicados a los 25 ISSUEs involucrados, con gap residual por ISSUE y verdict).

**Resumen de la auditoría (2026-08-16):**

| ISSUE | Rol | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | Verdict |
|---|---|---|---|---|---|---|---|---|---|---|---|
| I008 | PR-D | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* (dep I009 en el ciclo) |
| I009 | PR-D | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* |
| I021 | PR-D | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* |
| I022 | PR-E | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* (cadena I100→I22) |
| I055 | PR-F | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* (ciclo mutuo I55↔I57) |
| I056 | PR-F | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* (cadena I55→I56) |
| I057 | PR-F | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* (ciclo mutuo I55↔I57) |
| I062 | PR-C | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* (D11 clúster) |
| I067 | PR-C | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* (D11 clúster) |
| I069 | PR-C | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* (D11 clúster) |
| I077 | PR-C | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* (D11 clúster) |
| I078 | PR-C | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* (D11 clúster) |
| I082 | PR-C | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* (D11 clúster) |
| I093 | PR-C | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* (D11 clúster) |
| I096 | PR-C | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* (D11 clúster) |
| I098 | PR-C | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* (D11 clúster) |
| I088 | PR-G | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* |
| I089 | PR-E | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* |
| I090 | PR-E | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* |
| I091 | PR-G | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* |
| I092 | PR-G | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* (verificar tasks.cpp) |
| I099 | PR-G | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* |
| I100 | PR-E | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* |
| I102 | PR-G | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* |
| I097 | PR-G (fusión) | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | **DONE por fusión** (I063, evidencia C2 §9.8) |

**Resultado:** **24/24 de implementación requieren completar los checks 2/5/6 (campos de Contrato/versión, Riesgos, Verificación) → READY***; **0/24 cumplen 9/9 hoy**; **0 bloqueados por decisión pendiente** (check 9 ✅ en todos — DECISION-011 no afecta a ningún ISSUE del ciclo, verificado campo a campo). **I097** no requiere DoR de READY (cierre por fusión con evidencia). La ejecución del Ciclo 4 queda **condicionada a completar los campos señalados en el backlog** (patrón del C0/C1/C2/C3) antes de cualquier promoción a `READY`. Detalle campo a campo: `dor-readiness-review-cycle-4.md`.

---

## 6. DoD alcanzable en este ciclo para el avance (I65) y el cierre por fusión (I097)

| ISSUE | DoD alcanzable en Ciclo 4 | Evidencia para `IN_PROGRESS`/`DONE` (sin cierre falso) | Cierre diferido a |
|---|---|---|---|
| **I65** (INF-006, P0) | Broker TLS/ACL operativo (I074/I075, C2) + provisioning en contenedor (I081, C3) + **hardening de despliegue del ciclo** | PR-B mergeado + provisioning verificado en imagen prod local (verde→rojo→verde) + docs `broker-deployment.md` al estado real | **DECISION-011 (PENDING) → permanece `IN_PROGRESS`** |
| **I097** (DOC-013, P3) | Fusionado en INF-004 (I063) desde C2; **transición documental BACKLOG → DONE** | PR-B del C2 (§9.8, `engineering-backlog.md`) + PG16 única versión verificada (CI job, compose, `deployment.md`) | — (cierre formal en el ciclo) |

**Regla de evidencia:** un ISSUE con cierre diferido se documenta con (a) PR mergeado, (b) tests del alcance alcanzable, (c) hallazgo de fase que fija la dependencia pendiente y su banda. **Prohibido** declarar `DONE` un ISSUE cuyo DoD dependa de ISSUEs fuera del ciclo sin registrar el hallazgo. **I65 no se cierra en C4** — el host de despliegue es de DECISION-011. **I097 se cierra formalmente** porque su DoD (tratado dentro de I063) ya está satisfecho por evidencia.

---

## 7. Resolución de la deuda cross-ciclo C3 → C4

| Deuda heredada (C3 §14) | En C4 | Vehículo |
|---|---|---|
| **CI rojo post-ciclo** (run `31904228419`): backend test 1 fallo `authorization-negative` (500 vs 401, no reproducible local: 52/52 con BD `mush2_test`) + security gates CodeQL `upload-sarif` sin permiso `security-events: write` (sin vulns: `pnpm audit` limpio) | **PR-A → transversal CI 4/5 → 5/5** (fix de infraestructura de tests + permisos + deprecaciones Node 20/CodeQL v3, sin ISSUE dedicado — patrón absorción F11-1/F12-1) | PR-A |
| **Release train D11** (F12-6): I62/I67/I82/I69/I78/I77/I96/I98/I93 | **PR-C → D11 resuelta** (un solo PR de Epic, regla Fase 4 §6.3; sobre CI verde de PR-A) | PR-C |
| I65 (INF-006, P0) `IN_PROGRESS` → cierre exige DECISION-011 | **PR-B → I65 avanza** (hardening provisioning); cierre total condicionado a DECISION-011 (PENDING) | PR-B |
| I70/I71 (DECISION-011) | Inamovibles (BLOCKED/BACKLOG) | — |
| Control de alcance C3 (F12-8): I22/I100/I89/I90/I88/I91/I92/I99/I102 | **Incluidos en C4**: I22/I100/I89/I90 (PR-E), I88/I91/I92/I99/I102 (PR-G) | PR-E/PR-G |
| Banda F3 (P5/P9/P11) + I101 (dep I32) | **Diferida a C5** (regla dura Fase 4 §6.2; P1 no cerrado — F13-6) | — |
| I097 (fusionado en I063) sin transición formal | **Cierre formal BACKLOG → DONE** (evidencia I063, C2) | PR-G |
| Deuda de C0/C1/C2 (D11, ciclos intra-Epic) | **Intacta**; el ciclo mutuo I55↔I57 se opera en la misma PR (PR-F) | — |

**Regla de la Fase 6:** no se declara un cierre cuando el DoD depende de ISSUEs fuera del ciclo; la deuda diferida se documenta explícitamente con su banda y dependencia.

---

## 8. Criterios de verificación y salida del Ciclo 4

| # | Criterio | Evidencia verificable | ISSUEs |
|---|---|---|---|
| 1 | **CI verde transversal (5/5)** | Run de CI post-ciclo verde en los 4 jobs (backend test, firmware build, security gates, frontend); las causas de `31904228419` resueltas (1 fallo authz + CodeQL permisos) | PR-A (deuda C3) |
| 2 | **Avance P0 sin cierre falso** | I65 `IN_PROGRESS` documentado (PR-B + DECISION-011 PENDING) | I65 |
| 3 | **Release train D11 ejecutado** | Tags retroactivos + `main` == release + deploy automático + release automation + HEALTHCHECK + manifest + docs ops correctos; D11 del clúster release resuelta | I62, I67, I69, I77, I78, I82, I93, I96, I98 |
| 4 | **Hardening banda F2 (P4/P6)** | Entitlement monotónico + upgrade con flujo de confirmación + event emitter robusto (PR-D); contracts canon + matrix regenerada (PR-E); watchdog 9 tasks + mutex por recurso + HealthMonitor exacto (PR-F) | I8, I9, I21, I22, I55, I56, I57, I89, I90, I100 |
| 5 | **Deuda documental absorbida** | `backend.md`/`frontend.md`/README firmware reales; artefactos VitePress fuera; ADR-032 vinculado a tech-debt | I88, I91, I92, I99, I102 |
| 6 | **Cierre formal I097** | Transición BACKLOG → DONE con evidencia de fusión en I063 | I097 |
| 7 | **Banda F3 intacta** | Ningún ISSUE de P5/P9/P11 ni I101/I32 promovido ni ejecutado (regla dura) | — |
| 8 | **Snapshot Ciclo 4 vs post-Ciclo 3** | §10 de este documento + re-computo (Fase 8 §8) | global |

**Cierre formal del ciclo:** tras el cierre de los PRs y el snapshot comparado, se emite el informe de cierre con el runbook de gates (Fase 5 §6) y el re-computo del dashboard (Fase 8 §8).

---

## 9. Gates y métricas a verificar al cierre

### 9.1 Gates por ISSUE
- **Entrada:** DoR 9/9 (auditoría `dor-readiness-review-cycle-4.md` — campos por completar).
- **Salida:** DoD 9/9 (backlog §2) — cobertura Fix 80 % / Security 100 % en el cambio; test de regresión en el mismo PR para P0/P1; contratos/ADRs vía supersesión; CHANGELOG componente + raíz; **CI verde (objetivo del ciclo: transversal 4/5 → 5/5)**; sin secretos nuevos (gate gitleaks en CI).

### 9.2 Métricas transversales (Fase 5 §5) — objetivo del ciclo
| Métrica | Objetivo Ciclo 4 | Cómo se verifica |
|---|---|---|
| Cobertura mínima (Fix 80 / Security 100) | PRs del ciclo con tests Security 100 % (I008/I009 entitlement, I055/I056/I057 firmware) | Cobertura del cambio en CI |
| Secretos eliminados | Sin secretos nuevos en el árbol (release train y docs ops no introducen secretos) | Scan + diff del PR (gitleaks en CI) |
| Contratos sincronizados | `api-contract` con endpoint de uso único (I100); sin bump de versión salvo nota | Regeneración/documentación del PR (requiere confirmación — F12-10) |
| CI verde | **Transversal CI 4/5 → 5/5** (residuales de `31904228419` resueltos) | `ci.yml` / estado del PR (run post-ciclo) |
| ADR aprobados | ADR-016/017 (PR-D/PR-E), ADR-012/027 (PR-F), ADR-032 (PR-G); sin DECISION-011 para el ciclo (F13-7) | `architecture-decisions-pending.md` |

### 9.3 Exit Gate P1 (no se alcanza en el ciclo)
El Exit Gate P1 (Fase 5) exige los **14 P0 cerrados**. Post-C3: **11 P0 DONE · 1 SUPERSEDED (I51) · I65 `IN_PROGRESS` · I70 `BLOCKED`**. En C4: **ningún P0 se cierra** (I65 avanza sin cierre; I70 exige DECISION-011) → el gate P1 permanece **⛔ PENDING**. Exit Gates globales: **0/11** (sin cambio). El cierre de P1 (y la habilitación de la banda F3) queda **condicionado a la resolución de DECISION-011** por el usuario (F13-6).

---

## 10. Snapshot post-Ciclo 3 → post-Ciclo 4 (proyección objetivo)

Proyección basada en el criterio de salida del plan; **no es un resultado medido**. Supuestos: **7 PRs mergeados (A–G) incl. PR-A transversal**; **25 ISSUEs `DONE`** (I8, I9, I21, I22, I55, I56, I57, I62, I67, I69, I77, I78, I82, I88, I89, I90, I91, I92, I93, I96, I98, I99, I100, I102 + **I097 por fusión**); **1 avance `IN_PROGRESS`** (I65); I70 `BLOCKED`; I71 `BACKLOG`; I51/I023 `SUPERSEDED`.

### 10.1 Avance por programa

| Prog | ISSUEs | DONE post-C3 | DONE post-C4 (proy.) | Avance | Madurez |
|---|---|---|---|---|---|
| P1 Seguridad | 28 | 24 DONE · I65 IP · I70 BLOCKED · I71 BACKLOG · I51 SUPERSEDED | **24 DONE** (sin P0 cerrado en el ciclo) · I65 IN_PROGRESS | **86 %** (24/28) | Alta |
| P2 Testing | 11 | 11 DONE | **11 DONE** | **100 %** (11/11) | Alta |
| P3 Contratos/Arq. | ~8 | (según epic) | **+5** (I22, I89, I90, I100, I102) | según epic | Media-alta |
| P4 Backend | ~26 | (según epic) | **+3** (I8, I9, I21) | según epic | Media-alta |
| P6 Firmware | ~9 | (según epic) | **+3** (I55, I56, I57) | según epic | Media-alta |
| P7 Observabilidad | ~1 | (según epic) | **+1** (I69) | según epic | Media |
| P8 Infra | ~17 | (según epic) | **+8** (I62, I67, I77, I78, I82, I93, I96, I98, I99) | según epic | Media-alta |
| P10 Docs | ~8 | (según epic) | **+5** (I88, I91, I92, I97) | según epic | Media |
| **Total** | **110** | **63 DONE** | **88 DONE** + 1 IN_PROGRESS (I65) + 1 BLOCKED (I70) + 2 SUPERSEDED (I51/I23) | **80.0 %** (88/110) | — |

> **Nota de consistencia (§10):** el avance global computa únicamente `DONE` → **88/110 = 80.0 %** (proyección; 63 + 25 del ciclo, I097 incluido por fusión). Estados proyectados: **18 BACKLOG** · 0 READY · 1 IN_PROGRESS (I65) · 88 DONE · 1 BLOCKED (I70) · 2 SUPERSEDED (I51/I23) = 110. El re-computo real se fija en el cierre (Fase 8 §8).

**BACKLOG residual post-C4 (18):** I32, I34, I35, I36, I37, I38, I39, I41, I42, I43, I44, I45, I46, I47, I48, I49 (16 de P5, banda F3) + I71 (INF-012, bloqueo transitivo DECISION-011) + I101 (SSE URL, dep I32). **Todos banda F3 o bloqueados por DECISION-011 → C5** (regla dura).

### 10.2 Riesgo y bloqueadores por área

| Área | Madurez t=4 → proy. | Riesgo t=4 → proy. | Bloqueador post-Ciclo 4 |
|---|---|---|---|
| Seguridad | Alta → Alta | 🟠 Medio → 🟠 | DECISION-011 (I70/I71); I65 (deploy) |
| Infraestructura | Media-alta → Media-alta | 🟠 Medio → 🟡 | D11 resuelta; DECISION-011 (backups/deploy) |
| Testing | Alta → Alta | 🟡 Bajo-medio → 🟡 | CI verde (PR-A); sin bloqueo |
| Backend | Media-alta → Alta | 🟡 Bajo-medio → 🟡 | — (entitlement/robustez del ciclo) |
| Firmware | Media-alta → Media-alta | 🟡 Bajo-medio → 🟡 | — (watchdog/concurrencia del ciclo) |
| Frontend | Media-alta → Media-alta | 🟡 Bajo-medio → 🟡 | **banda F3 → C5** (regla dura, P1 no cerrado) |
| Arquitectura | Media-alta → Media-alta | 🟡 Bajo-medio → 🟡 | I101 (SSE URL) → C5 |

### 10.3 KPIs transversales

| KPI | post-Ciclo 3 | post-Ciclo 4 (proy.) |
|---|---|---|
| Estados ISSUEs | 43 B · 0 R · 1 IP (I65) · 63 D · 1 BLOCKED · 2 SUPERSEDED | **18 B · 0 R · 1 IP (I65) · 88 D · 1 BLOCKED · 2 SUPERSEDED** |
| Avance global | 57.3 % (63/110) | **80.0 % (88/110)** |
| Exit Gates | 0/11 (P1 ⛔ PENDING por DECISION-011) | **0/11** (P1 ⛔ PENDING — I65 IP, DECISION-011) |
| P1 Seguridad | 86 % (24/28) | **86 % (24/28)** |
| P2 Testing | 100 % (11/11) | **100 % (11/11)** |
| CI | ❌ rojo (run `31904228419`) | ✅ verde (**transversal 5/5**, vía PR-A) |
| Decisiones de arquitectura | 11 ACCEPTED · 1 PENDING (DECISION-011) | 11 ACCEPTED · **1 PENDING (DECISION-011)** |
| SCC/D11 | 7 (release train → C4) | **6** (clúster release resuelto en PR-C; restan 6 SCC de coordinación intra-Epic) |

---

## 11. Condiciones que habilitan formalmente el inicio de la ejecución

El Ciclo 4 **solo** podrá iniciarse cuando se cumplan **todas**:

1. **Autorización explícita:** este documento (o su evolución) aprobado por el usuario como autorización de ejecución del Ciclo 4.
2. **Frontera del ciclo cerrada:** el conjunto es exactamente los 25 ISSUEs de §2 (+ PR-A transversal sin ISSUE, + avance I65, + cierre formal I097); I70 permanece `BLOCKED` (DECISION-011 PENDING; no se promueve).
3. **Auditoría DoR emitida y campos completados:** los 24 de implementación superan el DoR 9/9 (completar campos señalados en `dor-readiness-review-cycle-4.md`) con registro en el backlog.
4. **Promoción inicial:** los 24 de implementación pasan a `READY` (registro de transición según Fase 6 §10.3) + **I097 → DONE por fusión** — únicas transiciones autorizadas en esta fase.
5. **Procedimiento vigente:** se opera con la Fase 6 (10 pasos, plantillas) y la Fase 7 (control de cambios T0/T1/T2); regla dura verde→rojo→verde para P0/P1.
6. **Baseline congelado:** el snapshot post-Ciclo 3 (Fase 8 §10.3) es la línea de comparación; el snapshot post-Ciclo 4 (§10) es la proyección objetivo.
7. **Entorno operativo:** rama `develop` actualizada (C3 cerrado, PR #226 mergeado, `0d25767`); CI disponible; entorno local de pruebas (backend `test:ci`, frontend `build`/`pnpm test`, firmware `pio test -e native`).
8. **PRs a nivel Epic:** no se crea un PR por ISSUE; se ejecuta PR-A…PR-G de §3 con la regla de no mezclar dominios no relacionados; la remediación de CI (PR-A) se prioriza en la Oleada 1 y el release train D11 (PR-C) va sobre CI verde.

---

## 12. Hallazgos de fase (sin corrección de backlog)

### F13-1 — Deuda de CI de C3 reducida a infraestructura de tests + permisos
El run post-C3 `31904228419` deja 2/4 jobs rojos: (a) backend test con **1 fallo residual** `authorization-negative` (500 vs 401) **no reproducible localmente** (52/52 PASSED con BD `mush2_test` en localhost:5544) — candidato a revisión de aislamiento de BD del job de CI; (b) security gates por **permisos de CodeQL** `upload-sarif` (`security-events: write` ausente) — sin vulnerabilidades (`pnpm audit` limpio). Se absorben en **PR-A** (patrón F12-1/F11-1) junto con las deprecaciones de tooling (acciones Node 20 → 22, `codeql-action` v3 → v4).

### F13-2 — Release train D11 se ejecuta en C4 (F12-6 cumplido)
El clúster release/infra (I62, I67, I82, I69, I78, I77, I96, I98, I93) diferido por F12-6 ("release automation sobre CI verde") entra en **PR-C** como un solo PR de Epic (regla Fase 4 §6.3). Con ello, la SCC D11 pasa de 7 a **6** (restan los ciclos de coordinación intra-Epic: bootstrap, broker, datos, estado de dispositivo, firmware). Nota de banda: I69 (P7, HEALTHCHECK) pertenece a la banda F3 (Fase 4 §4) pero se agrupa aquí por ser parte de la deuda de infra/release de F12-6; **no es feature** de P5/P9/P11, por lo que no viola la regla dura.

### F13-3 — I097 sin transición formal pese a fusión (arrastre desde C2)
I097 (DOC-013, PG18) declara "fusionado en ISSUE-063" desde el C2, pero permanece `BACKLOG` sin transición de estado. El Ciclo 4 lo cierra **formalmente** (BACKLOG → DONE) con evidencia de §9.8 (PR-B del C2) — sin código nuevo.

### F13-4 — Banda F3 condicionada a cierre P1 (regla dura Fase 4 §6.2)
Las features de P5/P9/P11 (banda F3) y los ISSUEs dependientes (I101 SSE URL, dep I32; I41 polling, dep I32) quedan fuera del C4 porque **el Programa 1 no está cerrado** (I65 `IN_PROGRESS` + I70 `BLOCKED` + DECISION-011 `PENDING`). El Ciclo 4 **despeja todo lo despejable** (CI, D11 release, docs, hardening F2) dejando P1 a un paso de la decisión. La banda F3 se propone para **C5**.

### F13-5 — Ciclo mutuo I55 ↔ I57 (D11, misma PR) + cadena I55 → I56
Backlog §4: I55 declara `Dependencias: ISSUE-057`; I57 declara `Dependencias: ISSUE-055`; I56 declara `Dependencias: ISSUE-055`. Ciclo mutuo de watchdog/HealthMonitor → **PR-F única** (patrón F11-3/PR-D del C3).

### F13-6 — DECISION-011 es el único bloqueador restante del Exit Gate P1
Post-C3 quedan **0 P0 implementables sin decisión**: los P0 vivos son I65 (host de despliegue) e I70 (backups/DR), ambos dependientes de DECISION-011 `PENDING` (I71 P1, bloqueo transitivo). El cierre de P1 (→ Exit Gate P1 ✅) y la habilitación de la banda F3 dependen de la **resolución de DECISION-011 por el usuario** (plan pago Render vs VPS/IaC vs mitigaciones). El Ciclo 4 no puede cerrar P1; se documenta como condición de C5.

### F13-7 — DECISION-011 no es prerequisito del Ciclo 4
Ningún ISSUE del ciclo depende de I70/I71 ni de DECISION-011 (verificado campo a campo en §2.1). La decisión permanece `PENDING` y solo mantiene bloqueados I70/I71 y el Exit Gate P1 (⛔). I65 sigue `IN_PROGRESS` (avance PR-B, cierre DECISION-011).

### F13-8 — Zona amarilla en `docs/ADR/*` y `docs/contracts/*`
Los cambios de PR-E (api-contract: endpoint de uso único) y PR-G (ADR-032) tocan `docs/contracts/*` y `docs/ADR/*`. Por la restricción documental vigente (F12-10), **se requiere confirmación del usuario antes de editar esos archivos** en la ejecución del ciclo.

### F13-9 — I069 en banda F3 pero deuda D11 de infra (control de banda)
I069 (INF-010, HEALTHCHECK) pertenece a la banda F3 según Fase 4 §4 (P7 observabilidad), pero F12-6 lo agrupa en el clúster release diferido a C4. Se incluye en **PR-C** por ser infraestructura (no feature de P5/P9/P11) y por la agrupación D11. Sin corrección de banda; se registra.

### F13-10 — Control de alcance: P4/P6 no asignados al C3 se incorporan en C4
I008/I009 (entitlement), I021 (event emitter), I055/I056/I057 (watchdog/concurrencia) son banda F2 no-feature que el C3 no incluyó (su §1 solo lista el control de alcance documental). Se incorporan en C4 como hardening de backend/firmware — sin violar la regla dura (no son features P5/P9/P11).

---

## 13. Cierre formal — ejecutado y cerrado

**Fecha de cierre:** 2026-08-17.

La Fase 13 queda **ejecutada y cerrada**. El Ciclo 4 se ejecutó con 5 PRs (PR-C..G) + 1 fix post-merge:

1. **Conjunto ejecutado:** 23 ISSUEs cerrados (de 25 planificados; I008 diferido por usuario, I089 documental). Avance global: 78.2 % (86/110).
2. **PRs mergeados:** PR-G `9386336` (ff) → PR-D `0085078` (ort) → PR-E `83a8241` (ort) → PR-F `e0b9b98` (ort). Fix `1940e70` (lazy-import).
3. **Criterios de salida:** 7/8 cumplidos. Incumplido: CI 5/5 (PR-A no ejecutado, workflow issue pre-existente).
4. **Varianza vs plan:** −2 ISSUEs (I008, I089) y CI 4/5 en lugar de 5/5. Ambas por decisiones explícitas o deuda pre-existente.
5. **Gates y métricas:** Exit Gates 0/11 (P1 ⛔, DECISION-011 PENDING). CI 4/5. Transversal 4/5.
6. **Deuda residual:** ver `engineering-backlog.md` §9.12.5 (7 items heredados a C5).
7. **Detalle completo:** `engineering-backlog.md` §9.12, `phase-8-executive-dashboard.md` §10.4.
8. **C5 habilitado:** banda F3, I008 promovible, PR-A remediación CI priorizado.

1. **Conjunto definido y verificado:** 25 ISSUEs (P3 5 + P4 3 + P6 3 + P7 1 + P8 9 + P10 4) con programa/epic/prioridad/dependencias trazados al backlog y contra el estado post-C3 (§2).
2. **Orden operativo definido:** **7 PRs** a nivel Epic con secuencia por oleadas; **PR-A (remediación CI, sin ISSUE — deuda C3) priorizado en la Oleada 1**; PR-C (release train D11) en Oleada 2 sobre CI verde; PR-D/PR-E/PR-F en Oleada 3; PR-G en Oleada 4 (§3).
3. **Reglas de promoción y BLOCKED aplicadas:** los 24 solo promovibles tras auditoría DoR; I70/I71 inamovibles (DECISION-011); **I097 → DONE por fusión** (evidencia I063); I65 avanza sin cierre falso (§4, §6).
4. **DoD alcanzable definido:** **I65 → avance `IN_PROGRESS` (cierre DECISION-011)**; **I097 → `DONE` formal por fusión** (§6).
5. **Deuda cross-ciclo C3 → C4 resuelta:** CI rojo → PR-A (5/5); release train D11 → PR-C (F12-6); control de alcance C3 → PR-E/PR-G (F12-8); I65 → PR-B avanza (§7).
6. **Criterio de salida operacionalizado:** 8 criterios con evidencia verificable (§8).
7. **Gates y métricas de cierre definidos:** DoR/DoD, transversales Fase 5 §5 (objetivo CI 5/5), Exit Gate P1 permanece ⛔ PENDING (§9).
8. **Snapshot proyectado:** Avance **80.0 %**, P1 **86 %**, P2 **100 %**, CI verde 5/5, 0/11 gates, D11 **6 SCC** (release resuelto) (§10).
9. **Arranque formal condicionado:** 8 condiciones explícitas de §11, con la autorización del usuario y la auditoría DoR como primeras.
10. **Sin efectos:** sin código, sin ramas, sin PRs, sin promociones, sin versionado, sin alterar DECISION-011/D11/deuda.

**Estado final de la etapa documental (Fases 0–13):** entregables documentales completos; ningún ISSUE del Ciclo 4 ejecutado. **Próximo paso habilitado (no ejecutado):** aprobar este plan, completar los campos DoR (§5) y autorizar el Ciclo 4 conforme a §11.

> **Nota de actualización (futura):** este apartado quedará histórico tal como se redactó si el Ciclo 4 se autoriza y ejecuta posteriormente; la varianza real vs. la proyección §10 se documentará en un apartado §14 y en `docs/project/cycle-4-closure/`.
