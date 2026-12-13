# Subsistema de actuadores SSR de Mush2

Este documento describe el comportamiento que implementan el firmware y el backend de Mush2. Las referencias `ruta:línea` apuntan a los archivos fuente indicados. Las salidas de software y los ACK se distinguen de una medición física: el código observado no confirma que la carga haya recibido energía.

## S1 — Inventario de hardware y pines

EDD-006 describe cuatro relés SSR conectados a GPIO del ESP32-S3 y asigna una función fija a cada canal (`docs/EDD/EDD-006-mapeo-canales-actuadores.md:19-26,117-123`). El mapeo de firmware coincide: CH1 ventilación, CH2 calefacción, CH3 humidificación y CH4 iluminación (`firmware/src/channel_mapping.h:7-17`).

La configuración de ejemplo asigna GPIO 4/5 a I2C para los sensores AHT21 y ENS160, GPIO 48 al LED RGB integrado y GPIO 6 al botón. Los GPIO 11-14 quedan asignados a los SSR (`firmware/src/config.example.h:123-144,178-179`). Esto es el inventario de pines asignados por esos archivos, no una certificación de que los GPIO no listados estén eléctricamente libres en una placa concreta.

La interfaz documentada entre MCU y carga es la salida GPIO hacia el canal correspondiente del módulo SSR; EDD-006 no especifica un modelo de módulo ni detalla circuitería intermedia adicional (`docs/EDD/EDD-006-mapeo-canales-actuadores.md:19-26`). La configuración de ejemplo declara `SSR_ACTIVE_LOW 1`; la implementación del controlador, sin embargo, usa `_activeLow`, inicialmente `true` y cargado desde NVS con valor por defecto `true`. El poller HTTP puede actualizarlo con `ssrActiveLow` (`firmware/src/config.example.h:142-144`; `firmware/src/ssr_controller.cpp:4-14,25-30,105-130`; `firmware/src/http_poller.cpp:430-465`; `firmware/src/tasks.cpp:577-579`).

| Canal | GPIO | Polaridad de salida | Función | Protecciones aplicadas por firmware | Evidencia |
|---|---:|---|---|---|---|
| CH1 | 11 | Configurable; por defecto activo en LOW | Ventilación | En sobretemperatura se fuerza ON. Ante fallo de sensor o bloqueo de actuación se fuerza OFF. | `firmware/src/channel_mapping.h:14`; `firmware/src/config.example.h:137,142-144`; `firmware/src/tasks.cpp:373-407`; `firmware/src/ssr_controller.cpp:25-42` |
| CH2 | 12 | Configurable; por defecto activo en LOW | Calefacción | En sobretemperatura se fuerza OFF. Ante fallo de sensor o bloqueo de actuación se fuerza OFF. | `firmware/src/channel_mapping.h:15`; `firmware/src/config.example.h:138,142-144`; `firmware/src/tasks.cpp:373-407`; `firmware/src/ssr_controller.cpp:25-42` |
| CH3 | 13 | Configurable; por defecto activo en LOW | Humidificación | La histéresis la desactiva ante ventilación/temperatura alta; el control remoto por canal puede reemplazar esa salida. Fallo de sensor o bloqueo fuerza OFF. | `firmware/src/channel_mapping.h:16`; `firmware/src/config.example.h:139,142-144`; `firmware/src/hysteresis_controller.cpp:188-217`; `firmware/src/tasks.cpp:381-407` |
| CH4 | 14 | Configurable; por defecto activo en LOW | Iluminación | La histéresis decide su estado; el control remoto por canal puede reemplazar esa salida. Fallo de sensor o bloqueo fuerza OFF. | `firmware/src/channel_mapping.h:17`; `firmware/src/config.example.h:140,142-144`; `firmware/src/tasks.cpp:381-407` |

El pin del botón está declarado activo en LOW con pull-up interno y el LED RGB usa un único pin; no se asignan a canales SSR (`firmware/src/config.example.h:130,177-179`; `firmware/src/button_driver.cpp:8-25`).

## S2 — Cadena de encendido, de punta a punta

```text
Orden MQTT o estado deseado recibido por HTTP
    → actuatorDesired[] / actuatorMode[]
    → taskSSR: control, arbitraje y protecciones
    → SSRController::setChannel(canal, estado)
    → pinMode(OUTPUT) y digitalWrite(GPIO, nivel resuelto por polaridad)
    → entrada del canal del módulo SSR
    → carga conectada al SSR
                         ↑
        aquí termina la observación del firmware:
        no hay lectura de retorno del SSR ni de la carga
```

La inicialización asigna los pines como salidas, escribe el nivel de OFF y registra estado lógico OFF (`firmware/src/ssr_controller.cpp:16-22`). Con activo-LOW, `resolvePinState(1)` devuelve LOW para ON y `resolvePinState(0)` devuelve HIGH para OFF; con activo-HIGH invierte esos niveles (`firmware/src/ssr_controller.cpp:25-31`).

`setChannel()` acepta canales 1-4, ignora un canal fuera de rango y no hace nada si el estado pedido ya coincide con el estado guardado en RAM. Si cambia, primero actualiza `state` y `since`, y luego llama `digitalWrite()` (`firmware/src/ssr_controller.cpp:33-42`). El parámetro de estado no se valida como estrictamente 0/1 en esta función; los caminos habituales de órdenes lo convierten a esos valores (`firmware/src/mqtt_client.cpp:284-285`; `firmware/src/http_poller.cpp:439-445`).

`getChannel()` y `getStateArray()` devuelven los campos `state` guardados por el controlador, no una lectura del GPIO, del módulo SSR ni de la carga (`firmware/src/ssr_controller.cpp:44-53`; `firmware/src/ssr_controller.h:11-16,23-25`).

La tarea `taskSSR` se crea durante el arranque, después de `ssr.init()` (`firmware/src/main.ino:232,359`). En cada iteración consulta sensores, llama a `hyst.evaluate()`, copia las salidas, aplica `actuatorDesired` a los canales cuyo modo es REMOTE y llama a `setChannel()` para CH1-CH4 (`firmware/src/tasks.cpp:350-407`). El periodo declarado para la tarea es 250 ms (`firmware/src/config.example.h:169`; `firmware/src/tasks.cpp:465`). En SAFE y OTA_UPDATING fuerza todos los SSR a OFF; si los sensores están válidos, la sobretemperatura fuerza CH1 ON y CH2 OFF después del override remoto, y `sensorFailed` fuerza los cuatro OFF después de esa regla (`firmware/src/state_machine.h:39-43`; `firmware/src/tasks.cpp:371-407`).

**Límites temporales del controlador:**

- El constructor fija `minOnTime=3000` ms y `maxOnTime=0` en cada canal (`firmware/src/ssr_controller.cpp:4-14`).
- `processCommand("ON")` rechaza con `BUSY` si el canal está OFF y todavía no ha transcurrido `minOnTime` desde `since` (si `since > 0`). Por tanto, el código limita el tiempo OFF antes de permitir otro ON; no impone una duración mínima encendido. `OFF` se acepta directamente (`firmware/src/ssr_controller.cpp:73-102`).
- El camino de control periódico llama directamente a `setChannel()`, no a `processCommand()` (`firmware/src/tasks.cpp:404-407`). No hay una llamada a `processCommand()` en ese camino de firmware; por ello la comprobación de `minOnTime` no lo limita.
- `loop()` apaga un canal al superar `maxOnTime` solo si ese valor es mayor que cero. La tarea sí llama a `ssr.loop()` cada iteración, pero el valor observado se inicializa en cero y no se modifica en el controlador; así, el corte por `maxOnTime` está inactivo con esta implementación (`firmware/src/ssr_controller.cpp:4-14,61-70`; `firmware/src/tasks.cpp:459-465`).

## S3 — Camino de la orden

### MQTT

El backend publica en `mush2/{deviceId}/actuators`, con QoS 1 y `retain: false`. Cada payload contiene `cmdId`, `source`, `ts` y `command:{type:"ACTUATOR_SET",channel,value}`; `value` es booleano y se deriva del estado ON/OFF (`backend/src/services/mqttBridge.js:157-176`). El firmware se suscribe a ese tópico (`firmware/src/mqtt_client.cpp:186-194`).

En el formato canónico, el firmware convierte `command.channel` al canal y `command.value` a 0/1, fija modo REMOTE y envía el mensaje al callback; si `type` no es `ACTUATOR_SET`, lo marca `UNKNOWN_CMD` (`firmware/src/mqtt_client.cpp:270-306`). `mqttCommandCallback()` rechaza tipo desconocido y canal fuera de 1-4, ignora un `cmdId` duplicado reciente y, si acepta la orden, copia estado y modo a `actuatorDesired[]`/`actuatorMode[]`, persiste ambos en NVS y publica un ACK `OK` (`firmware/src/tasks.cpp:152-210`). El parser JSON inválido o sin objeto canónico retorna con log antes del callback, por lo que no genera ACK en esas ramas (`firmware/src/mqtt_client.cpp:260-278,308-318`).

Se conserva además una rama MQTT legacy con `actuators[]`: limita el procesamiento a cuatro entradas, mapea `"ON"` a 1 y el resto a 0; el callback ignora canales inválidos y persiste los arrays, pero este formato se identifica en el código como sin deduplicación ni ACK (`firmware/src/mqtt_client.cpp:310-349`; `firmware/src/tasks.cpp:89-127`).

### HTTP

La ruta `PATCH /actuators/:channel` valida `deviceId`, comando ON/OFF, canal 1-4, existencia del dispositivo y acceso del usuario. Actualiza el registro backend con el estado pedido y REMOTE, guarda `lastCommand`, `lastSeen` y una ventana `overrideUntil` de cinco minutos; luego notifica por WebSocket y publica el comando MQTT. La respuesta HTTP devuelve el estado registrado y `cmdId`, no una confirmación eléctrica (`backend/src/routes/actuators.js:78-133`; montaje de ruta en `backend/src/routes/index.js:37`).

Como fallback cuando Wi-Fi está conectado pero MQTT no lo está, `taskPoller` consulta HTTP y, tras una respuesta válida, copia los estados y modos por canal a `actuatorDesired[]`/`actuatorMode[]`; persiste esos arrays en NVS. Si la respuesta indica que no hay ciclo activo, pone los modos de todos los canales en LOCAL (`firmware/src/tasks.cpp:543-611`). El poller solicita `GET /api/v1/actuators?deviceId=...` (`firmware/src/http_poller.cpp:202-205`); el backend devuelve los estados y modos almacenados de sus filas `Actuator` y, cuando existe dispositivo, `ssrActiveLow` (`backend/src/routes/actuators.js:17-71`). El parser del firmware acepta solo canales 1-4, trata exactamente `"ON"` como encendido y exactamente `"REMOTE"` como modo remoto; otros valores caen a OFF/LOCAL (`firmware/src/http_poller.cpp:439-445`).

Así, el `PATCH` HTTP cambia primero el estado persistido por el backend y publica por MQTT; el GET HTTP del firmware es un camino distinto de sincronización/fallback. El modelo backend almacena `state`, `mode`, `lastCommand`, `lastAck`, `lastAckAt`, `lastSeen` y `overrideUntil` (`backend/src/models/Actuator.js:8-20`). En el firmware, los caminos canónico MQTT y HTTP guardan `desired[]`/`mode[]` en NVS (`firmware/src/tasks.cpp:202-208,581-586`).

## S4 — Qué se reporta y por qué canal

| Dato | Origen y significado | Canal de salida | Cadencia | Evidencia |
|---|---|---|---|---|
| `SSR: dddd` en `[STATS]` | Cuatro bits de `getStateArray()`: estado lógico en RAM del controlador, no medición física. | Serie | Una vez cada 60 s | `firmware/src/tasks.cpp:816-841`; `firmware/src/ssr_controller.cpp:44-53` |
| Temperatura, humedad, CO₂, TVOC, AQI y `ts` | Lecturas/valores compartidos de sensores. No incluye estado SSR. | MQTT `mush2/{deviceId}/telemetry` | Cada 10 s si Wi-Fi, MQTT y sensores están válidos | `firmware/src/tasks.cpp:791-805`; `firmware/src/mqtt_client.cpp:86-99` |
| `state`, `mode`, RSSI, MAC, versiones y `ts` | Estado general del dispositivo; no incluye estado por canal. | MQTT `mush2/{deviceId}/status` | Cada 60 s y al conectar | `firmware/src/tasks.cpp:806-814`; `firmware/src/mqtt_client.cpp:101-107,184-194,202-212` |
| `cmdId`, `channel`, `state`, `status`, `ts` | ACK del comando. `state` se toma de `msg->state`, es decir, eco del valor ordenado; el callback lo publica después de escribir `actuatorDesired[]` y persistir, no después de medir la carga. | MQTT `mush2/{deviceId}/ack` | Por evento de comando; solo si MQTT está conectado | `firmware/src/tasks.cpp:152-160,182-210`; tópico base y publicación en `firmware/src/mqtt_client.cpp:17-20,86-90` |
| `state`, `mode` por canal en `Actuator` | Estado guardado en backend: inicialmente el pedido del `PATCH`; al recibir ACK, el bridge lo actualiza usando el `data.state` recibido. No es una medición física. | Base de datos backend, disponible también por GET HTTP | Al procesar PATCH/ACK; lectura en cada poll HTTP | `backend/src/routes/actuators.js:34-38,108-132`; `backend/src/services/mqttBridge.js:179-207` |

El backend se suscribe a `mush2/+/ack`; el handler emite el evento ACK y guarda `state` como ON/OFF junto con `lastAck` y `lastSeen` (`backend/src/services/mqttBridge.js:55-64,113-115,179-210`). Ese registro refleja el valor del mensaje ACK recibido, no una observación independiente del SSR o de la carga.

## S5 — Fail-safe y límites

- **Sobretemperatura:** la configuración de ejemplo fija `TEMP_CRITICAL=32.0` y `TEMP_RECOVERY=28.0`. `setOverheat()` activa OH_ACTIVE con temperatura mayor o igual a la crítica y pasa a recuperación cuando baja estrictamente de la temperatura de recuperación (`firmware/src/config.example.h:197-198`; `firmware/src/hysteresis_controller.cpp:66-78`). Durante OH_ACTIVE, `evaluate()` produce ventilación ON y calefacción, humidificación e iluminación OFF (`firmware/src/hysteresis_controller.cpp:188-196`). En la tarea, el override remoto se aplica después de `evaluate()` y la corrección posterior de sobretemperatura fuerza solo CH1 ON y CH2 OFF; por tanto, los valores REMOTE de CH3/CH4 no se vuelven a forzar OFF por esa regla (`firmware/src/tasks.cpp:381-395`). Si `sensorFailed` está activo, la asignación posterior sí fuerza los cuatro canales OFF (`firmware/src/tasks.cpp:397-407`).
- **Fallo del sensor AHT21:** tras tres lecturas inválidas, `taskSensors` llama `ssr.setAll(0)`, activa `sensorFailed` y establece error; el control SSR también fuerza todos los canales OFF cuando procesa esa condición (`firmware/src/tasks.cpp:239-249,397-402`).
- **SAFE / OTA:** `blocksActuation()` es verdadero únicamente en ST_SAFE o ST_OTA_UPDATING; `taskSSR` llama entonces a `ssr.setAll(0)` (`firmware/src/state_machine.h:39-43`; `firmware/src/tasks.cpp:371-377`).
- **Pérdida de conectividad:** la pérdida de MQTT con Wi-Fi disponible habilita el polling HTTP de respaldo; si Wi-Fi no está conectado, ese poller no actualiza los estados. No hay en `taskSSR` una condición que, por la sola pérdida de MQTT/Wi-Fi, ordene `setAll(0)`; la tarea de control continúa evaluando mientras no esté bloqueada y los sensores estén válidos (`firmware/src/tasks.cpp:350-407,543-560`). En el arranque se pueden restaurar estados persistidos durante el hold window; al expirar, el poller pone deseo y modo en cero (`firmware/src/main.ino:242-265`; `firmware/src/tasks.cpp:591-608`).
- **Watchdog:** el watchdog software de la máquina de estados reinicia el MCU si no se alimenta durante 30 s; `taskSSR` lo alimenta y lo comprueba en su bucle. También registra la tarea en el task watchdog y llama a `esp_task_wdt_reset()` en cada iteración; la configuración de ejemplo declara timeout 10 s (`firmware/src/state_machine.cpp:6,131-137`; `firmware/src/tasks.cpp:350-362,459-465`; `firmware/src/main.ino:152`; `firmware/src/config.example.h:194`). Estos watchdogs detectan bloqueos/reinician; el camino de timeout software no llama explícitamente a `setAll(0)` antes de `ESP.restart()` (`firmware/src/state_machine.cpp:131-137`).
- **Min/max de encendido:** `minOnTime` se aplica únicamente en `processCommand()` y no en el camino periódico `setChannel()`; `maxOnTime` solo corta si es mayor que cero, pero el valor observado permanece inicializado en cero (`firmware/src/ssr_controller.cpp:4-14,61-102`; `firmware/src/tasks.cpp:404-407,459`).

## S6 — Límites: lo que Mush2 no hace

**El firmware no mide que un SSR haya conmutado ni que la carga esté energizada.**

- El controlador de producción configura GPIO como salida y usa `digitalWrite()`; guarda su propio `state` en RAM y sus getters devuelven ese valor. No hay lectura de retorno de SSR/carga en ese controlador (`firmware/src/ssr_controller.cpp:16-53`).
- En las fuentes de firmware revisadas no hay una ruta de sense de corriente, lectura de contacto, entrada de confirmación por canal ni lectura de estado eléctrico de la carga. EDD-006 describe el mapeo de salidas SSR, pero no documenta esos retornos (`docs/EDD/EDD-006-mapeo-canales-actuadores.md:19-26,117-123`).
- El ACK no es `observed`: reproduce el `state` de la orden. El backend lo persiste como estado del actuador, pero no tiene en ese flujo un valor físico medido (`firmware/src/tasks.cpp:182-210`; `backend/src/services/mqttBridge.js:179-207`).
- La prueba CH-T13 lee `digitalRead()` sobre dos GPIO configurados como OUTPUT; eso verifica niveles de salida del MCU para CH1/CH2 en ese caso, no la conmutación interna del relé ni la energía en la carga (`firmware/test/S3_test-actuator-chain/S3_test-actuator-chain.ino:235-260`).
- `SSR_ACTIVE_LOW` en `config.example.h` es un valor declarado para el ejemplo; el driver usa el campo runtime `_activeLow`, cargado desde NVS y actualizable por polling HTTP (`firmware/src/config.example.h:142-144`; `firmware/src/ssr_controller.cpp:4-14,105-130`; `firmware/src/tasks.cpp:577-579`).
- No hay aplicación de `minOnTime` en la ruta `taskSSR → setChannel()` y el corte `maxOnTime` está inactivo con el valor inicial cero (`firmware/src/ssr_controller.cpp:4-14,61-102`; `firmware/src/tasks.cpp:404-407,459`).

En consecuencia, el punto final observable por el software es el estado lógico almacenado y el nivel de salida ordenado al GPIO. Desde la entrada del módulo SSR en adelante, el firmware no puede distinguir entre relé conmutado, fallo de módulo, cable abierto o carga funcionando.

## S7 — Pruebas existentes

El sketch `firmware/test/S3_test-actuator-chain/S3_test-actuator-chain.ino` incluye `ssr_controller.cpp` y `hysteresis_controller.cpp`, inicializa el controlador y ejecuta casos de arranque, canal, histéresis, override REMOTE y sobretemperatura (`firmware/test/S3_test-actuator-chain/S3_test-actuator-chain.ino:9-18,46-74`).

- `testSSRChannel()` pone cada canal ON/OFF y comprueba `getChannel()` e idempotencia; esas aserciones verifican el estado lógico del controlador, no leen el pin para los cuatro canales (`firmware/test/S3_test-actuator-chain/S3_test-actuator-chain.ino:133-160`).
- `testHysteresisEvaluate()` comprueba seis combinaciones de temperatura, humedad y CO₂. Para el caso de sobretemperatura CH-T13, aplica las salidas y lee los GPIO 11 y 12 para verificar el nivel esperado de CH1/CH2; no lee la salida eléctrica del módulo SSR ni la carga (`firmware/test/S3_test-actuator-chain/S3_test-actuator-chain.ino:162-260`).
- `testRemoteOverride()` prueba con arrays locales la precedencia del modo REMOTE y el override de ventilación/calefacción; no ejecuta la tarea FreeRTOS completa (`firmware/test/S3_test-actuator-chain/S3_test-actuator-chain.ino:272-332`).
- `testResolvePinState()` cambia temporalmente los pines a `INPUT_PULLUP`, después escribe HIGH explícitamente, y comprueba que se lee HIGH. Esa secuencia no verifica por sí sola que `setChannel(ON)` traduzca correctamente a LOW (`firmware/test/S3_test-actuator-chain/S3_test-actuator-chain.ino:95-111`). Además, su comentario afirma que el controlador hardcodea active-LOW, aunque el controlador tiene `_activeLow` cargado desde NVS (`firmware/test/S3_test-actuator-chain/S3_test-actuator-chain.ino:97-99`; `firmware/src/ssr_controller.cpp:4-14,25-30`).
- El modo serie interactivo permite enviar órdenes manuales `1ON`/`1OFF`…`4ON`/`4OFF`, `ALLON`, `ALLOFF`, `STATUS`, `MODE` y `HYST`; son acciones manuales, no aserciones automáticas de carga (`firmware/test/S3_test-actuator-chain/S3_test-actuator-chain.ino:83-87,335-392`).
- EDD-006 registra que la suite se ejecutó en hardware y reporta 15/15 PASS, incluido CH-T13 (`docs/EDD/EDD-006-mapeo-canales-actuadores.md:239-264`). Ese es el resultado consignado por el EDD; el sketch guardado no contiene una transcripción de esa ejecución, y sus aserciones físicas directas se limitan a leer dos GPIO durante CH-T13.
