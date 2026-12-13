# Fase 9 — Primer ciclo de ejecución: Plan del Ciclo 0 "Foundations" — Mush2

**Fecha:** 2026-08-08
**Estado:** **EJECUCIÓN AUTORIZADA — CICLO 0 FOUNDATIONS EN CURSO** (autorización del usuario 2026-08-08; antes: PLANIFICADO — NO INICIADO)
**Línea base t=0:** `docs/project/phase-8-executive-dashboard.md` (110 BACKLOG · 0 DONE · 0/11 gates)
**Orquestador:** `docs/project/engineering-execution-plan.md` — Fase 9 (primer ciclo)
**Fuentes trazadas:**
- **Plan** → Fase 9 (tabla Ciclo 0, Epics del primer ciclo, criterio de salida), Sección 10 (gestión de PRs)
- **DoR Ciclo 0** → `dor-readiness-review.md` §9 (15 READY* + ISSUE-070 BLOCKED, re-auditoría limpia)
- **Fase 4** → `phase-4-execution-order.md` (bandas F0–F3, ruta crítica, deps cross-fase)
- **Fase 6** → `phase-6-issue-procedure.md` (máquina de estados, 10 pasos, plantillas)
- **Fase 7** → `phase-7-change-control.md` (control de cambios, T0/T1/T2)
- **Fase 5** → `phase-5-maturity-gates.md` (runbook de gates, métricas transversales)
- **Backlog** → `engineering-backlog.md` (16 ISSUEs del Ciclo 0: programa, epic, prioridad, decisión, dependencias, DoD)
- **Roadmap-V2** → `ultimate-roadmap2.md` (§7 secuencia crítica, §8 riesgos de transición, §9 DoD)

**Método:** derivación íntegra desde las fuentes vigentes (sin inventar datos): conjunto del Ciclo 0, dependencias verificadas campo a campo, orden operativo por PRs a nivel Epic, reglas de promoción (Fase 6), criterio de salida del plan, proyección objetivo del snapshot y condiciones formales de arranque. Solo documental.

**Restricciones cumplidas:** sin código; sin PRs; sin promociones a `READY`; sin alterar DECISION-011, D11 ni deuda; la Fase 9 queda **planificada pero no iniciada**.

---

## 1. Objetivo y alcance del Ciclo 0

**Objetivo:** reducción de riesgo, no facilidad (plan §Fase 9). Cerrar los **14 P0** de seguridad/infraestructura y sus habilitadores directos del primer ciclo, dejando una base productiva segura sobre la que ejecutar los ciclos siguientes.

**Alcance (incluye):**
- Cierre de los 14 P0 (seed/sync productivos, authz/IDOR, provisioning, observabilidad, broker, backups, secretos FW/FE, tokens de sesión).
- Suite de autorización negativa (ISSUE-106) **en el mismo PR** de authz (regla dura Roadmap-V2 §9).
- ISSUE-017 (BE-017) adelantado al ciclo como requisito de sesión (prioridad real P1; etiqueta P2 corregida en Fase 1 §7).

**Alcance (no incluye):**
- ISSUE-070 (INF-011 backups): **BLOCKED** por DECISION-011 (se excluye de la ejecución; no se resuelve en esta fase).
- Ciclo 1 (cierre de banda F0: I16/I19/I24/I27/I59/I72/I84 + I15), Fases 1–3 (bandas F1–F3).
- Features nuevas, rediseño visual, migración de infraestructura, tests ampliados (Programa 2).

**No-objetivos:** ningún cambio de código se ejecuta en esta fase; este documento es la autorización futura del Ciclo 0 (§8).

---

## 2. ISSUEs del Ciclo 0 (16) — verificación campo a campo

Fuente: `dor-readiness-review.md` §9 (16 auditados, 15 READY* + 1 BLOCKED) y backlog §4.

| ISSUE | Hallazgo | Programa | Epic | Ini | Prio header | Decisión | Estado DoR |
|---|---|---|---|---|---|---|---|
| I1 | BE-001 | P1 | EPIC-PROVISIONING | 1.4 | P0 | NONE | READY* |
| I2 | BE-002 | P1 | EPIC-AUTHZ | 1.3 | P0 | NONE | READY* |
| I3 | BE-003 | P1 | EPIC-OBSERVABILITY-SECURITY | 1.5 | P0 | NONE | READY* |
| I4 | BE-004 | P1 | EPIC-AUTHZ | 1.3 | P0 | NONE | READY* |
| I5 | BE-005 | P1 | EPIC-AUTHZ | 1.3 | P0 | NONE | READY* |
| I17 | BE-017 | P1 | EPIC-CREDENTIALS | 1.10 | P2 (real P1) | DECISION-005 | READY* |
| I29 | FE-001 | P1 | EPIC-CREDENTIALS | 1.10 | P0 | DECISION-005 | READY* |
| I30 | FE-002 | P1 | EPIC-RBAC-UI | 1.11 | P0 | NONE | READY* |
| I50 | FW-001 | P1 | EPIC-CREDENTIALS | 1.8 | P0 | NONE | READY* |
| I51 | FW-002 | P1 | EPIC-TELEMETRY-CHANNEL | 1.9 | P0 | DECISION-007 | READY* |
| I60 | INF-001 | P1 | EPIC-BOOTSTRAP | 1.1 | P0 | DECISION-008 | READY* |
| I61 | INF-002 | P1 | EPIC-BOOTSTRAP | 1.2 | P0 | DECISION-004 | READY* |
| I65 | INF-006 | P1 | EPIC-BROKER | 1.6 | P0 | DECISION-006 | READY* |
| I68 | INF-009 | P1 | EPIC-BOOTSTRAP | 1.1 | P0 | DECISION-008 | READY* |
| I70 | INF-011 | P1 | EPIC-BACKUP | 1.7 | P0 | **DECISION-011 PENDING** | **BLOCKED** |
| I106 | TST-002 | P2 | EPIC-AUTHZ-NEGATIVE | 2.1 | P1 | NONE | READY* |

**Conteo verificado:** 13 P0 (I1–I5, I29, I30, I50, I51, I60, I61, I65, I68) + 2 P1 (I106, I17 real) + **1 BLOCKED (I70)** = 16.

### 2.1 Dependencias verificadas (campo `Dependencias` del backlog)

| ISSUE | Dependencias (backlog) | Naturaleza |
|---|---|---|
| I1 | I50/I51 (registro FW), I65 (broker) | Cierre requiere broker (I65) + credenciales FW |
| I2 | I106 (TST-002) — **mismo PR** | Hard: suite negativa en el mismo cambio |
| I3 | RBAC funcional (I2/I4/I5) | PR-A primero |
| I4 | I2 (tenant), I106 — **mismo PR** | Hard |
| I5 | I2, I106 — **mismo PR** | Hard |
| I17 | DECISION-005 (ACCEPTED) | Satisfecha (decisión resuelta) |
| I29 | I17 (BE-017), DECISION-005 | Dentro del ciclo (PR-C) |
| I30 | I29 (sesión) | PR-C primero / mismo PR |
| I50 | I59 (FW-010 NVS), I52 (FW-003 OTA TLS) | **Cross-ciclo** (I59 F0 pero no Ciclo 0; I52 F2) → avance parcial, cierre con I59 |
| I51 | DECISION-007 (ACCEPTED); TLS/CA (I15/I75) | **Cross-ciclo** (I15 Ciclo 1) → avance parcial |
| I60 | I61 (sync) | PR-B, I61 antes |
| I61 | DECISION-004 (ACCEPTED); I70 (backup pre-deploy) | Plan de desbloqueo: snapshot manual pre-deploy (documentado en backlog) |
| I65 | DECISION-006 (ACCEPTED); I75 (TLS), I81 (provisioning contenedor) | **Cross-ciclo** (I75 F1, I81 F2) → PR con plan de despliegue; cierre en ciclos siguientes |
| I68 | I60 | PR-B |
| I70 | I71 (plan free) | **BLOCKED** por DECISION-011 PENDING |
| I106 | I2/I4/I5 — **mismo PR** | Hard (PR-A) |

**Regla aplicada (Fase 4/6):** un ISSUE `READY` puede iniciar si sus deps están satisfechas **o** hay plan de desbloqueo; el cierre de ISSUEs con deps cross-ciclo (I50, I51, I65) queda condicionado a ciclos posteriores.

---

## 3. Orden operativo de ejecución — PRs a nivel Epic

PRs propuestos a nivel Epic (plan Sección 10: mismo Epic, contexto compartido, validación conjunta, sin mezclar dominios no relacionados). El plan Fase 9 fija los PRs de EPIC-AUTHZ, EPIC-BOOTSTRAP y EPIC-CREDENTIALS; los restantes se agrupan por Epic con las mismas reglas.

| PR | Epic(s) | ISSUEs | Dominio | Depende de | Resultado esperado |
|---|---|---|---|---|---|
| **PR-A "Authorization Foundation"** | EPIC-AUTHZ + EPIC-AUTHZ-NEGATIVE | I2, I4, I5, **I106** | Backend + Testing | — | Denegación por defecto + suite negativa en CI (plan §Fase 9) |
| **PR-B "Production Bootstrap Hardening"** | EPIC-BOOTSTRAP | I60, I61, I68 | Backend/Infra | — (I61: snapshot pre-deploy manual) | Seed/sync seguros; verde→rojo→verde (plan §Fase 9) |
| **PR-C "Credentials & Session Foundation"** | EPIC-CREDENTIALS + EPIC-RBAC-UI | I50, I29, I17, I30 | Firmware + Frontend + Backend | PR-A (authz para I29/I30); I17↔I29 | Secretos FW en NVS; sin JWT en localStorage; RBAC UI mínimo |
| **PR-D "Telemetry Channel Security"** | EPIC-TELEMETRY-CHANNEL | I51 | Firmware | — | Clave ThingSpeak fuera del árbol (avance parcial; cierre con I15/I75) |
| **PR-E "Provisioning Foundation"** | EPIC-PROVISIONING | I1 | Backend | PR-A, PR-C, PR-G | `/devices/register` autenticado con token de un solo uso |
| **PR-F "Monitoring Security"** | EPIC-OBSERVABILITY-SECURITY | I3 | Backend | PR-A (RBAC) | `/monitoring` solo ADMIN; `/health` público |
| **PR-G "Broker Deployment"** | EPIC-BROKER | I65 | Infra | DECISION-006; I75/I81 (cierre futuro) | PR con plan de despliegue (broker 8883 TLS; cierre en Ciclo 1+) |
| *(sin PR)* | EPIC-BACKUP | I70 | — | — | **BLOCKED** — sin PR en Ciclo 0 (DECISION-011) |

### 3.1 Secuencia sugerida

```
Oleada 1 (independientes, máx paralelismo):
  PR-A (authz + suite negativa) · PR-B (bootstrap) · PR-D (telemetría FW) · PR-G (broker, plan de despliegue)
Oleada 2 (dependen de PR-A):
  PR-C (credenciales/sesión/RBAC) · PR-F (monitoring)
Oleada 3 (dependen de PR-A/C/G):
  PR-E (provisioning)
```

**Reglas de orden:**
- PR-A precede a PR-C/PR-F/PR-E (authz es prerequisito transversal).
- PR-C agrupa I29→I17→I30 (cadena de sesión/RBAC) y I50 (secretos FW); la suite negativa (I106) solo entra con PR-A.
- PR-G produce un PR con plan de despliegue (no despliega en el ciclo; I75/I81 en F1/F2).
- I51 (PR-D) avanza parcialmente; su cierre requiere I15 (BE-015, Ciclo 1) — única dep externa P0→P0 (Fase 4).

---

## 4. Criterios y reglas de promoción de estados

Reglas de la Fase 6 §3, aplicadas al Ciclo 0:

| Transición | Criterio | En el Ciclo 0 |
|---|---|---|
| `BACKLOG → READY` | 9/9 checks DoR (backlog §1) **+ gate del ciclo aprobado** | Los 15 READY* se promueven **solo al autorizarse la ejecución** (§8); I70 **no** (check 9 ✗) |
| `READY → IN_PROGRESS` | GitHub Issue creado (referencia ISSUE-NNN) + ejecutor toma | Al crear cada GitHub Issue del ciclo |
| `IN_PROGRESS → DONE` | 9/9 checks DoD (backlog §2) + CI verde + PR mergeado + versionado | Vía PR-A…PR-G |
| `BACKLOG → BLOCKED` | DECISION-NNN `PENDING` o dep sin desbloqueo | I70 (DECISION-011) |

**Promociones autorizadas:** únicamente los 15 READY* → `READY` al inicio de la ejecución. **Prohibidas:** promociones fuera del ciclo; `IN_PROGRESS → READY`; `DONE → BACKLOG`; avanzar I70.

**BLOCKED (I70):** permanece en `BACKLOG` con bloqueo DECISION-011; su desbloqueo exige resolución explícita de la decisión (registro en `architecture-decisions-pending.md`). No se resuelve en esta fase.

---

## 5. Criterios de verificación y salida del Ciclo 0

Criterio de salida del plan §Fase 9, operacionalizado con evidencia verificable:

| # | Criterio (plan) | Evidencia verificable | ISSUEs |
|---|---|---|---|
| 1 | Los 5 P0 de infraestructura (INF-001/002/006/009/011) tienen **PRs con plan de despliegue** | PR mergeado + plan de despliegue en la descripción (rollback, secretos, migración) | I60, I61, I65, I68; **I70 ⚠ condicionado a DECISION-011** |
| 2 | BE-001…005 con **suite de autorización negativa pasando en CI** | I106 `DONE` + CI verde; tests negativos 401/403 en el mismo PR | I1, I2, I3, I4, I5, I106 |
| 3 | FW-001/002 **sin secretos reales** en el árbol (placeholders + NVS) | Scan del árbol: `config.h`/`thingspeak_client.cpp` sin claves reales | I50, I51 |
| 4 | FE-001/002 **sin JWT en `localStorage`** y con **RBAC UI mínimo** | `AuthProvider.jsx`/`axiosInstance.js` sin `localStorage`; `RequireRole` activo en UI | I29, I30 |
| 5 | **Snapshot del Ciclo 0 comparado contra la Fase 0** | §7 de este documento + re-computo (Fase 8 §8) | global |

**Nota de bloqueo:** el criterio 1 incluye INF-011 (I70), que está `BLOCKED`; su cumplimiento queda **condicionado a la resolución de DECISION-011** (4/5 infra P0 con PR en el ciclo; I70 pendiente). Se registra como hallazgo F9-2.

**Cierre formal del ciclo:** tras el cierre de los 7 PRs y el snapshot comparado, se emite el informe de cierre con el runbook de gates (Fase 5 §6) y el re-computo del dashboard (Fase 8 §8).

---

## 6. Gates y métricas a verificar al cierre

### 6.1 Gates por ISSUE
- **Entrada:** DoR 9/9 (verificado en `dor-readiness-review.md` §9 — re-auditoría limpia para los 15).
- **Salida:** DoD 9/9 (backlog §2) — cobertura Fix 80 % / Security 100 % en el cambio; test de regresión en el mismo PR para P0/P1; contratos/ADRs vía supersesión; CHANGELOG componente + raíz; CI verde; sin secretos nuevos.

### 6.2 Métricas transversales (Fase 5 §5) — objetivo del ciclo
| Métrica | Objetivo Ciclo 0 | Cómo se verifica |
|---|---|---|
| Cobertura mínima (Fix 80 / Security 100) | PRs del ciclo con tests Security 100 % | Cobertura del cambio en CI |
| Secretos eliminados | FW-001/002 sin claves reales; INF-001 sin admin por defecto; FE-001 sin JWT localStorage | Scan + revisión de diff |
| Contratos sincronizados | `api-contract` actualizado (I1/I3), contrato SSE/RBAC | Regeneración/documentación del PR |
| CI verde | Suite negativa (I106) en CI; backend `test:ci` | `ci.yml` / estado del PR |
| ADR aprobados | DECISION-004/005/006/007/008 ACCEPTED ya aplicadas a la ejecución | `architecture-decisions-pending.md` |

### 6.3 Exit Gate P1 (no se alcanza en el ciclo)
El Exit Gate P1 (Fase 5) exige los **14 P0 cerrados**; tras el ciclo quedan cerrados **12** y **I65 `IN_PROGRESS`** (cierre diferido, I75/I81) y **I70 pendiente** (DECISION-011). Por tanto, al cierre del Ciclo 0 el gate P1 permanece **⛔ PENDING** (no FAIL), reflejado en el dashboard (§7).

---

## 7. Snapshot t=0 → post-Ciclo 0 (proyección objetivo)

Proyección basada en el criterio de salida del plan; **no es un resultado medido**. Supuestos: 7 PRs mergeados, 14 ISSUEs `DONE`, I65 en despliegue pendiente (I75/I81), I70 `BLOCKED`.

### 7.1 Avance por programa

| Prog | ISSUEs | DONE t=0 | DONE post-Ciclo 0 (proy.) | Avance | Madurez |
|---|---|---|---|---|---|
| P1 Seguridad | 28 | 0 | **13 DONE** (I1–I5, I17, I29, I30, I50, I51, I60, I61, I68) · **I65 IN_PROGRESS** | 50 % (14/28: 13 DONE + I65 trabajado) | Baja → **Media** |
| P2 Testing | 11 | 0 | **1** (I106) | 9 % | Media (sin cambio) |
| P3–P11 | 71 | 0 | 0 | 0 % | sin cambio |
| **Total** | **110** | **0** | **14 DONE** + 1 IN_PROGRESS (I65) + 1 BLOCKED (I70) | **12.7 %** | — |

> **Nota de consistencia (§7):** el avance global computa únicamente `DONE` → **14/110 = 12.7 %** (P1: 13 + P2: 1, I106). El avance P1 **50 % (14/28)** cuenta I65 como trabajado (su PR con plan de despliegue se entrega en el ciclo), pero su estado permanece `IN_PROGRESS` porque el cierre depende de I75/I81 (F9-3). I70 queda `BLOCKED` por DECISION-011. Estados totales coherentes con §7.3: 94 BACKLOG · 0 READY · 1 IN_PROGRESS (I65) · 14 DONE · 1 BLOCKED (I70) = 110.

### 7.2 Riesgo y bloqueadores por área

| Área | Madurez t=0 → proy. | Riesgo t=0 → proy. | Bloqueador post-Ciclo 0 |
|---|---|---|---|
| Seguridad | Baja → Media | 🔴 Alto → 🟠 Medio | DECISION-011 (I70); BE-014 (N+1/límites) |
| Infraestructura | Baja → Media | 🔴 Alto → 🟠 Medio | DECISION-011 (backups); INF-012 (I71); broker en despliegue (I65→I75/I81) |
| Testing | Media → Media | 🟠 Medio → 🟠 Medio | TST-001 (I105); FE sin tests en CI (I109/INF-021); root `pnpm test` (I66) |
| Backend | Media → Media | 🟠 Medio → 🟡 Bajo-medio | BE-014, BE-019/026/028 (P2/P3 fuera del ciclo) |
| Firmware | Media → Media | 🟠 Medio → 🟡 Bajo-medio | FW-004…007 (reliability, P6); I59/I52 (cierre I50) |
| Frontend | Media-baja → Media | 🟠 Medio → 🟡 Bajo-medio | FE-004 (SSE sin auth, P5) |
| Arquitectura | Media → Media | 🟡 Bajo-medio → 🟡 | DOC-001/002/003, DOC-005, drift contratos (sin ISSUE en el ciclo) |

### 7.3 KPIs transversales

| KPI | t=0 | Post-Ciclo 0 (proy.) |
|---|---|---|
| Estados ISSUEs | 110 BACKLOG · 0 READY · 0 IN_PROGRESS · 0 DONE | 94 BACKLOG · 0 READY · 1 IN_PROGRESS (I65) · **14 DONE** · 1 BLOCKED (I70) |
| Exit Gates | 0/11 | **0/11** (P1 ⛔ PENDING por DECISION-011) |
| Secretos en repo | 14 P0 abiertos | FW-001/002 resueltos; INF-001 resuelto; FE-001 resuelto; **I70/INF-011 pendiente** |
| Suite autorización negativa | inexistente | **En CI** (I106 DONE) |
| Decisiones de arquitectura | 10 ACCEPTED · 1 PENDING | 10 ACCEPTED · **1 PENDING (DECISION-011)** |
| SCC/D11 | 7 | 7 (intacta) |

---

## 8. Condiciones que habilitan formalmente el inicio de la ejecución

El Ciclo 0 **solo** podrá iniciarse cuando se cumplan **todas**:

1. **Autorización explícita:** este documento (o su evolución) aprobado por el usuario como autorización de ejecución del Ciclo 0. — **✅ CUMPLIDA 2026-08-08** (autorización formal: corrección §7.1/§7.3 + §6.3 validada; verificación §1–2 OK; inicio autorizado).
2. **Frontera del ciclo cerrada:** el conjunto de ISSUEs es exactamente los 16 de §2; I70 permanece `BLOCKED` (DECISION-011 sin resolver; no se promueve).
3. **Promoción inicial:** los 15 READY* pasan a `READY` (registro de transición según Fase 6 §10.3) — única promoción autorizada en esta fase.
4. **Procedimiento vigente:** se opera con la Fase 6 (10 pasos, plantillas) y la Fase 7 (control de cambios T0/T1/T2); regla dura verde→rojo→verde para P0/P1.
5. **Baseline congelado:** el snapshot t=0 (Fase 8) es la línea de comparación; el snapshot post-Ciclo 0 (§7) es la proyección objetivo contra la que se medirá el resultado.
6. **Entorno operativo:** rama `develop` actualizada; CI disponible; entorno local de pruebas (backend `test:ci`, frontend `build`, firmware `pio test -e native`).
7. **PRs a nivel Epic:** no se crea un PR por ISSUE; se ejecuta PR-A…PR-G de §3 con la regla de no mezclar dominios no relacionados.

---

## 9. Hallazgos de fase (sin corrección)

### F9-1 — Typos en el plan §Fase 9 (referencias de ISSUEs)
- Línea 420: "con **ISSUE-105** TST-002" → ISSUE-105 es **TST-001** (firmware 1 test file); la suite de autorización negativa es **ISSUE-106 (TST-002)**. El backlog y la DoR lo confirman.
- Línea 427: "**ISSUE-076** (BE-017)" → ISSUE-076 es **INF-017** (CI sin lint); BE-017 es **ISSUE-017** (ya registrado como **F4-1**).
- No cambian el conjunto del Ciclo 0 (16, verificado por DoR §9). Sin corrección; mejora futura.

### F9-2 — Criterio de salida 1 condicionado a DECISION-011
El criterio "5 P0 de infraestructura tienen PRs" incluye INF-011 (I70), que está `BLOCKED`. El ciclo solo puede satisfacer **4/5**; el quinto queda a la resolución de DECISION-011. Se registra para evitar declarar el ciclo cerrado sin aclarar esta condición.

### F9-3 — Avance parcial de ISSUEs con deps cross-ciclo
I50 (requiere I59/I52), I51 (requiere I15/I75) y I65 (requiere I75/I81) no pueden **cerrarse** en el ciclo aunque se trabajen. El criterio de salida distingue "PR con plan de despliegue" (I65) del cierre total; se documenta el avance parcial como `IN_PROGRESS`/cierre diferido.

---

## 10. Cierre formal — planificado, no iniciado

**Fecha:** 2026-08-08.

La Fase 9 queda **planificada y cerrada como entregable documental; la ejecución del Ciclo 0 no se inicia**:

1. **Conjunto definido y verificado:** 16 ISSUEs (13 P0 + 2 P1 + I70 BLOCKED), con programa/epic/prioridad/decisión/dependencias trazados al backlog (§2).
2. **Orden operativo definido:** 7 PRs a nivel Epic con secuencia por oleadas y reglas de dependencia (§3).
3. **Reglas de promoción y BLOCKED aplicadas:** solo 15 READY* promovibles; I70 inamovible (DECISION-011) (§4).
4. **Criterio de salida operacionalizado:** 5 criterios del plan con evidencia verificable y la condición F9-2 (§5).
5. **Gates y métricas de cierre definidos:** DoR/DoD, transversales Fase 5 §5, Exit Gate P1 permanece ⛔ PENDING (§6).
6. **Snapshot proyectado:** Avance 12.7 %, P1 50 % → Media, riesgos a la baja, 0/11 gates, D11 intacta (§7).
7. **Arranque formal condicionado:** 7 condiciones explícitas de §8, con la autorización del usuario como primera.
8. **Sin efectos:** sin código, sin PRs, sin promociones, sin alterar DECISION-011/D11/deuda.

**Estado final de la etapa documental (Fases 0–9):** entregables documentales completos; ningún ISSUE ejecutado. **Próximo paso habilitado (no ejecutado):** autorizar el Ciclo 0 conforme a §8.
