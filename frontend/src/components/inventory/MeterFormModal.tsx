import React, { useState, useEffect } from 'react';
import { Loader2, AlertCircle } from 'lucide-react';
import { Modal } from '@/components/common/Modal';
import { Block, WaterMeter, WaterMeterCreate, WaterMeterUpdate } from '@/types/inventory';

interface MeterFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: WaterMeterCreate | WaterMeterUpdate) => Promise<void>;
  initialData?: WaterMeter | null;
  blocks: Block[];
  defaultBlockId?: string;
  isLoading?: boolean;
}

const METER_TYPES = [
  { value: 'electromagnetic', label: 'Electromagnetic (MagFlow)' },
  { value: 'ultrasonic', label: 'Ultrasonic Transit-Time' },
  { value: 'mechanical_turbine', label: 'Mechanical Turbine' },
];

const LOCATION_TAGS = [
  { value: 'inlet', label: 'Main Inflow Feed' },
  { value: 'outlet', label: 'Sub-Distribution Outflow' },
  { value: 'riser_a', label: 'Vertical Riser A' },
  { value: 'riser_b', label: 'Vertical Riser B' },
  { value: 'hvac', label: 'HVAC Cooling Tower Loop' },
  { value: 'kitchen', label: 'Kitchen & Cafeteria Line' },
];

export const MeterFormModal: React.FC<MeterFormModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  initialData,
  blocks,
  defaultBlockId,
  isLoading = false,
}) => {
  const isEditing = !!initialData;

  const [meterNumber, setMeterNumber] = useState('');
  const [meterType, setMeterType] = useState('electromagnetic');
  const [locationTag, setLocationTag] = useState('inlet');
  const [blockId, setBlockId] = useState('');
  const [flowRate, setFlowRate] = useState<number>(0);
  const [totalizer, setTotalizer] = useState<number>(0);
  const [isActive, setIsActive] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialData) {
      setMeterNumber(initialData.meter_number);
      setMeterType(initialData.meter_type);
      setLocationTag(initialData.location_tag);
      setBlockId(initialData.block_id);
      setFlowRate(initialData.current_flow_rate_lpm);
      setTotalizer(initialData.totalizer_m3);
      setIsActive(initialData.is_active);
    } else {
      setMeterNumber('');
      setMeterType('electromagnetic');
      setLocationTag('inlet');
      setBlockId(defaultBlockId || (blocks.length > 0 ? blocks[0].id : ''));
      setFlowRate(0);
      setTotalizer(0);
      setIsActive(true);
    }
    setError(null);
  }, [initialData, defaultBlockId, blocks, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (meterNumber.trim().length < 2) {
      setError('Meter serial/tag must be at least 2 characters.');
      return;
    }
    if (!blockId) {
      setError('Please select an assigned campus block.');
      return;
    }

    try {
      if (isEditing) {
        await onSubmit({
          meter_number: meterNumber.trim().toUpperCase(),
          meter_type: meterType,
          location_tag: locationTag,
          current_flow_rate_lpm: Number(flowRate),
          totalizer_m3: Number(totalizer),
          is_active: isActive,
          block_id: blockId,
        });
      } else {
        await onSubmit({
          meter_number: meterNumber.trim().toUpperCase(),
          meter_type: meterType,
          location_tag: locationTag,
          current_flow_rate_lpm: Number(flowRate),
          totalizer_m3: Number(totalizer),
          is_active: isActive,
          block_id: blockId,
          is_demo: false,
        });
      }
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to save water meter');
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Water Flow Meter' : 'Register New Water Flow Meter'}
      description={
        isEditing
          ? `Update configuration for meter tag ${initialData?.meter_number}`
          : 'Register a pipeline water meter for tracking campus volumetric consumption.'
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
              Meter Serial / Identifier <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={meterNumber}
              onChange={(e) => setMeterNumber(e.target.value)}
              placeholder="e.g. WM-SCI-MAIN"
              className="w-full px-3 py-2 text-xs font-mono uppercase border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Assigned Block <span className="text-rose-500">*</span>
            </label>
            <select
              required
              value={blockId}
              onChange={(e) => setBlockId(e.target.value)}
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
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Meter Type</label>
            <select
              value={meterType}
              onChange={(e) => setMeterType(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 transition-colors"
            >
              {METER_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Installation Location</label>
            <select
              value={locationTag}
              onChange={(e) => setLocationTag(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 transition-colors"
            >
              {LOCATION_TAGS.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Flow Rate (LPM)
            </label>
            <input
              type="number"
              min="0"
              step="0.1"
              value={flowRate}
              onChange={(e) => setFlowRate(Number(e.target.value) || 0)}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Totalizer Reading (m³)
            </label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={totalizer}
              onChange={(e) => setTotalizer(Number(e.target.value) || 0)}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 transition-colors"
            />
          </div>
        </div>

        <div className="flex items-center gap-2 pt-1">
          <input
            type="checkbox"
            id="isMeterActive"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
            className="w-4 h-4 text-brand-600 rounded border-slate-300 focus:ring-brand-500"
          />
          <label htmlFor="isMeterActive" className="text-xs font-medium text-slate-700 cursor-pointer">
            Meter transmitter is active and logging telemetry
          </label>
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
            {isEditing ? 'Save Changes' : 'Register Meter'}
          </button>
        </div>
      </form>
    </Modal>
  );
};
