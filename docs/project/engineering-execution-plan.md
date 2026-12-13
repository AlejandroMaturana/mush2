# Engineering Execution Plan — Mush2

**Orquestador maestro de ejecución técnica.** Convierte la auditoría (AUD-004), el roadmap (Roadmap-V2) y el procedimiento de backlog (Actual-ISSUE) en un sistema ejecutable y verificable.

- **Fecha:** 2026-08-07
- **Línea base:** rama `develop` @ `dcbc8fa` (release v1.8.4) · `main` @ `f0deed4` (v1.8.2)
- **Fuentes:**
  - **AUD-004** → `AUDITORIA-TECNICA-2026-08-07.md` (auditoría integral, 110 hallazgos)
  - **Roadmap-V2** → `ultimate-roadmap2.md` (priorización, Programas 1–11)
  - **Actual-ISSUE** → `Actual-ISSUE.md` (procedimiento de backlog e ISSUE)
- **Backlog maestro:** `docs/project/engineering-backlog.md` (fuente de verdad operacional)
- **Restricciones:** solo lectura del código (verificación `file:line`, sin modificar nada); sin features nuevas; sin borrar documentación; sin reemplazar ADRs existentes; sin refactors sin evidencia; la implementación prevalece sobre la documentación; trazabilidad completa.

---

## Contenido

0. [Fase 0 — Baseline Snapshot](#fase-0--baseline-snapshot)
1. [Fase 1 — Matriz de validación cruzada](#fase-1--matriz-de-validación-cruzada)
2. [Fase 2 — Estructura jerárquica](#fase-2--estructura-jerárquica)
3. [Fase 3 — Backlog inicial](#fase-3--backlog-inicial)
4. [Fase 4 — Orden de ejecución](#fase-4--orden-de-ejecución)
5. [Fase 5 — Gates de madurez](#fase-5--gates-de-madurez)
6. [Fase 6 — Procedimiento ISSUE](#fase-6--procedimiento-issue)
7. [Fase 7 — Control de cambios](#fase-7--control-de-cambios)
8. [Fase 8 — Dashboard ejecutivo](#fase-8--dashboard-ejecutivo)
9. [Fase 9 — Primer ciclo de ejecución](#fase-9--primer-ciclo-de-ejecución)
10. [Gestión de PRs](#gestión-de-prs)
11. [Validación final](#validación-final)

---

## Fase 0 — Baseline Snapshot

> Captura el estado inicial de Mush2 antes del proceso de maduración. **Este snapshot es la línea base para medir progreso.**

### 0.1 Estado de repositorio

| Ítem | Valor |
|---|---|
| Rama actual | `develop` |
| Commit HEAD | `dcbc8fa` (Merge PR #167, telegram-bot-lifecycle-and-subsystem-refactor) |
| Release HEAD | v1.8.4 (`8fbee91`) |
| Rama `main` | `f0deed4` (v1.8.2) |
| Tags existentes | `v1.8.0`, `baseline-green-precleanup` (INF-003: HEAD v1.8.4 sin tag ni merge a `main`) |

### 0.2 Versiones declaradas

| Componente | VERSION file | package.json |
|---|---|---|
| Root | 1.8.4 | 1.8.4 |
| Backend | 1.6.1 | 1.6.1 |
| Frontend | 1.15.3 | 1.15.3 |
| Firmware | 0.23.1 | 0.23.1 |
| Docs | 0.2.3 | 0.2.3 |

**Drift verificado:** `version-manifest.json` reporta backend 1.7.0 vs 1.6.1 (INF-019); README footer "v1.7.22" vs 1.8.4 (DOC-009); CHANGELOG frontend 1.15.2 vs 1.15.3 (DOC-014).

### 0.3 Testing

| Suite | Config | Tests |
|---|---|---|
| Backend legacy | Jest (11 suites) | 139 |
| Backend DDD | Vitest (34 suites) | 358 |
| Frontend | Vitest (7 suites) | 54 |
| Simulator | Jest (2 suites) | 36 |
| Firmware nativo | Unity | 2 |
| **Total** | **55 archivos** | **589** |

- Estado: todos en verde.
- Cobertura declarada por Capability Matrix: "~6 %" / Frontend "0 %" — **falsa** (DOC-005; contradice ~50 archivos de test backend + frontend).

### 0.4 Estado CI/CD

- CI: compila/testea 3 jobs; **sin lint, sin secret-scanning, sin `pnpm audit`** (INF-017); frontend solo compila (no corre vitest, INF-021); sin script `test` en raíz (INF-007); PostgreSQL 18 en CI vs 16 en runtime (INF-004); Node 24 en CI vs 22 en Docker (INF-005); installs sin lockfile estricto (INF-014).
- Deploy: **no existe deploy automático** (INF-008); releases manuales vía `release.bat` (INF-023).

### 0.5 Estructura de módulos

Monorepo `pnpm` workspace:

```
backend/     Express 5 · Sequelize 6 · PostgreSQL · DDD en TS (src/domain|application|control-engine|persistence) + src/services + src/routes
frontend/    React 18 · Vite 6 · Tailwind v4 · features/ · app/providers · shared/
firmware/    ESP32-S3 · PlatformIO · FreeRTOS · tasks · drivers · state machine · OTA v3
simulator/   plataforma de simulación (Jest)
docs/        ADR-001…033 · DDD-001…009 · EDD-001…008 · RFC-0001…0010 · contracts · governance
```

**Nota estructural clave (AUD-004 §5.1):** la capa DDD en TS se importa **solo desde tests**; la ruta de control real es `services/controlEngine.js` + `phaseEvaluator.js` (brecha vs ADR-019/021).

### 0.6 Dependencias críticas

- `backend` → Express 5, Sequelize 6, `mqtt` v5, PostgreSQL 16, Pino.
- `frontend` → React 18, Vite 6, Chart.js, Tailwind v4.
- `firmware` → PlatformIO, ArduinoJson 7, FreeRTOS, ArduinoOTA, HTTPUpdate.
- Infra: Render (plan free), Docker Compose, Mosquitto 2, GitHub Actions.

### 0.7 Estado de infraestructura

- **Broker MQTT de producción NO desplegado** (INF-006) → telemetría/comandos/control engine muertos en Render.
- `sequelize.sync({alter:true})` en cada arranque productivo (INF-002).
- Seed `admin/admin123` + datos de test en producción (INF-001, INF-009).
- Backups de BD inexistentes (INF-011).
- `render.yaml` plan free (INF-012).
- MQTT TLS deshabilitado (INF-015); 1883 expuesto al host (INF-016); provisioning MQTT roto en imagen prod (INF-022).

### 0.8 Hallazgos P0 iniciales (14)

| # | Hallazgo | Área |
|---|---|---|
| 1 | INF-001 | Seed `admin/admin123` en producción |
| 2 | INF-002 | `sync({alter:true})` destructivo en prod |
| 3 | INF-009 | Seed inyecta credenciales ThingSpeak falsas |
| 4 | INF-006 | Broker MQTT no desplegado |
| 5 | INF-011 | Backups de BD inexistentes |
| 6 | BE-001 | Registro de dispositivos sin auth + `docker restart` broker |
| 7 | BE-002 | Lectura anónima multi-tenant |
| 8 | BE-003 | `/monitoring` público |
| 9 | BE-004 | Control de actuadores sin auth |
| 10 | BE-005 | IDOR en ciclos/alarmas/especies |
| 11 | FW-001 | Secretos reales en `config.h` + OTA password |
| 12 | FW-002 | API key ThingSpeak en claro |
| 13 | FE-001 | JWT en `localStorage` |
| 14 | FE-002 | Sin RBAC en UI |

**Uso:** todo progreso futuro se mide contra este snapshot (Sección 0). El dashboard de la Fase 8 compara estado actual vs este baseline.

---

## Fase 1 — Matriz de validación cruzada

> Valida coherencia entre **AUD-004 × Roadmap-V2 × Actual-ISSUE**. Detección de contradicciones, duplicaciones, prioridades incompatibles, dependencias faltantes y riesgos no considerados. Las filas son por **Hallazgo / Mejora / Procedimiento**.

### 1.1 Contradicciones

| Tipo | Detalle | Estado | Acción |
|---|---|---|---|
| Hallazgo | Capability Matrix declara cobertura ~6 %/0 % (DOC-005) vs 589 tests reales | Abierta | Regenerar matriz (Iniciativa P3.7) |
| Hallazgo | `CultivationCycle` persiste pese a ADR-020 que promete `runs` (DOC-001) | Abierta | Decidir migrar o superar ADR (P3.1) |
| Hallazgo | `HistoryService` (ADR-022) aceptado pero nunca implementado (DOC-002) | Abierta | Implementar o marcar superado (P3.2) |
| Hallazgo | README "v1.7.22" vs VERSION 1.8.4 (DOC-009) | Abierta | Corregir (P8.6) |
| Hallazgo | roadmap.md 0–9 vs milestone.md 0–10 (DOC-011) | Abierta | Fuente única (P3.8) |
| Mejora | Roadmap-V2 prioriza P1.8/P1.9 (firmware) con dependencia "1.10/1.11 para auth" | Coherente | Ejecutar en orden (Fase 9) |
| Procedimiento | Actual-ISSUE pide `engineering-backlog.md` como fuente única; Roadmap-V2 y este plan la respetan | Coherente | Se mantiene `engineering-backlog.md` |

### 1.2 Duplicaciones

| Duplicación | Evidencia | Resolución |
|---|---|---|
| Backlog ADR-032 solapa tech-debt #001/#002 | DOC-018 | Re-vincular en Programa 11 |
| Roadmap previo "Programa 2: Contratos" solapa P3.4/P3.5 de Roadmap-V2 | Roadmap-V2 §3.5 | Consolidar en P3 |
| Hallazgo BE-022 aparece en drift REST y como finding propio | AUD-004 §4.1, §5.1 | Un solo ISSUE (BE-022) |

### 1.3 Prioridades incompatibles

| Prioridad | Incompatibilidad | Resolución |
|---|---|---|
| FE-001 (P0) depende de backend `/auth/refresh` por cookie (BE-017) | Frontend solo no puede cerrar el P0 | ISSUE-FE-001 y ISSUE-BE-017 en el mismo Epic (Authentication Hardening) y mismo ciclo |
| FW-001 (P0) depende de `/devices/register` seguro (BE-001) | Firmware solo no cierra el P0 | ISSUE-FW-001 e ISSUE-BE-001 en ciclo coordinado |
| INF-006 (P0) depende de INF-015/INF-022 (TLS, provisioning) | Broker sin provisioning no sirve | Iniciativas P1.6 + P8.4 |

### 1.4 Dependencias faltantes

| Hallazgo | Dependencia requerida | Dependencia declarada |
|---|---|---|
| FW-002 | TLS/HTTPS + CA para ThingSpeak | "ninguna" — **incompleta** |
| FE-001 | Cookie httpOnly en backend (BE-017) | "backend debe soportar cookie de refresh" — implícita |
| INF-006 | INF-015 (TLS) + INF-022 (provisioning) | declaradas |
| BE-003 | rol ADMIN funcional (BE-002 no bloquea, pero RBAC debe existir) | "ninguna" — se cubre en el ciclo |

### 1.5 Riesgos no considerados

| Riesgo | Fuente | Mitigación |
|---|---|---|
| `alter:true` activo durante tránsito a migraciones | Roadmap-V2 §8 | Congelar deploys de schema; backup pre-deploy (P1.2/P1.7) |
| Cambios de auth rompen firmware en campo | Roadmap-V2 §8 | Credenciales NVS con fallback primer arranque; endpoint `/register` bajo token de aprovisionamiento durante transición |
| Migración de tokens rompe sesiones | Roadmap-V2 §8 | Cookies httpOnly con migración de refresh en paralelo; logout masivo planificado |
| Reescritura de routers/contratos rompe integraciones | Roadmap-V2 §8 | Contratos versionados; doble montaje temporal; tests de conformidad antes/después |

---

## Fase 2 — Estructura jerárquica

Jerarquía definitiva aprobada:

```
Roadmap-V2
   ↓
Engineering Execution Plan (este documento)
   ↓
Engineering Backlog (docs/project/engineering-backlog.md)
   ↓
Program
   ↓
Epic
   ↓
Initiative
   ↓
Issue
   ↓
Task
   ↓
DDD / ADR / EDD / Contract
   ↓
Implementation
   ↓
Tests
   ↓
PR
   ↓
Merge
```

Reglas:

- **Nunca omitir niveles.**
- **Program:** gran objetivo técnico (los 11 de Roadmap-V2, validados contra AUD-004; no inventar programas sin evidencia).
- **Epic:** unidad técnica coherente de trabajo (los 40+ Epics definidos en el backlog).
- **Initiative:** sub-objetivo con módulos afectados, riesgo, duración, prerequisitos.
- **Issue:** elimina exactamente un problema (un hallazgo AUD-004). Nunca mezclar problemas.
- **Task:** acciones concretas, sin escribir código (describir qué cambiar).
- **Trazabilidad:** recorre en ambos sentidos Hallazgo ↔ Capability ↔ Contrato ↔ ADR ↔ DDD ↔ Issue.

---

## Fase 3 — Backlog inicial

**Fuente de verdad operacional:** `docs/project/engineering-backlog.md`.

- Los **110 hallazgos** de AUD-004 existen inicialmente como **elementos del backlog** (no como GitHub Issues).
- **No se crean 110 GitHub Issues automáticamente.**

### Flujo de estados

```
BACKLOG
   ↓ (cumple Definition of Ready)
READY
   ↓ (se crea GitHub Issue)
IN_PROGRESS
   ↓ (cumple Definition of Done)
DONE
```

- Solo se promueve un elemento de `BACKLOG → READY` cuando cumple **Definition of Ready** (ver backlog §5).
- Solo `READY → GitHub Issue` cuando un ejecutor lo toma (gestión PR a nivel Epic, ver Sección 10).

### Template de Issue (15 campos)

Cada Issue del backlog contiene obligatoriamente:

```
1.  ID
2.  Título
3.  Programa
4.  Epic
5.  Hallazgo
6.  Objetivo
7.  Problema actual
8.  Impacto
9.  Archivos afectados
10. Contratos afectados
11. ADRs
12. DDDs
13. Dependencias
14. Prioridad
15. DoD
```

---

## Fase 4 — Orden de ejecución

Orden derivado del grafo de dependencias del backlog y de la secuencia crítica de Roadmap-V2 §7:

### Primero (Fase 0, 1–2 sprints)

```
P1.1 → P1.2  (seed/sync)          ← desbloquea despliegue seguro
P1.3 → P1.5  (authz + monitoring)  ← cierra superficie crítica
P1.8 → P1.9  (secretos firmware)   ← depende de 1.10/1.11 para auth
P2.1         (tests de autorización) ← acompaña P1.3/1.4
```

### Después (Fase 1–2, semanas 3–12)

```
P1.6, P1.7 (broker + backups)     ← núcleo productivo + DR
P1.10, P1.11 (tokens + RBAC UI)   ← cierra FE P0
P2.2 → P2.5 (testing ampliado)
P3 (arquitectura/contratos)       ← desbloquea P4.4, P5.1
P4 (integridad/resiliencia backend)
P6 (firmware: OTA, watchdog, mutex)
P8 (release engineering)
```

### Finalmente (Fase 3, trimestre 2+)

```
P5 (frontend robustez), P7 (observabilidad),
P9 (performance), P10 (DX), P11 (reliability continua)
```

**Regla de dependencia dura:** ningún trabajo de features entra hasta cerrar el Programa 1; los PRs de Programas 1–2 exigen su test de regresión en el mismo cambio.

---

## Fase 5 — Gates de madurez

Gates **verificables** por programa (definidos en `engineering-backlog.md` §Programas). Principios:

- Nunca criterios subjetivos; todo verificable.
- Un programa se declara finalizado **solo** al cumplir su Exit Gate.
- Métricas calculadas desde la evidencia del backlog, no por estimaciones.

**Exit Gates resumidos por programa:**

| Programa | Exit Gate (verificable) |
|---|---|
| P1 Seguridad | Pentest/auto-revisión sin credenciales por defecto, endpoints sensibles anónimos, IDOR demostrable, secretos en repo/proceso, tráfico de control en claro |
| P2 Testing | `pnpm test` raíz verde (todas las suites, incl. autorización negativa); fixes P0 con test de regresión en el mismo PR |
| P3 Arquitectura | Ningún ADR "Aceptado" sin implementación o nota de supersesión; matriz y contratos reflejan el repo |
| P4 Backend | Mutaciones con propiedad verificada; cascadas transaccionales; sin secretos en claro |
| P5 Frontend | SSE singleton autenticado; RBAC UI; 404 real; lint/typecheck en CI |
| P6 Firmware | OTA TLS+hash; SSR gate por estado; watchdog 9 tasks; mutex; tests nativos ≥60 % en módulos críticos |
| P7 Observabilidad | Healthchecks diferenciados; métricas; correlation ID |
| P8 Infra/Release | Tags + merge a main; deploy automático; versiones unificadas |
| P9 Performance | `limit` acotado; sin N+1; índices; bundle dividido |
| P10 DX | Architecture tests; coverage/lint gates; scripts monorepo |
| P11 Reliability | Backup restaurado mensualmente; runbooks reales |

**Métricas transversales:** cobertura mínima por tipo de cambio (Fix 80 %, Security 100 % — DoD); secretos eliminados; contratos sincronizados; CI verde; ADR aprobados.

---

## Fase 6 — Procedimiento ISSUE

Se aplica **exactamente** el procedimiento definido en Actual-ISSUE (flujo ISSUE → análisis de impacto → DDD → ADR → EDD/Contracts/Tests → plan de implementación → GitHub Workflow → implementación → validación → PR → merge → versionado).

**Regla de no-modificación:** los problemas del procedimiento se documentan como **mejora futura** en el backlog; **no se modifica el procedimiento** durante la ejecución.

Pasos obligatorios por Issue:

1. Verificar Definition of Ready (alcance, contrato, ADR evaluado, riesgos, estrategia de pruebas).
2. Análisis de impacto (archivos, contratos, ADR, DDD afectados).
3. DDD: actualizar modelo de dominio si aplica.
4. ADR: crear **nuevo** ADR si hay decisión arquitectónica; **nunca editar** un ADR existente sin proceso de supersesión.
5. EDD/Contracts/Tests: actualizar diseño, contratos y tests **antes** de implementar (contrato primero).
6. Plan de implementación + rama feature/fix.
7. Implementación siguiendo `definition-of-done.md`.
8. Validación: `pnpm test`, lint, build, CI.
9. PR a nivel Epic (ver Sección 10) → review → merge.
10. Versionado SemVer según `versioning.md`.

---

## Fase 7 — Control de cambios

| Regla | Detalle |
|---|---|
| Features bloqueadas | Ninguna feature nueva entra si bloquea/retrasa hardening del Programa 1 |
| Cambio arquitectónico | Requiere **nuevo** ADR antes de implementar; los ADR existentes no se reescriben (supersesión explícita) |
| Cambio de contrato | Actualizar el contrato + versionar (API/MQTT/BLE); tests de conformidad antes/después |
| Cambio crítico (P0/P1) | Tests obligatorios en el mismo PR (verde→rojo→verde) |
| Refactor | Solo con evidencia de auditoría; sin cambio de interfaces |
| Documentación | Actualizar contratos/backend.md/frontend.md/capability-matrix en el mismo cambio que el código |
| Secretos | Jamás en código/commits; `.env`/NVS; rotación documentada |
| Changelog | Cada cambio con entrada en CHANGELOG del componente + raíz |
| Deuda técnica | Registrar en `tech-debt.md`; re-vincular ADR-032 (DOC-018) |

---

## Fase 8 — Dashboard ejecutivo

Estado calculado desde el backlog y el baseline (Fase 0). Columnas: **Madurez · Riesgo · Bloqueador**.

| Área | Madurez inicial | Riesgo | Bloqueador |
|---|---|---|---|
| **Seguridad** | Baja | 🔴 Alto | 14 P0 abiertos (INF-001/002, BE-001…005, FW-001/002, FE-001/002, INF-006/009/011) |
| **Infraestructura** | Baja | 🔴 Alto | Broker MQTT no desplegado (INF-006); `alter:true` (INF-002); backups inexistentes (INF-011); plan free (INF-012) |
| **Testing** | Media | 🟠 Medio | TST-002 (tests validan forma, no authz); TST-001 (firmware sin tests); frontend sin tests en CI (INF-021) |
| **Backend** | Media | 🟠 Medio | BE-002/004/005 (authz/IDOR) → mitigados en P1.3; N+1 y límites (BE-014) |
| **Firmware** | Media | 🟠 Medio | FW-001/002 (secretos); FW-004/005/006/007 (reliability); TST-001 |
| **Frontend** | Media-baja | 🟠 Medio | FE-001 (tokens localStorage); FE-002 (sin RBAC); FE-004 (SSE sin auth) |
| **Arquitectura** | Media | 🟡 Bajo-medio | DOC-001/002/003 (ADR sin implementar); DOC-005 (matriz falsa); drift contratos (§4) |

**Actualización:** cada ciclo ejecutado re-computa madurez/riesgo desde el estado real de los ISSUEs (no estimaciones).

---

## Fase 9 — Primer ciclo de ejecución

Primer ciclo recomendado: **reducción de riesgo, no facilidad.** Corresponde a la Fase 0 de Roadmap-V2.

### Ciclo 0 — "Foundations" (Issues concretos)

| ISSUE | Hallazgo | Alcance concreto (archivos) | Por qué primero |
|---|---|---|---|
| ISSUE-060 | INF-001 | `backend/src/seed.js:285`, `Dockerfile:38` | Credenciales admin públicas |
| ISSUE-061 | INF-002 | `backend/src/sync-db.js:16`, `Dockerfile:38` | `alter:true` destructivo |
| ISSUE-068 | INF-009 | `backend/src/seed.js:456-467` | Datos de test en prod |
| ISSUE-065 | INF-006 | `render.yaml:39-48`, `env.js:80`, `mqttBridge.js:37-44` | Núcleo inoperativo |
| ISSUE-070 | INF-011 | `scripts/backup-db.js` (sin scheduler) | Sin DR |
| ISSUE-001 | BE-001 | `routes/api.js:91-153`, `routes/index.js:34`, `mosquittoProvisioningService.js` | Registro anónimo |
| ISSUE-002 | BE-002 | `middlewares/tenant.js:6-18`, `routes/api.js` | Quiebra multi-tenant |
| ISSUE-003 | BE-003 | `routes/index.js:29`, `app.js:23`, `routes/monitoring.js` | Logs públicos |
| ISSUE-004 | BE-004 | `routes/actuators.js` | Control físico sin auth |
| ISSUE-005 | BE-005 | `routes/cycles.js`, `routes/alarms.js`, `routes/species.js` | IDOR |
| ISSUE-050 | FW-001 | `firmware/src/config.h`, `ota_handler.cpp:13`, `platformio.ini` | Secretos en disco |
| ISSUE-051 | FW-002 | `firmware/src/thingspeak_client.cpp:11-12` | Clave en claro |
| ISSUE-029 | FE-001 | `frontend/src/app/providers/AuthProvider.jsx:13-23`, `shared/api/axiosInstance.js` | Robo de sesión |
| ISSUE-030 | FE-002 | `frontend/src/app/routes.jsx:29-73`, `SystemSettings.jsx:92` | RBAC UI ausente |

### Epic del primer ciclo

```
EPIC-AUTHZ — Denegación por defecto y autenticación de flujos críticos
  ISSUE-002 (BE-002), ISSUE-004 (BE-004), ISSUE-005 (BE-005)
  → PR "Authorization Foundation" (con ISSUE-105 TST-002: suite de autorización negativa en el mismo PR)

EPIC-BOOTSTRAP — Bootstrap productivo seguro
  ISSUE-060 (INF-001), ISSUE-061 (INF-002), ISSUE-068 (INF-009)
  → PR "Production Bootstrap Hardening" (con test de regresión verde→rojo→verde)

EPIC-CREDENTIALS — Secretos y sesiones
  ISSUE-050 (FW-001), ISSUE-029 (FE-001), ISSUE-076 (BE-017)
  → PR "Credentials & Session Foundation"
```

### Criterio de salida del Ciclo 0

- Los 5 P0 de infraestructura (INF-001/002/006/009/011) tienen PRs con plan de despliegue.
- BE-001…005 con suite de autorización negativa pasando en CI.
- FW-001/002 sin secretos reales en el árbol (placeholders + NVS).
- FE-001/002 sin JWT en `localStorage` y con RBAC UI mínimo.
- Snapshot del Ciclo 0 comparado contra la Fase 0 (Sección 0).

---

## Gestión de PRs

- Los PRs se gestionan a nivel **Epic** o unidad técnica coherente.
- **No** se crea un PR por cada ISSUE automáticamente.
- Un PR puede cerrar múltiples ISSUEs cuando: pertenecen al mismo Epic, comparten contexto técnico, tienen validación conjunta y **no mezclan dominios no relacionados**.

**Ejemplo válido:**

```
EPIC Authentication Hardening
ISSUE-001 · ISSUE-002 · ISSUE-003
   ↓
PR "Authentication Foundation"
```

**Ejemplo inválido:**

```
PR "General Cleanup"
ISSUE Backend + ISSUE Firmware + ISSUE Frontend + ISSUE OTA
```

---

## Validación final

Checklist para dar por cerrado este plan:

- [ ] `docs/project/` creado.
- [ ] `engineering-execution-plan.md` creado.
- [ ] `engineering-backlog.md` creado.
- [ ] AUD-004 referenciado correctamente (110 hallazgos).
- [ ] Roadmap-V2 referenciado correctamente (11 programas).
- [ ] Actual-ISSUE aplicado correctamente (flujo BACKLOG→READY→GitHub Issue→IN_PROGRESS→DONE).
- [ ] 110 hallazgos trazados al backlog (uno por Issue).
- [ ] Programas y Epics definidos.
- [ ] Dependencias documentadas (grafo en backlog).
- [ ] Gates definidos (Exit Gates por programa).
- [ ] Primer ciclo P0/P1 identificado (Ciclo 0).
- [ ] Código sin modificaciones.
- [ ] `git status` limpio salvo nuevos documentos.

---

*Reconciliación de conteo:* AUD-004 contiene **110** hallazgos (BE 28 + FE 21 + FW 10 + INF 25 + DOC 20 + TST 6). El número "104" citado en aprobaciones previas corresponde a BE+FE+FW+INF+DOC (104) excluyendo TST; el backlog traza los 110 para preservar trazabilidad completa.
