import React, { useState } from 'react';
import {
  Droplets,
  Activity,
  Zap,
  ShieldCheck,
  RefreshCw,
  Calendar,
  Radio,
  CheckCircle2,
  AlertTriangle,
  ArrowUpRight,
  ArrowDownRight,
  Cpu,
  Layers,
} from 'lucide-react';
import { useTelemetryWebSocket } from '@/hooks/useTelemetryWebSocket';
import { Campus3DViewer } from '@/components/campus3d/Campus3DViewer';
import { SelectedBlockDrawer } from '@/components/campus3d/SelectedBlockDrawer';

export const DashboardPage: React.FC = () => {
  const {
    kpis,
    blocks,
    tanks,
    pumps,
    alerts,
    recentReadings,
    isConnected,
    lastUpdated,
    refetch,
  } = useTelemetryWebSocket();

  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refetch();
    setTimeout(() => setIsRefreshing(false), 500);
  };

  const selectedBlock = blocks.find((b) => b.id === selectedBlockId) || null;

  // Fallback defaults if initial state loading
  const currentTotalStorage = kpis?.total_storage_liters ?? 344400;
  const currentTotalCapacity = kpis?.total_capacity_liters ?? 472000;
  const currentStoragePct = kpis?.storage_percentage ?? 73.0;
  const currentInflow = kpis?.inflow_rate_lpm ?? 200.6;
  const currentDistribution = kpis?.distribution_flow_lpm ?? 168.4;
  const runningPumps = kpis?.running_pumps_count ?? 5;
  const totalPumps = kpis?.total_pumps_count ?? 11;
  const wqi = kpis?.wqi ?? 89.5;
  const wqData = kpis?.water_quality ?? { ph: 7.35, tds_ppm: 210, turbidity_ntu: 1.6, wqi: 89.5, status: 'safe' };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Page Title & Operational Status Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-slate-200/80">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
              Campus Water Operations Dashboard
            </h1>
            <span className="text-[11px] font-semibold uppercase px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center gap-1.5 shadow-2xs">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              Phase 3 Live Ingestion
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Real-time telemetry, 3D spatial infrastructure, and MQTT stream ingestion for{' '}
            <strong className="text-slate-700 font-semibold">Apex Institute of Technology</strong>.
          </p>
        </div>

        {/* Action Controls & Live Status Badges */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs shadow-2xs">
            <Radio className={`w-3.5 h-3.5 ${isConnected ? 'text-emerald-500 animate-pulse' : 'text-amber-500'}`} />
            <span className="text-slate-600 font-medium">
              WebSocket: <strong className={isConnected ? 'text-emerald-700' : 'text-amber-700'}>{isConnected ? 'Live Streaming' : 'Polling Sync'}</strong>
            </span>
          </div>

          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl shadow-2xs transition-colors"
            title="Synchronize live state"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-brand-600' : ''}`} />
            <span className="hidden sm:inline">Synchronize</span>
          </button>
        </div>
      </div>

      {/* Notice Banner: Verified Ingestion & Simulation Indicator */}
      <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-200/80 text-blue-900 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-start sm:items-center gap-2.5">
          <Radio className="w-4 h-4 text-brand-600 shrink-0 mt-0.5 sm:mt-0 animate-pulse" />
          <span>
            <strong>Mosquitto MQTT Stream Active:</strong> Ingestion pipeline running across 10 campus blocks.
            All flow meters, pump states, hydrostatic tank levels, and water quality metrics stream in real time.
            <span className="ml-2 font-semibold text-emerald-800 bg-emerald-100/80 px-2 py-0.5 rounded border border-emerald-200">
              Simulated Telemetry (5s Interval)
            </span>
          </span>
        </div>
        <div className="flex items-center gap-1.5 font-mono text-[11px] text-blue-700 shrink-0">
          <Calendar className="w-3.5 h-3.5" />
          <span>Updated: {lastUpdated ? lastUpdated.toLocaleTimeString() : 'Streaming...'}</span>
        </div>
      </div>

      {/* Consumption & Storage KPIs Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1: Campus Total Storage */}
        <div className="p-5 rounded-2xl border border-slate-200 bg-white shadow-2xs flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-xs font-semibold text-slate-500">Campus Total Storage</span>
              <div className="mt-1 flex items-baseline gap-1.5">
                <span className="text-2xl font-bold tracking-tight text-slate-900">
                  {Math.round(currentTotalStorage).toLocaleString()}
                </span>
                <span className="text-xs font-medium text-slate-500">Liters</span>
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-sky-50 text-sky-600">
              <Droplets className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 space-y-1.5">
            <div className="flex justify-between text-xs text-slate-600">
              <span>Overall Reservoir Level:</span>
              <strong className="text-slate-900">{currentStoragePct}%</strong>
            </div>
            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
              <div
                className="bg-brand-600 h-full rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, Math.max(0, currentStoragePct))}%` }}
              />
            </div>
            <span className="text-[10px] text-slate-400 block">
              Rated Capacity: {Math.round(currentTotalCapacity).toLocaleString()} L (16 Tanks)
            </span>
          </div>
        </div>

        {/* KPI 2: Net Inflow vs Distribution */}
        <div className="p-5 rounded-2xl border border-slate-200 bg-white shadow-2xs flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-xs font-semibold text-slate-500">Net Inflow / Distribution</span>
              <div className="mt-1 flex items-baseline gap-1.5">
                <span className="text-2xl font-bold tracking-tight text-slate-900">
                  {currentInflow}
                </span>
                <span className="text-xs font-medium text-slate-500">LPM</span>
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600">
              <Activity className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 space-y-1 text-xs text-slate-600">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1 text-emerald-700">
                <ArrowDownRight className="w-3.5 h-3.5" /> Municipal Inflow
              </span>
              <strong>{currentInflow} LPM</strong>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1 text-sky-700">
                <ArrowUpRight className="w-3.5 h-3.5" /> Block Demand
              </span>
              <strong>{currentDistribution} LPM</strong>
            </div>
            <span className="text-[10px] text-slate-400 block pt-0.5">
              Cumulative: {kpis?.cumulative_consumption_m3 ?? 1680.5} m³
            </span>
          </div>
        </div>

        {/* KPI 3: Water Quality Index */}
        <div className="p-5 rounded-2xl border border-slate-200 bg-white shadow-2xs flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-xs font-semibold text-slate-500">Water Quality Index (WQI)</span>
              <div className="mt-1 flex items-baseline gap-1.5">
                <span className="text-2xl font-bold tracking-tight text-emerald-700">
                  {wqi}
                </span>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                  Potable
                </span>
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600">
              <ShieldCheck className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-1 text-center text-xs">
            <div className="p-1.5 rounded-lg bg-slate-50 border border-slate-100">
              <span className="text-[10px] text-slate-400 block">pH</span>
              <strong className="text-slate-800">{wqData.ph}</strong>
            </div>
            <div className="p-1.5 rounded-lg bg-slate-50 border border-slate-100">
              <span className="text-[10px] text-slate-400 block">TDS</span>
              <strong className="text-slate-800">{Math.round(wqData.tds_ppm)}</strong>
            </div>
            <div className="p-1.5 rounded-lg bg-slate-50 border border-slate-100">
              <span className="text-[10px] text-slate-400 block">Turbidity</span>
              <strong className="text-slate-800">{wqData.turbidity_ntu}</strong>
            </div>
          </div>
        </div>

        {/* KPI 4: Pumps & Relays Health */}
        <div className="p-5 rounded-2xl border border-slate-200 bg-white shadow-2xs flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-xs font-semibold text-slate-500">Pumps & Actuators</span>
              <div className="mt-1 flex items-baseline gap-1.5">
                <span className="text-2xl font-bold tracking-tight text-slate-900">
                  {runningPumps} / {totalPumps}
                </span>
                <span className="text-xs font-medium text-slate-500">Active</span>
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-amber-50 text-amber-600">
              <Zap className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 space-y-1 text-xs text-slate-600">
            <div className="flex justify-between">
              <span>Main Booster Station:</span>
              <strong className="text-emerald-700">Online & Pumping</strong>
            </div>
            <div className="flex justify-between">
              <span>Auto-Interlock Mode:</span>
              <strong className="text-brand-700">PLC Engaged</strong>
            </div>
            <span className="text-[10px] text-slate-400 block pt-0.5">
              11 Transfer Motors across campus
            </span>
          </div>
        </div>
      </div>

      {/* Main Interactive 3D Campus Visualization */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Layers className="w-4 h-4 text-brand-600" />
              Interactive Campus Spatial Topology & Infrastructure (Phase 3)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Three.js 3D model connecting academic blocks, hostels, central storage sumps, pumps, and pipelines to live database records.
            </p>
          </div>

          {/* Block quick jump filter */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 font-medium">Quick Inspect:</span>
            <select
              value={selectedBlockId || ''}
              onChange={(e) => setSelectedBlockId(e.target.value || null)}
              className="text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-xl px-3 py-1.5 shadow-2xs focus:outline-none cursor-pointer"
            >
              <option value="">Select Campus Block...</option>
              {blocks.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name} ({b.code})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* 3D Viewer Component */}
        <Campus3DViewer
          blocks={blocks}
          tanks={tanks}
          selectedBlockId={selectedBlockId}
          onSelectBlock={(id) => setSelectedBlockId(id)}
        />

        {/* Selected Block Live Drawer */}
        {selectedBlock && (
          <SelectedBlockDrawer
            block={selectedBlock}
            tanks={tanks}
            pumps={pumps}
            onClose={() => setSelectedBlockId(null)}
          />
        )}
      </div>

      {/* Block-Wise Usage & Storage Levels Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Block-wise Usage & Storage Levels (2 Cols) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Block-Wise Storage Levels Chart / Progress Bars */}
          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-100 gap-2">
              <div>
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Droplets className="w-4 h-4 text-brand-600" />
                  Block-Wise Storage Levels & Live Demand
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Real-time reservoir fill percentages and flow rates across the 10 demo campus blocks.
                </p>
              </div>

              <span className="text-[11px] font-semibold text-slate-500 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-200">
                10 Facilities Monitored
              </span>
            </div>

            <div className="space-y-3">
              {blocks.map((b) => {
                const isWarning = b.level_pct < 25;
                const isSelected = selectedBlockId === b.id;

                return (
                  <div
                    key={b.id}
                    onClick={() => setSelectedBlockId(b.id)}
                    className={`p-3 rounded-xl border transition-all cursor-pointer ${
                      isSelected
                        ? 'border-brand-500 bg-brand-50/30'
                        : 'border-slate-100 hover:border-slate-200 bg-slate-50/40 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <div className="flex items-center gap-2">
                        <strong className="text-slate-900">{b.name}</strong>
                        <span className="font-mono text-[10px] text-slate-500 bg-white px-1.5 py-0.2 rounded border border-slate-200">
                          {b.code}
                        </span>
                        <span className="text-slate-400 capitalize text-[11px]">&bull; {b.category}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-slate-600 text-[11px]">{b.flow_lpm} LPM</span>
                        <strong className={`font-mono ${isWarning ? 'text-amber-600' : 'text-slate-900'}`}>
                          {Math.round(b.level_pct)}%
                        </strong>
                      </div>
                    </div>

                    <div className="w-full bg-slate-200/70 h-2 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          isWarning ? 'bg-amber-500' : 'bg-brand-600'
                        }`}
                        style={{ width: `${Math.min(100, Math.max(0, b.level_pct))}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Recent Live Telemetry Readings Feed */}
          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Radio className="w-4 h-4 text-emerald-600 animate-pulse" />
                <h3 className="text-sm font-bold text-slate-900">Live Telemetry Ingestion Stream</h3>
              </div>
              <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                MQTT Topic: campus/water/#
              </span>
            </div>

            {recentReadings.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400">
                Awaiting incoming MQTT telemetry packets...
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50/75 border-b border-slate-200 text-slate-600 font-semibold">
                    <tr>
                      <th className="py-2.5 px-3">Type</th>
                      <th className="py-2.5 px-3">Metric</th>
                      <th className="py-2.5 px-3 text-right">Value</th>
                      <th className="py-2.5 px-3">Unit</th>
                      <th className="py-2.5 px-3">Source Tag</th>
                      <th className="py-2.5 px-3 text-right">Time</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {recentReadings.slice(0, 7).map((r, i) => (
                      <tr key={r.id || i} className="hover:bg-slate-50/50">
                        <td className="py-2 px-3 font-semibold text-slate-800 capitalize">
                          {r.reading_type.replace('_', ' ')}
                        </td>
                        <td className="py-2 px-3 text-slate-600 font-mono text-[11px]">
                          {r.metric_name}
                        </td>
                        <td className="py-2 px-3 text-right font-mono font-bold text-slate-900">
                          {typeof r.metric_value === 'number' ? r.metric_value.toFixed(1) : r.metric_value}
                        </td>
                        <td className="py-2 px-3 text-slate-500 font-medium">{r.unit}</td>
                        <td className="py-2 px-3">
                          <span className="text-[10px] font-semibold px-1.5 py-0.2 rounded-full bg-emerald-100 text-emerald-800">
                            {r.source_tag || 'SIMULATOR_MQTT'}
                          </span>
                        </td>
                        <td className="py-2 px-3 text-right font-mono text-[11px] text-slate-400">
                          {new Date(r.timestamp).toLocaleTimeString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Active Alerts & Hardware Gateway Health */}
        <div className="space-y-6">
          {/* Active Alerts Widget */}
          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                <h3 className="text-sm font-bold text-slate-900">Active Operational Alerts</h3>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                {alerts.length} Incidents
              </span>
            </div>

            {alerts.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500 space-y-2">
                <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto" />
                <div className="font-semibold text-slate-800">All Infrastructure Normal</div>
                <p className="text-[11px] text-slate-400">
                  Storage reservoirs and pump interlocks are operating within safe operational margins.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {alerts.slice(0, 5).map((a) => (
                  <div
                    key={a.id}
                    className={`p-3 rounded-xl border text-xs space-y-1 ${
                      a.severity === 'critical'
                        ? 'bg-rose-50/60 border-rose-200 text-rose-900'
                        : 'bg-amber-50/60 border-amber-200 text-amber-900'
                    }`}
                  >
                    <div className="flex items-center justify-between font-bold">
                      <span>{a.title}</span>
                      <span className="text-[10px] font-mono text-slate-400">
                        {new Date(a.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                    <p className="text-[11px] opacity-90 leading-snug">{a.message}</p>
                    <div className="flex items-center gap-2 pt-1 text-[10px] text-slate-500">
                      <span>Source: {a.source}</span>
                      <span>&bull;</span>
                      <span className="font-semibold text-emerald-700">Simulated Alert</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* MQTT & IoT Ingestion Gateway Health */}
          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-3.5 text-xs">
            <h4 className="font-bold text-slate-800 uppercase tracking-wider text-[11px] flex items-center gap-2">
              <Cpu className="w-4 h-4 text-brand-600" />
              Telemetry Ingestion Gateway
            </h4>

            <div className="space-y-2.5 text-slate-600">
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span>MQTT Broker</span>
                <span className="font-semibold text-emerald-600">
                  Mosquitto 2.0 (Port 1883)
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span>FastAPI Ingest Worker</span>
                <span className="font-semibold text-emerald-600">Active Subscriber</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span>PostgreSQL Timeseries</span>
                <span className="font-semibold text-emerald-600 font-mono">water_readings</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span>WebSocket Stream</span>
                <span className="font-semibold text-brand-600 font-mono">/api/v1/ws/telemetry</span>
              </div>
              <div className="flex justify-between py-1">
                <span>Simulation Daemon</span>
                <span className="font-semibold text-emerald-600">Running (5s Cadence)</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
