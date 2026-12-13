import { Op } from 'sequelize';
import crypto from 'crypto';
import express from 'express';
import rateLimit from 'express-rate-limit';
import sequelize from '../config/database.js';
import { Device, Event, Alarm, Sensor, Telemetry, Actuator, TelegramDeviceConfig, UserChamberAccess, CultivationCycle, CycleState, Recipe, IntegrationCredentials, DeviceHealth, DeviceMaintenance } from '../models/index.js';
import { checkDeviceAccess } from '../middlewares/tenant.js';
import { requireProvisioningAuth } from '../middlewares/provisioningAuth.js';
import { logAudit } from '../services/auditService.js';
import { sendActuatorUpdate } from '../services/webSocketServer.js';
import { publishActuatorCommand } from '../services/mqttBridge.js';
import { getHealthInfo, setMaintenanceMode, getStatusFromDevice, buildHealthPayload, getSecondsSinceLastSeen, getLatestHealth, getLatestHealthByDeviceIds, recordOutgoing } from '../services/deviceHealthService.js';
import { derivePrimaryStatus } from '../services/cameraStatusSemantics.js';
import MosquittoProvisioningService from '../services/mosquittoProvisioningService.js';
import { refundProvisioningToken } from '../services/provisioningTokenService.js';
import { normalizeLimit } from '../utils/pagination.js';
import { getBoundMqttCredentials, toPublicDevicePayload } from '../utils/deviceApiPayload.js';
import { createChildLogger } from '../config/pino.js';

const log = createChildLogger('API');
const router = express.Router();
const mqttProvisioner = new MosquittoProvisioningService();

// ── D2: enriquecimiento semántico no destructivo (M0.2 §9) ──────────
// Añade los campos derivados (primaryStatus/primaryLabel/primaryReason/
// secondaryStates) al payload de un device SIN eliminar ningún campo
// existente (status, secondsSinceLastSeen, diagnostics, etc.).
function enrichDeviceJson(json, latestHealth) {
  const derived = derivePrimaryStatus(json.status, { health: latestHealth });
  json.primaryStatus = derived.primaryStatus;
  json.primaryLabel = derived.primaryLabel;
  json.primaryReason = derived.primaryReason;
  json.secondaryStates = derived.secondaryStates;
  return json;
}

// Rate limit por IP para el registro de dispositivos anónimos (ISSUE-001).
// Los usuarios autenticados quedan gobernados por su plan (checkApiRateLimit).
// La cuota del token de aprovisionamiento es la protección primaria contra la
// acuñación; este límite por IP solo mitiga el martilleo de peticiones.
const registerRateLimit = rateLimit({
  windowMs: 60 * 1000,
  limit: parseInt(process.env.REGISTER_RATE_LIMIT_PER_MINUTE || '100', 10),
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => Boolean(req.user),
  handler: (req, res) => res.status(429).json({
    error: 'Demasiados intentos de registro',
    code: 'RATE_LIMIT_EXCEEDED',
  }),
});

router.get('/devices', async (req, res) => {
  try {
    const where = {};
    if (req.tenant && req.tenant.userId) {
      where[Op.or] = [
        { userId: req.tenant.userId },
        { userId: null },
      ];
    }
    const devices = await Device.findAll({ where, order: [['updatedAt', 'DESC']], limit: normalizeLimit(req.query.limit) });
    const healthByDevice = await getLatestHealthByDeviceIds(devices.map(d => d.id));
    const enriched = devices.map(d => {
      const json = toPublicDevicePayload(d);
      const latestHealth = healthByDevice.get(d.id);
      json.status = getStatusFromDevice(d, latestHealth);
      json.secondsSinceLastSeen = getSecondsSinceLastSeen(d);
      return enrichDeviceJson(json, latestHealth);
    });
    res.json({ data: enriched });
  } catch (err) {
    log.error({ module: 'DEVICES', event: 'LIST_ERROR', error: err.message }, 'Error listing devices');
    res.status(500).json({ error: 'SERVER_ERROR', message: err.message });
  }
});

// ── D1/T9: endpoint agregado del dashboard (resuelve H-5 N+1) ────────
// Una sola petición devuelve, por cámara del usuario, el estado derivado D2
// (primaryStatus/primaryLabel/primaryReason/secondaryStates) + la última
// telemetría, evitando N+1 cliente al volcar a /devices/:id/telemetry/latest.
// Endpoint NUEVO y aditivo: NO modifica el contrato de `/devices`.
function aggregateLatestTelemetry(rows) {
  const byDevice = new Map();
  for (const row of rows) {
    if (!byDevice.has(row.deviceId)) byDevice.set(row.deviceId, {});
    const map = byDevice.get(row.deviceId);
    const key = row.sensorType.toLowerCase();
    map[key] = parseFloat(row.value);
    map[`${key}_unit`] = row.unit;
    map.ts = row.timestamp;
  }
  return byDevice;
}
export { aggregateLatestTelemetry };

router.get('/dashboard/summary', async (req, res) => {
  try {
    const where = {};
    if (req.tenant && req.tenant.userId) {
      where[Op.or] = [
        { userId: req.tenant.userId },
        { userId: null },
      ];
    }
    const devices = await Device.findAll({ where, order: [['updatedAt', 'DESC']], limit: normalizeLimit(req.query.limit) });
    const deviceIds = devices.map(d => d.id);

    const [healthByDevice, telRows] = await Promise.all([
      getLatestHealthByDeviceIds(deviceIds),
      deviceIds.length
        ? Telemetry.sequelize.query(`
            SELECT DISTINCT ON (t."deviceId", t."sensorType") t."deviceId", t."sensorType", t.value, t.unit, t."timestamp"
            FROM telemetry t
            WHERE t."deviceId" = ANY($1)
            ORDER BY t."deviceId", t."sensorType", t."timestamp" DESC
          `, { bind: [deviceIds] })
        : Promise.resolve([[], {}]),
    ]);

    const telByDevice = aggregateLatestTelemetry(telRows?.[0] || []);

    const enriched = devices.map(d => {
      const json = toPublicDevicePayload(d);
      const latestHealth = healthByDevice.get(d.id);
      json.status = getStatusFromDevice(d, latestHealth);
      json.secondsSinceLastSeen = getSecondsSinceLastSeen(d);
      enrichDeviceJson(json, latestHealth);
      json.latestTelemetry = telByDevice.get(d.id) || {};
      return json;
    });
    res.json({ data: enriched });
  } catch (err) {
    log.error({ module: 'DASHBOARD', event: 'SUMMARY_ERROR', error: err.message }, 'Error building dashboard summary');
    res.status(500).json({ error: 'SERVER_ERROR', message: err.message });
  }
});

router.post('/devices', async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Autenticación requerida' });
    }

    const { deviceId, macAddress, chamberName, chamberLocation, chamberId, firmwareVersion, hwRevision } = req.body;
    if (!deviceId || !macAddress) {
      return res.status(400).json({ error: 'deviceId y macAddress requeridos' });
    }

    const [device, created] = await Device.findOrCreate({
      where: { deviceId },
      defaults: { deviceId, macAddress, userId: req.user.id, chamberName, chamberLocation, chamberId, firmwareVersion, hwRevision },
    });

    if (!created) {
      const updates = { userId: req.user.id };
      if (macAddress) updates.macAddress = macAddress;
      if (chamberName !== undefined) updates.chamberName = chamberName;
      if (chamberLocation !== undefined) updates.chamberLocation = chamberLocation;
      if (chamberId !== undefined) updates.chamberId = chamberId;
      if (firmwareVersion) updates.firmwareVersion = firmwareVersion;
      if (hwRevision) updates.hwRevision = hwRevision;
      await device.update(updates);
    }

    await UserChamberAccess.upsert({
      userId: req.user.id,
      deviceId: device.id,
      role: 'OWNER',
      invitedBy: req.user.id,
      acceptedAt: new Date(),
    });

    await logAudit({
      userId: req.user.id,
      action: created ? 'DEVICE_REGISTER' : 'DEVICE_UPDATE',
      resource: 'device',
      resourceId: device.id,
      details: { deviceId, macAddress },
    });

    res.status(created ? 201 : 200).json({ data: toPublicDevicePayload(device) });
  } catch (err) {
    res.status(500).json({ error: 'SERVER_ERROR', message: err.message });
  }
});

router.post('/devices/register', registerRateLimit, requireProvisioningAuth, async (req, res) => {
  const provisionToken = req.provisionToken;
  try {
    const { deviceId, macAddress, firmwareVersion, hwRevision } = req.body;
    if (!deviceId) {
      if (provisionToken) await refundProvisioningToken(provisionToken.id);
      return res.status(400).json({ error: 'deviceId requerido' });
    }

    const [device, created] = await Device.findOrCreate({
      where: { deviceId },
      defaults: {
        deviceId,
        macAddress: macAddress || deviceId,
        firmwareVersion: firmwareVersion || '0.0.0',
        hwRevision: hwRevision || '',
        lastSeen: new Date(),
      },
    });

    let mqttCredentials = null;

    if (created || !device.mqttUser) {
      // ADR-028: Generate per-device MQTT credentials
      const mqttUser = `dev_${deviceId}`;
      const mqttPass = crypto.randomBytes(24).toString('base64url');

      const provResult = await mqttProvisioner.provisionDevice(deviceId, mqttUser, mqttPass);

      if (provResult.ok) {
        await device.update({ mqttUser, mqttPassword: mqttPass });
        mqttCredentials = { user: mqttUser, pass: mqttPass };
        log.info({ event: 'MQTT_PROVISIONED', deviceId, mqttUser }, `MQTT credentials generated for ${deviceId}`);

        // Mosquitto 2.x recarga password_file y acl_file con SIGHUP sin
        // reiniciar (recarga idempotente en job con debounce, ISSUE-001).
        mqttProvisioner.scheduleReload();
      } else {
        log.error({ event: 'MQTT_PROVISION_FAILED', deviceId, error: provResult.error }, 'Failed to provision MQTT credentials');
      }
    } else {
      // Existing device — just update lastSeen and firmware info
      const updates = { lastSeen: new Date() };
      if (macAddress) updates.macAddress = macAddress;
      if (firmwareVersion) updates.firmwareVersion = firmwareVersion;
      if (hwRevision) updates.hwRevision = hwRevision;
      await device.update(updates);

      if (provisionToken?.deviceId === deviceId) {
        const storedCredentials = await Device.unscoped().findOne({
          where: { deviceId },
          attributes: ['deviceId', 'mqttUser', 'mqttPassword'],
        });
        mqttCredentials = getBoundMqttCredentials(storedCredentials, provisionToken, deviceId);
      }
    }

    log.info({ event: 'DEVICE_REGISTERED', deviceId, created }, `Dispositivo ${created ? 'registrado' : 'actualizado'}: ${deviceId}`);

    const response = { data: toPublicDevicePayload(device) };
    if (mqttCredentials) {
      response.mqtt = mqttCredentials;
    }

    res.status(created ? 201 : 200).json(response);
  } catch (err) {
    if (provisionToken) await refundProvisioningToken(provisionToken.id);
    log.error({ module: 'REGISTER', event: 'REGISTER_ERROR', error: err.message }, 'Error registering device');
    res.status(500).json({ error: 'SERVER_ERROR', message: err.message });
  }
});

router.post('/devices/:id/claim', async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Autenticación requerida' });
    }

    const device = await Device.findOne({ where: { deviceId: req.params.id } });

    if (!device) {
      return res.status(404).json({ error: 'NOT_FOUND', message: 'Dispositivo no encontrado' });
    }

    if (device.userId) {
      return res.status(409).json({ error: 'El dispositivo ya tiene un dueño asignado' });
    }

    const { chamberName, chamberLocation, chamberId } = req.body;
    const updates = { userId: req.user.id };
    if (chamberName !== undefined) updates.chamberName = chamberName;
    if (chamberLocation !== undefined) updates.chamberLocation = chamberLocation;
    if (chamberId !== undefined) updates.chamberId = chamberId;
    await device.update(updates);

    await UserChamberAccess.upsert({
      userId: req.user.id,
      deviceId: device.id,
      role: 'OWNER',
      invitedBy: req.user.id,
      acceptedAt: new Date(),
    });

    await logAudit({
      userId: req.user.id,
      action: 'DEVICE_CLAIM',
      resource: 'device',
      resourceId: device.id,
      details: { deviceId: device.deviceId },
    });

    res.json({ data: toPublicDevicePayload(device), message: 'Dispositivo reclamado exitosamente' });
  } catch (err) {
    res.status(500).json({ error: 'SERVER_ERROR', message: err.message });
  }
});

router.get('/devices/:id', checkDeviceAccess, async (req, res) => {
  try {
    const actuators = await Actuator.findAll({ where: { deviceId: req.device.id } });
    const json = toPublicDevicePayload(req.device);
    json.actuators = actuators;
    const latestHealth = await getLatestHealth(req.device.id);
    json.status = getStatusFromDevice(req.device, latestHealth);
    json.secondsSinceLastSeen = getSecondsSinceLastSeen(req.device);
    enrichDeviceJson(json, latestHealth);
    res.json(json);
  } catch (err) {
    res.status(500).json({ error: 'SERVER_ERROR', message: err.message });
  }
});

router.patch('/devices/:id', checkDeviceAccess, async (req, res) => {
  try {
    const device = req.device;
    const allowed = ['chamberName', 'chamberLocation', 'chamberId', 'ssrActiveLow', 'firmwareVersion', 'hwRevision', 'heartbeatInterval', 'staleMultiplier', 'offlineMultiplier'];
    const updates = {};
    for (const field of allowed) {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    }
    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ error: 'Sin campos válidos para actualizar' });
    }
    await device.update(updates);

    if (req.user) {
      await logAudit({
        userId: req.user.id,
        action: 'DEVICE_UPDATE',
        resource: 'device',
        resourceId: device.id,
        details: updates,
      });
    }

    res.json(toPublicDevicePayload(device));
  } catch (err) {
    res.status(500).json({ error: 'SERVER_ERROR', message: err.message });
  }
});

router.get('/devices/:id/cycle', checkDeviceAccess, async (req, res) => {
  try {
    const cycle = await CultivationCycle.findOne({
      where: { deviceId: req.device.id, status: 'ACTIVE' },
      include: [{ model: Recipe }],
    });
    res.json({ data: cycle });
  } catch (err) {
    log.error({ module: 'DEVICES', event: 'CYCLE_FETCH_ERROR', error: err.message }, 'Error fetching cycle');
    res.status(500).json({ error: 'SERVER_ERROR', message: err.message });
  }
});

router.get('/devices/:id/telemetry/latest', checkDeviceAccess, async (req, res) => {
  try {
    const [rows] = await Telemetry.sequelize.query(`
      SELECT DISTINCT ON (t."sensorType") t."sensorType", t.value, t.unit, t."timestamp"
      FROM telemetry t
      WHERE t."deviceId" = $1
      ORDER BY t."sensorType", t."timestamp" DESC
    `, { bind: [req.device.id] });

    const result = {};
    for (const row of rows) {
      result[row.sensorType.toLowerCase()] = parseFloat(row.value);
      result[`${row.sensorType.toLowerCase()}_unit`] = row.unit;
      result.ts = row.timestamp;
    }
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: 'SERVER_ERROR', message: err.message });
  }
});

router.get('/devices/:id/telemetry', checkDeviceAccess, async (req, res) => {
  try {
    const { sensorType, from, to, limit, resolution } = req.query;
    const limitNum = normalizeLimit(limit, 100);

    if (resolution && parseInt(resolution) > 0) {
      const resMin = parseInt(resolution);
      let bucketExpr;
      if (resMin < 60) {
        bucketExpr = `date_trunc('hour', t."timestamp") + INTERVAL '1 minute' * FLOOR(EXTRACT(MINUTE FROM t."timestamp") / ${resMin}) * ${resMin}`;
      } else if (resMin === 60) {
        bucketExpr = `date_trunc('hour', t."timestamp")`;
      } else {
        bucketExpr = `date_trunc('day', t."timestamp")`;
      }

      const params = [req.device.id];
      if (from) params.push(new Date(from));
      if (to) params.push(new Date(to));
      const rangeClause = from ? ` AND t."timestamp" >= $2` : '';
      const rangeClause2 = to ? ` AND t."timestamp" <= $${from ? 3 : 2}` : '';

      const [rows] = await Telemetry.sequelize.query(`
        SELECT ${bucketExpr} AS bucket,
               t."sensorType",
               ROUND(AVG(t.value)::numeric, 2) AS value,
               MAX(t.unit) AS unit
        FROM telemetry t
        WHERE t."deviceId" = $1${rangeClause}${rangeClause2}
        GROUP BY bucket, t."sensorType", t."unit"
        ORDER BY bucket DESC, t."sensorType" ASC
        LIMIT ${limitNum}
      `, { bind: params });

      const data = rows.reverse().map(r => ({
        id: `${r.sensorType}_${r.bucket}`,
        deviceId: req.device.id,
        sensorType: r.sensorType,
        value: parseFloat(r.value),
        unit: r.unit,
        timestamp: r.bucket,
      }));

      return res.json({ data });
    }

    const where = { deviceId: req.device.id };
    if (sensorType) where.sensorType = sensorType.toUpperCase();
    if (from || to) {
      where.timestamp = {};
      if (from) where.timestamp[Op.gte] = new Date(from);
      if (to) where.timestamp[Op.lte] = new Date(to);
    }
    const data = await Telemetry.findAll({
      where,
      order: [['timestamp', 'DESC']],
      limit: limitNum,
    });
    res.json({ data });
  } catch (err) {
    res.status(500).json({ error: 'SERVER_ERROR', message: err.message });
  }
});

router.get('/devices/:id/health', checkDeviceAccess, async (req, res) => {
  try {
    const { from, to, limit } = req.query;
    const where = { deviceId: req.device.id };
    if (from || to) {
      where.timestamp = {};
      if (from) where.timestamp[Op.gte] = new Date(from);
      if (to) where.timestamp[Op.lte] = new Date(to);
    }
    const data = await DeviceHealth.findAll({
      where,
      order: [['timestamp', 'DESC']],
      limit: normalizeLimit(limit, 100),
    });
    res.json({ data });
  } catch (err) {
    res.status(500).json({ error: 'SERVER_ERROR', message: err.message });
  }
});

router.get('/devices/:id/health/latest', checkDeviceAccess, async (req, res) => {
  try {
    const latest = await DeviceHealth.findOne({
      where: { deviceId: req.device.id },
      order: [['timestamp', 'DESC']],
    });
    res.json(latest || {});
  } catch (err) {
    res.status(500).json({ error: 'SERVER_ERROR', message: err.message });
  }
});

router.get('/devices/:id/actuators', checkDeviceAccess, async (req, res) => {
  try {
    const actuators = await Actuator.findAll({ where: { deviceId: req.device.id } });
    res.json({ data: actuators });
  } catch (err) {
    res.status(500).json({ error: 'SERVER_ERROR', message: err.message });
  }
});

router.patch('/devices/:id/actuators/:channel', checkDeviceAccess, async (req, res) => {
  try {
    const device = req.device;
    const channel = parseInt(req.params.channel, 10);
    const { command } = req.body;

    if (!command || !['ON', 'OFF'].includes(command)) {
      return res.status(400).json({ error: 'VALIDATION', message: 'command debe ser ON u OFF' });
    }

    let actuator = await Actuator.findOne({ where: { deviceId: device.id, channel } });
    if (!actuator) {
      actuator = await Actuator.create({ deviceId: device.id, channel, state: command, mode: 'REMOTE' });
    }
    await actuator.update({
      state: command === 'ON' ? 'ON' : 'OFF',
      mode: 'REMOTE',
      lastCommand: `cmd_${Date.now()}`,
      lastSeen: new Date(),
      overrideUntil: new Date(Date.now() + 5 * 60 * 1000),
    });

    sendActuatorUpdate(device.deviceId, [{
      channel,
      state: command === 'ON' ? 'ON' : 'OFF',
      mode: 'REMOTE',
    }]);
    publishActuatorCommand(device.deviceId, [{
      channel,
      state: command === 'ON' ? 'ON' : 'OFF',
      mode: 'REMOTE',
    }]);
    recordOutgoing(device.deviceId).catch(() => {});

    if (req.user) {
      await logAudit({
        userId: req.user.id,
        action: 'ACTUATOR_COMMAND',
        resource: 'actuator',
        resourceId: actuator.id,
        details: { deviceId: device.deviceId, channel, command },
      });
    }

    res.json(actuator);
  } catch (err) {
    log.error({ module: 'ACTUATOR', event: 'COMMAND_ERROR', error: err.message }, 'Error sending actuator command');
    res.status(500).json({ error: 'SERVER_ERROR', message: err.message });
  }
});

router.get('/devices/:id/connectivity', checkDeviceAccess, async (req, res) => {
  try {
    const healthInfo = await getHealthInfo(req.device.deviceId);
    if (!healthInfo) return res.status(404).json({ error: 'NOT_FOUND' });
    res.json({ data: healthInfo });
  } catch (err) {
    res.status(500).json({ error: 'SERVER_ERROR', message: err.message });
  }
});

router.patch('/devices/:id/maintenance', checkDeviceAccess, async (req, res) => {
  try {
    const { enabled } = req.body;
    if (typeof enabled !== 'boolean') {
      return res.status(400).json({ error: 'enabled boolean required' });
    }
    const device = await setMaintenanceMode(req.device.deviceId, enabled);
    if (!device) return res.status(404).json({ error: 'NOT_FOUND' });

    if (req.user) {
      await logAudit({
        userId: req.user.id,
        action: enabled ? 'MAINTENANCE_ENABLE' : 'MAINTENANCE_DISABLE',
        resource: 'device',
        resourceId: device.id,
        details: { deviceId: device.deviceId, maintenanceMode: enabled },
      });
    }

    res.json({ data: { deviceId: device.deviceId, maintenanceMode: enabled, lifecycle: device.lifecycle } });
  } catch (err) {
    res.status(500).json({ error: 'SERVER_ERROR', message: err.message });
  }
});

router.patch('/devices/:id/health-config', checkDeviceAccess, async (req, res) => {
  try {
    const { heartbeatInterval, staleMultiplier, offlineMultiplier } = req.body;
    const device = req.device;
    const updates = {};
    if (heartbeatInterval !== undefined) updates.heartbeatInterval = parseInt(heartbeatInterval, 10);
    if (staleMultiplier !== undefined) updates.staleMultiplier = parseInt(staleMultiplier, 10);
    if (offlineMultiplier !== undefined) updates.offlineMultiplier = parseInt(offlineMultiplier, 10);

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ error: 'No valid fields to update' });
    }

    await device.update(updates);
    res.json({ data: { deviceId: device.deviceId, ...updates } });
  } catch (err) {
    res.status(500).json({ error: 'SERVER_ERROR', message: err.message });
  }
});

router.delete('/devices/:id', checkDeviceAccess, async (req, res) => {
  try {
    const device = req.device;

    // Borrado transaccional (ISSUE-006/PR-C): atomicidad — si cualquier paso
    // falla, el rollback deja el Device y su historial intactos. Cascada
    // explícita en orden: los hijos de Device se eliminan antes que el padre,
    // cubriendo TODAS las tablas con FK deviceId (contrato api-contract §4).
    await sequelize.transaction(async (t) => {
      const cycles = await CultivationCycle.findAll({ where: { deviceId: device.id }, attributes: ['id'], transaction: t });
      for (const cycle of cycles) {
        await CycleState.destroy({ where: { cycleId: cycle.id }, transaction: t });
      }
      await CultivationCycle.destroy({ where: { deviceId: device.id }, transaction: t });
      await Event.destroy({ where: { deviceId: device.id }, transaction: t });
      await Alarm.destroy({ where: { deviceId: device.id }, transaction: t });
      await Sensor.destroy({ where: { deviceId: device.id }, transaction: t });
      await Actuator.destroy({ where: { deviceId: device.id }, transaction: t });
      await Telemetry.destroy({ where: { deviceId: device.id }, transaction: t });
      await DeviceHealth.destroy({ where: { deviceId: device.id }, transaction: t });
      await DeviceMaintenance.destroy({ where: { deviceId: device.id }, transaction: t });
      await IntegrationCredentials.destroy({ where: { deviceId: device.id }, transaction: t });
      await TelegramDeviceConfig.destroy({ where: { deviceId: device.id }, transaction: t });
      await UserChamberAccess.destroy({ where: { deviceId: device.id }, transaction: t });
      await device.destroy({ transaction: t });
    });

    if (req.user) {
      await logAudit({
        userId: req.user.id,
        action: 'DEVICE_DELETE',
        resource: 'device',
        resourceId: device.id,
        details: { deviceId: device.deviceId },
      });
    }

    res.json({ message: 'Dispositivo eliminado' });
  } catch (err) {
    res.status(500).json({ error: 'SERVER_ERROR', message: err.message });
  }
});

router.get('/devices/:id/integrations', checkDeviceAccess, async (req, res) => {
  try {
    const list = await IntegrationCredentials.findAll({
      where: { deviceId: req.device.id },
      attributes: ['id', 'provider', 'status', 'lastUsed', 'lastError', 'createdAt', 'updatedAt'],
    });
    res.json({ data: list });
  } catch (err) {
    res.status(500).json({ error: 'SERVER_ERROR', message: err.message });
  }
});

router.get('/devices/:id/maintenance', checkDeviceAccess, async (req, res) => {
  try {
    const { component, from, to, limit } = req.query;
    const where = { deviceId: req.device.id };
    if (component) where.component = component;
    if (from || to) {
      where.timestamp = {};
      if (from) where.timestamp[Op.gte] = new Date(from);
      if (to) where.timestamp[Op.lte] = new Date(to);
    }
    const data = await DeviceMaintenance.findAll({
      where,
      order: [['timestamp', 'DESC']],
      limit: normalizeLimit(limit, 100),
    });
    res.json({ data });
  } catch (err) {
    res.status(500).json({ error: 'SERVER_ERROR', message: err.message });
  }
});

router.get('/devices/:id/maintenance/latest', checkDeviceAccess, async (req, res) => {
  try {
    const latest = await DeviceMaintenance.findAll({
      where: { deviceId: req.device.id },
      order: [['timestamp', 'DESC']],
      group: ['component'],
      attributes: [
        'component',
        [DeviceMaintenance.sequelize.fn('MAX', DeviceMaintenance.sequelize.col('health')), 'health'],
        [DeviceMaintenance.sequelize.fn('MAX', DeviceMaintenance.sequelize.col('timestamp')), 'timestamp'],
      ],
    });
    res.json({ data: latest });
  } catch (err) {
    res.status(500).json({ error: 'SERVER_ERROR', message: err.message });
  }
});

router.post('/devices/:id/maintenance', checkDeviceAccess, async (req, res) => {
  try {
    const { type, component, notes, health, estimatedFailure } = req.body;
    const record = await DeviceMaintenance.create({
      deviceId: req.device.id,
      component: component || type || 'GENERAL',
      health: health || 100,
      estimatedFailure: estimatedFailure || null,
      reason: notes || null,
      timestamp: new Date(),
    });
    res.status(201).json(record);
  } catch (err) {
    res.status(500).json({ error: 'SERVER_ERROR', message: err.message });
  }
});

export default router;
