import React, { useState, useRef, useEffect } from 'react';
import { Activity, CheckCircle2, AlertTriangle, XCircle, RefreshCw, Server, Database, Clock } from 'lucide-react';
import { useHealth } from '@/hooks/useHealth';

export const ConnectionBadge: React.FC = () => {
  const { health, loading, isOnline, isDegraded, refetch, lastChecked } = useHealth(10000);
  const [isOpen, setIsOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);

  // Close popover when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (popoverRef.current && !popoverRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleManualPing = async () => {
    setIsRefreshing(true);
    await refetch();
    setTimeout(() => setIsRefreshing(false), 400);
  };

  const getStatusColor = () => {
    if (loading && !health) return 'bg-slate-100 text-slate-700 border-slate-300';
    if (isOnline) return 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100';
    if (isDegraded) return 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100';
    return 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100';
  };

  const getStatusIndicator = () => {
    if (loading && !health) return <span className="w-2 h-2 rounded-full bg-slate-400 animate-pulse" />;
    if (isOnline) {
      return (
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
        </span>
      );
    }
    if (isDegraded) {
      return <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />;
    }
    return <span className="w-2 h-2 rounded-full bg-rose-500" />;
  };

  const getStatusText = () => {
    if (loading && !health) return 'Connecting...';
    if (isOnline) return 'Backend Online';
    if (isDegraded) return 'DB Degraded';
    return 'Backend Offline';
  };

  return (
    <div className="relative" ref={popoverRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-2 px-2.5 py-1 text-xs font-medium rounded-full border transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-brand-500/30 ${getStatusColor()}`}
        aria-label="Backend Connection Status"
        title="Click to view backend health diagnostics"
      >
        {getStatusIndicator()}
        <span className="font-semibold">{getStatusText()}</span>
        {health?.latency_ms !== undefined && health.latency_ms > 0 && (
          <span className="text-[10px] text-slate-500 font-mono hidden sm:inline">
            {health.latency_ms}ms
          </span>
        )}
      </button>

      {/* Diagnostics Popover */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 rounded-xl bg-white p-4 shadow-xl border border-slate-200 z-50 animate-in fade-in zoom-in-95 duration-150">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-brand-600" />
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                System Diagnostics
              </h4>
            </div>
            <button
              onClick={handleManualPing}
              disabled={isRefreshing}
              className="p-1 rounded-md text-slate-500 hover:text-brand-600 hover:bg-slate-100 transition-colors"
              title="Ping backend endpoint now"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-brand-600' : ''}`} />
            </button>
          </div>

          <div className="mt-3 space-y-2.5 text-xs">
            <div className="flex items-center justify-between py-1 px-2 rounded-lg bg-slate-50">
              <span className="text-slate-600 flex items-center gap-1.5">
                <Server className="w-3.5 h-3.5 text-slate-400" />
                API Gateway (/api/v1)
              </span>
              <span className="font-semibold flex items-center gap-1">
                {isOnline ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                ) : isDegraded ? (
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                ) : (
                  <XCircle className="w-3.5 h-3.5 text-rose-600" />
                )}
                {health?.status || 'unreachable'}
              </span>
            </div>

            <div className="flex items-center justify-between py-1 px-2 rounded-lg bg-slate-50">
              <span className="text-slate-600 flex items-center gap-1.5">
                <Database className="w-3.5 h-3.5 text-slate-400" />
                PostgreSQL Pool
              </span>
              <span className={`font-semibold ${health?.database_connected ? 'text-emerald-600' : 'text-amber-600'}`}>
                {health?.database_connected ? 'Connected' : 'Standby / Local'}
              </span>
            </div>

            <div className="flex items-center justify-between py-1 px-2 rounded-lg bg-slate-50">
              <span className="text-slate-600 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                Uptime
              </span>
              <span className="font-mono text-slate-700">
                {health ? `${Math.floor(health.uptime_seconds)}s` : '—'}
              </span>
            </div>

            <div className="flex items-center justify-between py-1 px-2 rounded-lg bg-slate-50">
              <span className="text-slate-600">Environment</span>
              <span className="font-mono text-slate-700 uppercase text-[11px] px-1.5 py-0.5 rounded bg-slate-200">
                {health?.environment || 'unknown'}
              </span>
            </div>
          </div>

          <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
            <span>Last probed:</span>
            <span>{lastChecked ? lastChecked.toLocaleTimeString() : 'Never'}</span>
          </div>
        </div>
      )}
    </div>
  );
};
