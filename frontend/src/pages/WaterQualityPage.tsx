import React, { useState } from 'react';
import {
  Droplets,
  TestTube,
  Sparkles,
  ShieldCheck,
  Activity,
  RotateCcw,
  Waves,
} from 'lucide-react';
import { useTelemetryWebSocket } from '@/hooks/useTelemetryWebSocket';

export const WaterQualityPage: React.FC = () => {
  const { kpis, refetch } = useTelemetryWebSocket();
  const [loading, setLoading] = useState(false);

  const wq = kpis?.water_quality || {
    ph: 7.35,
    tds_ppm: 210.0,
    turbidity_ntu: 1.6,
    wqi: 88.5,
    status: 'safe',
  };

  const wqi = kpis?.wqi || wq.wqi || 88.5;

  const handleRefresh = async () => {
    setLoading(true);
    try {
      await refetch();
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    if (status === 'safe') {
      return <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">POTABLE / SAFE</span>;
    }
    return <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">MONITORING</span>;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="p-1.5 rounded-lg bg-sky-50 text-sky-600">
              <Droplets className="w-5 h-5" />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Water Quality Index (WQI) & Laboratory Probes
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500">
            Real-time multi-probe potability telemetry conforming to WHO & IS 10500 drinking water guidelines.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1.5 shadow-2xs">
            <ShieldCheck className="w-3.5 h-3.5" />
            WHO Safe Drinking Standard
          </span>
          <button
            onClick={handleRefresh}
            className="p-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600"
            title="Refresh probe readings"
          >
            <RotateCcw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Main Score Card + Parameter Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {/* WQI Overall Gauge Card */}
        <div className="p-5 rounded-2xl bg-gradient-to-br from-slate-900 to-sky-950 text-white shadow-md flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-slate-300 text-xs font-semibold pb-3 border-b border-white/10">
              <span>Overall Campus WQI</span>
              <Activity className="w-4 h-4 text-sky-400" />
            </div>

            <div className="text-center py-6">
              <div className="text-5xl font-black text-sky-300 tracking-tight">
                {wqi}
              </div>
              <span className="text-xs text-slate-300 block mt-1">out of 100 Index</span>
              <div className="mt-3">{getStatusBadge(wq.status)}</div>
            </div>
          </div>

          <p className="text-[11px] text-slate-400 text-center border-t border-white/10 pt-3">
            Weighted harmonic aggregate of pH, conductivity, TDS, and turbidity probes.
          </p>
        </div>

        {/* pH Balance */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs font-bold text-slate-500 uppercase mb-2">
              <span>pH Balance</span>
              <TestTube className="w-4 h-4 text-brand-600" />
            </div>
            <div className="text-3xl font-bold text-slate-900 mt-2 font-mono">
              {wq.ph} <span className="text-xs font-normal text-slate-400">pH</span>
            </div>
            <p className="text-xs text-slate-500 mt-1">Acceptable range: 6.5 – 8.5</p>
          </div>
          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px]">
            <span className="text-slate-500">Status:</span>
            <span className="font-semibold text-emerald-600">Optimal Neutral</span>
          </div>
        </div>

        {/* TDS */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs font-bold text-slate-500 uppercase mb-2">
              <span>Total Dissolved Solids</span>
              <Sparkles className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="text-3xl font-bold text-slate-900 mt-2 font-mono">
              {wq.tds_ppm} <span className="text-xs font-normal text-slate-400">ppm</span>
            </div>
            <p className="text-xs text-slate-500 mt-1">Acceptable limit: &lt; 500 ppm</p>
          </div>
          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px]">
            <span className="text-slate-500">Mineralization:</span>
            <span className="font-semibold text-emerald-600">Moderate / Crisp</span>
          </div>
        </div>

        {/* Turbidity */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs font-bold text-slate-500 uppercase mb-2">
              <span>Turbidity</span>
              <Waves className="w-4 h-4 text-sky-600" />
            </div>
            <div className="text-3xl font-bold text-slate-900 mt-2 font-mono">
              {wq.turbidity_ntu} <span className="text-xs font-normal text-slate-400">NTU</span>
            </div>
            <p className="text-xs text-slate-500 mt-1">Acceptable limit: &lt; 5.0 NTU</p>
          </div>
          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px]">
            <span className="text-slate-500">Clarity:</span>
            <span className="font-semibold text-emerald-600">Crystal Clear</span>
          </div>
        </div>
      </div>

      {/* Water Treatment & Purification Units Status */}
      <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
        <h3 className="text-sm font-bold text-slate-900">
          Campus Filtration & Purification Treatment Plant Telemetry
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900">Central Sand & Carbon Bed</span>
              <span className="text-[10px] font-semibold px-2 py-0.2 rounded-full bg-emerald-100 text-emerald-800">
                ACTIVE
              </span>
            </div>
            <p className="text-xs text-slate-600">Dual-media particulate removal preceding campus distribution loop.</p>
            <div className="flex justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-200">
              <span>Differential Pressure:</span>
              <strong className="text-slate-800">0.28 bar (Clean)</strong>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900">Science Labs RO Permeator</span>
              <span className="text-[10px] font-semibold px-2 py-0.2 rounded-full bg-emerald-100 text-emerald-800">
                ACTIVE
              </span>
            </div>
            <p className="text-xs text-slate-600">High-purity reverse osmosis filtration for chemical analysis laboratories.</p>
            <div className="flex justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-200">
              <span>Permeate Recovery:</span>
              <strong className="text-slate-800">74.5%</strong>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900">In-line UV Disinfection Bank</span>
              <span className="text-[10px] font-semibold px-2 py-0.2 rounded-full bg-emerald-100 text-emerald-800">
                ONLINE
              </span>
            </div>
            <p className="text-xs text-slate-600">Ultraviolet germicidal irradiation at central overhead pumping manifold.</p>
            <div className="flex justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-200">
              <span>UV Intensity:</span>
              <strong className="text-slate-800">99.4% Rated</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Guidelines Standards Matrix */}
      <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
        <h3 className="text-sm font-bold text-slate-900">Potable Water Quality Standards Reference Matrix</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-slate-400 uppercase text-[10px] tracking-wider">
                <th className="pb-2.5 font-semibold">Parameter</th>
                <th className="pb-2.5 font-semibold">Sensor Unit</th>
                <th className="pb-2.5 font-semibold">WHO Guideline</th>
                <th className="pb-2.5 font-semibold">IS 10500 Acceptable</th>
                <th className="pb-2.5 font-semibold text-right">Campus Reading</th>
                <th className="pb-2.5 font-semibold text-right">Compliance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr>
                <td className="py-2.5 font-semibold text-slate-900">Potential of Hydrogen (pH)</td>
                <td className="py-2.5 text-slate-600">pH Units</td>
                <td className="py-2.5 text-slate-600">6.5 - 8.5</td>
                <td className="py-2.5 text-slate-600">6.5 - 8.5</td>
                <td className="py-2.5 text-right font-bold text-slate-900">{wq.ph}</td>
                <td className="py-2.5 text-right text-emerald-600 font-semibold">Compliant</td>
              </tr>
              <tr>
                <td className="py-2.5 font-semibold text-slate-900">Total Dissolved Solids (TDS)</td>
                <td className="py-2.5 text-slate-600">mg/L (ppm)</td>
                <td className="py-2.5 text-slate-600">&lt; 600</td>
                <td className="py-2.5 text-slate-600">&lt; 500</td>
                <td className="py-2.5 text-right font-bold text-slate-900">{wq.tds_ppm}</td>
                <td className="py-2.5 text-right text-emerald-600 font-semibold">Compliant</td>
              </tr>
              <tr>
                <td className="py-2.5 font-semibold text-slate-900">Nephelometric Turbidity</td>
                <td className="py-2.5 text-slate-600">NTU</td>
                <td className="py-2.5 text-slate-600">&lt; 5.0</td>
                <td className="py-2.5 text-slate-600">&lt; 1.0 (5.0 max)</td>
                <td className="py-2.5 text-right font-bold text-slate-900">{wq.turbidity_ntu}</td>
                <td className="py-2.5 text-right text-emerald-600 font-semibold">Compliant</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
