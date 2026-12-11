import React, { useState } from 'react';
import { Menu, Search, Command } from 'lucide-react';
import { InstitutionSelector } from '@/components/common/InstitutionSelector';
import { ConnectionBadge } from '@/components/common/ConnectionBadge';
import { NotificationsPopover } from '@/components/common/NotificationsPopover';
import { UserMenu } from '@/components/common/UserMenu';
import { BlockSearchModal } from '@/components/common/BlockSearchModal';

interface TopbarProps {
  onToggleMobileNav: () => void;
}

export const Topbar: React.FC<TopbarProps> = ({ onToggleMobileNav }) => {
  const [searchModalOpen, setSearchModalOpen] = useState(false);

  return (
    <>
      <header className="h-16 px-4 sm:px-6 bg-white border-b border-slate-200 flex items-center justify-between gap-3 shrink-0 z-20">
        {/* Left Section: Mobile Menu + Institution Selector */}
        <div className="flex items-center gap-3">
          <button
            onClick={onToggleMobileNav}
            className="p-2 -ml-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 lg:hidden focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            aria-label="Toggle mobile menu"
            title="Toggle mobile menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          <InstitutionSelector />
        </div>

        {/* Center Section: Block Search Bar (Quick Command Trigger) */}
        <div className="hidden md:flex flex-1 max-w-md mx-2">
          <button
            onClick={() => setSearchModalOpen(true)}
            className="w-full flex items-center justify-between px-3.5 py-1.5 text-xs text-slate-400 bg-slate-50 hover:bg-slate-100/80 border border-slate-200 rounded-xl transition-all group"
            title="Search campus blocks and equipment (Ctrl+K)"
          >
            <div className="flex items-center gap-2 text-slate-500 group-hover:text-slate-700">
              <Search className="w-4 h-4 text-slate-400 group-hover:text-brand-600" />
              <span>Search blocks, tanks, pump rooms...</span>
            </div>
            <div className="flex items-center gap-1 font-mono text-[10px] text-slate-400 bg-white px-1.5 py-0.5 rounded border border-slate-200">
              <Command className="w-3 h-3" />
              <span>K</span>
            </div>
          </button>
        </div>

        {/* Right Section: Mobile Search Button + Connection Badge + Notifications + User Menu */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Mobile Search Icon */}
          <button
            onClick={() => setSearchModalOpen(true)}
            className="p-2 rounded-lg text-slate-500 hover:text-slate-700 hover:bg-slate-100 md:hidden"
            aria-label="Open block search"
          >
            <Search className="w-4 h-4" />
          </button>

          {/* Connection Status Pill */}
          <ConnectionBadge />

          <div className="h-5 w-px bg-slate-200 hidden sm:block" />

          {/* Notifications Popover */}
          <NotificationsPopover />

          {/* User Menu */}
          <UserMenu />
        </div>
      </header>

      {/* Block Search Command Palette Modal */}
      <BlockSearchModal
        isOpen={searchModalOpen}
        onClose={() => setSearchModalOpen(false)}
      />
    </>
  );
};
