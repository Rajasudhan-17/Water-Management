import React, { useState, useEffect, useCallback } from 'react';
import {
  Zap,
  Power,
  RefreshCw,
  Plus,
  Search,
  Filter,
  Edit2,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Play,
  Square,
  Cpu,
} from 'lucide-react';
import { pumpService } from '@/services/pumpService';
import { blockService } from '@/services/blockService';
import { Pump, PumpCreate, PumpUpdate, Block } from '@/types/inventory';
import { PumpFormModal } from '@/components/inventory/PumpFormModal';
import { ConfirmModal } from '@/components/common/ConfirmModal';
import { useAuth } from '@/context/AuthContext';
import { apiClient } from '@/services/apiClient';

export const PumpControlPage: React.FC = () => {
  const [pumps, setPumps] = useState<Pump[]>([]);
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [blockFilter, setBlockFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // Modals
  const [isPumpModalOpen, setIsPumpModalOpen] = useState<boolean>(false);
  const [editingPump, setEditingPump] = useState<Pump | null>(null);
  const [deletingPumpId, setDeletingPumpId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);
  const [togglingPumpId, setTogglingPumpId] = useState<string | null>(null);

  const showNotification = (msg: string) => {
    setActionSuccess(msg);
    setTimeout(() => setActionSuccess(null), 3500);
  };

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const [loadedPumps, loadedBlocks] = await Promise.all([
        pumpService.listPumps(),
        blockService.listBlocks(),
      ]);
      setPumps(loadedPumps);
      setBlocks(loadedBlocks);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load pump inventory');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Save (Create or Edit)
  const handleSavePump = async (data: PumpCreate | PumpUpdate) => {
    if (editingPump) {
      await pumpService.updatePump(editingPump.id, data as PumpUpdate);
      showNotification(`Pump ${editingPump.name} settings updated.`);
    } else {
      await pumpService.createPump(data as PumpCreate);
      showNotification('New pump motor registered.');
    }
    loadData();
  };

  // Delete
  const handleConfirmDelete = async () => {
    if (!deletingPumpId) return;
    try {
      setIsDeleting(true);
      await pumpService.deletePump(deletingPumpId);
      setDeletingPumpId(null);
      showNotification('Pump motor deleted.');
      loadData();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to delete pump');
    } finally {
      setIsDeleting(false);
    }
  };

  const { canControlPumps } = useAuth();
  const [commandAuditPump, setCommandAuditPump] = useState<Pump | null>(null);
  const [pumpCommands, setPumpCommands] = useState<any[]>([]);

  // Remote Simulated MQTT Pump Command with Pending & Confirmation States
  const handleToggleState = async (pump: Pump) => {
    if (!canControlPumps) {
      setError("Operation rejected: Read-only viewers cannot actuate pump controls. Please switch to Maintenance or Admin persona.");
      return;
    }

    try {
      setTogglingPumpId(pump.id);
      const action = pump.status === 'running' ? 'STOP' : 'START';
      const res = await apiClient.post(`/pumps/${pump.id}/command`, {
        command: action,
        notes: `Manual remote toggle from Pump Control dashboard`,
      });

      const cmdData = res.data;
      showNotification(`Command confirmed [ID: ${cmdData.command_id.slice(0, 8)}...]: ${pump.name} switched to ${cmdData.pump_status}.`);
      loadData();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to execute remote pump command');
    } finally {
      setTogglingPumpId(null);
    }
  };

  const handleOpenAuditHistory = async (pump: Pump) => {
    setCommandAuditPump(pump);
    try {
      const res = await apiClient.get(`/pumps/${pump.id}/commands`);
      setPumpCommands(res.data || []);
    } catch (err) {
      console.warn('Failed to fetch command history:', err);
    }
  };

  // Toggle Auto Interlock Mode
  const handleToggleAutoMode = async (pump: Pump) => {
    try {
      setTogglingPumpId(pump.id);
      const newAuto = !pump.is_auto_mode;
      await pumpService.updatePump(pump.id, { is_auto_mode: newAuto });
      showNotification(`Pump ${pump.name} mode switched to ${newAuto ? 'Auto-Interlock' : 'Manual Override'}.`);
      loadData();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to update pump control mode');
    } finally {
      setTogglingPumpId(null);
    }
  };

  const filteredPumps = pumps.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.block_name && p.block_name.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesBlock = blockFilter === 'all' || p.block_id === blockFilter;
    const matchesType = typeFilter === 'all' || p.pump_type === typeFilter;
    const matchesStatus = statusFilter === 'all' || p.status === statusFilter;
    return matchesSearch && matchesBlock && matchesType && matchesStatus;
  });

  const totalRunning = pumps.filter((p) => p.status === 'running').length;
  const totalAuto = pumps.filter((p) => p.is_auto_mode).length;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-200/80 gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
            Pump Automation & Relay Controllers
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Supervisory control of transfer pumps, submersible borewells, and booster motors across campus blocks.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={loadData}
            className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-colors border border-slate-200/60 bg-white shadow-2xs"
            title="Refresh Pumps"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-brand-600' : ''}`} />
          </button>
          <button
            onClick={() => {
              setEditingPump(null);
              setIsPumpModalOpen(true);
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-brand-600 hover:bg-brand-700 rounded-xl transition-all shadow-xs"
          >
            <Plus className="w-3.5 h-3.5" />
            Register Pump
          </button>
        </div>
      </div>

      {/* Notifications */}
      {actionSuccess && (
        <div className="flex items-center gap-2 p-3 text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{actionSuccess}</span>
        </div>
      )}

      {error && (
        <div className="flex items-center justify-between p-3 text-xs text-rose-800 bg-rose-50 border border-rose-200 rounded-xl">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            onClick={() => setError(null)}
            className="text-[11px] font-semibold text-rose-700 hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Total Pumps</span>
            <Power className="w-4 h-4 text-brand-500" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">{pumps.length}</div>
          <span className="text-[11px] text-slate-400">Inventory count</span>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Active / Running</span>
            <Play className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">{totalRunning}</div>
          <span className="text-[11px] text-slate-400">Currently pumping</span>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Auto Interlock</span>
            <Cpu className="w-4 h-4 text-sky-500" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">{totalAuto}</div>
          <span className="text-[11px] text-slate-400">PLC threshold control</span>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Standby / Stopped</span>
            <Square className="w-4 h-4 text-slate-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">{pumps.length - totalRunning}</div>
          <span className="text-[11px] text-slate-400">Ready for transfer</span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-2xl bg-white border border-slate-200 shadow-2xs">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search pump or block..."
            className="pl-8 pr-3 py-1.5 text-xs border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 w-full sm:w-64"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Block filter */}
          <div className="flex items-center p-1 rounded-xl bg-slate-50 border border-slate-200">
            <Filter className="w-3.5 h-3.5 text-slate-400 ml-1.5 mr-0.5" />
            <select
              value={blockFilter}
              onChange={(e) => setBlockFilter(e.target.value)}
              className="text-xs font-medium text-slate-700 bg-transparent pr-6 pl-1 py-0.5 focus:outline-none cursor-pointer"
            >
              <option value="all">All Blocks</option>
              {blocks.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>

          {/* Type filter */}
          <div className="flex items-center p-1 rounded-xl bg-slate-50 border border-slate-200">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="text-xs font-medium text-slate-700 bg-transparent pr-6 pl-2 py-0.5 focus:outline-none cursor-pointer"
            >
              <option value="all">All Pump Types</option>
              <option value="booster">Booster</option>
              <option value="submersible">Submersible</option>
              <option value="transfer">Transfer</option>
              <option value="fire_hydrant">Fire Hydrant</option>
            </select>
          </div>

          {/* Status filter */}
          <div className="flex items-center p-1 rounded-xl bg-slate-50 border border-slate-200">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="text-xs font-medium text-slate-700 bg-transparent pr-6 pl-2 py-0.5 focus:outline-none cursor-pointer"
            >
              <option value="all">All Statuses</option>
              <option value="running">Running</option>
              <option value="stopped">Stopped</option>
              <option value="tripped">Tripped</option>
              <option value="maintenance">Maintenance</option>
            </select>
          </div>
        </div>
      </div>

      {/* Pumps List */}
      {loading && pumps.length === 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-pulse">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-44 bg-white rounded-2xl border border-slate-200 p-6"></div>
          ))}
        </div>
      ) : filteredPumps.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-2xl border border-slate-200">
          <Zap className="w-10 h-10 text-slate-300 mx-auto mb-2" />
          <h3 className="text-sm font-bold text-slate-900">No pump motors match criteria</h3>
          <p className="text-xs text-slate-500 mt-1">Register a pump or adjust the selected filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredPumps.map((pump) => {
            const isRunning = pump.status === 'running';
            const isToggling = togglingPumpId === pump.id;

            return (
              <div
                key={pump.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs hover:shadow-sm transition-all flex flex-col justify-between"
              >
                <div>
                  {/* Card Header */}
                  <div className="flex items-start justify-between pb-3 border-b border-slate-100">
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`p-2 rounded-xl transition-colors ${
                          isRunning
                            ? 'bg-emerald-50 text-emerald-600 animate-pulse'
                            : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        <Zap className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <h3 className="text-sm font-bold text-slate-900">{pump.name}</h3>
                          {pump.is_demo && (
                            <span className="text-[10px] font-semibold px-1.5 py-0.2 rounded-full bg-emerald-100 text-emerald-800">
                              Demo
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] font-medium text-slate-500">
                          {pump.block_name} ({pump.block_code})
                        </span>
                      </div>
                    </div>

                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-full capitalize ${
                        isRunning
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : pump.status === 'tripped'
                          ? 'bg-rose-50 text-rose-700 border border-rose-200'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {pump.status}
                    </span>
                  </div>

                  {/* Specifications */}
                  <div className="grid grid-cols-2 gap-2 my-4 text-xs">
                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                      <span className="text-[10px] text-slate-500 block">Pump Type</span>
                      <strong className="text-slate-900 capitalize">
                        {pump.pump_type.replace('_', ' ')}
                      </strong>
                    </div>

                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                      <span className="text-[10px] text-slate-500 block">Discharge Flow</span>
                      <strong className="text-slate-900 font-mono">{pump.rated_flow_lpm} LPM</strong>
                    </div>

                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                      <span className="text-[10px] text-slate-500 block">Motor Power</span>
                      <strong className="text-slate-900 font-mono">{pump.power_kw} kW</strong>
                    </div>

                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                      <span className="text-[10px] text-slate-500 block">Control Loop</span>
                      <button
                        onClick={() => handleToggleAutoMode(pump)}
                        disabled={isToggling}
                        className={`text-[11px] font-bold ${
                          pump.is_auto_mode ? 'text-brand-600 hover:underline' : 'text-amber-600 hover:underline'
                        }`}
                        title="Click to toggle control mode"
                      >
                        {pump.is_auto_mode ? 'PLC Auto' : 'Manual'}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Footer Controls */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  {/* Start/Stop Button */}
                  <button
                    onClick={() => handleToggleState(pump)}
                    disabled={isToggling}
                    className={`flex items-center gap-1.5 px-3 py-1.5 font-semibold rounded-xl text-xs transition-all shadow-2xs ${
                      isRunning
                        ? 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                        : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                    }`}
                  >
                    {isRunning ? (
                      <>
                        <Square className="w-3.5 h-3.5" />
                        <span>Stop Motor</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5" />
                        <span>Start Motor</span>
                      </>
                    )}
                  </button>

                  {/* Actions & Audit */}
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleOpenAuditHistory(pump)}
                      className="p-1.5 text-slate-400 hover:text-brand-600 hover:bg-slate-100 rounded-lg transition-colors"
                      title="Command Audit Trail"
                    >
                      <Cpu className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => {
                        setEditingPump(pump);
                        setIsPumpModalOpen(true);
                      }}
                      className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
                      title="Edit Pump"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setDeletingPumpId(pump.id)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                      title="Delete Pump"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Command Audit History Modal */}
      {commandAuditPump && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900">MQTT Command History</h3>
                <p className="text-xs text-slate-500">{commandAuditPump.name}</p>
              </div>
              <button
                onClick={() => setCommandAuditPump(null)}
                className="text-slate-400 hover:text-slate-600 text-xs font-bold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-2 max-h-64 overflow-y-auto">
              {pumpCommands.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-4">No recent remote control commands logged.</p>
              ) : (
                pumpCommands.map((cmd) => (
                  <div key={cmd.id} className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-800">
                        Command: <span className={cmd.command === 'START' ? 'text-emerald-600' : 'text-slate-600'}>{cmd.command}</span>
                      </span>
                      <span className="text-[10px] font-semibold px-2 py-0.2 rounded-full bg-emerald-100 text-emerald-800">
                        {cmd.status}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 font-mono">ID: {cmd.id}</p>
                    <p className="text-[11px] text-slate-600">{cmd.notes || 'Executed via telemetry engine.'}</p>
                    <div className="text-[10px] text-slate-400 flex items-center justify-between pt-1">
                      <span>By: {cmd.requested_by}</span>
                      <span>{new Date(cmd.requested_at).toLocaleString()}</span>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="flex justify-end pt-2 border-t border-slate-100">
              <button
                onClick={() => setCommandAuditPump(null)}
                className="px-3.5 py-1.5 text-xs font-semibold rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modals */}
      <PumpFormModal
        isOpen={isPumpModalOpen}
        onClose={() => setIsPumpModalOpen(false)}
        onSubmit={handleSavePump}
        initialData={editingPump}
        blocks={blocks}
      />

      <ConfirmModal
        isOpen={!!deletingPumpId}
        onClose={() => setDeletingPumpId(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Pump Motor"
        message="Are you sure you want to delete this pump actuator from the system? Automation loops using this motor will be disabled."
        confirmLabel="Delete Pump"
        isLoading={isDeleting}
      />
    </div>
  );
};
