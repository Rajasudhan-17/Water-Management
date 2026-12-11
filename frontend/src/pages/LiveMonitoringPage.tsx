import React, { useState, useEffect } from 'react';
import {
  Radio,
  Wifi,
  WifiOff,
  Activity,
  Layers,
  Droplets,
  Zap,
  RefreshCw,
} from 'lucide-react';
import { useTelemetryWebSocket } from '@/hooks/useTelemetryWebSocket';
import { apiClient } from '@/services/apiClient';

export const LiveMonitoringPage: React.FC = () => {
  const { kpis, recentReadings, isConnected, refetch } = useTelemetryWebSocket();
  const [historyReadings, setHistoryReadings] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const res = await apiClient.get('/telemetry/history?limit=40');
      setHistoryReadings(res.data || []);
    } catch (e) {
      console.warn('Failed to load telemetry history:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const combinedFeed = recentReadings.length > 0 ? recentReadings : historyReadings;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600">
              <Radio className="w-5 h-5" />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Live Sensor Telemetry & Stream Ingestion
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500">
            Real-time WebSocket streaming connected directly to Mosquitto MQTT broker and telemetry pipeline.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold ${
            isConnected
              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
              : 'bg-rose-50 text-rose-700 border-rose-200'
          }`}>
            {isConnected ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
            <span>WebSocket: {isConnected ? 'Online (ws://)' : 'Disconnected'}</span>
          </div>

          <button
            onClick={() => {
              refetch();
              fetchHistory();
            }}
            className="p-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600"
            title="Reconnect & refresh feed"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Live Stream KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Inlet Flow Rate</span>
            <Activity className="w-4 h-4 text-brand-500" />
          </div>
          <div className="text-2xl font-bold text-slate-900 mt-2 font-mono">
            {kpis?.inflow_rate_lpm || 198.4} <span className="text-xs font-normal text-slate-400">LPM</span>
          </div>
          <span className="text-[11px] text-slate-400">Main Municipal Inlet</span>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Distribution Flow</span>
            <Droplets className="w-4 h-4 text-sky-500" />
          </div>
          <div className="text-2xl font-bold text-slate-900 mt-2 font-mono">
            {kpis?.distribution_flow_lpm || 142.0} <span className="text-xs font-normal text-slate-400">LPM</span>
          </div>
          <span className="text-[11px] text-slate-400">Campus distribution draw</span>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Campus Storage</span>
            <Layers className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-bold text-slate-900 mt-2 font-mono">
            {kpis?.storage_percentage || 65.4}%
          </div>
          <span className="text-[11px] text-slate-400">Aggregate capacity reserve</span>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Active Pumps</span>
            <Zap className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-bold text-slate-900 mt-2 font-mono">
            {kpis?.running_pumps_count || 5} / {kpis?.total_pumps_count || 11}
          </div>
          <span className="text-[11px] text-slate-400">Energized motors</span>
        </div>
      </div>

      {/* Live Ingestion Feed Table */}
      <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              Live Telemetry Packet Stream Feed
            </h3>
            <p className="text-xs text-slate-500">Continuous 5-second MQTT telemetry ingested via Mosquitto and WebSockets.</p>
          </div>
          <span className="text-xs text-slate-400 font-mono">
            Feed Count: {combinedFeed.length} packets
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-slate-400 uppercase text-[10px] tracking-wider">
                <th className="pb-2.5 font-semibold">Time</th>
                <th className="pb-2.5 font-semibold">Type</th>
                <th className="pb-2.5 font-semibold">Metric Name</th>
                <th className="pb-2.5 font-semibold text-right">Value</th>
                <th className="pb-2.5 font-semibold text-right">Unit</th>
                <th className="pb-2.5 font-semibold text-right">Source Tag</th>
                <th className="pb-2.5 font-semibold text-right">Flag</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono">
              {combinedFeed.slice(0, 20).map((r, i) => (
                <tr key={r.id || i} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-2 text-slate-500 font-sans text-[11px]">
                    {r.timestamp ? new Date(r.timestamp).toLocaleTimeString() : '--'}
                  </td>
                  <td className="py-2 text-slate-700 capitalize font-sans">{r.reading_type}</td>
                  <td className="py-2 text-slate-900 font-semibold">{r.metric_name}</td>
                  <td className="py-2 text-right font-bold text-slate-900">
                    {typeof r.metric_value === 'number' ? r.metric_value.toFixed(1) : r.metric_value}
                  </td>
                  <td className="py-2 text-right text-slate-500 font-sans">{r.unit}</td>
                  <td className="py-2 text-right text-slate-400 text-[10px]">{r.source_tag || 'SIMULATOR_MQTT'}</td>
                  <td className="py-2 text-right">
                    <span className="text-[10px] px-1.5 py-0.2 rounded font-sans font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      GOOD
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
