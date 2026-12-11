import React, { useState, useEffect } from 'react';
import { Loader2, AlertCircle } from 'lucide-react';
import { Modal } from '@/components/common/Modal';
import { Block, Tank, TankCreate, TankUpdate } from '@/types/inventory';

interface TankFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: TankCreate | TankUpdate) => Promise<void>;
  initialData?: Tank | null;
  blocks: Block[];
  defaultBlockId?: string;
  isLoading?: boolean;
}

const TANK_TYPES = [
  { value: 'overhead', label: 'Overhead Reservoir (OHT)' },
  { value: 'underground_sump', label: 'Underground Sump' },
  { value: 'rainwater', label: 'Rainwater Cistern' },
  { value: 'fire_reserve', label: 'Fire Hydrant Reserve' },
];

export const TankFormModal: React.FC<TankFormModalProps> = ({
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
  const [tankType, setTankType] = useState('overhead');
  const [blockId, setBlockId] = useState('');
  const [capacity, setCapacity] = useState<number>(20000);
  const [volume, setVolume] = useState<number>(0);
  const [minThreshold, setMinThreshold] = useState<number>(20);
  const [overflowThreshold, setOverflowThreshold] = useState<number>(90);
  const [isOperational, setIsOperational] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialData) {
      setName(initialData.name);
      setTankType(initialData.tank_type);
      setBlockId(initialData.block_id);
      setCapacity(initialData.capacity_liters);
      setVolume(initialData.current_volume_liters);
      setMinThreshold(initialData.min_threshold_pct);
      setOverflowThreshold(initialData.overflow_threshold_pct);
      setIsOperational(initialData.is_operational);
    } else {
      setName('');
      setTankType('overhead');
      setBlockId(defaultBlockId || (blocks.length > 0 ? blocks[0].id : ''));
      setCapacity(20000);
      setVolume(0);
      setMinThreshold(20);
      setOverflowThreshold(90);
      setIsOperational(true);
    }
    setError(null);
  }, [initialData, defaultBlockId, blocks, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (name.trim().length < 2) {
      setError('Tank name must be at least 2 characters.');
      return;
    }
    if (!blockId) {
      setError('Please select an assigned campus block.');
      return;
    }
    if (capacity <= 0) {
      setError('Tank capacity must be greater than 0 Liters.');
      return;
    }

    try {
      if (isEditing) {
        await onSubmit({
          name: name.trim(),
          tank_type: tankType,
          capacity_liters: Number(capacity),
          current_volume_liters: Number(volume),
          min_threshold_pct: Number(minThreshold),
          overflow_threshold_pct: Number(overflowThreshold),
          is_operational: isOperational,
          block_id: blockId,
        });
      } else {
        await onSubmit({
          name: name.trim(),
          tank_type: tankType,
          capacity_liters: Number(capacity),
          current_volume_liters: Number(volume),
          min_threshold_pct: Number(minThreshold),
          overflow_threshold_pct: Number(overflowThreshold),
          is_operational: isOperational,
          block_id: blockId,
          is_demo: false,
        });
      }
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to save tank');
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Water Tank' : 'Register New Water Tank'}
      description={
        isEditing
          ? `Update volume, thresholds, or status for ${initialData?.name}`
          : 'Add an overhead tank, sump, or cistern to the campus water network.'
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
              Tank Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. OHT-01 (Domestic)"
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
            <label className="block text-xs font-semibold text-slate-700 mb-1">Tank Type</label>
            <select
              value={tankType}
              onChange={(e) => setTankType(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 transition-colors"
            >
              {TANK_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Rated Capacity (Liters) <span className="text-rose-500">*</span>
            </label>
            <input
              type="number"
              min="100"
              step="100"
              required
              value={capacity}
              onChange={(e) => setCapacity(Number(e.target.value) || 0)}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 transition-colors"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Current Volume (L)
            </label>
            <input
              type="number"
              min="0"
              max={capacity}
              value={volume}
              onChange={(e) => setVolume(Number(e.target.value) || 0)}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Low Alert Threshold (%)
            </label>
            <input
              type="number"
              min="5"
              max="50"
              value={minThreshold}
              onChange={(e) => setMinThreshold(Number(e.target.value) || 20)}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Overflow Alert Threshold (%)
            </label>
            <input
              type="number"
              min="50"
              max="99"
              value={overflowThreshold}
              onChange={(e) => setOverflowThreshold(Number(e.target.value) || 90)}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 transition-colors"
            />
          </div>
        </div>

        <div className="flex items-center gap-2 pt-1">
          <input
            type="checkbox"
            id="isOperational"
            checked={isOperational}
            onChange={(e) => setIsOperational(e.target.checked)}
            className="w-4 h-4 text-brand-600 rounded border-slate-300 focus:ring-brand-500"
          />
          <label htmlFor="isOperational" className="text-xs font-medium text-slate-700 cursor-pointer">
            Tank is in active service and ready for telemetry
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
            {isEditing ? 'Save Changes' : 'Register Tank'}
          </button>
        </div>
      </form>
    </Modal>
  );
};
