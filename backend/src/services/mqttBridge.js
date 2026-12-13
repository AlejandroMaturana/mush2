import mqtt from 'mqtt';
import { Device, Telemetry, Actuator, DeviceHealth, DeviceMaintenance } from '../models/index.js';
import { events } from './eventBus.js';
import { sendActuatorUpdate } from './webSocketServer.js';
import { recordIncoming, getStatusFromDevice } from './deviceHealthService.js';
import { createChildLogger } from '../config/pino.js';
import { RESET_REASON_MAP } from '../config/resetReasons.js';
import { env } from '../config/env.js';

const TOPIC_PREFIX = 'mush2';
const MAX_RECONNECT_ATTEMPTS = 20;
const RESTART_DELAY_MS = 30000;
const log = createChildLogger('MQTT');

// Single broker configuration via centralized env.js (ADR-029)
const broker = {
  url: env.MQTT.brokerUrl,
  username: env.MQTT.username,
  password: env.MQTT.password,
  label: 'Mosquitto',
};

let client = null;
let reconnectAttempts = 0;
let restartTimer = null;
const connectedDevices = new Set();

function cleanupClient() {
  if (!client) return;
  const c = client;
  client = null;
  connectedDevices.clear();
  reconnectAttempts = 0;
  c.removeAllListeners();
  // Un cierre forzado puede dejar una conexión en vuelo; su 'error' llegaría
  // sin listener y se convertiría en uncaughtException que tumba el backend.
  c.on('error', () => {});
  c.end(true);
}

function scheduleRestart() {
  if (restartTimer) return;
  restartTimer = setTimeout(() => {
    restartTimer = null;
    if (client) return;
    log.warn({ event: 'RESTARTING' }, 'Reintentando conexión con el broker MQTT');
    startMqttBridge();
  }, RESTART_DELAY_MS);
  if (typeof restartTimer.unref === 'function') restartTimer.unref();
}

function createClient() {
  const clientId = `mush2_backend_${Date.now()}`;
  const scheme = (broker.url.match(/^([a-z]+):\/\//i) || [])[1] || '';

  // ISSUE-015 / ADR-023: nunca conectar en claro en producción. validate(env)
  // ya falla al arrancar; este log defensivo cubre inicios independientes.
  if (env.NODE_ENV === 'production' && !['mqtts', 'tls', 'ssl'].includes(scheme)) {
    log.warn({ event: 'NON_TLS_BROKER_IN_PRODUCTION', url: broker.url }, 'MQTT broker sin TLS en producción — conexión en claro');
  }

  const c = mqtt.connect(broker.url, {
    clientId,
    clean: true,
    username: broker.username,
    password: broker.password,
    reconnectPeriod: 5000,
    connectTimeout: 10000,
    rejectUnauthorized: env.MQTT.rejectUnauthorized,
  });

  c.on('connect', () => {
    reconnectAttempts = 0;
    log.info({ event: 'CONNECTED' }, `Conectado a ${broker.label} (${broker.url})`);
    c.subscribe(`${TOPIC_PREFIX}/+/telemetry`, { qos: 1 });
    c.subscribe(`${TOPIC_PREFIX}/+/status`, { qos: 1 });
    c.subscribe(`${TOPIC_PREFIX}/+/alarm`, { qos: 1 });
    c.subscribe(`${TOPIC_PREFIX}/+/ack`, { qos: 1 });
    c.subscribe(`${TOPIC_PREFIX}/+/health`, { qos: 1 });
    c.subscribe(`${TOPIC_PREFIX}/+/maintenance`, { qos: 1 });
  });

  c.on('message', (topic, payload) => {
    const parts = topic.split('/');
    if (parts.length < 3) return;
    const deviceId = parts[1];
    const type = parts[2];

    try {
      const data = JSON.parse(payload.toString());

      // ── Communication Event Pipeline (ADR-026) ──────────────────
      // Centralized: every MQTT message from a device is proof-of-life.
      const INCOMING_TYPES = { telemetry: 1, status: 1, alarm: 1, ack: 1, health: 1, maintenance: 1 };
      if (INCOMING_TYPES[type]) {
        recordIncoming(deviceId, type).catch(() => {});
      }

      if (type === 'telemetry') {
        handleTelemetry(deviceId, data);
      } else if (type === 'status') {
        connectedDevices.add(deviceId);
        events.emit('state', { deviceId, ...data });
        if (data.mac || data.fwVer || data.hwRev || data.state || data.mode) {
          Device.findOrCreate({ where: { deviceId }, defaults: { deviceId } })
            .then(([device]) => {
              const updates = {};
              if (data.mac) updates.macAddress = data.mac;
              if (data.fwVer) updates.firmwareVersion = data.fwVer;
              if (data.hwRev) updates.hwRevision = data.hwRev;
              if (data.state) {
                updates.lastFirmwareState = data.state;
              }
              if (data.mode) updates.controlMode = data.mode;
              if (Object.keys(updates).length > 0) {
                device.update(updates).catch(() => {});
              }
            })
            .catch(() => {});
        }
        if (data.cmdId || data.channel) {
          handleAck(deviceId, data);
        }
      } else if (type === 'alarm') {
        events.emit('alarm', { deviceId, ...data });
      } else if (type === 'health') {
        handleHealth(deviceId, data);
      } else if (type === 'maintenance') {
        handleMaintenance(deviceId, data);
      } else if (type === 'ack') {
        handleAck(deviceId, data);
      }
    } catch (err) {
      log.error({ module: 'MQTT', event: 'PARSE_ERROR', error: err.message }, `Error parsing from ${topic}`);
    }
  });

  c.on('error', (err) => {
    const detail = err.message || String(err);
    log.error({ module: 'MQTT', event: 'ERROR', error: detail }, `Error en ${broker.label}: ${detail}`);
  });

  c.on('close', () => {
    log.info({ event: 'DISCONNECTED' }, `${broker.label} — desconectado`);
  });

  c.on('offline', () => {
    log.warn({ event: 'OFFLINE' }, `${broker.label} — offline`);
  });

  c.on('reconnect', () => {
    reconnectAttempts++;
    if (reconnectAttempts > MAX_RECONNECT_ATTEMPTS) {
      log.fatal({ event: 'RECONNECT_EXHAUSTED', attempts: reconnectAttempts }, `Max reconnect attempts (${MAX_RECONNECT_ATTEMPTS}) reached — reintentando en ${RESTART_DELAY_MS / 1000}s`);
      cleanupClient();
      scheduleRestart();
      return;
    }
    log.warn({ event: 'RECONNECTING', attempt: reconnectAttempts, max: MAX_RECONNECT_ATTEMPTS }, `Reconnecting a ${broker.label}...`);
  });

  return c;
}

export function startMqttBridge() {
  if (client) {
    log.warn({ event: 'ALREADY_STARTED' }, 'MQTT bridge already running — ignoring duplicate start');
    return client;
  }
  client = createClient();
  log.info({ event: 'STARTED' }, `Bridge iniciado — broker: ${broker.label}`);
  return client;
}

export function publishActuatorCommand(deviceId, commands, config = null) {
  const topic = `${TOPIC_PREFIX}/${deviceId}/actuators`;
  const opts = { qos: 1, retain: false };
  if (!client || !client.connected) return false;

  for (const c of commands) {
    const payload = JSON.stringify({
      cmdId: c.cmdId,
      source: c.source || 'backend.controlEngine',
      ts: Math.floor(Date.now() / 1000),
      command: {
        type: 'ACTUATOR_SET',
        channel: c.channel,
        value: c.state === 'ON' || c.state === true,
      },
      ...(config || {}),
    });
    client.publish(topic, payload, opts);
  }
  return true;
}

async function handleAck(deviceId, data) {
  const channel = data.channel;
  const cmdId = data.cmdId;
  const status = data.status || 'ACKED';

  events.emit('ack', {
    deviceId,
    actuatorState: { channel, state: data.state },
    cmdId,
    status,
    timestamp: Date.now(),
  });

  if (!channel) return;
  try {
    const [device] = await Device.findOrCreate({
      where: { deviceId },
      defaults: { deviceId },
    });
    const [actuator] = await Actuator.findOrCreate({
      where: { deviceId: device.id, channel },
      defaults: { deviceId: device.id, channel },
    });
    const stateStr = data.state === true || data.state === 1 ? 'ON' : 'OFF';
    await actuator.update({
      state: stateStr,
      lastAck: cmdId || `ack_${Date.now()}`,
      lastSeen: new Date(),
    });
  } catch (err) {
    log.error({ module: 'MQTT', event: 'ACK_ERROR', error: err.message }, `Error handling ACK from ${deviceId}`);
  }
}

export function getMqttStatus() {
  return {
    broker: broker.label,
    url: broker.url,
    connected: client ? client.connected : false,
    connectedDevices: connectedDevices.size,
  };
}

export function stopMqttBridge() {
  if (restartTimer) {
    clearTimeout(restartTimer);
    restartTimer = null;
  }
  cleanupClient();
  log.info({ event: 'STOPPED' }, 'MQTT bridge stopped');
}

async function handleTelemetry(deviceId, data) {
  try {
    const [device] = await Device.findOrCreate({
      where: { deviceId },
      defaults: { deviceId },
    });

    const rawTs = data.ts || Date.now();
    const ts = new Date(rawTs < 1e12 ? rawTs * 1000 : rawTs);
    const sensors = [
      { type: 'TEMPERATURE', value: data.temp, unit: '°C' },
      { type: 'HUMIDITY', value: data.hum, unit: '%' },
      { type: 'CO2', value: data.co2, unit: 'ppm' },
      { type: 'VOC', value: data.tvoc, unit: 'ppb' },
      { type: 'AQI', value: data.aqi, unit: 'AQI' },
    ];

    for (const s of sensors) {
      if (s.value == null) continue;
      await Telemetry.create({
        deviceId: device.id,
        sensorType: s.type,
        value: s.value,
        unit: s.unit,
        timestamp: ts,
      });
    }

    events.emit('telemetry', {
      deviceId,
      sensors: {
        temperature: data.temp,
        humidity: data.hum,
        co2: data.co2,
        voc: data.tvoc,
        aqi: data.aqi,
      },
    });
  } catch (err) {
    log.error({ module: 'MQTT', event: 'TELEMETRY_ERROR', error: err.message }, `Error handling telemetry from ${deviceId}`);
  }
}

async function handleHealth(deviceId, data) {
  try {
    const [device] = await Device.findOrCreate({
      where: { deviceId },
      defaults: { deviceId },
    });

    const rawTs = data.ts || Date.now();
    const ts = new Date(rawTs < 1e12 ? rawTs * 1000 : rawTs);

    await DeviceHealth.create({
      deviceId: device.id,
      freeHeap: data.freeHeap,
      minFreeHeap: data.minFreeHeap,
      maxAllocHeap: data.maxAllocHeap,
      stackSensors: data.stack?.sensors,
      stackSSR: data.stack?.ssr,
      stackWiFi: data.stack?.wifi,
      stackMQTT: data.stack?.mqtt,
      stackOTA: data.stack?.ota,
      stackTelemetry: data.stack?.telemetry,
      stackButton: data.stack?.button,
      i2cHealthy: data.i2cHealthy,
      sensorAht21: data.sensorAht21,
      sensorEns160: data.sensorEns160,
      staleTaskMask: data.staleTaskMask,
      heartbeatsHealthy: data.heartbeatsHealthy,
      bootTestPassed: data.bootTest,
      bootTestFailReason: data.bootTestFailReason,
      uptime: data.uptime,
      rebootCount: data.rebootCount,
      resetReason: data.resetReason,
      resetReasonLabel: RESET_REASON_MAP[data.resetReason] || 'UNKNOWN',
      timestamp: ts,
    });

    events.emit('health', { deviceId, ...data });
  } catch (err) {
    log.error({ module: 'MQTT', event: 'HEALTH_ERROR', error: err.message }, `Error handling health from ${deviceId}`);
  }
}

async function handleMaintenance(deviceId, data) {
  try {
    const [device] = await Device.findOrCreate({
      where: { deviceId },
      defaults: { deviceId },
    });

    const rawTs = data.ts || Date.now();
    const ts = new Date(rawTs < 1e12 ? rawTs * 1000 : rawTs);

    await DeviceMaintenance.create({
      deviceId: device.id,
      component: data.component,
      health: data.health,
      estimatedFailure: data.estimatedFailure,
      reason: data.reason,
      timestamp: ts,
    });

    events.emit('maintenance', { deviceId, ...data });
  } catch (err) {
    log.error({ module: 'MQTT', event: 'MAINTENANCE_ERROR', error: err.message }, `Error handling maintenance from ${deviceId}`);
  }
}
