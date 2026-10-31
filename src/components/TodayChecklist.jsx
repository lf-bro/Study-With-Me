import React, { useState } from 'react';
import {
  formatDisplayDate,
  getTodayStr,
  addDays,
} from '../utils/intervals';
import {
  Calendar,
  Clock,
  ChevronLeft,
  ChevronRight,
  Play,
  Check,
  AlertCircle,
  Plus,
} from 'lucide-react';
import { sound } from '../utils/sound';
import { triggerStudyConfetti } from '../utils/confetti';

export function TodayChecklist({
  subjects,
  topics,
  onToggleSession,
  onOpenTimer,
  onOpenAddTopic,
  onOpenTopicDetails,
}) {
  const [selectedDate, setSelectedDate] = useState(getTodayStr());
  const [selectedSubjectFilter, setSelectedSubjectFilter] = useState('ALL');
  const [recentlyChecked, setRecentlyChecked] = useState(new Set());

  const todayStr = getTodayStr();
  const isViewingToday = selectedDate === todayStr;

  // Navigate dates
  const handlePrevDay = () => {
    sound.playPop();
    setSelectedDate((prev) => addDays(prev, -1));
  };

  const handleNextDay = () => {
    sound.playPop();
    setSelectedDate((prev) => addDays(prev, 1));
  };

  const handleGoToday = () => {
    sound.playPop();
    setSelectedDate(todayStr);
  };

  // Find topics scheduled for selectedDate
  const topicsScheduledForDate = topics.filter((t) => {
    if (selectedSubjectFilter !== 'ALL' && t.subjectId !== selectedSubjectFilter) {
      return false;
    }
    return t.scheduledDates?.includes(selectedDate);
  });

  // Check if there are overdue sessions (scheduled before selectedDate and not completed)
  const overdueSessions = [];
  if (isViewingToday) {
    topics.forEach((topic) => {
      topic.scheduledDates?.forEach((dateStr, sessionIdx) => {
        if (dateStr < todayStr) {
          const isDone = topic.studyLogs?.some((log) => log.sessionIndex === sessionIdx);
          if (!isDone) {
            overdueSessions.push({
              topic,
              sessionIdx,
              scheduledDate: dateStr,
            });
          }
        }
      });
    });
  }

  // Count stats for selected date
  const totalForDate = topicsScheduledForDate.length;
  const completedForDate = topicsScheduledForDate.filter((t) => {
    const sessionIdx = t.scheduledDates?.indexOf(selectedDate);
    return t.studyLogs?.some((l) => l.sessionIndex === sessionIdx);
  }).length;

  const percentComplete = totalForDate > 0 ? Math.round((completedForDate / totalForDate) * 100) : 0;

  return (
    <div className="space-y-4">
      {/* Top Date Navigator & Subject Filter Bar */}
      <div className="pixel-box p-3 bg-white flex flex-wrap items-center justify-between gap-3">
        {/* Date Selector Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={handlePrevDay}
            className="pixel-btn bg-stone-100 hover:bg-stone-200 p-1.5 text-stone-800"
            title="Previous Day"
          >
            <ChevronLeft size={16} />
          </button>

          <div className="bg-amber-50 px-3 py-1.5 pixel-box-sm flex items-center gap-2">
            <Calendar size={14} className="text-pink-600" />
            <span className="font-pixel text-xs text-stone-900">
              {formatDisplayDate(selectedDate, true)}
            </span>
            {isViewingToday ? (
              <span className="text-[9px] bg-pink-500 text-white font-pixel px-1.5 py-0.5 rounded">
                TODAY
              </span>
            ) : (
              <button
                onClick={handleGoToday}
                className="text-[9px] bg-amber-200 hover:bg-amber-300 px-1.5 py-0.5 pixel-box-sm font-pixel text-amber-900"
              >
                Go Today
              </button>
            )}
          </div>

          <button
            onClick={handleNextDay}
            className="pixel-btn bg-stone-100 hover:bg-stone-200 p-1.5 text-stone-800"
            title="Next Day"
          >
            <ChevronRight size={16} />
          </button>

          {/* Direct Date Picker */}
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="pixel-input text-xs px-2 py-1 bg-white font-mono"
            title="Pick exact date"
          />
        </div>

        {/* Filter by Subject */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-pixel text-stone-600">Filter:</span>
          <select
            value={selectedSubjectFilter}
            onChange={(e) => {
              sound.playBlip();
              setSelectedSubjectFilter(e.target.value);
            }}
            className="pixel-input text-xs px-2 py-1 bg-white font-medium"
          >
            <option value="ALL">All Subjects ({topics.length})</option>
            {subjects.map((sub) => (
              <option key={sub.id} value={sub.id}>
                {sub.icon} {sub.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Daily Progress Banner */}
      <div className="pixel-box p-3 bg-gradient-to-r from-pink-50 to-amber-50 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 pixel-box-sm bg-pink-200 flex items-center justify-center text-xl">
            {completedForDate === totalForDate && totalForDate > 0 ? '🏆' : '📖'}
          </div>
          <div>
            <h3 className="font-pixel text-xs text-stone-900">
              {isViewingToday ? "Today's Study Checklist" : `Study Schedule for ${formatDisplayDate(selectedDate, false)}`}
            </h3>
            <p className="text-xs text-stone-600 font-cute">
              {totalForDate === 0
                ? 'No topics scheduled for this date. Rest day or add a new topic!'
                : `${completedForDate} of ${totalForDate} topics completed (${percentComplete}%)`}
            </p>
          </div>
        </div>

        {/* Progress Bar & Quick Add */}
        <div className="flex items-center gap-3">
          {totalForDate > 0 && (
            <div className="w-32 bg-stone-200 h-4 pixel-box-sm overflow-hidden p-0.5">
              <div
                className="bg-emerald-500 h-full transition-all duration-300"
                style={{ width: `${percentComplete}%` }}
              ></div>
            </div>
          )}
          <button
            onClick={() => {
              sound.playPop();
              onOpenAddTopic();
            }}
            className="pixel-btn bg-pink-300 hover:bg-pink-400 text-stone-950 px-3 py-1.5 text-xs font-pixel flex items-center gap-1"
          >
            <Plus size={13} />
            <span>Add Topic</span>
          </button>
        </div>
      </div>

      {/* Overdue Catch-Up Notification (if applicable) */}
      {overdueSessions.length > 0 && (
        <div className="pixel-box p-3 bg-rose-50 border-rose-900 space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-pixel text-xs text-rose-900 flex items-center gap-1.5">
              <AlertCircle size={14} className="text-rose-600" />
              Catch-Up Queue: {overdueSessions.length} Past Overdue Session{overdueSessions.length > 1 ? 's' : ''}
            </span>
            <span className="text-[10px] text-stone-600 font-mono">
              Never too late to learn!
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {overdueSessions.map(({ topic, sessionIdx, scheduledDate }) => {
              const sub = subjects.find((s) => s.id === topic.subjectId);
              return (
                <div
                  key={`${topic.id}-${sessionIdx}`}
                  className="bg-white p-2.5 pixel-box-sm flex items-center justify-between gap-2"
                >
                  <div className="truncate">
                    <div className="flex items-center gap-1 text-[10px] font-pixel text-rose-800">
                      <span>{sub?.icon || '📚'}</span>
                      <span className="truncate">{sub?.name || 'Subject'}</span>
                      <span className="text-stone-400">• Day #{sessionIdx + 1} ({formatDisplayDate(scheduledDate, false)})</span>
                    </div>
                    <div className="text-xs font-bold text-stone-900 truncate mt-0.5">
                      {topic.title}
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      sound.playCheck();
                      triggerStudyConfetti();
                      onToggleSession(topic.id, sessionIdx, scheduledDate, true);
                    }}
                    className="pixel-btn bg-emerald-200 hover:bg-emerald-300 text-emerald-950 px-2.5 py-1 text-[10px] font-pixel flex items-center gap-1 flex-shrink-0"
                    title="Mark overdue session completed today"
                  >
                    <Check size={12} /> Study Now
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Today's Topic List */}
      {topicsScheduledForDate.length === 0 ? (
        <div className="pixel-box p-8 bg-white text-center space-y-3">
          <div className="text-4xl animate-bounce">🎈</div>
          <h4 className="font-pixel text-sm text-stone-800">No Study Sessions Scheduled!</h4>
          <p className="text-xs text-stone-600 max-w-md mx-auto font-cute">
            Your spaced repetition schedule has this as a rest day, or you haven't assigned any topics yet.
          </p>
          <div className="pt-2">
            <button
              onClick={() => {
                sound.playPop();
                onOpenAddTopic();
              }}
              className="pixel-btn bg-emerald-400 hover:bg-emerald-500 text-stone-950 px-4 py-2 text-xs font-pixel inline-flex items-center gap-1.5"
            >
              <Plus size={14} /> Add Syllabus Topic
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {topicsScheduledForDate.map((topic) => {
            const sub = subjects.find((s) => s.id === topic.subjectId);
            const sessionIdx = topic.scheduledDates.indexOf(selectedDate);
            const isCompleted = topic.studyLogs?.some((l) => l.sessionIndex === sessionIdx);
            const log = topic.studyLogs?.find((l) => l.sessionIndex === sessionIdx);

            return (
              <div
                key={topic.id}
                className={`pixel-box p-3.5 transition-all ${
                  isCompleted
                    ? 'bg-emerald-50/70 border-emerald-900 opacity-90'
                    : 'bg-white hover:bg-amber-50/30'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  {/* Left: Checkbox & Topic Info */}
                  <div className="flex items-start gap-3">
                    {/* Cute Pixel Checkbox */}
                    <button
                      type="button"
                      onClick={() => {
                        const nextState = !isCompleted;
                        if (nextState) {
                          sound.playCheck();
                          triggerStudyConfetti();
                          // Mark as recently checked for tick animation
                          const key = `${topic.id}-${sessionIdx}`;
                          setRecentlyChecked((prev) => new Set(prev).add(key));
                          setTimeout(() => {
                            setRecentlyChecked((prev) => {
                              const next = new Set(prev);
                              next.delete(key);
                              return next;
                            });
                          }, 600);
                        } else {
                          sound.playBlip();
                        }
                        onToggleSession(topic.id, sessionIdx, selectedDate, nextState);
                      }}
                      className={`pixel-checkbox mt-0.5 flex-shrink-0 ${
                        isCompleted ? 'bg-emerald-500 text-white font-bold' : 'bg-white'
                      }`}
                      title={isCompleted ? 'Mark unstudied' : 'Mark studied for today!'}
                    >
                      {isCompleted ? (
                        <span className={recentlyChecked.has(`${topic.id}-${sessionIdx}`) ? 'tick-pop inline-block' : 'inline-block'}>
                          ✔
                        </span>
                      ) : ''}
                    </button>

                    <div>
                      {/* Subject & Section Badge */}
                      <div className="flex items-center gap-1.5 flex-wrap mb-1">
                        <span className="text-[10px] font-pixel px-2 py-0.5 pixel-box-sm bg-amber-100 text-amber-950 flex items-center gap-1">
                          <span>{sub?.icon || '📚'}</span>
                          <span>{sub?.name || 'Subject'}</span>
                        </span>
                        {topic.section && (
                          <span className="text-[10px] font-mono px-2 py-0.5 pixel-box-sm bg-stone-100 text-stone-700">
                            {topic.section}
                          </span>
                        )}
                        <span className="text-[9px] font-pixel px-1.5 py-0.5 pixel-box-sm bg-purple-100 text-purple-900">
                          Day #{sessionIdx + 1}
                        </span>
                        {isCompleted && (
                          <span className="text-[9px] font-pixel px-1.5 py-0.5 pixel-box-sm bg-emerald-200 text-emerald-950 flex items-center gap-0.5">
                            ★ STUDIED!
                          </span>
                        )}
                      </div>

                      {/* Topic Title */}
                      <h4
                        onClick={() => onOpenTopicDetails(topic)}
                        className={`text-sm font-bold text-stone-900 cursor-pointer hover:text-pink-600 transition-colors ${
                          isCompleted ? 'line-through text-stone-500' : ''
                        }`}
                      >
                        {topic.title}
                      </h4>

                      {/* Notes / Syllabus snippet */}
                      {topic.notes && (
                        <p className="text-xs text-stone-600 mt-1 line-clamp-2 font-cute">
                          💡 {topic.notes}
                        </p>
                      )}

                      {/* Study Log info if completed */}
                      {isCompleted && log && (
                        <div className="mt-1.5 text-[11px] font-mono text-emerald-800 flex items-center gap-2">
                          <span>⏱️ Completed {log.durationMinutes || topic.estimatedMinutes} mins</span>
                          {log.notes && <span>• Note: "{log.notes}"</span>}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right: Actions (Timer / Details / Total Studied) */}
                  <div className="flex items-center gap-2 self-end sm:self-center">
                    <span className="text-xs font-mono text-stone-600 bg-stone-100 px-2 py-1 pixel-box-sm flex items-center gap-1">
                      <Clock size={12} />
                      {topic.estimatedMinutes}m
                    </span>

                    {/* Launch Focus Timer */}
                    <button
                      onClick={() => {
                        sound.playPop();
                        onOpenTimer(topic);
                      }}
                      className="pixel-btn bg-amber-200 hover:bg-amber-300 text-stone-900 px-2.5 py-1.5 text-xs font-pixel flex items-center gap-1"
                      title="Open Focus Timer for this topic"
                    >
                      <Play size={12} />
                      <span className="hidden sm:inline">Timer</span>
                    </button>

                    {/* View Details */}
                    <button
                      onClick={() => {
                        sound.playPop();
                        onOpenTopicDetails(topic);
                      }}
                      className="pixel-btn bg-stone-100 hover:bg-stone-200 text-stone-700 px-2 py-1.5 text-xs font-pixel"
                      title="View all data & schedule history"
                    >
                      🔍
                    </button>
                  </div>
                </div>

                {/* Scheduled Days Tick Marks Strip on the Card */}
                <div className="mt-3 pt-2 border-t border-stone-200/80 flex items-center justify-between text-xs flex-wrap gap-2">
                  <div className="flex items-center gap-1 text-[10px] font-pixel text-stone-500">
                    <span>Interval Progress:</span>
                  </div>
                  <div className="flex items-center gap-1 flex-wrap">
                    {topic.scheduledDates.map((dStr, idx) => {
                      const isPastOrToday = dStr <= todayStr;
                      const sessionDone = topic.studyLogs?.some((l) => l.sessionIndex === idx);
                      const isThisCardDate = dStr === selectedDate;

                      return (
                        <span
                          key={idx}
                          title={`Day ${idx + 1}: ${formatDisplayDate(dStr, true)} ${sessionDone ? '(Completed ✓)' : '(Pending)'}`}
                          className={`inline-flex items-center justify-center text-[10px] px-1.5 py-0.5 pixel-box-sm font-mono ${
                            sessionDone
                              ? 'bg-emerald-400 text-white font-bold'
                              : isThisCardDate
                              ? 'bg-amber-300 text-stone-900 font-bold animate-pulse'
                              : isPastOrToday
                              ? 'bg-rose-100 text-rose-800'
                              : 'bg-stone-100 text-stone-500'
                          }`}
                        >
                          {sessionDone ? '✓' : idx + 1}
                        </span>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
