# Baseline Snapshot 001 — Mush2 (2026-08-07)

**Fotografía técnica reproducible del estado inicial de Mush2 antes del proceso de maduración.**
**Baseline:** rama `develop` @ `dcbc8fa` · `main` @ `f0deed4`.
**Método:** solo lectura del repositorio. Sin modificación de código, sin corrección de hallazgos, sin ISSUE/PR, sin cambios en ADR/DDD/contratos/configure/infra.
**Referencias:** AUD-004 (`AUDITORIA-TECNICA-2026-08-07.md`) · Roadmap-V2 (`ultimate-roadmap2.md`) · Actual-ISSUE (`Actual-ISSUE.md`).

---

## 1. Estado Git

| Ítem | Valor | Evidencia |
|---|---|---|
| Rama actual | `develop` | `git branch` |
| Commit HEAD | `dcbc8fa` | Merge PR #167 (telegram-bot-lifecycle-and-subsystem-refactor) |
| Release HEAD | `8fbee91` (v1.8.4) | `git log` |
| Rama `main` | `f0deed4` (v1.8.2) | `git log main` |
| Tags relevantes | `v1.8.0`, `baseline-green-precleanup` | `git tag` |
| HEAD v1.8.4 con tag | ❌ NO | INF-003 (`ultimate-roadmap2.md`) |

**Diferencias `develop` vs `main` (resumen de archivos):** CHANGELOG.md, VERSION, backend/VERSION, backend/package.json, tests de contrato/notificaciones/telegram/thingSpeak (eliminados del diff), `backend/src/routes/settings.js`, `backend/src/routes/telegram.js`, `backend/src/seed.js`, `backend/src/server.js`, `backend/src/services/notifications/*`, etc.

**Estado del working tree:**

```
?? AUDITORIA-TECNICA-2026-08-07.md
?? Actual-ISSUE.md
?? docs/development/firmware-audit-2026-07-26.md
?? docs/project/            ← documentos de este proceso
?? ultimate-roadmap.md
?? ultimate-roadmap2.md
```

Sin archivos modificados ni deleted (solo untracked documentales).

---

## 2. Versiones

| Componente | VERSION file | package.json / manifest | Evidencia |
|---|---|---|---|
| Root | 1.8.4 | 1.8.4 | `VERSION`, `package.json` |
| Backend | 1.6.1 | 1.6.1 | `backend/VERSION`, `backend/package.json` |
| Frontend | 1.15.3 | 1.15.3 | `frontend/VERSION`, `frontend/package.json` |
| Firmware | 0.23.1 | 0.23.1 | `firmware/VERSION`, `firmware/package.json` |
| Docs | 0.2.3 | 0.2.3 | `docs/VERSION` |

**Divergencias detectadas:**

| Divergencia | Evidencia |
|---|---|
| `version-manifest.json` reporta `backend: 1.7.0` vs `package.json` `1.6.1` | `frontend/public/version-manifest.json` — INF-019 |
| README footer "v1.7.22" vs `VERSION` 1.8.4 | `README.md` — DOC-009 |
| CHANGELOG frontend 1.15.2 vs package.json 1.15.3 | `frontend/CHANGELOG.md` — DOC-014 |
| HEAD v1.8.4 sin tag ni merge a `main` | `git tag` / `git log main` — INF-003 |

---

## 3. Estructura del sistema

Monorepo `pnpm` workspace:

| Módulo | Tecnología | Estructura real observada |
|---|---|---|
| `backend/` | Node.js + Express 5 + Sequelize 6 + PostgreSQL | `src/routes`, `src/services`, `src/middlewares`, `src/models`, `src/config`, `src/jobs`, `src/domain\|application\|control-engine\|persistence` (capa DDD en TS) |
| `frontend/` | React 18 + Vite 6 + Tailwind v4 + Chart.js | `src/features/*`, `src/app/providers`, `src/shared/*`, `src/layouts` |
| `firmware/` | C++ + PlatformIO + FreeRTOS (ESP32-S3) | `src/tasks.cpp`, `src/drivers/*`, `src/state_machine.cpp`, `src/ssr_controller.cpp`, `src/ota_*`, `src/mqtt_client.cpp`, `src/http_poller.cpp`, `src/thingspeak_client.cpp` |
| `simulator/` | Node.js + Jest | plataforma de simulación |
| `docs/` | Markdown | ADR, DDD, EDD, RFC, contracts, architecture, governance, user |

**Arquitectura real observada (nota AUD-004 §5.1):** la capa DDD en TS (`src/application`, `src/control-engine`, `src/domain`, `src/persistence`) se importa **solo desde tests**; la ruta de control real es `services/controlEngine.js` + `phaseEvaluator.js` — brecha vs ADR-019/021.

---

## 4. Testing

| Suite | Framework | Suites | Tests | Evidencia |
|---|---|---|---|---|
| Backend legacy | Jest | 11 | 139 | `backend/src/__tests__` (13 archivos legacy) |
| Backend DDD | Vitest | 34 | 358 | `backend/src/**/*.test.ts` (34 archivos) |
| Frontend | Vitest | 7 | 54 | `frontend/src/**/*.test.*` (7 archivos) |
| Simulator | Jest | 2 | 36 | `simulator` |
| Firmware nativo | Unity | 1 | 2 | `firmware/test/` (`test_channel_mapping.cpp`) |
| **Total** | — | **55 archivos** | **589** | AUD-004 §2 |

**Estado de ejecución actual:** todos en verde (CI + local, según AUD-004). Sin ejecución nueva en este snapshot (solo lectura).

---

## 5. CI/CD

**Workflow:** `.github/workflows/ci.yml` (único).

| Job | Acciones | Validaciones actuales |
|---|---|---|
| `firmware` | Build `pio run` + `pio test -e native` | Compila + tests nativos |
| `backend` | Instala + `pnpm run test:ci` con PostgreSQL 18 | Tests backend |
| `frontend` | `pnpm run build` | **Solo build — no corre vitest** (INF-021) |

**Hallazgos de CI/CD registrados en AUD-004:**

| Hallazgo | Evidencia |
|---|---|
| Node 24 en CI vs Node 22 en Docker vs 20+ en docs | `ci.yml:12`, `Dockerfile:2,19` — INF-005 |
| PostgreSQL 18 en CI vs 16 en compose/docs | `ci.yml:71` — INF-004 |
| Sin script `test` en raíz | `package.json` (`echo "Error: no test specified"`) — INF-007 |
| Sin lint, sin secret-scanning, sin `pnpm audit` | `ci.yml` — INF-017 |
| Frontend no corre tests en CI | `ci.yml:122-123` — INF-021 |
| Installs sin lockfile estricto | `Dockerfile:12,28`, `ci.yml:96,120` — INF-014 |
| No existe deploy automático | `ci.yml` (solo compila/testea) — INF-008 |
| Toolchain firmware no pinneada | `ci.yml:24,27` — INF-024 |

---

## 6. Infraestructura

| Componente | Estado verificado | Evidencia |
|---|---|---|
| Base de datos | PostgreSQL (16 en compose/docs; 18 en CI) | `ci.yml:71`, `docs/deployment.md` — INF-004 |
| Sync de esquema | `sequelize.sync({ alter: true })` en cada arranque | `backend/src/sync-db.js:16`, `Dockerfile:38` — INF-002 |
| MQTT Broker producción | **No desplegado** ("PENDING DEPENDENCY") | `render.yaml:39-48` — INF-006 |
| MQTT TLS | Deshabilitado (8883 comentado); ACL prod sin `alarm` | `mosquitto.prod.conf:27-34` — INF-015 |
| MQTT en claro al host | 1883 publicado en compose | `docker-compose.yml:20-21` — INF-016 |
| Provisioning MQTT en imagen | Inoperable (no copia `docker/`, sin `mosquitto_passwd`) | `Dockerfile`, `.dockerignore:17`, `env.js:85-89` — INF-022 |
| Deployment | Render plan free, runtime Docker, sin volume persistente | `render.yaml:5,52` — INF-012 |
| HEALTHCHECK | Sin HEALTHCHECK en contenedor ni compose | `Dockerfile` — INF-010 |
| Backups | Inexistentes (script sin scheduler; runbook referencia archivo inexistente) | `scripts/backup-db.js`, `scripts/maintenance/daily.sh` ❌ — INF-011 |
| Seed en producción | `node seed.js` en CMD productivo | `Dockerfile:38` — INF-001/INF-009 |

---

## 7. Seguridad — evidencia registrada

| Área | Estado | Evidencia |
|---|---|---|
| Autenticación | JWT + refresh; seed crea `admin/admin123` SUPER_ADMIN sin guard de entorno | `backend/src/seed.js:285`, `Dockerfile:38` — INF-001 |
| Autorización (RBAC) | Middleware `rbac.js` presente; registro de dispositivos **sin auth** | `backend/src/middlewares/rbac.js`, `routes/api.js:91-153` — BE-001 |
| Multi-tenant | `tenantScope` deja `{userId:null, filter:{}}` sin auth → lectura anónima multi-tenant | `backend/src/middlewares/tenant.js:6-18` — BE-002 |
| Monitoring | `/monitoring` público (logs, métricas, stream) | `routes/index.js:29`, `app.js:23` — BE-003 |
| Actuadores | Control sin auth + `findOrCreate` de dispositivos | `routes/actuators.js`, `api.js:382-410` — BE-004 |
| IDOR | Mutaciones de cycles/alarms/species sin propiedad | `routes/cycles.js`, `routes/alarms.js`, `routes/species.js` — BE-005 |
| Secretos encontrados | WiFi/ThingSpeak/MQTT/DeviceID reales en `config.h` (gitignored); OTA password hardcodeada | `firmware/src/config.h:12-25`, `ota_handler.cpp:13` — FW-001 |
| Credenciales en claro | API key ThingSpeak por HTTP en query string | `firmware/src/thingspeak_client.cpp:11-12` — FW-002 |
| Almacenamiento de tokens | JWT en `localStorage` en frontend; refresh token en claro en BD | `frontend/src/app/providers/AuthProvider.jsx:13-23`, `routes/auth.js` — FE-001, BE-017 |
| JWT secret default | `JWT_SECRET` fallback `'dev-secret-change-in-production'` | `backend/src/config/env.js:58` — INF-013 |
| Telegram token | En texto plano en `SystemSetting` | `telegramConfigurationService.js` — BE-011 |
| Seed ThingSpeak | Credenciales falsas `ABCDEFGHIJKLMNOP`/`ZYXWVUTSRQPONMLK` inyectadas en prod | `backend/src/seed.js:463-466` — INF-009 |

---

## 8. Arquitectura

| Artefacto | Cantidad | Rango | Evidencia |
|---|---|---|---|
| ADR | 33 | ADR-001…033 | `docs/ADR/ADR-*.md` (README dice 28 — DOC-010) |
| DDD | 9 | DDD-001…009 | `docs/DDD/DDD-*.md` |
| EDD | 8 | EDD-001…008 | `docs/EDD/EDD-*.md` |
| RFC | 11 | RFC-0001…0010 (+ template) | `docs/RFC/RFC-*.md` |

**Divergencias documentación ↔ implementación (registradas en AUD-004):**

| Divergencia | Evidencia |
|---|---|
| ADR-020 promete tabla `runs`; persiste `CultivationCycle` + rutas `cycles` | DOC-001 |
| ADR-022 `HistoryService` aceptado pero nunca implementado | DOC-002 |
| ADR-021 sub-servicios inexistentes; intervalo 8s vs 60s contradictorio | DOC-003 |
| Capability Matrix: ~12 rutas frontend obsoletas + resumen de cobertura falso | DOC-005, DOC-006 |
| backend.md referencia 4 archivos inexistentes | DOC-004 |
| SSE URL documentada de dos formas (`/events` vs `/api/v1/events`) | DOC-017 |
| Usage endpoint documentado de dos formas | DOC-016 |
| `webSocketServer.js` documentado como "SSE Server" | DOC-019 |
| Broker prod ausente; credenciales compartidas en uso (vs ADR-028) | DOC-020 |
| roadmap.md (0–9) vs milestone.md (0–10) contradictorios | DOC-011 |

**Contratos existentes:** `docs/contracts/api-contract.md`, `mqtt-contract.md`, `ble-contract.md` + `docs/contracts/conformance/`.

---

## 9. Métricas iniciales

| Métrica | Valor |
|---|---|
| Tests totales | 589 (55 archivos) |
| Cobertura conocida (declarada, falsa) | Capability Matrix: ~6 % / frontend 0 % (DOC-005) |
| Hallazgos P0 abiertos | **14** (INF-001/002/006/009/011 · BE-001/002/003/004/005 · FW-001/002 · FE-001/002) |
| Hallazgos P1 abiertos | 30 (ver AUD-004: BE 12, FE 5, FW 7, INF 5, DOC 5, TST 2) |
| Hallazgos totales | **110** (BE 28 + FE 21 + FW 10 + INF 25 + DOC 20 + TST 6) |
| ADR aceptados sin implementación | ADR-020, ADR-022 (al menos) |

**Madurez inicial por área** (ver Dashboard en `engineering-execution-plan.md` Fase 8):

| Área | Madurez inicial | Riesgo |
|---|---|---|
| Seguridad | Baja | 🔴 Alto (14 P0) |
| Infraestructura | Baja | 🔴 Alto |
| Testing | Media | 🟠 Medio |
| Backend | Media | 🟠 Medio |
| Firmware | Media | 🟠 Medio |
| Frontend | Media-baja | 🟠 Medio |
| Arquitectura | Media | 🟡 Bajo-medio |

---

## 10. Riesgos iniciales (consolidados desde AUD-004)

| Hallazgo/Riesgo | Evidencia | Archivo:Línea |
|---|---|---|
| Credenciales admin conocidas seedeadas en producción | `admin/admin123` SUPER_ADMIN | `backend/src/seed.js:285` · `Dockerfile:38` |
| `sync({alter:true})` destructivo en cada arranque | sync + seed en CMD productivo | `backend/src/sync-db.js:16` · `Dockerfile:38` |
| Datos de test/credenciales ThingSpeak falsas en prod | read/write keys falsas | `backend/src/seed.js:456-467` |
| Broker MQTT no desplegado → núcleo inoperativo | "PENDING DEPENDENCY" | `render.yaml:39-48` |
| Backups inexistentes → sin DR | sin scheduler; `daily.sh` no existe | `scripts/backup-db.js` |
| Registro de dispositivos anónimo + `docker restart` broker | `/devices/register` sin auth | `backend/src/routes/api.js:91-153` |
| Lectura anónima multi-tenant | tenant filter vacío sin auth | `backend/src/middlewares/tenant.js:6-18` |
| `/monitoring` público | mount sin auth | `backend/src/routes/index.js:29` · `app.js:23` |
| Actuadores sin auth + auto-creación | PATCH con `findOrCreate` | `backend/src/routes/actuators.js` |
| IDOR en ciclos/alarmas/especies | mutaciones por ID sin propiedad | `backend/src/routes/cycles.js`, `alarms.js`, `species.js` |
| Secretos reales en disco (config.h) + OTA password | WiFi/ThingSpeak/MQTT reales | `firmware/src/config.h:12-25` · `ota_handler.cpp:13` |
| API key ThingSpeak en claro | HTTP + query string | `firmware/src/thingspeak_client.cpp:11-12` |
| JWT en localStorage → robo por XSS | AuthProvider/axiosInstance | `frontend/src/app/providers/AuthProvider.jsx:13-23` |
| Sin RBAC en UI | acciones admin sin guard | `frontend/src/app/routes.jsx:29-73` · `SystemSettings.jsx:92` |
| Refresh tokens en claro sin revocación | persistencia directa | `backend/src/routes/auth.js` |
| Telegram token en claro | `SystemSetting` | `backend/src/services/telegramConfigurationService.js` |
| JWT secret default conocido | fallback en env.js | `backend/src/config/env.js:58` |
| Tests validan forma, no autorización | suites de conformidad | AUD-004 §5.6 TST-002 |
| Firmware sin tests (1 archivo) | ~30 módulos de producción | `firmware/test/` — TST-001 |

---

## Verificación de cierre

- [x] `docs/project/baseline-snapshot-001.md` creado.
- [x] Sin modificaciones de código (solo lectura).
- [x] Sin ISSUE, PR, ADR, DDD, contrato o infraestructura tocados.
- [x] Evidencia `file:line` verificada.

**Estado de git al finalizar:**

```
?? AUDITORIA-TECNICA-2026-08-07.md
?? Actual-ISSUE.md
?? docs/development/firmware-audit-2026-07-26.md
?? docs/project/
?? ultimate-roadmap.md
?? ultimate-roadmap2.md
```

*(working tree con cambios: solo untracked documentales; sin modificaciones a archivos versionados)*
