import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FloatingLabelsLayer } from './components/FloatingLabelsLayer';
import { LeftLocationMenu } from './components/LeftLocationMenu';
import { RightTimeControl } from './components/RightTimeControl';
import { SelectedLocationCard } from './components/SelectedLocationCard';
import { MAP_LOCATIONS, MapLocation } from './data/locations';
import { ChiwaWithiEngine, LabelProjection } from './three/ChiwaWithiEngine';

export default function App() {
  const canvasHostRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<ChiwaWithiEngine | null>(null);
  const labelRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hour, setHour] = useState<number>(10.5);
  const [showLabels, setShowLabels] = useState<boolean>(true);
  const [contextLost, setContextLost] = useState<boolean>(false);

  const isNight = hour >= 18.8 || hour < 5.8;

  const selectedLocation = useMemo(
    () => MAP_LOCATIONS.find((l) => l.id === selectedId) ?? null,
    [selectedId]
  );

  const handleProjectLabels = useCallback((projections: LabelProjection[]) => {
    for (let i = 0; i < projections.length; i++) {
      const p = projections[i];
      const el = labelRefs.current[p.id];
      if (!el) continue;

      if (!p.visible) {
        el.style.opacity = '0';
        el.style.pointerEvents = 'none';
        continue;
      }

      // Gently scale slightly by distance while remaining crisp and legible
      const scale = Math.max(0.84, Math.min(1.06, 26 / Math.max(p.distance, 14)));
      el.style.opacity = '1';
      el.style.pointerEvents = 'auto';
      el.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0) translate(-50%, -100%) scale(${scale.toFixed(3)})`;
    }
  }, []);

  useEffect(() => {
    const host = canvasHostRef.current;
    if (!host) return;

    const engine = new ChiwaWithiEngine(
      host,
      {
        onSelectLocation: (locId) => setSelectedId(locId),
        onProjectLabels: handleProjectLabels,
        onContextLossChange: (lost) => setContextLost(lost),
      },
      10.5
    );
    engineRef.current = engine;

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, [handleProjectLabels]);

  const handleSelectLocation = useCallback((loc: MapLocation) => {
    setSelectedId(loc.id);
    engineRef.current?.focusLocation(loc);
  }, []);

  const handleResetOverview = useCallback(() => {
    setSelectedId(null);
    engineRef.current?.resetView();
  }, []);

  const handleChangeHour = useCallback((nextHour: number) => {
    setHour(nextHour);
    engineRef.current?.setTimeOfDay(nextHour);
  }, []);

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-sky-200">
      {/* 3D WebGL Canvas Mount */}
      <div
        ref={canvasHostRef}
        className="h-full w-full cursor-grab active:cursor-grabbing"
      />

      {/* Floating 3D-Projected Thai Building Labels */}
      <FloatingLabelsLayer
        selectedId={selectedId}
        visible={showLabels}
        isNight={isNight}
        labelRefs={labelRefs}
        onSelect={handleSelectLocation}
      />

      {/* Left Location Navigation Menu */}
      <LeftLocationMenu
        selectedId={selectedId}
        isNight={isNight}
        onSelectLocation={handleSelectLocation}
        onResetOverview={handleResetOverview}
      />

      {/* Right Day/Night Slider & Label Toggle */}
      <RightTimeControl
        hour={hour}
        isNight={isNight}
        showLabels={showLabels}
        onChangeHour={handleChangeHour}
        onToggleLabels={() => setShowLabels((v) => !v)}
      />

      {/* Selected Building Info Card */}
      <SelectedLocationCard
        location={selectedLocation}
        isNight={isNight}
        onSelectLocation={handleSelectLocation}
        onClose={handleResetOverview}
      />

      {/* Subtle Bottom Navigation Hint (hidden while detail card is open) */}
      {!selectedLocation && (
        <div
          className={`pointer-events-none fixed bottom-4 left-1/2 z-10 hidden -translate-x-1/2 rounded-xl border px-3.5 py-1.5 text-[11px] font-medium shadow-md md:block ${
            isNight
              ? 'border-slate-700 bg-slate-900/88 text-slate-300'
              : 'border-stone-200 bg-white/90 text-stone-600'
          }`}
        >
          ลากเพื่อหมุน 360° • เลื่อนลูกกลิ้งเพื่อซูม • คลิกขวาเพื่อเลื่อนมุมมอง • คลิกป้ายหรืออาคารเพื่อดูใกล้ชิด
        </div>
      )}

      {/* WebGL Context Lost Notice */}
      {contextLost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 text-white">
          <div className="max-w-sm rounded-2xl border border-slate-700 bg-slate-900 p-6 text-center shadow-2xl">
            <p className="font-display text-base font-bold">กำลังกู้คืนการแสดงผล 3 มิติ</p>
            <p className="mt-1.5 text-xs text-slate-300">
              กราฟิก WebGL หยุดชั่วคราว กรุณารอสักครู่หรือรีเฟรชหน้าเว็บหากยังไม่กลับมา
            </p>
          </div>
        </div>
      )}
    </main>
  );
}
