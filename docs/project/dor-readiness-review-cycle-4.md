# DoR Readiness Review — Ciclo 4 (CI verde 5/5 + release train D11 + deuda documental + hardening F2)

**Auditoría de Definition of Ready (DoR) de los ISSUEs del quinto ciclo de ejecución.**

- **Fecha:** 2026-08-16
- **Estado:** auditoría emitida; **gaps 2/5/6 en los 24 ISSUEs de implementación del Ciclo 4** (patrón transversal C0/C1/C2/C3: campos `Contrato/versión`, `Riesgos` y `Verificación verde→rojo→verde` a completar en el backlog). Verdict previsto post-gap: **24/24 READY**. Ningún ISSUE promovido a `READY`.
- **Criterio:** los 9 checks del DoR del backlog (`docs/project/engineering-backlog.md` §1).
- **Alcance:** Ciclo 4 "CI verde 5/5 (deuda C3) + release train D11 + deuda documental (contratos/matriz/docs) + hardening F2 no-feature" (`phase-13-cycle-4-plan.md` §2) = **24 ISSUEs de implementación** + 1 avance (I65, vía PR-B, permanece `IN_PROGRESS`) + 1 cierre formal por fusión (I097, fusionado en I063 desde C2) + 1 PR transversal sin ISSUE (PR-A, deuda CI de C3 — fuera del DoR por no tener ISSUE).
- **Resultado general:** **24/24 requieren completar checks 2/5/6** (gaps transversales); **0/24 cumplen 9/9 documentalmente hoy** (ninguno pasó por las auditorías de C0/C1/C2/C3); **0 bloqueados por decisión pendiente** (check 9 ✅ en todos — DECISION-011 no afecta a ningún ISSUE del ciclo, verificado campo a campo).
- **Gaps transversales:** mismos que C0/C1/C2/C3 (faltan `Contrato/versión`, `Riesgos` y `Verificación verde→rojo→verde` per-issue) — ver §3.
- **Verdict previsto (post-gap):** 24 `READY*` → `READY` (tras completar gaps) + registro de transición en el backlog. I65 ya está `IN_PROGRESS` y se opera por evidencia de DoD (§6 del plan). **I097 no requiere DoR de READY**: su cierre es por fusión formal con I063 (DONE desde C2), no por ejecución.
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

## 2. Resumen por ISSUE (Ciclo 4)

Leyenda: ✅ cumple · ⚠️ parcial (hay dato, insuficiente) · ❌ no cumple/bloqueado. Estado actual (2026-08-16) **antes de completar los gaps**: checks 1, 3, 4, 7, 8 y 9 cumplidos en todos (ADR/DDD ya etiquetados en backlog; deps verificadas en el plan §2.1); checks 2, 5 y 6 parciales en los 24 (campos no completados para ISSUEs que no pasaron por auditorías previas).

| ISSUE | Hallazgo | Prio | Rol | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | Verdict |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| ISSUE-008 | BE-008 (upgrade sin billing) | P1 | PR-D | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* (dep I009 misma PR) |
| ISSUE-009 | BE-009 (tier BASIC < FREE) | P1 | PR-D | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* (raíz) |
| ISSUE-021 | BE-021 (EventEmitter desnudo) | P2 | PR-D | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* (raíz) |
| ISSUE-022 | BE-022 (routers ambiguos) | P2 | PR-E | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* (dep I100 misma PR) |
| ISSUE-055 | FW-006 (watchdog 2/9 tasks) | P1 | PR-F | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* (ciclo mutuo I55↔I57) |
| ISSUE-056 | FW-007 (concurrencia sin mutex) | P1 | PR-F | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* (cadena I55→I56) |
| ISSUE-057 | FW-008 (HealthMonitor inconsistente) | P2 | PR-F | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* (ciclo mutuo I55↔I57) |
| ISSUE-062 | INF-003 (release sin tag/merge) | P1 | PR-C | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* (D11 clúster) |
| ISSUE-067 | INF-008 (sin deploy automático) | P1 | PR-C | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* (D11 clúster) |
| ISSUE-069 | INF-010 (sin HEALTHCHECK) | P2 | PR-C | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* (D11 clúster; banda F3 no-feature) |
| ISSUE-077 | INF-018 (deployment.md stale) | P3 | PR-C | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* (D11 clúster) |
| ISSUE-078 | INF-019 (drift version-manifest) | P3 | PR-C | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* (D11 clúster; dep I062 misma PR) |
| ISSUE-082 | INF-023 (release manual) | P2 | PR-C | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* (D11 clúster; dep I062 misma PR) |
| ISSUE-088 | DOC-004 (backend.md refs inexistentes) | P2 | PR-G | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* (dep I061 DONE) |
| ISSUE-089 | DOC-005 (matriz cobertura falsa) | P2 | PR-E | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* (dep inventario de tests, ciclo) |
| ISSUE-090 | DOC-006 (matriz rutas FE obsoletas) | P2 | PR-E | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* (raíz) |
| ISSUE-091 | DOC-007 (frontend.md páginas eliminadas) | P2 | PR-G | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* |
| ISSUE-092 | DOC-008 (README firmware stale) | P1* | PR-G | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* (verificar tasks.cpp) |
| ISSUE-093 | DOC-009 (footer v1.7.22) | P2 | PR-C | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* (D11 clúster; dep I078 misma PR) |
| ISSUE-096 | DOC-012 (deployment.md seed path) | P3 | PR-C | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* (D11 clúster; dep I077 misma PR) |
| ISSUE-098 | DOC-014 (CHANGELOG FE adelantado) | P3 | PR-C | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* (D11 clúster; dep I062 misma PR) |
| ISSUE-099 | DOC-015 (artefactos VitePress) | P3 | PR-G | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* (raíz) |
| ISSUE-100 | DOC-016 (usage endpoint doble) | P2 | PR-E | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* (raíz) |
| ISSUE-102 | DOC-018 (ADR-032 solapa tech-debt) | P2 | PR-G | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* (zona amarilla docs/ADR) |
| ISSUE-097 | DOC-013 (PG18 docs vs runtime) | P3 | PR-G (fusión) | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | **DONE por fusión** (I063, evidencia C2 §9.8) |

**Conteo:** 25 ISSUEs auditados · **0** cumplen 9/9 documentalmente hoy · **24** con gaps 2/5/6 a completar · **0** bloqueados por decisión pendiente (check 9 ✅ en todos) · **0** promovidos a `READY`. I097 no requiere DoR de READY (cierre por fusión con I063).

---

## 3. Gaps transversales — a completar (mismo patrón que Ciclo 1/2/3)

| Check | Gap | Resolución requerida por ISSUE |
|---|---|---|
| 2 · Contrato/versión | Los 24 del ciclo no declaran contrato afectado **ni versión**. | I100/I022 → `api-contract` v1 (endpoint de uso único `/subscriptions/mine/usage`, routers, alias — sin bump de versión wire salvo nota; requiere confirmación del usuario — F13-8); I008/I009 → `api-contract` v1 (payloads/estados de plan/upgrade, sin cambio wire) o N/A con justificación (comportamiento backend); I089/I090 → `capability-matrix.md` (artefacto, no contrato wire); I088/I091/I092/I093/I096/I098/I099/I102/I097 → N/A (docs) con justificación; I062/I067/I069/I077/I078/I082 → N/A (infra/ops, sin wire) con justificación; I021 → N/A (backend interno, sin wire); I055/I056/I057 → N/A (firmware interno, sin wire). |
| 3 · ADR evaluado | ✅ ADRs ya etiquetados en backlog y plan §2/§3: I009/I008 → ADR-016 (entitlement); I021 → ADR-017 (event emitter); I055/I057 → ADR-027 (watchdog); I056 → ADR-012 (mutex/concurrencia); I102 → ADR-032 (re-vincular a tech-debt); I100/I022 → ADR-016 (entitlement/canon de contratos); resto (docs/infra) sin ADR nuevo — verificar etiqueta `REQUIRED`/`INFORMATIVE` al completar (patrón C1). |
| 4 · DDD evaluado | ✅ DDD listados o `NOT_APPLICABLE` justificable (p. ej. I021 → DDD eventBus/runtime; I055/I057 → DDD-027 watchdog/health; I056 → DDD-012 concurrencia; resto docs/infra → N/A). Etiquetar al completar (patrón C1). |
| 5 · Riesgos | No existe campo `Riesgos` per-issue en los 24. | Añadir riesgos concretos + mitigación, incl. riesgo de tránsito: I009 → cambio de cuota que degrada clientes BASIC existentes; I008 → upgrade sin confirmación permite saltarse billing; I021 → listeners con error que rompen el event bus en runtime; I055/I057 → watchdog mal cableado que marca falsos offline/reboots; I056 → mutex que introduce deadlock o bloquea I2C/MQTT en tiempo real; I062/I067/I082 → release automation que falla sobre CI no estable (se hace sobre CI verde, F13-2); I069 → HEALTHCHECK falso positivo/negativo en contenedor; I078/I093/I096/I098 → drift de versiones en docs tras el release; I088/I091/I092 → docs que refieren archivos/páginas inexistentes tras refactors; I099 → artefactos VitePress versionados en repo; I102 → ADR duplicado con tech-debt (fuente dual); I100/I022 → cambio de endpoint/routers que rompe clientes existentes; I089/I090 → matriz regenerada con cobertura incompleta. |
| 6 · Verificación (verde→rojo→verde) | Ninguno de los 24 explicita el test que falla primero. | Añadir campo `Verificación`: verde = estado actual verificado (plan §2.1), rojo = test que falla hoy, verde = tras el fix. Ejemplos verificados: I009 (test de monotonía BASIC < FREE falla hoy), I008 (test de upgrade que exige confirmación de entitlement falla hoy), I021 (test de evento con listener que lanza error — hoy rompe el bus), I055 (test de watchdog con 9 tasks registrados falla), I056 (test de concurrencia con mutex por recurso falla), I057 (test de HealthMonitor con handles reales/log exacto falla), I062 (test de release: tag + `main` == release falla), I069 (test de HEALTHCHECK en imagen falla), I088/I091/I092/I096/I098/I093 (verificación documental: refs y versiones contra el árbol real), I099 (grep de artefactos VitePress en el árbol), I100 (test de endpoint de uso único falla), I102 (verificación de duplicación ADR-032 vs tech-debt), I089/I090 (re-inventario de tests/cobertura). |

**Estado de código verificado (2026-08-16) para los "verde" de cada ISSUE:** ver `phase-13-cycle-4-plan.md` §2.1 (referencias exactas: `models/Subscription.js`, `routes/subscriptions.js`, `services/eventBus.js`, `/chambers` analyticsRouter y montes `/telegram`/`/api-keys` duplicados, `tasks.cpp` WDT, `health_monitor.cpp` 7 handles/8 tasks, tags `v1.8.0`/`main` v1.8.2, `ci.yml`, Dockerfile sin HEALTHCHECK, `deployment.md:16/38/45`, version-manifest 1.7.0 vs 1.6.1, README footer "v1.7.22", frontend/docs VERSION, `backend.md`/`frontend.md`, README firmware 8 tasks/"8s"/ThingSpeak "20s", `docs/--ignoreDeadLinks/`, `/subscriptions/usage` vs `/subscriptions/mine/usage`, ADR-032).

---

## 4. Hallazgos de dependencias (Ciclo 4 y adyacentes)

| # | Hallazgo | Detalle | Resolución |
|---|---|---|---|
| C1 | Ciclo mutuo I55 ↔ I57 (D11 (e)) | `I055 → I057`; `I057 → I055` | **Misma PR (PR-F)**: patrón F11-3/PR-D del C3. |
| C2 | Cadena I55 → I56 | `I056 → I055` (mismo ciclo) | **Misma PR (PR-F)**: I55/I57 primero, luego I56. |
| C3 | Cadena I9 → I8 | `I008 → I009` (mismo ciclo) | **Misma PR (PR-D)**: I009 (raíz, cuota monotónica) primero, luego I008 (upgrade con confirmación). |
| C4 | Cadena I100 → I22 | `I022 → I100` (mismo ciclo) | **Misma PR (PR-E)**: I100 (endpoint de uso único, raíz) habilita la limpieza de drift de routers de I22. |
| C5 | Clúster release D11 → C4 | I62/I67/I82/I69/I78/I77/I96/I98/I93 (release train, SCC) | **Misma PR (PR-C)**, sobre CI verde (PR-A). D11 pasa a 6 SCC (F13-2). |
| C6 | I097 cierre por fusión (F13-3) | `I097 → I063 (DONE, C2)`, "fusionado en ISSUE-063" desde C2 sin transición formal | **PR-G → DONE formal** (evidencia §9.8 del backlog). |
| C7 | Deuda CI de C3 sin ISSUE (PR-A) | run `31904228419`: 1 fallo `authorization-negative` (500 vs 401, no reproducible local 52/52) + CodeQL `upload-sarif` permisos + deprecaciones Node 20/codeql-action v3 | **PR-A transversal** (patrón absorción F11-1/F12-1); fuera del DoR por no tener ISSUE. |
| C8 | I65 avance cross-ciclo | `I065 → I081 (C3) + DECISION-011`; permanece `IN_PROGRESS` | **PR-B**: avance de provisioning/hardening; cierre total condicionado a DECISION-011 (sin cierre falso). |
| C9 | Dependencias satisfechas cross-ciclo | I088 → I061 (DONE C0); I069 → I061 (DONE C0) + I065 (IP, no bloquea HEALTHCHECK); I077 → I063 (DONE C2); I078/I082/I093/I096/I098 → deps intra-PR-C | Todas satisfechas o con plan en el ciclo (plan §2.1). |

**Regla de desbloqueo aplicada (Fase 4/6):** un ISSUE con dep cross-ciclo avanza con PR + evidencia del alcance alcanzable; su cierre queda condicionado y documentado (patrón F9-3).

---

## 5. Decisiones que afectan al Ciclo 4

| Decisión | Estado | ISSUEs afectados (Ciclo 4) | Efecto |
|---|---|---|---|
| DECISION-011 (plan de infraestructura) | **PENDING** | I70/I71 (fuera del ciclo); I65 (cierre) | **No bloquea el Ciclo 4** (verificado campo a campo — F13-7); mantiene el Exit Gate P1 ⛔ y difiere el cierre de I65 (F13-6). |
| DECISION-002 (ADR-020 → CultivationCycle) | ACCEPTED | (indirecto: contexto docs) | Sin efecto directo en el ciclo. |
| DECISION-010 (fuente única roadmap) | ACCEPTED | I102 (contexto fuente única) | Sin efecto directo; ADR-032 re-vinculado a tech-debt en PR-G. |
| DECISION-012 (MQTT canal canónico) | ACCEPTED | (indirecto: I055/I056/I057) | Sin impacto directo; ThingSpeak fuera (I51/I23 SUPERSEDED). |
| DECISION-006 (broker TLS) | ACCEPTED | I65 (contexto) | Broker TLS ya activo (I15/I074 DONE); provisioning en contenedor (PR-B). |

---

## 6. Siguientes pasos

1. Completar los gaps transversales (check 2/5/6) en los 24 ISSUEs `READY*` del backlog, siguiendo el patrón de las revisiones de C0/C1/C2/C3 y los campos ya completados.
2. Re-auditar los 24 con los campos completos (esperado: **24/24 READY**).
3. Promover a `READY` únicamente al autorizarse la ejecución del Ciclo 4 (§11 de `phase-13-cycle-4-plan.md`).
4. Registrar la transición formal **I097 → DONE** por fusión con I063 (evidencia §9.8 del backlog).
5. No promover, no codificar, no abrir PRs en esta fase.

---

## 7. Cierre formal

**Fecha:** 2026-08-16.

1. **Auditoría emitida:** 25 ISSUEs del Ciclo 4 auditados contra los 9 checks del backlog §1 (24 de implementación + I097 por fusión).
2. **Resultado:** 0/24 con 9/9 hoy; 24/24 con gaps 2/5/6 a completar; 0 bloqueados por decisión pendiente; I097 se cierra por fusión sin DoR de READY.
3. **Ninguna promoción realizada** (0 ISSUEs promovidos a `READY`).
4. **Sin efectos:** sin código, sin PRs, sin alterar DECISION-011 ni D11.
5. **Condición:** la ejecución del Ciclo 4 requiere completar los campos señalados y la autorización del usuario (`phase-13-cycle-4-plan.md` §11).
