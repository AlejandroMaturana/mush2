# Fase 1 — Matriz de Validación Cruzada — Mush2

**Fecha:** 2026-08-07
**Línea base:** `develop` @ `dcbc8fa` (v1.8.4) · `main` @ `f0deed4` (v1.8.2)
**Fuentes reconciliadas:**
- **AUD-004** → `AUDITORIA-TECNICA-2026-08-07.md` (110 hallazgos)
- **Roadmap-V2** → `ultimate-roadmap2.md` (Programas 1–11)
- **Actual-ISSUE** → `Actual-ISSUE.md` (procedimiento)
- **Baseline 001** → `docs/project/baseline-snapshot-001.md`

**Método:** análisis documental + verificación de implementación (file:line). La implementación prevalece sobre la documentación.
**Restricciones cumplidas:** sin modificación de código, sin ISSUEs, sin PRs, sin correcciones, sin tocar ADR/DDD/contratos/config.

---

## 1. Resumen ejecutivo

| Indicador | Cantidad |
|---|---|
| Contradicciones encontradas | **13** (§4) |
| Duplicaciones / solapamientos | **8** (§5) |
| Dependencias faltantes o implícitas | **9** (§6) |
| Prioridades incompatibles | **5** (§7) |
| Riesgos no considerados | **8** (§8) |
| Hallazgos sin tratamiento explícito en Roadmap-V2 | **5** (DOC-008, DOC-009, DOC-019, INF-025, TST-006) |
| Iniciativas Roadmap-V2 sin evidencia de AUD-004 | **3** (P3.5, P7.2, P7.3) |
| Decisiones pendientes antes del backlog | **10** (§9, 9 abiertas) |

**Reconciliación de conteo:** AUD-004 contiene **110** hallazgos (BE 28 + FE 21 + FW 10 + INF 25 + DOC 20 + TST 6). El "104" citado en aprobaciones previas = BE+FE+FW+INF+DOC, excluyendo TST. Se trazan los 110.

**Conclusión general:** AUD-004 y Roadmap-V2 son **mayoritariamente coherentes**: todos los P0 de la auditoría tienen programa e iniciativa en el roadmap, y todas las iniciativas del roadmap citan hallazgos verificables. Las brechas se concentran en: (a) hallazgos DOC/TST sin iniciativa explícita, (b) iniciativas P7.2/P7.3/P3.5 que referencian "Programa 3 previo" sin evidencia, (c) prioridades P2 mezcladas en programas P0, (d) dependencias implícitas de infraestructura no declaradas.

---

## 2. Matriz AUD-004 ↔ Roadmap-V2

Validación completa de los 110 hallazgos contra los programas/iniciativas de Roadmap-V2. Estado AUD: todos **abiertos** (sin correcciones aplicadas). Validación: ✅ tratado · ⚠️ parcial/implícito · ❌ sin tratamiento.

### Backend (BE-001…BE-028)

| ID | Área | Estado AUD | Tratamiento Roadmap | Validación | Acción requerida |
|---|---|---|---|---|---|
| BE-001 | Provisioning/MQTT | Abierto P0 | P1.4 | ✅ | ISSUE P1.4 |
| BE-002 | Multi-tenancy | Abierto P0 | P1.3 + P2.1 | ✅ | ISSUE P1.3 + tests P2.1 |
| BE-003 | Observabilidad | Abierto P0 | P1.5 | ✅ | ISSUE P1.5 |
| BE-004 | Actuadores | Abierto P0 | P1.3 + P2.1 | ✅ | ISSUE P1.3 + tests P2.1 |
| BE-005 | IDOR | Abierto P0 | P1.3 + P2.1 | ✅ | ISSUE P1.3 + tests P2.1 |
| BE-006 | Integridad datos | Abierto P1 | P4.1 + P2.7 | ✅ | ISSUE P4.1 |
| BE-007 | Watchdog offline | Abierto P1 | P4.2 + P2.7 + P7.4 | ✅ | ISSUE P4.2 |
| BE-008 | Suscripciones | Abierto P1 | P4.3 | ✅ | ISSUE P4.3 |
| BE-009 | Suscripciones | Abierto P1 | P4.3 | ✅ | ISSUE P4.3 |
| BE-010 | Retención | Abierto P1 | P4.3 + P2.7 | ✅ | ISSUE P4.3 |
| BE-011 | Secretos | Abierto P1 | P4.4 | ✅ | ISSUE P4.4 |
| BE-012 | Tipos deviceId | Abierto P1 | P2.1/P2.2 | ✅ | ISSUE P2.2 (**prioridad inconsistente**, ver §7) |
| BE-013 | WebSocket auth | Abierto P1 | P4.5 | ✅ | ISSUE P4.5 |
| BE-014 | N+1/paginación | Abierto P1 | P4.6 + P9.1/P9.3 | ✅ | ISSUE P4.6 |
| BE-015 | MQTT en claro | Abierto P1 | P1.6 | ✅ | ISSUE P1.6 |
| BE-016 | Seed credenciales | Abierto P1 | P1.1 | ✅ | ISSUE P1.1 |
| BE-017 | Refresh tokens | Abierto P2 | P1.10 | ✅ | ISSUE P1.10 (**P2 dentro de programa P0**, ver §7) |
| BE-018 | API keys update | Abierto P2 | P4.6 + P9.3 | ✅ | ISSUE P4.6 |
| BE-019 | Rate limiter skip | Abierto P2 | P1.3 + P9.2 | ✅ | ISSUE P1.3 (**P2 dentro de programa P0**) |
| BE-020 | AES/JWT_SECRET | Abierto P2 | P4.4 | ✅ | ISSUE P4.4 |
| BE-021 | EventEmitter | Abierto P2 | P4.6 + P7.5 | ✅ | ISSUE P4.6 |
| BE-022 | Routers/alias | Abierto P2 | P3.1 + P3.6 | ✅ | ISSUE P3.6 |
| BE-023 | ThingSpeak dup | Abierto P2 | P4.7 + P9.3 | ✅ | ISSUE P4.7 |
| BE-024 | argv secret | Abierto P2 | P1.4 | ✅ | ISSUE P1.4 |
| BE-025 | Mass assignment | Abierto P2 | P4.7 | ✅ | ISSUE P4.7 |
| BE-026 | sensorHistory | Abierto P2 | P4.7 + P9.5 | ✅ | ISSUE P4.7 |
| BE-027 | err.message | Abierto P3 | P1.5 | ✅ | ISSUE P1.5 |
| BE-028 | Timers | Abierto P3 | P4.2 + P7.5 | ✅ | ISSUE P4.2 |

### Frontend (FE-001…FE-021)

| ID | Área | Estado AUD | Tratamiento Roadmap | Validación | Acción requerida |
|---|---|---|---|---|---|
| FE-001 | Tokens localStorage | Abierto P0 | P1.10 | ✅ | ISSUE P1.10 (depende de BE-017) |
| FE-002 | RBAC UI | Abierto P0 | P1.11 | ✅ | ISSUE P1.11 |
| FE-003 | Registro/rol | Abierto P1 | P1.11 + P5.4 | ✅ | ISSUE P1.11 |
| FE-004 | SSE auth | Abierto P1 | P5.1 + P4.5 | ✅ | ISSUE P5.1 |
| FE-005 | Refresh single-flight | Abierto P1 | P5.2 | ✅ | ISSUE P5.2 |
| FE-006 | 404 rutas | Abierto P1 | P5.3 | ✅ | ISSUE P5.3 |
| FE-007 | Modales a11y | Abierto P2 | P5.5 | ✅ | ISSUE P5.5 |
| FE-008 | Capa API | Abierto P2 | P5.6 | ✅ | ISSUE P5.6 |
| FE-009 | Código muerto | Abierto P2 | P5.5 + P9.4 | ✅ | ISSUE P5.5 |
| FE-010 | README | Abierto P2 | P5.8 + P10.4 | ✅ | ISSUE P5.8 |
| FE-011 | Lint/typecheck | Abierto P2 | P5.4 + P10.2 | ✅ | ISSUE P5.4 |
| FE-012 | Tests inseguros | Abierto P2 | P2.5 | ✅ | ISSUE P2.5 |
| FE-013 | Polling duplicado | Abierto P2 | P5.1 | ✅ | ISSUE P5.1 |
| FE-014 | Utilidades dup | Abierto P3 | P5.6 | ✅ | ISSUE P5.6 |
| FE-015 | catch vacío | Abierto P3 | P5.6 | ✅ | ISSUE P5.6 |
| FE-016 | alert() | Abierto P3 | P5.6 | ✅ | ISSUE P5.6 |
| FE-017 | null en gráficos | Abierto P3 | P5.7 | ✅ | ISSUE P5.7 |
| FE-018 | ToggleSwitch | Abierto P3 | P5.7 | ✅ | ISSUE P5.7 |
| FE-019 | Tema/FOUC | Abierto P3 | P5.7 | ✅ | ISSUE P5.7 |
| FE-020 | Proxy Vite | Abierto P3 | P5.7 | ✅ | ISSUE P5.7 |
| FE-021 | Versión manifest | Abierto P3 | P5.7 | ✅ | ISSUE P5.7 |

### Firmware (FW-001…FW-010)

| ID | Área | Estado AUD | Tratamiento Roadmap | Validación | Acción requerida |
|---|---|---|---|---|---|
| FW-001 | Secretos config.h | Abierto P0 | P1.8 | ✅ | ISSUE P1.8 |
| FW-002 | ThingSpeak claro | Abierto P0 | P1.9 | ⚠️ dependencia TLS no declarada | ISSUE P1.9 + §6 |
| FW-003 | OTA TLS | Abierto P1 | P6.1 | ✅ | ISSUE P6.1 |
| FW-004 | Reboot count | Abierto P1 | P6.5 + P7.4 | ✅ | ISSUE P6.5 |
| FW-005 | SSR en SAFE/OTA | Abierto P1 | P6.2 + P7.4 | ✅ | ISSUE P6.2 |
| FW-006 | Watchdog 9 tasks | Abierto P1 | P6.3 + P7.4 | ✅ | ISSUE P6.3 |
| FW-007 | Mutex | Abierto P1 | P6.4 | ✅ | ISSUE P6.4 |
| FW-008 | HealthMonitor | Abierto P2 | P6.3 | ✅ | ISSUE P6.3 |
| FW-009 | OTA confirm | Abierto P2 | P6.6 + P7.4 | ✅ | ISSUE P6.6 |
| FW-010 | Credenciales NVS | Abierto P1 | P1.8 | ✅ | ISSUE P1.8 |

### Infraestructura (INF-001…INF-025)

| ID | Área | Estado AUD | Tratamiento Roadmap | Validación | Acción requerida |
|---|---|---|---|---|---|
| INF-001 | Seed prod | Abierto P0 | P1.1 | ✅ | ISSUE P1.1 |
| INF-002 | sync alter | Abierto P0 | P1.2 | ✅ | ISSUE P1.2 |
| INF-003 | Release sin tag | Abierto P1 | P8.1 | ✅ | ISSUE P8.1 |
| INF-004 | PG18 CI | Abierto P2 | P8.3 | ✅ | ISSUE P8.3 |
| INF-005 | Node CI/Docker | Abierto P2 | P8.3 | ✅ | ISSUE P8.3 |
| INF-006 | Broker no desplegado | Abierto P0 | P1.6 | ✅ | ISSUE P1.6 |
| INF-007 | Sin test raíz | Abierto P3 | P2.6 + P10.3 | ✅ | ISSUE P2.6 |
| INF-008 | Sin deploy | Abierto P1 | P8.2 | ✅ | ISSUE P8.2 |
| INF-009 | Seed ThingSpeak | Abierto P0 | P1.1 | ✅ | ISSUE P1.1 |
| INF-010 | HEALTHCHECK | Abierto P2 | P7.1 | ✅ | ISSUE P7.1 |
| INF-011 | Backups | Abierto P0 | P1.7 | ✅ | ISSUE P1.7 |
| INF-012 | Plan free | Abierto P1 | P1.7 | ✅ | ISSUE P1.7 |
| INF-013 | JWT_SECRET default | Abierto P2 | P1.2 | ✅ | ISSUE P1.2 |
| INF-014 | Lockfile | Abierto P2 | P8.3 | ✅ | ISSUE P8.3 |
| INF-015 | MQTT TLS | Abierto P1 | P1.6 | ✅ | ISSUE P1.6 |
| INF-016 | 1883 host | Abierto P2 | P1.6 | ✅ | ISSUE P1.6 |
| INF-017 | CI sin scanning | Abierto P3 | P2.6 + P10.2 | ✅ | ISSUE P2.6 |
| INF-018 | Deployment docs | Abierto P3 | P8.6 | ✅ | ISSUE P8.6 |
| INF-019 | version-manifest | Abierto P3 | P8.6 | ✅ | ISSUE P8.6 |
| INF-020 | Tags flotantes | Abierto P3 | P8.3 | ✅ | ISSUE P8.3 |
| INF-021 | FE sin tests CI | Abierto P2 | P2.6 | ✅ | ISSUE P2.6 |
| INF-022 | Provisioning contenedor | Abierto P2 | P8.4 | ✅ | ISSUE P8.4 |
| INF-023 | Release manual | Abierto P2 | P8.1 | ✅ | ISSUE P8.1 |
| INF-024 | Toolchain CI | Abierto P3 | P8.5 | ✅ | ISSUE P8.5 |
| INF-025 | Secretos locales | Abierto P3 | **no explícito** (NVS → P1.8; scanning → P2.6) | ⚠️ parcial | Asignar ISSUE (propuesta: P1.8 como sub-tarea de FW-001) |

### Documentación (DOC-001…DOC-020)

| ID | Área | Estado AUD | Tratamiento Roadmap | Validación | Acción requerida |
|---|---|---|---|---|---|
| DOC-001 | ADR-020 Run vs Cycle | Abierto P1 | P3.1 | ✅ | ISSUE P3.1 |
| DOC-002 | ADR-022 HistoryService | Abierto P1 | P3.2 | ✅ | ISSUE P3.2 |
| DOC-003 | ADR-021 sub-servicios | Abierto P2 | P3.3 | ✅ | ISSUE P3.3 |
| DOC-004 | backend.md | Abierto P2 | P10.4 | ✅ | ISSUE P10.4 |
| DOC-005 | Capability Matrix | Abierto P2 | P3.7 | ✅ | ISSUE P3.7 |
| DOC-006 | Rutas FE obsoletas | Abierto P2 | P3.7 | ✅ | ISSUE P3.7 |
| DOC-007 | frontend.md | Abierto P2 | P10.4 | ✅ | ISSUE P10.4 |
| DOC-008 | README tasks | Abierto P1* | **no explícito** | ❌ | Asignar ISSUE (propuesta: P10.4 o P6.7) |
| DOC-009 | Footer v1.7.22 | Abierto P2 | **no explícito** | ❌ | Asignar ISSUE (propuesta: P8.6 versioning) |
| DOC-010 | 28 vs 33 ADR | Abierto P3 | P10.4 | ✅ | ISSUE P10.4 |
| DOC-011 | roadmap vs milestone | Abierto P2 | P3.8 | ✅ | ISSUE P3.8 |
| DOC-012 | deployment.md seed | Abierto P3 | P8.6 | ✅ | ISSUE P8.6 |
| DOC-013 | PG18 docs | Abierto P3 | P8.3 (vía INF-004) | ⚠️ implícito | fusionar en ISSUE P8.3 |
| DOC-014 | CHANGELOG frontend | Abierto P3 | P8.6 | ✅ | ISSUE P8.6 |
| DOC-015 | ignoreDeadLinks | Abierto P3 | P8.6 | ✅ | ISSUE P8.6 |
| DOC-016 | Usage endpoint | Abierto P2 | P3.4 | ✅ | ISSUE P3.4 |
| DOC-017 | SSE URL | Abierto P2 | P3.4 | ✅ | ISSUE P3.4 |
| DOC-018 | ADR-032 backlog | Abierto P2 | P11 | ✅ | ISSUE P11 |
| DOC-019 | webSocketServer naming | Abierto P3 | **no explícito** | ❌ | Asignar ISSUE (propuesta: P3.6 naming) |
| DOC-020 | Broker/credenciales | Abierto P2 | P1.6 (vía INF-006) | ⚠️ implícito | fusionar en ISSUE P1.6 |

### Testing (TST-001…TST-006)

| ID | Área | Estado AUD | Tratamiento Roadmap | Validación | Acción requerida |
|---|---|---|---|---|---|
| TST-001 | Firmware sin tests | Abierto P1 | P2.4 + P6.7 | ✅ | ISSUE P2.4 |
| TST-002 | Conformidad sin authz | Abierto P1 | P2.1 | ✅ | ISSUE P2.1 |
| TST-003 | DDD no cableado | Abierto P2 | P2.3 + P3.3 + P4.6 | ✅ | ISSUE P2.3 |
| TST-004 | FE tests inseguros | Abierto P2 | P2.5 | ✅ | ISSUE P2.5 |
| TST-005 | FE no corre en CI | Abierto P2 | P2.6 (vía INF-007/021) | ⚠️ implícito | fusionar en ISSUE P2.6 |
| TST-006 | Sketches HW CI | Abierto P3 | **no explícito** | ❌ | Asignar ISSUE (propuesta: P2.6 gates) |

**Validación resumida:** ✅ 97 · ⚠️ 8 (implícitos/parciales) · ❌ 5 (sin tratamiento explícito).

---

## 3. Matriz Roadmap-V2 ↔ Actual-ISSUE

| Programa | Epics posibles | Procedimiento aplicable | Gap encontrado | Resolución |
|---|---|---|---|---|
| P1 Seguridad (P0) | EPIC-BOOTSTRAP, EPIC-AUTHZ, EPIC-CREDENTIALS, EPIC-BROKER, EPIC-BACKUP | Actual-ISSUE flujo completo (DDD→ADR→EDD→Tests→PR) | Contiene ISSUEs P2 (BE-017, BE-019, FE-003) dentro de programa P0 | Priorizar dentro del Epic; ver §7 |
| P2 Testing | EPIC-AUTHZ-NEGATIVE, EPIC-CONTRACTS, EPIC-RUNTIME-COVERAGE, EPIC-FW-NATIVE, EPIC-CI-GATES | Definición de Ready exigida; test-first (verde→rojo→verde) | P2.1 precede a P1.3 en dependencia lógica; tests fallarán antes del fix | Orden: escribir tests (red) + fix en el mismo PR (roadmap §7 lo contempla) |
| P3 Arquitectura | EPIC-ADR-COMPLIANCE, EPIC-CONTRACTS-CANON, EPIC-MATRIX | ADR nuevo (nunca editar); contratos primero; EDD si complejo | P3.5 "Contratos para todo" sin hallazgos concretos (referencia roadmap previo) | Descomponer con evidencias reales o descartar en Fase 2 |
| P4 Backend | EPIC-DATA-INTEGRITY, EPIC-ENTITLEMENT, EPIC-SECRETS, EPIC-REALTIME, EPIC-PERF | Contract-first + tests de autorización negativa | Depende de migraciones (P1.2) para cascadas | Bloqueador declarado: no iniciar P4.1 sin P1.2 |
| P5 Frontend | EPIC-SSE, EPIC-AUTH-FLOW, EPIC-A11Y, EPIC-QUALITY | Contratos SSE primero; DoD con lint/typecheck | FE-004 depende de backend `/events` auth (P3.4/P4.5) | Coordinar Epic con backend; no iniciar solo |
| P6 Firmware | EPIC-OTA-SECURITY, EPIC-SAFETY, EPIC-WATCHDOG, EPIC-CONCURRENCY, EPIC-NATIVE-TESTS | Tests nativos antes de tocar módulos (P6.7 precede) | Sin tests nativos previos; DoD 60–70 % no aplicable al firmware actual | P6.7 obligatorio antes de P6.1–6.6 |
| P7 Observabilidad | EPIC-HEALTH, EPIC-METRICS, EPIC-RESILIENCE | EDD si nuevo subsistema; contract para `/health` | P7.2/P7.3 sin evidencia (referencia "Programa 3 previo") | Formalizar métricas/correlation con evidencia o mover a Fase 3 |
| P8 Infra/Release | EPIC-RELEASE-TRAIN, EPIC-DEPLOY, EPIC-ENV-CONSISTENCY | ADR para estrategia de release; cambios en `.github/` zona amarilla | No existe deploy actual; cambios en CI/infra requieren aprobación humana | Marcos de control: PR revisado + runbook |
| P9 Performance | EPIC-PERF-QUERIES, EPIC-PERF-BUNDLE | Migraciones + índices (P1.2) | Tech-debt #001/#004 vinculados a migraciones | Bloqueador: P9.1 depende de P1.2 |
| P10 DX | EPIC-TOOLING, EPIC-DOCS | Architecture tests; scripts monorepo | FE-011 y INF-007 duplicados con P2.6 | Fusionar gates en P2.6; P10 mantiene tooling/docs |
| P11 Reliability | EPIC-DR, EPIC-RUNBOOKS, EPIC-CANARY | Runbooks + verificación mensual | "Revisión continua" sin Exit Gate temporal | Definir cadencia + gate (ver Fase 5 del plan) |

**Gaps transversales:** (1) los Exit Gates solo están definidos explícitamente para P1/P2/P3 en Roadmap-V2; el plan (Fase 5) los extiende a P4–P11. (2) El flujo Actual-ISSUE asume entorno con DDD/ADR/EDD por ISSUE; para ISSUEs puramente doc o config debe aplicarse la exención de DoD (docs-only / config) sin romper el flujo.

---

## 4. Contradicciones detectadas

### 4.1 Documentación vs documentación

| Tipo | Evidencia A | Evidencia B | Impacto | Acción recomendada |
|---|---|---|---|---|
| Versiones | `VERSION` root 1.8.4 | README footer "v1.7.22" (DOC-009) | Confusión de release | Corregir README (P8.6) |
| Versiones | `backend/package.json` 1.6.1 | `version-manifest.json` backend 1.7.0 (INF-019/DOC-014) | UI/versión incorrecta | Regenerar manifest en pipeline (P8.6) |
| Roadmaps históricos | `docs/roadmap/roadmap.md` fases 0–9 | `docs/roadmap/milestone.md` fases 0–10 (DOC-011) | Doble fuente de verdad | Unificar (P3.8) |
| ADR count | `README.md` "28 ADRs" | `docs/ADR/` 33 archivos (DOC-010) | Documentación inexacta | Corregir (P10.4) |
| Capability Matrix | Resumen cobertura "~6 %/0 %" | 589 tests reales (DOC-005) | Cobertura falsa; decisiones erróneas | Regenerar matriz (P3.7) |
| Capability Matrix | Rutas `frontend/src/pages/*` | Real: `frontend/src/features/*` (DOC-006) | ~12 rutas obsoletas | Regenerar (P3.7) |
| Contratos | SSE URL `/events` (frontend.md) | `/api/v1/events` (backend.md) (DOC-017) | Integraciones rotas | Canonizar (P3.4) |
| Contratos | Usage `/subscriptions/usage` | `/subscriptions/mine/usage` (DOC-016) | Doble documentación | Canonizar (P3.4) |
| Ops | `deployment.md:45` seed en `src/scripts/` | Real: `src/seed.js` (DOC-012) | Procedimientos fallan | Corregir (P8.6) |

### 4.2 Documentación vs implementación

| Tipo | Evidencia A (doc) | Evidencia B (código) | Impacto | Acción recomendada |
|---|---|---|---|---|
| ADR aceptado sin impl | ADR-020 promete tabla `runs` | `models/CultivationCycle.js` persiste (DOC-001) | Brecha arquitectónica | Decidir migrar/superar (P3.1) |
| ADR aceptado sin impl | ADR-022 `HistoryService` | Sin implementación (DOC-002) | Promesa incumplida | Implementar o superar (P3.2) |
| ADR sub-servicios | ADR-021 `ActuatorComputer`/`AlarmService`/`SafetyGuard` | Inexistentes (DOC-003) | Diseño no ejecutado | Alinear ADR (P3.3) |
| Arquitectura | backend.md cita `runs-pilot.js`, `mqtt-adapter.ts`, etc. | Inexistentes (DOC-004) | Doc refiere archivos fantasma | Regenerar backend.md (P10.4) |
| Contrato REST | SSE `/events` acepta `?token=jwt` | No implementado | Contrato falso | Canonizar (P3.4/P4.5) |
| Contrato REST | `/events/device/:deviceId` documentado | Ausente | Contrato falso | Canonizar (P3.4) |
| Contrato REST | `POST /devices` ejemplo sin `macAddress` | Código exige `macAddress` | Drift menor | Canonizar (P3.4) |
| Naming | `webSocketServer.js` documentado como "SSE Server" | Es WebSocket (DOC-019) | Confusión | Renombrar/alinear (P3.6) |

### 4.3 Arquitectura propuesta vs arquitectura real

| Tipo | Evidencia A (propuesta) | Evidencia B (real) | Impacto | Acción recomendada |
|---|---|---|---|---|
| DDD creado pero no usado | `src/domain\|application\|control-engine\|persistence` (TS) | Se importa solo desde tests; runtime usa `services/controlEngine.js` | Tests verdes no validan producción | Cablear o declarar alcance (P3.3) |
| Servicios duplicados | `mqttProvisioningService.js` + `mosquittoProvisioningService.js` | Ambos existen en `services/` | Ambigüedad operacional | Consolidar (verificar en Fase 2) |
| Flujos paralelos | SSE (`webSocketServer.js`) | SSE vía `routes/index.js` + useSSE | Doble camino realtime | Unificar en P4.5/P5.1 |
| Router semántico | `/chambers/:id/analytics` (Chamber) | Resuelve `Device` (BE-022) | Mismatch de dominio | Router propio (P3.6) |

---

## 5. Duplicaciones y solapamientos

| Elemento 1 | Elemento 2 | Relación | Resolución |
|---|---|---|---|
| ADR-032 backlog | tech-debt.md #001/#002 | Solape (DOC-018) | Re-vincular en P11; una sola fuente |
| Roadmap-V2 P3.5 "Contratos para todo" | Roadmap previo "Programa 2: contratos" | Referencia sin evidencia | Descomponer con hallazgos o descartar |
| FE-011 (lint/typecheck) | P2.6 gates CI | Mismo trabajo en P5.4 y P10.2 | Fusionar en un ISSUE P2.6; P10 referencia |
| INF-007 (test raíz) | INF-021 (FE en CI) | Misma puerta de tests | Un ISSUE P2.6 |
| INF-004 (PG18) | DOC-013 (PG18 docs) | Mismo defecto | Fusionar en ISSUE P8.3 |
| INF-006 (broker) | DOC-020 (broker/credenciales) | Mismo defecto | Fusionar en ISSUE P1.6 |
| INF-001 (seed) | INF-009 (seed ThingSpeak) | Mismo root cause (seed en prod) | Un ISSUE P1.1 con sub-tareas |
| BE-002/BE-004/BE-005 | TST-002 (conformidad sin authz) | Causa raíz compartida | ISSUE P1.3 + ISSUE P2.1; tests en el mismo PR |

---

## 6. Dependencias faltantes

| Elemento | Dependencia real | Actualmente declarada | Acción |
|---|---|---|---|
| FW-002 (ThingSpeak HTTPS) | TLS/CA en firmware (INF-015/FW-003) | "ninguna" | Declarar dependencia INF-015/P1.6 en el ISSUE |
| FE-001 (tokens) | Backend cookie httpOnly + `/auth/refresh` (BE-017) | "backend debe soportar cookie" (implícita) | Declarar BE-017 explícitamente; mismo Epic |
| BE-003 (monitoring) | RBAC funcional (middleware `rbac.js`) | "ninguna" | Asegurar RBAC antes/igual en P1.5 |
| P4.1 (cascadas delete) | Migraciones versionadas (P1.2) | no declarada | Bloqueador: no iniciar P4.1 sin P1.2 |
| P9.1 (pooling/índices) | Migraciones + P1.2 | no declarada | Idem |
| P4.5 (WS/SSE auth) | Contratos canonizados (P3.4) | "coordinar con SSE" | Declarar P3.4 como prerequisito |
| P5.1 (SSE singleton) | Backend `/events` autenticado (P4.5/P3.4) | "backend /events auth" (implícita) | Mismo Epic; coordinar con backend |
| P6.1–6.6 (firmware) | Tests nativos (P6.7) | P6.7 en lista pero sin precedencia | P6.7 bloquea P6.1–6.6 |
| INF-006 (broker) | INF-015 (TLS) + INF-022 (provisioning) | declaradas (correcto) | Mantener orden P1.6 → P8.4 |

---

## 7. Revisión de prioridades

| Elemento | Prioridad actual | Problema | Nueva recomendación |
|---|---|---|---|
| BE-012 | P1 | Listado en P2.1 con etiqueta P0 (roadmap §6.2) | Mantener P1; corregir etiqueta en backlog |
| BE-017, BE-019, FE-003 | P2/P1 | Agrupados en programa P0 (P1.10/P1.3/P1.11) | Prioridad de programa P0; ISSUE conserva prioridad audit original (P2) |
| DOC-008 | P1* | Sin iniciativa en roadmap | Asignar ISSUE P10.4 (docs) + verificar `tasks.cpp` |
| INF-006 | P0 | Es bloqueador de todo el plano MQTT pero depende de INF-015/022 | Ejecutar después de P1.3 (authz) en Fase 1 |
| P7.2/P7.3 (métricas/correlation) | P2 | Sin evidencia AUD; no son hallazgos | Mover a Fase 3 o descartar; no crean ISSUE ahora |

**Bloqueadores de la ruta crítica:**

```
P1.1/P1.2 (seed+sync)        → desbloquea despliegue seguro
P1.3 (authz) + P2.1 (tests)  → cierra superficie crítica (mismo PR)
P1.6 (broker)                → desbloquea P4.5 (realtime), P7.2
P1.2 (migraciones)           → desbloquea P4.1, P9.1
P6.7 (tests nativos)         → desbloquea P6.1–6.6
```

**Trabajo "posterior" que realmente bloquea:** P2.1 (tests de autorización negativa) es Fase 0 en el roadmap pero depende de P1.3 para pasar en verde — se resuelve con TDD (test red + fix en el mismo PR), no con orden invertido.

---

## 8. Riesgos adicionales

| Riesgo | Probabilidad | Impacto | Mitigación sugerida |
|---|---|---|---|
| `alter:true` activo durante el tránsito a migraciones (ya hay datos prod) | Media | Alto | Congelar deploys de schema; backup pre-deploy (P1.2/P1.7) |
| Firmware desplegado en campo con secretos en `config.h` — rotación rompe conectividad | Alta | Alto | NVS con fallback primer arranque; `/register` con token de aprovisionamiento durante transición (roadmap §8) |
| Cambio de tokens (FE-001/BE-017) invalida sesiones activas | Media | Medio | Cookies httpOnly con migración de refresh en paralelo; logout masivo planificado |
| Cambio de `JWT_SECRET`/`DATA_ENC_KEY` corrompe datos cifrados existentes (BE-020) | Media | Alto | Migración de claves con doble lectura; backup; test de descifrado legacy |
| No existe rollback fiable (sin tags v1.8.3/1.8.4, sin deploy pipeline INF-008) | Alta | Alto | Taggear retroactivo + job de deploy (P8.1/P8.2) antes de cambios destructivos |
| Provisioning MQTT roto en imagen prod (INF-022) → dispositivos sin credenciales cuando exista broker | Media | Alto | Resolver INF-022 junto a P1.6; volumen compartido + `mosquitto_passwd` |
| Dependencias externas (ThingSpeak, Telegram, Render free) sin SLA ni respaldo | Media | Medio | Definir degradación elegante; ThingSpeak como buffer opcional; telemetría por MQTT como canal primario |
| Reescritura de routers/contratos rompe integraciones de terceros | Media | Alto | Contratos versionados; doble montaje temporal; tests de conformidad antes/después |

---

## 9. Decisiones bloqueantes antes del backlog

```
DECISION-001
Tema: Separación engineering-plan vs backlog
Estado: RESUELTO — plan (`engineering-execution-plan.md`) como orquestador; backlog (`engineering-backlog.md`) como fuente operacional.

DECISION-002
Tema: ADR-020 — `Run` vs `CultivationCycle`
Contexto: ADR aceptado promete tabla `runs`; persiste `CultivationCycle` + rutas `cycles` (DOC-001, BE-022).
Opciones: (a) completar migración a `runs`; (b) superar formalmente el ADR-020.
Recomendación: (b) superar ADR-020 — costo de migración alto, sin valor de negocio inmediato; registrar supersesión con nota explícita.
Bloquea: ISSUE P3.1 y las filas de Capability Matrix de CultivationCycle.

DECISION-003
Tema: ADR-022 — `HistoryService`
Contexto: `getRunTimeline/getRunSummary` aceptados pero nunca implementados (DOC-002).
Opciones: (a) implementar; (b) marcar ADR superado.
Recomendación: (b) superar — no hay consumidores; documentar como "reservado".
Bloquea: ISSUE P3.2.

DECISION-004
Tema: Marco de migraciones de BD
Contexto: INF-002 (`alter:true` destructivo); ADR-013 Fase 3 promete migraciones; no existe infraestructura de migraciones en repo.
Opciones: (a) adoptar Sequelize migration CLI; (b) script propio de migraciones versionadas; (c) mantener `alter:true` en desarrollo y congelar prod.
Recomendación: (a) Sequelize migration CLI con snapshot inicial de la BD actual.
Bloquea: P1.2, P4.1, P9.1, y cualquier cambio de modelo.

DECISION-005
Tema: Estrategia de tokens de sesión
Contexto: FE-001 (JWT localStorage) + BE-017 (refresh en claro, sin revocación).
Opciones: (a) cookie httpOnly + refresh endpoint; (b) access en memoria + refresh cookie; (c) tokens firmados de corta vida sin refresh.
Recomendación: (a)/(b) combinada — cookie httpOnly para refresh, access en memoria con interceptor.
Bloquea: ISSUE P1.10 (FE-001 + BE-017 en el mismo Epic).

DECISION-006
Tema: Despliegue del broker MQTT de producción
Contexto: INF-006 — broker no desplegado; Render "PENDING DEPENDENCY"; TLS/ACL (INF-015) y provisioning (INF-022) pendientes.
Opciones: (a) Mosquitto como servicio externo gestionado; (b) contenedor Mosquitto en Render/Railway/Fly; (c) broker propio autogestionado.
Recomendación: (b) contenedor Mosquitto con volumen + TLS, atado a P1.6 y P8.4.
Bloquea: P1.6, P4.5, P7.2, y el núcleo del producto en producción.

DECISION-007
Tema: ThingSpeak — mantener o deprecar
Contexto: FW-002 (clave en claro por HTTP); canal secundario de telemetría.
Opciones: (a) HTTPS + CA en firmware; (b) deprecar ThingSpeak y consolidar por MQTT.
Recomendación: (a) por ahora (HTTPS) — deprecación requiere broker estable (DECISION-006).
Bloquea: ISSUE P1.9 (FW-002).

DECISION-008
Tema: Política de seed en producción
Contexto: INF-001/INF-009 — seed crea admin/admin123 y datos de test en prod; Dockerfile:38 lo ejecuta.
Opciones: (a) guard `NODE_ENV !== 'production'` + admin por CLI; (b) mover seed fuera del CMD; (c) separar catálogo idempotente de fixtures.
Recomendación: (a)+(b)+(c) combinadas — seed solo development; catálogo referencial idempotente separado de fixtures.
Bloquea: ISSUE P1.1.

DECISION-009
Tema: Reconteo de hallazgos (104 vs 110)
Estado: RESUELTO — AUD-004 contiene 110; se trazan los 110 (104 excluía TST).

DECISION-010
Tema: Fuente única de roadmap de fases
Contexto: DOC-011 — roadmap.md (0–9) vs milestone.md (0–10).
Opciones: (a) adoptar milestone.md; (b) regenerar roadmap único desde Roadmap-V2.
Recomendación: (b) — Roadmap-V2 (este proceso) es la fuente; roadmap.md/milestone.md quedan históricos.
Bloquea: ISSUE P3.8.
```

---

## Criterio de finalización

- [x] AUD-004 reconciliado contra Roadmap-V2 (110/110 hallazgos con estado de tratamiento).
- [x] Roadmap-V2 reconciliado contra Actual-ISSUE (11 programas con flujo, gaps y resolución).
- [x] Todas las contradicciones tienen tratamiento (13 → acción por fila).
- [x] Las duplicaciones tienen resolución (8 → 8 fusiones).
- [x] Las dependencias críticas están identificadas (9 explícitas + ruta crítica).
- [x] Las prioridades están validadas (5 incompatibilidades + bloqueadores).
- [x] Existe lista de decisiones pendientes (10; 2 resueltas, 8 abiertas).
- [x] No hubo modificaciones de código (solo lectura).

---

## Entregables de la Fase 1

1. **Archivo creado:** `docs/project/phase-1-validation-matrix.md`
2. **Resumen de hallazgos:** 110 hallazgos trazados; 13 contradicciones; 8 duplicaciones; 9 dependencias faltantes; 5 inconsistencias de prioridad; 8 riesgos adicionales; 5 hallazgos sin tratamiento explícito (DOC-008, DOC-009, DOC-019, INF-025, TST-006) que requieren asignación de ISSUE en Fase 2.
3. **Decisiones a resolver antes de Fase 2:** DECISION-002 (ADR-020), DECISION-003 (ADR-022), DECISION-004 (migraciones), DECISION-005 (tokens), DECISION-006 (broker), DECISION-007 (ThingSpeak), DECISION-008 (seed), DECISION-010 (roadmap fuente única).
