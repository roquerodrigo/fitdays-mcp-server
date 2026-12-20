import type { Device } from 'fitdays-api';

export interface DeviceSummary {
  bound_at: string;
  device_id: string;
  firmware_ver: null | string;
  mac: string;
  model: string;
  name: string;
}

export const summarizeDevice = (device: Device): DeviceSummary => ({
  bound_at: new Date(device.bindAt * 1000).toISOString(),
  device_id: device.iotDeviceId,
  firmware_ver: device.firmwareVersion || null,
  mac: device.mac,
  model: device.model,
  name: device.productName || device.bleName,
});
