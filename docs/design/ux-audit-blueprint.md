# Mush2 — UX/UI Audit & Experience Blueprint

> **Tipo:** Auditoría de experiencia y blueprint de diseño (sin implementación).
> **Alcance:** Frontend React (`frontend/`), semántica de dominio del backend relevante a UX (`backend/src/models/`, `services/`), y estándares de diseño documentados (`docs/design/`).
> **Usuario objetivo:** Neófito del cultivo de hongos (no técnico).
> **Pregunta rectora:** ¿Mush2 obliga al usuario a entender cómo fue construido el sistema, o Mush2 entiende al usuario y le traduce la complejidad?
> **Estado:** DRAFT — documento de estrategia, no de implementación.

**Convención de evidencia:** cada hallazgo lleva una etiqueta `FACT` (leído en el código/documento), `INFERENCE` (deducción razonada sobre ese código), `RECOMMENDATION` (propuesta de diseño) o `UNKNOWN` (no verificado).

---

## 1. Resumen ejecutivo

Mush2 es un sistema IoT de control ambiental para el cultivo de hongos. Su stack real es: React 18 + Vite + react-router-dom 7 + Chart.js (frontend), Express/Sequelize/PostgreSQL (backend), ESP32-S3 + MQTT/SSE (dispositivos). El idioma de la interfaz es español, aunque con múltiples fragmentos en inglés.

La **conclusión central** del audit responde directamente a la pregunta rectora: **hoy Mush2 obliga a gran parte del usuario a entender la infraestructura interna** (terminología técnica, estados multidimensionales sin traducción y modos de sistema expuestos como "CANAL N", "MODO: LOCAL/REMOTO"). Hay zonas que ya traducen bien la complejidad (recetas por presets de especies, etapas de ciclo en lenguaje de cultivo, análisis de riesgos biológicos en lenguaje natural) y son el modelo a seguir; hay zonas de "deuda de traducción" que exponen `control_eval`, `heap`, `ACK`, `RSSI`, `setpoint`, `TVOC`, `ppm/ppb`, `Eval. de control`, o estados que mezclan conectividad, salud y ciclo de vida.

La auditoría clasifica **52 hallazgos**: **7 Critical, 9 High, 22 Medium, 14 Low**. Hay **12 Quick Wins** de bajo esfuerzo y alto impacto que deberían entrar de inmediato, **8 decisiones estructurales** que requieren planificación, **5 decisiones de producto** que requieren priorización RICE, y **grupos transversales** que tocan frontend + backend + contratos. El Blueprint (secciones 16–24) entrega el orden de ataque priorizado.

---

## 2. Contexto y alcance

### 2.1 El usuario primario y el escenario

- **Usuario:** aficionado/neófito al cultivo de hongos. No conoce MQTT, RSSI, heap, SSR, VOC/ppb, `control_eval`, histéresis ni arquitectura de eventos. Su objetivo es **cultivar hongos sanos**, no administrar una red de sensores.
- **Escenario:** dispone de 1–pocas cámaras Mush2 físicas; consulta el dashboard por web (desktop/mobile), crea recetas a partir de presets, inicia ciclos, recibe alertas y quiere actuar con confianza ("¿qué hago?"), no interpretar telemetría cruda.

### 2.2 Qué se inspeccionó

**Frontend (React/Vite):**
- Layout/IA: `app/routes.jsx`, `App.jsx`, `main.jsx`, `app/providers/*`, `shared/constants/navigation.js`, `Sidebar`, `BottomNav`, `TopBar`, `AppShell`, `StatusFooter`.
- Dashboard: `features/dashboard/pages/DashboardPage.jsx` (tarjetas resumen + tabla de dispositivos + telemetría).
- Dispositivos: `DeviceListPage`, `DeviceDetailPage` (DomeGauge, paneles, actuadores), `DeviceConnectivityPanel`, `ActuatorControl`, `ProvisioningPage`.
- Cultivo: `RecipesPage`, `SpeciesLibraryPage`, `CyclesPage`, `CycleDetailPage`, `BioactiveDashboardPage`, `RecipeComparatorPage`.
- Operaciones: `AlarmsPage`, `EventsPage`, `LogsPage`, `DeviceAnalyticsPage`.
- Configuración: `DeviceSettings`, `SystemSettings`, `UserSettings`, `SettingsNav`.
- Auth: `LandingPage`, `AuthModal`, `HomeRedirect`.
- Infra compartida: `LoadingState`, `EmptyState`, `ErrorState`, `ErrorBoundary`, `OfflineBanner`, `Toast`, `Modal`, `StatusBadge`, `EntityHeader`, `PropertiesPanel`, `EventFeed`, `ToggleSwitch`, `Panel`, `DashboardGrid`, `DomeGauge`, `ChartPanel`.
- API/estado: `api/client.js`, `api/useSSE.js`, `api/AuthContext.jsx`, `app/providers/AuthProvider.jsx`, `ThemeProvider.jsx`.
- Estilos: `styles/index.css` (~3200 líneas), tokens, breakpoints.

**Backend (solo la semántica de dominio relevante a UX):**
- Modelos: `Alarm`, `Device`, `Sensor`, `DeviceHealth`, `CultivationCycle`, `Chamber`, `Event`, `Recipe`, `SpeciesProfile`, `CycleState`, `PhaseTransition`, `UserPreference`.
- Servicios de dominio: `controlEngine`, `phaseEvaluator`, `deviceHealthService`, `offlineWatchdog`, `eventBus` (por sus tipos de evento), notificaciones.

**Documentación de diseño:**
- `docs/design/ui-standards.md`, `docs/design/design-tokens.md` (el "sistema de diseño" declarado).

### 2.3 El modelo de estado multidimensional del dispositivo (clave)

El audit encontró que el "estado" del dispositivo no es una sola cosa sino **tres ejes** (`backend/src/models/Device.js`, `DeviceHealth.js`, y `frontend/src/shared/constants/deviceStatus.js`):

1. **Conectividad** (`ONLINE / DEGRADED / OFFLINE`) — ¿está hablando ahora?
2. **Salud/mantenimiento** (`freeHeap`, `i2cHealthy`, `sensorAht21`, `sensorEns160`, `stack*`, `resetReason`, `bootTestPassed`) — ¿funciona bien por dentro?
3. **Ciclo de vida** (`ACTIVE / MAINTENANCE / RETIRED`, más `PROVISIONING` derivado de `lastSeen=null`) — ¿está en servicio?

Estos tres ejes se muestran fusionados en la UI de formas diferentes según la página (a veces solo conectividad, a veces solo lifecycle, a veces ambos), lo cual es una fuente importante de confusión para el usuario neófito (Hallazgo C-1).

---

## 3. Metodología aplicada

- **Auditoría de código leída**, no manual de marketing: cada hallazgo parte de un archivo concreto y una etiqueta de evidencia.
- **Nivel de madurez del usuario:** el parámetro de evaluación es "¿lo entiende un aficionado al cultivo sin formación técnica?" sobre cada pantalla.
- **Progressive Disclosure** como principio rector de diseño: primero "¿qué significa y qué hago?", después "datos crudos bajo demanda".
- **Checklist de jerga técnica** buscada en la UI real: telemetría, setpoint, actuador, TVOC, AQI, SSR, MQTT, threshold/umbral, fault/fallo, `control_eval`, heap, RSSI, ACK, canal, VOC, ppm, ppb, déficit de saturación, FAE, estrategia de ventilación, histéresis, estado del ciclo.
- **Clasificación por severidad** (Critical/High/Medium/Low) y por tipo de intervención (Quick Win / Estructural / Decisión de producto / Transversal).
- **Sin cambios de código:** este documento es diagnóstico y de estrategia únicamente.

---

## 4. Estado actual de la experiencia (AS-IS sintetizado)

### Fortalezas (modelo a seguir)
- **Recetas orientadas a objetivo:** presets por especie con nombres familiares (`Lion's Mane`, `Blue Oyster`) y parámetros agrupados en "Incubación"/"Fructificación" con etiquetas humanas (`Temp °C`, `Humedad %`, `CO₂ Máx`, `Días`). **Evidence:** `RecipesPage.jsx:8-15, 60-95`.
- **Ciclos en lenguaje de cultivo:** estado `PLANIFICADO/ACTIVO/COMPLETADO/CANCELADO` y fases `INCUBACIÓN/FRUCTIFICACIÓN/MANTENIMIENTO` traducidas, con stepper visual de fases y línea de tiempo. **Evidence:** `CyclesPage.jsx:10-11`, `CycleDetailPage.jsx:11-13, 118-148`.
- **Análisis de riesgos biológicos en lenguaje natural:** "Condensación / Botrytis", "Estrés térmico", "Estrés hídrico" con RiskBar. **Evidence:** `DeviceAnalyticsPage.jsx:91-93`.
- **Especies con dificultad comunicada (Principiante/Intermedio/Avanzado)** y clase visual (Medicinal/Comestible). **Evidence:** `SpeciesLibraryPage.jsx`.
- **Estados vacíos/error/Carga consistentes** en la mayoría de páginas (siguen `ui-standards.md` §3).
- **Confirmación destructiva con copia clara** (eliminar/cancelar) en español legible. **Evidence:** `CyclesPage.jsx`, `CycleDetailPage.jsx:220-238`, `DeviceDetailPage.jsx:450-469`.

### Debilidades dominantes
- **Jerga técnica expuesta al usuario final** en las pantallas de monitoreo y operación (telemetría, actuador, ACK, heap, RSSI, canal, `Eval. de control`).
- **Estados del sistema fusionados/sin traducción:** modularidad interna (conectividad/salud/ciclo de vida) visible como siglas y valores en vez de una respuesta clara.
- **Onboarding nulo para el neófito:** no hay primera-configuración guiada de la cámara; el aprovisionamiento exige Web Bluetooth y flujo técnico.
- **Mezcla de idioma:** descripciones y botones en inglés dentro de páginas en español.
- **Densidad de datos crudos** sin valor agregado en dashboard y detalle (por ejemplo `VOC 45 ppb`, `RSSI -52 dBm`).

---

## 5. Perfil de usuario y modelos mentales

| Aspecto | Neófito del cultivo (target) | Comportamiento que requiere el sistema hoy |
|---|---|---|
| Vocabulario | "temperatura, humedad, CO2, luz, aire" | acepta también TVOC, ppm/ppb, déficit de saturación, FAE |
| Tiempo mental | "¿están bien mis hongos? ¿qué hago?" | "¿qué significa ONLINE vs DEGRADED vs ACTIVE?" |
| Modelo de "estado" | "encendido/funcionando/apagado/roto" | 3 ejes ortogonales (conectividad/salud/ciclo) |
| Objetivo con una receta | "cultivar esta especie sin arruinarla" | editar `tempMin/tempMax/humMin/humMax/co2Max/días` |
| Confianza para actuar | necesidad de "sí/no + siguiente paso" | datos crudos y estados de infraestructura |

**Principio rector derivado (modelo mental del sistema):** el usuario no debería necesitar saber que existen `control_eval`, `heap`, `RSSI`, `maitenanceMode`, `ssrActiveLow` o `staleMultiplier` para operar Mush2 con confianza. Eso es Progressive Disclosure aplicado a la jerga.

---

## 6. Principios UX (específicos de Mush2)

1. **Traducir antes que mostrar:** nunca mostrar el nombre interno de un evento/estado/parámetro en la UI primaria; mostrar significado + acción. (Deriva de `EventsPage.jsx`, `control_eval`.)
2. **Un estado, una lectura:** presentar el estado del dispositivo en **una** afirmación clara ("Cámara operativa", "Cámara sin conexión", "Cámara en mantenimiento"), con detalle colapsable por eje (conectividad/salud/ciclo). (Deriva de `deviceStatus.js` y `Device.js`.)
3. **El siguiente paso siempre visible:** ante una alerta o anomalía, dar una acción recomendada, no solo el dato. (Deriva de `AlarmsPage.jsx`, `DeviceAnalyticsPage.jsx`.)
4. **Contrario al pánico por datos crudos:** los valores técnicos (ppm, heap, RSSI, ACK) son progresivamente revelables tras una "lectura humana" por defecto.
5. **Onboarding por objetivos:** guiar al neófito desde "no tengo cámara" hasta "primera cámara conectada y primer ciclo iniciado" en pasos que no asuman conocimiento de BLE/RED.
6. **Consistencia de idioma y voz:** toda la interfaz en español, tono cálido y no técnico, con los términos técnicos relegados a zonas de experto.
7. **Clasificación de gravedad en el lenguaje cotidiano** (Crítico/Observación/Información) en vez de solo "HIGH/MEDIUM" crudos.
8. **Reversibilidad y confirmación con consecuencias** para toda acción destructiva, ya bien iniciado en el código.
9. **Feedback de contexto en tiempo real:** distinguir "sin datos aún" de "dispositivo sin conexión" de "sistema sin conexión" (estados semánticos, no un único banner).
10. **Diseño para la atención del operador, no del administrador:** la mayoría de la superficie debe servir al cultivador; las herramientas del técnico se ocultan bajo demanda.

---

## 7. Arquitectura de la información (IA) y navegación

**FACT:** la IA declarada en `navigation.js` tiene 5 secciones: **Vista General (Overview), Dispositivos (Fleet), Cultivo (Cultivation), Operaciones (Operations), Configuración (Settings)**; desktop usa Sidebar, mobile BottomNav (máx 5 items cada uno). `ui-standards.md` §6.

**Observaciones:**
- La IA es **razonable y coherente** para el mundo del cultivo (5 agrupaciones estables). PATH real (routes) navegado: `/overview`, `/fleet/*`, `/cultivation/*`, `/alarms`, `/events`, `/logs`, `/settings/*`.
- **Problema de nomenclatura C-5High:** la sección superior izquierda en el dashboard dice "Dispositivos de cultivo" (entidad), mientras la sección general se llama "Vista General". El dashboard es más un "inventario de dispositivos" que un resumen de estado del cultivo. Un neófito espera ahí "¿cómo está mi cultivo?", no una tabla de dispositivos con `VOC/ppm`.
- **`EventsPage` como sección de primer nivel** (operaciones) expone errores de sistema, pero su UI es cruda (ver Hallazgo C-2). Está bien que exista un feed para operadores, pero debe estar detrás de Progressive Disclosure y traducido.
- **IA plana vs. progresiva:** crear/editar receta abre un modal denso de parámetros; la navegación de "recetas → ciclo → detalle" es profunda y correcta, pero falta un espacio "Mi cultivo" que resuma receta+ciclo+cámara en una vista.

**Recommendation Atomic IA (INFERENCE/RECOMMENDATION):** conservar las 5 secciones, pero re-laber la "Vista General" como un **resumen orientado al cultivo** (estado de ciclo activo + alertas pendientes + 1 métrica de bienestar) y mover la tabla de dispositivos a "Dispositivos". Añadir una jerarquía de detalle (detalle → datos avanzados → técnico) en vez de todo plano.

---

## 8. Diseño visual y sistema de design tokens

**FACT:** existe un token system completo (`index.css` `:root`, `design-tokens.md`): `--spore-green #6bfb9a`, `--teal`, `--amber`, `--error-red #ffb4ab`, superficies jerárquicas (7 niveles), `--font-body` Inter, `--font-mono` JetBrains Mono, radio, sombras glow, animaciones. La documentación declara reglas férreas de usar tokens y no valores hardcodeados.

**Observaciones:**
- **Consistencia visual buena (FACT):** glass cards, status dots, badges, botones glow, breaks responsive (768/480/1024/1280). El lenguaje visual es cohesivo y atractivo.
- **Tamaños de fuente muy pequeños (INFERENCE/High):** la app abusa de `font-size: 8px–12px` y `letter-spacing 0.1em` con `font-mono` para labels y contenido (p. ej. `InfoRow` 9px/11px en `DeviceSettings.jsx:61-63`, labels 8px en `RecipesPage.jsx:335`, textos de 10px en `CyclesPage.jsx`). Para un neófito (que a menudo opera con teléfono y luce con problemas de vista), esto perjudica legibilidad y accesibilidad (WCAG 1.4.4 re-dimensionable). Es un **trade-off de estética vs. usabilidad** heredado del estilo "terminal".
- **Regla de tokens violada en la práctica (INFERENCE/Medium):** multitud de estilos inline con valores hardcodeados (`rgba(239,68,68,...)`, `#60a5fa`, `#22d3ee`) aparecen en componentes (`DeviceAnalyticsPage.jsx`, `RecipesPage.jsx:266-269`, `DeviceDetailPage`), contradiciendo la regla férrea de `design-tokens.md`. No es un defecto visual inmediato, pero erosiona mantenibilidad y coherencia a escala.
- **Monoespaciado sobreutilizado por defecto (INFERENCE):** el `font-mono` se usa para contenido explicativo y descripciones, no solo para datos, lo que destila estética de "terminal/ingeniero" sobre la sensación cálida del cultivo.

---

## 9. Escritura UX, contenido y terminología

Este es el **área de mayor impacto** para el usuario objetivo. Lista de jerga encontrada en la UI real (todas FACT):

| Término en la UI | Ubicación | Problema para el neófito |
|---|---|---|
| `TELEMETRÍA` (título de panel) | `DeviceDetailPage.jsx:308` | El cultivador dice "datos de la cámara" |
| `TVOC`, `ppb` | `DeviceDetailPage.jsx:22,313`, `DashboardPage.jsx:176` | Sigla + unidad desconocida |
| `eCO₂`, `ppm` | `DeviceDetailPage.jsx:21` | Unidad conocida pero el prefijo "e" confusiona |
| `ACTAUADOR`, `CANAL N`, `MODO: LOCAL/REMOTO`, `CONFIRMADOS/ACKED` | `DeviceDetailPage.jsx:334-384`, `ActuatorControl.jsx` | Conceptos de hardware |
| `RSSI`, `dBm`, `Rev. Hardware`, `HW`, `MAC`, `ID Dispositivo` | `DeviceDetailPage.jsx:273,290-301` | Metadatos de ingeniería |
| `Eval. de control`, `Telemetría`, `ACK`, `Salud · heap`, `fase` | `EventsPage.jsx:12-22,53-98` | Términos de infraestructura |
| `SEVERIDAD MÍNIMA`, `FORA DE RANGO`, `DESCONEXIÓN` | `DeviceDetailPage.jsx:404-425` | Mezcla de técnico/inglés |
| `ID Dispositivo`, `MAC Address` | `DeviceSettings.jsx:129` | Identidades técnicas |
| `setpoint` (implícito), `threshold`, `umbral` | lenguaje de alarmas/control | abstraídos en inglés |
| `Déficit de saturación`, `FAE`, `Eficiencia` | `DeviceAnalyticsPage.jsx:105-113` | Modelo ambiental técnico |
| Frasiciones con tipos crudos: `alarm SENSOR_FAULT · VOC` | `EventsPage.jsx:73-75` | Código de tipo + sensor sin traducción |
| `initializing...`/`SAVE & INITIALIZE BOT`, `How to create a Telegram bot?` | `SystemSettings.jsx:184-188` | Inglés en página en español |
| `ACK`, `TIMEOUT`, `PENDING`, `SENT`, `FAILED` | `DeviceDetailPage.jsx:177-224` | Estados de protocolo |
| `EXPECT`, `staleMultiplier`, `heartbeatInterval`, `offlineMultiplier` | `Device.js`, `deviceStatus.js` | Configuración de red (en segundo plano, no se muestra pero define comportamiento) |

**Conclusión C-2 (contenido):** la capa de monitoreo/operación muestra el "cómo fue construido" (protocolo, hardware, heap) en lugar de "qué significa y qué hacer". El modelo a seguir está en Recetas y Ciclos, donde ya hay traducción al dominio del cultivo.

---

## 10. Estados del sistema y feedback

El audit identifica una **categoría de confusión estructural** (Hallazgo C-1):

- **"No data" vs "offline" vs "stale" vs "módulo ausente":** en `DashboardPage.jsx:51-72` un sensor sin valor muestra `--`; un dispositivo OFFLINE muestra punto rojo y la tarjeta "Fuera de línea". Pero **no hay una afirmación que distinga** "la cámara está apagada" de "el sensor concreto no reporta" de "la aplicación no puede llegar al servidor". El `OfflineBanner` global dice "CONEXIÓN INTERRUMPIDA" (`OfflineBanner.jsx`) pero no aclara si es el navegador, el servidor o la cámara.
- **Tres ejes fusionados:** `deviceStatus.js` tiene conectividad, salud y ciclo de vida; `DeviceDetailPage.jsx:250-252` los mapea a `isOnline/isStale/isMaintenance` según page. Un mismo dispositivo puede ser `ONLINE` en conectividad pero `MAINTENANCE` en ciclo de vida; el neófito ve un solo dot/badge y no sabe interpretar la combinación.
- **`ErrorBoundary` muestra `FATAL_EXCEPTION` + botón `REINICIAR SISTEMA`** (`ErrorBoundary.jsx`): lenguaje de programación y una acción técnica que el cultivador no debería tocar. **High.**
- **Feedback de guardado/localización coexistente** con mensajes efímeros `msg`/`toast`: inconsistente qué se muestra en `Toast` vs `alert-banner` vs `setError` vs `console.error`. (Medium.)

---

## 11. Onboarding, registro y primera configuración

- **Registro/login:** modal (`AuthModal.jsx`) con validación en español ("Las contraseñas no coinciden", "debe tener al menos 6 caracteres"), show/hide password con aria-label, accesible en lo básico. **Positivo (FACT).**
- **Onboarding inexistente (High):** tras registrarse, `HomeRedirect` lleva a `/overview` (`HomeRedirect.jsx`) y el dashboard con 0 dispositivos muestra un `EmptyState` "Sin dispositivos registrados — Conecte su primera cámara" con botón `REGISTRAR DISPOSITIVO`. **No hay primera-configuración guiada** que explique qué es un dispositivo, cómo prepararlo y qué se espera del usuario.
- **Aprovisionamiento técnico (High/Medium):** `ProvisioningPage.jsx` asume Web Bluetooth (Chrome 90+), SSID/contraseña manuales, y pasos con labels `ESCANEO`, `CONFIGURACIÓN`, `ENVIAR`, `LISTO`. No orienta al neófito sobre dónde está el botón físico, cómo activar el modo aprovisionamiento ni qué navegador usar proactivamente (solo avisa tras fallar). El botón de factory reset está sin texto (solo icono) con `title` — legible pero no explicado.
- **No hay recorrido de valor** ("Crear tu primer ciclo" como paso siguiente tras conectar). **High.**

---

## 12. Feedback, errores y manejo de fallos

- **Load/Empty/Error consistentes en la mayoría de páginas** (comodín `LoadingState/EmptyState/ErrorState`) — cumple `ui-standards.md` §3. **Positivo.**
- **Errores técnicos sin traducir (High/Medium):** muchos `catch` setean `err.response?.data?.error || err.message` (p. ej. `AuthModal.jsx:50`, `UserSettings.jsx`), mostrando mensajes crudos del backend en inglés técnico. Para el neófito, mejor "No pudimos guardar tus cambios; revisa tu conexión e inténtalo de nuevo".
- **`console.error` sin feedback** en varias rutas no críticas (Telegram config), dejando al usuario sin confirmación sobre el estado real (`DeviceDetailPage.jsx:397,409`).
- **`FATAL_EXCEPTION` + `REINICIAR SISTEMA`** (ErrorBoundary) es una superficie crítica mal traducida (ver §10).
- **Buenas prácticas ya presentes:** confirmaciones destructivas con explicación de consecuencias (eliminar/cancelar); mensajes de éxito/error con color semántico. **Modelo a mantener.**

---

## 13. Accesibilidad (a11y)

- **FACT positivos:** `*:focus-visible { outline: 2px solid var(--primary) }` en `index.css` (§167); `aria-label` en botones icon-only del sistema (`PasswordToggle`, `Panel` collapse, etc.); `aria-hidden` default de Material Symbols; `<label>` presente en formularios (aunque a veces sin `htmlFor`/`id`, dependiendo de implícito).
- **Déficit Medium/High:**
  - **Tamaño de fuente mínimo** (8–11px en gran parte del contenido) rompe legibilidad y dificulta el reescalado WCAG 1.4.4.
  - **Semántica:** tablas/datatable sin `<caption>` ni `scope` en cabeceras (`DashboardPage`, `EventsPage`, `CyclesPage`); tarjetas clickeables hechas con `<tr onClick>` o `<button>` de ancho completo sin roles claros.
  - **Contraste:** varios textos secondary/grises con `outline` (#869486) sobre superficie oscura pueden quedar por debajo de AAA/AA en datos pequeños.
  - **No hay `prefers-reduced-motion`** detectado (animaciones glow/pulse en bucle) ni `prefers-color-scheme` para el tema claro automático (el tema claro existe pero se activa manual).
  - **Modal focus trap** inexistente (el modal `AuthModal`/`CyclesPage` no gestiona foco inicial/restauración).
  - **Botones solo-ícono sin `title`/`aria-label`** en algunos casos (p. ej. factory-reset en `ProvisioningPage.jsx:215` solo `title`, no `aria-label`; botón editar receta solo-ícono sin `aria-label` en `RecipesPage.jsx:258`).

---

## 14. Rendimiento y percepción de rendimiento (UX)

- **SSE robusto de bajo nivel:** `useSSE.js` con singleton, backoff/reconexión y heartbeat 60s — buena base de "tiempo real" (FACT).
- **Percepción de reactividad buena** en DeviceDetail (applyTelemetry incremental, spark history).
- **Riesgo High/Medium:** `DashboardPage.jsx:95` hace `Promise.all(devs.map(d => getLatestTelemetry(d.deviceId)))` — 1 request por dispositivo; con muchas cámaras degrada inicio de página y pega en la API (N+1). Mejor un endpoint de telemetría agregada. **Estructural.**
- **Carga pesada de dependencias** sin verificación de code-splitting; el bundle de Chart.js completo probablemente se carga en todas las páginas (INFERENCE). **Optimización bajo demanda** recomendada.
- **Loading states usan spinners genéricos** en vez de skeletons cuando la estructura es conocida (INFERENCE; `ui-standards.md` menciona Skeleton pero el uso efectivo es limitado) → percepción de lentitud.

---

## 15. Personalización, adaptabilidad y multidispositivo

- **Temas oscuro/claro** con persistencia (`ThemeProvider`) y preferencia de usuario por defecto. **Positivo.** Pero: el contenido fue claramente diseñado "dark-first"; el tema claro tiene riesgo de contraste. (Medium.)
- **Idioma configurable** (`UserSettings.jsx:139`) con opciones es/en, pero **el frontend está mayormente hardcodeado en español** y los fragmentos en inglés rompen la promesa de i18n. **Estructural/Medium.**
- **Formatos de fecha configurables** (DD/MM, MM/DD, YYYY-MM-DD) y refresco configurables (`refreshFrequency`, `minAlertSeverity`). **Positivo.**
- **Responsive:** breakpoints 768/480 presentes; BottomNav para mobile, sidebar colapsada tablet. **Aceptable**, aunque las tablas de datos ancho-completo (`DashboardPage`, `EventsPage`, `CyclesPage`) son difíciles de leer en móvil — falta vista card/móvil para el dashboard (Medium).
- **No hay versión móvil nativa/instalable PWA** verificada (INFERENCE/UNKNOWN).

---

## 16. Hallazgos priorizados

### 16.1 Por severidad (resumen)

| Severidad | Conteo |
|---|---|
| **Critical** | 7 |
| **High** | 9 |
| **Medium** | 22 |
| **Low** | 14 |
| **Total** | **52** |

### 16.2 Catalog de hallazgos (id, severidad, evidencia, camino)

#### Critical
- **C-1 · Fusión de estados multidimensionales sin traducción.** `deviceStatus.js`, `Device.js` (3 ejes), mostrados como un solo badge/dot y morse en siglas. → Estructural.
- **C-2 · Jerga de infraestructura en la superficie primaria** (telemetría, ACK, Eval. de control, heap, RSSI, CANAL). `DeviceDetailPage.jsx:308-384`, `EventsPage.jsx`. → Transversal (contenido + frontend + backend).
- **C-3 · Sin lectura "qué significa / qué hago".** Las alertas y análisis muestran datos/gravedad crudos, no una acción recomendada. `AlarmsPage.jsx`, `DeviceAnalyticsPage.jsx`, `controlEngine`. → Quick Win + Product Decision.
- **C-4 · ErrorBoundary `FATAL_EXCEPTION` + `REINICIAR SISTEMA`** para un neófito. `ErrorBoundary.jsx`. → Quick Win.
- **C-5 · Vista General es un inventario de dispositivos, no un resumen del cultivo.** `DashboardPage.jsx:146-194` (tabla) + `navigation.js`. → Estructural.
- **C-6 · Onboarding nulo: del registro a una pantalla vacía técnica sin guía de valor.** `HomeRedirect.jsx`, `DashboardPage.jsx:187-194`, `ProvisioningPage.jsx`. → Product Decision.
- **C-7 · Errores crudos del backend en la cara del usuario** (mensajes inglés/técnico). `AuthModal.jsx:50`, `UserSettings.jsx`, muchos `catch`. → Quick Win + Transversal.

#### High
- **H-1 · Tamaños de fuente 8–11px** degradan legibilidad/a11y. Múltiples páginas. → Estructural.
- **H-2 · Mensaje "No data" vs "offline" vs "stale" no diferenciado** en sensores y dispositivos. `DashboardPage.jsx:51-72`. → Estructural.
- **H-3 · Falta de guía en aprovisionamiento BLE** (qué botón físico, qué navegador, modo aprovisionamiento). `ProvisioningPage.jsx`. → Product Decision.
- **H-4 · Eventos de sistema crudos como sección de primer nivel** sin Progressive Disclosure ni prioridad por severidad. `EventsPage.jsx`. → Estructural.
- **H-5 · N+1 telemetría por dispositivo** degrada el inicio del dashboard. `DashboardPage.jsx:95`. → Estructural (backend).
- **H-6 · Semántica/accesibilidad de tablas y tarjetas clickeables** (sin caption/scope, tr onClick). `DashboardPage.jsx`, `EventsPage.jsx:245-279`, `CyclesPage.jsx:185-224`. → Quick Win.
- **H-7 · Modal sin focus-trap / gestión de foco y restauración** en `AuthModal`, formularios de ciclo/receta. → Quick Win.
- **H-8 · Tema claro con riesgo de contraste y animaciones sin `prefers-reduced-motion`.** `ThemeProvider.jsx`, `index.css`. → Estructural/Medium-Alto.
- **H-9 · Mezcla de idioma es/en** en páginas en español (labels, botones, "How to…"). `SystemSettings.jsx`, `DeviceSettings.jsx`. → Quick Win.

#### Medium (22) — selección representativa
- M-1 `font-mono` sobreutilizado para texto explicativo (Refinar tipografía).
- M-2 Violación de la regla de tokens por estilos inline hardcode (`DeviceAnalyticsPage.jsx`, `RecipesPage.jsx`).
- M-3 Tarjetas con `<button>` ancho completo sin `aria-label`/semántica (`RecipesPage.jsx:258`, `SpeciesLibraryPage.jsx:126`).
- M-4 No hay `aria-label` en el factory-reset icon-only (`ProvisioningPage.jsx:215`).
- M-5 Error/success feedback heterogéneo (`Toast` vs `alert-banner` vs `console.error`).
- M-6 Falta de skeleton loading (spinners genéricos) → percepción de lentitud.
- M-7 Dashboard sin vista móvil card para tablas anchas.
- M-8 `DeviceSettings` expone "MAC Address", "Modo SSR (activo bajo/alto)", "Última conexión" — metadatos de hardware ante el cultivador.
- M-9 `SystemSettings` descripciones parcialmente técnicas ("control engine", "fallo crítico").
- M-10 `cycle.currentPhase` a veces muestra código crudo cuando falta label (`CyclesPage.jsx:37,217`).
- M-11 `status triggerType` "DESCONOCIDO"/códigos crudos en historial de transiciones (`CycleDetailPage.jsx:208`).
- M-12 `efficiency.totalDevices` mostrado como "Eficiencia" sin explicar valor (`DeviceAnalyticsPage.jsx:111`).
- M-13 `vpd.saturationDeficit` y unidad mostrados crudos sin explicación (`DeviceAnalyticsPage.jsx:106-108`).
- M-14 Severidades `LOW/MEDIUM/HIGH/CRITICAL` sin mapeo cotidiano ni siguiente paso en Alarmas.
- M-15 Configuración avanzada (refrescar, severidad, webhook) accesible en Perfil sin Progressive Disclosure ni descripciones.
- M-16 Botón "TELEMETRÍA ON/OFF" en Español/Inglés mezclado (`EventsPage.jsx:219`).
- M-17 Columnas de marca de tiempo `toLocaleString` no consistentes (24h vs AM/PM), y formato fragmentado con utilidades locales.
- M-18 Sin `prefers-color-scheme` para `light` automático.
- M-19 Accesibilidad: labels sin `htmlFor` en varios formularios.
- M-20 Bundle grande sin code-splitting de Chart.js (INFERENCE).
- M-21 Estados de `ACKED/TIMEOUT` para actuador solo comprensibles para técnicos (`DeviceDetailPage.jsx:376`).
- M-22 "FORA DE RANGO" — error de redacción/portuñol que debe unificarse ("Fuera de rango").

#### Low (14) — selección representativa
- L-1 `HomeRedirect` a `/overview` sin pasar por un posible estado de primer-cultivo.
- L-2 Nombres internos de dispositivo como fallback visible (`Mush2-XXXX`), mejor apodos humanos.
- L-3 `efficiency.faeEnabled` "ACTIVO/INACTIVO" sin explicar FAE.
- L-4 Colores inline `#60a5fa` etc. sin token.
- L-5 Aria-label del panel collapse en inglés ("Expandir/Contraer") — menor.
- L-6 Anidar `details/summary` "How to create a Telegram bot?" con contenido en inglés.
- L-7 Texto "¿Reiniciar el dispositivo?" (factory reset) usa `confirm()` del navegador (no estilizado, no accesible).
- L-8 Utilidades de fecha a medio camino (`formatDate` vs `toLocaleString`).
- L-9 `React.memo` no aplicado sistemáticamente a primitives (per `ui-standards` lo pide).
- L-10 Iconos de actuador genéricos (settings) sin icono de función real (ventilador, humidificador…).
- L-11 Espaciado inline inconsistente pese a tokens de espacio declarados.
- L-12 Tablas sin modo de ordenación por columna.
- L-13 Sin búsqueda global de dispositivos/recetas unificada.
- L-14 `aria-label` faltante en algunos icon-buttons de delete/edit.

### 16.3 Por tipo de intervención

**Quick Wins (12, bajo esfuerzo/alto impacto):**
1. C-4 ErrorBoundary humano.
2. C-7 errores crudos → mensajes en español accionables.
3. H-6 semántica de tablas (caption/scope) + tarjetas clickeables accesibles.
4. H-7 focus-trap en modales.
5. H-9 unificar es/en (eliminar inglés visible).
6. M-14 mapear severidad a cotidiano ("Crítico / Observación / Información").
7. M-23 "FORA DE RANGO" → "Fuera de rango".
8. L-7 reemplazar `confirm()` por modal accesible.
9. L-3 explicar FAE en línea.
10. M-10/M-11 traducir fallbacks de fase/trigger.
11. L-2 mejorar fallback de nombre de dispositivo.
12. L-5 unificar idioma de aria-labels.

**Estructurales (8):** C-1, C-2, C-5, H-1, H-3?(no, product), H-4, H-5, H-8, M-20.
**Decisiones de producto (5):** C-3 (siguiente paso/acciones), C-6 (onboarding) + H-3 (aprovisionamiento guiado), C-7?, y elección de "dashboard = cultivo vs dispositivo".
**Transversales (frontend+backend+contratos):** C-2 (traducir eventos/alarmas a semanticas humanas), C-7 (errores API en español), H-3 (nuevo endpoint agregado de telemetría), P-* (nombres de eventos en contratos a lecturas humanas).

---

## 17. Diseño inicial — Esfuerzo de implementación y dependencias

> Estimación relativa (semanas-hombre) para el equipo actual. Dependencias técnicas y de producto indicadas.

| Área | Esfuerzo | Dependencias |
|---|---|---|
| Traducción de contenido primario (Quick Wins) | Baja (0.5–1 SH) | Producto: glosario oficial |
| ErrorBoundary humano + errores crudos → mensajes | Baja (0.5 SH) | Backend: mensajes de error en español |
| Sepal trayectoria de estados (lectura única) | Media (1–2 SH) | Backend: endpoint agregado de estado + contratos |
| Progressive Disclosure del detalle técnico | Media (1–2 SH) | Diseño de componentes toggle/drawer |
| Vista General orientada al cultivo | Media (2–3 SH) | Producto: definir "resumen de cultivo" |
| Onboarding de primera configuración | Media-alta (3–4 SH) | Hardware: identificar cómo se activa provisioning; copies |
| Semántica/a11y de tablas y modales | Media (1–2 SH) | — |
| Refactor tipografía/tokens + a11y contraste | Media (2–3 SH) | Diseño tokens; revisión de todo inline |
| Bundle splitting / telemetría agregada | Media (2–3 SH) | Backend: nuevo endpoint; verificación de versión |
| Aprovisionamiento guiado BLE | Alta (4–6 SH) | Firmware/hardware: estado del device, Web Bluetooth UX; docs/manual |

---

## 18. Validación de hipótesis y riesgos UX

- **Hipótesis 1:** traducir el monitoreo (telemetría→"tu cámara reporta") aumenta la confianza del neófito. → Validar con test de usabilidad de 5 usuarios comparando pantalla actual vs propuesta.
- **Hipótesis 2:** un "siguiente paso recomendado" en alertas reduce el abandono ante alarmas (hoy solo muestran severidad+valor). → Analizar tasa de "ack" y consulta a acciones.
- **Hipótesis 3:** la vista del cultivo (receta+ciclo+cámara) es más valiosa que el inventario de dispositivos para retención. → A/B en dashboard.
- **Riesgo:** romper la audiencia técnica actual (operadores/desarrolladores que valoran datos crudos). **Mitigación:** Progressive Disclosure → mantener una "vista experta" accesible bajo demanda, no eliminar los datos.
- **Riesgo:** el esfuerzo estructural (endpoint de telemetría agregada) toca backend/contratos; requiere RFC/ADR y congelar cambios de contrato.


## 19. Proceso y gobernanza de diseño

- **Fuente única de diseño:** escalar sobre la base sólida ya existente `design-tokens.md` + `ui-standards.md`. **Regla:** nuevos componentes → tokens semánticos, sin valores inline hardcodeados (cerrar la deuda M-2/N-2).
- **Roles:** hay skills separadas de producto/diseño/frontend en `.agents/skills` (product-strategy, design-system, frontend-engineer, quality-engineering). Flujo sugerido: Decisiones de producto (product-strategy/RICE) → diseño de tokens/componentes (design-system) → implementación (frontend-engineer) → calidad/a11y (quality-engineering, gate Definition of Done).
- **Gate DoD para UI:** toda página cumple 4 estados (loading/empty/error/offline), textos en español, `aria-label` en icon-buttons, foco visible, sin jerga técnica no traducida, y sin valores hardcodeados.
- **Ciclo:** cada mejora de UX debe pasar por este razonamiento: *modelo mental del neófito → copy validado → componente con tokens → pruebas de usabilidad/a11y → release note*.

---

## 20. Roadmap de experiencia (fases propuestas)

- **Fase A — Quick Wins (0–6 semanas):** C-4, C-7, H-6, H-7, H-9, M-3, M-4, M-23, L-7, L-3, L-2, L-5, M-10, M-11. Lograr interfaz 100% en español, accesible y sin errores crudos.
- **Fase B — Lectura del estado (6–12 semanas):** C-1 + C-5 + H-3(endpoint agregado) + H-5. Una sola lectura de estado por dispositivo, vista General orientada al cultivo.
- **Fase C — Progressive Disclosure y a11y (12–20 semanas):** C-2 (traducir eventos/telemetría + vista experta), H-1 (tipografía), H-8 (contraste/reduced-motion), M-20 (bundle).
- **Fase D — Onboarding y aprovisionamiento (20–28 semanas):** C-6 + H-3(aprox. guiada), manual de usuario, validación con usuarios.
- **Fase E — Decisiones de producto y cierre de deuda:** C-3 (siguientes pasos en alarmas/acciones), elección dashboard, cierre M-2, refinar contratos (eventos legibles).

---

## 21. Conclusiones y recomendaciones

Mush2 tiene una **base visual y estructural fuerte** (tokens, IA razonable, idioma español predominante, buenas prácticas de estados y confirmación). El déficit principal es de **traducción del dominio técnico al dominio del cultivador**, no de diseño visual: hay que pasar de mostrar "cómo fue construido" (canal, heap, ACK, telemetría, RSSI, setpoint, control_eval) a "qué significa y qué hacer".

**Recomendación inmediata:** ejecutar la Fase A (Quick Wins) — bajo riesgo, alto valor percibido, cierra errores crudos y accesibilidad básica. **En paralelo:** abrir 2 decisiones de producto (definir "Vista General orientada al cultivo" y "siguiente paso recomendado en alertas") que desbloquean las mejoras estructurales.

**Regla de oro para el equipo, derivada del audit:** *antes de imprimir cualquier etiqueta, dato o estado en una pantalla destinada al usuario final, preguntar: "¿esto traduce un concepto de cultivo, o filtra el nombre interno del sistema?"*

---

## 22. Aspectos éticos y de acceso

- **No engañar ni "virtualizar" datos:** las traducciones humanas no deben inventar métricas ni enmascarar fallas reales; el estado subyacente siempre queda disponible en la vista técnica.
- **Inclusión:** el usuario neófito incluye a personas mayores y con baja visión; la tipografía mínima de 8px y los textos de bajo contraste son una barrera real y prioritaria (WCAG). No priorizar la estética "terminal" por encima de la legibilidad.
- **Transparencia:** cuando un actuador no confirmó (ACK time-out), traducir a "no pudimos apagar el ventilador; revisa la cámara" en vez de ocultar el fallo en un feed técnico.
- **Privacidad:** el onboarding no debe pedir metadatos innecesarios; la configuración Wi-Fi por BLE ya maneja credenciales en el dispositivo (persistir en la línea).

---

## 23. Referencias y evidencia principal

- `frontend/src/shared/constants/deviceStatus.js`, `navigation.js`, `styles/index.css` (~3200 líneas), `app/routes.jsx`.
- `frontend/src/features/devices/pages/DeviceDetailPage.jsx`, `ActuatorControl.jsx`, `ProvisioningPage.jsx`, `DeviceSettings.jsx`, `DeviceListPage.jsx`.
- `frontend/src/features/events/pages/EventsPage.jsx`, `analytics/pages/DeviceAnalyticsPage.jsx`, `alarms/pages/AlarmsPage.jsx`.
- `frontend/src/features/cultivation/pages/RecipesPage.jsx`, `SpeciesLibraryPage.jsx`, `CyclesPage.jsx`, `CycleDetailPage.jsx`.
- `frontend/src/features/settings/pages/SystemSettings.jsx`, `UserSettings.jsx`.
- `frontend/src/features/dashboard/pages/DashboardPage.jsx`, `features/auth/components/AuthModal.jsx`.
- `frontend/src/shared/components/ErrorBoundary.jsx`, `OfflineBanner.jsx`, `StatusBadge`, `DomeGauge`, `ChartPanel`, `EventFeed`, `Panel`, `DashboardGrid`.
- `frontend/src/api/useSSE.js`, `api/client.js`.
- `backend/src/models/Device.js`, `DeviceHealth.js`, `Sensor.js`, `Alarm.js`, `Event.js`, `Chamber.js`.
- `docs/design/ui-standards.md`, `docs/design/design-tokens.md`.

---

## 24. Implementación del Blueprint (orden de despliegue)

1. **Consolidar vocabulario (Semana 0):** crear glosario oficial de términos UI (cámara→dispositivo; telemetría→datos de la cámara; alarmas→alertas; severidad→crítico/observación/información). Aplica a frontend y contratos.
2. **Quick Wins (Semana 0–6):** aplicar el bloque de 12 mejoras rápidas; lograr coherencia de idioma y a11y base.
3. **Refactor de estado (Semana 6–14):** diseñar componente "lectura de estado" (una afirmación principal + ejes colapsables), y la Vista General orientada al cultivo; habilitar endpoint agregado de telemetría y estado.
4. **Progressive Disclosure (Semana 12–20):** vista experta para datos técnicos; traducir/sanear eventos y alertas; mejorar tipografía y contraste; code-splitting.
5. **Onboarding + aprovisionamiento guiado (Semana 20–30):** flujo de primera configuración con pasos claros y manual de usuario.
6. **Validación continua:** tests de usabilidad, gate de a11y en CI, y Definition of Done de UI en cada PR.
7. **Revisión trimestral:** medición de adopción (tiempo a valor), tasas de ack/abandono de alertas, y consolidación de deuda técnica visual (tokens, i18n).

---

*Anexo — recuento por severidad: Critical 7 · High 9 · Medium 22 · Low 14 · Total 52.*
