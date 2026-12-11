import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Building2,
  Droplets,
  Zap,
  Gauge,
  X,
  ArrowRight,
} from 'lucide-react';
import { LiveBlockSummary, LiveTankSummary, LivePumpSummary } from '@/hooks/useTelemetryWebSocket';

interface SelectedBlockDrawerProps {
  block: LiveBlockSummary | null;
  tanks: LiveTankSummary[];
  pumps: LivePumpSummary[];
  onClose: () => void;
}

export const SelectedBlockDrawer: React.FC<SelectedBlockDrawerProps> = ({
  block,
  tanks,
  pumps,
  onClose,
}) => {
  const navigate = useNavigate();
  if (!block) return null;

  const blockTanks = tanks.filter((t) => t.block_id === block.id);
  const blockPumps = pumps.filter((p) => p.block_id === block.id);
  const isWarning = block.level_pct < 25;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4 animate-in slide-in-from-top-2 duration-200">
      {/* Header */}
      <div className="flex items-start justify-between pb-3 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-brand-50 text-brand-600">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-slate-900">{block.name}</h3>
              <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded-lg bg-slate-100 text-slate-700">
                {block.code}
              </span>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                Simulated Telemetry
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5 capitalize">
              {block.category} &bull; Occupancy: {block.occupancy} people
            </p>
          </div>
        </div>

        <button
          onClick={onClose}
          className="p-1 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
          title="Deselect block"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
          <div className="flex items-center justify-between text-slate-500 text-[11px] mb-1">
            <span>Water Level</span>
            <Droplets className="w-3.5 h-3.5 text-sky-500" />
          </div>
          <span className={`text-base font-bold ${isWarning ? 'text-amber-600' : 'text-slate-900'}`}>
            {Math.round(block.level_pct)}%
          </span>
          <span className="block text-[10px] text-slate-400 mt-0.5">
            {Math.round(block.current_volume_liters).toLocaleString()} / {Math.round(block.capacity_liters).toLocaleString()} L
          </span>
        </div>

        <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
          <div className="flex items-center justify-between text-slate-500 text-[11px] mb-1">
            <span>Current Flow</span>
            <Gauge className="w-3.5 h-3.5 text-brand-500" />
          </div>
          <span className="text-base font-bold text-slate-900 font-mono">
            {block.flow_lpm} <span className="text-xs font-normal text-slate-500">LPM</span>
          </span>
          <span className="block text-[10px] text-slate-400 mt-0.5">
            Cumulative: {block.consumption_m3} m³
          </span>
        </div>

        <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
          <div className="flex items-center justify-between text-slate-500 text-[11px] mb-1">
            <span>Storage Tanks</span>
            <Droplets className="w-3.5 h-3.5 text-emerald-500" />
          </div>
          <span className="text-base font-bold text-slate-900">
            {blockTanks.length}
          </span>
          <span className="block text-[10px] text-slate-400 mt-0.5">
            Registered reservoirs
          </span>
        </div>

        <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
          <div className="flex items-center justify-between text-slate-500 text-[11px] mb-1">
            <span>Pumps Status</span>
            <Zap className="w-3.5 h-3.5 text-amber-500" />
          </div>
          <span className="text-base font-bold text-slate-900">
            {blockPumps.filter((p) => p.status === 'running').length} / {blockPumps.length} Active
          </span>
          <span className="block text-[10px] text-slate-400 mt-0.5">
            Transfer relays
          </span>
        </div>
      </div>

      {/* Associated Reservoirs and Pumps Breakdown */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
        {/* Tanks list */}
        <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-2">
          <span className="font-bold text-slate-800 text-[11px] uppercase tracking-wider block">
            Rooftop & Ground Reservoirs
          </span>
          {blockTanks.length === 0 ? (
            <p className="text-[11px] text-slate-400">No storage tanks registered in this facility.</p>
          ) : (
            blockTanks.map((tank) => (
              <div key={tank.id} className="p-2 rounded-lg bg-white border border-slate-100 flex items-center justify-between">
                <div>
                  <div className="font-semibold text-slate-800">{tank.name}</div>
                  <div className="text-[10px] text-slate-400 capitalize">
                    {tank.tank_type.replace('_', ' ')} &bull; {Math.round(tank.capacity_liters).toLocaleString()} L
                  </div>
                </div>
                <div className="text-right">
                  <span className="font-mono font-bold text-slate-900">{Math.round(tank.current_level_pct)}%</span>
                  <div className="w-12 bg-slate-100 h-1.5 rounded-full overflow-hidden mt-1">
                    <div
                      className="bg-brand-600 h-full rounded-full"
                      style={{ width: `${Math.min(100, Math.max(0, tank.current_level_pct))}%` }}
                    />
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Pumps list */}
        <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-2">
          <span className="font-bold text-slate-800 text-[11px] uppercase tracking-wider block">
            Installed Pump Actuators
          </span>
          {blockPumps.length === 0 ? (
            <p className="text-[11px] text-slate-400">No pump relays registered in this facility.</p>
          ) : (
            blockPumps.map((pump) => (
              <div key={pump.id} className="p-2 rounded-lg bg-white border border-slate-100 flex items-center justify-between">
                <div>
                  <div className="font-semibold text-slate-800">{pump.name}</div>
                  <div className="text-[10px] text-slate-400">
                    {pump.power_kw} kW &bull; {pump.rated_flow_lpm} LPM
                  </div>
                </div>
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
            ))
          )}
        </div>
      </div>

      {/* Footer Navigation Link */}
      <div className="flex items-center justify-between pt-2 border-t border-slate-100">
        <span className="text-[11px] text-slate-500">
          Database UUID: <code className="font-mono">{block.id.slice(0, 8)}...</code>
        </span>
        <button
          onClick={() => navigate(`/blocks/${block.id}`)}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-brand-700 hover:text-brand-900 hover:bg-brand-50 rounded-xl transition-colors"
        >
          <span>Open Full Equipment Profile</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
