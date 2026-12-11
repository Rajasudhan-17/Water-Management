import React from 'react';
import { Map, Layers, ZoomIn, ZoomOut } from 'lucide-react';
import { EmptyState } from '@/components/common/EmptyState';
import { CAMPUS_BLOCKS } from '@/hooks/useBlockFilter';

export const CampusMapPage: React.FC = () => {
  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-200/80 gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
            Campus Geographic Map & Network Layout
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Spatial distribution map of pipelines, underground sumps, pump houses, and academic buildings.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 font-medium border border-slate-200">
            GIS Coordinates Configured
          </span>
        </div>
      </div>

      <div className="relative rounded-2xl border border-slate-200 bg-white p-6 shadow-sm overflow-hidden min-h-[480px] flex flex-col justify-between">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-brand-50 text-brand-600">
              <Layers className="w-4 h-4" />
            </span>
            <span className="text-xs font-bold uppercase text-slate-800">
              Interactive GIS Map Layer
            </span>
          </div>
          <div className="flex items-center gap-1">
            <button className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600" title="Zoom in">
              <ZoomIn className="w-4 h-4" />
            </button>
            <button className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600" title="Zoom out">
              <ZoomOut className="w-4 h-4" />
            </button>
          </div>
        </div>

        <EmptyState
          icon={Map}
          title="Interactive Campus GIS Awaiting Map Tiles"
          description="Vector tiles and building floor plans will render here. All 4 campus block geolocations (Engineering Block, Science Complex, Residences, Utility Zone) have been recorded in the database schema."
          badge="GIS Map Layer Ready"
          badgeVariant="blue"
          actionLabel="View Buildings & Tanks List"
          onAction={() => window.location.href = '/buildings'}
        />

        <div className="pt-4 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          {CAMPUS_BLOCKS.slice(1, 5).map((block) => (
            <div key={block.id} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/60">
              <div className="font-semibold text-slate-800">{block.name}</div>
              <div className="text-[11px] text-slate-500">{block.tanksCount} Tanks &bull; {block.pumpsCount} Pumps</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
