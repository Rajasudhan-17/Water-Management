import React from 'react';
import { LucideIcon, HelpCircle } from 'lucide-react';

interface KpiCardProps {
  title: string;
  value: string;
  unit?: string;
  subtext: string;
  icon: LucideIcon;
  variant?: 'blue' | 'green' | 'amber' | 'slate';
  status?: 'live' | 'standby' | 'uncalibrated';
  emptyStateHelp?: string;
}

export const KpiCard: React.FC<KpiCardProps> = ({
  title,
  value,
  unit,
  subtext,
  icon: Icon,
  variant = 'blue',
  status = 'standby',
  emptyStateHelp,
}) => {
  const colorMap = {
    blue: {
      bg: 'bg-brand-50/60',
      text: 'text-brand-700',
      border: 'border-brand-200/60',
      iconBg: 'bg-brand-50 text-brand-600',
      pill: 'bg-brand-50 text-brand-700 border-brand-200',
    },
    green: {
      bg: 'bg-eco-50/60',
      text: 'text-eco-700',
      border: 'border-eco-200/60',
      iconBg: 'bg-eco-50 text-eco-600',
      pill: 'bg-eco-50 text-eco-700 border-eco-200',
    },
    amber: {
      bg: 'bg-amber-50/60',
      text: 'text-amber-700',
      border: 'border-amber-200/60',
      iconBg: 'bg-amber-50 text-amber-600',
      pill: 'bg-amber-50 text-amber-700 border-amber-200',
    },
    slate: {
      bg: 'bg-slate-50',
      text: 'text-slate-700',
      border: 'border-slate-200',
      iconBg: 'bg-slate-100 text-slate-600',
      pill: 'bg-slate-100 text-slate-600 border-slate-200',
    },
  }[variant];

  const statusLabel = {
    live: 'Telemetry Active',
    standby: 'Awaiting Stream',
    uncalibrated: 'Uncalibrated',
  }[status];

  return (
    <div
      className={`relative p-5 rounded-2xl bg-white border border-slate-200 shadow-sm hover:shadow-md transition-all duration-200 flex flex-col justify-between`}
    >
      <div>
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            {title}
          </span>
          <div className={`p-2 rounded-xl ${colorMap.iconBg}`}>
            <Icon className="w-4 h-4" />
          </div>
        </div>

        <div className="flex items-baseline gap-1.5 mb-1">
          <span className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 font-sans">
            {value}
          </span>
          {unit && (
            <span className="text-xs font-medium text-slate-500 font-mono">
              {unit}
            </span>
          )}
        </div>
      </div>

      <div className="pt-3 border-t border-slate-100 mt-2 flex items-center justify-between">
        <span className="text-xs text-slate-500 truncate" title={subtext}>
          {subtext}
        </span>
        <div className="flex items-center gap-1">
          <span
            className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${colorMap.pill}`}
          >
            {statusLabel}
          </span>
          {emptyStateHelp && (
            <span title={emptyStateHelp} className="cursor-help text-slate-400 hover:text-slate-600">
              <HelpCircle className="w-3.5 h-3.5" />
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
