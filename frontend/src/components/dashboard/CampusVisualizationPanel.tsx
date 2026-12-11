import React from 'react';
import { Map, Layers, Radio, ExternalLink, RefreshCw, Cpu } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CAMPUS_BLOCKS } from '@/hooks/useBlockFilter';

interface CampusVisualizationPanelProps {
  onRefresh?: () => void;
}

export const CampusVisualizationPanel: React.FC<CampusVisualizationPanelProps> = ({ onRefresh }) => {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm flex flex-col justify-between">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-brand-50 text-brand-600">
              <Map className="w-4 h-4" />
            </span>
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              Campus Spatial Topology & Tank Network
            </h3>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Real-time geospatial schematic of overhead tanks, underground sumps, and distribution rings.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
            <Radio className="w-3 h-3 animate-pulse text-amber-500" />
            Telemetry Stream Idle
          </span>
          <button
            onClick={onRefresh}
            className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:text-brand-600 hover:bg-slate-50 transition-colors"
            title="Refresh topology ping"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Blueprint Visualizer Area (Genuine Empty State) */}
      <div className="my-6 relative min-h-[260px] sm:min-h-[300px] rounded-xl border border-dashed border-slate-200 bg-slate-50/70 overflow-hidden flex flex-col items-center justify-center p-6 text-center">
        {/* Subtle grid pattern background */}
        <div
          className="absolute inset-0 opacity-40 pointer-events-none"
          style={{
            backgroundImage: `radial-gradient(#94a3b8 1px, transparent 1px)`,
            backgroundSize: '20px 20px',
          }}
        />

        <div className="relative z-10 max-w-md flex flex-col items-center">
          <div className="w-14 h-14 rounded-2xl bg-white border border-slate-200 shadow-sm flex items-center justify-center text-brand-600 mb-3.5">
            <Layers className="w-7 h-7 stroke-[1.5]" />
          </div>

          <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-slate-200/80 text-slate-700 mb-2">
            Topology Schema Ready
          </span>

          <h4 className="text-base font-bold text-slate-800">
            Awaiting Campus Hardware Stream Ingestion
          </h4>

          <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
            No live telemetry is currently publishing across the campus MQTT broker or WebSocket gateway.
            Configure IoT sensor transmitters or activate the local hardware simulator in Phase 2 to view live water distribution flow lines.
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            <Link
              to="/map"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-brand-600 hover:bg-brand-700 rounded-lg shadow-sm transition-all"
            >
              Open Campus Map
              <ExternalLink className="w-3 h-3" />
            </Link>

            <Link
              to="/buildings"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg transition-all"
            >
              Inspect Building Assets
            </Link>
          </div>
        </div>

        {/* Floating Campus Block Indicators (Genuine schema nodes) */}
        <div className="hidden md:flex absolute bottom-3 left-4 right-4 justify-between text-left pointer-events-none opacity-60">
          {CAMPUS_BLOCKS.slice(1, 5).map((block) => (
            <div
              key={block.id}
              className="bg-white/80 backdrop-blur-xs px-2.5 py-1.5 rounded-lg border border-slate-200 text-[10px]"
            >
              <div className="font-bold text-slate-700 flex items-center gap-1">
                <Cpu className="w-3 h-3 text-slate-400" />
                {block.code}
              </div>
              <div className="text-slate-500">{block.tanksCount} tanks awaiting feed</div>
            </div>
          ))}
        </div>
      </div>

      {/* Footer stats bar */}
      <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between text-xs text-slate-500 gap-2">
        <div className="flex items-center gap-4">
          <span>Campus Blocks: <strong className="text-slate-800">4 Active</strong></span>
          <span>Mapped Tanks: <strong className="text-slate-800">14 Storage Units</strong></span>
          <span>Pumping Nodes: <strong className="text-slate-800">8 Relays</strong></span>
        </div>
        <span className="text-[11px] text-slate-400 font-mono">
          Protocol: MQTT / REST / WebSocket Ready
        </span>
      </div>
    </div>
  );
};
