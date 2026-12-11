import React, { useState, useRef, useEffect } from 'react';
import { School, ChevronDown, Check } from 'lucide-react';

const INSTITUTIONS = [
  { id: 'apex-main', name: 'Apex Institute of Technology', campus: 'Main Academic Campus (Blocks A-D)', active: true },
  { id: 'apex-tech', name: 'Apex Institute of Technology', campus: 'East Engineering & Labs Complex', active: false },
  { id: 'apex-hostel', name: 'Apex Institute of Technology', campus: 'South Residential & Sports Zone', active: false },
];

export const InstitutionSelector: React.FC = () => {
  const [selected, setSelected] = useState(INSTITUTIONS[0]);
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 transition-colors text-left focus:outline-none focus:ring-2 focus:ring-brand-500/20"
        title="Switch Campus or Institution Location"
      >
        <div className="p-1 rounded bg-brand-50 text-brand-600">
          <School className="w-3.5 h-3.5" />
        </div>
        <div className="flex flex-col leading-tight max-w-[170px] sm:max-w-[210px]">
          <span className="text-xs font-semibold text-slate-800 truncate">
            {selected.name}
          </span>
          <span className="text-[10px] text-slate-500 truncate">
            {selected.campus}
          </span>
        </div>
        <ChevronDown className="w-3.5 h-3.5 text-slate-400 ml-1 shrink-0" />
      </button>

      {open && (
        <div className="absolute left-0 mt-1.5 w-72 rounded-xl bg-white border border-slate-200 shadow-xl p-1.5 z-50 animate-in fade-in zoom-in-95 duration-150">
          <div className="px-2.5 py-1.5 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
            Select Campus Zone
          </div>
          {INSTITUTIONS.map((inst) => {
            const isCurrent = inst.id === selected.id;
            return (
              <button
                key={inst.id}
                onClick={() => {
                  setSelected(inst);
                  setOpen(false);
                }}
                className={`w-full flex items-center justify-between p-2 rounded-lg text-left text-xs transition-colors ${
                  isCurrent ? 'bg-brand-50 text-brand-900 font-medium' : 'hover:bg-slate-50 text-slate-700'
                }`}
              >
                <div>
                  <div className="font-semibold">{inst.name}</div>
                  <div className="text-[11px] text-slate-500">{inst.campus}</div>
                </div>
                {isCurrent && <Check className="w-4 h-4 text-brand-600 shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
