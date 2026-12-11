import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Building2,
  ArrowLeft,
  Droplets,
  Zap,
  Gauge,
  Radio,
  Edit2,
  Trash2,
  Plus,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Layers,
  Users,
} from 'lucide-react';
import { blockService } from '@/services/blockService';
import { tankService } from '@/services/tankService';
import { pumpService } from '@/services/pumpService';
import { deviceService } from '@/services/deviceService';
import {
  BlockDetail,
  BlockUpdate,
  TankCreate,
  TankUpdate,
  PumpCreate,
  PumpUpdate,
  WaterMeterCreate,
  WaterMeterUpdate,
  SensorDeviceCreate,
  SensorDeviceUpdate,
} from '@/types/inventory';
import { ConfirmModal } from '@/components/common/ConfirmModal';
import { BlockFormModal } from '@/components/inventory/BlockFormModal';
import { TankFormModal } from '@/components/inventory/TankFormModal';
import { PumpFormModal } from '@/components/inventory/PumpFormModal';
import { MeterFormModal } from '@/components/inventory/MeterFormModal';
import { SensorFormModal } from '@/components/inventory/SensorFormModal';

export const BlockDetailPage: React.FC = () => {
  const { blockId } = useParams<{ blockId: string }>();
  const navigate = useNavigate();

  const [block, setBlock] = useState<BlockDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  // Active tab
  const [activeTab, setActiveTab] = useState<'tanks' | 'pumps' | 'meters' | 'sensors'>('tanks');

  // Modals
  const [isEditBlockOpen, setIsEditBlockOpen] = useState(false);
  const [isDeleteBlockOpen, setIsDeleteBlockOpen] = useState(false);

  const [isAddTankOpen, setIsAddTankOpen] = useState(false);
  const [selectedTankForDelete, setSelectedTankForDelete] = useState<string | null>(null);

  const [isAddPumpOpen, setIsAddPumpOpen] = useState(false);
  const [selectedPumpForDelete, setSelectedPumpForDelete] = useState<string | null>(null);

  const [isAddMeterOpen, setIsAddMeterOpen] = useState(false);
  const [selectedMeterForDelete, setSelectedMeterForDelete] = useState<string | null>(null);

  const [isAddSensorOpen, setIsAddSensorOpen] = useState(false);
  const [selectedSensorForDelete, setSelectedSensorForDelete] = useState<string | null>(null);

  const [isDeleting, setIsDeleting] = useState(false);

  const loadBlock = useCallback(async () => {
    if (!blockId) return;
    try {
      setLoading(true);
      setError(null);
      const data = await blockService.getBlock(blockId);
      setBlock(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load block details');
    } finally {
      setLoading(false);
    }
  }, [blockId]);

  useEffect(() => {
    loadBlock();
  }, [loadBlock]);

  const showNotification = (msg: string) => {
    setActionSuccess(msg);
    setTimeout(() => setActionSuccess(null), 3500);
  };

  // Block handlers
  const handleUpdateBlock = async (data: BlockUpdate) => {
    if (!blockId) return;
    await blockService.updateBlock(blockId, data);
    showNotification('Block details updated successfully.');
    loadBlock();
  };

  const handleDeleteBlock = async () => {
    if (!blockId) return;
    try {
      setIsDeleting(true);
      await blockService.deleteBlock(blockId);
      setIsDeleteBlockOpen(false);
      navigate('/buildings');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to delete block');
    } finally {
      setIsDeleting(false);
    }
  };

  // Tank handlers
  const handleCreateTank = async (data: TankCreate | TankUpdate) => {
    await tankService.createTank(data as TankCreate);
    showNotification('Water tank added successfully.');
    loadBlock();
  };

  const handleDeleteTank = async () => {
    if (!selectedTankForDelete) return;
    try {
      setIsDeleting(true);
      await tankService.deleteTank(selectedTankForDelete);
      setSelectedTankForDelete(null);
      showNotification('Water tank deleted successfully.');
      loadBlock();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to delete tank');
    } finally {
      setIsDeleting(false);
    }
  };

  // Pump handlers
  const handleCreatePump = async (data: PumpCreate | PumpUpdate) => {
    await pumpService.createPump(data as PumpCreate);
    showNotification('Pump actuator registered successfully.');
    loadBlock();
  };

  const handleDeletePump = async () => {
    if (!selectedPumpForDelete) return;
    try {
      setIsDeleting(true);
      await pumpService.deletePump(selectedPumpForDelete);
      setSelectedPumpForDelete(null);
      showNotification('Pump motor deleted successfully.');
      loadBlock();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to delete pump');
    } finally {
      setIsDeleting(false);
    }
  };

  // Meter handlers
  const handleCreateMeter = async (data: WaterMeterCreate | WaterMeterUpdate) => {
    await deviceService.createMeter(data as WaterMeterCreate);
    showNotification('Water meter registered successfully.');
    loadBlock();
  };

  const handleDeleteMeter = async () => {
    if (!selectedMeterForDelete) return;
    try {
      setIsDeleting(true);
      await deviceService.deleteMeter(selectedMeterForDelete);
      setSelectedMeterForDelete(null);
      showNotification('Water meter removed successfully.');
      loadBlock();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to delete meter');
    } finally {
      setIsDeleting(false);
    }
  };

  // Sensor handlers
  const handleCreateSensor = async (data: SensorDeviceCreate | SensorDeviceUpdate) => {
    await deviceService.createSensor(data as SensorDeviceCreate);
    showNotification('IoT sensor registered successfully.');
    loadBlock();
  };

  const handleDeleteSensor = async () => {
    if (!selectedSensorForDelete) return;
    try {
      setIsDeleting(true);
      await deviceService.deleteSensor(selectedSensorForDelete);
      setSelectedSensorForDelete(null);
      showNotification('Sensor device removed successfully.');
      loadBlock();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to delete sensor');
    } finally {
      setIsDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 max-w-7xl mx-auto p-4 animate-pulse">
        <div className="h-6 w-32 bg-slate-200 rounded-lg"></div>
        <div className="h-32 bg-white rounded-2xl border border-slate-200 p-6"></div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="h-24 bg-white rounded-2xl border border-slate-200"></div>
          <div className="h-24 bg-white rounded-2xl border border-slate-200"></div>
          <div className="h-24 bg-white rounded-2xl border border-slate-200"></div>
          <div className="h-24 bg-white rounded-2xl border border-slate-200"></div>
        </div>
        <div className="h-64 bg-white rounded-2xl border border-slate-200"></div>
      </div>
    );
  }

  if (error || !block) {
    return (
      <div className="max-w-7xl mx-auto p-6">
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center space-y-3">
          <AlertCircle className="w-8 h-8 text-rose-500 mx-auto" />
          <h2 className="text-base font-bold text-rose-900">Unable to Load Block Details</h2>
          <p className="text-xs text-rose-700">{error || 'Block not found.'}</p>
          <div className="flex justify-center gap-3 pt-2">
            <Link
              to="/buildings"
              className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors"
            >
              Back to Inventory
            </Link>
            <button
              onClick={loadBlock}
              className="px-4 py-2 text-xs font-semibold text-white bg-brand-600 rounded-xl hover:bg-brand-700 transition-colors"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Breadcrumb & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200/80">
        <div className="flex items-center gap-3">
          <Link
            to="/buildings"
            className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-colors border border-slate-200/60 bg-white shadow-2xs"
            title="Back to Buildings & Tanks"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
                {block.name}
              </h1>
              <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-lg bg-slate-100 text-slate-700 border border-slate-200">
                {block.code}
              </span>
              {block.is_demo && (
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                  Demo
                </span>
              )}
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Category: <span className="capitalize font-medium text-slate-700">{block.category}</span> &bull; Status:{' '}
              <span className="capitalize font-medium text-slate-700">{block.status}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsEditBlockOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors shadow-2xs"
          >
            <Edit2 className="w-3.5 h-3.5 text-slate-500" />
            Edit Block
          </button>
          <button
            onClick={() => setIsDeleteBlockOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-rose-700 bg-white border border-rose-200 rounded-xl hover:bg-rose-50 transition-colors shadow-2xs"
          >
            <Trash2 className="w-3.5 h-3.5 text-rose-500" />
            Delete
          </button>
          <button
            onClick={loadBlock}
            className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-colors border border-slate-200/60 bg-white shadow-2xs"
            title="Refresh"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {actionSuccess && (
        <div className="flex items-center gap-2 p-3 text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{actionSuccess}</span>
        </div>
      )}

      {/* Overview Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Water Tanks</span>
            <Droplets className="w-4 h-4 text-sky-500" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">{block.tanks.length}</div>
          <span className="text-[11px] text-slate-400">Total reservoirs</span>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Pump Motors</span>
            <Zap className="w-4 h-4 text-amber-500" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">{block.pumps.length}</div>
          <span className="text-[11px] text-slate-400">Transfer relays</span>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Flow Meters</span>
            <Gauge className="w-4 h-4 text-brand-500" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">{block.meters.length}</div>
          <span className="text-[11px] text-slate-400">Pipeline totalizers</span>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>IoT Sensors</span>
            <Radio className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">{block.sensor_devices.length}</div>
          <span className="text-[11px] text-slate-400">Active transmitters</span>
        </div>
      </div>

      {/* Building Details Banner */}
      <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-brand-50 text-brand-600 shrink-0">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">Building Infrastructure Profile</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {block.description || 'No detailed architectural notes provided for this facility.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-6 text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-slate-400" />
            <span>
              Floors: <strong className="text-slate-800">{block.floors}</strong>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-slate-400" />
            <span>
              Est. Occupancy: <strong className="text-slate-800">{block.occupancy_estimate}</strong> people
            </span>
          </div>
        </div>
      </div>

      {/* Navigation Tabs for Associated Infrastructure */}
      <div className="border-b border-slate-200">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('tanks')}
            className={`flex items-center gap-2 pb-3 px-3 text-xs font-semibold border-b-2 transition-all ${
              activeTab === 'tanks'
                ? 'border-brand-600 text-brand-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Droplets className="w-4 h-4" />
            <span>Tanks ({block.tanks.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('pumps')}
            className={`flex items-center gap-2 pb-3 px-3 text-xs font-semibold border-b-2 transition-all ${
              activeTab === 'pumps'
                ? 'border-brand-600 text-brand-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Zap className="w-4 h-4" />
            <span>Pumps ({block.pumps.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('meters')}
            className={`flex items-center gap-2 pb-3 px-3 text-xs font-semibold border-b-2 transition-all ${
              activeTab === 'meters'
                ? 'border-brand-600 text-brand-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Gauge className="w-4 h-4" />
            <span>Meters ({block.meters.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('sensors')}
            className={`flex items-center gap-2 pb-3 px-3 text-xs font-semibold border-b-2 transition-all ${
              activeTab === 'sensors'
                ? 'border-brand-600 text-brand-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Radio className="w-4 h-4" />
            <span>Sensors ({block.sensor_devices.length})</span>
          </button>
        </div>
      </div>

      {/* TAB CONTENT */}

      {/* TAB 1: TANKS */}
      {activeTab === 'tanks' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Assigned Reservoirs in {block.name}
            </span>
            <button
              onClick={() => setIsAddTankOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-brand-600 hover:bg-brand-700 rounded-xl transition-all shadow-2xs"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Tank
            </button>
          </div>

          {block.tanks.length === 0 ? (
            <div className="p-8 text-center bg-white rounded-2xl border border-slate-200">
              <Droplets className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <p className="text-xs text-slate-500">No water tanks assigned to this block yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {block.tanks.map((tank) => (
                <div
                  key={tank.id}
                  className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="text-sm font-bold text-slate-900">{tank.name}</h4>
                        <span className="text-[11px] capitalize text-slate-500">
                          {tank.tank_type.replace('_', ' ')}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {tank.is_demo && (
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                            Demo
                          </span>
                        )}
                        <span
                          className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                            tank.is_operational
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {tank.is_operational ? 'Active' : 'Offline'}
                        </span>
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs space-y-1">
                      <div className="flex justify-between text-slate-600">
                        <span>Capacity:</span>
                        <strong className="text-slate-900">{tank.capacity_liters.toLocaleString()} L</strong>
                      </div>
                      <div className="flex justify-between text-slate-600">
                        <span>Current Volume:</span>
                        <strong className="text-slate-900">{tank.current_volume_liters.toLocaleString()} L</strong>
                      </div>
                      <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden mt-1.5">
                        <div
                          className="bg-brand-600 h-full rounded-full transition-all"
                          style={{ width: `${Math.min(100, Math.max(0, tank.current_level_pct))}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-3 mt-3 border-t border-slate-100">
                    <button
                      onClick={() => setSelectedTankForDelete(tank.id)}
                      className="p-1 text-slate-400 hover:text-rose-600 rounded-lg transition-colors"
                      title="Delete tank"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: PUMPS */}
      {activeTab === 'pumps' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Assigned Pump Relays in {block.name}
            </span>
            <button
              onClick={() => setIsAddPumpOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-brand-600 hover:bg-brand-700 rounded-xl transition-all shadow-2xs"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Pump
            </button>
          </div>

          {block.pumps.length === 0 ? (
            <div className="p-8 text-center bg-white rounded-2xl border border-slate-200">
              <Zap className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <p className="text-xs text-slate-500">No pumps assigned to this block yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {block.pumps.map((pump) => (
                <div
                  key={pump.id}
                  className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="text-sm font-bold text-slate-900">{pump.name}</h4>
                        <span className="text-[11px] capitalize text-slate-500">
                          {pump.pump_type.replace('_', ' ')}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {pump.is_demo && (
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                            Demo
                          </span>
                        )}
                        <span
                          className={`text-[10px] font-semibold px-2 py-0.5 rounded-full capitalize ${
                            pump.status === 'running'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {pump.status}
                        </span>
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs space-y-1">
                      <div className="flex justify-between text-slate-600">
                        <span>Discharge Flow:</span>
                        <strong className="text-slate-900">{pump.rated_flow_lpm} LPM</strong>
                      </div>
                      <div className="flex justify-between text-slate-600">
                        <span>Motor Rating:</span>
                        <strong className="text-slate-900">{pump.power_kw} kW</strong>
                      </div>
                      <div className="flex justify-between text-slate-600">
                        <span>Auto Interlock:</span>
                        <strong className="text-slate-900">{pump.is_auto_mode ? 'Enabled' : 'Manual'}</strong>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-3 mt-3 border-t border-slate-100">
                    <button
                      onClick={() => setSelectedPumpForDelete(pump.id)}
                      className="p-1 text-slate-400 hover:text-rose-600 rounded-lg transition-colors"
                      title="Delete pump"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: WATER METERS */}
      {activeTab === 'meters' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Pipeline Flow Meters in {block.name}
            </span>
            <button
              onClick={() => setIsAddMeterOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-brand-600 hover:bg-brand-700 rounded-xl transition-all shadow-2xs"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Meter
            </button>
          </div>

          {block.meters.length === 0 ? (
            <div className="p-8 text-center bg-white rounded-2xl border border-slate-200">
              <Gauge className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <p className="text-xs text-slate-500">No flow meters registered in this block.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {block.meters.map((meter) => (
                <div
                  key={meter.id}
                  className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="text-sm font-mono font-bold text-slate-900">{meter.meter_number}</h4>
                        <span className="text-[11px] capitalize text-slate-500">
                          {meter.meter_type.replace('_', ' ')} &bull; {meter.location_tag}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {meter.is_demo && (
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                            Demo
                          </span>
                        )}
                        <span
                          className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                            meter.is_active
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {meter.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs space-y-1">
                      <div className="flex justify-between text-slate-600">
                        <span>Current Flow Rate:</span>
                        <strong className="text-slate-900">{meter.current_flow_rate_lpm} LPM</strong>
                      </div>
                      <div className="flex justify-between text-slate-600">
                        <span>Totalizer Accumulated:</span>
                        <strong className="text-slate-900">{meter.totalizer_m3} m³</strong>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-3 mt-3 border-t border-slate-100">
                    <button
                      onClick={() => setSelectedMeterForDelete(meter.id)}
                      className="p-1 text-slate-400 hover:text-rose-600 rounded-lg transition-colors"
                      title="Delete meter"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: SENSORS */}
      {activeTab === 'sensors' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              IoT Sensor Transmitters in {block.name}
            </span>
            <button
              onClick={() => setIsAddSensorOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-brand-600 hover:bg-brand-700 rounded-xl transition-all shadow-2xs"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Sensor
            </button>
          </div>

          {block.sensor_devices.length === 0 ? (
            <div className="p-8 text-center bg-white rounded-2xl border border-slate-200">
              <Radio className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <p className="text-xs text-slate-500">No IoT sensors configured for this block.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {block.sensor_devices.map((sensor) => (
                <div
                  key={sensor.id}
                  className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="text-sm font-bold text-slate-900">{sensor.name}</h4>
                        <span className="text-[11px] font-mono text-slate-500">{sensor.device_eui}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {sensor.is_demo && (
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                            Demo
                          </span>
                        )}
                        <span
                          className={`text-[10px] font-semibold px-2 py-0.5 rounded-full capitalize ${
                            sensor.status === 'online'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {sensor.status}
                        </span>
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs space-y-1">
                      <div className="flex justify-between text-slate-600">
                        <span>Sensor Type:</span>
                        <strong className="text-slate-900 capitalize">
                          {sensor.sensor_type.replace('_', ' ')}
                        </strong>
                      </div>
                      <div className="flex justify-between text-slate-600">
                        <span>Protocol:</span>
                        <strong className="text-slate-900 uppercase">{sensor.protocol}</strong>
                      </div>
                      {sensor.battery_pct !== null && (
                        <div className="flex justify-between text-slate-600">
                          <span>Battery:</span>
                          <strong className="text-slate-900">{sensor.battery_pct}%</strong>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-3 mt-3 border-t border-slate-100">
                    <button
                      onClick={() => setSelectedSensorForDelete(sensor.id)}
                      className="p-1 text-slate-400 hover:text-rose-600 rounded-lg transition-colors"
                      title="Delete sensor"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* MODALS */}
      <BlockFormModal
        isOpen={isEditBlockOpen}
        onClose={() => setIsEditBlockOpen(false)}
        onSubmit={handleUpdateBlock}
        initialData={block}
      />

      <ConfirmModal
        isOpen={isDeleteBlockOpen}
        onClose={() => setIsDeleteBlockOpen(false)}
        onConfirm={handleDeleteBlock}
        title="Delete Campus Block"
        message={`Are you sure you want to delete ${block.name}? All associated tanks, pumps, and sensor devices within this block will also be removed.`}
        confirmLabel="Delete Block"
        isLoading={isDeleting}
      />

      {/* Tank modals */}
      <TankFormModal
        isOpen={isAddTankOpen}
        onClose={() => setIsAddTankOpen(false)}
        onSubmit={handleCreateTank}
        blocks={[block]}
        defaultBlockId={block.id}
      />
      <ConfirmModal
        isOpen={!!selectedTankForDelete}
        onClose={() => setSelectedTankForDelete(null)}
        onConfirm={handleDeleteTank}
        title="Delete Water Tank"
        message="Are you sure you want to remove this water tank from the inventory?"
        confirmLabel="Delete Tank"
        isLoading={isDeleting}
      />

      {/* Pump modals */}
      <PumpFormModal
        isOpen={isAddPumpOpen}
        onClose={() => setIsAddPumpOpen(false)}
        onSubmit={handleCreatePump}
        blocks={[block]}
        defaultBlockId={block.id}
      />
      <ConfirmModal
        isOpen={!!selectedPumpForDelete}
        onClose={() => setSelectedPumpForDelete(null)}
        onConfirm={handleDeletePump}
        title="Delete Pump Actuator"
        message="Are you sure you want to remove this pump motor from the system?"
        confirmLabel="Delete Pump"
        isLoading={isDeleting}
      />

      {/* Meter modals */}
      <MeterFormModal
        isOpen={isAddMeterOpen}
        onClose={() => setIsAddMeterOpen(false)}
        onSubmit={handleCreateMeter}
        blocks={[block]}
        defaultBlockId={block.id}
      />
      <ConfirmModal
        isOpen={!!selectedMeterForDelete}
        onClose={() => setSelectedMeterForDelete(null)}
        onConfirm={handleDeleteMeter}
        title="Delete Water Meter"
        message="Are you sure you want to remove this water flow meter?"
        confirmLabel="Delete Meter"
        isLoading={isDeleting}
      />

      {/* Sensor modals */}
      <SensorFormModal
        isOpen={isAddSensorOpen}
        onClose={() => setIsAddSensorOpen(false)}
        onSubmit={handleCreateSensor}
        blocks={[block]}
        defaultBlockId={block.id}
      />
      <ConfirmModal
        isOpen={!!selectedSensorForDelete}
        onClose={() => setSelectedSensorForDelete(null)}
        onConfirm={handleDeleteSensor}
        title="Delete Sensor Device"
        message="Are you sure you want to unregister this IoT sensor device?"
        confirmLabel="Delete Sensor"
        isLoading={isDeleting}
      />
    </div>
  );
};
