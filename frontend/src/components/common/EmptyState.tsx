import React from 'react';
import { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  badge?: string;
  badgeVariant?: 'blue' | 'green' | 'amber' | 'slate';
  actionLabel?: string;
  onAction?: () => void;
  secondaryActionLabel?: string;
  onSecondaryAction?: () => void;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon: Icon,
  title,
  description,
  badge,
  badgeVariant = 'blue',
  actionLabel,
  onAction,
  secondaryActionLabel,
  onSecondaryAction,
  className = '',
}) => {
  const badgeStyles = {
    blue: 'bg-brand-50 text-brand-700 border-brand-200',
    green: 'bg-eco-50 text-eco-700 border-eco-200',
    amber: 'bg-amber-50 text-amber-700 border-amber-200',
    slate: 'bg-slate-100 text-slate-700 border-slate-200',
  }[badgeVariant];

  return (
    <div
      className={`flex flex-col items-center justify-center p-8 sm:p-12 text-center rounded-2xl border border-dashed border-slate-200 bg-gradient-to-b from-white via-slate-50/50 to-slate-100/40 ${className}`}
    >
      <div className="relative mb-4 flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-brand-50 to-slate-100 text-brand-600 border border-brand-100/80 shadow-sm">
        <Icon className="w-7 h-7 stroke-[1.6]" />
        <span className="absolute -top-1 -right-1 w-3 h-3 bg-brand-400 rounded-full border-2 border-white animate-pulse" />
      </div>

      {badge && (
        <span
          className={`inline-flex items-center text-[11px] font-semibold tracking-wide uppercase px-2.5 py-0.5 rounded-full border mb-2.5 ${badgeStyles}`}
        >
          {badge}
        </span>
      )}

      <h3 className="text-base font-semibold text-slate-900 tracking-tight max-w-sm mb-1.5">
        {title}
      </h3>

      <p className="text-sm text-slate-500 max-w-md mb-6 leading-relaxed">
        {description}
      </p>

      {(actionLabel || secondaryActionLabel) && (
        <div className="flex flex-wrap items-center justify-center gap-3">
          {actionLabel && (
            <button
              onClick={onAction}
              className="inline-flex items-center justify-center px-4 py-2 text-xs font-semibold text-white bg-brand-600 hover:bg-brand-700 rounded-lg shadow-sm shadow-brand-500/20 transition-all focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2"
            >
              {actionLabel}
            </button>
          )}

          {secondaryActionLabel && (
            <button
              onClick={onSecondaryAction}
              className="inline-flex items-center justify-center px-4 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded-lg transition-all focus:outline-none focus:ring-2 focus:ring-slate-300"
            >
              {secondaryActionLabel}
            </button>
          )}
        </div>
      )}
    </div>
  );
};
