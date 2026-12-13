# M0.1 — Product Decisions Gate — Cierre formal — Mush2

> **Tipo:** Product Decision Gate (cierre).
> **Fuente de verdad:** `docs/design/ux-audit-blueprint.md` + Product Decision Record de M0.1.
> **Naturaleza:** Decisión de PRODUCTO. **No** es un Implementation Plan; no autoriza por sí misma implementación de código, firmware, hardware, endpoints, migraciones ni cambios de modelo.
> **Estado:** CERRADO — 4 decisiones aprobadas.
> **Orden de ejecución aprobado:** **D2 → D1 → D3 → D4**.

---

## 1. Resumen y estado final del Gate

| ID | Decisión | Estado |
| -- | -------- | ------ |
| D2 | Estado de cámara | **APPROVED** |
| D1 | Vista General | **APPROVED — depende de D2** |
| D3 | Alertas | **APPROVED** |
| D4 | Onboarding | **APPROVED WITH CONDITION** |

---

## 2. DECISIÓN D2 — Estado de cámara — **APPROVED**

**Problema**
El audit (hallazgo C-1) identificó que el estado real del dispositivo tiene tres ejes técnicos (conectividad, salud, ciclo de vida) que hoy se muestran fusionados y con siglas, confusos para el neófito del cultivo.

**Decisión adoptada**
> **Una lectura principal + desglose por ejes.**

- La lectura principal debe ser comprensible para un neófito.
- Los tres ejes técnicos se conservan íntegros bajo **Progressive Disclosure** (no se elimina información técnica; solo cambia su jerarquía de presentación).

**Regla de precedencia (confirmada)**
1. Lifecycle terminal / mantenimiento
2. Conectividad
3. Salud

**Regla de anomalía de salud**
Una anomalía de salud **no crítica** debe elevar el estado principal a **AVISO** y explicar la causa en el desglose por ejes.

**Alcance**
- Cambiar la jerarquía de presentación del estado, no eliminar datos técnicos existentes.

---

## 3. DECISIÓN D1 — Vista General — **APPROVED (condicionada a D2)**

**Problema**
El audit (hallazgo C-5) constató que la "Vista General" es hoy un inventario técnico de dispositivos, no un punto de entrada para el neófito.

**Decisión adoptada**
> **Dashboard híbrido con primacía del cultivo.**

- Responde primero: **"¿Cómo está mi cultivo?"**
- Y secundariamente: **"¿Cómo están mis cámaras?"**
- El estado principal de cada cámara usa el modelo aprobado en **D2** (es decir, D1 **depende** de D2).

**Bienestar (regla anti-métrica-arbitraria)**
- El indicador de bienestar **NO** debe ser una métrica arbitraria.
- Debe derivarse de información existente y semánticamente justificable: **ciclo + fase + estado de cámara + alarmas/anomalías**.

**Datos técnicos crudos (VOC, eCO₂, RSSI, IDs, heap, etc.)**
- Permanece disponibles bajo **Progressive Disclosure**.

---

## 4. DECISIÓN D3 — Alertas — **APPROVED**

**Problema**
El audit (hallazgo C-3, H-4) constató que las alertas se muestran como severidad/valor/estado crudos sin traducir a significado, impacto, acción y verificación.

**Decisión adoptada**
Patrón universal de alerta:
> **Qué ocurrió → Qué significa → Qué impacto tiene → Qué debería hacer → Cómo verificar**

Se implementa en **dos niveles**:

**Nivel 1 — Quick Win / UX (puede avanzar como parte de las Quick Wins del audit)**
- Traducción de tipos y severidades.
- Lenguaje humano.
- Jerarquía visual.
- Renderizado de los cinco niveles utilizando la información ya disponible.

**Nivel 2 — Capacidad backend planificada (se planifica explícitamente, no se implementa ahora)**
- Acción recomendada centralizada en servicio.
- Normalización del mensaje.
- Exposición adecuada de `isAcknowledged` y `resolvedAt`.
- Integración futura con el modelo de riesgo biológico cuando corresponda.

**Límite declarado**
> No inventar recomendaciones de hardware específicas que no estén respaldadas por el dominio.

---

## 5. DECISIÓN D4 — Onboarding — **APPROVED WITH CONDITION**

**Problema**
El audit (hallazgo C-6, H-3) identificó que no existe onboarding y que el aprovisionamiento exige Web Bluetooth y conocimientos de red/sistema.

**Decisión adoptada**
Flujo guiado progresivo:
> **Registro → Primera cámara → Conexión → Configuración → Cámara operativa → Primer ciclo**

- La información técnica permanece accesible, pero bajo **Progressive Disclosure**.

**CONDICIÓN — NO se aprueba ningún cambio de firmware/hardware.**
La dependencia de firmware/hardware queda **limitada** a:
1. validar cómo se activa actualmente el modo de provisioning;
2. validar el mecanismo físico existente;
3. documentar correctamente ese procedimiento;
4. determinar posteriormente si el firmware/hardware actual requiere modificación.

**Alcance de la aprobación**
- **AUTORIZADO:** diseñar el UX del onboarding.
- **NO AUTORIZADO:** modificar firmware ni hardware.

> ⚠️ **Prohibición explícita:** D4 NO debe interpretarse como autorización para modificar firmware/hardware. Solo el paso de provisioning queda **bloqueado** hasta validar firmware/hardware.

---

## 6. Orden obligatorio de ejecución: D2 → D1 → D3 → D4

1. **D2** debe establecer primero el **componente semántico compartido de estado de cámara**.
2. **D1** consume ese componente (por eso depende de D2).
3. **D3** puede avanzar posteriormente de forma independiente en su tramo UX; el enriquecimiento backend debe planificarse explícitamente.
4. **D4** puede comenzar en paralelo en cuanto a UX, pero el **paso de provisioning** queda **bloqueado** hasta validar firmware/hardware.

---

## 7. Bloqueadores y dependencias (separados por naturaleza)

### 7.1 Decisiones de producto (aprobadas en este gate)
| ID | Decisión | Estado |
| -- | -------- | ------ |
| D2 | Estado de cámara | APPROVED |
| D1 | Vista General | APPROVED (depende de D2) |
| D3 | Alertas (patrón 5 niveles) | APPROVED |
| D4 | Onboarding (flujo guiado) | APPROVED WITH CONDITION |

### 7.2 Dependencias técnicas
- **D1 depende de D2:** la Vista General usa el componente semántico de estado de cámara que define D2.
- **D3 nivel 2 (backend):** requiere capacidad backend planificada (acción recomendada en servicio, normalización del mensaje, exposición de `isAcknowledged`/`resolvedAt`, integración con riesgo biológico).
- **D4 (UX):** puede diseñarse en paralelo; el paso de provisioning queda bloqueado hasta validar el mecanismo de firmware/hardware actual.

### 7.3 Implementación futura (NO autorizada por este gate)
No realizar todavía, salvo que una fase posterior lo autorice explícitamente:
- Cambios de firmware.
- Cambios de hardware.
- Implementación de endpoints.
- Refactorizaciones de backend.
- Creación de componentes frontend.
- Migraciones.
- Cambios de modelo.

---

## 8. Aclaración de alcance

Este documento es un **Product Decision Gate**, no un Implementation Plan. Cierra formalmente las decisiones de producto de M0.1 y define su orden de ejecución, **pero no adelanta ni autoriza** las decisiones de implementación correspondientes (componentes, endpoints, firmware, hardware, migraciones).
