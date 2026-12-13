# Fase 5 — Gates de Madurez — Mush2

**Fecha:** 2026-08-08
**Línea base:** `develop` @ `dcbc8fa` (v1.8.4) · `main` @ `f0edde4` (v1.8.2)
**Orquestador:** `docs/project/engineering-execution-plan.md` — Fase 5 (gates de madurez)
**Fuentes trazadas:**
- **Backlog maestro** → `docs/project/engineering-backlog.md` (§3 programas: Exit Gates y Métricas)
- **Roadmap-V2** → `ultimate-roadmap2.md` (§9 DoD Programas 1–2; criterios de salida por programa)
- **Fase 0** → `docs/project/baseline-snapshot-001.md` (línea base de madurez)
- **Fase 2** → `docs/project/phase-2-hierarchy.md` (asignación de ISSUEs por programa)
- **Fase 4** → `docs/project/phase-4-execution-order.md` (orden y ruta crítica)
- **Plan** → Fase 5 y §Fase 8 (dashboard ejecutivo)

**Método:** extracción y reconciliación de los Exit Gates y métricas definidos en el backlog §3 contra el resumen del plan (Fase 5) y los criterios de salida de Roadmap-V2; auditoría de verificabilidad de cada criterio; mapeo Gate → ISSUEs; establecimiento de la línea base de madurez (t=0). Solo documental, sin código.
**Restricciones cumplidas:** sin promociones a `READY`; DECISION-011 `PENDING` y D11 intactas; sin correcciones de deuda estructural.

---

## 1. Resumen ejecutivo

| Indicador | Resultado |
|---|---|
| Programas con Exit Gate definido | **11/11** (backlog §3, consistente con plan Fase 5) |
| Exit Gates operacionalizados con métricas | **11/11** |
| Criterios de gate evaluables como objetivos | **11/11** (0 subjetivos sin operacionalización) (§3) |
| Programas que cumplen su Exit Gate hoy (t=0) | **0/11** (§7) |
| ISSUEs en `BACKLOG` (evidencia de gate pendiente) | **110/110** |
| Gates bloqueados por decisión pendiente | **1** (P1 → ISSUE-070/071, DECISION-011) |
| Métricas transversales | **5** (DoD cobertura, secretos, contratos, CI, ADR) (§5) |

**Conclusión general:** los 11 Exit Gates del backlog §3 son **verificables** (todo criterio tiene un check objetivo: CI, tests, scanning, git, cobertura), están **reconciliados** con el resumen del plan (Fase 5) y con los criterios de salida de Roadmap-V2, y su cumplimiento se mide desde la evidencia del backlog y del repo (no por estimaciones). A t=0 ningún gate está cumplido (0 ISSUEs `DONE`); la línea base queda registrada para la Fase 8 (dashboard ejecutivo).

---

## 2. Exit Gates por programa (fuente: backlog §3, reconciliado con plan Fase 5)

| Prog | Exit Gate (backlog §3) | Métricas (backlog §3) |
|---|---|---|
| **P1** Seguridad | pentest/auto-revisión sin: credenciales por defecto, endpoints sensibles anónimos, IDOR demostrable, secretos en repo/proceso, tráfico de control en claro (más: ausencia de DR) | 14 P0 cerrados; secretos en repo = 0; endpoints anónimos = 0; backups restaurables verificados |
| **P2** Testing | `pnpm test` en raíz corre todas las suites; todo fix P0 del P1 con test de regresión en el mismo PR | suites en CI = 100 %; autorización negativa verde; frontend vitest en CI; `pnpm audit` 0 high |
| **P3** Arquitectura | ningún ADR "Aceptado" sin implementación o nota de supersesión; matriz y contratos reflejan el repo | ADR con implementación/nota = 100 %; contratos sincronizados = 100 %; rutas de matriz correctas |
| **P4** Backend | mutaciones con propiedad verificada; cascadas transaccionales; sin secretos en claro | cascada delete probada; watchdog cableado; cuotas monótonas; secretos cifrados; WS autenticado |
| **P5** Frontend | SSE singleton autenticado; RBAC UI; 404 real; lint/typecheck en CI | EventSource = 1/pestaña; 0 llamadas raw; a11y diálogos; CI con lint/typecheck |
| **P6** Firmware | OTA TLS+hash; SSR gate por estado; watchdog 9 tasks; mutex; tests nativos ≥60 % en módulos críticos | módulos críticos ≥60 %; tasks con watchdog = 9; mutex por recurso; reboot count reseteado |
| **P7** Observabilidad | healthchecks diferenciados; métricas; correlation ID | `/health`, `/ready`, `/live` responden; healthcheck en contenedor; correlation ID end-to-end |
| **P8** Infra/Release | tags + merge a `main`; deploy automático; versiones unificadas | HEAD con tag; `main` == release; deploy en push a `main`/tag; PG16/Node 22 en CI/Docker/docs |
| **P9** Performance | `limit` acotado; sin N+1; índices; bundle dividido | `limit` máx = 100; N+1 = 0; índices en filtros; bundle por ruta |
| **P10** DX | architecture tests; coverage/lint gates; scripts monorepo | architecture tests en CI; coverage gates; `test`/`lint` en raíz |
| **P11** Reliability (cadencia) | backup restaurado y verificado mensualmente; runbook ejecutado en incidente real; canary OTA disponible | últimos 3 restores verificados; runbooks probados; `tech-debt.md` sin stale |

**Reconciliación:** el resumen del plan (Fase 5) es una sinopsis de los Exit Gates del backlog §3. Verificada 1:1 (P1 incluye además "ausencia de DR" y P11 incluye canary + tech-debt como criterio de cadencia). Sin contradicciones.

---

## 3. Auditoría de verificabilidad

Cada criterio de gate se evalúa como **objetivo** si existe un check concreto y reproducible (CI, tests, scanning, git, cobertura, restauración). Resultado: **11/11 gates operacionalizables**; ningún criterio queda subjetivo sin método de comprobación.

| Prog | Criterio → check objetivo |
|---|---|
| P1 | credenciales por defecto → grep/scanning de `seed.js`/`config.h`; endpoints anónimos → suite autorización negativa (I106) verde; IDOR → tests IDOR + guard de propiedad; secretos → secret-scanning CI + revisión env/argv; tráfico claro → TLS 8883 activo (I15/I65); DR → restore verificado (I70) |
| P2 | `pnpm test` raíz → job de CI ejecutando el script `test` (I66); regresión en PR → gate de revisión (verde→rojo→verde); `pnpm audit 0 high` → job CI |
| P3 | ADR sin implementar = 0 → ADR checker (inventario ADR-001…033 + nota de supersesión); contratos/matriz vs repo → regeneración desde código (I89/I90/I100) |
| P4 | propiedad de mutaciones → authz centralizada (P1) + tests; cascadas → test de cascada delete (I6); secretos en claro → encryption (I11/I20) + scan |
| P5 | SSE singleton autenticado → test (I33) + `/events` auth (I14); RBAC UI → tests (I30/I31); 404 real → test de ruta (I41); lint/typecheck → job CI |
| P6 | OTA TLS+hash → code review + test (I52); SSR gate → test de state machine (I54); watchdog 9 → registro TWDT (I55); mutex → revisión (I56); cobertura nativa ≥60 % → reporte de cobertura (I105) |
| P7 | `/health`/`/ready`/`/live` → smoke test (I69); métricas → endpoint o métrica publicada; correlation ID → test end-to-end |
| P8 | tag + merge a main → `git tag`/`git log`; deploy automático → job CI de deploy (I67); versiones → `version-manifest` (I63/I64) |
| P9 | `limit` ≤ 100 → test/audit (I18); N+1 = 0 → auditoría de queries (I14); índices → migraciones; bundle dividido → build report (I37) |
| P10 | architecture tests → job CI; coverage/lint gates → job CI; scripts monorepo → `package.json`/`pnpm` |
| P11 | restore mensual → log de restauración (I70); runbook ejecutado → registro de incidente; canary OTA → feature desplegada |

**Nota operacional (no corrección):** P1 usa el término "pentest/auto-revisión". Su verificabilidad se logra por la **enumeración de negaciones** (cada una objetiva); el pentest en sí es opcional si la auto-revisión automatizada las cubre. P11 es un gate de **cadencia** (programa continuo), no de fin puntual.

---

## 4. Mapeo Gate → ISSUEs

La evidencia de cada gate se construye con los ISSUEs primarios del programa (backlog §4) más los transversales. Programas sin ISSUE primario (P9, P11 parcial) se cubren con ISSUEs de otros programas y con las iniciativas roadmap correspondientes (sin crear ISSUEs en esta fase).

| Prog | ISSUEs primarios | Cobertura del gate | Notas de evidencia |
|---|---|---|---|
| P1 | 28 (I1 I2 I3 I4 I5 I15 I16 I17 I19 I24 I27 I29 I30 I31 I50 I51 I59 I60 I61 I65 I68 I70 I71 I72 I74 I75 I84 I104) | todas las componentes del gate | ISSUE-070/071 bloqueados por DECISION-011 |
| P2 | 11 (I12 I40 I66 I76 I80 I105 I106 I107 I108 I109 I110) | `pnpm test` raíz + regresión P0 | I66/INF-007 es el habilitador raíz (ruta crítica) |
| P3 | 10 (I22 I85 I86 I87 I89 I90 I95 I100 I101 I103) | ADR checker + matriz/contratos | requiere regeneración desde código |
| P4 | 15 (I6 I7 I8 I9 I10 I11 I13 I14 I18 I20 I21 I23 I25 I26 I28) | integridad/resiliencia/secretos | depende de P1.2/P3.4 (Fase 4) |
| P5 | 17 (I32…I49) | SSE/RBAC/404/lint | depende de P1.10 (sesión) y P4.5 (/events) |
| P6 | 7 (I52 I53 I54 I55 I56 I57 I58) | OTA/safety/watchdog/mutex/tests | I105 (P2) habilita tests nativos |
| P7 | 1 (I69) | healthchecks | métricas (P7.2) y correlation ID (P7.3) sin ISSUE primario → iniciativas roadmap |
| P8 | 16 (I62 I63 I64 I67 I73 I77 I78 I79 I81 I82 I83 I93 I96 I97 I98 I99) | tags/release/deploy/versiones | I62/I67/I82 en el SCC D11 |
| P9 | 0 (secundarios: I26, I37) | limit/N+1/índices/bundle | se cubre con ISSUEs de P4 (I18/I14/I26) y P5 (I37) |
| P10 | 4 (I88 I91 I92 I94) | docs de arquitectura | architecture tests (10.1) y scripts (10.3) sin ISSUE primario |
| P11 | 1 (I102) | cadencia DR/runbooks/canary | requiere I70 (P1), I67/I62 (P8), broker (I65) |

---

## 5. Métricas transversales (DoD y plan Fase 5)

Se aplican a todo cambio (backlog §2 / `definition-of-done.md`):

1. **Cobertura mínima por tipo de cambio:** Fix 80 %, Security 100 % (test en el mismo PR).
2. **Secretos eliminados:** sin secretos nuevos en el árbol; los existentes migrados a `.env`/NVS (P1/P4).
3. **Contratos sincronizados:** contratos actualizados y versionados en el mismo cambio (P3).
4. **CI verde:** `pnpm test`, lint, build en cada PR (P2/P10).
5. **ADR aprobados:** sin ADR "Aceptado" sin implementación o nota de supersesión (P3).

---

## 6. Procedimiento de verificación de gates (runbook de gate check)

Para declarar un programa finalizado, ejecutar el siguiente check (Fase 5 / Fase 8):

1. **Estado de ISSUEs:** todos los ISSUEs primarios del programa en `DONE` (estado en el backlog). Si hay bloqueos (DECISION-NNN), el gate queda en `PENDING`.
2. **Métricas de gate:** comprobar cada métrica definida en §2 con su evidencia objetiva (§3). Cualquier métrica no comprobable → gate `FAIL`.
3. **Transversales:** verificar las 5 métricas de §5 sobre los cambios del programa.
4. **Ruta crítica:** confirmar que no quedan dependencias sin cerrar en capas inferiores (Fase 4).
5. **Registro:** actualizar el dashboard ejecutivo (Fase 8) y el snapshot comparado contra la Fase 0.
6. **Regla:** un programa se declara finalizado **solo** al cumplir su Exit Gate; ningún criterio subjetivo.

---

## 7. Línea base de madurez (t=0)

| Prog | Gate | Estado (t=0) | Bloqueador |
|---|---|---|---|
| P1 Seguridad | Exit Gate P1 | ⛔ NO cumplido | 14 P0 abiertos; ISSUE-070/071 (DECISION-011) |
| P2 Testing | Exit Gate P2 | ⛔ NO cumplido | I66/INF-007 sin script `test`; suites no en CI |
| P3 Arquitectura | Exit Gate P3 | ⛔ NO cumplido | ADR sin implementar (DOC-001/002/003) |
| P4 Backend | Exit Gate P4 | ⛔ NO cumplido | ISSUEs P4 en BACKLOG |
| P5 Frontend | Exit Gate P5 | ⛔ NO cumplido | FE-001/002 P0 abiertos |
| P6 Firmware | Exit Gate P6 | ⛔ NO cumplido | FW-001/002; sin tests nativos |
| P7 Observabilidad | Exit Gate P7 | ⛔ NO cumplido | sin ISSUEs primarios suficientes |
| P8 Infra/Release | Exit Gate P8 | ⛔ NO cumplido | deploy manual; sin tags recientes (INF-003) |
| P9 Performance | Exit Gate P9 | ⛔ NO cumplido | sin ISSUEs primarios (cobertura secundaria) |
| P10 DX | Exit Gate P10 | ⛔ NO cumplido | sin tooling |
| P11 Reliability | Exit Gate P11 (cadencia) | ⛔ NO cumplido | sin backups verificados |

**Resultado:** 0/11 gates cumplidos a t=0; 110/110 ISSUEs en `BACKLOG`. Coherente con la Fase 0 (madurez inicial Baja/Media por área) y con el dashboard inicial del plan (Fase 8). Esta línea base será re-computada por el dashboard tras cada ciclo.

---

## 8. Hallazgos de la fase (sin corrección)

### F5-1 — P9 y P11 sin ISSUEs primarios suficientes
P9 (Performance) no tiene ISSUE primario (cobertura secundaria I26/I37) y P11 tiene 1 solo (I102); sus gates se evidencian con ISSUEs de P4/P5 y con iniciativas roadmap (P9.1–9.5, P11.x). Deuda conocida (Fase 2, F2-3/F2-6); **no se crean ISSUEs** en esta fase.

### F5-2 — P1 gate con bloqueo de decisión
El gate de P1 no puede cumplirse mientras ISSUE-070/071 sigan bloqueados por DECISION-011 (costo/negocio). El gate queda `PENDING` (no `FAIL`) hasta la resolución explícita. DECISION-011 se mantiene intacta.

### F5-3 — Verificabilidad formal
La verificabilidad de los 11 gates queda acreditada en §3. Ninguna corrección requerida; los términos "pentest" (P1) y "cadencia" (P11) se operacionalizan por enumeración de checks y por periodicidad, respectivamente.

---

## 9. Cierre formal de Fase 5

**Fecha de cierre:** 2026-08-08.

La Fase 5 del Engineering Execution Plan **queda cerrada con éxito**:

1. **Gates reconciliados:** 11/11 Exit Gates del backlog §3 idénticos en contenido al resumen del plan (Fase 5) y a los criterios de salida de Roadmap-V2.
2. **Verificabilidad acreditada:** 11/11 gates con check objetivo para cada criterio (CI, tests, scanning, git, cobertura, restauración); 0 criterios subjetivos sin método.
3. **Mapeo a evidencia:** cada gate se asocia a sus ISSUEs primarios y transversales; P9/P11 con cobertura documentada (F5-1).
4. **Línea base registrada:** 0/11 gates cumplidos a t=0, 110/110 ISSUEs en `BACKLOG`, bloqueador único P1=DECISION-011.
5. **Procedimiento definido:** runbook de gate check (§6) para la Fase 8 (dashboard ejecutivo) y ciclos futuros.
6. **Sin efectos de código ni de backlog:** sin promociones, sin correcciones, DECISION-011 y D11 intactas.

**Próxima fase sugerida (no iniciada):** Fase 6 — Procedimiento ISSUE (aplicación del flujo de `Actual-ISSUE.md` a la ejecución).
