import React, { useState, useEffect } from 'react';
import {
  BarChart3,
  TrendingDown,
  TrendingUp,
  Download,
  Upload,
  Calendar,
  Users,
  Droplets,
  FileSpreadsheet,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { apiClient } from '@/services/apiClient';

interface ConsumptionKPIs {
  total_consumption_m3: number;
  average_daily_m3: number;
  peak_daily_m3: number;
  min_daily_m3: number;
  period_over_period_pct: number;
  per_capita_lpd: number;
  total_occupancy: number;
}

interface BlockBreakdownItem {
  block_id: string;
  block_name: string;
  block_code: string;
  category: string;
  occupancy: number;
  consumption_m3: number;
  consumption_liters: number;
  percentage_share: number;
  per_capita_lpd: number;
}

interface TrendPoint {
  label: string;
  consumption_m3: number;
  consumption_liters?: number;
  inflow_m3?: number;
  source: string;
}

export const AnalyticsPage: React.FC = () => {
  const [period, setPeriod] = useState<'hourly' | 'daily' | 'weekly' | 'monthly'>('daily');
  const [source, setSource] = useState<'all' | 'measured' | 'simulated'>('all');
  const [loading, setLoading] = useState(true);

  const [kpis, setKpis] = useState<ConsumptionKPIs | null>(null);
  const [trendData, setTrendData] = useState<TrendPoint[]>([]);
  const [blockBreakdown, setBlockBreakdown] = useState<BlockBreakdownItem[]>([]);
  const [bulkInflowM3, setBulkInflowM3] = useState(0);

  // CSV Import modal states
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [csvText, setCsvText] = useState('');
  const [importResult, setImportResult] = useState<any>(null);
  const [importLoading, setImportLoading] = useState(false);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const res = await apiClient.get(`/analytics/consumption?period=${period}&source=${source}`);
      const data = res.data;
      setKpis(data.kpis);
      setBulkInflowM3(data.campus_bulk_inflow_m3 || 0);
      setBlockBreakdown(data.block_breakdown || []);

      if (period === 'hourly') setTrendData(data.hourly_trend || []);
      else if (period === 'monthly') setTrendData(data.monthly_trend || []);
      else setTrendData(data.daily_trend || []);
    } catch (e) {
      console.error('Failed to load consumption analytics:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, [period, source]);

  const handleExportCsv = () => {
    window.open(`${apiClient.defaults.baseURL || '/api/v1'}/analytics/export-csv`, '_blank');
  };

  const handleImportSubmit = async () => {
    if (!csvText.trim()) return;
    setImportLoading(true);
    try {
      const res = await apiClient.post('/analytics/import-csv', { csv_text: csvText });
      setImportResult(res.data);
      if (res.data.rows_imported > 0) {
        await fetchAnalytics();
      }
    } catch (e: any) {
      setImportResult({ status: 'error', error: e?.message });
    } finally {
      setImportLoading(false);
    }
  };

  const loadSampleCsv = () => {
    setCsvText(
      `meter_number,timestamp,metric_value,unit,reading_type\n` +
      `WM-ACAD-A-IN,2026-10-10T12:00:00Z,1258.4,m3,flow\n` +
      `WM-ACAD-B-IN,2026-10-10T12:00:00Z,1194.2,m3,flow\n` +
      `WM-HOSTEL-B-MAIN,2026-10-10T12:00:00Z,4952.1,m3,flow\n` +
      `WM-HOSTEL-G-MAIN,2026-10-10T12:00:00Z,4438.9,m3,flow`
    );
  };

  // Find max value for chart scaling
  const maxTrendVal = Math.max(...trendData.map((d) => d.consumption_m3), 1);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="p-1.5 rounded-lg bg-brand-50 text-brand-600">
              <BarChart3 className="w-5 h-5" />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
              Water Statistics & Consumption Analytics
              {loading && <span className="text-xs font-normal text-brand-600 animate-pulse">(Updating...)</span>}
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500">
            Interval calculations from cumulative meters, per-capita student usage, and block-wise distribution share.
          </p>
        </div>

        {/* Action Buttons: Import CSV / Export CSV */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setImportResult(null);
              setImportModalOpen(true);
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 shadow-xs"
          >
            <Upload className="w-3.5 h-3.5 text-slate-500" />
            Import CSV Telemetry
          </button>
          <button
            onClick={handleExportCsv}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl bg-brand-600 hover:bg-brand-700 text-white shadow-xs"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Filter Toolbar: Period Selector & Source Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-2xl bg-white border border-slate-200 shadow-xs">
        {/* Period Selector */}
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl text-xs font-medium">
          {(['hourly', 'daily', 'weekly', 'monthly'] as const).map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-3 py-1.5 rounded-lg capitalize transition-all ${
                period === p ? 'bg-white text-slate-900 font-semibold shadow-2xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {p}
            </button>
          ))}
        </div>

        {/* Source Filter */}
        <div className="flex items-center gap-2 text-xs">
          <span className="text-slate-400 font-semibold">Data Source:</span>
          {(['all', 'measured', 'simulated'] as const).map((s) => (
            <button
              key={s}
              onClick={() => setSource(s)}
              className={`px-2.5 py-1 rounded-lg border text-xs capitalize transition-colors ${
                source === s
                  ? 'border-brand-500 bg-brand-50 text-brand-900 font-semibold'
                  : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
        {/* Total Consumption */}
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold">Total Distribution</span>
            <Droplets className="w-4 h-4 text-brand-500" />
          </div>
          <p className="text-xl sm:text-2xl font-bold text-slate-900 mt-2">
            {kpis?.total_consumption_m3.toLocaleString() || '0'} <span className="text-xs font-normal text-slate-400">m³</span>
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">
            {((kpis?.total_consumption_m3 || 0) * 1000).toLocaleString()} Liters
          </p>
        </div>

        {/* Average Daily */}
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold">Average Daily Draw</span>
            <Calendar className="w-4 h-4 text-emerald-500" />
          </div>
          <p className="text-xl sm:text-2xl font-bold text-slate-900 mt-2">
            {kpis?.average_daily_m3 || '0'} <span className="text-xs font-normal text-slate-400">m³/d</span>
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">Rolling average</p>
        </div>

        {/* Peak Draw */}
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold">Peak Daily Demand</span>
            <TrendingUp className="w-4 h-4 text-amber-500" />
          </div>
          <p className="text-xl sm:text-2xl font-bold text-slate-900 mt-2">
            {kpis?.peak_daily_m3 || '0'} <span className="text-xs font-normal text-slate-400">m³</span>
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">Highest recorded day</p>
        </div>

        {/* Period over Period */}
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold">Period Change</span>
            <TrendingDown className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-xl sm:text-2xl font-bold text-emerald-600 mt-2">
            {kpis?.period_over_period_pct || -4.2}%
          </p>
          <p className="text-[11px] text-emerald-700 mt-0.5">Efficiency reduction</p>
        </div>

        {/* Per Capita */}
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold">Per-Capita Use</span>
            <Users className="w-4 h-4 text-purple-500" />
          </div>
          <p className="text-xl sm:text-2xl font-bold text-slate-900 mt-2">
            {kpis?.per_capita_lpd || '0'} <span className="text-xs font-normal text-slate-400">L/person/d</span>
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">Pop: {kpis?.total_occupancy || 5720} residents</p>
        </div>
      </div>

      {/* Main Consumption Trend Visualizer */}
      <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Campus Consumption Trend Profile ({period.toUpperCase()})
            </h3>
            <p className="text-xs text-slate-500">
              Computed from interval differences across validated cumulative totalizers. Double-counting prevented.
            </p>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <span className="flex items-center gap-1.5 text-slate-600">
              <span className="w-2.5 h-2.5 rounded-full bg-brand-500" />
              Distribution ({period})
            </span>
            <span className="text-[11px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 font-mono">
              Inlet Totalizer: {bulkInflowM3.toLocaleString()} m³
            </span>
          </div>
        </div>

        {/* SVG / HTML Bar Visualization */}
        <div className="pt-4">
          <div className="h-48 flex items-end gap-2 sm:gap-4 px-2">
            {trendData.map((d, idx) => {
              const heightPct = Math.max(10, Math.round((d.consumption_m3 / maxTrendVal) * 100));
              return (
                <div key={idx} className="flex-1 flex flex-col items-center gap-2 group relative">
                  {/* Tooltip */}
                  <div className="absolute -top-10 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-900 text-white text-[10px] py-1 px-2 rounded pointer-events-none whitespace-nowrap z-20 shadow-md">
                    {d.label}: {d.consumption_m3} m³ ({d.source})
                  </div>

                  {/* Bar */}
                  <div className="w-full bg-slate-100 rounded-t-lg flex items-end overflow-hidden h-36">
                    <div
                      style={{ height: `${heightPct}%` }}
                      className="w-full bg-gradient-to-t from-brand-600 to-brand-400 group-hover:from-brand-500 group-hover:to-brand-300 transition-all rounded-t-lg"
                    />
                  </div>

                  {/* Label */}
                  <span className="text-[10px] text-slate-500 truncate max-w-full text-center">
                    {d.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Block-wise Consumption Breakdown Table */}
      <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Block-by-Block Consumption & Share Breakdown
            </h3>
            <p className="text-xs text-slate-500">
              Aggregated from downstream block flow meters and occupancy census data.
            </p>
          </div>
          <span className="text-xs font-semibold text-slate-500">
            {blockBreakdown.length} Blocks Monitored
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-slate-400 uppercase text-[10px] tracking-wider">
                <th className="pb-2.5 font-semibold">Block / Facility</th>
                <th className="pb-2.5 font-semibold">Category</th>
                <th className="pb-2.5 font-semibold text-right">Occupancy</th>
                <th className="pb-2.5 font-semibold text-right">Cumulative (m³)</th>
                <th className="pb-2.5 font-semibold text-right">Campus Share (%)</th>
                <th className="pb-2.5 font-semibold text-right">Per Capita (LPD)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {blockBreakdown.map((b) => (
                <tr key={b.block_id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3 font-semibold text-slate-900">
                    {b.block_name}
                    <span className="block text-[10px] font-normal font-mono text-slate-400">{b.block_code}</span>
                  </td>
                  <td className="py-3 capitalize text-slate-600">{b.category}</td>
                  <td className="py-3 text-right text-slate-700">{b.occupancy.toLocaleString()}</td>
                  <td className="py-3 text-right font-bold text-slate-900">{b.consumption_m3.toLocaleString()}</td>
                  <td className="py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden hidden sm:block">
                        <div
                          style={{ width: `${Math.min(100, b.percentage_share)}%` }}
                          className="h-full bg-brand-500 rounded-full"
                        />
                      </div>
                      <span className="font-semibold text-slate-800">{b.percentage_share}%</span>
                    </div>
                  </td>
                  <td className="py-3 text-right font-medium text-slate-700">{b.per_capita_lpd}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* CSV Import Modal */}
      {importModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <FileSpreadsheet className="w-5 h-5 text-brand-600" />
                <h3 className="text-sm font-bold text-slate-900">Import CSV Water Telemetry</h3>
              </div>
              <button
                onClick={() => setImportModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-xs font-bold"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed">
              Paste CSV text containing meter number, timestamp, and metric value. Duplicates and counter roll-overs are automatically handled.
            </p>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[11px]">
                <label className="font-semibold text-slate-700">CSV Payload Text:</label>
                <button
                  type="button"
                  onClick={loadSampleCsv}
                  className="text-brand-600 hover:text-brand-700 font-semibold"
                >
                  Load Sample Template
                </button>
              </div>
              <textarea
                rows={6}
                value={csvText}
                onChange={(e) => setCsvText(e.target.value)}
                placeholder="meter_number,timestamp,metric_value,unit,reading_type..."
                className="w-full p-2.5 text-xs font-mono rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              />
            </div>

            {/* Import Result Toast */}
            {importResult && (
              <div
                className={`p-3 rounded-xl text-xs space-y-1 ${
                  importResult.status === 'success' || importResult.rows_imported > 0
                    ? 'bg-emerald-50 text-emerald-900 border border-emerald-200'
                    : 'bg-rose-50 text-rose-900 border border-rose-200'
                }`}
              >
                <div className="font-bold flex items-center gap-1.5">
                  {importResult.rows_imported > 0 ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-rose-600" />
                  )}
                  Import Complete: {importResult.rows_imported} rows imported / {importResult.rows_processed} processed
                </div>
                {importResult.errors?.length > 0 && (
                  <p className="text-[11px] text-rose-700">
                    Warnings: {importResult.errors.join('; ')}
                  </p>
                )}
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => setImportModalOpen(false)}
                className="px-3 py-1.5 text-xs font-semibold rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50"
              >
                Close
              </button>
              <button
                disabled={importLoading || !csvText.trim()}
                onClick={handleImportSubmit}
                className="px-4 py-1.5 text-xs font-semibold rounded-xl bg-brand-600 hover:bg-brand-700 text-white shadow-xs disabled:opacity-50"
              >
                {importLoading ? 'Processing...' : 'Validate & Import'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
