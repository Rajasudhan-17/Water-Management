import React, { useState, useEffect } from 'react';
import {
  Leaf,
  CloudRain,
  Recycle,
  TrendingDown,
  Sparkles,
  Award,
  Calculator,
  Info,
  Lightbulb,
} from 'lucide-react';
import { apiClient } from '@/services/apiClient';

export const ConservationPage: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Custom Rainwater Calculator inputs
  const [roofArea, setRoofArea] = useState<number>(14500);
  const [rainfall, setRainfall] = useState<number>(950);
  const [customCalcResult, setCustomCalcResult] = useState<any>(null);
  const [calcLoading, setCalcLoading] = useState(false);

  const fetchConservationData = async () => {
    try {
      setLoading(true);
      const res = await apiClient.get('/conservation/dashboard');
      setData(res.data);
    } catch (e) {
      console.error('Failed to load conservation metrics:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConservationData();
  }, []);

  const handleCustomRainwaterCalculate = async () => {
    setCalcLoading(true);
    try {
      const res = await apiClient.post('/conservation/calculate-rainwater', {
        roof_area_sqm: Number(roofArea),
        rainfall_mm: Number(rainfall),
        runoff_coefficient: 0.85,
        filter_efficiency: 0.90,
      });
      setCustomCalcResult(res.data);
    } catch (e) {
      console.warn('Calculation error:', e);
    } finally {
      setCalcLoading(false);
    }
  };

  if (loading && !data) {
    return (
      <div className="p-12 text-center text-xs text-slate-400 bg-white rounded-2xl border border-slate-200">
        Loading campus conservation & sustainability telemetry...
      </div>
    );
  }

  const baseline = data?.baseline;
  const forecast = data?.forecast;
  const budget = data?.budget;
  const rainwater = data?.rainwater_harvesting;
  const greywater = data?.greywater_reuse;
  const financials = data?.financials;
  const comparisons = data?.block_comparisons || [];
  const recommendations = data?.recommendations || [];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="p-1.5 rounded-lg bg-eco-50 text-eco-600">
              <Leaf className="w-5 h-5" />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Water Conservation & Demand Forecasting
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500">
            Measured baseline savings, next-day demand prediction, rainwater harvesting yields, and tiered tariffs.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-eco-50 text-eco-700 border border-eco-200 flex items-center gap-1.5 shadow-2xs">
            <Award className="w-3.5 h-3.5" />
            ISO 14046 Water Stewardship Benchmark
          </span>
        </div>
      </div>

      {/* Top Cards: Baseline Savings & Next-Day Demand Forecast */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Baseline Savings Card */}
        <div className="p-5 rounded-2xl bg-gradient-to-br from-emerald-900 to-slate-900 text-white shadow-md space-y-4">
          <div className="flex items-center justify-between border-b border-emerald-800/60 pb-3">
            <div className="flex items-center gap-2">
              <TrendingDown className="w-5 h-5 text-emerald-400" />
              <h3 className="text-sm font-bold tracking-wide">Measured Conservation Savings</h3>
            </div>
            <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              Measured vs Baseline
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-[11px] text-slate-300">Historical Audit Baseline:</p>
              <p className="text-xl font-bold text-slate-100">{baseline?.historical_daily_m3} m³/day</p>
            </div>
            <div>
              <p className="text-[11px] text-slate-300">Current Measured Draw:</p>
              <p className="text-xl font-bold text-emerald-300">{baseline?.measured_daily_avg_m3} m³/day</p>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-white/10 backdrop-blur-xs flex items-center justify-between text-xs">
            <div>
              <span className="text-emerald-300 font-bold text-base">
                -{baseline?.savings_percentage}%
              </span>
              <span className="text-slate-300 text-[11px] ml-1.5">
                ({baseline?.daily_savings_m3} m³ saved daily)
              </span>
            </div>
            <span className="text-emerald-300 font-semibold text-[11px]">
              ${financials?.monthly_savings_achieved?.toLocaleString()} / mo saved
            </span>
          </div>
          <p className="text-[10px] text-slate-400 leading-tight">
            * {baseline?.notes}
          </p>
        </div>

        {/* Forecast Card */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-brand-600" />
              <h3 className="text-sm font-bold text-slate-900">Next-Day Demand Forecast</h3>
            </div>
            <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-brand-50 text-brand-700 border border-brand-200">
              Rolling Model
            </span>
          </div>

          <div className="space-y-2">
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-slate-900">
                {forecast?.next_day_demand_m3}
              </span>
              <span className="text-sm font-semibold text-slate-400">m³ projected demand</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              {forecast?.explanation}
            </p>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between text-xs">
            <span className="text-slate-500 font-medium">Model Confidence:</span>
            <span className="font-semibold text-slate-800">{forecast?.confidence_level}</span>
          </div>

          <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
            <Info className="w-3.5 h-3.5" />
            <span>Clearly distinguished from real-time meter readings.</span>
          </div>
        </div>
      </div>

      {/* Water Budgets Row */}
      <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
        <h3 className="text-sm font-bold text-slate-900">Campus Water Budgets & Target Adherence</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Monthly Budget */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700">Monthly Campus Budget</span>
              <span className="font-bold text-slate-900">{budget?.monthly?.used_pct}% Consumed</span>
            </div>
            <div className="w-full h-3 bg-slate-200 rounded-full overflow-hidden">
              <div
                style={{ width: `${Math.min(100, budget?.monthly?.used_pct || 0)}%` }}
                className={`h-full rounded-full ${
                  (budget?.monthly?.used_pct || 0) > 90 ? 'bg-amber-500' : 'bg-brand-500'
                }`}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
              <span>Used: {budget?.monthly?.consumed_m3?.toLocaleString()} m³</span>
              <span>Target: {budget?.monthly?.target_m3?.toLocaleString()} m³</span>
            </div>
          </div>

          {/* Daily Budget */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700">Daily Average Target</span>
              <span className="font-bold text-slate-900">{budget?.daily?.used_pct}% of Target</span>
            </div>
            <div className="w-full h-3 bg-slate-200 rounded-full overflow-hidden">
              <div
                style={{ width: `${Math.min(100, budget?.daily?.used_pct || 0)}%` }}
                className="h-full bg-emerald-500 rounded-full"
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
              <span>Actual: {budget?.daily?.actual_m3} m³</span>
              <span>Daily Target: {budget?.daily?.target_m3} m³</span>
            </div>
          </div>
        </div>
      </div>

      {/* Rainwater Harvesting & Greywater Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Interactive Rainwater Harvesting Calculator */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <CloudRain className="w-5 h-5 text-blue-600" />
              <h3 className="text-sm font-bold text-slate-900">Rainwater Harvesting Calculator</h3>
            </div>
            <span className="text-[11px] font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-200">
              Interactive
            </span>
          </div>

          <p className="text-xs text-slate-500">
            Formula: Annual Catchment = Roof Area (m²) × Rainfall (mm) × Runoff Coeff (0.85) × Filter Eff (0.90).
          </p>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <label className="text-[11px] font-semibold text-slate-700 block mb-1">Roof Catchment (m²)</label>
              <input
                type="number"
                value={roofArea}
                onChange={(e) => setRoofArea(Number(e.target.value))}
                className="w-full p-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-xs"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-700 block mb-1">Annual Rainfall (mm)</label>
              <input
                type="number"
                value={rainfall}
                onChange={(e) => setRainfall(Number(e.target.value))}
                className="w-full p-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-xs"
              />
            </div>
          </div>

          <button
            disabled={calcLoading}
            onClick={handleCustomRainwaterCalculate}
            className="w-full py-2 text-xs font-semibold rounded-xl bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition-colors flex items-center justify-center gap-1.5"
          >
            <Calculator className="w-3.5 h-3.5" />
            {calcLoading ? 'Calculating...' : 'Recalculate Potential Yield'}
          </button>

          {/* Results display */}
          <div className="p-3.5 rounded-xl bg-blue-50/60 border border-blue-200/80 space-y-1.5 text-xs text-blue-900">
            <div className="flex justify-between">
              <span>Potential Annual Harvest:</span>
              <strong className="text-sm font-bold">
                {(customCalcResult?.harvest_m3 || rainwater?.potential_annual_harvest_m3)?.toLocaleString()} m³
              </strong>
            </div>
            <div className="flex justify-between text-[11px] text-blue-700">
              <span>Volume in Liters:</span>
              <span>
                {((customCalcResult?.harvest_liters || rainwater?.potential_annual_harvest_liters))?.toLocaleString()} L
              </span>
            </div>
            <div className="flex justify-between text-[11px] text-blue-800 font-semibold pt-1 border-t border-blue-200/60">
              <span>Estimated Cost Offset:</span>
              <span>
                ${(customCalcResult?.estimated_savings_usd || rainwater?.potential_cost_savings_usd)?.toLocaleString()} USD / yr
              </span>
            </div>
          </div>
        </div>

        {/* Greywater Reuse & Tiered Tariffs */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <Recycle className="w-5 h-5 text-emerald-600" />
              <h3 className="text-sm font-bold text-slate-900">Greywater Reuse & Utility Tariffs</h3>
            </div>
            <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
              Circularity
            </span>
          </div>

          {/* Greywater Metrics */}
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-800">Campus STP Recycling Rate</span>
              <span className="font-bold text-emerald-600 text-sm">{greywater?.reuse_percentage}%</span>
            </div>
            <div className="flex justify-between text-[11px] text-slate-500">
              <span>Capacity: {greywater?.treatment_capacity_lpd?.toLocaleString()} LPD</span>
              <span>Reused: {greywater?.current_reused_lpd?.toLocaleString()} LPD</span>
            </div>
            <p className="text-[11px] text-slate-600 italic">
              Uses: {greywater?.applications}
            </p>
          </div>

          {/* Tariff Tiers */}
          <div className="space-y-1.5 text-xs">
            <span className="font-semibold text-slate-700 block">Municipal Water Tariff Structure:</span>
            <div className="grid grid-cols-3 gap-2 text-center text-[11px]">
              {financials?.tariff_tiers?.map((t: any, i: number) => (
                <div key={i} className="p-2 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="font-semibold text-slate-900">{t.name}</div>
                  <div className="text-slate-500 text-[10px]">{t.range}</div>
                  <div className="font-bold text-brand-600 mt-0.5">${t.rate_per_kl}/kL</div>
                </div>
              ))}
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-900 text-white flex items-center justify-between text-xs">
            <div>
              <p className="text-[10px] text-slate-400">Projected Monthly Bill:</p>
              <p className="font-bold text-base">${financials?.estimated_monthly_bill?.toLocaleString()} USD</p>
            </div>
            <div className="text-right">
              <p className="text-[10px] text-emerald-400">Monthly Conservation Savings:</p>
              <p className="font-bold text-base text-emerald-400">-${financials?.monthly_savings_achieved?.toLocaleString()} USD</p>
            </div>
          </div>
        </div>
      </div>

      {/* Block Conservation Comparison Table */}
      <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Block-wise Efficiency Benchmarks</h3>
            <p className="text-xs text-slate-500">
              Compared against institutional design guideline (110 Liters/occupant/day).
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-slate-400 uppercase text-[10px] tracking-wider">
                <th className="pb-2.5 font-semibold">Block</th>
                <th className="pb-2.5 font-semibold">Occupancy</th>
                <th className="pb-2.5 font-semibold text-right">Actual Draw (m³)</th>
                <th className="pb-2.5 font-semibold text-right">Target Benchmark (m³)</th>
                <th className="pb-2.5 font-semibold text-right">Variance (%)</th>
                <th className="pb-2.5 font-semibold text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {comparisons.map((b: any) => (
                <tr key={b.block_id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-2.5 font-semibold text-slate-900">
                    {b.block_name}
                    <span className="block text-[10px] font-normal font-mono text-slate-400">{b.code}</span>
                  </td>
                  <td className="py-2.5 text-slate-600">{b.occupancy}</td>
                  <td className="py-2.5 text-right font-bold text-slate-900">{b.actual_m3}</td>
                  <td className="py-2.5 text-right text-slate-500">{b.target_m3}</td>
                  <td className={`py-2.5 text-right font-bold ${
                    b.variance_pct >= 0 ? 'text-emerald-600' : 'text-amber-600'
                  }`}>
                    {b.variance_pct > 0 ? `+${b.variance_pct}` : b.variance_pct}%
                  </td>
                  <td className="py-2.5 text-right">
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                      b.efficiency_score === 'High'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}>
                      {b.efficiency_score}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recommendations Cards */}
      <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <Lightbulb className="w-5 h-5 text-amber-500" />
          <h3 className="text-sm font-bold text-slate-900">Actionable Conservation Interventions</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {recommendations.map((rec: any) => (
            <div key={rec.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2 flex flex-col justify-between">
              <div className="space-y-1">
                <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase ${
                  rec.priority === 'HIGH' ? 'bg-rose-100 text-rose-800' : 'bg-blue-100 text-blue-800'
                }`}>
                  {rec.priority} Priority
                </span>
                <h4 className="text-xs font-bold text-slate-900 pt-1">{rec.title}</h4>
                <p className="text-[11px] text-slate-600 leading-relaxed">{rec.details}</p>
              </div>

              <div className="pt-2 border-t border-slate-200 text-[11px] flex items-center justify-between font-semibold">
                <span className="text-emerald-700">+{rec.potential_savings_m3_month} m³/mo</span>
                <span className="text-slate-500 font-normal">Payback: {rec.estimated_payback_months} mo</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
