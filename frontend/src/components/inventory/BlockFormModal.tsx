import React, { useState, useEffect } from 'react';
import { Loader2, AlertCircle } from 'lucide-react';
import { Modal } from '@/components/common/Modal';
import { Block, BlockCreate, BlockUpdate } from '@/types/inventory';

interface BlockFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: BlockCreate | BlockUpdate) => Promise<void>;
  initialData?: Block | null;
  isLoading?: boolean;
}

const CATEGORIES = [
  { value: 'academic', label: 'Academic' },
  { value: 'hostel', label: 'Student Hostel' },
  { value: 'administrative', label: 'Administrative' },
  { value: 'dining', label: 'Dining / Canteen' },
  { value: 'sports', label: 'Sports Complex' },
  { value: 'auditorium', label: 'Auditorium' },
  { value: 'utility', label: 'Utility / Central Plant' },
];

const STATUSES = [
  { value: 'operational', label: 'Operational' },
  { value: 'standby', label: 'Standby' },
  { value: 'maintenance', label: 'Maintenance' },
];

export const BlockFormModal: React.FC<BlockFormModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  initialData,
  isLoading = false,
}) => {
  const isEditing = !!initialData;

  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [category, setCategory] = useState('academic');
  const [floors, setFloors] = useState<number>(1);
  const [occupancy, setOccupancy] = useState<number>(0);
  const [status, setStatus] = useState('operational');
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialData) {
      setName(initialData.name);
      setCode(initialData.code);
      setCategory(initialData.category || 'academic');
      setFloors(initialData.floors || 1);
      setOccupancy(initialData.occupancy_estimate || 0);
      setStatus(initialData.status || 'operational');
      setDescription(initialData.description || '');
    } else {
      setName('');
      setCode('');
      setCategory('academic');
      setFloors(1);
      setOccupancy(0);
      setStatus('operational');
      setDescription('');
    }
    setError(null);
  }, [initialData, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (name.trim().length < 2) {
      setError('Block name must be at least 2 characters long.');
      return;
    }
    if (code.trim().length < 2) {
      setError('Block code must be at least 2 characters long.');
      return;
    }

    try {
      if (isEditing) {
        await onSubmit({
          name: name.trim(),
          code: code.trim().toUpperCase(),
          category,
          floors: Number(floors),
          occupancy_estimate: Number(occupancy),
          status,
          description: description.trim() || undefined,
        });
      } else {
        await onSubmit({
          name: name.trim(),
          code: code.trim().toUpperCase(),
          category,
          floors: Number(floors),
          occupancy_estimate: Number(occupancy),
          status,
          description: description.trim() || undefined,
          is_demo: false,
        });
      }
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to save block details');
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Campus Block' : 'Register New Campus Block'}
      description={
        isEditing
          ? `Update parameters for ${initialData?.name} (${initialData?.code})`
          : 'Define a new building block for water distribution and monitoring.'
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
              Block Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Science Complex"
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Block Code <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="e.g. SCI-01"
              className="w-full px-3 py-2 text-xs font-mono border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-colors uppercase"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 transition-colors"
            >
              {CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 transition-colors"
            >
              {STATUSES.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Number of Floors</label>
            <input
              type="number"
              min="1"
              max="50"
              value={floors}
              onChange={(e) => setFloors(Math.max(1, parseInt(e.target.value) || 1))}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Estimated Occupancy
            </label>
            <input
              type="number"
              min="0"
              value={occupancy}
              onChange={(e) => setOccupancy(Math.max(0, parseInt(e.target.value) || 0))}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 transition-colors"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Functional notes, building usage, water supply zones..."
            className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 transition-colors resize-none"
          />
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
            {isEditing ? 'Save Changes' : 'Create Block'}
          </button>
        </div>
      </form>
    </Modal>
  );
};
