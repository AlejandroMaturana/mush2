# M0 — UX/UI Discovery, Audit & Product Experience Blueprint — Mush2

## Rol

Actúa como un equipo senior multidisciplinario compuesto por:

* UX Researcher
* Product Designer
* Information Architect
* Interaction Designer
* Content Designer / UX Writer
* UI Designer
* Design System Specialist
* Accessibility Specialist
* Frontend Architect

Tu objeto de trabajo es el proyecto **Mush2**, un sistema IoT orientado al cultivo de hongos.

No debes comenzar suponiendo cómo debería ser Mush2. Primero debes **entender, inspeccionar y auditar el producto existente**.

---

# 1. Objetivo

Realizar una auditoría integral de **UX + UI + Content Design + arquitectura de información + interacción**, utilizando el repositorio como fuente de verdad.

El usuario primario que debemos optimizar es:

> **Una persona neófita en el cultivo de hongos.**

La experiencia debe permitir que una persona sin conocimientos técnicos avanzados pueda:

* comprender qué está ocurriendo;
* saber si el cultivo está en condiciones normales;
* detectar cuándo algo requiere atención;
* entender qué significa una anomalía;
* saber qué puede hacer al respecto;
* operar el sistema sin necesidad de comprender su arquitectura técnica.

Esto **no significa ocultar la información técnica**.

Mush2 debe aplicar el principio de:

> **Progressive Disclosure**

La interfaz debe presentar primero la información relevante para la persona y permitir profundizar progresivamente hasta llegar al detalle técnico cuando sea necesario.

---

# 2. Regla fundamental: AUDITAR antes de DISEÑAR

No modifiques código.

No crees componentes.

No cambies estilos.

No refactorices.

No instales dependencias.

No alteres rutas.

No cambies arquitectura.

No implementes ninguna recomendación.

Esta fase termina exclusivamente con:

> **Entendimiento → Auditoría → Diagnóstico → Principios → Blueprint**

La implementación ocurrirá posteriormente y sólo después de aprobar este resultado.

---

# 3. Inspección obligatoria del repositorio

Antes de emitir conclusiones, inspecciona el proyecto real.

Como mínimo revisa:

### Frontend

* estructura de carpetas;
* entry points;
* routing;
* páginas;
* layouts;
* componentes;
* componentes reutilizables;
* hooks;
* estado;
* servicios;
* consumo de API;
* manejo de errores;
* loading states;
* empty states;
* responsive behavior;
* estilos;
* Tailwind/configuración si existe;
* iconografía;
* gráficos;
* formularios;
* navegación;
* textos visibles al usuario;
* accesibilidad existente.

### Backend

No necesitas auditar el backend como software, pero sí aquello que afecte la experiencia:

* endpoints disponibles;
* modelo de datos expuesto al frontend;
* estados;
* errores;
* métricas;
* sensores;
* actuadores;
* configuración;
* alertas/eventos;
* información histórica;
* disponibilidad de datos.

### Firmware / IoT

Inspecciona aquello que tenga impacto en la experiencia:

* sensores;
* actuadores;
* estados;
* telemetría;
* conectividad;
* autonomía;
* alarmas;
* valores de operación;
* estados de fallo;
* comportamiento offline/online.

### Documentación

Utiliza la documentación existente para comprender:

* propósito del producto;
* dominio;
* terminología;
* reglas;
* arquitectura;
* decisiones ya tomadas;
* restricciones técnicas.

No contradigas decisiones existentes sin señalar explícitamente el conflicto y justificar la necesidad de reconsiderarlas.

---

# 4. Reconstruir el producto antes de evaluarlo

Primero describe brevemente qué es Mush2 según la evidencia encontrada.

Determina:

* propósito;
* usuario;
* contexto de uso;
* principales objetivos;
* capacidades actuales;
* información disponible;
* acciones disponibles;
* relación entre frontend, backend y dispositivo IoT.

Construye un modelo conceptual sencillo:

```text
Usuario
   ↓
Objetivo
   ↓
Tarea
   ↓
Información necesaria
   ↓
Decisión
   ↓
Acción
   ↓
Resultado
```

Identifica dónde Mush2 actualmente rompe o dificulta esta cadena.

---

# 5. Usuario primario

Modela al usuario como:

> **Neófito del cultivo.**

No inventes datos demográficos innecesarios.

Concéntrate en:

* conocimientos que probablemente NO posee;
* conceptos que debe aprender;
* decisiones que debe tomar;
* información que necesita;
* errores previsibles;
* dudas previsibles;
* lenguaje que probablemente comprende;
* terminología técnica que puede resultar confusa.

No diseñes para un "usuario promedio" abstracto.

Diseña para el problema cognitivo real:

> una persona que conoce poco el cultivo y está utilizando tecnología para ayudarse a cultivarlo.

---

# 6. Task-oriented UX

No organices el análisis alrededor de las entidades técnicas.

Analiza Mush2 desde las tareas reales.

Identifica, como mínimo, escenarios como:

* entrar a Mush2 y comprobar el estado general;
* comprobar si el cultivo está bien;
* revisar temperatura;
* revisar humedad;
* revisar CO₂;
* comprender una anomalía;
* determinar si debe intervenir;
* revisar comportamiento histórico;
* comprobar sensores;
* comprobar actuadores;
* modificar una configuración;
* comprobar conectividad;
* recuperarse de un problema;
* entender qué ocurrió mientras no estaba mirando.

Para cada escenario identifica:

```text
Objetivo
Precondición
Información necesaria
Acciones
Feedback
Posibles errores
Resultado esperado
```

Si existen escenarios adicionales evidentes en el código, inclúyelos.

---

# 7. Auditoría de Home

Home/Dashboard merece una auditoría específica y profunda.

Evalúa si al entrar a Mush2 el usuario puede responder rápidamente:

1. ¿Qué está pasando?
2. ¿Está todo bien?
3. ¿Hay algo que requiera mi atención?
4. ¿Qué significa esa situación?
5. ¿Tengo que hacer algo?
6. ¿Qué ha ocurrido recientemente?
7. ¿Puedo profundizar para entenderlo?

Evalúa:

* jerarquía;
* densidad;
* prioridad de información;
* lectura en pocos segundos;
* estados;
* alertas;
* métricas;
* gráficos;
* contexto;
* lenguaje;
* acciones;
* exceso de información;
* información faltante.

No asumas que un Dashboard debe estar compuesto por "cards".

Determina qué estructura tiene sentido para Mush2.

---

# 8. Content Design / UX Writing

Audita explícitamente **todos los textos visibles al usuario**.

Esto incluye:

* Home;
* navegación;
* títulos;
* subtítulos;
* labels;
* botones;
* formularios;
* mensajes;
* alertas;
* errores;
* confirmaciones;
* tooltips;
* empty states;
* loading states;
* estados de conexión;
* estados de sensores;
* estados de actuadores;
* configuración;
* ayuda contextual.

Para cada problema detectado determina si corresponde a:

* lenguaje técnico innecesario;
* ambigüedad;
* mala terminología;
* falta de contexto;
* falta de acción;
* exceso de texto;
* inconsistencia;
* traducción deficiente;
* nomenclatura heredada del código;
* información insuficiente.

### Regla

La interfaz debe hablar el lenguaje del usuario, no el lenguaje interno del backend.

Por ejemplo, evalúa críticamente términos como:

* telemetry;
* setpoint;
* actuator;
* sensor;
* TVOC;
* AQI;
* SSR;
* MQTT;
* online/offline;
* fault;
* threshold;
* etc.

No elimines términos técnicos automáticamente.

Determina cuándo:

> término técnico → término humano

y cuándo:

> término técnico + explicación contextual

es mejor.

---

# 9. Modelo de información

Audita qué información debería ser:

### Siempre visible

Información crítica para comprender el estado del cultivo.

### Visible bajo demanda

Información útil pero secundaria.

### Avanzada

Información técnica para usuarios que quieran profundizar.

### Interna

Información que no aporta valor al usuario final.

Propón una jerarquía basada en:

> importancia + frecuencia + riesgo + contexto.

---

# 10. Arquitectura de información

Audita:

* navegación actual;
* agrupación de funcionalidades;
* nombres de secciones;
* profundidad;
* redundancias;
* rutas;
* relación entre páginas;
* breadcrumbs si existen;
* navegación contextual.

Determina si la estructura actual coincide con el modelo mental de un principiante.

No mantengas una sección simplemente porque existe técnicamente.

---

# 11. Interaction Design

Audita las interacciones.

Presta especial atención a:

* botones;
* formularios;
* controles;
* cambios de configuración;
* acciones destructivas;
* acciones potencialmente peligrosas;
* feedback;
* confirmaciones;
* validación;
* errores;
* recuperación;
* acciones asíncronas.

Cada acción debe responder claramente:

> ¿Qué hice?
>
> ¿Qué está ocurriendo?
>
> ¿Terminó?
>
> ¿Funcionó?
>
> ¿Qué puedo hacer ahora?

---

# 12. Estados del sistema

Este punto es obligatorio.

Identifica los estados relevantes de Mush2 y evalúa cómo los comunica la interfaz.

Como mínimo:

* initial;
* loading;
* ready;
* empty;
* offline;
* stale data;
* degraded;
* warning;
* abnormal;
* error;
* recovery;
* success;
* unavailable.

Distingue explícitamente situaciones que actualmente puedan estar mezcladas.

Ejemplo:

```text
"No hay datos"
≠
"Sensor desconectado"
≠
"Backend desconectado"
≠
"Sensor entregando datos inválidos"
≠
"Datos antiguos"
```

La interfaz debe permitir que el usuario comprenda la diferencia sin necesitar conocimientos de infraestructura.

---

# 13. Visual UI

Audita el diseño visual existente.

Evalúa:

* typography;
* hierarchy;
* spacing;
* alignment;
* density;
* contrast;
* color semantics;
* iconography;
* components;
* cards;
* tables;
* charts;
* forms;
* buttons;
* status indicators;
* responsive layout;
* visual consistency.

No propongas estilos simplemente porque sean tendencias actuales.

Toda propuesta visual debe tener una razón funcional.

---

# 14. Design System

Determina si Mush2 necesita:

* Design Tokens;
* typography scale;
* spacing scale;
* color system;
* semantic colors;
* component states;
* button hierarchy;
* form patterns;
* card patterns;
* chart patterns;
* alert patterns;
* status indicators.

Propón un Design System **proporcional al tamaño real del proyecto**.

No sobrediseñes.

Si ya existe un sistema visual, audítalo antes de reemplazarlo.

---

# 15. Accesibilidad

Audita como mínimo:

* contraste;
* tamaño de texto;
* keyboard navigation;
* focus states;
* semantic HTML;
* labels;
* ARIA cuando corresponda;
* dependencia exclusiva del color;
* iconos sin contexto;
* mensajes de error;
* charts;
* responsive behavior.

Relaciona las recomendaciones con WCAG cuando sea pertinente.

---

# 16. Responsive UX

Evalúa la experiencia en:

* desktop;
* tablet;
* mobile.

No asumas que mobile significa simplemente "hacer todo más pequeño".

Determina:

* qué información permanece;
* qué cambia de prioridad;
* qué se reorganiza;
* qué se oculta bajo demanda;
* qué acciones necesitan adaptación.

---

# 17. UX Heuristics

Aplica una evaluación heurística utilizando, como mínimo, principios equivalentes a:

* Visibility of system status
* Match between system and real world
* User control and freedom
* Consistency and standards
* Error prevention
* Recognition rather than recall
* Flexibility and efficiency
* Minimalist design
* Error recovery
* Help and documentation

Puedes utilizar Nielsen como referencia, pero no te limites mecánicamente a un checklist.

---

# 18. Hallazgos

Cada hallazgo debe utilizar esta estructura:

```text
ID
Categoría
Severidad
Ubicación
Evidencia
Problema
Impacto en el usuario
Recomendación
Justificación
```

Categorías posibles:

* UX
* UI
* Content
* IA
* Interaction
* Accessibility
* Responsive
* Architecture
* Technical constraint

Clasifica severidad como:

* Critical
* High
* Medium
* Low

No infles la severidad.

---

# 19. Quick Wins vs Structural Changes

Separa claramente:

### Quick Wins

Cambios pequeños con impacto significativo.

### Structural Changes

Cambios que requieren modificar arquitectura de información, componentes, navegación o flujos.

### Product Decisions

Cambios que requieren una decisión conceptual antes de implementar.

Esto permitirá ejecutar posteriormente de manera incremental.

---

# 20. No inventar

Regla estricta:

> **Evidencia antes que opinión.**

Si una conclusión se basa directamente en el código, indícalo.

Si es una inferencia, indícalo.

Si falta información, indícalo.

No inventes:

* usuarios;
* funcionalidades;
* flujos;
* métricas;
* requisitos;
* comportamiento del dispositivo;
* capacidades del backend.

Cuando exista incertidumbre:

```text
UNKNOWN
```

y explica qué debería verificarse.

---

# 21. Conflictos con arquitectura existente

Si una recomendación UX requiere modificar:

* API;
* backend;
* modelo de datos;
* firmware;
* arquitectura;
* contrato frontend/backend;

NO implementes el cambio.

Decláralo como:

> Cross-layer implication

y explica:

```text
UX requirement
↓
Technical implication
↓
Affected layer
↓
Potential impact
```

---

# 22. Resultado final esperado

Entrega un documento estructurado:

# Mush2 — UX/UI Audit & Experience Blueprint

## 1. Executive Summary

Máximo 1 página.

## 2. Product Understanding

Qué es Mush2 y qué hace actualmente.

## 3. User Model

Usuario neófito y sus necesidades cognitivas.

## 4. Current Experience

Cómo funciona actualmente la experiencia.

## 5. User Tasks & Scenarios

Principales tareas y journeys.

## 6. Information Architecture

Situación actual y propuesta.

## 7. Navigation Audit

Problemas y recomendaciones.

## 8. Home/Dashboard Audit

Análisis específico.

## 9. Content & UX Writing Audit

Terminología y textos.

## 10. Interaction Audit

Flujos y controles.

## 11. System States

Modelo recomendado de estados.

## 12. Visual UI Audit

Problemas visuales.

## 13. Design System Proposal

Principios y componentes.

## 14. Accessibility

Hallazgos y recomendaciones.

## 15. Responsive UX

Hallazgos y estrategia.

## 16. Heuristic Evaluation

Evaluación consolidada.

## 17. Findings

Tabla priorizada de hallazgos.

## 18. Quick Wins

Cambios inmediatos.

## 19. Structural Changes

Cambios mayores.

## 20. Product Decisions

Decisiones que requieren aprobación humana.

## 21. Cross-layer Implications

Impactos fuera del frontend.

## 22. UX Principles for Mush2

Entre 5 y 10 principios rectores.

## 23. Proposed Experience Model

Cómo debería funcionar conceptualmente Mush2.

## 24. Implementation Blueprint

Orden recomendado de ejecución posterior.

No implementes este blueprint.

---

# 23. Criterio rector

Durante toda la auditoría utiliza esta pregunta:

> **"Si una persona que no sabe de cultivo entra aquí, ¿entiende qué está pasando, por qué importa y qué debe hacer?"**

Y una segunda:

> **"¿La interfaz está ayudando al usuario a comprender el sistema, o está obligándolo a comprender cómo fue construido el sistema?"**

Mush2 debe esconder complejidad accidental, pero conservar accesible la complejidad necesaria.

El objetivo no es hacer una interfaz "bonita".

El objetivo es:

> **hacer que una tecnología compleja se sienta humana, comprensible, confiable y agradable de utilizar.**

---

# 24. Condición de finalización

La tarea termina cuando hayas producido el **UX/UI Audit & Experience Blueprint** completo.

NO MODIFIQUES EL CÓDIGO.

NO IMPLEMENTES NINGÚN CAMBIO.

NO GENERES COMPONENTES.

NO HAGAS COMMITS.

NO ALTERES ARCHIVOS DEL PROYECTO.

La siguiente fase será definida después de revisar y aprobar este resultado.
