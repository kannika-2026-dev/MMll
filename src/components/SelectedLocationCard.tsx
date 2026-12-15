import React from 'react';
import { ChevronLeft, ChevronRight, RotateCcw, X } from 'lucide-react';
import { MAP_LOCATIONS, MapLocation } from '../data/locations';

interface SelectedLocationCardProps {
  location: MapLocation | null;
  isNight: boolean;
  onSelectLocation: (loc: MapLocation) => void;
  onClose: () => void;
}

export const SelectedLocationCard: React.FC<SelectedLocationCardProps> = ({
  location,
  isNight,
  onSelectLocation,
  onClose,
}) => {
  if (!location) return null;

  const idx = MAP_LOCATIONS.findIndex((l) => l.id === location.id);
  const prevLoc = MAP_LOCATIONS[(idx - 1 + MAP_LOCATIONS.length) % MAP_LOCATIONS.length];
  const nextLoc = MAP_LOCATIONS[(idx + 1) % MAP_LOCATIONS.length];

  return (
    <div
      className={`fixed bottom-4 left-1/2 z-20 w-[min(92vw,28rem)] -translate-x-1/2 rounded-2xl border p-4 shadow-2xl transition-colors duration-300 ${
        isNight
          ? 'border-slate-700 bg-slate-900/94 text-slate-100'
          : 'border-stone-200 bg-white/96 text-stone-800'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-xl">
            {location.icon}
          </span>
          <div>
            <span
              className="inline-block rounded-md px-2 py-0.5 text-[10px] font-bold text-white"
              style={{ backgroundColor: location.accentColor }}
            >
              {location.zoneLabel}
            </span>
            <h2 className="font-display mt-0.5 text-base font-bold leading-snug">
              {location.name}
            </h2>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="กลับสู่มุมมองภาพรวม"
          className={`rounded-lg p-1.5 transition-colors cursor-pointer ${
            isNight ? 'text-slate-400 hover:bg-slate-800' : 'text-stone-400 hover:bg-stone-100'
          }`}
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <p
        className={`mt-2.5 text-xs leading-relaxed ${
          isNight ? 'text-slate-300' : 'text-stone-600'
        }`}
      >
        {location.description}
      </p>

      <div
        className={`mt-3 flex items-center justify-between border-t pt-2.5 ${
          isNight ? 'border-slate-800' : 'border-stone-100'
        }`}
      >
        <button
          type="button"
          onClick={() => onSelectLocation(prevLoc)}
          className={`flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium transition-colors cursor-pointer ${
            isNight ? 'hover:bg-slate-800 text-slate-300' : 'hover:bg-stone-100 text-stone-600'
          }`}
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          <span>ก่อนหน้า</span>
        </button>

        <button
          type="button"
          onClick={onClose}
          className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
            isNight
              ? 'bg-slate-800 text-emerald-300 hover:bg-slate-700'
              : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
          }`}
        >
          <RotateCcw className="h-3 w-3" />
          <span>ภาพรวม</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectLocation(nextLoc)}
          className={`flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium transition-colors cursor-pointer ${
            isNight ? 'hover:bg-slate-800 text-slate-300' : 'hover:bg-stone-100 text-stone-600'
          }`}
        >
          <span>ถัดไป</span>
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
};
