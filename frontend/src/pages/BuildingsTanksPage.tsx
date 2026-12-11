import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Building2,
  Droplets,
  Gauge,
  Radio,
  Plus,
  Search,
  Filter,
  Edit2,
  Trash2,
  ChevronRight,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  SlidersHorizontal,
} from 'lucide-react';
import { blockService } from '@/services/blockService';
import { tankService } from '@/services/tankService';
import { deviceService } from '@/services/deviceService';
import {
  Block,
  BlockCreate,
  BlockUpdate,
  Tank,
  TankCreate,
  TankUpdate,
  WaterMeter,
  WaterMeterCreate,
  WaterMeterUpdate,
  SensorDevice,
  SensorDeviceCreate,
  SensorDeviceUpdate,
} from '@/types/inventory';
import { BlockFormModal } from '@/components/inventory/BlockFormModal';
import { TankFormModal } from '@/components/inventory/TankFormModal';
import { MeterFormModal } from '@/components/inventory/MeterFormModal';
import { SensorFormModal } from '@/components/inventory/SensorFormModal';
import { ConfirmModal } from '@/components/common/ConfirmModal';

export const BuildingsTanksPage: React.FC = () => {
  const navigate = useNavigate();

  // Primary Tab
  const [activeTab, setActiveTab] = useState<'blocks' | 'tanks' | 'devices'>('blocks');

  // Subtab for devices
  const [deviceSubTab, setDeviceSubTab] = useState<'meters' | 'sensors'>('meters');

  // Data states
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [tanks, setTanks] = useState<Tank[]>([]);
  const [meters, setMeters] = useState<WaterMeter[]>([]);
  const [sensors, setSensors] = useState<SensorDevice[]>([]);

  // Loading & Error states
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);

  // Filters
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [blockFilter, setBlockFilter] = useState<string>('all');
  const [tankTypeFilter, setTankTypeFilter] = useState<string>('all');

  // Modals state
  const [isBlockModalOpen, setIsBlockModalOpen] = useState(false);
  const [editingBlock, setEditingBlock] = useState<Block | null>(null);
  const [deletingBlockId, setDeletingBlockId] = useState<string | null>(null);

  const [isTankModalOpen, setIsTankModalOpen] = useState(false);
  const [editingTank, setEditingTank] = useState<Tank | null>(null);
  const [deletingTankId, setDeletingTankId] = useState<string | null>(null);

  const [isMeterModalOpen, setIsMeterModalOpen] = useState(false);
  const [editingMeter, setEditingMeter] = useState<WaterMeter | null>(null);
  const [deletingMeterId, setDeletingMeterId] = useState<string | null>(null);

  const [isSensorModalOpen, setIsSensorModalOpen] = useState(false);
  const [editingSensor, setEditingSensor] = useState<SensorDevice | null>(null);
  const [deletingSensorId, setDeletingSensorId] = useState<string | null>(null);

  const showNotification = (msg: string) => {
    setActionMessage(msg);
    setTimeout(() => setActionMessage(null), 3500);
  };

  // Fetch data
  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const [loadedBlocks, loadedTanks, loadedMeters, loadedSensors] = await Promise.all([
        blockService.listBlocks(),
        tankService.listTanks(),
        deviceService.listMeters(),
        deviceService.listSensors(),
      ]);

      setBlocks(loadedBlocks);
      setTanks(loadedTanks);
      setMeters(loadedMeters);
      setSensors(loadedSensors);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load inventory data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Block CRUD handlers
  const handleSaveBlock = async (data: BlockCreate | BlockUpdate) => {
    if (editingBlock) {
      await blockService.updateBlock(editingBlock.id, data as BlockUpdate);
      showNotification(`Block ${editingBlock.name} updated successfully.`);
    } else {
      await blockService.createBlock(data as BlockCreate);
      showNotification('New campus block registered successfully.');
    }
    fetchData();
  };

  const handleConfirmDeleteBlock = async () => {
    if (!deletingBlockId) return;
    try {
      setIsDeleting(true);
      await blockService.deleteBlock(deletingBlockId);
      setDeletingBlockId(null);
      showNotification('Campus block deleted.');
      fetchData();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to delete block');
    } finally {
      setIsDeleting(false);
    }
  };

  // Tank CRUD handlers
  const handleSaveTank = async (data: TankCreate | TankUpdate) => {
    if (editingTank) {
      await tankService.updateTank(editingTank.id, data as TankUpdate);
      showNotification(`Tank ${editingTank.name} updated.`);
    } else {
      await tankService.createTank(data as TankCreate);
      showNotification('New water tank registered.');
    }
    fetchData();
  };

  const handleConfirmDeleteTank = async () => {
    if (!deletingTankId) return;
    try {
      setIsDeleting(true);
      await tankService.deleteTank(deletingTankId);
      setDeletingTankId(null);
      showNotification('Water tank deleted.');
      fetchData();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to delete tank');
    } finally {
      setIsDeleting(false);
    }
  };

  // Meter CRUD handlers
  const handleSaveMeter = async (data: WaterMeterCreate | WaterMeterUpdate) => {
    if (editingMeter) {
      await deviceService.updateMeter(editingMeter.id, data as WaterMeterUpdate);
      showNotification(`Meter ${editingMeter.meter_number} updated.`);
    } else {
      await deviceService.createMeter(data as WaterMeterCreate);
      showNotification('New water meter registered.');
    }
    fetchData();
  };

  const handleConfirmDeleteMeter = async () => {
    if (!deletingMeterId) return;
    try {
      setIsDeleting(true);
      await deviceService.deleteMeter(deletingMeterId);
      setDeletingMeterId(null);
      showNotification('Water meter deleted.');
      fetchData();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to delete meter');
    } finally {
      setIsDeleting(false);
    }
  };

  // Sensor CRUD handlers
  const handleSaveSensor = async (data: SensorDeviceCreate | SensorDeviceUpdate) => {
    if (editingSensor) {
      await deviceService.updateSensor(editingSensor.id, data as SensorDeviceUpdate);
      showNotification(`Sensor ${editingSensor.name} updated.`);
    } else {
      await deviceService.createSensor(data as SensorDeviceCreate);
      showNotification('New IoT sensor registered.');
    }
    fetchData();
  };

  const handleConfirmDeleteSensor = async () => {
    if (!deletingSensorId) return;
    try {
      setIsDeleting(true);
      await deviceService.deleteSensor(deletingSensorId);
      setDeletingSensorId(null);
      showNotification('IoT sensor deleted.');
      fetchData();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to delete sensor');
    } finally {
      setIsDeleting(false);
    }
  };

  // Filtered lists
  const filteredBlocks = blocks.filter((b) => {
    const matchesSearch =
      b.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (b.description && b.description.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCategory = categoryFilter === 'all' || b.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const filteredTanks = tanks.filter((t) => {
    const matchesSearch =
      t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (t.block_name && t.block_name.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesBlock = blockFilter === 'all' || t.block_id === blockFilter;
    const matchesType = tankTypeFilter === 'all' || t.tank_type === tankTypeFilter;
    return matchesSearch && matchesBlock && matchesType;
  });

  const filteredMeters = meters.filter((m) => {
    const matchesSearch =
      m.meter_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (m.block_name && m.block_name.toLowerCase().includes(searchQuery.toLowerCase())) ||
      m.location_tag.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesBlock = blockFilter === 'all' || m.block_id === blockFilter;
    return matchesSearch && matchesBlock;
  });

  const filteredSensors = sensors.filter((s) => {
    const matchesSearch =
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.device_eui.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (s.block_name && s.block_name.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesBlock = blockFilter === 'all' || s.block_id === blockFilter;
    return matchesSearch && matchesBlock;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-200/80 gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            Buildings & Water Infrastructure Inventory
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Registered campus blocks, overhead storage reservoirs, sumps, pipeline meters, and IoT sensor transmitters.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchData}
            className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-colors border border-slate-200/60 bg-white shadow-2xs"
            title="Refresh Inventory"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-brand-600' : ''}`} />
          </button>

          {activeTab === 'blocks' && (
            <button
              onClick={() => {
                setEditingBlock(null);
                setIsBlockModalOpen(true);
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-brand-600 hover:bg-brand-700 rounded-xl transition-all shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Block
            </button>
          )}

          {activeTab === 'tanks' && (
            <button
              onClick={() => {
                setEditingTank(null);
                setIsTankModalOpen(true);
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-brand-600 hover:bg-brand-700 rounded-xl transition-all shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Tank
            </button>
          )}

          {activeTab === 'devices' && deviceSubTab === 'meters' && (
            <button
              onClick={() => {
                setEditingMeter(null);
                setIsMeterModalOpen(true);
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-brand-600 hover:bg-brand-700 rounded-xl transition-all shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Meter
            </button>
          )}

          {activeTab === 'devices' && deviceSubTab === 'sensors' && (
            <button
              onClick={() => {
                setEditingSensor(null);
                setIsSensorModalOpen(true);
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-brand-600 hover:bg-brand-700 rounded-xl transition-all shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Sensor
            </button>
          )}
        </div>
      </div>

      {/* Notifications */}
      {actionMessage && (
        <div className="flex items-center gap-2 p-3 text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{actionMessage}</span>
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

      {/* Primary Tab Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('blocks')}
            className={`flex items-center gap-2 pb-3 px-3 text-xs font-semibold border-b-2 transition-all ${
              activeTab === 'blocks'
                ? 'border-brand-600 text-brand-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Building2 className="w-4 h-4" />
            <span>Campus Blocks ({blocks.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('tanks')}
            className={`flex items-center gap-2 pb-3 px-3 text-xs font-semibold border-b-2 transition-all ${
              activeTab === 'tanks'
                ? 'border-brand-600 text-brand-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Droplets className="w-4 h-4" />
            <span>Water Tanks ({tanks.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('devices')}
            className={`flex items-center gap-2 pb-3 px-3 text-xs font-semibold border-b-2 transition-all ${
              activeTab === 'devices'
                ? 'border-brand-600 text-brand-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Gauge className="w-4 h-4" />
            <span>Device Registry ({meters.length + sensors.length})</span>
          </button>
        </div>

        {/* Global Search and Filter Bar */}
        <div className="flex items-center gap-2 pb-2 sm:pb-0">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search ${activeTab}...`}
              className="pl-8 pr-3 py-1 text-xs border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 w-44 sm:w-56"
            />
          </div>

          {activeTab === 'blocks' && (
            <div className="flex items-center p-1 rounded-xl bg-white border border-slate-200 shadow-2xs">
              <Filter className="w-3.5 h-3.5 text-slate-400 ml-1.5 mr-0.5" />
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="text-xs font-medium text-slate-700 bg-transparent pr-6 pl-1 py-0.5 focus:outline-none cursor-pointer"
              >
                <option value="all">All Categories</option>
                <option value="academic">Academic</option>
                <option value="hostel">Hostels</option>
                <option value="administrative">Administrative</option>
                <option value="dining">Dining / Canteen</option>
                <option value="sports">Sports</option>
                <option value="auditorium">Auditorium</option>
              </select>
            </div>
          )}

          {activeTab === 'tanks' && (
            <>
              <div className="flex items-center p-1 rounded-xl bg-white border border-slate-200 shadow-2xs">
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

              <div className="flex items-center p-1 rounded-xl bg-white border border-slate-200 shadow-2xs">
                <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400 ml-1.5 mr-0.5" />
                <select
                  value={tankTypeFilter}
                  onChange={(e) => setTankTypeFilter(e.target.value)}
                  className="text-xs font-medium text-slate-700 bg-transparent pr-6 pl-1 py-0.5 focus:outline-none cursor-pointer"
                >
                  <option value="all">All Types</option>
                  <option value="overhead">Overhead</option>
                  <option value="underground_sump">Sump</option>
                  <option value="rainwater">Rainwater</option>
                  <option value="fire_reserve">Fire Reserve</option>
                </select>
              </div>
            </>
          )}

          {activeTab === 'devices' && (
            <div className="flex items-center p-1 rounded-xl bg-white border border-slate-200 shadow-2xs">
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
          )}
        </div>
      </div>

      {/* TAB CONTENT */}

      {/* 1. BLOCKS TAB */}
      {activeTab === 'blocks' && (
        <div>
          {loading && blocks.length === 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-pulse">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-44 bg-white rounded-2xl border border-slate-200 p-6"></div>
              ))}
            </div>
          ) : filteredBlocks.length === 0 ? (
            <div className="p-12 text-center bg-white rounded-2xl border border-slate-200">
              <Building2 className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              <h3 className="text-sm font-bold text-slate-900">No campus blocks match criteria</h3>
              <p className="text-xs text-slate-500 mt-1">
                Try clearing your search query or registering a new campus facility.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {filteredBlocks.map((block) => (
                <div
                  key={block.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs hover:shadow-sm transition-all flex flex-col justify-between"
                >
                  <div>
                    {/* Header */}
                    <div className="flex items-start justify-between pb-3 border-b border-slate-100">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-xl bg-brand-50 text-brand-600">
                          <Building2 className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="text-sm font-bold text-slate-900">{block.name}</h3>
                            {block.is_demo && (
                              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                                Demo
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-[11px] font-mono text-slate-500">
                              {block.code}
                            </span>
                            <span className="text-slate-300">&bull;</span>
                            <span className="text-[11px] capitalize text-slate-600 font-medium">
                              {block.category}
                            </span>
                          </div>
                        </div>
                      </div>

                      <span
                        className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full capitalize ${
                          block.status === 'operational'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-slate-100 text-slate-600 border border-slate-200'
                        }`}
                      >
                        {block.status}
                      </span>
                    </div>

                    {/* Stats pills */}
                    <div className="grid grid-cols-4 gap-2 my-4 text-center">
                      <div className="p-2 rounded-xl bg-slate-50 border border-slate-100">
                        <span className="block text-xs font-bold text-slate-900">
                          {block.tanks_count}
                        </span>
                        <span className="text-[10px] text-slate-500">Tanks</span>
                      </div>
                      <div className="p-2 rounded-xl bg-slate-50 border border-slate-100">
                        <span className="block text-xs font-bold text-slate-900">
                          {block.pumps_count}
                        </span>
                        <span className="text-[10px] text-slate-500">Pumps</span>
                      </div>
                      <div className="p-2 rounded-xl bg-slate-50 border border-slate-100">
                        <span className="block text-xs font-bold text-slate-900">
                          {block.meters_count}
                        </span>
                        <span className="text-[10px] text-slate-500">Meters</span>
                      </div>
                      <div className="p-2 rounded-xl bg-slate-50 border border-slate-100">
                        <span className="block text-xs font-bold text-slate-900">
                          {block.sensors_count}
                        </span>
                        <span className="text-[10px] text-slate-500">Sensors</span>
                      </div>
                    </div>

                    {block.description && (
                      <p className="text-xs text-slate-500 line-clamp-2 mb-3">
                        {block.description}
                      </p>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs">
                    <div className="flex items-center gap-1.5 text-slate-500">
                      <span>Floors: <strong>{block.floors}</strong></span>
                      <span>&bull;</span>
                      <span>Occupancy: <strong>{block.occupancy_estimate}</strong></span>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => {
                          setEditingBlock(block);
                          setIsBlockModalOpen(true);
                        }}
                        className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
                        title="Edit Block"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setDeletingBlockId(block.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                        title="Delete Block"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => navigate(`/blocks/${block.id}`)}
                        className="flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-brand-700 hover:text-brand-900 hover:bg-brand-50 rounded-lg transition-colors"
                      >
                        <span>Details</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 2. TANKS TAB */}
      {activeTab === 'tanks' && (
        <div>
          {loading && tanks.length === 0 ? (
            <div className="h-64 bg-white rounded-2xl border border-slate-200 animate-pulse"></div>
          ) : filteredTanks.length === 0 ? (
            <div className="p-12 text-center bg-white rounded-2xl border border-slate-200">
              <Droplets className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              <h3 className="text-sm font-bold text-slate-900">No water tanks match criteria</h3>
              <p className="text-xs text-slate-500 mt-1">
                Register a storage tank or check your block filter.
              </p>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50/75 border-b border-slate-200 text-slate-600 font-semibold">
                    <tr>
                      <th className="py-3 px-4">Tank Name</th>
                      <th className="py-3 px-4">Campus Block</th>
                      <th className="py-3 px-4">Type</th>
                      <th className="py-3 px-4 text-right">Capacity (L)</th>
                      <th className="py-3 px-4 text-right">Current Vol (L)</th>
                      <th className="py-3 px-4">Level %</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredTanks.map((tank) => (
                      <tr key={tank.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="py-3 px-4 font-semibold text-slate-900 flex items-center gap-2">
                          <Droplets className="w-4 h-4 text-sky-500 shrink-0" />
                          <span>{tank.name}</span>
                          {tank.is_demo && (
                            <span className="text-[10px] font-semibold px-1.5 py-0.2 rounded-full bg-emerald-100 text-emerald-800">
                              Demo
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-slate-600 font-medium">
                          {tank.block_name} <span className="font-mono text-slate-400">({tank.block_code})</span>
                        </td>
                        <td className="py-3 px-4 capitalize text-slate-600">
                          {tank.tank_type.replace('_', ' ')}
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-medium text-slate-800">
                          {tank.capacity_liters.toLocaleString()}
                        </td>
                        <td className="py-3 px-4 text-right font-mono text-slate-800">
                          {tank.current_volume_liters.toLocaleString()}
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-[11px] w-8">
                              {Math.round(tank.current_level_pct)}%
                            </span>
                            <div className="w-16 bg-slate-100 h-1.5 rounded-full overflow-hidden">
                              <div
                                className="bg-brand-600 h-full rounded-full"
                                style={{ width: `${Math.min(100, Math.max(0, tank.current_level_pct))}%` }}
                              />
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                              tank.is_operational
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {tank.is_operational ? 'Active' : 'Offline'}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              onClick={() => {
                                setEditingTank(tank);
                                setIsTankModalOpen(true);
                              }}
                              className="p-1 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
                              title="Edit Tank"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => setDeletingTankId(tank.id)}
                              className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                              title="Delete Tank"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 3. DEVICE REGISTRY TAB */}
      {activeTab === 'devices' && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-200">
            <button
              onClick={() => setDeviceSubTab('meters')}
              className={`flex items-center gap-1.5 pb-2.5 px-3 text-xs font-semibold border-b-2 transition-all ${
                deviceSubTab === 'meters'
                  ? 'border-brand-600 text-brand-700'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Gauge className="w-3.5 h-3.5" />
              <span>Water Flow Meters ({filteredMeters.length})</span>
            </button>

            <button
              onClick={() => setDeviceSubTab('sensors')}
              className={`flex items-center gap-1.5 pb-2.5 px-3 text-xs font-semibold border-b-2 transition-all ${
                deviceSubTab === 'sensors'
                  ? 'border-brand-600 text-brand-700'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Radio className="w-3.5 h-3.5" />
              <span>IoT Sensor Transmitters ({filteredSensors.length})</span>
            </button>
          </div>

          {/* SubTab 1: Flow Meters */}
          {deviceSubTab === 'meters' && (
            <div>
              {loading && meters.length === 0 ? (
                <div className="h-64 bg-white rounded-2xl border border-slate-200 animate-pulse"></div>
              ) : filteredMeters.length === 0 ? (
                <div className="p-12 text-center bg-white rounded-2xl border border-slate-200">
                  <Gauge className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                  <h3 className="text-sm font-bold text-slate-900">No water flow meters registered</h3>
                  <p className="text-xs text-slate-500 mt-1">Register a pipe flow transmitter to monitor intake.</p>
                </div>
              ) : (
                <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50/75 border-b border-slate-200 text-slate-600 font-semibold">
                        <tr>
                          <th className="py-3 px-4">Meter Tag</th>
                          <th className="py-3 px-4">Campus Block</th>
                          <th className="py-3 px-4">Meter Type</th>
                          <th className="py-3 px-4">Location</th>
                          <th className="py-3 px-4 text-right">Flow Rate (LPM)</th>
                          <th className="py-3 px-4 text-right">Totalizer (m³)</th>
                          <th className="py-3 px-4">Status</th>
                          <th className="py-3 px-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredMeters.map((meter) => (
                          <tr key={meter.id} className="hover:bg-slate-50/50 transition-colors">
                            <td className="py-3 px-4 font-mono font-bold text-slate-900 flex items-center gap-2">
                              <Gauge className="w-4 h-4 text-brand-500 shrink-0" />
                              <span>{meter.meter_number}</span>
                              {meter.is_demo && (
                                <span className="text-[10px] font-semibold px-1.5 py-0.2 rounded-full bg-emerald-100 text-emerald-800">
                                  Demo
                                </span>
                              )}
                            </td>
                            <td className="py-3 px-4 text-slate-600 font-medium">
                              {meter.block_name} <span className="font-mono text-slate-400">({meter.block_code})</span>
                            </td>
                            <td className="py-3 px-4 capitalize text-slate-600">
                              {meter.meter_type.replace('_', ' ')}
                            </td>
                            <td className="py-3 px-4 text-slate-600 font-medium">{meter.location_tag}</td>
                            <td className="py-3 px-4 text-right font-mono text-slate-800">
                              {meter.current_flow_rate_lpm}
                            </td>
                            <td className="py-3 px-4 text-right font-mono text-slate-800">
                              {meter.totalizer_m3}
                            </td>
                            <td className="py-3 px-4">
                              <span
                                className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                                  meter.is_active
                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                    : 'bg-slate-100 text-slate-600'
                                }`}
                              >
                                {meter.is_active ? 'Active' : 'Inactive'}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-right">
                              <div className="flex items-center justify-end gap-1">
                                <button
                                  onClick={() => {
                                    setEditingMeter(meter);
                                    setIsMeterModalOpen(true);
                                  }}
                                  className="p-1 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
                                  title="Edit Meter"
                                >
                                  <Edit2 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => setDeletingMeterId(meter.id)}
                                  className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                                  title="Delete Meter"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* SubTab 2: IoT Sensors */}
          {deviceSubTab === 'sensors' && (
            <div>
              {loading && sensors.length === 0 ? (
                <div className="h-64 bg-white rounded-2xl border border-slate-200 animate-pulse"></div>
              ) : filteredSensors.length === 0 ? (
                <div className="p-12 text-center bg-white rounded-2xl border border-slate-200">
                  <Radio className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                  <h3 className="text-sm font-bold text-slate-900">No IoT sensors configured</h3>
                  <p className="text-xs text-slate-500 mt-1">Register an ultrasonic or hydrostatic transmitter.</p>
                </div>
              ) : (
                <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50/75 border-b border-slate-200 text-slate-600 font-semibold">
                        <tr>
                          <th className="py-3 px-4">Sensor Name & EUI</th>
                          <th className="py-3 px-4">Campus Block</th>
                          <th className="py-3 px-4">Sensor Type</th>
                          <th className="py-3 px-4">Monitored Tank</th>
                          <th className="py-3 px-4">Protocol</th>
                          <th className="py-3 px-4">Battery</th>
                          <th className="py-3 px-4">Status</th>
                          <th className="py-3 px-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredSensors.map((sensor) => (
                          <tr key={sensor.id} className="hover:bg-slate-50/50 transition-colors">
                            <td className="py-3 px-4">
                              <div className="flex items-center gap-2">
                                <Radio className="w-4 h-4 text-emerald-500 shrink-0" />
                                <div>
                                  <div className="font-semibold text-slate-900">{sensor.name}</div>
                                  <div className="font-mono text-[10px] text-slate-400">{sensor.device_eui}</div>
                                </div>
                                {sensor.is_demo && (
                                  <span className="text-[10px] font-semibold px-1.5 py-0.2 rounded-full bg-emerald-100 text-emerald-800">
                                    Demo
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className="py-3 px-4 text-slate-600 font-medium">
                              {sensor.block_name} <span className="font-mono text-slate-400">({sensor.block_code})</span>
                            </td>
                            <td className="py-3 px-4 capitalize text-slate-600">
                              {sensor.sensor_type.replace('_', ' ')}
                            </td>
                            <td className="py-3 px-4 text-slate-600">
                              {sensor.tank_name || <span className="text-slate-400 italic">None</span>}
                            </td>
                            <td className="py-3 px-4 font-mono uppercase text-slate-600">
                              {sensor.protocol}
                            </td>
                            <td className="py-3 px-4 text-slate-600 font-mono">
                              {sensor.battery_pct !== null ? `${sensor.battery_pct}%` : 'Mains'}
                            </td>
                            <td className="py-3 px-4">
                              <span
                                className={`text-[10px] font-semibold px-2 py-0.5 rounded-full capitalize ${
                                  sensor.status === 'online'
                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                    : 'bg-slate-100 text-slate-600'
                                }`}
                              >
                                {sensor.status}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-right">
                              <div className="flex items-center justify-end gap-1">
                                <button
                                  onClick={() => {
                                    setEditingSensor(sensor);
                                    setIsSensorModalOpen(true);
                                  }}
                                  className="p-1 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
                                  title="Edit Sensor"
                                >
                                  <Edit2 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => setDeletingSensorId(sensor.id)}
                                  className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                                  title="Delete Sensor"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* MODALS */}

      {/* Block Form Modal */}
      <BlockFormModal
        isOpen={isBlockModalOpen}
        onClose={() => setIsBlockModalOpen(false)}
        onSubmit={handleSaveBlock}
        initialData={editingBlock}
      />
      <ConfirmModal
        isOpen={!!deletingBlockId}
        onClose={() => setDeletingBlockId(null)}
        onConfirm={handleConfirmDeleteBlock}
        title="Delete Campus Block"
        message="Are you sure you want to delete this campus block? All associated tanks, pumps, and sensor devices within this block will also be removed."
        confirmLabel="Delete Block"
        isLoading={isDeleting}
      />

      {/* Tank Form Modal */}
      <TankFormModal
        isOpen={isTankModalOpen}
        onClose={() => setIsTankModalOpen(false)}
        onSubmit={handleSaveTank}
        initialData={editingTank}
        blocks={blocks}
      />
      <ConfirmModal
        isOpen={!!deletingTankId}
        onClose={() => setDeletingTankId(null)}
        onConfirm={handleConfirmDeleteTank}
        title="Delete Water Tank"
        message="Are you sure you want to remove this water tank from the inventory?"
        confirmLabel="Delete Tank"
        isLoading={isDeleting}
      />

      {/* Meter Form Modal */}
      <MeterFormModal
        isOpen={isMeterModalOpen}
        onClose={() => setIsMeterModalOpen(false)}
        onSubmit={handleSaveMeter}
        initialData={editingMeter}
        blocks={blocks}
      />
      <ConfirmModal
        isOpen={!!deletingMeterId}
        onClose={() => setDeletingMeterId(null)}
        onConfirm={handleConfirmDeleteMeter}
        title="Delete Water Meter"
        message="Are you sure you want to remove this flow meter?"
        confirmLabel="Delete Meter"
        isLoading={isDeleting}
      />

      {/* Sensor Form Modal */}
      <SensorFormModal
        isOpen={isSensorModalOpen}
        onClose={() => setIsSensorModalOpen(false)}
        onSubmit={handleSaveSensor}
        initialData={editingSensor}
        blocks={blocks}
        tanks={tanks}
      />
      <ConfirmModal
        isOpen={!!deletingSensorId}
        onClose={() => setDeletingSensorId(null)}
        onConfirm={handleConfirmDeleteSensor}
        title="Delete IoT Sensor"
        message="Are you sure you want to unregister this IoT sensor transmitter?"
        confirmLabel="Delete Sensor"
        isLoading={isDeleting}
      />
    </div>
  );
};
