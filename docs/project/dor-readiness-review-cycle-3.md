# DoR Readiness Review — Ciclo 3 (Cierre P0 I050 + remediación CI + inicio de banda F2)

**Auditoría de Definition of Ready (DoR) de los ISSUEs del cuarto ciclo de ejecución.**

- **Fecha:** 2026-08-13
- **Estado:** auditoría emitida; **gaps 2/5/6 en los 22 ISSUEs del Ciclo 3** (patrón transversal C0/C1/C2: campos `Contrato/versión`, `Riesgos` y `Verificación verde→rojo→verde` a completar en el backlog). Verdict previsto post-gap: **22/22 READY**. Ningún ISSUE promovido a `READY`.
- **Criterio:** los 9 checks del DoR del backlog (`docs/project/engineering-backlog.md` §1).
- **Alcance:** Ciclo 3 "Cierres P0 (I050) + remediación CI (deuda C2) + inicio de banda F2 (P3/P4/P6)" (`phase-12-cycle-3-plan.md` §2) = **22 ISSUEs de implementación** + 1 cierre de P0 cross-ciclo (I50, operado vía I052) + 1 avance (I65, vía I081) + 1 PR transversal sin ISSUE (PR-C, deuda CI de C2 — fuera del DoR por no tener ISSUE).
- **Resultado general:** **22/22 requieren completar checks 2/5/6** (gaps transversales); **0/22 cumplen 9/9 documentalmente hoy** (ninguno pasó por las auditorías de C0/C1/C2); **0 bloqueados por decisión pendiente** (check 9 ✅ en todos — DECISION-011 no afecta a ningún ISSUE del ciclo, verificado campo a campo).
- **Gaps transversales:** mismos que C0/C1/C2 (faltan `Contrato/versión`, `Riesgos` y `Verificación verde→rojo→verde` per-issue) — ver §3.
- **Verdict previsto (post-gap):** 22 `READY*` → `READY` (tras completar gaps) + registro de transición en el backlog. I50/I65 ya están `IN_PROGRESS` y se operan por evidencia de DoD (§6 del plan).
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

## 2. Resumen por ISSUE (Ciclo 3)

Leyenda: ✅ cumple · ⚠️ parcial (hay dato, insuficiente) · ❌ no cumple/bloqueado. Estado actual (2026-08-13) **antes de completar los gaps**: checks 1, 3, 4, 7, 8 y 9 cumplidos en todos (ADR/DDD ya etiquetados en backlog; deps verificadas en el plan §2.1); checks 2, 5 y 6 parciales en los 22 (campos no completados para ISSUEs que no pasaron por auditorías previas).

| ISSUE | Hallazgo | Prio | Rol | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | Verdict |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| ISSUE-007 | BE-007 (watchdog offline muerto) | P1 | PR-D | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* (ciclo mutuo I7↔I28) |
| ISSUE-010 | BE-010 (retención global) | P1 | PR-D | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* |
| ISSUE-011 | BE-011 (token Telegram en claro) | P1 | PR-G | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* (dep I20 misma PR) |
| ISSUE-013 | BE-013 (WS /ws sin auth) | P1 | PR-E | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* (dep I94 misma PR) |
| ISSUE-014 | BE-014 (N+1 y límites) | P1 | PR-F | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* (I61 DONE → desbloqueado) |
| ISSUE-018 | BE-018 (API keys por petición) | P2 | PR-F | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* |
| ISSUE-020 | BE-020 (AES de JWT_SECRET) | P2 | PR-G | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* (raíz) |
| ISSUE-025 | BE-025 (mass assignment) | P2 | PR-G | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* (I005 DONE) |
| ISSUE-026 | BE-026 (sensorHistory sin límite) | P2 | PR-F | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* |
| ISSUE-028 | BE-028 (timers sin unref/guard) | P3 | PR-D | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* (ciclo mutuo I7↔I28) |
| ISSUE-052 | FW-003 (OTA sin TLS/hash) | P1 | PR-A (cierra I50) | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* (cierre cross-ciclo P0) |
| ISSUE-053 | FW-004 (reboot count) | P1 | PR-H | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* |
| ISSUE-054 | FW-005 (SSR en SAFE/OTA) | P1 | PR-H | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* |
| ISSUE-058 | FW-009 (confirmación OTA WiFi) | P2 | PR-H | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* (dep I53 misma PR) |
| ISSUE-081 | INF-022 (provisioning en imagen prod) | P2 | PR-B (avanza I65) | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* (avance cross-ciclo) |
| ISSUE-085 | DOC-001 (ADR-020 Run vs Cycle) | P1 | PR-I | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* (DECISION-002 ACCEPTED) |
| ISSUE-086 | DOC-002 (ADR-022 HistoryService) | P1 | PR-I | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* (DECISION-003 ACCEPTED) |
| ISSUE-087 | DOC-003 (ADR-021 sub-servicios) | P2 | PR-J | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* (ciclo mutuo I87↔I107; mislabel F12-2) |
| ISSUE-094 | DOC-010 ("28 ADRs" vs 33) | P3 | PR-E | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* (raíz) |
| ISSUE-095 | DOC-011 (roadmap vs milestone) | P2 | PR-I | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* (DECISION-010 ACCEPTED) |
| ISSUE-103 | DOC-019 (webSocketServer mal nombrado) | P3 | PR-E | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* (dep I13 misma PR) |
| ISSUE-107 | TST-003 (DDD no cableado al runtime) | P2 | PR-J | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* (ciclo mutuo I87↔I107) |

**Conteo:** 22 ISSUEs auditados · **0** cumplen 9/9 documentalmente hoy · **22** con gaps 2/5/6 a completar · **0** bloqueados por decisión pendiente (check 9 ✅ en todos) · **0** promovidos a `READY`.

---

## 3. Gaps transversales — a completar (mismo patrón que Ciclo 1/2)

| Check | Gap | Resolución requerida por ISSUE |
|---|---|---|
| 2 · Contrato/versión | Los 22 del ciclo no declaran contrato afectado **ni versión**. | I13/I103 → `api-contract` v1 (WS/SSE, sin cambio de versión wire; auth de handshake); I11/I25 → `api-contract` v1 (payloads/headers sin cambio wire); I10 → `api-contract` v1 (retención, comportamiento); I7 → `mqtt-contract` (estado offline) + `api-contract`; I14/I18/I26 → `api-contract` v1 (límites/rate) o N/A con justificación (comportamiento interno); I52 → `mqtt-contract` (ota/command) sin cambio de versión; I81 → `mqtt-contract` (provisioning); I85 → `api-contract` (CultivationCycle/cycles ya vigente); I94/I95/I86/I87 → N/A (docs) con justificación; I53/I54/I58/I20 → N/A (firmware/backend interno, sin wire). |
| 3 · ADR evaluado | ✅ ya etiquetados en backlog: I7→ADR-025·DDD-008, I11→ADR-033, I13→RFC-0006, I20→—, I25→—, I26→—, I28→—, I52→ADR-014, I53→ADR-025, I54→ADR-010/014, I58→ADR-014, I81→ADR-028, I85→ADR-020, I86→ADR-022, I87→ADR-021, I103→—, I107→ADR-019/021. Verificar etiqueta `REQUIRED`/`INFORMATIVE` al completar (patrón C1). |
| 4 · DDD evaluado | ✅ DDD listados o `NOT_APPLICABLE` justificable (p. ej. I10→DDD-001, I7→DDD-008, I107→ruta runtime real). Etiquetar al completar (patrón C1). |
| 5 · Riesgos | No existe campo `Riesgos` per-issue en los 22. | Añadir riesgos concretos + mitigación, incl. riesgo de tránsito: I52 → firmware en campo con OTA viejo (hash opcional) durante transición; I11 → migración de tokens ya persistidos en claro; I13 → WS sin auth expuesto durante transición (clientes FE en misma PR); I81 → provisioning roto en prod sin rollback de imagen; I7 → watchdog mal cableado que marca offline falsos; I10 → retención por dispositivo que borra datos no auditados; I53 → conteo de reboots erróneo tras OTA; I14 → `limit` nuevo rompe clientes que piden >100 (contrato); I87/I107 → ADR vs runtime divergentes (par mutuo). |
| 6 · Verificación (verde→rojo→verde) | Ninguno de los 22 explicita el test que falla primero. | Añadir campo `Verificación`: verde = estado actual verificado (plan §2.1), rojo = test que falla hoy, verde = tras el fix. Ejemplos verificados: I7 (watchdog nunca invocado — test de scheduler falla), I10 (test de retención mezclada con cutoff global), I13 (handshake sin JWT aceptado hoy), I52 (test nativo que exige `WiFiClientSecure` + hash obligatorio), I53 (test `rebootCount` reset en ST_NORMAL), I81 (provisioning ejecutado en imagen prod falla), I107 (test que cubre la ruta runtime real vs capa TS). |

**Estado de código verificado (2026-08-13) para los "verde" de cada ISSUE:** ver `phase-12-cycle-3-plan.md` §2.1 (referencias exactas: `jobs/offlineWatchdog.js`, `dataRetentionJob.js`, `telegramConfigurationService.js`, `webSocketServer.js:66-68`, `routes/apiKeys.js`, `services/encryption.js`, `phaseEvaluator.js`, `ota_executor.cpp:16`, `state_machine.cpp:134-154`, `main.ino:172-180/300-321`, `env.js:85-89`, README "28 ADRs", `roadmap.md`/`milestone.md`).

---

## 4. Hallazgos de dependencias (Ciclo 3 y adyacentes)

| # | Hallazgo | Detalle | Resolución |
|---|---|---|---|
| C1 | Ciclo mutuo I7 ↔ I28 (D11 (e)) | `I007 → I028`; `I028 → I007 + I010` (I10 raíz, sin deps) | **Misma PR (PR-D)**: I10 primero, luego par mutuo (patrón F11-3/PR-C del C0). |
| C2 | Ciclo mutuo I87 ↔ I107 | `I107 → I087 (P3.3)`; I087 campo dice `ISSUE-089 (TST-003)` — **mislabel** (I089 es DOC-005; TST-003 es I107, F12-2 del plan) | **Misma PR (PR-J)**; la mislabel se documenta sin corrección de backlog en esta fase. |
| C3 | I50 cierre cross-ciclo (F10-5) | `I050 → I059 (DONE, C1) + I052 (C3) + I076 (DONE, C2)` | I052 en **PR-A** → **I50 DONE** por evidencia OTA TLS+hash (§6 del plan). |
| C4 | I65 avance cross-ciclo | `I065 → I081 (C3) + DECISION-011`; I81 → I074 (DONE, C2) | I081 en **PR-B** → I65 avanza; cierre total condicionado a **DECISION-011 (PENDING)**. |
| C5 | I14 desbloqueado | `I014 → I061 (DONE, C0)` — F1 deferral del C2 disuelto (F12-4) | I14 en **PR-F** con dep satisfecha. |
| C6 | Cadenas dentro del ciclo (misma PR) | I11→I20 (PR-G); I13→I94→I103 (PR-E); I58→I53 (PR-H) | Entregadas como cadena cerrada dentro de su PR. |
| C7 | Clúster release D11 → C4 | I62/I67/I82/I69/I78/I77/I96/I98/I93 (release train, SCC) | Diferido a C4 sobre CI verde; D11 intacta (F12-6). |

**Regla de desbloqueo aplicada (Fase 4/6):** un ISSUE con dep cross-ciclo avanza con PR + evidencia del alcance alcanzable; su cierre queda condicionado y documentado (patrón F9-3).

---

## 5. Decisiones que afectan al Ciclo 3

| Decisión | Estado | ISSUEs afectados (Ciclo 3) | Efecto |
|---|---|---|---|
| DECISION-002 (ADR-020 → CultivationCycle) | ACCEPTED | I85 | Habilitada; supersesión de ADR-020 en PR-I. |
| DECISION-003 (ADR-022 reservado) | ACCEPTED | I86 | Habilitada; nota "reservado" en PR-I. |
| DECISION-010 (fuente única roadmap) | ACCEPTED | I95 | Habilitada; nota de fuente única en PR-I. |
| DECISION-012 (MQTT canal canónico) | ACCEPTED | (indirecto: I052, I81) | Sin impacto directo; ThingSpeak fuera (I51/I23 SUPERSEDED). |
| DECISION-005 (storage de sesión) | ACCEPTED | — | Sin efecto directo en el ciclo. |
| DECISION-006 (broker TLS) | ACCEPTED | I81 (contexto) | Broker TLS ya activo (I15/I074 DONE); provisioning en contenedor. |
| **DECISION-011** (plan de infraestructura) | **PENDING** | I70/I71 (fuera del ciclo); I65 (cierre) | **No bloquea el Ciclo 3** (verificado campo a campo); mantiene el Exit Gate P1 ⛔ y difiere el cierre de I65 (F12-7). |

---

## 6. Siguientes pasos

1. Completar los gaps transversales (check 2/5/6) en los 22 ISSUEs `READY*` del backlog, siguiendo el patrón de la Revisión 2 del C0 y los campos ya completados en C1/C2.
2. Re-auditar los 22 con los campos completos (esperado: **22/22 READY**).
3. Promover a `READY` únicamente al autorizarse la ejecución del Ciclo 3 (§11 de `phase-12-cycle-3-plan.md`).
4. No promover, no codificar, no abrir PRs en esta fase.

---

## 7. Cierre formal

**Fecha:** 2026-08-13.

1. **Auditoría emitida:** 22/22 ISSUEs del Ciclo 3 auditados contra los 9 checks del backlog §1.
2. **Resultado:** 0/22 con 9/9 hoy; 22/22 con gaps 2/5/6 a completar; 0 bloqueados por decisión pendiente.
3. **Ninguna promoción realizada** (0 ISSUEs promovidos a `READY`).
4. **Sin efectos:** sin código, sin PRs, sin alterar DECISION-011 ni D11.
5. **Condición:** la ejecución del Ciclo 3 requiere completar los campos señalados y la autorización del usuario (`phase-12-cycle-3-plan.md` §11).
