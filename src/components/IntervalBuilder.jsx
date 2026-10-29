import React, { useState } from 'react';
import {
  INTERVAL_PRESETS,
  calculateOffsetsFromStreakAndGaps,
  calculateDatesFromOffsets,
  formatDisplayDate,
  getTodayStr,
} from '../utils/intervals';
import { Calendar, Sparkles } from 'lucide-react';
import { sound } from '../utils/sound';

export function IntervalBuilder({
  startDate = getTodayStr(),
  value,
  onChange,
}) {
  const [selectedPreset, setSelectedPreset] = useState(value?.presetId || 'user_staggered');
  const [consecutiveDays, setConsecutiveDays] = useState(value?.consecutiveDays || 3);
  const [gaps, setGaps] = useState(value?.gaps || [1, 2, 3, 2, 1]);
  const [customOffsets, setCustomOffsets] = useState(value?.offsets || [0, 1, 2, 4, 7, 11, 14, 16]);

  // Sync when preset changes
  const applyPreset = (preset) => {
    sound.playPop();
    setSelectedPreset(preset.id);
    if (preset.id !== 'custom') {
      setConsecutiveDays(preset.consecutiveDays);
      setGaps(preset.gaps);
      const computedOffsets = calculateOffsetsFromStreakAndGaps(preset.consecutiveDays, preset.gaps);
      setCustomOffsets(computedOffsets);

      const scheduledDates = calculateDatesFromOffsets(startDate, computedOffsets);
      onChange({
        presetId: preset.id,
        name: preset.name,
        consecutiveDays: preset.consecutiveDays,
        gaps: preset.gaps,
        offsets: computedOffsets,
        scheduledDates,
      });
    } else {
      recalculateCustom(consecutiveDays, gaps);
    }
  };

  // Recalculate custom pattern
  const recalculateCustom = (newConsecutive, newGaps) => {
    const validConsecutive = Math.max(1, Number(newConsecutive) || 1);
    const validGaps = newGaps.map((g) => Math.max(0, Number(g) || 0));
    const computedOffsets = calculateOffsetsFromStreakAndGaps(validConsecutive, validGaps);
    setCustomOffsets(computedOffsets);

    const scheduledDates = calculateDatesFromOffsets(startDate, computedOffsets);
    onChange({
      presetId: 'custom',
      name: `Custom (${validConsecutive}d streak + ${validGaps.length} gaps)`,
      consecutiveDays: validConsecutive,
      gaps: validGaps,
      offsets: computedOffsets,
      scheduledDates,
    });
  };

  const handleConsecutiveChange = (val) => {
    const c = Math.max(1, Math.min(30, parseInt(val, 10) || 1));
    setConsecutiveDays(c);
    setSelectedPreset('custom');
    recalculateCustom(c, gaps);
  };

  const addGap = (days) => {
    sound.playBlip();
    const updated = [...gaps, days];
    setGaps(updated);
    setSelectedPreset('custom');
    recalculateCustom(consecutiveDays, updated);
  };

  const removeGap = (idx) => {
    sound.playBlip();
    const updated = gaps.filter((_, i) => i !== idx);
    setGaps(updated);
    setSelectedPreset('custom');
    recalculateCustom(consecutiveDays, updated);
  };

  const updateGapValue = (idx, val) => {
    const num = Math.max(0, parseInt(val, 10) || 0);
    const updated = [...gaps];
    updated[idx] = num;
    setGaps(updated);
    setSelectedPreset('custom');
    recalculateCustom(consecutiveDays, updated);
  };

  // Generate date list for preview
  const scheduledDates = calculateDatesFromOffsets(startDate, customOffsets);

  return (
    <div className="space-y-4">
      {/* Presets List */}
      <div>
        <label className="text-xs font-pixel text-stone-800 flex items-center gap-1.5 mb-2">
          <Sparkles size={14} className="text-amber-500" />
          Choose Study Interval Preset:
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {INTERVAL_PRESETS.map((preset) => {
            const isSelected = selectedPreset === preset.id;
            return (
              <button
                type="button"
                key={preset.id}
                onClick={() => applyPreset(preset)}
                className={`pixel-btn text-left p-2.5 transition-all text-xs flex flex-col justify-between ${
                  isSelected
                    ? 'bg-amber-100 border-amber-900 ring-2 ring-amber-400'
                    : 'bg-white hover:bg-stone-50 border-stone-800'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-pixel text-[11px] text-stone-900 flex items-center gap-1">
                      <span>{preset.icon}</span> {preset.name.split('(')[0].trim()}
                    </span>
                    <span className="text-[9px] px-1.5 py-0.5 pixel-box-sm bg-white font-mono">
                      {preset.badge}
                    </span>
                  </div>
                  <p className="text-[11px] text-stone-600 line-clamp-2 leading-tight">
                    {preset.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive Interval Customizer */}
      <div className="pixel-box p-3 bg-stone-50 space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-pixel text-stone-800 flex items-center gap-1.5">
            <span>⚙️</span> Interval Sequence Settings
          </h4>
          <span className="text-[10px] font-mono bg-stone-200 px-2 py-0.5 rounded pixel-box-sm">
            Total Sessions: {customOffsets.length}
          </span>
        </div>

        {/* 1. Initial Streak Days */}
        <div className="bg-white p-2.5 pixel-box-sm flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-xs font-bold text-stone-800 flex items-center gap-1">
              <span>1️⃣ Initial Continuous Streak</span>
            </div>
            <p className="text-[11px] text-stone-500">
              Study consecutively for the first X days without any rest day.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="number"
              min="1"
              max="14"
              value={consecutiveDays}
              onChange={(e) => handleConsecutiveChange(e.target.value)}
              className="w-16 pixel-input px-2 py-1 text-center font-bold font-pixel text-xs bg-amber-50"
            />
            <span className="text-xs font-bold text-stone-700">Days</span>
          </div>
        </div>

        {/* 2. Gap Sequence */}
        <div className="bg-white p-2.5 pixel-box-sm space-y-2">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs font-bold text-stone-800">
                2️⃣ Follow-up Rest Gaps Sequence
              </div>
              <p className="text-[11px] text-stone-500">
                After the initial streak, add gap days before each next review. (e.g., 1 day gap, 2 days gap, 3 days gap...)
              </p>
            </div>
          </div>

          {/* Gaps list */}
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            {gaps.length === 0 ? (
              <span className="text-xs text-stone-400 italic">No gaps added yet. Add one below!</span>
            ) : (
              gaps.map((gapDays, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-1 bg-stone-100 px-2 py-1 pixel-box-sm text-xs font-mono"
                >
                  <span className="text-stone-500 text-[10px]">Gap {idx + 1}:</span>
                  <input
                    type="number"
                    min="0"
                    max="60"
                    value={gapDays}
                    onChange={(e) => updateGapValue(idx, e.target.value)}
                    className="w-10 text-center font-bold pixel-input bg-white text-xs px-1 py-0.5"
                  />
                  <span className="text-[10px] text-stone-600">d</span>
                  <button
                    type="button"
                    onClick={() => removeGap(idx)}
                    className="text-stone-400 hover:text-red-500 ml-0.5"
                    title="Remove this gap"
                  >
                    ×
                  </button>
                </div>
              ))
            )}
          </div>

          {/* Quick Add Gap Buttons */}
          <div className="flex flex-wrap items-center gap-1 pt-1">
            <span className="text-[10px] font-pixel text-stone-600 mr-1">+ Add Gap:</span>
            {[1, 2, 3, 5, 7].map((num) => (
              <button
                type="button"
                key={num}
                onClick={() => addGap(num)}
                className="pixel-btn bg-pink-100 hover:bg-pink-200 text-pink-900 text-[10px] px-2 py-0.5 font-bold"
              >
                +{num} Day Gap
              </button>
            ))}
          </div>
        </div>

        {/* Live Visual Timeline of Study Sessions */}
        <div className="bg-amber-50/70 p-2.5 pixel-box-sm">
          <div className="text-[11px] font-pixel text-stone-800 flex items-center justify-between mb-2">
            <span className="flex items-center gap-1">
              <Calendar size={13} className="text-pink-600" />
              Generated Study Dates Timeline:
            </span>
            <span className="text-[10px] text-stone-500 font-mono">
              Starts: {formatDisplayDate(startDate, false)}
            </span>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-2 pt-1 text-xs">
            {scheduledDates.map((dateStr, idx) => {
              const isInitialStreak = idx < consecutiveDays;

              return (
                <React.Fragment key={dateStr + idx}>
                  {/* Session pill */}
                  <div
                    className={`flex-shrink-0 pixel-box-sm p-1.5 text-center min-w-[76px] transition-transform ${
                      isInitialStreak
                        ? 'bg-emerald-100 border-emerald-900 text-emerald-950'
                        : 'bg-white text-stone-800'
                    }`}
                  >
                    <div className="text-[9px] font-pixel text-stone-500 uppercase">
                      Day #{idx + 1}
                    </div>
                    <div className="font-bold text-[11px] font-mono leading-tight mt-0.5">
                      {formatDisplayDate(dateStr, true)}
                    </div>
                    {isInitialStreak && (
                      <span className="text-[8px] bg-emerald-300 px-1 py-0.2 rounded block mt-0.5 font-pixel">
                        STREAK
                      </span>
                    )}
                  </div>

                  {/* Arrow with gap indicator */}
                  {idx < scheduledDates.length - 1 && (
                    <div className="flex-shrink-0 text-center px-1 text-stone-400 font-mono text-[10px]">
                      {isInitialStreak && idx + 1 < consecutiveDays ? (
                        <span className="text-emerald-700 font-bold">next day →</span>
                      ) : (
                        <span className="text-amber-800 font-bold">
                          +{gaps[idx - consecutiveDays] || 1}d gap →
                        </span>
                      )}
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
