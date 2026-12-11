import React, { useState, useEffect } from 'react';
import {
  Server,
  CheckCircle2,
  Users,
  FileText,
  Lock,
  RefreshCw,
} from 'lucide-react';
import { useSystemInfo } from '@/hooks/useSystemInfo';
import { apiClient } from '@/services/apiClient';
import { useAuth } from '@/context/AuthContext';

export const SettingsPage: React.FC = () => {
  const { systemInfo } = useSystemInfo();
  const { role } = useAuth();
  const [users, setUsers] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchUsersAndLogs = async () => {
    setLoading(true);
    try {
      if (role === 'admin') {
        const uRes = await apiClient.get('/auth/users');
        setUsers(uRes.data || []);
      }
      const logRes = await apiClient.get('/auth/audit-logs');
      setAuditLogs(logRes.data || []);
    } catch (e) {
      console.warn('Could not load users or audit logs:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsersAndLogs();
  }, [role]);

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-4 border-b border-slate-200/80 gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
            System Configuration & Security Settings
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Manage institutional parameters, role-based access control, and operations audit trail.
          </p>
        </div>

        <button
          onClick={fetchUsersAndLogs}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 shadow-xs self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      <div className="space-y-6">
        {/* Backend & Deployment Status Panel */}
        <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <Server className="w-4 h-4 text-brand-600" />
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                FastAPI Backend Connection & Runtime Info
              </h3>
            </div>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
              API Version: {systemInfo?.version || '1.0.0'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/60">
              <span className="text-slate-500 block">System Name</span>
              <strong className="text-slate-900 text-sm">{systemInfo?.name || 'Campus Water Management System'}</strong>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/60">
              <span className="text-slate-500 block">Institution Configured</span>
              <strong className="text-slate-900 text-sm">{systemInfo?.institution_name || 'Apex Institute of Technology'}</strong>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/60">
              <span className="text-slate-500 block">MQTT Broker Pipeline</span>
              <span className="font-mono text-slate-800">Mosquitto 2.0 (port 1883) | campus/water/#</span>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/60">
              <span className="text-slate-500 block">Database Dialect</span>
              <span className="font-mono text-slate-800">{systemInfo?.database_backend || 'postgresql+asyncpg'}</span>
            </div>
          </div>

          <div className="pt-2">
            <span className="text-xs font-semibold text-slate-700 block mb-2">Active System Capabilities:</span>
            <div className="flex flex-wrap gap-2">
              {systemInfo?.capabilities?.map((cap) => (
                <span
                  key={cap}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-brand-50 text-brand-800 text-[11px] font-mono border border-brand-200/60"
                >
                  <CheckCircle2 className="w-3 h-3 text-brand-600" />
                  {cap}
                </span>
              )) || <span className="text-xs text-slate-400">Loading capabilities...</span>}
            </div>
          </div>
        </div>

        {/* User Management & RBAC Directory (Admin Access) */}
        <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-purple-600" />
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                Institutional User Registry & Roles
              </h3>
            </div>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-200">
              RBAC Protected
            </span>
          </div>

          {role !== 'admin' ? (
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-500 flex items-center gap-2">
              <Lock className="w-4 h-4 text-slate-400" />
              <span>User account administration is restricted to Institution Administrators. Switch persona to Administrator to view.</span>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-400 uppercase text-[10px] tracking-wider">
                    <th className="pb-2 font-semibold">User</th>
                    <th className="pb-2 font-semibold">Username</th>
                    <th className="pb-2 font-semibold">Assigned Role</th>
                    <th className="pb-2 font-semibold">Block Permissions</th>
                    <th className="pb-2 font-semibold text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {users.map((u) => (
                    <tr key={u.id} className="hover:bg-slate-50">
                      <td className="py-2.5 font-semibold text-slate-900">{u.full_name}</td>
                      <td className="py-2.5 font-mono text-slate-600">{u.username}</td>
                      <td className="py-2.5">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                          u.role === 'admin'
                            ? 'bg-purple-100 text-purple-800'
                            : u.role === 'maintenance'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-slate-100 text-slate-800'
                        }`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="py-2.5 font-mono text-[11px] text-slate-500">{u.assigned_blocks || 'ALL'}</td>
                      <td className="py-2.5 text-right font-semibold text-emerald-600">Active</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Security & Audit Trail */}
        <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-brand-600" />
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                Security & Operations Audit Trail
              </h3>
            </div>
            <span className="text-xs text-slate-400">Recent {auditLogs.length} events</span>
          </div>

          <div className="space-y-2 max-h-56 overflow-y-auto">
            {auditLogs.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-4">No audit events logged yet.</p>
            ) : (
              auditLogs.map((log) => (
                <div key={log.id} className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs flex items-center justify-between">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-800">{log.action}</span>
                      <span className="text-[10px] text-slate-400 font-mono">[{log.resource}]</span>
                    </div>
                    <p className="text-[11px] text-slate-500">{log.details}</p>
                  </div>
                  <div className="text-right text-[10px] text-slate-400 shrink-0 ml-3">
                    <span className="block font-medium text-slate-600">{log.username}</span>
                    <span>{new Date(log.timestamp).toLocaleTimeString()}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
