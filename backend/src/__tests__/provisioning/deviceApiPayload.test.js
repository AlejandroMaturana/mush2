import { describe, it, expect } from '@jest/globals';
import { getBoundMqttCredentials, toPublicDevicePayload } from '../../utils/deviceApiPayload.js';

describe('device API payload credential boundaries', () => {
  it('omits MQTT credentials from public model payloads', () => {
    const device = {
      toJSON: () => ({
        deviceId: 'mush2_example',
        mqttUser: 'dev_mush2_example',
        mqttPassword: 'example-secret',
        lifecycle: 'ACTIVE',
      }),
    };

    expect(toPublicDevicePayload(device)).toEqual({
      deviceId: 'mush2_example',
      lifecycle: 'ACTIVE',
    });
  });

  it('returns existing credentials only for a token bound to the requested device', () => {
    const device = {
      deviceId: 'mush2_example',
      mqttUser: 'dev_mush2_example',
      mqttPassword: 'example-secret',
    };

    expect(getBoundMqttCredentials(device, { deviceId: 'mush2_example' }, 'mush2_example'))
      .toEqual({ user: 'dev_mush2_example', pass: 'example-secret' });
    expect(getBoundMqttCredentials(device, { deviceId: 'mush2_other' }, 'mush2_example')).toBeNull();
    expect(getBoundMqttCredentials(device, { deviceId: null }, 'mush2_example')).toBeNull();
    expect(getBoundMqttCredentials(device, null, 'mush2_example')).toBeNull();
  });
});
