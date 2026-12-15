import React from 'react';
import { MAP_LOCATIONS, MapLocation } from '../data/locations';

interface FloatingLabelsLayerProps {
  selectedId: string | null;
  visible: boolean;
  isNight: boolean;
  labelRefs: React.MutableRefObject<Record<string, HTMLButtonElement | null>>;
  onSelect: (loc: MapLocation) => void;
}

export const FloatingLabelsLayer: React.FC<FloatingLabelsLayerProps> = ({
  selectedId,
  visible,
  isNight,
  labelRefs,
  onSelect,
}) => {
  if (!visible) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-10 overflow-hidden">
      {MAP_LOCATIONS.map((loc) => {
        const isActive = selectedId === loc.id;
        return (
          <button
            key={loc.id}
            ref={(el) => {
              labelRefs.current[loc.id] = el;
            }}
            type="button"
            onClick={() => onSelect(loc)}
            style={{ transform: 'translate3d(-9999px, -9999px, 0)' }}
            className={`pointer-events-auto absolute top-0 left-0 flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold whitespace-nowrap shadow-md transition-colors duration-150 will-change-transform cursor-pointer ${
              isActive
                ? 'z-30 border-amber-400 bg-amber-500 text-white shadow-amber-900/30 ring-2 ring-amber-300'
                : isNight
                  ? 'z-10 border-slate-600 bg-slate-900/90 text-amber-50 hover:border-amber-400 hover:bg-slate-800'
                  : 'z-10 border-stone-300/90 bg-white/94 text-stone-800 hover:border-emerald-500 hover:bg-emerald-50'
            }`}
            title={`คลิกเพื่อซูมดู ${loc.name}`}
          >
            <span className="text-[13px] leading-none">{loc.icon}</span>
            <span className="leading-tight">{loc.shortName}</span>
          </button>
        );
      })}
    </div>
  );
};
