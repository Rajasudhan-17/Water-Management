/**
 * TypeScript type definitions for Campus Water Management Inventory:
 * Blocks, Tanks, Pumps, Water Meters, and Sensor Devices.
 */

export interface Block {
  id: string;
  name: string;
  code: string;
  campus_id: string;
  category: string;
  floors: number;
  occupancy_estimate: number;
  status: string;
  description?: string | null;
  is_demo: boolean;
  tanks_count: number;
  pumps_count: number;
  meters_count: number;
  sensors_count: number;
  created_at: string;
  updated_at: string;
}

export interface BlockCreate {
  name: string;
  code: string;
  campus_id?: string;
  category?: string;
  floors?: number;
  occupancy_estimate?: number;
  status?: string;
  description?: string;
  is_demo?: boolean;
}

export interface BlockUpdate {
  name?: string;
  code?: string;
  category?: string;
  floors?: number;
  occupancy_estimate?: number;
  status?: string;
  description?: string;
}

export interface TankSummary {
  id: string;
  name: string;
  tank_type: string;
  capacity_liters: number;
  current_volume_liters: number;
  current_level_pct: number;
  is_operational: boolean;
  is_demo: boolean;
}

export interface PumpSummary {
  id: string;
  name: string;
  pump_type: string;
  rated_flow_lpm: number;
  power_kw: number;
  status: string;
  is_auto_mode: boolean;
  is_demo: boolean;
}

export interface WaterMeterSummary {
  id: string;
  meter_number: string;
  meter_type: string;
  location_tag: string;
  current_flow_rate_lpm: number;
  totalizer_m3: number;
  is_active: boolean;
  is_demo: boolean;
}

export interface SensorDeviceSummary {
  id: string;
  device_eui: string;
  name: string;
  sensor_type: string;
  protocol: string;
  status: string;
  battery_pct?: number | null;
  is_demo: boolean;
}

export interface BlockDetail extends Block {
  tanks: TankSummary[];
  pumps: PumpSummary[];
  meters: WaterMeterSummary[];
  sensor_devices: SensorDeviceSummary[];
}

export interface Tank {
  id: string;
  name: string;
  tank_type: string;
  capacity_liters: number;
  current_volume_liters: number;
  current_level_pct: number;
  min_threshold_pct: number;
  overflow_threshold_pct: number;
  block_id: string;
  block_name?: string | null;
  block_code?: string | null;
  is_operational: boolean;
  is_demo: boolean;
  created_at: string;
  updated_at: string;
}

export interface TankCreate {
  name: string;
  tank_type?: string;
  capacity_liters: number;
  current_volume_liters?: number;
  current_level_pct?: number;
  min_threshold_pct?: number;
  overflow_threshold_pct?: number;
  block_id: string;
  is_operational?: boolean;
  is_demo?: boolean;
}

export interface TankUpdate {
  name?: string;
  tank_type?: string;
  capacity_liters?: number;
  current_volume_liters?: number;
  current_level_pct?: number;
  min_threshold_pct?: number;
  overflow_threshold_pct?: number;
  block_id?: string;
  is_operational?: boolean;
}

export interface Pump {
  id: string;
  name: string;
  pump_type: string;
  rated_flow_lpm: number;
  power_kw: number;
  status: string;
  is_auto_mode: boolean;
  block_id: string;
  block_name?: string | null;
  block_code?: string | null;
  source_tank_id?: string | null;
  source_tank_name?: string | null;
  destination_tank_id?: string | null;
  destination_tank_name?: string | null;
  is_demo: boolean;
  created_at: string;
  updated_at: string;
}

export interface PumpCreate {
  name: string;
  pump_type?: string;
  rated_flow_lpm?: number;
  power_kw?: number;
  status?: string;
  is_auto_mode?: boolean;
  block_id: string;
  source_tank_id?: string | null;
  destination_tank_id?: string | null;
  is_demo?: boolean;
}

export interface PumpUpdate {
  name?: string;
  pump_type?: string;
  rated_flow_lpm?: number;
  power_kw?: number;
  status?: string;
  is_auto_mode?: boolean;
  block_id?: string;
  source_tank_id?: string | null;
  destination_tank_id?: string | null;
}

export interface WaterMeter {
  id: string;
  meter_number: string;
  block_id: string;
  block_name?: string | null;
  block_code?: string | null;
  meter_type: string;
  location_tag: string;
  current_flow_rate_lpm: number;
  totalizer_m3: number;
  is_active: boolean;
  is_demo: boolean;
  created_at: string;
  updated_at: string;
}

export interface WaterMeterCreate {
  meter_number: string;
  block_id: string;
  meter_type?: string;
  location_tag?: string;
  current_flow_rate_lpm?: number;
  totalizer_m3?: number;
  is_active?: boolean;
  is_demo?: boolean;
}

export interface WaterMeterUpdate {
  meter_number?: string;
  meter_type?: string;
  location_tag?: string;
  current_flow_rate_lpm?: number;
  totalizer_m3?: number;
  is_active?: boolean;
  block_id?: string;
}

export interface SensorDevice {
  id: string;
  device_eui: string;
  name: string;
  block_id: string;
  block_name?: string | null;
  block_code?: string | null;
  tank_id?: string | null;
  tank_name?: string | null;
  sensor_type: string;
  protocol: string;
  status: string;
  battery_pct?: number | null;
  is_demo: boolean;
  created_at: string;
  updated_at: string;
}

export interface SensorDeviceCreate {
  device_eui: string;
  name: string;
  block_id: string;
  tank_id?: string | null;
  sensor_type?: string;
  protocol?: string;
  status?: string;
  battery_pct?: number | null;
  is_demo?: boolean;
}

export interface SensorDeviceUpdate {
  device_eui?: string;
  name?: string;
  sensor_type?: string;
  protocol?: string;
  status?: string;
  battery_pct?: number | null;
  block_id?: string;
  tank_id?: string | null;
}
