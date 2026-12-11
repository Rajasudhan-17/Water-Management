import React, { useState } from 'react';
import { BarChart3, LineChart, Clock, Database, Info } from 'lucide-react';

interface ChartPlaceholderCardProps {
  title: string;
  subtitle: string;
  chartType?: 'line' | 'bar';
}

export const ChartPlaceholderCard: React.FC<ChartPlaceholderCardProps> = ({
  title,
  subtitle,
  chartType = 'line',
}) => {
  const [timeRange, setTimeRange] = useState<'today' | '7d' | '30d'>('today');

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm flex flex-col justify-between">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 gap-2">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-slate-100 text-slate-700">
              {chartType === 'line' ? (
                <LineChart className="w-4 h-4" />
              ) : (
                <BarChart3 className="w-4 h-4" />
              )}
            </span>
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              {title}
            </h3>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
        </div>

        {/* Time range selector */}
        <div className="flex items-center p-1 rounded-lg bg-slate-100 border border-slate-200/80 text-xs">
          {(['today', '7d', '30d'] as const).map((range) => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={`px-2.5 py-1 rounded-md font-medium capitalize transition-all ${
                timeRange === range
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {range === 'today' ? 'Today (24h)' : range}
            </button>
          ))}
        </div>
      </div>

      {/* Chart Canvas Area (Genuine Empty State) */}
      <div className="my-5 relative h-56 rounded-xl border border-dashed border-slate-200 bg-slate-50/60 overflow-hidden flex flex-col items-center justify-center p-6 text-center">
        {/* Synthetic subtle axis lines */}
        <div className="absolute inset-x-8 top-10 border-b border-slate-200/50" />
        <div className="absolute inset-x-8 top-24 border-b border-slate-200/50" />
        <div className="absolute inset-x-8 top-38 border-b border-slate-200/50" />
        <div className="absolute inset-x-8 bottom-8 border-b border-slate-300" />

        <div className="relative z-10 flex flex-col items-center max-w-sm">
          <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 shadow-xs flex items-center justify-center text-slate-400 mb-2.5">
            <Database className="w-5 h-5" />
          </div>
          <h4 className="text-xs font-bold text-slate-700">
            Awaiting Timeseries Ingestion
          </h4>
          <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
            No historical telemetry data points exist for the selected {timeRange} window.
            Charts render dynamically once sensor telemetry is ingested into the database.
          </p>
        </div>
      </div>

      <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
        <span className="flex items-center gap-1.5">
          <Clock className="w-3.5 h-3.5" />
          Interval: 15-minute telemetry rollup
        </span>
        <span className="flex items-center gap-1 font-mono">
          <Info className="w-3 h-3 text-slate-400" />
          0 samples
        </span>
      </div>
    </div>
  );
};
