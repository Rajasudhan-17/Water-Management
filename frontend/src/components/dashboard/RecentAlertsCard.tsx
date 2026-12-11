import React from 'react';
import { CheckCircle2, ShieldCheck, ArrowRight, BellOff } from 'lucide-react';
import { Link } from 'react-router-dom';

export const RecentAlertsCard: React.FC = () => {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm flex flex-col justify-between">
      <div className="flex items-center justify-between pb-4 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <span className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600">
            <ShieldCheck className="w-4 h-4" />
          </span>
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
            Critical Alerts & System Alarms
          </h3>
        </div>
        <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
          0 Active
        </span>
      </div>

      {/* Genuine Empty State for Alerts */}
      <div className="py-8 flex flex-col items-center justify-center text-center">
        <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center mb-3">
          <CheckCircle2 className="w-6 h-6 stroke-[1.8]" />
        </div>

        <h4 className="text-sm font-bold text-slate-800">
          All Water Infrastructure Normal
        </h4>

        <p className="text-xs text-slate-500 mt-1 max-w-sm leading-relaxed">
          No overflow risks, severe pressure drops, tank depletion events, or pump motor trip alarms have been recorded across the institution.
        </p>

        <div className="mt-4 flex items-center gap-2 text-[11px] text-slate-400 font-medium">
          <BellOff className="w-3.5 h-3.5" />
          Alarm trigger thresholds configured in Settings
        </div>
      </div>

      <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
        <span className="text-xs text-slate-500">
          Filter: Unresolved incidents
        </span>
        <Link
          to="/alerts"
          className="text-xs font-semibold text-brand-600 hover:text-brand-700 inline-flex items-center gap-1 group"
        >
          View Alert Log
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </Link>
      </div>
    </div>
  );
};
