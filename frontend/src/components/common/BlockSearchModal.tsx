import React, { useState, useEffect, useRef } from 'react';
import { Search, Building2, Droplets, Gauge, X, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { blockService } from '@/services/blockService';
import { Block } from '@/types/inventory';

interface BlockSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const BlockSearchModal: React.FC<BlockSearchModalProps> = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const [blocks, setBlocks] = useState<Block[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
      blockService.listBlocks().then((res) => {
        if (res && res.length > 0) setBlocks(res);
      }).catch(() => {
        // Fallback silently if offline
      });
    } else {
      setQuery('');
    }
  }, [isOpen]);

  // Global keydown handler for Ctrl+K / Cmd+K and Esc
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const filteredBlocks = blocks.filter(
    (b) =>
      b.name.toLowerCase().includes(query.toLowerCase()) ||
      b.code.toLowerCase().includes(query.toLowerCase())
  );

  const handleSelectBlock = (blockId: string) => {
    onClose();
    navigate(`/blocks/${blockId}`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="w-full max-w-xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden animate-in zoom-in-95 duration-150">
        {/* Search Input Bar */}
        <div className="flex items-center px-4 py-3 border-b border-slate-100 gap-3">
          <Search className="w-5 h-5 text-slate-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search campus blocks, tanks, pump rooms (e.g. BLK-A, sumps)..."
            className="w-full text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none bg-transparent"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="p-1 rounded-md text-slate-400 hover:text-slate-600"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <span className="text-[10px] uppercase font-semibold text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200">
            Esc
          </span>
        </div>

        {/* Results / List */}
        <div className="max-h-80 overflow-y-auto p-2 divide-y divide-slate-100">
          <div className="px-3 py-1.5 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
            Campus Infrastructure Blocks
          </div>

          {filteredBlocks.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-500">
              No campus blocks or equipment found matching &ldquo;{query}&rdquo;
            </div>
          ) : (
            filteredBlocks.map((b) => (
              <button
                key={b.id}
                onClick={() => handleSelectBlock(b.id)}
                className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 transition-colors text-left group"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-brand-50 text-brand-600 group-hover:bg-brand-600 group-hover:text-white transition-colors">
                    <Building2 className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-slate-800 flex items-center gap-2">
                      {b.name}
                      <span className="text-[10px] font-mono px-1.5 py-0.2 bg-slate-100 text-slate-600 rounded">
                        {b.code}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 flex items-center gap-3 mt-0.5">
                      <span className="flex items-center gap-1">
                        <Droplets className="w-3 h-3 text-sky-500" />
                        {b.tanks_count} Tanks
                      </span>
                      <span className="flex items-center gap-1">
                        <Gauge className="w-3 h-3 text-emerald-500" />
                        {b.pumps_count} Pumps
                      </span>
                    </div>
                  </div>
                </div>

                <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-brand-600 group-hover:translate-x-0.5 transition-all" />
              </button>
            ))
          )}
        </div>

        <div className="px-4 py-2 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-600">
          <span>Use &uarr; &darr; to navigate</span>
          <span>Press Enter to select</span>
        </div>
      </div>
    </div>
  );
};
