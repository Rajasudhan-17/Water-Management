import React from 'react';

export const SkeletonCard: React.FC<{ className?: string; height?: string }> = ({
  className = '',
  height = 'h-32',
}) => {
  return (
    <div
      className={`rounded-2xl border border-slate-200 bg-white p-5 animate-pulse ${className}`}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="h-4 bg-slate-200 rounded w-1/3" />
        <div className="w-8 h-8 bg-slate-100 rounded-lg" />
      </div>
      <div className="h-8 bg-slate-200 rounded w-1/2 mb-3" />
      <div className="h-3 bg-slate-100 rounded w-2/3" />
      <div className={`mt-4 bg-slate-50 rounded-xl ${height} w-full`} />
    </div>
  );
};

export const SkeletonKpi: React.FC = () => {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 animate-pulse">
      <div className="flex items-center justify-between mb-3">
        <div className="h-3 bg-slate-200 rounded w-24" />
        <div className="w-7 h-7 bg-slate-100 rounded-lg" />
      </div>
      <div className="h-7 bg-slate-200 rounded w-20 mb-2" />
      <div className="h-2.5 bg-slate-100 rounded w-32" />
    </div>
  );
};
