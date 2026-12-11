import React, { useState, useEffect } from 'react';
import {
  AlertTriangle,
  ShieldAlert,
  CheckCircle2,
  Clock,
  Search,
  Check,
  RotateCcw,
  FlaskConical,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { apiClient } from '@/services/apiClient';
import { useAuth } from '@/context/AuthContext';

interface AlertItem {
  id: string;
  rule_name: string;
  severity: 'CRITICAL' | 'WARNING' | 'INFO';
  title: string;
  message: string;
  source: string;
  evidence: string;
  status: 'ACTIVE' | 'ACKNOWLEDGED' | 'RESOLVED';
  is_suspected: boolean;
  block_name?: string;
  acknowledged_by?: string;
  acknowledged_at?: string;
  resolved_by?: string;
  resolved_at?: string;
  resolution_notes?: string;
  created_at: string;
}

export const AlertsPage: React.FC = () => {
  const { canAcknowledgeAlerts } = useAuth();
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [summary, setSummary] = useState({
    critical_active: 0,
    warning_active: 0,
    acknowledged: 0,
    resolved_total: 0,
    total_active: 0,
  });
  const [filter, setFilter] = useState<'all' | 'ACTIVE' | 'ACKNOWLEDGED' | 'RESOLVED' | 'CRITICAL'>('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  // Modal states
  const [selectedAlert, setSelectedAlert] = useState<AlertItem | null>(null);
  const [resolveModalOpen, setResolveModalOpen] = useState(false);
  const [resolutionNotes, setResolutionNotes] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const fetchAlerts = async () => {
    try {
      setLoading(true);
      const [alertsRes, summaryRes] = await Promise.all([
        apiClient.get('/alerts?limit=100'),
        apiClient.get('/alerts/summary'),
      ]);
      setAlerts(alertsRes.data || []);
      setSummary(summaryRes.data || { critical_active: 0, warning_active: 0, acknowledged: 0, resolved_total: 0, total_active: 0 });
    } catch (e) {
      console.error('Failed to load alerts:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlerts();
  }, []);

  const handleAcknowledge = async (alertId: string) => {
    setActionLoading(true);
    try {
      await apiClient.post(`/alerts/${alertId}/acknowledge`, {
        assigned_to: 'Duty Maintenance Engineer',
        notes: 'Dispatched on-site technician for physical verification.',
      });
      await fetchAlerts();
    } catch (e: any) {
      alert(`Could not acknowledge alert: ${e?.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  const handleResolve = async () => {
    if (!selectedAlert) return;
    setActionLoading(true);
    try {
      await apiClient.post(`/alerts/${selectedAlert.id}/resolve`, {
        resolution_notes: resolutionNotes || 'Investigated on site and repaired.',
        is_confirmed_physical_issue: !selectedAlert.is_suspected,
      });
      setResolveModalOpen(false);
      setSelectedAlert(null);
      setResolutionNotes('');
      await fetchAlerts();
    } catch (e: any) {
      alert(`Could not resolve alert: ${e?.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  // Filter alerts
  const filteredAlerts = alerts.filter((a) => {
    const matchesSearch =
      a.title.toLowerCase().includes(search.toLowerCase()) ||
      a.source.toLowerCase().includes(search.toLowerCase()) ||
      a.rule_name.toLowerCase().includes(search.toLowerCase());

    if (!matchesSearch) return false;

    if (filter === 'all') return true;
    if (filter === 'CRITICAL') return a.severity === 'CRITICAL' && a.status !== 'RESOLVED';
    if (filter === 'ACTIVE') return a.status === 'ACTIVE';
    if (filter === 'ACKNOWLEDGED') return a.status === 'ACKNOWLEDGED';
    if (filter === 'RESOLVED') return a.status === 'RESOLVED';
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Page Title & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="p-1.5 rounded-lg bg-rose-50 text-rose-600">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Campus Water Fault & Alert Center
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500">
            Real-time incident detection, hydraulic anomalies, telemetry faults, and maintenance work orders.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchAlerts}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 shadow-xs"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Refresh
          </button>
          <Link
            to="/scenarios"
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl bg-brand-600 hover:bg-brand-700 text-white shadow-xs"
          >
            <FlaskConical className="w-3.5 h-3.5" />
            Trigger Test Scenarios
          </Link>
        </div>
      </div>

      {/* KPI Severity Counters */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="p-4 rounded-2xl bg-rose-50/50 border border-rose-200">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-rose-800">Critical Active</span>
            <AlertTriangle className="w-4 h-4 text-rose-600" />
          </div>
          <p className="text-2xl font-bold text-rose-900 mt-2">{summary.critical_active}</p>
          <p className="text-[11px] text-rose-600 mt-0.5">Burst, dry-run & overflow</p>
        </div>

        <div className="p-4 rounded-2xl bg-amber-50/50 border border-amber-200">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-amber-800">Warning Active</span>
            <AlertTriangle className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-2xl font-bold text-amber-900 mt-2">{summary.warning_active}</p>
          <p className="text-[11px] text-amber-600 mt-0.5">Leaks, low levels & quality</p>
        </div>

        <div className="p-4 rounded-2xl bg-blue-50/50 border border-blue-200">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-blue-800">Acknowledged</span>
            <Clock className="w-4 h-4 text-blue-600" />
          </div>
          <p className="text-2xl font-bold text-blue-900 mt-2">{summary.acknowledged}</p>
          <p className="text-[11px] text-blue-600 mt-0.5">In maintenance triage</p>
        </div>

        <div className="p-4 rounded-2xl bg-emerald-50/50 border border-emerald-200">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-emerald-800">Resolved Total</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-bold text-emerald-900 mt-2">{summary.resolved_total}</p>
          <p className="text-[11px] text-emerald-600 mt-0.5">Verified & closed</p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-2xl bg-white border border-slate-200 shadow-xs">
        {/* Filter Tabs */}
        <div className="flex items-center gap-1 overflow-x-auto p-1 bg-slate-100 rounded-xl text-xs font-medium">
          {[
            { id: 'all', label: 'All Incidents' },
            { id: 'CRITICAL', label: 'Critical' },
            { id: 'ACTIVE', label: 'Active' },
            { id: 'ACKNOWLEDGED', label: 'Acknowledged' },
            { id: 'RESOLVED', label: 'Resolved' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id as any)}
              className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-all ${
                filter === tab.id
                  ? 'bg-white text-slate-900 font-semibold shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative min-w-[240px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search alerts, blocks, rules..."
            className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20"
          />
        </div>
      </div>

      {/* Alerts Feed */}
      <div className="space-y-3">
        {loading ? (
          <div className="p-8 text-center text-xs text-slate-400 bg-white rounded-2xl border border-slate-200">
            Loading active incident tickets...
          </div>
        ) : filteredAlerts.length === 0 ? (
          <div className="p-10 text-center rounded-2xl bg-white border border-slate-200 space-y-2">
            <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto" />
            <h3 className="text-sm font-bold text-slate-800">No Matching Alerts Found</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              All campus distribution loops, pumps, and storage reservoirs are operating within designated parameters.
            </p>
          </div>
        ) : (
          filteredAlerts.map((alert) => {
            const isCritical = alert.severity === 'CRITICAL';
            const isResolved = alert.status === 'RESOLVED';
            const isAck = alert.status === 'ACKNOWLEDGED';

            return (
              <div
                key={alert.id}
                className={`p-4 rounded-2xl border transition-all ${
                  isResolved
                    ? 'border-slate-200 bg-slate-50/50 opacity-80'
                    : isCritical
                    ? 'border-rose-200 bg-rose-50/20 shadow-xs'
                    : 'border-slate-200 bg-white shadow-xs'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1.5 flex-1">
                    {/* Badges line */}
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                          isCritical
                            ? 'bg-rose-100 text-rose-800'
                            : alert.severity === 'WARNING'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-blue-100 text-blue-800'
                        }`}
                      >
                        {alert.severity}
                      </span>

                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                          isResolved
                            ? 'bg-emerald-100 text-emerald-800'
                            : isAck
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-slate-100 text-slate-800'
                        }`}
                      >
                        Status: {alert.status}
                      </span>

                      {/* Suspected vs Confirmed Badge */}
                      <span
                        className={`text-[10px] font-medium px-2 py-0.5 rounded-full border ${
                          alert.is_suspected
                            ? 'bg-amber-50 text-amber-700 border-amber-200'
                            : 'bg-slate-50 text-slate-700 border-slate-200'
                        }`}
                      >
                        {alert.is_suspected ? '⚠️ Suspected Anomaly' : '🔧 Confirmed Hardware Issue'}
                      </span>

                      <span className="text-[11px] text-slate-400 font-mono">
                        Rule: {alert.rule_name}
                      </span>
                    </div>

                    {/* Title & Message */}
                    <h3 className="text-sm font-bold text-slate-900">{alert.title}</h3>
                    <p className="text-xs text-slate-600 leading-relaxed">{alert.message}</p>

                    {/* Source & Evidence */}
                    <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-500 pt-1">
                      <span>Source: <strong className="text-slate-700">{alert.source}</strong></span>
                      {alert.block_name && <span>Block: <strong className="text-slate-700">{alert.block_name}</strong></span>}
                      <span>Detected: <strong>{new Date(alert.created_at).toLocaleString()}</strong></span>
                    </div>

                    {/* Trigger Evidence JSON snippet */}
                    {alert.evidence && (
                      <div className="p-2 rounded-lg bg-slate-100 text-[11px] font-mono text-slate-700 max-w-xl truncate mt-1">
                        Trigger Metrics: {alert.evidence}
                      </div>
                    )}

                    {/* Audit Notes if Acknowledged / Resolved */}
                    {alert.resolution_notes && (
                      <div className="p-2 rounded-lg bg-emerald-50/70 border border-emerald-100 text-[11px] text-emerald-900 mt-1">
                        <strong>Resolution Trail:</strong> {alert.resolution_notes}
                        {alert.resolved_by && ` (by ${alert.resolved_by})`}
                      </div>
                    )}
                  </div>

                  {/* Actions buttons */}
                  <div className="flex sm:flex-col items-center sm:items-end gap-2 shrink-0 pt-2 sm:pt-0">
                    {!isResolved && !isAck && (
                      <button
                        disabled={actionLoading || !canAcknowledgeAlerts}
                        onClick={() => handleAcknowledge(alert.id)}
                        className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-blue-600 hover:bg-blue-700 text-white shadow-xs disabled:opacity-50"
                      >
                        Acknowledge & Assign
                      </button>
                    )}

                    {!isResolved && (
                      <button
                        disabled={actionLoading || !canAcknowledgeAlerts}
                        onClick={() => {
                          setSelectedAlert(alert);
                          setResolveModalOpen(true);
                        }}
                        className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs disabled:opacity-50"
                      >
                        Resolve Fault
                      </button>
                    )}

                    {isResolved && (
                      <div className="flex items-center gap-1 text-[11px] font-semibold text-emerald-600">
                        <Check className="w-3.5 h-3.5" />
                        Closed
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Resolution Dialog Modal */}
      {resolveModalOpen && selectedAlert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-900">Resolve Incident Ticket</h3>
              <button
                onClick={() => setResolveModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-xs font-bold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-1">
              <p className="text-xs font-semibold text-slate-800">{selectedAlert.title}</p>
              <p className="text-[11px] text-slate-500">Source: {selectedAlert.source}</p>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-slate-700">Resolution Commentary / Actions Taken</label>
              <textarea
                rows={3}
                value={resolutionNotes}
                onChange={(e) => setResolutionNotes(e.target.value)}
                placeholder="e.g. Isolation valve closed, pipe section clamped and pressure tested. Normal baseline restored."
                className="w-full p-2.5 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => setResolveModalOpen(false)}
                className="px-3 py-1.5 text-xs font-semibold rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                disabled={actionLoading}
                onClick={handleResolve}
                className="px-4 py-1.5 text-xs font-semibold rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs disabled:opacity-50"
              >
                {actionLoading ? 'Saving...' : 'Confirm Resolution'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
