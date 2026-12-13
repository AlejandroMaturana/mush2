# DECISION-011 — Análisis de Alternativas de Infraestructura

> **Fecha:** 2026-08-18 · **Estado:** ANÁLISIS (pendiente de revisión del usuario)
> **Origen:** DoR Readiness Review (hallazgo D7) — 2026-08-07
> **Bloquea:** ISSUE-065 (broker MQTT), ISSUE-070 (backups), ISSUE-071 (plan free), Exit Gate P1

---

## 1. Estado Actual

### 1.1 Problema
El servicio corre en **plan free** de Render (`render.yaml:5` web, `render.yaml:52` DB). Esto implica:
- DB pausada por inactividad (~15 min sin tráfico)
- Sin persistencia garantizada
- Sin backups gestionados
- Web service con "spin down" después de 15 min de inactividad
- Sin volumen persistente para el broker MQTT

### 1.2 Qué Bloquea
| ISSUE | Descripción | Estado | Dependencia |
|-------|-------------|--------|-------------|
| **I065** | Broker MQTT no desplegado | IN_PROGRESS | DECISION-011 |
| **I070** | Backups no automatizados | BLOCKED | DECISION-011 |
| **I071** | Plan free | BACKLOG | DECISION-011 |
| **Exit Gate P1** | ⛔ PENDING | — | I065 + I070 + I071 |

### 1.3 Qué ya está Listo (C0–C5)
- ✅ Broker MQTT: config, TLS 8883, ACL, provisioning — todo versionado
- ✅ Verificación runtime: `verify-broker-provisioning.sh` 9/9 PASS
- ✅ Backend: `mqttBridge.js` listo para conectar
- ✅ `render.yaml`: envVars MQTT comentadas, listas para descomentar
- ✅ Código: 106/110 ISSUEs resueltos (96.4%)

### 1.4 Requisitos del Broker MQTT
El broker necesita:
1. **Volumen persistente** para: `password_file`, certs TLS, ACL, datos de mensajes
2. **Puerto 8883** expuesto para firmware ESP32 (MQTTS)
3. **Puerto 1883** solo para red interna (backend bridge)
4. **Recarga sin downtime**: SIGHUP o reinicio orquestado
5. **Acceso compartido**: backend escribe `password_file`, broker lo lee

---

## 2. Alternativas Viables

### Alternativa A: Render Paid Plan

**Descripción:** Subir a Render Pro ($25/mo workspace) + servicios gestionados.

**Costo Estimado Mensual:**
| Componente | Costo |
|------------|-------|
| Workspace Pro | $25/mo |
| Web service (Starter, 0.5 GB RAM) | $7/mo |
| PostgreSQL (Starter, 0.5 GB RAM, 1 GB storage) | $7/mo + $0.30 |
| Mosquitto (Private Service, Starter 0.5 GB) | $7/mo |
| Persistent disk (1 GB para broker) | $0.25/mo |
| **Total** | **~$21.50/mo** |

**Ventajas:**
- ✅ **Migración mínima**: ya tenemos `render.yaml`, Dockerfile, CI/CD configurado
- ✅ **Managed PostgreSQL**: backups automáticos, monitoreo, upgrade sin downtime
- ✅ **Persistent disk**: `password_file`, certs, ACL persisten entre deploys
- ✅ **Zero operación**: Render gestiona OS, patches, uptime, SSL
- ✅ **Auto-deploy**: push a `main` → deploy automático
- ✅ **Private networking**: backend ↔ broker internamente

**Desventajas:**
- ⚠️ **Costo fijo mensual** incluso con tráfico cero
- ⚠️ **Render no soporta Docker Compose multi-container** — el broker necesita un servicio privado separado
- ⚠️ **Persistent disk sin zero-downtime deploys** (limitación de Render)

**Complejidad de Implementación:** **Baja**
- Cambiar `plan: free` → `plan: pro` en `render.yaml`
- Agregar servicio Mosquitto como Private Service
- Agregar persistent disk para `/mosquitto/data`
- Descomentar envVars MQTT

**Riesgo:** **Bajo** — migración lineal, sin cambio de plataforma.

---

### Alternativa B: Railway

**Descripción:** Migrar todo (web + DB + broker) a Railway. Usage-based pricing.

**Costo Estimado Mensual:**
| Componente | Costo |
|------------|-------|
| Hobby plan (credit $5/mo) | $5/mo |
| Web service (0.5 vCPU, 512 MB RAM, 24/7) | ~$15/mo |
| PostgreSQL (managed, small) | ~$10/mo |
| Broker MQTT (0.25 vCPU, 256 MB RAM) | ~$5/mo |
| Volume (1 GB) | $0.15/mo |
| **Total** | **~$35/mo** |

**Ventajas:**
- ✅ **Soporte nativo Docker**: el broker corre como servicio separado
- ✅ **Usage-based**: si algo está idle, no se paga
- ✅ **Template Mosquitto**: listo para usar
- ✅ **Volumes persistentes**: nativos
- ✅ **Private networking**: web ↔ broker internamente
- ✅ **Cron jobs nativos**: para backups

**Desventajas:**
- ⚠️ **Migración completa**: nuevo `railway.toml`, nueva config de DB, nuevo workflow
- ⚠️ **PostgreSQL no es managed** — es un container que tú gestionas
- ⚠️ **Costo impredecible**: usage-based puede escalar
- ⚠️ **Sin managed backups**: backups manuales o cron job custom
- ⚠️ **Cambio de plataforma** = riesgo de regresión

**Complejidad de Implementación:** **Media-Alta**
- Reescribir config de deploy
- Migrar PostgreSQL
- Reconfigurar envVars
- Probar todo el stack

**Riesgo:** **Medio** — migración de plataforma completa.

---

### Alternativa C: VPS/IaC (Hetzner, DigitalOcean, etc.)

**Descripción:** Un VPS donde corre todo: Node.js, PostgreSQL, Mosquitto — Docker Compose multi-container.

**Costo Estimado Mensual:**
| Componente | Costo |
|------------|-------|
| VPS Hetzner CX32 (4 GB RAM, 80 GB) | $8.20/mo |
| Backups (Hetzner snapshots) | ~$1-2/mo |
| **Total** | **~$9-10/mo** |

**Ventajas:**
- ✅ **Más barato**: $9-10/mo vs $21.50 (Render) vs $35 (Railway)
- ✅ **Control total**: Docker Compose multi-container nativo
- ✅ **Sin restricciones**: broker alongside web en el mismo server
- ✅ **Persistent volume nativo**: local SSD

**Desventajas:**
- ⚠️ **Operación completa a cargo del equipo**: OS patches, seguridad, monitoreo
- ⚠️ **Sin managed DB**: backups manuales, restore manual, monitoring manual
- ⚠️ **Sin auto-deploy**: necesita CI/CD custom (GitHub Actions → SSH → docker compose)
- ⚠️ **Sin healthcheck managed**: si el servicio cae, nadie lo levanta
- ⚠️ **Single point of failure**: un VPS = un solo server
- ⚠️ **Requiere conocimiento de ops** que no tenemos

**Complejidad de Implementación:** **Alta**
- Configurar VPS, Docker Compose prod
- CI/CD custom
- Monitoreo, backups, TLS, firewall
- Certbot para TLS renewal

**Riesgo:** **Alto** — sin experiencia operativa, riesgo de downtime, data loss, security incidents.

---

### Alternativa D: Mantener Free + Mitigaciones Parciales

**Descripción:** Stay free, mitigar lo posible.

**Problema:** La documentación ya lo descarta:
> "(c) Mantener free + mitigaciones parciales (sin DB pausada no es viable para backups/broker)"

El plan free pausa la BD después de ~15 min sin tráfico. No hay forma de tener un broker MQTT 24/7 con volumen persistente en free.

**Costo:** $0/mo pero producto inoperativo.
**Veredicto:** **No viable.** Descartada.

---

## 3. Evaluación Comparativa

| Criterio | A: Render Paid | B: Railway | C: VPS/IaC | D: Free |
|----------|----------------|------------|------------|---------|
| **Costo mensual** | ~$21.50 | ~$35 | ~$9-10 | $0 (inoperativo) |
| **Complejidad migración** | Baja | Media-Alta | Alta | Ninguna |
| **Riesgo** | Bajo | Medio | Alto | N/A |
| **Operación** | Zero (managed) | Baja | **Alta (self-managed)** | N/A |
| **Broker MQTT** | Private Service separado | Servicio nativo | Docker Compose | Imposible |
| **Managed DB** | Sí (auto backups) | No (container) | No (self-managed) | Free (pausada) |
| **Auto-deploy** | Sí (push to main) | Sí (push to main) | No (necesita CI/CD) | Sí (pero inútil) |
| **Backups** | Automáticos (managed DB) | Manuales o cron | Manuales | No |
| **Uptime** | 99.9% (Pro plan) | 99.9% | Depende del equipo | ~0% |
| **Escalabilidad** | Fácil (upgrade plan) | Fácil (usage-based) | Manual | N/A |
| **Compatibilidad arquitectura** | ✅ Ya configurado | ⚠️ Requiere migración | ⚠️ Requiere todo nuevo | ❌ |

---

## 4. Recomendación

### **Alternativa A: Render Paid Plan** es la decisión técnicamente correcta para Mush2.

**Razones:**

1. **Costo de migración mínimo.** Ya tenemos `render.yaml`, Dockerfile, CI/CD, y toda la config orientada a Render. Cambiar `plan: free` → `plan: pro` es un diff de 2 líneas.

2. **Riesgo mínimo.** No cambiamos de plataforma. No reescribimos config de deploy. No perdemos el auto-deploy que ya funciona.

3. **Managed PostgreSQL.** Backups automáticos, monitoreo, upgrade sin downtime. Resuelve I070 (backups) directamente.

4. **Zero operación.** El equipo es de desarrollo, no de SREs. Render gestiona OS, patches, uptime, SSL.

5. **El broker MQTT es un servicio privado separado.** Ya tenemos el Dockerfile y la config lista. Solo necesita un segundo servicio en `render.yaml` con volumen persistente.

6. **Costo razonable.** ~$21.50/mo para un producto al 96.4% de completitud que necesitamos validar en producción es una inversión mínima.

7. **Alineado con la arquitectura existente.** DECISION-006 (broker en contenedor) + DECISION-011 (plan pago) = mismo plan, sin contradicciones.

### Plan de Implementación (si se aprueba)

**Paso 1: Actualizar `render.yaml`**
```yaml
services:
  - type: web
    name: mush2
    runtime: docker
    plan: pro  # ← cambiar de free
    # ... resto sin cambios

  - type: private
    name: mush2-mqtt
    runtime: docker
    plan: starter
    dockerfilePath: ./Dockerfile.mosquitto  # ← nuevo Dockerfile para broker
    envVars:
      - key: MOSQUITTO_PASSWORD_FILE
        value: /mosquitto/config/password_file
    disks:
      - name: mosquitto-data
        mountPath: /mosquitto/data
        sizeGB: 1

databases:
  - name: mush2-db
    plan: starter  # ← cambiar de free
    databaseName: mush2
    ipAllowList: []
```

**Paso 2: Crear Dockerfile para Mosquitto**
```dockerfile
FROM eclipse-mosquitto:2
COPY docker/mosquitto/prod/mosquitto.conf /mosquitto/config/mosquitto.conf
COPY docker/mosquitto/prod/acl.conf /mosquitto/config/acl.conf
# certs y password_file se montan via volumen persistente
```

**Paso 3: Descomentar envVars MQTT**
```yaml
- key: MQTT_BROKER_URL
  value: mqtts://mush2-mqtt:8883
- key: MQTT_BROKER_USER
  value: backend_bridge
- key: MQTT_BROKER_PASS
  sync: false  # valor fijado en dashboard, nunca en repo
```

**Paso 4: Generar credenciales**
```bash
# Generar password para backend_bridge
openssl rand -base64 32
# Fijar en dashboard de Render como MQTT_BROKER_PASS
```

**Paso 5: Verificar**
1. Deploy del broker → verificar que escucha en 8883
2. Deploy del backend → verificar que conecta al broker
3. Test negativo: conexión sin TLS al 8883 debe fallar
4. Test positivo: telemetría de dispositivo fluye cifrada

**Paso 6: Cerrar ISSUEs**
- I065 → DONE (broker desplegado y operativo)
- I070 → DONE (backups automáticos via managed DB)
- I071 → DONE (plan pago activo)
- Exit Gate P1 → ✅ PASS

---

## 5. Preguntas para el Usuario

Antes de implementar, necesito confirmar:

1. **¿Apruebas la Alternativa A (Render Paid Plan)?** ¿O prefieres que evalúe más a fondo alguna otra alternativa?

2. **¿Cuál es el presupuesto mensual máximo aceptable?** ¿$21.50/mo es aceptable? ¿O hay un límite más estricto?

3. **¿Hay alguna preferencia sobre el proveedor?** ¿Render es aceptable? ¿O prefieres Railway/VPS por alguna razón?

4. **¿Quieres que implemente la decisión ahora?** ¿O prefieres que primero actualice los docs de la decisión en `architecture-decisions-pending.md`?

---

## Referencias

- `docs/project/architecture-decisions-pending.md` — DECISION-011 (líneas 230-245)
- `docs/project/engineering-backlog.md` — I065 (línea 1543), I070 (línea 1615), I071 (línea 1631)
- `docs/operations/broker-deployment.md` — Plan de despliegue del broker
- `render.yaml` — Configuración actual (plan free)
- `docker/mosquitto/prod/` — Configuración del broker
