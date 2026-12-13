# Fase 7 — Control de cambios — Mush2

**Fecha:** 2026-08-08
**Línea base:** `develop` @ `dcbc8fa` (v1.8.4) · `main` @ `f0deed4` (v1.8.2)
**Orquestador:** `docs/project/engineering-execution-plan.md` — Fase 7 (control de cambios)
**Fuentes trazadas:**
- **Plan** → Fase 7 (tabla de reglas), Fase 6 (procedimiento ISSUE), Sección 10 (gestión de PRs), regla de dependencia dura (§Fase 4)
- **Governance** → `contribution-guide.md`, `decision-tree.md`, `definition-of-done.md`, `branching-strategy.md`, `versioning.md`, `tech-debt.md`
- **Backlog** → §1 DoR, §2 DoD; `docs/project/architecture-decisions-pending.md` (serie DECISION-NNN)
- **Fase 5** → métricas transversales (cobertura, secretos, contratos, CI, ADR)

**Método:** operacionalización de la tabla de reglas de la Fase 7 del plan en una política de control de cambios ejecutable: clasificación por tipo × severidad, flujo de aprobación con gates, autoridad de decisión (ADR/RFC/EDD/DECISION), emergencias, registro y auditoría, e integración con el procedimiento ISSUE de la Fase 6. Solo documental, sin código.
**Restricciones cumplidas:** sin implementación; sin promociones a `READY` fuera de los gates establecidos; DECISION-011 `PENDING`, D11 y deuda existente intactas; las reglas del plan y de governance **no se modifican** (problemas detectados → mejora futura, §11).

---

## 1. Resumen ejecutivo

| Indicador | Resultado |
|---|---|
| Clasificación de cambios | **3 niveles de control** (T0 crítico, T1 normal, T2 ligero) × 9 tipos (§4) |
| Reglas de control operacionalizadas | **9/9** de la tabla Fase 7 del plan (§5) |
| Autoridad de decisión | Orquestador (cambios estructurales) · Reviewer (PR) · Ejecutor; escalado a ADR/RFC/EDD/DECISION (§3, §7) |
| Flujo de aprobación | 6 fases con gates alineados a la Fase 6 (DoR → READY → implementación → DoD/CI → review → merge → registro) (§6) |
| Emergencias | Hotfix desde `main`, tests obligatorios, merge a `develop` (§8) |
| Registro y auditoría | CHANGELOG (componente + raíz) · PR log · `tech-debt.md` · DECISION-NNN (§9) |
| Hallazgos (mejoras futuras, sin modificar) | **4** (F7-1…F7-4) (§11) |

**Conclusión general:** el control de cambios de Mush2 queda definido como política operativa: todo cambio se clasifica, se aprueba por un flujo con gates verificables (DoR/DoD/CI/review), se ejecuta según la Fase 6 y se registra (CHANGELOG, versionado, deuda técnica, decisiones). Las features nuevas permanecen **bloqueadas** hasta cerrar el Programa 1 (regla dura). Ninguna regla del plan ni de governance se altera.

---

## 2. Objetivo y alcance

**Objetivo:** garantizar que ningún cambio entre al sistema sin evaluación de impacto, aprobación, validación y registro; priorizar el hardening del Programa 1 sobre cualquier trabajo de features.

**Alcance (qué controla):**
- Cualquier cambio a `backend/`, `frontend/`, `firmware/`, contratos (API/MQTT/BLE), ADR/DDD/EDD/RFC, CI/CD, configuración de despliegue, documentación operativa y CHANGELOG.
- Cambios introducidos por ISSUEs del backlog (flujo normal) y por emergencias (hotfix).

**Fuera de alcance:** los documentos de planificación (`docs/project/*`) y el backlog se gestionan por el orquestador como parte de las fases (este documento incluido); no pasan por el flujo de PR.

---

## 3. Autoridad y responsabilidades

| Rol | Responsabilidad | Evidencia |
|---|---|---|
| **Orquestador** | Autoriza promociones a `READY` (gates del ciclo), resuelve DECISION-NNN, aprueba cambios estructurales/arquitectónicos, cierra programas (Exit Gate). | Registro DoR / DECISION-NNN / Fase 5 §6 |
| **Reviewer** | Aprueba PRs a nivel Epic contra DoD y `coding-standards.md`; verifica tests, cobertura, secretos y contratos. | Aprobación del PR |
| **Ejecutor** | Toma ISSUEs `READY`, implementa según Fase 6, auto-revisa (DoD). | GitHub Issue + PR |
| **Decision authority (escalado)** | Cambio significativo → **ADR** (decisión tomada) o **RFC** (propuesta abierta); subsistema complejo → **EDD**; decisión con impacto multi-ISSUE → **DECISION-NNN** (registro central). | `decision-tree.md` · `architecture-decisions-pending.md` |

**Regla práctica:** al ser un proyecto de un solo operador, el CCB es **funcional** (Orquestador = usuario): las decisiones se toman en el flujo, pero **siempre quedan registradas** (PR, CHANGELOG, DECISION-NNN, tech-debt). No hay aprobación oral sin rastro.

---

## 4. Clasificación de cambios

Cada cambio se clasifica por **nivel de control** (T0/T1/T2) según severidad e impacto, combinando la tabla de `definition-of-done.md` (tipo × cobertura) y la severidad de `contribution-guide.md`.

| Nivel | Tipo de cambio | Criterio | Control mínimo |
|---|---|---|---|
| **T0 — Crítico** | Security · Protocolo · Contrato · Datos (migración/schema) · Infra prod · P0/P1 | Compromete seguridad, integridad de datos o disponibilidad | Test de regresión **mismo PR** (verde→rojo→verde), cobertura Security 100 % / Fix 80 %, ADR/DECISION si aplica, review, CHANGELOG |
| **T1 — Normal** | Fix · Feature (post-P1) · Refactor con evidencia · Perf · Chore de CI | Cambio de código con impacto medio | DoR/DoD completos, tests, review, CHANGELOG |
| **T2 — Ligero** | Docs-only · Config simple | Sin cambio de lógica | Exención de tests (backlog §2, DoD governance), revisión + CI/build verdes |

**Regla de severidad de entrada (contribution-guide):** un reporte de bug se clasifica Critical/High/Medium/Low; **Critical** exige tratamiento de hotfix o ISSUE T0 inmediato.

---

## 5. Reglas de control por tipo de cambio (plan Fase 7 operacionalizada)

| # | Regla (plan Fase 7) | Operación | Quién verifica |
|---|---|---|---|
| 1 | **Features bloqueadas** | Ninguna feature nueva entra si bloquea o retrasa el hardening del Programa 1. Gate: features solo después del cierre del Exit Gate P1 (Fase 5). | Orquestador |
| 2 | **Cambio arquitectónico** | Requiere **nuevo** ADR antes de implementar; los ADR existentes **no se reescriben** (supersesión explícita). Si la decisión bloquea ISSUEs → DECISION-NNN con estado y opción. | Orquestador / Reviewer |
| 3 | **Cambio de contrato** | Actualizar el contrato + versionar (API `/api/v1`, MQTT/BLE MAJOR/MINOR/PATCH); tests de conformidad **antes y después**; bump MAJOR si el cambio es incompatible. | Reviewer |
| 4 | **Cambio crítico (P0/P1)** | Tests obligatorios **en el mismo PR** (verde→rojo→verde). | Reviewer (gate del PR) |
| 5 | **Refactor** | Solo con evidencia de auditoría (AUD-004/hallazgos); **sin cambio de interfaces**. | Orquestador / Reviewer |
| 6 | **Documentación** | Actualizar contratos, `backend.md`, `frontend.md`, `capability-matrix` **en el mismo cambio que el código** (drift de contratos = hallazgo DOC-005). | Reviewer |
| 7 | **Secretos** | Jamás en código/commits; `.env`/NVS; rotación documentada; sin secretos nuevos en el árbol (DoD). | Reviewer + CI (scan) |
| 8 | **Changelog** | Cada cambio con entrada en CHANGELOG del componente **+** raíz (Keep a Changelog). | Reviewer |
| 9 | **Deuda técnica** | Registrar en `tech-debt.md`; re-vincular ADR-032 (DOC-018 → ISSUE-102). | Orquestador |

---

## 6. Flujo de control de cambios (integrado con Fase 6)

El control de cambios se ejerce a través de los gates del procedimiento ISSUE; no es un proceso paralelo.

```
Solicitud/ISSUE
   ↓ 1. Clasificar (T0/T1/T2) y evaluar impacto (archivos, contratos, ADR, DDD)
   ↓ 2. Decidir (Orquestador): aprobar / escalar ADR/RFC/EDD / DECISION-NNN
   ↓ 3. Entrada: DoR 9/9 → READY (solo dentro del gate del ciclo)
   ↓ 4. Ejecución (Fase 6, pasos 1–7): DDD → ADR → EDD/Contracts/Tests → implementación
   ↓ 5. Validación: DoD 9/9 + CI verde (paso 8)
   ↓ 6. Integración: PR a nivel Epic → review → merge (paso 9)
   ↓ 7. Registro: CHANGELOG + versionado SemVer + tech-debt (paso 10)
Cierre
```

**Gates de aprobación explícitos:**
| Gate | Dónde | Criterio de paso |
|---|---|---|
| Gate de entrada | DoR (backlog §1) | 9/9 checks + gate del ciclo |
| Gate de implementación | DoD (backlog §2) | 9/9 checks + CI verde |
| Gate de integración | PR (plan Sección 10) | Review aprobado; sin mezclar dominios no relacionados |
| Gate de registro | versionado | CHANGELOG + `version-packages` + tag |

**Cambio rechazado** → se registra el motivo (PR cerrado sin merge o decisión negativa) y el ISSUE vuelve a `BACKLOG`/`BLOCKED` según proceda. No se reabren cambios sin nueva evaluación.

---

## 7. Cambios arquitectónicos (ADR / RFC / EDD / DECISION-NNN)

- **Regla de no-edición:** un ADR existente **nunca** se edita para cambiar una decisión; se supera explícitamente (registro de supersesión) o se crea un nuevo ADR.
- **Cuándo ADR vs RFC (decision-tree):** cambio significativo (≥2 componentes, seguridad, protocolo o dependencias): si la decisión ya está tomada → **ADR** en `docs/ADR/`; si es propuesta abierta → **RFC** en `docs/RFC/`; subsistema complejo → **EDD** en `docs/EDD/`.
- **DECISION-NNN (registro central):** cuando una decisión bloquea uno o más ISSUEs, se registra en `docs/project/architecture-decisions-pending.md` con estado ∈ {NONE, PENDING, ACCEPTED, REJECTED, SUPERSEDED}. `PENDING` bloquea el check DoR 9 (no `READY`). Caso vivo: **DECISION-011** (infraestructura) → ISSUE-070/071 `BLOCKED`/`BACKLOG`.
- El control de cambios **no resuelve** decisiones pendientes en esta etapa; solo garantiza que ningún ISSUE con `PENDING` avance.

---

## 8. Emergencias y hotfixes

Según `branching-strategy.md` + DoD (hotfixes critical):
- Rama `hotfix/*` desde **`main`** (no desde `develop`), solo bugs críticos en producción.
- **Tests obligatorios** (reproductor + fix); se permite saltar refactor/documentación menor.
- PR a `main` → merge → tag + deploy → **siempre mergear también a `develop`**.
- Todo hotfix genera su ISSUE de seguimiento (o se vincula a uno existente) y su CHANGELOG.

---

## 9. Registro y auditoría de cambios

| Registro | Qué captura | Fuente de verdad |
|---|---|---|
| **CHANGELOG** (componente + raíz) | Entradas por cambio (Added/Fixed/Changed/Removed/Security), Keep a Changelog | `versioning.md` |
| **PR log** | Cambios aprobados, ISSUEs cerrados, revisores | GitHub |
| **`tech-debt.md`** | Deuda registrada con prioridad/severidad/estado; re-vinculada a ISSUEs del backlog (F7-1) | `docs/governance/tech-debt.md` |
| **DECISION-NNN** | Decisiones de arquitectura que bloquean ISSUEs, con estado y opción | `architecture-decisions-pending.md` |
| **Versionado** | Tag SemVer por release; fuente de verdad `package.json` | `versioning.md` |

**Auditoría:** el seguimiento del estado real de los cambios se calcula desde el backlog y el repo (dashboard Fase 8), nunca por estimaciones.

---

## 10. Restricciones de etapa (vigentes)

- Sin promociones a `READY` fuera de los gates establecidos (Ciclo 0: 15 elegibles, ISSUE-070 `BLOCKED`).
- Ninguna feature nueva mientras el Programa 1 no cierre su Exit Gate.
- DECISION-011 `PENDING`, D11 (7 SCC) y deuda documental intactas.
- Procedimiento ISSUE (Fase 6) y governance sin modificar durante la ejecución.

---

## 11. Hallazgos de fase — mejoras futuras (sin modificación)

Conforme a la regla de no-modificación (plan Fase 6/7), los problemas detectados se registran como **mejora futura**; no se modifica ni governance ni el repo en esta fase.

### F7-1 — `tech-debt.md` sin vínculo con el backlog
El registro usa una serie propia `#001…#011` (pooling, rate limit, outliers…) **independiente** de los `ISSUE-NNN` del backlog y de AUD-004; además `Estimación`/`Revisión Última` muestran fechas y prioridades desactualizadas (próxima revisión 2026-07-13). La re-vinculación es parte de ISSUE-102 (DOC-018, ADR-032). Mejora futura.

### F7-2 — Cobertura mínima: dos fuentes con umbrales distintos
`definition-of-done.md` (governance) define cobertura por tipo (Feature 70 %, Fix 80 %, Refactor 70 %, Perf 60 %, Security 100 %); el backlog §2 y el plan (Fase 5 transversal) fijan mínimos Fix 80 %/Security 100 %. Operacionalmente prevalece backlog §2 + plan; la matriz completa de governance aplica al resto de tipos. Sin corrección; se registra la fuente autoritativa en este documento.

### F7-3 — Guía de contribución desincronizada con el repo
`contribution-guide.md` referencia `db:reset`, `test:ui`, `pnpm run lint`, `pnpm run format:check`, `pnpm test` en raíz; verificado: el root `test` es stub (INF-007/I66), backend y frontend **no** tienen scripts `lint`/`format:check`, frontend no tiene `test:ui`, backend no tiene `db:reset`. Mejora futura (sincronizar guía con el repo real al cerrar INF-007/INF-021).

### F7-4 — Proceso formal de control de cambios no documentado en governance
`decision-tree.md` cubre cuándo crear ADR/RFC/EDD, pero no el proceso de aprobación ni la autoridad de cambio; este documento lo define operativamente como CCB funcional. Mejora futura (formalizar en governance si el proyecto crece).

---

## 12. Cierre formal de Fase 7

**Fecha de cierre:** 2026-08-08.

La Fase 7 del Engineering Execution Plan **queda cerrada con éxito**:

1. **Política definida:** control de cambios operativo con clasificación (T0/T1/T2), autoridad, flujo con gates y registro (§2–§9), sin contradecir el plan ni governance.
2. **9/9 reglas de la tabla Fase 7 operacionalizadas** (§5) con quién verifica y qué evidencia.
3. **Integrada al procedimiento ISSUE** (Fase 6): los gates de aprobación son los del flujo ISSUE; no hay proceso paralelo (§6).
4. **Cambios arquitectónicos gobernados:** ADR nuevo/supersesión, RFC/EDD, DECISION-NNN; `PENDING` bloquea `READY` (§7).
5. **Emergencias cubiertas:** hotfix con tests y merge a `develop` (§8).
6. **Hallazgos sin corrección:** F7-1…F7-4 registrados como mejora futura (§11); ni governance, ni backlog, ni procedimiento alterados.
7. **Restricciones de etapa cumplidas:** sin implementación, sin promociones a `READY`, DECISION-011 `PENDING` y D11 intactas.

**Próxima fase sugerida (no iniciada):** Fase 8 — Dashboard ejecutivo (estado calculado de madurez/riesgo/bloqueador), o directamente Fase 9 — Primer ciclo de ejecución, cuando el usuario lo autorice.
