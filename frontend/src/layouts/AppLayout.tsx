import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { MobileNavDrawer } from './MobileNavDrawer';
import { useHealth } from '@/hooks/useHealth';
import { AlertCircle, RefreshCw } from 'lucide-react';

export const AppLayout: React.FC = () => {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const { isOnline, isDegraded, refetch } = useHealth(10000);

  return (
    <div className="flex h-screen bg-slate-50 text-slate-900 overflow-hidden font-sans">
      {/* Desktop Persistent Sidebar */}
      <div className="hidden lg:flex shrink-0">
        <Sidebar />
      </div>

      {/* Mobile Drawer */}
      <MobileNavDrawer
        isOpen={mobileNavOpen}
        onClose={() => setMobileNavOpen(false)}
      />

      {/* Main Content Area */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <Topbar onToggleMobileNav={() => setMobileNavOpen(true)} />

        {/* Offline Alert Strip if backend is offline */}
        {!isOnline && (
          <div
            className={`px-4 py-2 text-xs flex items-center justify-between transition-colors ${
              isDegraded
                ? 'bg-amber-500/10 text-amber-900 border-b border-amber-200'
                : 'bg-rose-500/10 text-rose-900 border-b border-rose-200'
            }`}
          >
            <div className="flex items-center gap-2">
              <AlertCircle className={`w-4 h-4 shrink-0 ${isDegraded ? 'text-amber-600' : 'text-rose-600'}`} />
              <span>
                {isDegraded
                  ? 'Database instance is in standby mode. FastAPI service is operational.'
                  : 'FastAPI Backend is currently unreachable. Start the backend with `python -m uvicorn backend.main:app --reload`.'}
              </span>
            </div>
            <button
              onClick={() => refetch()}
              className="font-semibold underline hover:no-underline ml-4 shrink-0 flex items-center gap-1"
            >
              <RefreshCw className="w-3 h-3" />
              Retry Connection
            </button>
          </div>
        )}

        {/* Main Routed Page Content */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 bg-slate-50/60">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
