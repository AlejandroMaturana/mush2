# Fase 4 — Orden de Ejecución — Mush2

**Fecha:** 2026-08-08
**Línea base:** `develop` @ `dcbc8fa` (v1.8.4) · `main` @ `f0edde4` (v1.8.2)
**Orquestador:** `docs/project/engineering-execution-plan.md` — Fase 4 (orden de ejecución)
**Fuentes trazadas:**
- **Backlog maestro** → `docs/project/engineering-backlog.md` (110 ISSUEs, 92 aristas de dependencia)
- **Roadmap-V2** → `ultimate-roadmap2.md` (§7 secuencia crítica; §6 programas/iniciativas)
- **Fase 2** → `docs/project/phase-2-hierarchy.md` (jerarquía validada, D11)
- **Fase 3** → `docs/project/phase-3-backlog-initial.md` (backlog inicial conforme)
- **Ciclo 0** → `docs/project/dor-readiness-review.md` (§9: 15 READY* + 1 BLOQUEADO)
- **Plan** → Fase 4 y Fase 9 (Ciclo 0 definido) del `engineering-execution-plan.md`

**Método:** análisis del grafo de dependencias del backlog (SCC / Tarjan, contracción a DAG, capas de profundidad, ruta crítica) + mapeo a las fases de Roadmap-V2 §7. Verificación automatizada (scripts Node en `C:\Users\manug\AppData\Local\Temp\opencode\fase4-*.js`). Solo documental.
**Restricciones cumplidas:** sin promociones a `READY`; DECISION-011 `PENDING` y D11 intactas; sin corrección de deuda estructural; sin código.

---

## 1. Resumen ejecutivo

| Indicador | Valor |
|---|---|
| ISSUEs ordenados | **110** |
| Aristas de dependencia | **92** |
| Nodos del grafo tras contracción de ciclos (DAG) | **93** |
| Componentes fuertemente conexos | **93** (7 de tamaño >1 = ciclos, todos mapeados a **D11**) |
| Capas de profundidad de dependencia | **9** (L0–L8) |
| Ruta crítica (cadena más larga) | **9 nodos / 16 ISSUEs** (§4) |
| ISSUEs sin dependencias (raíces) | **38** |
| Dependencias cross-fase del roadmap | **3** (§7) |
| Ciclos propuestos | 5 (Ciclo 0 existente + 4 propuestos) (§8) |
| Promociones a `READY` | **0** |

**Conclusión general:** el orden de ejecución se deriva de tres restricciones complementarias: (1) el **grafo de dependencias** del backlog (92 aristas; un ISSUE no puede ejecutarse antes que sus dependencias), (2) la **secuencia crítica de Roadmap-V2 §7** (P0 primero; Programa 1 antes que features), y (3) los **ciclos de trabajo** (Ciclo 0 definido en el plan). La ruta crítica del backlog termina en el **cluster infra/release D11** (seed/sync/backups/release), lo que confirma que la infraestructura P0 es el cuello de botella de secuenciación. No hay bloqueos adicionales a los ya registrados (DECISION-011 → ISSUE-070/071).

---

## 2. Modelo de ordenamiento

### 2.1 Grafo de dependencias

- Nodos: 110 ISSUEs. Aristas: `ISSUE-X → ISSUE-Y` significa "X depende de Y" (92 en total; campo `Dependencias` del backlog).
- **Sin** dependencias dangling ni self-loops (verificado en Fase 2).
- **Ciclos:** 7 componentes de tamaño >1, idénticos a los 13 circuitos ya catalogados en la deuda **D11** (`dor-readiness-review.md` §4):

| SCC (ciclo D11) | ISSUEs | Dominio |
|---|---|---|
| 1 | I1 ⇄ I50 ⇄ I52 ⇄ I59 | Firmware/auth de aprovisionamiento |
| 2 | I106 ⇄ I2 | Suites de autorización (mismo PR) |
| 3 | I12 ⇄ I6 | Contratos/testing |
| 4 | I28 ⇄ I7 | Integridad/resiliencia |
| 5 | I57 ⇄ I55 | Firmware watchdog |
| 6 | I65 ⇄ I74 ⇄ I75 ⇄ I81 | Broker MQTT (TLS/provisioning) |
| 7 | I60 ⇄ I61 ⇄ I68 ⇄ I70 ⇄ I71 ⇄ I67 ⇄ I62 ⇄ I82 | Infra/release (seed, sync, backups, deploy, tags) |

Los ciclos no pueden ordenarse topológicamente de forma estricta: su ejecución requiere un **break planificado** (por qué se mueve primero / se implementa de forma conjunta en un mismo PR de Epic). Se mantienen como deuda D11, sin corregir.

### 2.2 Capas de profundidad (L0–L8)

`capa(N) = longitud de la cadena de dependencias más larga que llega a N` (DAG contraído). Un ISSUE en capa L puede iniciarse cuando sus dependencias directas están listas; la capa indica la **profundidad** de su cadena, no su prioridad.

| Capa | ISSUEs | Programas (primario) |
|---|---|---|
| L0 (63) | I4 I6 I7 I8 I11 I12 I14 I16 I18 I19 I21 I22 I23 I24 I25 I26 I27 I28 I30 I31 I34 I35 I36 I37 I38 I39 I40 I41 I42 I44 I45 I46 I47 I48 I49 I51 I54 I56 I58 I69 I83 I84 I85 I86 I88 I90 I91 I92 I93 I95 I96 I97 I98 I99 I100 I101 I102 I103 I104 I105 I107 I108 I110 | P1:10 P2:6 P3:8 P4:11 P5:14 P6:3 P7:1 P8:6 P10:3 P11:1 |
| L1 (17) | I3 I5 I9 I10 I15 I20 I32 I33 I43 I53 I55 I57 I76 I77 I78 I87 I109 | P1:3 P2:2 P3:1 P4:3 P5:3 P6:3 P8:2 |
| L2 (11) | I1 I2 I13 I29 I50 I52 I59 I63 I80 I89 I106 | P1:5 P2:2 P3:1 P4:1 P6:1 P8:1 |
| L3 (7) | I17 I65 I66 I74 I75 I81 I94 | P1:4 P2:1 P8:1 P10:1 |
| L4 (1) | I79 | P8 |
| L5 (1) | I73 | P8 |
| L6 (1) | I64 | P8 |
| L7 (1) | I72 | P1 |
| L8 (8) | I60 I61 I62 I67 I68 I70 I71 I82 | P1:5 P8:3 |

**Lectura operativa:** los P0 de infraestructura (seed/sync/backups/release) se sitúan en L7–L8 porque **son** el destino final de las cadenas más largas (testing → release → config → seed/sync). Esto **no** los difiere: su prioridad P0 y el Ciclo 0 los colocan primero; la capa solo advierte que no tienen dependencias "aguas arriba" fuera de sus ciclos.

---

## 3. Ruta crítica

Cadena más larga del DAG (scheduling bottleneck; 9 nodos SCC, 16 ISSUEs):

```
I105 (TST-001, tests nativos firmware, P2.4)
  → I109 (TST-005, FE no corre tests en CI, P2.6)
  → I80  (INF-021, frontend en CI solo compila, P2.6)
  → I66  (INF-007, sin script test en raíz, P2.6)
  → I79  (INF-020, imágenes con tags flotantes, P8.3)
  → I73  (INF-014, lockfile no estricto, P8.3)
  → I64  (INF-005, Node 24 CI / 22 Docker, P8.3)
  → I72  (INF-013, JWT_SECRET default conocido, P1.2)
  → [SCC D11] I60/I61/I62/I67/I68/I70/I71/I82 (seed/sync/backups/release)
```

**Interpretación:** la infraestructura de **testing y release** (Programas 2 y 8) es la cadena de dependencia más larga del backlog y termina en la corrección de config/seed (Programa 1). Esto implica que el cierre del Programa 1 (P0) y la habilitación de `pnpm test` en raíz (P2.6/INF-007) desbloquean la mayor parte del grafo. La ruta cruza las fases del roadmap (F0→F1→F2), evidencia de que el orden técnico y el orden de fases no coinciden exactamente (F4-2).

---

## 4. Bandas de fases del roadmap (Roadmap-V2 §7)

Mapeo de ISSUEs a las 4 fases del roadmap por iniciativa (`Ini N.M`):

| Fase roadmap | Criterio (§7) | ISSUEs | Nº |
|---|---|---|---|
| **F0** | P1.1–1.5, 1.8–1.9, 2.1 | I1 I2 I3 I4 I5 I16 I19 I24 I27 I50 I51 I59 I60 I61 I68 I72 I84 I106 | 18 |
| **F1** | P1.6, 1.7, 1.10, 1.11, 2.2–2.5 | I12 I15 I17 I29 I30 I31 I40 I65 I66 I70 I71 I74 I75 I76 I80 I104 I105 I107 I108 I109 I110 | 21 |
| **F2** | P3, P4, P6, P8 | I6 I7 I8 I9 I10 I11 I13 I14 I18 I20 I21 I22 I23 I25 I26 I28 I52 I53 I54 I55 I56 I57 I58 I62 I63 I64 I67 I73 I77 I78 I79 I81 I82 I83 I85 I86 I87 I89 I90 I93 I95 I96 I97 I98 I99 I100 I101 I103 | 48 |
| **F3** | P5, P7, P9, P10, P11 | I32 I33 I34 I35 I36 I37 I38 I39 I41 I42 I43 I44 I45 I46 I47 I48 I49 I69 I88 I91 I92 I94 I102 | 23 |

**Notas de fase:**
- **F0 ∩ Ciclo 0:** 11 de los 16 ISSUEs del Ciclo 0 pertenecen a F0 (I1, I2, I3, I4, I5, I50, I51, I60, I61, I68, I106); los otros 5 (I17, I29, I30, I65, I70) pertenecen a F1 y se adelantaron al Ciclo 0 por ser P0. El plan y el backlog son coherentes en este punto.
- **F0 \ Ciclo 0** (resto P1 P0, pendiente de ciclo posterior): I16 (BE-016), I19 (BE-019), I24 (BE-024), I27 (BE-027), I59 (FW-010), I72 (INF-013), I84 (INF-025).

---

## 5. Cierre de dependencias del Ciclo 0

Verificado: **12/16** ISSUEs del Ciclo 0 tienen todas sus dependencias dentro del propio Ciclo 0. Los 4 con dependencias internas al ciclo:

| Ciclo 0 ISSUE | Dependencias | Resultado |
|---|---|---|
| I4 (BE-004) | I2 (Ciclo 0) | ✅ dentro |
| I5 (BE-005) | I2 (Ciclo 0) | ✅ dentro |
| I29 (FE-001) | I17 (Ciclo 0) | ✅ dentro |
| I30 (FE-002) | I29 (Ciclo 0) | ✅ dentro |
| I68 (INF-009) | I60 (Ciclo 0) | ✅ dentro |
| I106 (TST-002) | I2 (Ciclo 0) | ✅ dentro |
| **I51 (FW-002)** | **I15 (BE-015, fuera del Ciclo 0)** | ⚠️ **dep externa** |

**Única dependencia externa del Ciclo 0:** I51 (FW-002, canal ThingSpeak seguro) depende de I15 (BE-015, MQTT/TLS en claro — Ini 1.6, F1). Correspondencia con la dependencia faltante registrada en Fase 1 §1.4. **Implicación de secuenciación:** I51 puede avanzar parcialmente en el Ciclo 0 (eliminar la clave del query string HTTP), pero su cierre completo (DoD) requiere I15; I15 debe adelantarse al ciclo inmediato posterior (Ciclo 1 propuesto, §8).

---

## 6. Restricciones de ordenamiento

### 6.1 Dependencias cross-fase (3)
ISSUEs cuya dependencia pertenece a una fase posterior del roadmap:

| ISSUE | Fase | Dependencia | Fase de la dep | Nota |
|---|---|---|---|---|
| I51 (FW-002, P1.9, P0) | F0 | I15 (BE-015, P1.6, P1) | F1 | Canal TLS requerido para cierre completo |
| I24 (BE-024, P1.4, P2) | F0 | I15 (BE-015, P1.6, P1) | F1 | Credenciales fuera de argv requieren TLS del broker |
| I84 (INF-025, P1.8, P3) | F0 | I76 (INF-017, P2.6, P3) | F1 | Secretos en CI requieren gates de scanning |

**Acción de secuenciación:** adelantar I15 (BE-015) al ciclo de cierre de F0; las dependencias quedan satisfechas sin violar la regla dura.

### 6.2 Regla de dependencia dura (plan Fase 4 / roadmap §7)
Ningún trabajo de **features** (P5 robustez, P9 performance, P11 reliability continua) entra hasta cerrar el **Programa 1**; los PRs de Programas 1–2 exigen test de regresión en el mismo cambio (DoD). Las bandas F3 (P5/P9/P11) y la parte feature de F2 quedan condicionadas al cierre de P1.

### 6.3 Ciclos D11
Los 7 SCC cíclicos requieren ejecución coordinada en un mismo PR de Epic (o break planificado documentado). No se modifican en esta fase.

---

## 7. Ciclos propuestos de ejecución

Los ciclos son **propuestas de secuenciación** derivadas del modelo (no promueven ISSUEs ni crean definiciones nuevas).

| Ciclo | Contenido | ISSUEs | Base |
|---|---|---|---|
| **Ciclo 0** (existente, plan Fase 9) | 15 READY* + 1 BLOQUEADO | I1 I2 I3 I4 I5 I17 I29 I30 I50 I51 I60 I61 I65 I68 I70 I106 | `dor-readiness-review.md` §9 |
| **Ciclo 1** (propuesto) — Cierre F0 | Resto P1 P0 (F0 \ Ciclo 0) + dep I15 | I16 I19 I24 I27 I59 I72 I84 **+ I15** | F0 band |
| **Ciclo 2** (propuesto) — Fase 1 | F1 band restante | I12 I31 I40 I66 I71 I74 I75 I76 I80 I104 I105 I107 I108 I109 I110 | F1 band \ Ciclo 0 |
| **Ciclo 3** (propuesto) — Fase 2 | P3 contratos, P4 backend, P6 firmware, P8 release | (48 ISSUEs F2, agrupables por programa en sub-ciclos) | F2 band |
| **Ciclo 4** (propuesto) — Fase 3 | P5 frontend, P7 observabilidad, P9 perf, P10 DX, P11 reliability | (23 ISSUEs F3) | F3 band, tras cierre P1 |

**Criterios de partición adicionales (no exhaustivos):**
- Dentro de cada ciclo, ejecutar por **capa** ascendente cuando las dependencias lo exijan (p.ej. I72 antes de I64 antes de I73 antes de I79 antes de I66 — ruta crítica).
- Los ISSUEs de un mismo **Epic** y los **ciclos D11** se implementan en un PR conjunto (gestión de PRs a nivel Epic, plan §10).
- ISSUE-070 (backups) e ISSUE-071 (plan free) permanecen **bloqueados** por DECISION-011 hasta resolución explícita.

---

## 8. Hallazgos de la fase (sin corrección)

### F4-1 — Typo en el plan (Ciclo 0, EPIC-CREDENTIALS)
`engineering-execution-plan.md` Fase 9 lista **`ISSUE-076 (BE-017)`** dentro de EPIC-CREDENTIALS. ISSUE-076 = **INF-017** (CI sin lint/scanning); **BE-017 = ISSUE-017**. El ISSUE correcto del Epic es ISSUE-017. **Desviación documental del plan; no se corrige** (fuera de alcance), se registra para corrección del plan.

### F4-2 — Ruta crítica cruza las fases del roadmap
La cadena más larga atraviesa F0→F1→F2 (testing/release → config → seed/sync). Las capas técnicas no se alinean 1:1 con las bandas de fases; el orden se resuelve con la regla dura (P1 antes de features) y adelantos puntuales (I15), no re-ordenando el roadmap.

### F4-3 — 38 ISSUEs raíz (sin dependencias)
Sin dependencias de entrada: pueden iniciarse en cualquier ciclo (sujeto a prioridad/regla dura). Ninguna corrección requerida.

---

## 9. Cierre formal de Fase 4

**Fecha de cierre:** 2026-08-08.

La Fase 4 del Engineering Execution Plan **queda cerrada con éxito**:

1. **Orden derivado del grafo:** 110 ISSUEs modelados; 92 aristas; 93 nodos DAG; 9 capas (L0–L8); 7 SCC cíclicos = D11.
2. **Ruta crítica identificada:** testing → release/config → seed/sync (16 ISSUEs en cadena), con el cluster infra/release D11 como destino.
3. **Bandas de fases mapeadas:** F0 (18), F1 (21), F2 (48), F3 (23) con su composición de ISSUEs.
4. **Ciclo 0 validado:** 16 ISSUEs; única dependencia externa I51→I15 (plan de desbloqueo: adelantar I15 al Ciclo 1).
5. **Restricciones documentadas:** 3 deps cross-fase, regla dura (P1 antes de features), break planificado D11.
6. **Sin efectos de código ni de backlog:** sin promociones, sin correcciones, DECISION-011 y D11 intactas.

**Próxima fase sugerida (no iniciada):** Fase 5 — Gates de madurez (verificación de Exit Gates por programa sobre la evidencia del backlog).
