import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Compass, MapPin, Search } from 'lucide-react';
import { MAP_LOCATIONS, MapLocation, ZONE_METADATA } from '../data/locations';

interface LeftLocationMenuProps {
  selectedId: string | null;
  isNight: boolean;
  onSelectLocation: (loc: MapLocation) => void;
  onResetOverview: () => void;
}

const ZONE_ORDER: Array<MapLocation['zone']> = ['south', 'center', 'left', 'right'];

export const LeftLocationMenu: React.FC<LeftLocationMenuProps> = ({
  selectedId,
  isNight,
  onSelectLocation,
  onResetOverview,
}) => {
  const [collapsed, setCollapsed] = useState(false);
  const [query, setQuery] = useState('');

  const grouped = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ZONE_ORDER.map((zone) => {
      const items = MAP_LOCATIONS.filter(
        (loc) =>
          loc.zone === zone &&
          (!q ||
            loc.name.toLowerCase().includes(q) ||
            loc.shortName.toLowerCase().includes(q) ||
            loc.zoneLabel.toLowerCase().includes(q))
      );
      return {
        zone,
        meta: ZONE_METADATA[zone],
        items,
      };
    }).filter((g) => g.items.length > 0);
  }, [query]);

  const panelSurface = isNight
    ? 'bg-slate-900/92 border-slate-700 text-slate-100'
    : 'bg-white/94 border-stone-200 text-stone-800';

  if (collapsed) {
    return (
      <div className="fixed top-4 left-4 z-20 flex items-center gap-2">
        <button
          type="button"
          onClick={() => setCollapsed(false)}
          className={`flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-sm font-semibold shadow-lg transition-transform hover:scale-[1.02] cursor-pointer ${panelSurface}`}
        >
          <MapPin className="h-4 w-4 text-emerald-500" />
          <span>รายชื่อสถานที่</span>
          <ChevronRight className="h-4 w-4 opacity-70" />
        </button>
      </div>
    );
  }

  return (
    <aside
      className={`fixed top-4 left-4 z-20 flex max-h-[calc(100vh-2rem)] w-72 flex-col rounded-2xl border shadow-xl transition-colors duration-300 sm:w-80 ${panelSurface}`}
    >
      {/* Header */}
      <div
        className={`flex items-start justify-between border-b px-4 py-3.5 ${
          isNight ? 'border-slate-700/80' : 'border-stone-200/80'
        }`}
      >
        <div>
          <h1 className="font-display text-base font-bold tracking-tight text-emerald-600 dark:text-emerald-400">
            <span className={isNight ? 'text-emerald-400' : 'text-emerald-700'}>
              แผนที่ชีววิถี 3 มิติ
            </span>
          </h1>
          <p className={`text-xs ${isNight ? 'text-slate-400' : 'text-stone-500'}`}>
            วิทยาลัยเกษตรและเทคโนโลยีพะเยา
          </p>
        </div>
        <button
          type="button"
          onClick={() => setCollapsed(true)}
          aria-label="ย่อเมนูสถานที่"
          className={`rounded-lg p-1.5 transition-colors cursor-pointer ${
            isNight ? 'hover:bg-slate-800 text-slate-300' : 'hover:bg-stone-100 text-stone-500'
          }`}
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
      </div>

      {/* Overview Reset + Quick Search */}
      <div className="space-y-2.5 px-3.5 pt-3 pb-2">
        <button
          type="button"
          onClick={onResetOverview}
          className={`flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold shadow-sm transition-colors cursor-pointer ${
            selectedId === null
              ? 'bg-emerald-600 text-white'
              : isNight
                ? 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
          }`}
        >
          <Compass className="h-4 w-4" />
          <span>ภาพรวมทั้งหมด (รีเซ็ตมุมกล้อง)</span>
        </button>

        <div className="relative">
          <Search
            className={`pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 ${
              isNight ? 'text-slate-400' : 'text-stone-400'
            }`}
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ค้นหาอาคาร / แปลงเกษตร..."
            className={`w-full rounded-lg border py-1.5 pr-3 pl-8 text-xs outline-none transition-colors ${
              isNight
                ? 'border-slate-700 bg-slate-800/90 text-slate-100 placeholder:text-slate-400 focus:border-emerald-500'
                : 'border-stone-200 bg-stone-50 text-stone-800 placeholder:text-stone-400 focus:border-emerald-500 focus:bg-white'
            }`}
          />
        </div>
      </div>

      {/* Scrollable Zones List */}
      <div className="menu-scroll flex-1 space-y-3 overflow-y-auto px-3.5 pb-3.5">
        {grouped.map(({ zone, meta, items }) => (
          <div key={zone}>
            <div className="mb-1.5 flex items-center gap-2 px-1">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: meta.dotColor }}
              />
              <span
                className={`text-[11px] font-bold tracking-wide uppercase ${
                  isNight ? 'text-slate-300' : 'text-stone-500'
                }`}
              >
                {meta.label}
              </span>
              <span
                className={`ml-auto text-[10px] font-medium ${
                  isNight ? 'text-slate-500' : 'text-stone-400'
                }`}
              >
                {items.length}
              </span>
            </div>

            <div className="space-y-1">
              {items.map((loc) => {
                const active = selectedId === loc.id;
                return (
                  <button
                    key={loc.id}
                    type="button"
                    onClick={() => onSelectLocation(loc)}
                    className={`flex w-full items-center gap-2.5 rounded-xl px-2.5 py-1.5 text-left text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? isNight
                          ? 'bg-amber-500/20 text-amber-200 ring-1 ring-amber-400/70'
                          : 'bg-amber-50 text-amber-900 ring-1 ring-amber-400'
                        : isNight
                          ? 'text-slate-200 hover:bg-slate-800/90'
                          : 'text-stone-700 hover:bg-stone-100'
                    }`}
                  >
                    <span className="text-sm leading-none">{loc.icon}</span>
                    <span className="truncate">{loc.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}

        {grouped.length === 0 && (
          <p
            className={`py-6 text-center text-xs ${
              isNight ? 'text-slate-400' : 'text-stone-500'
            }`}
          >
            ไม่พบสถานที่ที่ตรงกับ &ldquo;{query}&rdquo;
          </p>
        )}
      </div>
    </aside>
  );
};
