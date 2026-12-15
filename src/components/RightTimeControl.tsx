import React from 'react';
import { Eye, EyeOff, Moon, Sun, Sunset } from 'lucide-react';

interface RightTimeControlProps {
  hour: number;
  isNight: boolean;
  showLabels: boolean;
  onChangeHour: (hour: number) => void;
  onToggleLabels: () => void;
}

function formatHourThai(hour: number): string {
  const normalized = ((hour % 24) + 24) % 24;
  const h = Math.floor(normalized);
  const m = Math.round((normalized - h) * 60) % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')} น.`;
}

function getPhaseLabel(hour: number): { label: string; kind: 'day' | 'dusk' | 'night' } {
  if (hour >= 19.2 || hour < 5.2) {
    return { label: 'กลางคืน (เปิดไฟอาคาร & ไฟถนน)', kind: 'night' };
  }
  if ((hour >= 5.2 && hour < 7.5) || (hour >= 17.0 && hour < 19.2)) {
    return { label: hour < 12 ? 'รุ่งเช้า' : 'ยามเย็น / พลบค่ำ', kind: 'dusk' };
  }
  return { label: 'กลางวัน', kind: 'day' };
}

export const RightTimeControl: React.FC<RightTimeControlProps> = ({
  hour,
  isNight,
  showLabels,
  onChangeHour,
  onToggleLabels,
}) => {
  const phase = getPhaseLabel(hour);

  const surface = isNight
    ? 'bg-slate-900/92 border-slate-700 text-slate-100'
    : 'bg-white/94 border-stone-200 text-stone-800';

  return (
    <div className="fixed top-4 right-4 z-20 flex w-64 flex-col gap-2.5 sm:w-72">
      {/* Day/Night Time Control Card */}
      <div className={`rounded-2xl border p-3.5 shadow-xl transition-colors duration-300 ${surface}`}>
        <div className="mb-2.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            {phase.kind === 'day' && <Sun className="h-4.5 w-4.5 text-amber-500" />}
            {phase.kind === 'dusk' && <Sunset className="h-4.5 w-4.5 text-orange-500" />}
            {phase.kind === 'night' && <Moon className="h-4.5 w-4.5 text-indigo-300" />}
            <div>
              <div className="text-xs font-bold">ช่วงเวลา กลางวัน / กลางคืน</div>
              <div className={`text-[11px] ${isNight ? 'text-slate-400' : 'text-stone-500'}`}>
                {phase.label}
              </div>
            </div>
          </div>
          <span
            className={`rounded-lg px-2 py-0.5 font-mono text-xs font-bold ${
              isNight ? 'bg-slate-800 text-amber-300' : 'bg-amber-50 text-amber-800'
            }`}
          >
            {formatHourThai(hour)}
          </span>
        </div>

        {/* Time Slider 0..24 */}
        <input
          type="range"
          min={0}
          max={23.9}
          step={0.1}
          value={hour}
          aria-label="ปรับเวลา กลางวัน กลางคืน"
          onChange={(e) => onChangeHour(parseFloat(e.target.value))}
          style={{
            background:
              'linear-gradient(90deg, #0f172a 0%, #1e293b 20%, #fb923c 28%, #38bdf8 48%, #38bdf8 66%, #f97316 76%, #1e293b 84%, #0f172a 100%)',
          }}
          className="time-slider w-full"
        />

        {/* Quick Time Presets */}
        <div className="mt-2.5 grid grid-cols-3 gap-1.5">
          {[
            { label: 'กลางวัน', val: 10.5 },
            { label: 'ยามเย็น', val: 17.8 },
            { label: 'กลางคืน', val: 21.2 },
          ].map((preset) => {
            const active = Math.abs(hour - preset.val) < 0.8;
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => onChangeHour(preset.val)}
                className={`rounded-lg px-2 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-amber-500 text-white shadow-sm'
                    : isNight
                      ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                      : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Label Visibility & Controls Hint */}
      <div className="flex justify-end">
        <button
          type="button"
          onClick={onToggleLabels}
          className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold shadow-md transition-colors cursor-pointer ${surface}`}
        >
          {showLabels ? (
            <>
              <Eye className="h-3.5 w-3.5 text-emerald-500" />
              <span>แสดงป้ายชื่ออาคาร</span>
            </>
          ) : (
            <>
              <EyeOff className="h-3.5 w-3.5 opacity-65" />
              <span>ซ่อนป้ายชื่ออาคาร</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
