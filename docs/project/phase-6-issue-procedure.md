# Fase 6 — Procedimiento ISSUE — Mush2

**Fecha:** 2026-08-08
**Línea base:** `develop` @ `dcbc8fa` (v1.8.4) · `main` @ `f0deed4` (v1.8.2)
**Orquestador:** `docs/project/engineering-execution-plan.md` — Fase 6 (procedimiento ISSUE)
**Fuentes trazadas:**
- **Actual-ISSUE** → `Actual-ISSUE.md` (flujo ISSUE → análisis de impacto → DDD → ADR → EDD/Contracts/Tests → plan de implementación → GitHub Workflow → implementación → validación → PR → merge → versionado)
- **Plan** → Fase 3 (flujo de estados, template 15 campos), Fase 6 (10 pasos obligatorios), Sección 10 (gestión de PRs), Fase 9 (Ciclo 0)
- **Backlog** → §1 DoR (9 checks), §2 DoD (9 checks + exención docs-only/config)
- **Fase 5** → §6 runbook de verificación de gates
- **Governance** → `docs/governance/branching-strategy.md`, `versioning.md`, `definition-of-done.md`
- **CI real** → `.github/workflows/ci.yml`; **templates** → `.github/ISSUE_TEMPLATE/`

**Método:** definición del procedimiento operativo exacto de ejecución (máquina de estados, pasos por ISSUE, GitHub Workflow, versionado, gates, casos especiales y plantillas), a partir de las fuentes de verdad citadas y del estado real verificado del repo (scripts, CI, templates). Solo documental, sin código.
**Restricciones cumplidas:** sin implementación; sin promociones a `READY` fuera de los gates establecidos (Ciclo 0: 15 elegibles, 1 bloqueado); DECISION-011 `PENDING`, D11 y deuda existente intactas; el procedimiento **no se modifica** (problemas detectados → mejora futura, §11).

---

## 1. Resumen ejecutivo

| Indicador | Resultado |
|---|---|
| Máquina de estados operativa | **5 estados** (BACKLOG, READY, IN_PROGRESS, DONE, BLOCKED) + transiciones autorizadas (§3) |
| Pasos obligatorios por ISSUE | **10** (plan Fase 6, operacionalizados en §4) |
| GitHub Workflow | Issues solo desde READY; PRs a nivel Epic; ramas según branching-strategy (§5) |
| Validación | `pnpm test` raíz + lint + build + CI (transitoria hasta I66/INF-007, F6-1) (§4.8) |
| Versionado | SemVer (`package.json` fuente de verdad) + `version-packages` + tag (§6) |
| Gates | DoR (9 checks) para entrar; DoD (9 checks) para `DONE`; Exit Gate para cerrar programa (§7) |
| Elegibles a `READY` al inicio de ejecución | **15** (Ciclo 0, READY*) + **1 bloqueado** (ISSUE-070, DECISION-011) (§8) |
| Problemas del procedimiento | **5** registrados como mejora futura, sin modificar (§11) |

**Conclusión general:** queda definido el procedimiento operativo exacto que se usará cuando comience la ejecución: un ISSUE avanza solo por transiciones autorizadas con criterios verificables (DoR/DoD), se ejecuta en 10 pasos ordenados (contrato/DDD/ADR antes de implementar), se valida en CI, se integra por PR a nivel Epic y se versiona SemVer. El procedimiento es el del `Actual-ISSUE.md` y el plan (Fase 6), sin modificaciones; los gaps detectados contra el repo real (CI, templates, scripts raíz) se registran como mejoras futuras.

---

## 2. Alcance del procedimiento

**Define:**
- La máquina de estados operativa de un ISSUE y sus transiciones autorizadas.
- Los 10 pasos obligatorios de ejecución por ISSUE (flujo Actual-ISSUE aplicado).
- El GitHub Workflow: creación de Issues, ramas, PRs a nivel Epic, CI, merge y release.
- El versionado SemVer y la validación de gates (DoR/DoD/Exit Gate).
- Los casos especiales (docs-only/config, dependencias, decisiones, SCC) y las plantillas operativas.

**No define (ni modifica):**
- No implementa código; no promueve ISSUEs; no crea GitHub Issues.
- No modifica `Actual-ISSUE.md`, el plan, el backlog, los ADR/DDD, ni los gates de Fase 5.
- **Regla de no-modificación (plan Fase 6):** los problemas detectados en el procedimiento se documentan como **mejora futura** (§11); el procedimiento no se altera durante la ejecución.

---

## 3. Máquina de estados operativa del ISSUE

```
BACKLOG
   ↓  (cumple los 9 checks de DoR, backlog §1) Y (gate del ciclo aprobado)
READY
   ↓  (se crea el GitHub Issue; un ejecutor lo toma)
IN_PROGRESS
   ↓  (cumple los 9 checks de DoD, backlog §2, + CI verde + PR mergeado)
DONE
```

**Estados y criterios de entrada:**

| Estado | Definición | Entra cuando | Evidencia |
|---|---|---|---|
| `BACKLOG` | Elemento del backlog, sin ejecutar | Estado inicial (110/110 hoy) | Backlog (estado del ISSUE) |
| `READY` | Cumple DoR; puede tomarse | 9/9 checks DoR ✓ y gate del ciclo aprobado | Revisión DoR (checklist) + registro del ciclo |
| `IN_PROGRESS` | Tomado por un ejecutor | GitHub Issue creado (referencia ISSUE-NNN) + asignación | GitHub Issue |
| `DONE` | Cumple DoD completo | 9/9 checks DoD ✓, CI verde, PR mergeado, versión actualizada | DoD checklist + PR + tag |
| `BLOCKED` | No puede avanzar; motivo registrado | Decisión `PENDING` (check DoR 9 ✗) o dependencia sin plan de desbloqueo | DECISION-NNN / plan de desbloqueo |

**Transiciones autorizadas:**

| De | A | Criterio | Autoriza |
|---|---|---|---|
| `BACKLOG` | `READY` | 9/9 DoR + gate del ciclo (promoción **solo** dentro de los gates establecidos) | Orquestador (revisión DoR) |
| `READY` | `IN_PROGRESS` | GitHub Issue creado + ejecutor toma | Ejecutor / Orquestador |
| `IN_PROGRESS` | `DONE` | 9/9 DoD + CI verde + PR mergeado + versionado | Reviewer + Orquestador |
| `BACKLOG` | `BLOCKED` | DECISION-NNN `PENDING` o dep sin plan de desbloqueo | Orquestador |
| `BLOCKED` | `READY` | decisión resuelta o plan de desbloqueo validado | Orquestador |
| `BLOCKED` | `BACKLOG` | replanificación explícita | Orquestador |

**Transiciones prohibidas:** `IN_PROGRESS → READY` (una vez tomado, avanza o se devuelve con justificación registrada); `DONE → BACKLOG`; `READY → IN_PROGRESS` sin GitHub Issue; promoción a `READY` con check DoR sin cumplir.

---

## 4. Pasos obligatorios por ISSUE (10, plan Fase 6)

Se aplica **exactamente** el flujo de `Actual-ISSUE.md`. Orden no negociable: primero diseño/contrato/tests, después implementación.

| # | Paso | Qué se hace | Evidencia de cumplimiento | Depende de |
|---|---|---|---|---|
| 1 | **Verificar DoR** | Comprobar los 9 checks del backlog §1 (alcance, contrato/versión, ADR, DDD, riesgos, estrategia de pruebas, archivos, deps o plan de desbloqueo, sin decisión pendiente). | Checklist DoR firmada | — |
| 2 | **Análisis de impacto** | Listar archivos, contratos, ADR y DDD afectados (ya en el ISSUE; confirmar contra el repo). | Sección "Impacto" del GitHub Issue | 1 |
| 3 | **DDD** | Actualizar el modelo de dominio **si aplica**; si no aplica, declararlo. | DDD actualizado o nota "no aplica" | 2 |
| 4 | **ADR** | Si hay decisión arquitectónica → crear **nuevo** ADR. **Nunca** editar un ADR existente sin proceso de supersesión explícito. | Nuevo ADR-NNN / nota de supersesión | 2 |
| 5 | **EDD/Contracts/Tests** | Actualizar diseño, contratos (API/MQTT/BLE versionados) y tests **antes** de implementar (contrato primero). | Contratos versionados + tests definidos | 3,4 |
| 6 | **Plan de implementación + rama** | Desglosar Tasks concretas; crear rama `feature/`, `fix/`, `refactor/`, `docs/`, `test/`, `chore/` desde `develop`. | Rama creada + plan | 5 |
| 7 | **Implementación** | Seguir `docs/governance/definition-of-done.md`; verde→rojo→verde (test de regresión en el mismo PR para P0/P1). | Código + tests del cambio | 6 |
| 8 | **Validación** | `pnpm test` raíz, lint, build, CI (ver nota transitoria F6-1). | CI verde en el PR | 7 |
| 9 | **PR a nivel Epic** | Crear PR (reglas §5.3) → review → merge. | PR revisado y mergeado | 8 |
| 10 | **Versionado** | Actualizar CHANGELOG del componente + raíz; `pnpm version-packages`; tag SemVer. | CHANGELOG + tag vX.Y.Z | 9 |

**Nota transitoria (F6-1):** el paso 8 hoy se valida con lo disponible en el repo: backend `pnpm run test:ci` (jest + vitest cobertura, PG en CI), frontend `pnpm test` + `pnpm build`, firmware `pio test -e native`. El `pnpm test` raíz y el job de lint serán obligatorios en cuanto se cierren ISSUE-066 (INF-007) y los hallazgos de CI (INF-021). Hasta entonces, la validación no bloquea; se registra la carencia como mejora futura (no se modifica el procedimiento).

---

## 5. GitHub Workflow

### 5.1 Creación de GitHub Issues
- Un GitHub Issue se crea **solo** desde `READY` (nunca desde `BACKLOG`).
- Título: `[ISSUE-NNN] <título del backlog>`. Cuerpo: los 15 campos del template (ID, título, programa, epic, hallazgo, objetivo, problema, impacto, archivos, contratos, ADRs, DDDs, dependencias, prioridad, DoD) más `Decisión`/`Estado decisión`.
- Los ISSUEs del backlog **no** son GitHub Issues hasta cumplir DoR (plan Fase 3).
- Nota: hoy no existe un template con esos 15 campos (F6-3); al crear el Issue se pega el cuerpo del ISSUE del backlog. Mejora futura registrada, sin modificar.

### 5.2 Ramas
Según `docs/governance/branching-strategy.md`: `feature/*`, `fix/*`, `refactor/*`, `docs/*`, `test/*`, `chore/*` desde `develop`; `hotfix/*` desde `main` (y siempre mergear también a `develop`). Ejemplos reales esperados del Ciclo 0:
`fix/seed-no-defaults`, `fix/sync-db-no-alter`, `fix/authz-deny-by-default`, `feature/authz-negative-suite`, `fix/firmware-secrets-nvs`, `fix/frontend-session-httpOnly`.

### 5.3 PRs a nivel Epic (plan, Sección 10)
- **No** se crea un PR por cada ISSUE automáticamente.
- Un PR puede cerrar **múltiples ISSUEs** si: pertenecen al mismo Epic, comparten contexto técnico, tienen validación conjunta y **no mezclan dominios no relacionados**.
- **Válido:** `EPIC-AUTHZ` → `PR "Authorization Foundation"` (ISSUE-001/002/004/005 + ISSUE-105 suite negativa en el mismo PR).
- **Inválido:** `PR "General Cleanup"` mezclando Backend + Firmware + Frontend + OTA.

### 5.4 CI (estado real verificado)
`ci.yml` hoy: firmware build + `pio test -e native`; backend `test:ci` (jest + vitest con cobertura, PostgreSQL 18); frontend `build`. **Gaps registrados (F6-2):** el trigger `pull_request` solo cubre `main` (los PRs a `develop`, flujo normal, no corren CI) y no hay job de lint. No se modifica en esta fase; se registra como mejora futura (P2/P8).

### 5.5 Merge y release
- A `develop`: PR + 1 review, squash (rama feature).
- A `main`: solo desde `develop` vía PR, CI verde, merge commit, **tag vX.Y.Z**, deploy automático (P8).
- Hotfix: PR a `main` + merge a `develop`.

---

## 6. Versionado

Según `docs/governance/versioning.md`:
- SemVer por componente (firmware/backend/frontend/protocol); **fuente de verdad** = campo `version` de los `package.json`.
- Flujo: 1) CHANGELOG del componente; 2) `pnpm version-packages` (changeset + `aggregate-changelog.cjs` regenera VERSION files, manifest, `scripts/release.bat`); 3) `scripts/release.bat`; 4) tag `vX.Y.Z`.
- El paso 10 del §4 aplica este flujo a cada ISSUE `DONE`.

---

## 7. Validación de gates

- **Entrada (`BACKLOG → READY`):** 9 checks DoR (backlog §1) + gate del ciclo aprobado. La promoción solo ocurre dentro de los gates establecidos (regla vigente de etapa).
- **Salida (`IN_PROGRESS → DONE`):** 9 checks DoD (backlog §2) + CI verde + PR mergeado + versión actualizada.
- **Cierre de programa:** runbook de gate check de la Fase 5 §6 (todos los ISSUEs del programa `DONE` + métricas del gate verificadas + transversales). Ningún programa se declara finalizado sin su Exit Gate.

---

## 8. Ciclo 0 aplicado (punto de partida de la ejecución)

| Situación | ISSUEs | Acción al iniciar ejecución |
|---|---|---|
| Elegibles a `READY` (READY*, DoR 9/9 documental) | 001, 002, 003, 004, 005, 017, 029, 030, 050, 051, 060, 061, 065, 068, 106 | Promover a `READY` (gate del ciclo), crear GitHub Issues, ejecutar por Epic |
| Bloqueado (DECISION-011 `PENDING`) | 070 (INF-011) | `BLOCKED`; no se promueve hasta resolución |
| Misma decisión (transitivo) | 071 (INF-012) | `BACKLOG`; no se promueve |
| Resto del backlog | 94 ISSUEs | `BACKLOG`; se promueven en ciclos posteriores según Fase 4 (bandas F1–F3) |

**Dependencias cross-fase a respetar (Fase 4):** I51→I15 (avance parcial permitido; cierre requiere I15, Ciclo 1), I24→I15, I84→I76.

---

## 9. Casos especiales y excepciones

| Caso | Regla operativa |
|---|---|
| **docs-only/config** | Exención de DoD (backlog §2): sin tests de regresión, pero revisión + CI/build verdes. Se marca en el ISSUE. |
| **Dependencia no satisfecha** | Check DoR 8: se exige **plan de desbloqueo** documentado (no necesariamente la dep cerrada). |
| **Decisión `PENDING`** | Check DoR 9 ✗ → no `READY`; estado `BLOCKED`; se registra la DECISION-NNN. |
| **SCC/D11 (7 ciclos)** | Preservar (deuda); si se ejecutan ISSUEs dentro de un SCC, hacerlo en un mismo PR de Epic con validación conjunta para no romper el grafo. |
| **ISSUE obsoleto** | `CANCELLED`/`SUPERSEDED` de ISSUE **no definido** en el flujo (F6-4): cualquier descarte exige decisión explícita documentada; no se usa en esta etapa. |
| **Fix P0/P1** | Test de regresión **en el mismo PR** (verde→rojo→verde); regla dura del DoD y Roadmap-V2 §9. |
| **Cambio de contrato** | Contrato primero + versionado (API/MQTT/BLE) + tests de conformidad antes/después (plan Fase 7). |
| **Cambio arquitectónico** | Nuevo ADR antes de implementar; nunca reescribir un ADR existente (supersesión explícita). |

---

## 10. Plantillas operativas

### 10.1 GitHub Issue (cuerpo, desde `READY`)
```
[Título: [ISSUE-NNN] <título>]
- **ID:** ISSUE-NNN
- **Programa:** Pn · **Epic:** EPIC-XXX · **Initiative:** X.Y
- **Hallazgo AUD-004:** H-NNN
- **Objetivo:** …
- **Problema actual:** …
- **Impacto:** …
- **Archivos afectados:** …
- **Contratos afectados / versión:** …
- **ADRs / DDDs:** …
- **Dependencias:** …
- **Prioridad:** P0/P1/P2
- **DoD:** …
- **Decisión / Estado:** DECISION-NNN | NONE / PENDING / ACCEPTED / REJECTED / SUPERSEDED
```

### 10.2 PR a nivel Epic
```
[PR] <Nombre del Epic> — <resumen del cambio>
- ISSUEs que cierra: ISSUE-NNN, ISSUE-NNN (mismo Epic, contexto compartido)
- Dominios tocados: <uno solo>
- Test de regresión verde→rojo→verde: ✓/— (obligatorio en P0/P1)
- Contratos versionados: ✓/—
- CHANGELOG actualizado: ✓/—
- CI verde: ✓/—
```

### 10.3 Log de transición de estado (registro en backlog al ejecutar)
```
ISSUE-NNN | <fecha> | <de> → <a> | Evidencia: <checklist DoR/DoD, PR #, tag, DECISION>
```

### 10.4 Naming (branching-strategy.md)
Ramas: `feature/`, `fix/`, `refactor/`, `docs/`, `test/`, `chore/`, `hotfix/`. Commits: `[type](scope): description` (p.ej. `fix(backend): remove default admin seed`).

---

## 11. Hallazgos de fase — mejoras futuras (sin modificación)

Conforme a la regla de no-modificación del plan (Fase 6), los problemas detectados entre el procedimiento y el repo real se **registran como mejora futura**; no se modifica ni el procedimiento ni el repo en esta fase.

### F6-1 — Validación raíz incompleta
El root `test` de `package.json` es un stub (`echo "Error: no test specified" && exit 1`); no hay job de lint. La validación del paso 8 (§4.8) es transitoria hasta cerrar ISSUE-066 (INF-007) y los hallazgos de CI. Mejora futura trazable al backlog.

### F6-2 — CI no cubre PRs a `develop`
`ci.yml` dispara `pull_request` solo a `main`; los PRs de features (flujo normal a `develop`) no ejecutan CI. Afecta P2 (suites en CI 100 %) y P8. Mejora futura.

### F6-3 — Sin template de GitHub Issue de 15 campos
Los templates existentes son `bug-report.md`, `epic.md`, `feature-story.md`; ninguno coincide con los 15 campos del backlog. Al crear Issues desde `READY` se pega el cuerpo del ISSUE. Mejora futura.

### F6-4 — `CANCELLED`/`SUPERSEDED` de ISSUE sin definir
El flujo BACKLOG→READY→IN_PROGRESS→DONE no contempla descarte de un ISSUE. Cualquier obsoleto requiere decisión explícita documentada. Mejora futura.

### F6-5 — Inconsistencia menor en branching-strategy.md
Protección "mínimo 1 review" vs "mínimo 2 approvals" para merge a `main`. No se modifica (governance existente); mejora futura.

---

## 12. Cierre formal de Fase 6

**Fecha de cierre:** 2026-08-08.

La Fase 6 del Engineering Execution Plan **queda cerrada con éxito**:

1. **Procedimiento definido:** máquina de estados operativa (§3), 10 pasos obligatorios por ISSUE (§4), GitHub Workflow (§5), versionado (§6) y validación de gates (§7), todo trazado a `Actual-ISSUE.md`, al plan (Fase 3/6/Sección 10) y al backlog (§1/§2).
2. **Operativo al momento de ejecutar:** Ciclo 0 con 15 elegibles a `READY` y 1 `BLOCKED` (ISSUE-070, DECISION-011); casos especiales y plantillas listos (§8–§10).
3. **Anclado al repo real:** la validación y el CI se definieron contra el estado verificado del repo (scripts y `ci.yml`); los gaps quedan como mejoras futuras (F6-1…F6-5).
4. **Regla de no-modificación cumplida:** ni el procedimiento, ni el repo, ni el backlog fueron alterados.
5. **Restricciones de etapa cumplidas:** sin implementación, sin promociones a `READY` fuera de los gates establecidos, DECISION-011 `PENDING` y D11 intactas.

**Próxima fase sugerida (no iniciada):** Fase 7 — Control de cambios (reglas operativas sobre features, ADR, contratos, refactors, secretos y changelog), o directamente Fase 9 — Primer ciclo de ejecución, cuando el usuario lo autorice.
