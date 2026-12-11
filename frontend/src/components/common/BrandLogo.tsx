import React from 'react';
import { Link } from 'react-router-dom';

interface BrandLogoProps {
  collapsed?: boolean;
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ collapsed = false, className = '' }) => {
  return (
    <Link
      to="/"
      className={`flex items-center gap-3 transition-opacity hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 rounded-lg p-1 ${className}`}
      title="Campus Water Management System"
    >
      <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-brand-500 via-brand-600 to-eco-600 shadow-md shadow-brand-500/20 text-white shrink-0">
        <svg
          className="w-6 h-6 transform -rotate-12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Stylized water droplet with internal conservation leaf contour */}
          <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" fill="currentColor" fillOpacity="0.15" />
          <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
          <path d="M12 12a4 4 0 0 0 4 4" stroke="white" strokeWidth="2" strokeLinecap="round" />
        </svg>
        <span className="absolute -bottom-1 -right-1 flex h-3 w-3">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-eco-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-3 w-3 bg-eco-500 border-2 border-white"></span>
        </span>
      </div>

      {!collapsed && (
        <div className="flex flex-col overflow-hidden text-left">
          <span className="text-sm font-bold tracking-tight text-slate-900 flex items-center gap-1.5">
            Campus Water
            <span className="text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-brand-50 text-brand-700 border border-brand-200">
              v1.0
            </span>
          </span>
          <span className="text-xs text-slate-500 font-medium truncate">
            Smart Management System
          </span>
        </div>
      )}
    </Link>
  );
};
