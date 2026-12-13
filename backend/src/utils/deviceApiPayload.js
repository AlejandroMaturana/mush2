export function toPublicDevicePayload(device) {
  const payload = typeof device.toJSON === 'function' ? device.toJSON() : { ...device };
  delete payload.mqttUser;
  delete payload.mqttPassword;
  return payload;
}

export function getBoundMqttCredentials(device, provisionToken, requestedDeviceId) {
  if (
    !device ||
    !provisionToken?.deviceId ||
    provisionToken.deviceId !== requestedDeviceId ||
    device.deviceId !== requestedDeviceId ||
    !device.mqttUser ||
    !device.mqttPassword
  ) {
    return null;
  }

  return { user: device.mqttUser, pass: device.mqttPassword };
}
