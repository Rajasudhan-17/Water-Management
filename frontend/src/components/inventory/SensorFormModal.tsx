import React, { useState, useEffect } from 'react';
import { Loader2, AlertCircle } from 'lucide-react';
import { Modal } from '@/components/common/Modal';
import { Block, Tank, SensorDevice, SensorDeviceCreate, SensorDeviceUpdate } from '@/types/inventory';

interface SensorFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: SensorDeviceCreate | SensorDeviceUpdate) => Promise<void>;
  initialData?: SensorDevice | null;
  blocks: Block[];
  tanks?: Tank[];
  defaultBlockId?: string;
  isLoading?: boolean;
}

const SENSOR_TYPES = [
  { value: 'level_ultrasonic', label: 'Ultrasonic Level Sensor' },
  { value: 'level_hydrostatic', label: 'Submersible Hydrostatic Pressure' },
  { value: 'pressure', label: 'Line Water Pressure Transmitter' },
  { value: 'water_quality_multi', label: 'Multi-parameter Water Quality Probe' },
];

const PROTOCOLS = [
  { value: 'mqtt', label: 'MQTT over TLS' },
  { value: 'lorawan', label: 'LoRaWAN Class A/C' },
  { value: 'modbus_tcp', label: 'Modbus TCP / IP Gateway' },
];

const SENSOR_STATUSES = [
  { value: 'online', label: 'Online / Transmitting' },
  { value: 'standby', label: 'Standby' },
  { value: 'alert', label: 'Alert / Threshold Exceeded' },
  { value: 'offline', label: 'Offline / Disconnected' },
];

export const SensorFormModal: React.FC<SensorFormModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  initialData,
  blocks,
  tanks = [],
  defaultBlockId,
  isLoading = false,
}) => {
  const isEditing = !!initialData;

  const [deviceEui, setDeviceEui] = useState('');
  const [name, setName] = useState('');
  const [blockId, setBlockId] = useState('');
  const [tankId, setTankId] = useState('');
  const [sensorType, setSensorType] = useState('level_ultrasonic');
  const [protocol, setProtocol] = useState('mqtt');
  const [status, setStatus] = useState('online');
  const [batteryPct, setBatteryPct] = useState<number | ''>(95);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialData) {
      setDeviceEui(initialData.device_eui);
      setName(initialData.name);
      setBlockId(initialData.block_id);
      setTankId(initialData.tank_id || '');
      setSensorType(initialData.sensor_type);
      setProtocol(initialData.protocol);
      setStatus(initialData.status);
      setBatteryPct(initialData.battery_pct !== null && initialData.battery_pct !== undefined ? initialData.battery_pct : '');
    } else {
      setDeviceEui('');
      setName('');
      setBlockId(defaultBlockId || (blocks.length > 0 ? blocks[0].id : ''));
      setTankId('');
      setSensorType('level_ultrasonic');
      setProtocol('mqtt');
      setStatus('online');
      setBatteryPct(95);
    }
    setError(null);
  }, [initialData, defaultBlockId, blocks, isOpen]);

  // Filter tanks belonging to selected block
  const blockTanks = tanks.filter((t) => t.block_id === blockId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (deviceEui.trim().length < 2) {
      setError('Device EUI / Identifier must be at least 2 characters.');
      return;
    }
    if (name.trim().length < 2) {
      setError('Device Name must be at least 2 characters.');
      return;
    }
    if (!blockId) {
      setError('Please select an assigned campus block.');
      return;
    }

    try {
      if (isEditing) {
        await onSubmit({
          device_eui: deviceEui.trim().toUpperCase(),
          name: name.trim(),
          sensor_type: sensorType,
          protocol,
          status,
          battery_pct: batteryPct !== '' ? Number(batteryPct) : null,
          block_id: blockId,
          tank_id: tankId || null,
        });
      } else {
        await onSubmit({
          device_eui: deviceEui.trim().toUpperCase(),
          name: name.trim(),
          sensor_type: sensorType,
          protocol,
          status,
          battery_pct: batteryPct !== '' ? Number(batteryPct) : null,
          block_id: blockId,
          tank_id: tankId || null,
          is_demo: false,
        });
      }
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to save sensor device');
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit IoT Sensor Device' : 'Register New IoT Sensor'}
      description={
        isEditing
          ? `Update telemetry configurations for ${initialData?.name} (${initialData?.device_eui})`
          : 'Provision a telemetry transmitter in the campus IoT device registry.'
      }
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="flex items-center gap-2 p-3 text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-xl">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Device EUI / Hardware ID <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={deviceEui}
              onChange={(e) => setDeviceEui(e.target.value)}
              placeholder="e.g. SN-LVL-SCI-01"
              className="w-full px-3 py-2 text-xs font-mono uppercase border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Sensor Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Science OHT Level Transmitter"
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 transition-colors"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Assigned Block <span className="text-rose-500">*</span>
            </label>
            <select
              required
              value={blockId}
              onChange={(e) => {
                setBlockId(e.target.value);
                setTankId(''); // Reset tank on block change
              }}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 transition-colors"
            >
              <option value="" disabled>
                Select Block
              </option>
              {blocks.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name} ({b.code})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Monitored Tank (Optional)
            </label>
            <select
              value={tankId}
              onChange={(e) => setTankId(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 transition-colors"
            >
              <option value="">None (Independent sensor)</option>
              {blockTanks.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Sensor Type</label>
            <select
              value={sensorType}
              onChange={(e) => setSensorType(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 transition-colors"
            >
              {SENSOR_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Field Protocol
            </label>
            <select
              value={protocol}
              onChange={(e) => setProtocol(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 transition-colors"
            >
              {PROTOCOLS.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Status State
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 transition-colors"
            >
              {SENSOR_STATUSES.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Battery Level (%)
            </label>
            <input
              type="number"
              min="0"
              max="100"
              value={batteryPct}
              onChange={(e) =>
                setBatteryPct(e.target.value === '' ? '' : Math.min(100, Math.max(0, Number(e.target.value))))
              }
              placeholder="e.g. 95 (leave empty if mains-powered)"
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 transition-colors"
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isLoading}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-brand-600 hover:bg-brand-700 rounded-xl transition-all shadow-xs disabled:opacity-50"
          >
            {isLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            {isEditing ? 'Save Changes' : 'Register Sensor'}
          </button>
        </div>
      </form>
    </Modal>
  );
};
