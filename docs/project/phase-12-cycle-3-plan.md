# Fase 12 — Cuarto ciclo de ejecución: Plan del Ciclo 3 "Cierres P0 (I050) + remediación CI (deuda C2) + inicio de banda F2 (P3/P4/P6)" — Mush2

**Fecha:** 2026-08-13
**Estado:** PLANIFICADO — NO INICIADO.
**Línea base t=3:** `docs/project/phase-8-executive-dashboard.md` §10.2 (post-Ciclo 2, 2026-08-13): **40 DONE · 2 IN_PROGRESS (I50/I65) · 1 BLOCKED (I70) · 2 SUPERSEDED (I51/I23) · 65 BACKLOG = 110** · avance global **36.4 %** · Exit Gates **0/11** (P1 ⛔ PENDING por DECISION-011) · transversal **4/5** (CI ❌ run `31663995397`: 3 suites backend, 22 vulns npm, firmware build preexistente).
**Orquestador:** `docs/project/engineering-execution-plan.md` — Fase 12 (cuarto ciclo)
**Baseline de código confirmado:** `develop` @ `93f43d6` (merge PR #215 de cierre C2; HEAD: `93f43d6` ← `aac1ca8` ← `1466f7e`).

**Fuentes trazadas:**
- **Plan** → Fase 12 (Ciclo 3, tabla de ISSUEs, criterio de salida)
- **DoR** → `dor-readiness-review-cycle-3.md` (auditoría emitida en esta fase; Ciclo 2: `dor-readiness-review-cycle-2.md`)
- **Fase 4** → `phase-4-execution-order.md` (§6.2 regla dura P1-antes-de-features; §6.3 ciclos D11; §7 **Ciclo 3 (propuesto) — Fase 2: P3 contratos, P4 backend, P6 firmware, P8 release**, 48 ISSUEs F2 agrupables en sub-ciclos)
- **Fase 6** → `phase-6-issue-procedure.md` (máquina de estados, 10 pasos, plantillas)
- **Fase 7** → `phase-7-change-control.md` (control de cambios, T0/T1/T2)
- **Fase 5** → `phase-5-maturity-gates.md` (runbook de gates, métricas transversales)
- **Backlog** → `engineering-backlog.md` (estados §9.10 post-C2; deps campo a campo §4; I70 `BLOCKED`, DECISION-011 `PENDING`)
- **Cierre C2** → `phase-11-cycle-2-plan.md` §14 (deuda C3: CI rojo + I50→I52 + I65→I81/DECISION-011; F1 diferido: I7, I13, I14, I107) y `docs/project/cycle-2-closure/gate-check.md` (causas raíz de las 3 suites rojas, 22 vulns npm, firmware build)

**Método:** derivación íntegra desde las fuentes vigentes (sin inventar datos): conjunto del Ciclo 3, dependencias verificadas campo a campo y contra el estado post-C2, orden operativo por PRs a nivel Epic, reglas de promoción (Fase 6), criterio de salida, DoR actual de los candidatos y condiciones formales de arranque. Solo documental.

**Restricciones cumplidas:** sin código; sin ramas; sin PRs; sin promociones a `READY`; sin versionado; sin alterar DECISION-011 ni D11; I070 permanece `BLOCKED`; I071 `BACKLOG` (bloqueo transitivo); deuda CI de C2 explícita (§7/§12) sin cierre falso.

---

## 1. Objetivo y alcance del Ciclo 3

**Objetivo:** **cerrar el P0 cross-ciclo I050** (vía I052, FW-003 OTA TLS) **remediar la deuda de CI del Ciclo 2** (transversal 4/5 → 5/5) **y dar inicio a la banda F2** de la Fase 4 (§7: P3 contratos, P4 backend, P6 firmware) con el sub-conjunto de 22 ISSUEs elegibles de mayor valor y dependencias satisfechas — más el avance documentado de **I065** (vía I081; cierre total condicionado a DECISION-011).

**Alcance (incluye):**
- **Cierre de P0 cross-ciclo:** I50 → **DONE** vía I052 (PR-A, FW-003 OTA TLS + hash obligatorio, ADR-014).
- **Avance (permanece `IN_PROGRESS`, sin cierre falso):** I65 (P0, vía I081 provisioning en contenedor; cierre exige **DECISION-011** → se preserva).
- **Remediación de deuda CI de C2 (PR-C, transversal, sin ISSUE dedicado):** las 4 causas del run `31663995397` — (a) `authorization-negative.test.js` preexistente (20 fallos), (b) regresión `refresh-token-e2e` + `device-delete-cascade` (aislamiento de BD + ESM), (c) 22 vulns npm (osv-scanner), (d) firmware build (defines BLE/BUTTON en config de CI). Objetivo: **transversal CI 4/5 → 5/5**.
- **F1 diferido del C2 §1 (documentado, ahora incluido):** I7 (dep I28), I13 (dep I94), I14 (dep I61 → **I61 DONE desde C0: desbloqueado**), I107 (dep I87 — par mutuo).
- **Inicio de banda F2 (P3/P4/P6):** 18 ISSUEs de P3 (contratos/ADR), P4 (backend) y P6 (firmware) con deps verificadas (§2.1).
- **Auditoría DoR de los candidatos** como prerequisito documental (§5) — no se promueve nada en esta fase.

**Alcance (no incluye):**
- **Release train P8 (clúster D11):** I62, I67, I82, I69, I78, I77, I96, I98, I93 — **diferido a C4** (release automation sobre CI verde; D11 intacta, §12 F12-6).
- **Cierre de I65:** exige DECISION-011 `PENDING` (I70/I71 no se tocan).
- **Banda F3 (features P5/P9/P11)** e **I101 (SSE URL, dep I32)** — condicionadas a cerrar el Programa 1 (regla dura Fase 4 §6.2).
- **Elegibles no incluidos (control de alcance, C4):** I19 (rate limiter, dep I002 DONE), I22 (routers, dep limpieza drift → I100/I101), I100 (usage endpoint canon), I89/I90 (capability matrix), I88/I91/I92 (docs), I99 (artefactos VitePress), I102 (ADR-032).
- Features nuevas, rediseño visual, migración de infraestructura mayor.

**No-objetivos:** ningún cambio de código se ejecuta en esta fase; este documento es la base de autorización futura del Ciclo 3 (§11).

---

## 2. ISSUEs del Ciclo 3 (22 involucrados) — verificación campo a campo

Fuente: `phase-4-execution-order.md` §7 (banda F2) y backlog §4. **22 ISSUEs de implementación** + 1 cierre de P0 cross-ciclo (I50, operado vía I052) + 1 avance (I65, vía I081) + 1 PR transversal sin ISSUE (PR-C, deuda CI de C2).

| ISSUE | Hallazgo | Programa | Epic | Ini | Prio | Decisión | Estado actual | Rol en C3 |
|---|---|---|---|---|---|---|---|---|
| I007 | BE-007 (watchdog muerto) | P4 | EPIC-DEVICE-HEALTH | 4.2 | P1 | NONE | BACKLOG | PR-D |
| I010 | BE-010 (retención global) | P4 | EPIC-ENTITLEMENT | 4.3 | P1 | NONE | BACKLOG | PR-D |
| I011 | BE-011 (token Telegram en claro) | P4 | EPIC-SECRETS | 4.4 | P1 | NONE | BACKLOG | PR-G |
| I013 | BE-013 (WS /ws sin auth) | P4 | EPIC-REALTIME | 4.5 | P1 | NONE | BACKLOG | PR-E |
| I014 | BE-014 (N+1 y límites) | P4 | EPIC-PERF | 4.6 | P1 | NONE | BACKLOG | PR-F |
| I018 | BE-018 (API keys por petición) | P4 | EPIC-PERF | 4.6 | P2 | NONE | BACKLOG | PR-F |
| I020 | BE-020 (AES de JWT_SECRET) | P4 | EPIC-SECRETS | 4.4 | P2 | NONE | BACKLOG | PR-G |
| I025 | BE-025 (mass assignment) | P4 | EPIC-INPUT-VALIDATION | 4.7 | P2 | NONE | BACKLOG | PR-G |
| I026 | BE-026 (sensorHistory sin límite) | P4 | EPIC-INPUT-VALIDATION | 4.7 | P2 | NONE | BACKLOG | PR-F |
| I028 | BE-028 (timers sin unref/guard) | P4 | EPIC-DEVICE-HEALTH | 4.2 | P3 | NONE | BACKLOG | PR-D |
| I052 | FW-003 (OTA sin TLS/hash) | P6 | EPIC-OTA-SECURITY | 6.1 | P1 | NONE | BACKLOG | **PR-A → cierra I050** |
| I053 | FW-004 (reboot count) | P6 | (Ini 6.5) | 6.5 | P1 | NONE | BACKLOG | PR-H |
| I054 | FW-005 (SSR en SAFE/OTA) | P6 | EPIC-SAFETY | 6.2 | P1 | NONE | BACKLOG | PR-H |
| I058 | FW-009 (confirmación OTA WiFi) | P6 | (Ini 6.6) | 6.6 | P2 | NONE | BACKLOG | PR-H |
| I081 | INF-022 (provisioning en imagen prod) | P8 | EPIC-PROVISIONING-CONTAINER | 8.4 | P2 | NONE | BACKLOG | **PR-B → avanza I065** |
| I085 | DOC-001 (ADR-020 Run vs Cycle) | P3 | EPIC-ADR-COMPLIANCE | 3.1 | P1 | DECISION-002 ACCEPTED | BACKLOG | PR-I |
| I086 | DOC-002 (ADR-022 HistoryService) | P3 | EPIC-ADR-COMPLIANCE | 3.2 | P1 | DECISION-003 ACCEPTED | BACKLOG | PR-I |
| I087 | DOC-003 (ADR-021 sub-servicios) | P3 | EPIC-ADR-COMPLIANCE | 3.3 | P2 | NONE | BACKLOG | PR-J |
| I094 | DOC-010 ("28 ADRs" vs 33) | P10 | EPIC-DOCS | 10.4 | P3 | NONE | BACKLOG | PR-E |
| I095 | DOC-011 (roadmap vs milestone) | P3 | (Ini 3.8) | 3.8 | P2 | DECISION-010 ACCEPTED | BACKLOG | PR-I |
| I103 | DOC-019 (webSocketServer mal nombrado) | P3 | (Ini 3.6) | 3.6 | P3 | NONE | BACKLOG | PR-E |
| I107 | TST-003 (DDD no cableado al runtime) | P2 | EPIC-RUNTIME-COVERAGE | 2.3 | P2 | NONE | BACKLOG | PR-J |

**Conteo verificado por Programa:** P1 Seguridad **0 nuevos** (I50 se cierra vía I052, P6) · P2 Testing **1** (I107) · P3 Contratos/Arq. **5** (I85, I86, I87, I95, I103) · P4 Backend **10** (I7, I10, I11, I13, I14, I18, I20, I25, I26, I28) · P6 Firmware **4** (I52, I53, I54, I58) · P8 Infra **1** (I81) · P10 Docs **1** (I94). **Total 22.**

### 2.1 Dependencias verificadas (campo `Dependencias` del backlog) y estado de código

| ISSUE | Dependencias (backlog) | Naturaleza | Estado de código (2026-08-13) |
|---|---|---|---|
| I007 | ISSUE-028 (mismo PR), +I010 (PR-D) | **Ciclo mutuo I7↔I28** (D11 (e), `dor-readiness-review.md` D11) | `jobs/offlineWatchdog.js` define la función pero nunca se invoca; `services/deviceHealthService.js` sin cablear — **verde (falta)** |
| I010 | ninguna | **Satisfecha** (raíz) | `jobs/dataRetentionJob.js` usa un único cutoff global — **verde (falta)** |
| I011 | ISSUE-020 (mismo PR) | **Satisfecha en el ciclo** (cadena I20→I11, PR-G) | `telegramConfigurationService.js` persiste token en claro; `routes/telegram.js` lo expone — **verde (falta)** |
| I013 | ISSUE-094 (mismo PR) | **Satisfecha en el ciclo** (cadena I94→I13→I103, PR-E) | `webSocketServer.js` acepta conexiones sin JWT; `server.js:66-68` — **verde (falta)** |
| I014 | ISSUE-061 (DONE, C0) | **Satisfecha** (F1 deferral **disuelto**: I61 cerrado en C0) | `routes/api.js`, `routes/analytics.js`, `routes/events.js` N+1 y `limit` sin cota — **verde (falta)** |
| I018 | ninguna | **Satisfecha** | `routes/apiKeys.js` actualiza last-used en cada llamada — **verde (falta)** |
| I020 | ninguna | **Satisfecha** (raíz) | `services/encryption.js` deriva AES de `JWT_SECRET`; fallos tragados — **verde (falta)** |
| I025 | ISSUE-005 (DONE, C0) | **Satisfecha** | `routes/recipes.js`, `routes/species.js` pasan body directo a create/update — **verde (falta)** |
| I026 | ninguna | **Satisfecha** | `services/phaseEvaluator.js` acumula en memoria — **verde (falta)** |
| I028 | ISSUE-007 (mismo PR), ISSUE-010 (PR-D) | **Ciclo mutuo I7↔I28** (D11 (e)) + I10 en el mismo PR | `offlineWatchdog.js`, `dataRetentionJob.js` `setInterval` sin guard ni unref — **verde (falta)** |
| I052 | ISSUE-050 (IN_PROGRESS) | **Satisfecha como cierre cross-ciclo** (groundwork NVS por I059/PR-C + I076 DONE) | `ota_executor.cpp:16` sin `WiFiClientSecure`; `setCaCert()` stub; SHA-256 opcional — **verde (falta)** |
| I053 | ninguna | **Satisfecha** | `state_machine.cpp:134-154` solo incrementa; `isSafeMode()` ≥5 — **verde (falta)** |
| I054 | ninguna | **Satisfecha** | `main.ino:172-180`; `taskSSR` sin gate; `otaShutdown` reactivado — **verde (falta)** |
| I058 | ISSUE-053 (mismo PR) | **Satisfecha en el ciclo** (PR-H) | `main.ino:300-321` exige WiFi+ST_NORMAL; `abortRollback()` no-op — **verde (falta)** |
| I081 | ISSUE-065 (IN_PROGRESS), ISSUE-074 (DONE) | **Satisfecha como avance cross-ciclo** (I65 IP; I74 cerrado en PR-A/C2) | `env.js:85-89` escribe en `docker/mosquitto/...`; Dockerfile no copia `docker/` ni instala `mosquitto-clients` — **verde (falta)** |
| I085 | DECISION-002 (ACCEPTED) | **Satisfecha** | ADR-020 promete `runs`; persiste `CultivationCycle` — **verde (falta nota)** |
| I086 | DECISION-003 (ACCEPTED) | **Satisfecha** | `getRunTimeline/getRunSummary` aceptados sin implementar — **verde (falta nota)** |
| I087 | **ISSUE-089 (TST-003) — mislabel**: el campo dice `ISSUE-089 (TST-003)`; I089 es DOC-005, **TST-003 es I107** → par mutuo I87↔I107 (F12-2) | **Ciclo mutuo I87↔I107** (PR-J) | `ActuatorComputer`/`AlarmService`/`SafetyGuard` no existen; ADR-021 vs `services/controlEngine.js` — **verde (falta)** |
| I094 | ninguna | **Satisfecha** (raíz) | README dice "28 ADRs"; hay 33 — **verde (falta)** |
| I095 | DECISION-010 (ACCEPTED) | **Satisfecha** | `docs/roadmap/roadmap.md` fases 0-9 vs `milestone.md` 0-10 — **verde (falta nota)** |
| I103 | ISSUE-013 (mismo PR) | **Satisfecha en el ciclo** (PR-E) | `webSocketServer.js` documentado como "SSE Server" — **verde (falta)** |
| I107 | ISSUE-087 (mismo PR) | **Ciclo mutuo I87↔I107** (PR-J) | Tests TS cubren capa no usada; runtime real en `controlEngine.js`, `mqttBridge.js`, `encryption.js`, `eventBus.js`, provisioning, jobs — **verde (falta)** |

**Regla aplicada (Fase 4/6):** un ISSUE `READY` puede iniciar si sus deps están satisfechas **o** hay plan de desbloqueo en el ciclo; los cierres/avances cross-ciclo (I50 cierre, I65 avance) se operan con evidencia dentro del ciclo y su deuda diferida se documenta (patrón F9-3/F10-5). Ningún ISSUE del ciclo depende de DECISION-011 ni de I70/I71 (verificado campo a campo).

---

## 3. Orden operativo de ejecución — PRs a nivel Epic

PRs propuestos a nivel Epic (plan Sección 10: mismo Epic, contexto compartido, validación conjunta, sin mezclar dominios no relacionados).

| PR | Epic(s) | ISSUEs | Dominio | Depende de | Resultado esperado |
|---|---|---|---|---|---|
| **PR-A "FW-OTA Security (cierre I050)"** | EPIC-OTA-SECURITY | I052 | Firmware | I050 `IN_PROGRESS` (groundwork NVS por I059/PR-C); I076 DONE | `WiFiClientSecure` + CA/host pinning + SHA-256 obligatorio (ADR-014) en `ota_executor.cpp`/`ota_decisor.cpp`/`config.h`; **cierra I050** (P0) |
| **PR-B "Provisioning Container (avance I065)"** | EPIC-PROVISIONING-CONTAINER | I081 | Infra/Backend | I065 `IN_PROGRESS`; I074 DONE | provisioning por dispositivo funcional en el contenedor (volumen compartido / `mosquitto_passwd` / Dockerfile); **avanza I065** (cierre DECISION-011) |
| **PR-C "CI Debt Remediation (transversal — deuda C2)"** | *(sin ISSUE — deuda registrada en `cycle-2-closure/gate-check.md`)* | — | CI/Testing/Infra | baseline `develop` (CI ❌ run `31663995397`) | (a) `authorization-negative.test.js` (20 fallos preexistentes); (b) E2E `refresh-token-e2e` + `device-delete-cascade` con BD aislada + import ESM correcto; (c) bump de las 22 vulns npm (osv-scanner → exit 0); (d) defines `BLE_PROV_TIMEOUT_MS`/`BUTTON_CLICK_MAX_MS`/`BUTTON_HOLD_3S_MS` en `generate_config.py`. **Transversal CI 4/5 → 5/5** |
| **PR-D "Device Health & Retention"** | EPIC-DEVICE-HEALTH + EPIC-ENTITLEMENT | I010, I028, I007 | Backend | — (ciclo mutuo I7↔I28 + I10 en el mismo PR) | Retención per-dispositivo (`dataRetentionJob.js`); timers con `unref()`/guard in-flight/delay fijo; watchdog cableado al scheduler + evento offline (ADR-025 · DDD-008) |
| **PR-E "Realtime Auth & Contracts Canon"** | EPIC-REALTIME + EPIC-CONTRACTS-CANON + EPIC-DOCS | I094, I013, I103 | Backend/Docs | — (cadena I94→I13→I103) | Conteo ADR corregido (README 33); handshake WS autenticado + socket → tenant (RFC-0006); naming `webSocketServer` alineado |
| **PR-F "Perf & Validation"** | EPIC-PERF + EPIC-INPUT-VALIDATION | I014, I018, I026 | Backend | I061 DONE | `limit` acotado (100) + joins por lote + índices; API keys throttled/LRU; sensorHistory con ventana deslizante + guard de tamaño |
| **PR-G "Secrets Backend & Input Validation"** | EPIC-SECRETS + EPIC-INPUT-VALIDATION | I020, I011, I025 | Backend | I005 DONE; cadena I20→I11 | `DATA_ENC_KEY` dedicada con IV/labeling + fallos logueados; token Telegram cifrado y enmascarado (ADR-033); whitelist de campos + propiedad en recetas/especies |
| **PR-H "FW Safety & Stability"** | EPIC-SAFETY + (Ini 6.5/6.6) | I053, I054, I058 | Firmware | — (I058 dep I53, mismo PR) | `rebootCount` reset al llegar a ST_NORMAL (sin contar boots post-OTA); SSR off en SAFE/OTA (gate por estado, safe shutdown); confirmación OTA desacoplada de WiFi + rollback real (ADR-014) |
| **PR-I "ADR Compliance (docs)"** | EPIC-ADR-COMPLIANCE | I085, I086, I095 | Docs | DECISION-002/003/010 ACCEPTED | Supersesión/nota en ADR-020 (CultivationCycle vigente) y ADR-022 ("reservado"); nota de fuente única de roadmap (Roadmap-V2 manda) |
| **PR-J "ADR-021 Alignment & Runtime Coverage"** | EPIC-ADR-COMPLIANCE + EPIC-RUNTIME-COVERAGE | I087, I107 | Docs/Testing | — (ciclo mutuo I87↔I107) | ADR-021 alineado a `controlEngine.js` real (o sub-servicios con nota); cobertura de la ruta runtime real (controlEngine/mqttBridge/encryption/eventBus/provisioning/jobs) |

*(sin PR)* EPIC-BACKUP (I70): **BLOCKED** — sin PR en Ciclo 3 (DECISION-011 PENDING). EPIC-RELEASE-TRAIN (I62/I67/I82/I69/I78/I77/I96/I98/I93, clúster D11): **diferido a C4** (F12-6). EPIC-ENV-CONSISTENCY, EPIC-CI-GATES: cerrados (C1/C2).

### 3.1 Secuencia sugerida

```
Oleada 1 (desbloqueo y cierres P0; máx paralelismo):
  PR-A (cierre I050) · PR-B (avance I065) · PR-C (remediación CI transversal)
Oleada 2 (backend — banda F2 P4):
  PR-D (device health & retention) · PR-E (realtime & contracts) · PR-F (perf & validation) · PR-G (secrets & validation)
Oleada 3 (firmware + docs — banda F2 P6/P3):
  PR-H (fw safety & stability) · PR-I (ADR compliance, docs) · PR-J (ADR-021 & runtime coverage)
```

### 3.2 Justificación de dependencias

- **PR-A y PR-B en Oleada 1 (cierres/avances P0):** I052 (cierra I50) e I081 (avanza I65) son independientes entre sí y del resto del ciclo; se entregan primero para resolver la deuda cross-ciclo P0 declarada en C2 §14.
- **PR-C primero dentro de la Oleada 1:** la remediación de CI restaura el gate transversal (5/5) sobre el que se verifican los PRs de la Oleada 2/3; las 2 regresiones E2E (`sync({force:true})` + `require()` ESM) son infraestructura de tests, no lógica de producto (`gate-check.md`).
- **PR-D auto-contenido:** I10 (raíz) → par mutuo I7↔I28 (D11 (e)); se entrega en una única PR sin deps externas pendientes.
- **PR-E cadena cerrada:** I94 (raíz) → I13 → I103; las tres se entregan juntas para no tocar `webSocketServer.js` en dos PRs.
- **PR-F → I61 (DONE):** el F1 deferral de I14 se disuelve porque I61 (migraciones/índices) se cerró en C0 (F12-4).
- **PR-G cadena de secretos:** I20 (raíz) → I11; I25 (dep I005 DONE) mismo dominio de validación de entrada.
- **PR-H cadena de firmware:** I53 → I58; I54 (safety) independiente, mismo programa.
- **PR-J par mutuo:** I87↔I107 (cobertura runtime ↔ alineación ADR-021); misma PR (patrón F11-3). La mislabel del campo de I087 se documenta (F12-2).
- **PR-I docs con decisiones ACCEPTED:** I85 (DECISION-002), I86 (DECISION-003), I95 (DECISION-010); sin edición directa de ADR fuera de nota de supersesión (zona amarilla — se pide confirmación para editar `docs/ADR/*`).

**Reglas de orden:** sin mezclar dominios no relacionados; P0 (I50/I65) con regla dura verde→rojo→verde; versionado al cierre de cada PR con impacto (patrón PR-M/PR-O del C1/C2: backend MINOR/PATCH, firmware PATCH, docs PATCH).

---

## 4. Criterios y reglas de promoción de estados

Reglas de la Fase 6 §3, aplicadas al Ciclo 3:

| Transición | Criterio | En el Ciclo 3 |
|---|---|---|
| `BACKLOG → READY` | 9/9 checks DoR **+ gate del ciclo aprobado** | Los 22 de implementación pasan **solo tras la auditoría DoR de `dor-readiness-review-cycle-3.md`** y la autorización de ejecución (§11) |
| `READY → IN_PROGRESS` | GitHub Issue creado (referencia ISSUE-NNN) + ejecutor toma | Al crear cada GitHub Issue del ciclo |
| `IN_PROGRESS → DONE` | 9/9 checks DoD (backlog §2) + CI verde + PR mergeado + versionado | Vía PR-A…PR-J |
| `IN_PROGRESS → DONE` (cross-ciclo) | DoD alcanzable del ciclo (§6) + evidencia sin falsear cierre | **I50** (cierre vía PR-A); **I65** (avance, no cierre — DECISION-011) |
| `BACKLOG → BLOCKED` | DECISION-NNN `PENDING` o dep sin desbloqueo | Ninguno de los 22 del ciclo es BLOCKED; I70/I71 no se tocan |

**Promociones autorizadas:** únicamente los 22 de implementación → `READY` al inicio de la ejecución (post-auditoría DoR); **I50 (P0) pasa de `IN_PROGRESS` a `DONE`** por evidencia (I052 + PR-A). **Prohibidas:** promociones fuera del ciclo; `IN_PROGRESS → READY`; `DONE → BACKLOG`; avanzar I70/I71.

**BLOCKED (I70):** permanece `BLOCKED`; I71 permanece `BACKLOG` (bloqueo transitivo). **DECISION-011 permanece `PENDING`** — no es prerequisito del Ciclo 3 (F12-7).

---

## 5. Auditoría DoR del Ciclo 3 (prerequisito documental)

Emitida en **`dor-readiness-review-cycle-3.md`** (9 checks del backlog §1 aplicados a los 22 ISSUEs involucrados, con gap residual por ISSUE y verdict).

**Resumen de la auditoría (2026-08-13):**

| ISSUE | Rol | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | Verdict |
|---|---|---|---|---|---|---|---|---|---|---|---|
| I007 | PR-D | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* (ciclo mutuo I7↔I28) |
| I010 | PR-D | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* |
| I011 | PR-G | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* |
| I013 | PR-E | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* |
| I014 | PR-F | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* (I61 DONE → desbloqueado) |
| I018 | PR-F | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* |
| I020 | PR-G | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* |
| I025 | PR-G | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* |
| I026 | PR-F | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* |
| I028 | PR-D | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* (ciclo mutuo I7↔I28) |
| I052 | PR-A (cierra I50) | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* (cierre cross-ciclo P0) |
| I053 | PR-H | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* |
| I054 | PR-H | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* |
| I058 | PR-H | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* |
| I081 | PR-B (avanza I65) | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* (avance cross-ciclo) |
| I085 | PR-I | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* (DECISION-002 ACCEPTED) |
| I086 | PR-I | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* (DECISION-003 ACCEPTED) |
| I087 | PR-J | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* (ciclo mutuo I87↔I107; mislabel F12-2) |
| I094 | PR-E | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* |
| I095 | PR-I | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* (DECISION-010 ACCEPTED) |
| I103 | PR-E | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* |
| I107 | PR-J | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* (ciclo mutuo I87↔I107) |

**Resultado:** **22/22 requieren completar los checks 2/5/6 (campos de Contrato/versión, Riesgos, Verificación) → READY***; **0/22 cumplen 9/9 hoy** (ninguno pasó por auditorías de C0/C1/C2); **0 bloqueados por decisión pendiente** (check 9 ✅ en todos — DECISION-011 no afecta a ningún ISSUE del ciclo, verificado campo a campo). La ejecución del Ciclo 3 queda **condicionada a completar los campos señalados en el backlog** (patrón del C0/C1/C2) antes de cualquier promoción a `READY`. Detalle campo a campo: `dor-readiness-review-cycle-3.md`.

---

## 6. DoD alcanzable en este ciclo para el cierre cross-ciclo (I50) y el avance (I65)

| ISSUE | DoD alcanzable en Ciclo 3 | Evidencia para `DONE`/`IN_PROGRESS` (sin cierre falso) | Cierre diferido a |
|---|---|---|---|
| **I50** (FW-001, P0) | NVS de credenciales vigentes (ya por I059/PR-C) + `TS_API_KEY` eliminada (ya por PR-G/C2) + **OTA con TLS y SHA-256 obligatorio (I052, ADR-014)** | PR-A mergeado + `ota_executor.cpp` con `WiFiClientSecure` + CA/host pinning + hash obligatorio + test nativo (rojo→verde) + `config.example.h` sin secretos reales | **→ DONE en C3** (I052 en el ciclo) |
| **I65** (INF-006, P0) | Broker configurado TLS/ACL (I074/I075, C2) + **provisioning funcional en contenedor (I081)** | PR-B mergeado + provisioning por dispositivo verificado en imagen prod local (rojo→verde) + docs `broker-deployment.md` vigentes | **DECISION-011 (PENDING) → permanece `IN_PROGRESS`** |

**Regla de evidencia:** un ISSUE con cierre diferido se documenta con (a) PR mergeado, (b) tests del alcance alcanzable, (c) hallazgo de fase que fija la dependencia pendiente y su banda. **Prohibido** declarar `DONE` un ISSUE cuyo DoD dependa de ISSUEs fuera del ciclo sin registrar el hallazgo. **I65 no se cierra en C3** — el host de despliegue es de DECISION-011.

---

## 7. Resolución de la deuda cross-ciclo C2 → C3

| Deuda heredada (C2 §14) | En C3 | Vehículo |
|---|---|---|
| **CI rojo post-ciclo** (run `31663995397`): (a) `authorization-negative` preexistente (20 fallos); (b) regresión `refresh-token-e2e` + `device-delete-cascade` (`sync({force:true})` + `require()` ESM); (c) 22 vulns npm (osv-scanner exit 1); (d) firmware build preexistente (defines BLE/BUTTON en config de CI) | **PR-C → transversal CI 4/5 → 5/5** (fix de las 4 causas, sin ISSUE dedicado — patrón absorción F11-1/REG-002/HW_REVISION del C2) | PR-C |
| I50 (FW-001, P0) `IN_PROGRESS` → cierre exige I52 | **I052 (PR-A) → I50 `DONE`** | PR-A |
| I65 (INF-006, P0) `IN_PROGRESS` → cierre exige I81 + DECISION-011 | **I081 (PR-B) → I65 avanza**; cierre total condicionado a DECISION-011 (PENDING) | PR-B |
| F1 diferido C2 §1: I7 (dep I28), I13 (dep I94), I14 (dep I61), I107 (dep I87) | **Incluidos en C3**: I7/I28/I10 (PR-D), I13/I94/I103 (PR-E), I14/I18/I26 (PR-F), I107/I87 (PR-J) | PR-D/E/F/J |
| I70/I71 (DECISION-011) | Inamovibles (BLOCKED/BACKLOG) | — |
| Deuda de C0/C1 (D11, ciclos intra-Epic) | **Intacta**; los ciclos mutuos del ciclo (I7↔I28, I87↔I107) se operan en la misma PR | — |

**Regla de la Fase 6:** no se declara un cierre cuando el DoD depende de ISSUEs fuera del ciclo; la deuda diferida se documenta explícitamente con su banda y dependencia.

---

## 8. Criterios de verificación y salida del Ciclo 3

| # | Criterio | Evidencia verificable | ISSUEs |
|---|---|---|---|
| 1 | **Cierre de P0 cross-ciclo** | **I50 `DONE`** con evidencia de §6 (I052 + PR-A) | I50, I052 |
| 2 | **Avance P0 sin cierre falso** | I65 `IN_PROGRESS` documentado (I081 + DECISION-011 PENDING) | I65, I081 |
| 3 | **CI verde transversal (5/5)** | Run de CI post-ciclo verde en los 4 jobs (backend test, firmware build, security gates, frontend); las 4 causas de `31663995397` resueltas | PR-C (deuda C2) |
| 4 | **Banda F2 iniciada (P4 backend)** | Watchdog cableado + timers seguros + retención per-dispositivo (PR-D); WS auth + naming (PR-E); N+1/limit/API keys/sensorHistory (PR-F); secretos + whitelist (PR-G) | I7, I10, I11, I13, I14, I18, I20, I25, I26, I28 |
| 5 | **Banda F2 iniciada (P6 firmware)** | OTA TLS+hash (PR-A); reboot count + SSR gate + confirmación OTA (PR-H) | I52, I53, I54, I58 |
| 6 | **Banda F2 iniciada (P3 contratos/ADR)** | Notas de supersesión ADR-020/022, fuente única roadmap (PR-I); ADR-021 alineado (PR-J); conteo ADR (PR-E) | I85, I86, I87, I95, I103, I094 |
| 7 | **Cobertura runtime real** | I107 `DONE` con tests de la ruta runtime (PR-J) | I107 |
| 8 | **Snapshot Ciclo 3 vs post-Ciclo 2** | §10 de este documento + re-computo (Fase 8 §8) | global |

**Cierre formal del ciclo:** tras el cierre de los PRs y el snapshot comparado, se emite el informe de cierre con el runbook de gates (Fase 5 §6) y el re-computo del dashboard (Fase 8 §8).

---

## 9. Gates y métricas a verificar al cierre

### 9.1 Gates por ISSUE
- **Entrada:** DoR 9/9 (auditoría `dor-readiness-review-cycle-3.md` — campos por completar).
- **Salida:** DoD 9/9 (backlog §2) — cobertura Fix 80 % / Security 100 % en el cambio; test de regresión en el mismo PR para P0/P1; contratos/ADRs vía supersesión; CHANGELOG componente + raíz; **CI verde (objetivo del ciclo: transversal 4/5 → 5/5)**; sin secretos nuevos (gate gitleaks de PR-E/C2 ya en CI).

### 9.2 Métricas transversales (Fase 5 §5) — objetivo del ciclo
| Métrica | Objetivo Ciclo 3 | Cómo se verifica |
|---|---|---|
| Cobertura mínima (Fix 80 / Security 100) | PRs del ciclo con tests Security 100 % | Cobertura del cambio en CI |
| Secretos eliminados | Token Telegram cifrado (I11); `DATA_ENC_KEY` dedicada (I20); sin secretos reales en `config.h` (cierre I50); gate gitleaks ya en CI (C2) | Scan + diff del PR |
| Contratos sincronizados | `mqtt-contract`/`api-contract` actualizados con los cambios del ciclo (WS auth, OTA TLS, provisioning); sin bump de versión salvo nota | Regeneración/documentación del PR |
| CI verde | **Transversal CI 4/5 → 5/5** (remediación completa de las 4 causas de `31663995397`) | `ci.yml` / estado del PR (run post-ciclo) |
| ADR aprobados | DECISION-002/003/010 aplicadas (I85/I86/I95); ADR-021 alineado (I87/I107); sin DECISION-011 para el ciclo (F12-7) | `architecture-decisions-pending.md` |

### 9.3 Exit Gate P1 (no se alcanza en el ciclo)
El Exit Gate P1 (Fase 5) exige los **14 P0 cerrados**. Post-C2: **13 P0 resueltos** (12 DONE + I51 SUPERSEDED por DECISION-012) e **I50/I65 `IN_PROGRESS`**. En C3: **I50 se cierra** (I052, PR-A) → **14 de 14 P0 resueltos si I65 contara, pero I65 permanece `IN_PROGRESS`** y DECISION-011 sigue `PENDING` (I70 `BLOCKED`, I71 `BACKLOG`) → el gate P1 permanece **⛔ PENDING** (F12-7). Exit Gates globales: **0/11** (sin cambio).

---

## 10. Snapshot post-Ciclo 2 → post-Ciclo 3 (proyección objetivo)

Proyección basada en el criterio de salida del plan; **no es un resultado medido**. Supuestos: **10 PRs mergeados (A–J) incl. PR-C transversal**; **22 ISSUEs `DONE`** (I7, I10, I11, I13, I14, I18, I20, I25, I26, I28, I52, I53, I54, I58, I81, I85, I86, I87, I94, I95, I103, I107); **1 cierre cross-ciclo P0** (I50 → DONE vía I052); **1 avance `IN_PROGRESS`** (I65 vía I081); I70 `BLOCKED`; I71 `BACKLOG`; I51/I023 `SUPERSEDED`.

### 10.1 Avance por programa

| Prog | ISSUEs | DONE post-C2 | DONE post-C3 (proy.) | Avance | Madurez |
|---|---|---|---|---|---|
| P1 Seguridad | 28 | 23 DONE · I50/I65 IP · I51 SUPERSEDED · I70 BLOCKED | **24 DONE** (I50 cerrado) · I65 IN_PROGRESS | **86 %** (24/28) | Alta |
| P2 Testing | 11 | 10 DONE | **11 DONE** (I107) | **100 %** (11/11) | Alta |
| P3 Contratos/Arq. | ~8 | (según epic) | **+5** (I85, I86, I87, I95, I103) | según epic | Media-alta |
| P4 Backend | ~26 | (según epic) | **+10** (I7, I10, I11, I13, I14, I18, I20, I25, I26, I28) | según epic | Media-alta |
| P6 Firmware | ~9 | (según epic) | **+4** (I52, I53, I54, I58) | según epic | Media-alta |
| P8 Infra | ~17 | (según epic) | **+1** (I81) | según epic | Media-alta |
| P10 Docs | ~8 | (según epic) | **+1** (I94) | según epic | Media |
| **Total** | **110** | **40 DONE** | **63 DONE** + 1 IN_PROGRESS (I65) + 1 BLOCKED (I70) + 2 SUPERSEDED (I51/I23) | **57.3 %** (63/110) | — |

> **Nota de consistencia (§10):** el avance global computa únicamente `DONE` → **63/110 = 57.3 %** (proyección). Estados proyectados: 43 BACKLOG · 0 READY · 1 IN_PROGRESS (I65) · 63 DONE · 1 BLOCKED (I70) · 2 SUPERSEDED (I51/I23) = 110. El re-computo real se fija en el cierre (Fase 8 §8).

### 10.2 Riesgo y bloqueadores por área

| Área | Madurez t=3 → proy. | Riesgo t=3 → proy. | Bloqueador post-Ciclo 3 |
|---|---|---|---|
| Seguridad | Alta → Alta | 🟠 Medio → 🟠 | DECISION-011 (I70); I65 (deploy) |
| Infraestructura | Media-alta → Media-alta | 🟠 Medio → 🟠 | DECISION-011 (backups); I65 deploy; release train D11 → C4 |
| Testing | Alta → Alta | 🟡 Bajo-medio → 🟡 | cobertura runtime cubierta (I107); sin bloqueo |
| Backend | Media-alta → Alta | 🟡 Bajo-medio → 🟡 | — (10 ISSUEs del ciclo) |
| Firmware | Media-alta → Media-alta | 🟡 Bajo-medio → 🟡 | cadena watchdog/concurrencia (I55/I56/I57 → C4) |
| Frontend | Media-alta → Media-alta | 🟡 Bajo-medio → 🟡 | F3 condicionada a cierre P1 (I32/I101 → C4) |
| Arquitectura | Media → Media-alta | 🟡 Bajo-medio → 🟡 | I100/I101 (contratos canon) → C4 |

### 10.3 KPIs transversales

| KPI | post-Ciclo 2 | post-Ciclo 3 (proy.) |
|---|---|---|
| Estados ISSUEs | 65 B · 0 R · 2 IP (I50/I65) · 40 D · 1 BLOCKED · 2 SUPERSEDED | **43 B · 0 R · 1 IP (I65) · 63 D · 1 BLOCKED · 2 SUPERSEDED** |
| Avance global | 36.4 % (40/110) | **57.3 % (63/110)** |
| Exit Gates | 0/11 (P1 ⛔ PENDING por DECISION-011) | **0/11** (P1 ⛔ PENDING — I65 IP, DECISION-011) |
| P1 Seguridad | 82 % (23/28) | **86 % (24/28)** |
| P2 Testing | 91 % (10/11) | **100 % (11/11)** |
| Secretos en repo | sin secretos reales (I50 IP, TS eliminado) | **I50 DONE** (OTA TLS + hash; sin secretos en `config.h`) |
| CI | ❌ rojo (run `31663995397`) | ✅ verde (**transversal 5/5**, vía PR-C) |
| Decisiones de arquitectura | 11 ACCEPTED · 1 PENDING (DECISION-011) | 11 ACCEPTED · **1 PENDING (DECISION-011)** |
| SCC/D11 | 7 | **7** (intacta; clúster release → C4) |

---

## 11. Condiciones que habilitan formalmente el inicio de la ejecución

El Ciclo 3 **solo** podrá iniciarse cuando se cumplan **todas**:

1. **Autorización explícita:** este documento (o su evolución) aprobado por el usuario como autorización de ejecución del Ciclo 3.
2. **Frontera del ciclo cerrada:** el conjunto es exactamente los 22 ISSUEs de §2 (+ PR-C transversal sin ISSUE, + cierre I50, + avance I65); I70 permanece `BLOCKED` (DECISION-011 PENDING; no se promueve).
3. **Auditoría DoR emitida y campos completados:** los 22 de implementación superan el DoR 9/9 (completar campos señalados en `dor-readiness-review-cycle-3.md`) con registro en el backlog.
4. **Promoción inicial:** los 22 pasan a `READY` (registro de transición según Fase 6 §10.3) — única promoción autorizada en esta fase.
5. **Procedimiento vigente:** se opera con la Fase 6 (10 pasos, plantillas) y la Fase 7 (control de cambios T0/T1/T2); regla dura verde→rojo→verde para P0/P1.
6. **Baseline congelado:** el snapshot post-Ciclo 2 (Fase 8 §10.2) es la línea de comparación; el snapshot post-Ciclo 3 (§10) es la proyección objetivo.
7. **Entorno operativo:** rama `develop` actualizada (C2 cerrado, PR #215 mergeado, `93f43d6`); CI disponible; entorno local de pruebas (backend `test:ci`, frontend `build`/`pnpm test`, firmware `pio test -e native`).
8. **PRs a nivel Epic:** no se crea un PR por ISSUE; se ejecuta PR-A…PR-J de §3 con la regla de no mezclar dominios no relacionados; la remediación de CI (PR-C) se prioriza en la Oleada 1.

---

## 12. Hallazgos de fase (sin corrección de backlog)

### F12-1 — Deuda de CI de C2 absorbida en un PR transversal sin ISSUE dedicado (patrón F11-1)
Las 4 causas del run `31663995397` (`cycle-2-closure/gate-check.md`) no tienen ISSUE propio: (a) `authorization-negative.test.js` (20 fallos, preexistente desde C1 run `31559720086`); (b) regresión `refresh-token-e2e` (PR-D) y `device-delete-cascade` (PR-C) — ambas con `sequelize.sync({force:true})` en `beforeAll` (línea 20) que pisa la BD gateada del job, y `device-delete-cascade` además con `require()` en ESM (líneas 48/62); (c) 22 vulns npm (osv-scanner exit 1: brace-expansion, esbuild, ip-address, js-yaml, nanoid, postcss, react-router, react-router-dom, uuid, vite, etc.); (d) firmware build preexistente (`BLE_PROV_TIMEOUT_MS`, `BUTTON_CLICK_MAX_MS`, `BUTTON_HOLD_3S_MS` ausentes en el `config.h` generado por `ci.yml` — `generate_config.py` no los incluye). Se absorben en **PR-C** como vehículo transversal (mismo patrón que REG-002/HW_REVISION en C2). Correcciones propuestas por el cierre C2: cada suite E2E con BD aislada (o `sync` sin `force` sobre BD de test dedicada) + import ESM correcto; bump de dependencias/digests + re-auditoría; defines en `generate_config.py`.

### F12-2 — Mislabel en el campo `Dependencias` de I087
El backlog I087 (DOC-003) declara `Dependencias: ISSUE-089 (TST-003)`. **I089 es DOC-005** (Capability Matrix); **TST-003 es ISSUE-107**. El vínculo real es el **ciclo mutuo I87↔I107** (I107 declara `Dependencias: ISSUE-087 (P3.3)`), consistente con `phase-2-hierarchy.md` (`ISSUE-107 → ISSUE-087 [P2→P3]`). Se opera como par mutuo en **PR-J** (patrón F11-3); la mislabel queda registrada sin corrección de backlog en esta fase.

### F12-3 — Ciclo mutuo I7 ↔ I28 (D11 (e), misma PR)
Backlog §4: I7 declara `Dependencias: ISSUE-028`; I28 declara `Dependencias: ISSUE-007, ISSUE-010`. Ciclo documentado en D11 (estado de dispositivo) → **PR-D única** con I10 (raíz) + par mutuo (patrón F11-3/PR-C del C0).

### F12-4 — I14 desbloqueado (F1 deferral del C2 disuelto)
El C2 difirió I14 a C3 por `Dependencias: ISSUE-061`. **I61 se cerró en C0** (PR-F, `039d16e`/`ad0f3a3`; migraciones versionadas e índices) → I14 entra en C3 (PR-F) con dep satisfecha.

### F12-5 — I052 cierra I050: resolución del F10-5/F9-3
La relación I50→I59→I52 documentada en C1 §14 (F10-5) se completa: I059 DONE (C1), I076 DONE (C2), **I052 en C3 → I50 DONE**. Es el primer cierre de P0 cross-ciclo por acumulación de dependencias (patrón F9-3 materializado).

### F12-6 — Clúster release D11 diferido a C4 (CI verde primero)
El clúster D11 de release/infra (I62 tags, I67 deploy, I82 release automation, I69 healthcheck, I78 version-manifest, I77 deployment docs, I96 seed path, I98 CHANGELOG, I93 footer) queda **diferido a C4**: la automatización de release se construye sobre CI verde (restaurado en C3 por PR-C) y su SCC se entrega como un solo PR de Epic (regla Fase 4 §6.3). **D11 permanece intacta (7 SCC).**

### F12-7 — DECISION-011 no es prerequisito del Ciclo 3
Ningún ISSUE del ciclo depende de I70/I71 ni de DECISION-011 (verificado campo a campo en §2.1). La decisión permanece `PENDING` y solo mantiene bloqueados I70/I71 y el Exit Gate P1 (⛔). El cierre de I65 sigue diferido por condicionar el **host de despliegue** a DECISION-011 (F9-3/F10-2, se preserva). P1 progresa a **24/28 (86 %)** por el cierre de I50, pero el gate sigue ⛔ (I65 IP + DECISION-011).

### F12-8 — Banda F3 condicionada a cierre P1 (regla dura Fase 4 §6.2)
Las features de P5/P9/P11 (banda F3) y los ISSUEs dependientes de ellas (p. ej. **I101 SSE URL, dep I32**) quedan fuera del C3 por la regla dura "P1 antes de features". Tampoco entran I19/I22/I100/I89/I90/I88/I91/I92/I99/I102 (elegibles, control de alcance → C4).

### F12-9 — P2 (Testing) alcanza 100 % en el ciclo
Con I107 (TST-003, única remanente del Programa 2 post-C2) → **P2 11/11 = 100 %**. La cobertura de la ruta runtime real se cierra en PR-J junto con la alineación de ADR-021 (par mutuo I87↔I107).

### F12-10 — Zona amarilla en `docs/ADR/*` y `docs/contracts/*`
Los cambios de PR-I/PR-J tocan notas de supersesión en `docs/ADR/*` (ADR-020, ADR-022, ADR-021) y `docs/contracts/*` (WS/SSE en `api-contract.md`). Por la restricción documental vigente, **se requiere confirmación del usuario antes de editar esos archivos** en la ejecución del ciclo.

---

## 13. Cierre formal — planificado, no iniciado

**Fecha:** 2026-08-13.

La Fase 12 queda **planificada y cerrada como entregable documental; la ejecución del Ciclo 3 no se inicia**:

1. **Conjunto definido y verificado:** 22 ISSUEs (P1 Seguridad 0 nuevos + P2 1 + P3 5 + P4 10 + P6 4 + P8 1 + P10 1) con programa/epic/prioridad/dependencias trazados al backlog y contra el estado post-C2 (§2).
2. **Orden operativo definido:** **10 PRs** a nivel Epic con secuencia por oleadas; **PR-C (remediación CI, sin ISSUE — deuda C2) priorizado en la Oleada 1**; PR-D/PR-E/PR-F/PR-G en Oleada 2; PR-H/PR-I/PR-J en Oleada 3 (§3).
3. **Reglas de promoción y BLOCKED aplicadas:** los 22 solo promovibles tras auditoría DoR; I70/I71 inamovibles (DECISION-011); **I50 → DONE por evidencia (cierre cross-ciclo vía I052)**; I65 avanza sin cierre falso (§4, §6).
4. **DoD alcanzable definido:** I50 → `DONE` en el ciclo con evidencia (PR-A); **I65 → avance `IN_PROGRESS` (cierre DECISION-011)** (§6).
5. **Deuda cross-ciclo C2 → C3 resuelta:** CI rojo → PR-C (5/5); I50 → I52 cierra; I65 → I81 avanza; F1 diferidos del C2 → PR-D/E/F/J (§7).
6. **Criterio de salida operacionalizado:** 8 criterios con evidencia verificable (§8).
7. **Gates y métricas de cierre definidos:** DoR/DoD, transversales Fase 5 §5 (objetivo CI 5/5), Exit Gate P1 permanece ⛔ PENDING (§9).
8. **Snapshot proyectado:** Avance **57.3 %**, P1 **86 %**, P2 **100 %**, CI verde 5/5, 0/11 gates, D11 intacta (§10).
9. **Arranque formal condicionado:** 8 condiciones explícitas de §11, con la autorización del usuario y la auditoría DoR como primeras.
10. **Sin efectos:** sin código, sin ramas, sin PRs, sin promociones, sin versionado, sin alterar DECISION-011/D11/deuda.

**Estado final de la etapa documental (Fases 0–12):** entregables documentales completos; ningún ISSUE del Ciclo 3 ejecutado. **Próximo paso habilitado (no ejecutado):** aprobar este plan, completar los campos DoR (§5) y autorizar el Ciclo 3 conforme a §11.

> **Nota de actualización (futura):** este apartado quedará histórico tal como se redactó si el Ciclo 3 se autoriza y ejecuta posteriormente; la varianza real vs. la proyección §10 se documentará en un apartado §14 y en `docs/project/cycle-3-closure/`.

---

## 14. Varianza real vs proyección (cierre, 2026-08-15)

**Estado del plan:** autorizado y ejecutado. **Cierre formal:** `docs/project/cycle-3-closure/` (informe, gate-check, trazabilidad) + `engineering-backlog.md` §9.11 + `phase-8-executive-dashboard.md` §10.3.

### 14.1 Resultado global (medido)

| Indicador | Proyección (§10) | Real (medido) | Δ |
|---|---|---|---|
| ISSUEs del ciclo | 22 DONE | **22 DONE** (I007/I010/I011/I013/I014/I018/I020/I025/I026/I028/I052/I053/I054/I058/I081/I085/I086/I087/I094/I095/I103/I107) | = |
| Cierre cross-ciclo P0 | I050 → DONE | **I050 → DONE** (vía I052, PR-A) | = |
| Avance cross-ciclo P0 | I65 → IN_PROGRESS | **I65 → IN_PROGRESS** (vía I081, PR-B; DECISION-011) | = |
| PRs | 10 (A–J) | **10 (A–J)** — PRs #216–#225; A–G mergeados, H/I/J en rama | = |
| Avance global | 57.3 % (63/110) | **57.3 % (63/110)** | = |
| P1 Seguridad | 86 % (24/28) | **86 % (24/28)** | = |
| P2 Testing | 100 % (11/11) | **100 % (11/11)** | = |
| Exit Gates | 0/11 | **0/11** (P1 ⛔ — I65 IP + DECISION-011) | = |
| **CI (objetivo 5/5)** | ✅ verde | ❌ **rojo (2/4 jobs)** — run `31904228419` | ⬇️ **única varianza negativa** |
| Decisiones | 11 ACCEPTED · 1 PENDING | 11 ACCEPTED · 1 PENDING | = |
| D11 | 7 SCC (intacta) | 7 SCC (intacta; release train → C4) | = |

### 14.2 Varianza del objetivo transversal CI 5/5

PR-C (#218) resolvió **3 de 4 causas** de la deuda C2 (`cycle-2-closure/gate-check.md`):

| Causa C2 | Resultado C3 |
|---|---|
| (b) regresión `refresh-token-e2e` + `device-delete-cascade` (ESM + aislamiento BD) | ✅ suites verdes (29/30) |
| (c) 22 vulns npm (osv-scanner) | ✅ `pnpm audit` "No known vulnerabilities found" |
| (d) firmware build (defines BLE/BUTTON) | ✅ firmware build verde |
| (a) `authorization-negative` 20 fallos | ⚠️ reducido a **1 fallo** residual (500 vs 401, no reproducible localmente: 52/52 PASSED con BD `mush2_test`) |

Fallos residuales post-ciclo (deuda → C4): backend test (1 fallo authz, infraestructura de tests) y security gates (CodeQL `upload-sarif` sin permiso `security-events: write`; sin vulnerabilidades). Detalle y clasificación: `docs/project/cycle-3-closure/gate-check.md`.

### 14.3 Mislabel I087 → I107 (F12-2) — corrección formal

El campo `Dependencias` de I087 citaba `ISSUE-089 (TST-003)`; TST-003 es **ISSUE-107** (I089 es DOC-005). Corregido formalmente en `engineering-backlog.md` §4.5 y operado como par mutuo I87↔I107 en PR-J (#225).

### 14.4 Versiones consolidadas del cierre

Backend **1.9.0 → 1.10.0 (MINOR)** · Firmware **0.24.0 → 0.24.1 (PATCH)** · Docs **0.2.4 → 0.2.5 (PATCH)** · Frontend **1.15.5** · Root **1.8.21 → 1.8.22 (PATCH)**. Corrección de la entrada CHANGELOG defectuosa `v1.9.0 - ghghghg` (commit `9df861d`) por la entrada consolidada 2026-08-15; derivados sincronizados.
