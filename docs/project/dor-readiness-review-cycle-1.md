# DoR Readiness Review — Ciclo 1 (Cierre de banda F0)

**Auditoría de Definition of Ready (DoR) de los ISSUEs del segundo ciclo de ejecución.**

- **Fecha:** 2026-08-10
- **Criterio:** los 9 checks del DoR del backlog (`docs/project/engineering-backlog.md` §1).
- **Alcance:** Ciclo 1 "Cierre de banda F0" (`phase-10-cycle-1-plan.md` §2) = 8 ISSUEs (I15, I16, I19, I24, I27, I59, I72, I84).
- **Resultado general:** **ninguno de los 8 cumple los 9 checks documentalmente hoy**; los checks 2, 3, 4, 5 y 6 están incompletos en los 8 (faltan `Contrato/versión`, labels ADR/DDD, `Riesgos`, `Verificación verde→rojo→verde`). Ningún ISSUE promovido a `READY`.
- **Gaps transversales:** idénticos a los del Ciclo 0 (Revisión 1 de `dor-readiness-review.md` §3) — ver §3 de este documento.
- **Verdict previsto (post-gap):** 5 `READY*` (I16, I19, I24, I27, I72) + 3 `READY*` con plan de desbloqueo cross-ciclo (I15→F1, I59→I50, I84→I76).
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

## 2. Resumen por ISSUE (Ciclo 1)

Leyenda: ✅ cumple · ⚠️ parcial (hay dato, insuficiente) · ❌ no cumple/bloqueado. Estado actual (2026-08-10) **antes de completar los gaps**: checks 1 y 7 cumplidos en los 8; checks 2–6 incompletos en los 8; check 8 con plan de desbloqueo en I15/I59/I84; check 9 cumplido en los 8 (sin DECISION-NNN pendiente asociada a estos ISSUEs).

| ISSUE | Hallazgo | Prio | Decisión | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | Verdict post-gap |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| ISSUE-015 | BE-015 (MQTT claro/ACL) | P1 | NONE | ✅ | ⚠️ | ⚠️ | ⚠️ | ⚠️ | ⚠️ | ✅ | ⚠️ | ✅ | READY* (plan desbloqueo F1: I074/I075) |
| ISSUE-016 | BE-016 (seed admin/admin123) | P1 | NONE | ✅ | ⚠️ | ⚠️ | ⚠️ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* |
| ISSUE-019 | BE-019 (rate limit skip) | P2 | NONE | ✅ | ⚠️ | ⚠️ | ⚠️ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* |
| ISSUE-024 | BE-024 (MQTT pass en argv) | P2 | NONE | ✅ | ⚠️ | ⚠️ | ⚠️ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* |
| ISSUE-027 | BE-027 (err.message filtrado) | P3 | NONE | ✅ | ⚠️ | ⚠️ | ⚠️ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* (residual: middleware global; F10-3) |
| ISSUE-059 | FW-010 (creds MQTT en RAM) | P1 | NONE | ✅ | ⚠️ | ⚠️ | ⚠️ | ⚠️ | ⚠️ | ✅ | ⚠️ | ✅ | READY* (plan desbloqueo I050) |
| ISSUE-072 | INF-013 (JWT_SECRET default) | P2 | NONE | ✅ | ⚠️ | ⚠️ | ⚠️ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | READY* |
| ISSUE-084 | INF-025 (secretos locales) | P3 | NONE | ✅ | ⚠️ | ⚠️ | ⚠️ | ⚠️ | ⚠️ | ✅ | ⚠️ | ✅ | READY* (plan desbloqueo I076) |

**Conteo:** 8 ISSUEs auditados · **0** cumplen los 9 checks documentalmente hoy · **8** con gaps 2–6 · **3** con plan de desbloqueo cross-ciclo (I15, I59, I84) · **0** promovidos a `READY`.

---

## 3. Gaps transversales — a completar (mismo patrón que Ciclo 0, Revisión 2)

| Check | Gap | Resolución requerida por ISSUE |
|---|---|---|
| 2 · Contrato/versión | Ninguno declara la **versión** del contrato afectado ni estado de cambio (compatible/restrictivo). | Añadir campo `Contrato/versión`: I15/I24 → `mqtt-contract` (MQTT 3.1.1; cambio de transporte `mqtts://` — evaluar versión/nota); I59 → `mqtt-contract` + `ble-contract`; resto → N/A con justificación. |
| 3 · ADR evaluado | ADR listado sin etiqueta `REQUIRED`/`INFORMATIVE` ni justificación. | I15 → ADR-023/ADR-028; I16 → ADR-029/DDD-009; I24 → ADR-028; I27 → N/A o ADR de observabilidad; I59 → ADR-028; I72 → ADR-029/ADR-032; I19/I84 → N/A justificado. |
| 4 · DDD evaluado | Sin DDD listado ni `NOT_APPLICABLE` justificado. | Etiquetar DDD o `NOT_APPLICABLE` con justificación (patrón Ciclo 0). |
| 5 · Riesgos | No existe campo `Riesgos` per-issue. | Añadir riesgos concretos + mitigación, incl. riesgo de tránsito (p. ej. I24: password en argv expuesta en `ps` durante la migración; I15: tránsito mqtt→mqtts). |
| 6 · Verificación (verde→rojo→verde) | Ninguno explicita el test que falla primero. | Añadir campo `Verificación`: verde = estado actual verificado (ver §2.1 del plan), rojo = test que falla hoy, verde = tras el fix. |

**Estado de código verificado (2026-08-10) para los "verde" de cada ISSUE:** ver `phase-10-cycle-1-plan.md` §2.1 (referencias exactas: `seed.js:19/54`, `app.js:54-57`, `mosquittoProvisioningService.js:51-55`, `env.js:58/80`, `http_poller.h:78-79`, middleware de error ausente).

---

## 4. Hallazgos de dependencias (Ciclo 1 y adyacentes)

| # | Hallazgo | Detalle | Resolución |
|---|---|---|---|
| C1 | I15 dep cross-ciclo broker | `ISSUE-015 → I065 (IN_PROGRESS), I074/I075 (F1), I050` | Plan de desbloqueo: PR-L con código + cierre diferido a I074/I075 (F1). Verificado en backlog D5 (ya corregido). |
| C2 | I59 dep circular I050/I001 | `ISSUE-059 → I050 (IN_PROGRESS), I001 (DONE)`; I050→I59/I52 (ciclo SCC D11 `1→50→59→1`) | Plan de desbloqueo: I050 avanza vía PR-C (NVS parcial) y se completa en PR-M; **I59 no cierra I50 — I52 (F2) sigue obligatorio** (F10-5). |
| C3 | I84 dep CI gates | `ISSUE-084 → I076 (F1, EPIC-CI-GATES)` | Plan de desbloqueo: avance parcial (NVS + checklist) en PR-M; scanning con I076 (F1). |
| C4 | I27 solape con PR-F #189 | `monitoring.js`/`admin.js` ya genéricos | Re-baseline: residual = middleware global + regresión. No duplicar (F10-3). |
| C5 | I24 dep I15 mismo ciclo | `ISSUE-024 → I001 (DONE), I015 (ciclo)` | Satisfecha: I15 se ejecuta en PR-L (mismo ciclo). |

**Regla de desbloqueo aplicada (Fase 4/6):** un ISSUE con dep cross-ciclo avanza con PR + evidencia del alcance alcanzable; su cierre queda condicionado y documentado (patrón F9-3).

---

## 5. Decisiones que afectan al Ciclo 1

| Decisión | Estado | ISSUEs afectados (Ciclo 1) | Efecto |
|---|---|---|---|
| DECISION-006 (broker TLS) | ACCEPTED | I15, I24 | Habilitada; aplicación vía PR-L/PR-G. |
| DECISION-008 (seed solo dev) | ACCEPTED | I16, I72 | Habilitada; base para I16/I72. |
| DECISION-005 (storage de sesión) | ACCEPTED | — | Sin efecto directo en el ciclo. |
| DECISION-007 (HTTPS ThingSpeak) | ACCEPTED | — | Sin efecto directo en el ciclo. |
| **DECISION-011** (plan de infraestructura) | **PENDING** | I70/I71 (fuera del ciclo) | **No bloquea el Ciclo 1**; mantiene el Exit Gate P1 ⛔ (F10-2). |

---

## 6. Siguientes pasos

1. Completar los gaps transversales (check 2–6) en los 8 ISSUEs del backlog, siguiendo el patrón de la Revisión 2 del Ciclo 0.
2. Re-auditar los 8 con los campos completos (esperado: 5 `READY*` + 3 `READY*` con plan de desbloqueo).
3. Promover a `READY` únicamente al autorizarse la ejecución del Ciclo 1 (§11 de `phase-10-cycle-1-plan.md`).
4. No promover, no codificar, no abrir PRs en esta fase.

---

## 7. Cierre formal

**Fecha:** 2026-08-10.

1. **Auditoría emitida:** 8/8 ISSUEs del Ciclo 1 auditados contra los 9 checks del backlog §1.
2. **Resultado:** 0/8 cumplen 9/9 hoy; 8/8 con gaps 2–6 (transversales); 3/8 con plan de desbloqueo cross-ciclo.
3. **Ninguna promoción realizada** (0 ISSUEs promovidos a `READY`).
4. **Sin efectos:** sin código, sin PRs, sin alterar DECISION-011 ni D11.
5. **Condición:** la ejecución del Ciclo 1 requiere completar los campos señalados y la autorización del usuario (`phase-10-cycle-1-plan.md` §11).
