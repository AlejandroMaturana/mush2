# Fase 2 — Estructura Jerárquica y Consolidación Operativa — Mush2

**Fecha:** 2026-08-08
**Línea base:** `develop` @ `dcbc8fa` (v1.8.4) · `main` @ `f0edde4` (v1.8.2)
**Orquestador:** `docs/project/engineering-execution-plan.md` — Fase 2 (estructura jerárquica)
**Fuentes trazadas:**
- **Roadmap-V2** → `ultimate-roadmap2.md` (§6, líneas 951–1153: 11 Programas)
- **Backlog maestro** → `docs/project/engineering-backlog.md` (110 ISSUEs, 53 Epics, 72 Initiatives, 2075 líneas)
- **AUD-004** → `AUDITORIA-TECNICA-2026-08-07.md` (110 hallazgos)
- **Fase 0** → `docs/project/baseline-snapshot-001.md`
- **Fase 1** → `docs/project/phase-1-validation-matrix.md` (reconciliación previa)
- **Ciclo 0** → `docs/project/dor-readiness-review.md` (§9 cierre, habilita Fase 2)
- **Actual-ISSUE** → `Actual-ISSUE.md` (procedimiento de ISSUE)
- **Decisiones** → `docs/project/architecture-decisions-pending.md`

**Método:** análisis documental del backlog maestro (única fuente operacional) + verificación automatizada (scripts Node, `C:\Users\manug\AppData\Local\Temp\opencode\fase2-*.js`). Solo lectura; sin modificar código, contratos, ADR/DDD, infraestructura ni ISSUEs.
**Restricciones cumplidas:** sin promoción de ISSUEs a `READY`; los 110 ISSUEs se conservan; DECISION-011 se mantiene `PENDING`; D11 se conserva como deuda documental; no se inventan jerarquías ni relaciones.

---

## 1. Resumen ejecutivo

| Indicador | Cantidad |
|---|---|
| Programas (Roadmap-V2 §6) | **11** (§3) |
| Epics definidos en backlog §3 | **53** (§3) |
| Initiatives definidas en backlog §3 | **72** (§3) |
| ISSUEs en backlog §4 | **110** (§4) |
| Hallazgos AUD-004 trazados 1:1 | **110** (§5) |
| ISSUEs con metadata jerárquica completa | **110** (§4) |
| ISSUEs sin EPIC (contexto directo a Initiative) | **9** (F2-1) |
| Epics definidos sin ISSUE primario | **11** (F2-2) |
| Initiatives definidas sin ISSUE primario | **18** (F2-3) |
| ISSUEs con anotaciones de metadata | **15** (F2-4) |
| Aristas de dependencia entre ISSUEs | **92** (F2-5) |
| ISSUEs con dependencias cross-programa | **27** (F2-5) |
| Ciclos de dependencia | **13** = deuda **D11** (F2-5) |
| Dependencias dangling / self-loops | **0** (F2-5) |
| Decisiones registradas en backlog | **13** (12 ACCEPTED, 1 PENDING) (§6) |
| Programas sin ISSUE primario | **1** (P9, cobertura secundaria) (F2-6) |

**Conclusión general:** el backlog maestro es **estructuralmente consistente y completo**: los 110 ISSUEs son únicos, todos tienen metadata jerárquica `Programa · Epic · Initiative`, todos trazan biyectivamente a AUD-004, y ninguna dependencia apunta a ISSUEs inexistentes. Las brechas estructurales (9 ISSUEs sin Epic, 11 Epics y 18 Initiatives sin ISSUE primario, 13 ciclos=D11) son **deuda documental conocida y registrada**, no inconsistencias nuevas: se conservan y se difieren a fases de ejecución. No se promueve ningún ISSUE a `READY` en esta fase.

---

## 2. Jerarquía operativa consolidada

Niveles nunca omitidos (backlog §0; `Actual-ISSUE.md`):

```
Roadmap-V2
   ↓
Engineering Execution Plan
   ↓
Engineering Backlog
   ↓
Program   → 11 (Roadmap-V2 §6)
   ↓
Epic      → 53 (backlog §3)
   ↓
Initiative→ 72 (backlog §3)
   ↓
ISSUE     → 110 (backlog §4; cada ISSUE = 1 hallazgo AUD-004)
   ↓
Task      → por ISSUE (campo `Tasks`, backlog §4)
   ↓
DDD / ADR / EDD / Contract → Implementación → Tests → PR (a nivel Epic) → Merge
```

**Trazabilidad (requisito del plan):** cada ISSUE referencia Hallazgo (AUD-004), Programa, Epic, Initiative, Contrato, ADR/DDD y Decisión. Verificada en ambas direcciones (§5).

---

## 3. Inventario de los 11 Programas (Roadmap-V2 §6)

Fuente: `ultimate-roadmap2.md` §6 (líneas 951–1153). Prioridad de programa y asignación primaria de ISSUEs verificadas contra el backlog.

| Prog | Nombre | Prioridad | ISSUEs primarios | ISSUEs secundarios ("también Px.y") | Epics usados | Initiatives usadas |
|---|---|---|---|---|---|---|
| P1 | Seguridad y Corrección de Producción | P0 | **28** | — | — | — |
| P2 | Testing | (P1–P2) | **11** | 105 | — | — |
| P3 | Arquitectura y Contratos | 🟠 | **10** | — | — | — |
| P4 | Backend | 🟠 | **15** | — | — | — |
| P5 | Frontend | 🟠 | **17** | — | — | — |
| P6 | Firmware | 🟠 | **7** | — | — | — |
| P7 | Observabilidad y Reliability | 🟡 | **1** | 21, 28 | — | — |
| P8 | Infraestructura/Release | 🟡 | **16** | — | — | — |
| P9 | Performance | (P9) | **0** | 26, 37 | — | — |
| P10 | DevEx | 🟡 | **4** | — | — | — |
| P11 | Reliabilidad Operacional | 🟢 | **1** | — | — | — |
| **Total** | | | **110** | | | |

**Notas de asignación:**
- Los ISSUEs se asignan por su **Programa primario** en la metadata del backlog (primera línea del bloque del ISSUE).
- Las referencias secundarias `(también Px.y)` indican **multi-contexto** (el ISSUE también contribuye a otra iniciativa), no duplicación: ISSUE-021 → P7.5, ISSUE-028 → P7.5, ISSUE-026 → P9.5, ISSUE-037 → P9.4, ISSUE-105 → P6.7.
- P9 (Performance) no tiene ISSUE primario; su cobertura es secundaria vía ISSUE-026 (P9.5) e ISSUE-037 (P9.4). Ver F2-6.
- ISSUE-084 (P1, EPIC-CREDENTIALS, Ini 1.8) lleva además la anotación `sub-tarea de FW-001; también INF-017`: referencia cross-hallazgo (INF-017), no cross-programa.

---

## 4. Jerarquía validada del backlog

### 4.1 Cobertura de Epics e Initiatives

| Nivel | Definidos (§3) | Referenciados por ISSUE primario | Cobertura |
|---|---|---|---|
| Epic | 53 | 42 | 79 % |
| Initiative | 72 | 54 | 75 % |

- **Initiatives usadas pero NO definidas:** ninguna (todo ISSUE apunta a una Initiative existente).
- **Epics referenciados pero NO definidos:** ninguno.
- **Programas 1–11 representados:** 11/11 (P1–P8, P10, P11 primarios; P9 secundario).

### 4.2 Distribución de ISSUEs por subsistema (AUD-004)

Verificada la biyección ISSUE ↔ hallazgo por título (110/110, sin faltantes ni duplicados):

| Área | Hallazgos | ISSUEs | Rango |
|---|---|---|---|
| BE | 28 | 28 | ISSUE-001…028 |
| FE | 21 | 21 | ISSUE-029…049 |
| FW | 10 | 10 | ISSUE-050…059 |
| INF | 25 | 25 | ISSUE-060…084 |
| DOC | 20 | 20 | ISSUE-085…104 |
| TST | 6 | 6 | ISSUE-105…110 |
| **Total** | **110** | **110** | |

---

## 5. Trazabilidad ISSUE → AUD-004 → Roadmap-V2

Cada ISSUE del backlog incluye en su título el hallazgo `(XXX-NNN)` de AUD-004 y en su metadata la posición jerárquica `Programa N · EPIC-X · Ini N.M`. La verificación automatizada confirma:

- **110/110** ISSUEs con hallazgo en el título.
- **Biyectivo:** ningún hallazgo de AUD-004 sin ISSUE; ningún ISSUE sin hallazgo; ningún hallazgo duplicado.
- **110/110** ISSUEs con metadata jerárquica (los 15 detectados en Fase 1 como "sin metadata" tienen su metadata con anotaciones entre paréntesis; ver F2-4).

Recorridos de trazabilidad verificados:
- **Descendente:** Programa (11) → Epic (53 definidos / 42 con ISSUE) → Initiative (72 definidas / 54 con ISSUE) → ISSUE (110) → Hallazgo AUD-004 (110).
- **Ascendente:** Hallazgo `(XXX-NNN)` → ISSUE único → Initiative → Epic → Programa → Roadmap-V2 §6.

---

## 6. Matriz de decisiones

Fuente: `architecture-decisions-pending.md` + tabla de decisiones del backlog §4. 13 ISSUEs con decisión asociada; 12 `ACCEPTED`, 1 `PENDING`.

| ISSUE | Hallazgo | Decisión | Estado |
|---|---|---|---|
| ISSUE-017 | BE-017 | DECISION-005 | ACCEPTED |
| ISSUE-029 | FE-001 | DECISION-005 | ACCEPTED |
| ISSUE-051 | FW-002 | DECISION-007 | ACCEPTED |
| ISSUE-060 | INF-001 | DECISION-008 | ACCEPTED |
| ISSUE-061 | INF-002 | DECISION-004 | ACCEPTED |
| ISSUE-065 | INF-006 | DECISION-006 | ACCEPTED |
| ISSUE-068 | INF-009 | DECISION-008 | ACCEPTED |
| ISSUE-070 | INF-011 | DECISION-011 | **PENDING** |
| ISSUE-071 | INF-012 | DECISION-011 | **PENDING** |
| ISSUE-074 | INF-015 | DECISION-006 | ACCEPTED |
| ISSUE-085 | DOC-001 | DECISION-002 | ACCEPTED |
| ISSUE-086 | DOC-002 | DECISION-003 | ACCEPTED |
| ISSUE-095 | DOC-011 | DECISION-010 | ACCEPTED |

**Efecto DoR:** un ISSUE con decisión `PENDING` no cumple el check DoR "No requiere decisión pendiente" (backlog §1). ISSUE-070 (INF-011, Ciclo 0) y ISSUE-071 (INF-012) quedan **bloqueados** por DECISION-011; conforme a la regla de Fase 2, DECISION-011 **no se resuelve en esta fase** y los ISSUEs **no se promueven** a `READY`.

---

## 7. Hallazgos estructurales (verificación Fase 2)

### F2-1 — 9 ISSUEs sin Epic (contexto directo a Initiative)

Su metadata es `Programa N · Ini N.M` sin nivel Epic intermedio (cumplen la regla de niveles solo hasta Initiative). Se conservan como están; la agrupación bajo un Epic se decide en fase de ejecución, no aquí.

| ISSUE | Hallazgo | Programa | Initiative |
|---|---|---|---|
| ISSUE-045 | FE-017 | P5 | Ini 5.7 |
| ISSUE-047 | FE-019 | P5 | Ini 5.7 |
| ISSUE-048 | FE-020 | P5 | Ini 5.7 |
| ISSUE-049 | FE-021 | P5 | Ini 5.7 |
| ISSUE-053 | FW-004 | P6 | Ini 6.5 |
| ISSUE-058 | FW-009 | P6 | Ini 6.6 |
| ISSUE-095 | DOC-011 | P3 | Ini 3.8 |
| ISSUE-102 | DOC-018 | P11 | Ini 11.4 |
| ISSUE-103 | DOC-019 | P3 | Ini 3.6 |

### F2-2 — 11 Epics definidos sin ISSUE primario

Definidos en backlog §3 pero sin ISSUE que los referencie como primario. **No son huérfanos de Roadmap-V2** (tienen objetivo, alcance y DoD); simplemente no tienen ISSUE asignado todavía. Se conservan para fases de ejecución.

`EPIC-CANARY`, `EPIC-DR`, `EPIC-EVENTBUS`, `EPIC-INTEGRATION-TESTS`, `EPIC-NATIVE-TESTS`, `EPIC-PERF-BUNDLE`, `EPIC-PERF-QUERIES`, `EPIC-PERF-RATE`, `EPIC-RESILIENCE`, `EPIC-RUNBOOKS`, `EPIC-TOOLING`.

### F2-3 — 18 Initiatives definidas sin ISSUE primario

Definidas en las tablas §3 del backlog, sin ISSUE primario. Incluye las 3 sin evidencia AUD-004 ya identificadas en Fase 1 (P3.5, P7.2, P7.3) y las de P9/P10/P11 sin cobertura directa.

`10.1, 10.2, 10.3, 11.1, 11.2, 11.3, 2.7, 3.5, 6.7, 7.2, 7.3, 7.4, 7.5, 9.1, 9.2, 9.3, 9.4, 9.5`

**Nota:** P7.4, P7.5, 9.x aparecen en metadata como referencias secundarias (`también Px.y`), no como primarias. No se crean ISSUEs en esta fase.

### F2-4 — 15 ISSUEs con anotaciones en metadata

Metadata completa pero con anotaciones entre paréntesis (detectados en Fase 1 como "sin metadata"). Se confirman y se catalogan:

| ISSUE | Anotación | Interpretación |
|---|---|---|
| ISSUE-012 | `(prioridad real P1; etiqueta de roadmap corregida, ver Fase 1 §7)` | prioridad real P1 (etiqueta P2 corregida) |
| ISSUE-019 | `(prioridad real P2; dentro de programa P0)` | prioridad real P2 dentro de programa P0 |
| ISSUE-021 | `(también P7.5)` | multi-contexto con P7.5 |
| ISSUE-026 | `(también P9.5)` | multi-contexto con P9.5 |
| ISSUE-028 | `(también P7.5)` | multi-contexto con P7.5 |
| ISSUE-037 | `(también P9.4)` | multi-contexto con P9.4 |
| ISSUE-084 | `(sub-tarea de FW-001; también INF-017)` | sub-tarea de FW-001; referencia a INF-017 |
| ISSUE-092 | `(asignado; verificar tasks.cpp)` | asignación; verificar en `tasks.cpp` |
| ISSUE-093 | `(asignado; versioning)` | asignación; versioning |
| ISSUE-097 | `(fusionado en ISSUE-063)` | fusionado con ISSUE-063 (INF-004) |
| ISSUE-103 | `(asignado; naming)` | asignación; naming (además sin Epic, F2-1) |
| ISSUE-104 | `(fusionado en ISSUE-065)` | fusionado con ISSUE-065 (INF-006) |
| ISSUE-105 | `(también P6.7)` | multi-contexto con P6.7 |
| ISSUE-109 | `(fusionado con ISSUE-080)` | fusionado con ISSUE-080 (INF-016) |
| ISSUE-110 | `(asignado; gates)` | asignación; gates CI |

### F2-5 — Dependencias (92 aristas)

- **Aristas:** 92 dependencias `ISSUE-X → ISSUE-Y` extraídas del campo `Dependencias` (todas apuntan a ISSUEs existentes → **0 dangling**).
- **Self-loops:** 0.
- **Cross-programa:** 27 ISSUEs dependen de ISSUEs de otro programa (p.ej. ISSUE-002 → ISSUE-106 [P1→P2], ISSUE-006 → ISSUE-012/061 [P4→P2/P1], ISSUE-065 ⇄ ISSUE-081 [P1⇄P8], ISSUE-050 ⇄ ISSUE-052 [P1⇄P6], ISSUE-101 → ISSUE-032 [P3→P5], ISSUE-107 → ISSUE-087 [P2→P3]).
- **Ciclos:** 13 detectados por DFS; **todos** se mapean a la deuda documental **D11** ya registrada en `dor-readiness-review.md` §4 (clusters: release/infra `61→70→71→67→62→82→68→60→61`, broker `65→75→74→65` / `65⇄81`, firmware `1→50→59→1` / `50⇄52`, pares bidireccionales `62⇄82`, `67⇄62`, `70⇄71`, `55⇄57`, `6⇄12`, `7⇄28`, `2⇄106`). **No hay ciclos nuevos** desde el cierre de Ciclo 0. D9/D10 (ya aplicados) no reaparecen. D11 se conserva como deuda (no se corrige en Fase 2).

### F2-6 — P9 (Performance) sin ISSUE primario

Programa 9 no tiene ISSUE primario en el backlog. Su contenido está referenciado de forma secundaria por ISSUE-026 (también P9.5) e ISSUE-037 (también P9.4), y sus initiatives 9.1–9.5 carecen de evidencia AUD-004 directa (coherente con Fase 1 §5). Se mantiene la estructura sin crear ISSUEs.

---

## 8. Estado de los ISSUEs (110) y preservación de DoR/DoD

- **Total:** 110 ISSUEs (IDS 1–110 únicos, sin faltantes ni duplicados).
- **Estado:** todos permanecen en el backlog. **Ninguno** se promueve a `READY` ni se ejecuta en esta fase.
- **Ciclo 0 preservado:** 15/16 ISSUEs `READY*` (elegibles) + ISSUE-070 `BLOCKED` (DECISION-011 PENDING), tal como quedó en `dor-readiness-review.md` §9.
- **DoR/DoD intactos:** la fase no altera definiciones; no se ejecutan tasks ni se cambia la Definition of Done del plan (§9/§10).

---

## 9. Cierre formal de Fase 2

**Fecha de cierre:** 2026-08-08.

La Fase 2 del Engineering Execution Plan **queda cerrada con éxito**:

1. **Inventario verificado:** 11 Programas (Roadmap-V2 §6) → 53 Epics → 72 Initiatives → 110 ISSUEs → 110 hallazgos AUD-004 (biyectivo), 92 aristas de dependencia.
2. **Jerarquía validada:** 110/110 ISSUEs con metadata jerárquica; 9 ISSUEs sin Epic y 11 Epics/18 Initiatives sin ISSUE primario catalogados como brechas estructurales conocidas (F2-1…F2-6); 0 dangling, 0 self-loops, 0 ciclos nuevos.
3. **Decisiones documentadas:** 13 registros; DECISION-011 `PENDING` conservado; ISSUE-070/071 bloqueados por DoR.
4. **Deuda preservada:** D11 (13 ciclos) y las brechas de cobertura (P9, P3.5/P7.2/P7.3) se difieren a fases de ejecución; sin correcciones en Fase 2.
5. **Sin efectos de código:** no se modificaron código, contratos, ADR/DDD, infraestructura ni ISSUEs.

**Próxima fase sugerida (no iniciada):** habilitación y ejecución de ISSUEs `READY*` del Ciclo 0 y del siguiente ciclo, sujeto a resolución de DECISION-011 para ISSUE-070/071.
