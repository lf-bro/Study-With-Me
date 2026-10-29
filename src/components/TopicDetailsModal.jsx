import React from 'react';
import {
  X,
  Play,
  Edit,
  Trash2,
} from 'lucide-react';
import { formatDisplayDate, getTodayStr, formatMinutes } from '../utils/intervals';
import { sound } from '../utils/sound';
import { triggerStudyConfetti } from '../utils/confetti';

export function TopicDetailsModal({
  isOpen,
  onClose,
  topic,
  subject,
  onToggleSession,
  onOpenTimer,
  onEditTopic,
  onDeleteTopic,
}) {
  if (!isOpen || !topic) return null;

  const todayStr = getTodayStr();
  const totalSessions = topic.scheduledDates?.length || 0;
  const completedCount = topic.studyLogs?.length || 0;
  const percent = totalSessions > 0 ? Math.round((completedCount / totalSessions) * 100) : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="pixel-box bg-[#fffdfa] w-full max-w-xl max-h-[90vh] overflow-y-auto p-5 relative space-y-4 animate-in fade-in zoom-in-95 duration-150">
        {/* Top Header */}
        <div className="flex items-center justify-between border-b-2 border-stone-800 pb-3">
          <div className="flex items-center gap-2">
            <span className="text-2xl p-1 bg-amber-100 pixel-box-sm">
              {subject?.icon || '📚'}
            </span>
            <div>
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[10px] font-pixel text-stone-600">
                  {subject?.name || 'Subject'}
                </span>
                {topic.section && (
                  <span className="text-[10px] font-mono px-1.5 py-0.2 bg-stone-100 pixel-box-sm">
                    {topic.section}
                  </span>
                )}
              </div>
              <h3 className="font-bold text-stone-900 text-base">{topic.title}</h3>
            </div>
          </div>

          <button
            onClick={() => {
              sound.playPop();
              onClose();
            }}
            className="pixel-btn bg-stone-100 hover:bg-stone-200 p-1.5"
          >
            <X size={16} />
          </button>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-3 gap-2">
          <div className="pixel-box-sm p-2 text-center bg-emerald-50">
            <span className="text-[9px] font-pixel text-emerald-800 block">DAYS STUDIED</span>
            <span className="text-sm font-bold text-stone-900 font-mono">
              {completedCount} / {totalSessions}
            </span>
          </div>

          <div className="pixel-box-sm p-2 text-center bg-amber-50">
            <span className="text-[9px] font-pixel text-amber-800 block">STUDY TIME</span>
            <span className="text-sm font-bold text-stone-900 font-mono">
              {formatMinutes(topic.totalMinutesStudied || 0)}
            </span>
          </div>

          <div className="pixel-box-sm p-2 text-center bg-pink-50">
            <span className="text-[9px] font-pixel text-pink-800 block">COMPLETION</span>
            <span className="text-sm font-bold text-stone-900 font-mono">{percent}%</span>
          </div>
        </div>

        {/* Notes & Pattern Details */}
        <div className="bg-stone-50 p-3 pixel-box-sm space-y-2">
          <div className="text-xs font-pixel text-stone-800">
            ⚙️ Interval Schedule Pattern:
          </div>
          <p className="text-xs text-stone-600 font-mono bg-white p-2 pixel-box-sm">
            {topic.schedulePattern?.name || 'Custom Interval'} (Start: {formatDisplayDate(topic.startDate, false)})
          </p>

          {topic.notes && (
            <>
              <div className="text-xs font-pixel text-stone-800 pt-1">
                📝 Syllabus Notes / Focus Points:
              </div>
              <p className="text-xs text-stone-700 bg-white p-2 pixel-box-sm font-cute whitespace-pre-wrap">
                {topic.notes}
              </p>
            </>
          )}
        </div>

        {/* Full Day-by-Day Reading & Checking History */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-pixel text-stone-800 flex items-center gap-1">
              <span>📅</span> Day-by-Day Checklist & History
            </h4>
            <span className="text-[10px] font-mono text-stone-500">
              {completedCount} of {totalSessions} days ticked
            </span>
          </div>

          <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
            {topic.scheduledDates?.map((dateStr, sessionIdx) => {
              const isCompleted = topic.studyLogs?.some((l) => l.sessionIndex === sessionIdx);
              const isTodayDate = dateStr === todayStr;
              const isPastDate = dateStr < todayStr;
              const log = topic.studyLogs?.find((l) => l.sessionIndex === sessionIdx);

              return (
                <div
                  key={sessionIdx}
                  className={`p-2.5 pixel-box-sm flex items-center justify-between gap-2 transition-colors ${
                    isCompleted
                      ? 'bg-emerald-50/80 border-emerald-800'
                      : isTodayDate
                      ? 'bg-amber-100/80 border-amber-800'
                      : isPastDate
                      ? 'bg-rose-50/80 border-rose-700'
                      : 'bg-white'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    {/* Tick Checkbox */}
                    <button
                      onClick={() => {
                        const nextState = !isCompleted;
                        if (nextState) {
                          sound.playCheck();
                          triggerStudyConfetti();
                        } else {
                          sound.playBlip();
                        }
                        onToggleSession(topic.id, sessionIdx, dateStr, nextState);
                      }}
                      className={`pixel-checkbox ${
                        isCompleted ? 'bg-emerald-500 text-white font-bold' : 'bg-white'
                      }`}
                    >
                      {isCompleted ? '✔' : ''}
                    </button>

                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold font-mono">
                          Day #{sessionIdx + 1}
                        </span>
                        <span className="text-[11px] text-stone-600 font-mono">
                          ({formatDisplayDate(dateStr, true)})
                        </span>
                        {isTodayDate && (
                          <span className="text-[8px] font-pixel bg-pink-500 text-white px-1 rounded">
                            TODAY
                          </span>
                        )}
                        {isCompleted && (
                          <span className="text-[8px] font-pixel bg-emerald-300 text-emerald-950 px-1 rounded">
                            TICKED
                          </span>
                        )}
                      </div>

                      {log && (
                        <div className="text-[10px] text-stone-500 font-mono mt-0.5">
                          Logged: {log.durationMinutes}m • {log.notes || 'Studied successfully'}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="text-xs font-mono text-stone-500">
                    {isCompleted ? 'Completed' : isTodayDate ? 'Ready' : isPastDate ? 'Missed' : 'Upcoming'}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between pt-3 border-t-2 border-stone-800">
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => {
                sound.playPop();
                onOpenTimer(topic);
                onClose();
              }}
              className="pixel-btn bg-amber-200 hover:bg-amber-300 text-stone-900 px-3 py-1.5 text-xs font-pixel flex items-center gap-1"
            >
              <Play size={12} /> Focus Timer
            </button>
            <button
              onClick={() => {
                sound.playPop();
                onEditTopic(topic);
                onClose();
              }}
              className="pixel-btn bg-stone-100 hover:bg-stone-200 text-stone-700 px-3 py-1.5 text-xs font-pixel flex items-center gap-1"
            >
              <Edit size={12} /> Edit
            </button>
            <button
              onClick={() => {
                if (confirm(`Delete topic "${topic.title}"?`)) {
                  sound.playBlip();
                  onDeleteTopic(topic.id);
                  onClose();
                }
              }}
              className="pixel-btn bg-stone-100 hover:bg-rose-100 text-rose-600 px-2 py-1.5 text-xs font-pixel flex items-center gap-1"
              title="Delete this topic"
            >
              <Trash2 size={12} />
            </button>
          </div>

          <button
            onClick={() => {
              sound.playPop();
              onClose();
            }}
            className="pixel-btn bg-stone-200 hover:bg-stone-300 text-stone-800 px-4 py-1.5 text-xs font-pixel"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
