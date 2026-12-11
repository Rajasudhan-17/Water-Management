import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Map,
  Building2,
  Radio,
  BarChart3,
  AlertTriangle,
  Droplets,
  Zap,
  Leaf,
  FileText,
  Settings,
  ChevronRight,
  ShieldCheck,
  FlaskConical,
} from 'lucide-react';
import { BrandLogo } from '@/components/common/BrandLogo';
import { NavItem } from '@/types/navigation';

export const NAVIGATION_ITEMS: NavItem[] = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard },
  { name: 'Campus Map', href: '/map', icon: Map },
  { name: 'Buildings & Tanks', href: '/buildings', icon: Building2 },
  { name: 'Live Monitoring', href: '/monitoring', icon: Radio, badge: 'Live', badgeVariant: 'success' },
  { name: 'Analytics', href: '/analytics', icon: BarChart3 },
  { name: 'Alerts', href: '/alerts', icon: AlertTriangle, badge: '3', badgeVariant: 'danger' },
  { name: 'Water Quality', href: '/water-quality', icon: Droplets },
  { name: 'Pump Control', href: '/pumps', icon: Zap },
  { name: 'Scenario Manager', href: '/scenarios', icon: FlaskConical, badge: 'Sim', badgeVariant: 'warning' },
  { name: 'Conservation', href: '/conservation', icon: Leaf },
  { name: 'Reports', href: '/reports', icon: FileText },
  { name: 'Settings', href: '/settings', icon: Settings },
];

interface SidebarProps {
  onNavClick?: () => void;
  className?: string;
}

export const Sidebar: React.FC<SidebarProps> = ({ onNavClick, className = '' }) => {
  return (
    <aside
      className={`flex flex-col w-64 bg-white border-r border-slate-200 h-full select-none ${className}`}
    >
      {/* Brand Header */}
      <div className="flex items-center justify-between h-16 px-4 border-b border-slate-200 shrink-0">
        <BrandLogo />
      </div>

      {/* Navigation List */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
          Campus Operations
        </div>

        {NAVIGATION_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.href}
              to={item.href}
              end={item.href === '/'}
              onClick={onNavClick}
              className={({ isActive }) =>
                `group flex items-center justify-between px-3 py-2.5 text-xs font-medium rounded-xl transition-all duration-150 ${
                  isActive
                    ? 'bg-brand-50 text-brand-900 font-semibold shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <div className="flex items-center gap-3">
                    <div
                      className={`p-1.5 rounded-lg transition-colors ${
                        isActive
                          ? 'bg-brand-600 text-white'
                          : 'text-slate-400 group-hover:text-brand-600 group-hover:bg-brand-50'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <span>{item.name}</span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {item.badge && (
                      <span
                        className={`text-[10px] font-semibold px-1.5 py-0.2 rounded-full ${
                          item.badgeVariant === 'success'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                    {isActive && (
                      <ChevronRight className="w-3.5 h-3.5 text-brand-600 shrink-0" />
                    )}
                  </div>
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Footer Info Card */}
      <div className="p-3 border-t border-slate-200 shrink-0 bg-slate-50/50">
        <div className="p-3 rounded-xl bg-gradient-to-br from-brand-900 to-slate-900 text-white shadow-sm">
          <div className="flex items-center gap-2 mb-1.5">
            <ShieldCheck className="w-4 h-4 text-eco-400" />
            <span className="text-xs font-semibold tracking-wide">
              Eco-Conservation
            </span>
          </div>
          <p className="text-[11px] text-slate-300 leading-snug">
            Target: 30% reduction in campus water losses across academic blocks.
          </p>
        </div>
      </div>
    </aside>
  );
};
