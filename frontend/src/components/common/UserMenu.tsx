import React, { useState, useRef, useEffect } from 'react';
import { Settings, ChevronDown, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth, UserRole } from '@/context/AuthContext';

export const UserMenu: React.FC = () => {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const { user, role, switchRole, isLoading } = useAuth();

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const roles: { id: UserRole; title: string; subtitle: string; badge: string; color: string }[] = [
    {
      id: 'admin',
      title: 'Institution Administrator',
      subtitle: 'Full campus control & config',
      badge: 'Admin',
      color: 'bg-purple-100 text-purple-700 border-purple-200',
    },
    {
      id: 'maintenance',
      title: 'Maintenance Staff',
      subtitle: 'Pumps, alerts & work orders',
      badge: 'Staff',
      color: 'bg-blue-100 text-blue-700 border-blue-200',
    },
    {
      id: 'viewer',
      title: 'Read-Only Viewer',
      subtitle: 'Audit & monitoring only',
      badge: 'Viewer',
      color: 'bg-slate-100 text-slate-700 border-slate-200',
    },
  ];

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 p-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors focus:outline-none focus:ring-2 focus:ring-brand-500/20"
        title="Switch user persona & test Role-Based Access Control"
      >
        <div className={`w-7 h-7 rounded-lg text-white flex items-center justify-center font-bold text-xs shadow-sm ${
          role === 'admin' ? 'bg-purple-600' : role === 'maintenance' ? 'bg-brand-600' : 'bg-slate-600'
        }`}>
          {role === 'admin' ? 'AD' : role === 'maintenance' ? 'MS' : 'RO'}
        </div>
        <div className="hidden md:flex flex-col text-left leading-tight pr-1">
          <span className="text-xs font-semibold text-slate-800 truncate max-w-[140px]">
            {user?.full_name || 'Administrator'}
          </span>
          <span className="text-[10px] text-slate-500 capitalize flex items-center gap-1">
            <span className={`w-1.5 h-1.5 rounded-full ${role === 'admin' ? 'bg-purple-500' : role === 'maintenance' ? 'bg-brand-500' : 'bg-slate-400'}`} />
            {role} Persona
          </span>
        </div>
        <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-72 rounded-2xl bg-white border border-slate-200 shadow-xl p-2 z-50 animate-in fade-in zoom-in-95 duration-150">
          <div className="px-3 py-2 border-b border-slate-100">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-0.5">
              Active Session (RBAC Demo)
            </p>
            <p className="text-xs font-semibold text-slate-900 truncate">
              {user?.full_name}
            </p>
            <p className="text-[11px] text-slate-500 truncate">
              {user?.email}
            </p>
          </div>

          <div className="py-2">
            <p className="px-3 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Switch Persona to Test Permissions:
            </p>
            <div className="space-y-1">
              {roles.map((r) => {
                const active = role === r.id;
                return (
                  <button
                    key={r.id}
                    disabled={isLoading}
                    onClick={() => {
                      switchRole(r.id);
                      setOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 text-left rounded-xl text-xs transition-all ${
                      active
                        ? 'bg-brand-50 text-brand-900 font-semibold ring-1 ring-brand-300'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-medium text-slate-900">{r.title}</span>
                        <span className={`text-[9px] px-1.5 py-0.2 rounded border font-semibold ${r.color}`}>
                          {r.badge}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-500 leading-tight mt-0.5">{r.subtitle}</p>
                    </div>
                    {active && <CheckCircle2 className="w-4 h-4 text-brand-600 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 flex items-center justify-between px-2 text-[11px]">
            <Link
              to="/settings"
              onClick={() => setOpen(false)}
              className="text-slate-600 hover:text-brand-600 flex items-center gap-1 py-1"
            >
              <Settings className="w-3.5 h-3.5" />
              Settings
            </Link>
            <span className="text-slate-400 text-[10px]">
              {role === 'viewer' ? '🔒 Read-only' : '⚡ Write-enabled'}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
