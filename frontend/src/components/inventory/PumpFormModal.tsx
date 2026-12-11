import React, { useState, useEffect } from 'react';
import { Loader2, AlertCircle } from 'lucide-react';
import { Modal } from '@/components/common/Modal';
import { Block, Pump, PumpCreate, PumpUpdate } from '@/types/inventory';

interface PumpFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: PumpCreate | PumpUpdate) => Promise<void>;
  initialData?: Pump | null;
  blocks: Block[];
  defaultBlockId?: string;
  isLoading?: boolean;
}

const PUMP_TYPES = [
  { value: 'booster', label: 'Booster Pump (Pressure line)' },
  { value: 'submersible', label: 'Submersible Borewell Pump' },
  { value: 'transfer', label: 'Ground-to-Overhead Transfer Pump' },
  { value: 'fire_hydrant', label: 'Fire Emergency Pump' },
];

const PUMP_STATUSES = [
  { value: 'stopped', label: 'Stopped (Standby)' },
  { value: 'running', label: 'Running (Active)' },
  { value: 'tripped', label: 'Tripped (Fault)' },
  { value: 'maintenance', label: 'Maintenance Isolation' },
];

export const PumpFormModal: React.FC<PumpFormModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  initialData,
  blocks,
  defaultBlockId,
  isLoading = false,
}) => {
  const isEditing = !!initialData;

  const [name, setName] = useState('');
  const [pumpType, setPumpType] = useState('booster');
  const [blockId, setBlockId] = useState('');
  const [ratedFlow, setRatedFlow] = useState<number>(100);
  const [powerKw, setPowerKw] = useState<number>(3.7);
  const [status, setStatus] = useState('stopped');
  const [isAutoMode, setIsAutoMode] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialData) {
      setName(initialData.name);
      setPumpType(initialData.pump_type);
      setBlockId(initialData.block_id);
      setRatedFlow(initialData.rated_flow_lpm);
      setPowerKw(initialData.power_kw);
      setStatus(initialData.status);
      setIsAutoMode(initialData.is_auto_mode);
    } else {
      setName('');
      setPumpType('booster');
      setBlockId(defaultBlockId || (blocks.length > 0 ? blocks[0].id : ''));
      setRatedFlow(100);
      setPowerKw(3.7);
      setStatus('stopped');
      setIsAutoMode(true);
    }
    setError(null);
  }, [initialData, defaultBlockId, blocks, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (name.trim().length < 2) {
      setError('Pump name must be at least 2 characters.');
      return;
    }
    if (!blockId) {
      setError('Please select an assigned campus block.');
      return;
    }
    if (ratedFlow <= 0) {
      setError('Rated flow must be greater than 0 LPM.');
      return;
    }
    if (powerKw <= 0) {
      setError('Motor power must be greater than 0 kW.');
      return;
    }

    try {
      if (isEditing) {
        await onSubmit({
          name: name.trim(),
          pump_type: pumpType,
          rated_flow_lpm: Number(ratedFlow),
          power_kw: Number(powerKw),
          status,
          is_auto_mode: isAutoMode,
          block_id: blockId,
        });
      } else {
        await onSubmit({
          name: name.trim(),
          pump_type: pumpType,
          rated_flow_lpm: Number(ratedFlow),
          power_kw: Number(powerKw),
          status,
          is_auto_mode: isAutoMode,
          block_id: blockId,
          is_demo: false,
        });
      }
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to save pump details');
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Pump Motor & Relay' : 'Register New Pump Motor'}
      description={
        isEditing
          ? `Configure motor specifications and control logic for ${initialData?.name}`
          : 'Register a pump actuator for automated level-based transfer and monitoring.'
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
              Pump Designation <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Transfer Pump A1"
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 transition-colors"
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
            <label className="block text-xs font-semibold text-slate-700 mb-1">Pump Type</label>
            <select
              value={pumpType}
              onChange={(e) => setPumpType(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 transition-colors"
            >
              {PUMP_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Current State</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 transition-colors"
            >
              {PUMP_STATUSES.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Rated Discharge Flow (LPM) <span className="text-rose-500">*</span>
            </label>
            <input
              type="number"
              min="1"
              step="1"
              required
              value={ratedFlow}
              onChange={(e) => setRatedFlow(Number(e.target.value) || 0)}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Motor Power Rating (kW) <span className="text-rose-500">*</span>
            </label>
            <input
              type="number"
              min="0.1"
              step="0.1"
              required
              value={powerKw}
              onChange={(e) => setPowerKw(Number(e.target.value) || 0)}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 transition-colors"
            />
          </div>
        </div>

        <div className="flex items-center gap-2 pt-1">
          <input
            type="checkbox"
            id="isAutoMode"
            checked={isAutoMode}
            onChange={(e) => setIsAutoMode(e.target.checked)}
            className="w-4 h-4 text-brand-600 rounded border-slate-300 focus:ring-brand-500"
          />
          <label htmlFor="isAutoMode" className="text-xs font-medium text-slate-700 cursor-pointer">
            PLC Automatic Interlock Mode (Starts/Stops based on tank thresholds)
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
            {isEditing ? 'Save Changes' : 'Register Pump'}
          </button>
        </div>
      </form>
    </Modal>
  );
};
