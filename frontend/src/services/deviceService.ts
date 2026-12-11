import { apiGet, apiPost, apiPut, apiDelete } from './apiClient';
import {
  WaterMeter,
  WaterMeterCreate,
  WaterMeterUpdate,
  SensorDevice,
  SensorDeviceCreate,
  SensorDeviceUpdate,
} from '@/types/inventory';

export interface MeterFilterParams {
  block_id?: string;
  meter_type?: string;
  search?: string;
}

export interface SensorFilterParams {
  block_id?: string;
  tank_id?: string;
  sensor_type?: string;
  status?: string;
  search?: string;
}

export const deviceService = {
  // --- Water Meters ---
  async listMeters(params?: MeterFilterParams): Promise<WaterMeter[]> {
    const query = new URLSearchParams();
    if (params?.block_id) query.append('block_id', params.block_id);
    if (params?.meter_type) query.append('meter_type', params.meter_type);
    if (params?.search) query.append('search', params.search);

    const queryString = query.toString();
    const endpoint = `/api/v1/devices/meters${queryString ? `?${queryString}` : ''}`;
    return apiGet<WaterMeter[]>(endpoint);
  },

  async getMeter(id: string): Promise<WaterMeter> {
    return apiGet<WaterMeter>(`/api/v1/devices/meters/${id}`);
  },

  async createMeter(payload: WaterMeterCreate): Promise<WaterMeter> {
    return apiPost<WaterMeter>('/api/v1/devices/meters', payload);
  },

  async updateMeter(id: string, payload: WaterMeterUpdate): Promise<WaterMeter> {
    return apiPut<WaterMeter>(`/api/v1/devices/meters/${id}`, payload);
  },

  async deleteMeter(id: string): Promise<void> {
    return apiDelete<void>(`/api/v1/devices/meters/${id}`);
  },

  // --- Sensor Devices ---
  async listSensors(params?: SensorFilterParams): Promise<SensorDevice[]> {
    const query = new URLSearchParams();
    if (params?.block_id) query.append('block_id', params.block_id);
    if (params?.tank_id) query.append('tank_id', params.tank_id);
    if (params?.sensor_type) query.append('sensor_type', params.sensor_type);
    if (params?.status) query.append('status', params.status);
    if (params?.search) query.append('search', params.search);

    const queryString = query.toString();
    const endpoint = `/api/v1/devices/sensors${queryString ? `?${queryString}` : ''}`;
    return apiGet<SensorDevice[]>(endpoint);
  },

  async getSensor(id: string): Promise<SensorDevice> {
    return apiGet<SensorDevice>(`/api/v1/devices/sensors/${id}`);
  },

  async createSensor(payload: SensorDeviceCreate): Promise<SensorDevice> {
    return apiPost<SensorDevice>('/api/v1/devices/sensors', payload);
  },

  async updateSensor(id: string, payload: SensorDeviceUpdate): Promise<SensorDevice> {
    return apiPut<SensorDevice>(`/api/v1/devices/sensors/${id}`, payload);
  },

  async deleteSensor(id: string): Promise<void> {
    return apiDelete<void>(`/api/v1/devices/sensors/${id}`);
  },
};
