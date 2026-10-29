import React, { useState } from 'react';
import {
  formatDisplayDate,
  getTodayStr,
  formatMinutes,
} from '../utils/intervals';
import {
  Search,
  Clock,
  Edit,
  Trash2,
  Plus,
  Play,
} from 'lucide-react';
import { sound } from '../utils/sound';
import { triggerStudyConfetti } from '../utils/confetti';

export function TopicsMasterGrid({
  subjects,
  topics,
  onToggleSession,
  onOpenTimer,
  onEditTopic,
  onDeleteTopic,
  onOpenAddTopic,
  onOpenTopicDetails,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubjectId, setSelectedSubjectId] = useState('ALL');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL'); // 'ALL' | 'DUE_TODAY' | 'COMPLETED' | 'IN_PROGRESS'

  const todayStr = getTodayStr();

  // Extract unique categories from subjects
  const categories = ['ALL', ...new Set(subjects.map((s) => s.category).filter(Boolean))];

  // Filter topics
  const filteredTopics = topics.filter((topic) => {
    const sub = subjects.find((s) => s.id === topic.subjectId);

    // Subject filter
    if (selectedSubjectId !== 'ALL' && topic.subjectId !== selectedSubjectId) {
      return false;
    }

    // Category filter
    if (selectedCategory !== 'ALL' && sub?.category !== selectedCategory) {
      return false;
    }

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchesTitle = topic.title.toLowerCase().includes(q);
      const matchesNotes = topic.notes?.toLowerCase().includes(q);
      const matchesSubject = sub?.name.toLowerCase().includes(q);
      const matchesSection = topic.section?.toLowerCase().includes(q);
      if (!matchesTitle && !matchesNotes && !matchesSubject && !matchesSection) {
        return false;
      }
    }

    // Status filter
    const totalSessions = topic.scheduledDates?.length || 0;
    const completedSessions = topic.studyLogs?.length || 0;
    const isDueToday = topic.scheduledDates?.includes(todayStr);

    if (statusFilter === 'DUE_TODAY' && !isDueToday) return false;
    if (statusFilter === 'COMPLETED' && completedSessions < totalSessions) return false;
    if (statusFilter === 'IN_PROGRESS' && (completedSessions === totalSessions || totalSessions === 0)) return false;

    return true;
  });

  return (
    <div className="space-y-4">
      {/* Top Filter and Search Bar */}
      <div className="pixel-box p-3 bg-white space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Search Box */}
          <div className="relative flex-1 min-w-[200px]">
            <Search size={14} className="absolute left-2.5 top-2.5 text-stone-400" />
            <input
              type="text"
              placeholder="Search topics, syllabus notes, subjects..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pixel-input pl-8 pr-3 py-1.5 text-xs bg-stone-50"
            />
          </div>

          {/* New Topic Button */}
          <button
            onClick={() => {
              sound.playPop();
              onOpenAddTopic();
            }}
            className="pixel-btn bg-emerald-400 hover:bg-emerald-500 text-stone-950 px-3.5 py-1.5 text-xs font-pixel flex items-center gap-1.5 flex-shrink-0"
          >
            <Plus size={14} />
            <span>Add Topic</span>
          </button>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-stone-200">
          {/* Subject Select */}
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] font-pixel text-stone-600">Subject:</span>
            <select
              value={selectedSubjectId}
              onChange={(e) => {
                sound.playBlip();
                setSelectedSubjectId(e.target.value);
              }}
              className="pixel-input text-xs px-2 py-1 bg-white font-medium"
            >
              <option value="ALL">All Subjects ({subjects.length})</option>
              {subjects.map((sub) => (
                <option key={sub.id} value={sub.id}>
                  {sub.icon} {sub.name}
                </option>
              ))}
            </select>
          </div>

          {/* Category Select */}
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] font-pixel text-stone-600">Category:</span>
            <select
              value={selectedCategory}
              onChange={(e) => {
                sound.playBlip();
                setSelectedCategory(e.target.value);
              }}
              className="pixel-input text-xs px-2 py-1 bg-white font-medium"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'ALL' ? 'All Categories' : cat}
                </option>
              ))}
            </select>
          </div>

          {/* Status Quick Filter */}
          <div className="flex items-center gap-1 ml-auto flex-wrap">
            {[
              { id: 'ALL', label: 'All Topics' },
              { id: 'DUE_TODAY', label: 'Due Today ★' },
              { id: 'IN_PROGRESS', label: 'In Progress ⏳' },
              { id: 'COMPLETED', label: 'Completed ✔' },
            ].map((btn) => (
              <button
                key={btn.id}
                onClick={() => {
                  sound.playBlip();
                  setStatusFilter(btn.id);
                }}
                className={`pixel-btn text-[10px] font-pixel px-2 py-1 ${
                  statusFilter === btn.id
                    ? 'bg-amber-200 text-stone-900 ring-1 ring-black'
                    : 'bg-stone-100 hover:bg-stone-200 text-stone-600'
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Topics Master Overview Grid */}
      {filteredTopics.length === 0 ? (
        <div className="pixel-box p-8 bg-white text-center space-y-3">
          <div className="text-4xl animate-bounce">🔍</div>
          <h4 className="font-pixel text-xs text-stone-800">No Matching Topics Found</h4>
          <p className="text-xs text-stone-600 font-cute">
            Try adjusting your search or filters, or add your first topic!
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredTopics.map((topic) => {
            const sub = subjects.find((s) => s.id === topic.subjectId);
            const totalSessions = topic.scheduledDates?.length || 0;
            const completedCount = topic.studyLogs?.length || 0;
            const percent = totalSessions > 0 ? Math.round((completedCount / totalSessions) * 100) : 0;
            const isDueToday = topic.scheduledDates?.includes(todayStr);

            return (
              <div
                key={topic.id}
                className="pixel-box p-4 bg-white hover:bg-amber-50/20 transition-all space-y-3"
              >
                {/* Header: Subject, Section, Title & Actions */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-200/80 pb-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[11px] font-pixel px-2 py-0.5 pixel-box-sm bg-amber-100 text-amber-950 flex items-center gap-1">
                      <span>{sub?.icon || '📚'}</span>
                      <span>{sub?.name || 'Subject'}</span>
                    </span>

                    {topic.section && (
                      <span className="text-[10px] font-mono px-2 py-0.5 pixel-box-sm bg-stone-100 text-stone-700">
                        {topic.section}
                      </span>
                    )}

                    {sub?.category && (
                      <span className="text-[9px] font-mono px-1.5 py-0.5 pixel-box-sm bg-pink-100 text-pink-900">
                        {sub.category}
                      </span>
                    )}

                    {isDueToday && (
                      <span className="text-[9px] font-pixel px-1.5 py-0.5 pixel-box-sm bg-rose-500 text-white animate-pulse">
                        DUE TODAY!
                      </span>
                    )}
                  </div>

                  {/* Actions (Timer, Edit, Delete) */}
                  <div className="flex items-center gap-1.5 self-end sm:self-center">
                    <button
                      onClick={() => {
                        sound.playPop();
                        onOpenTimer(topic);
                      }}
                      className="pixel-btn bg-amber-200 hover:bg-amber-300 text-stone-900 px-2 py-1 text-[10px] font-pixel flex items-center gap-1"
                      title="Open Focus Timer"
                    >
                      <Play size={11} /> Timer
                    </button>

                    <button
                      onClick={() => {
                        sound.playPop();
                        onEditTopic(topic);
                      }}
                      className="pixel-btn bg-stone-100 hover:bg-stone-200 text-stone-700 p-1 text-[10px]"
                      title="Edit Topic & Schedule"
                    >
                      <Edit size={12} />
                    </button>

                    <button
                      onClick={() => {
                        if (confirm(`Delete topic "${topic.title}"?`)) {
                          sound.playBlip();
                          onDeleteTopic(topic.id);
                        }
                      }}
                      className="pixel-btn bg-stone-100 hover:bg-red-100 text-red-600 p-1 text-[10px]"
                      title="Delete Topic"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>

                {/* Main Content: Title, Notes, Stats */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div className="flex-1">
                    <h3
                      onClick={() => onOpenTopicDetails(topic)}
                      className="text-base font-bold text-stone-900 hover:text-pink-600 cursor-pointer transition-colors"
                    >
                      {topic.title}
                    </h3>

                    {topic.notes && (
                      <p className="text-xs text-stone-600 mt-1 font-cute">
                        {topic.notes}
                      </p>
                    )}

                    <div className="text-[11px] text-stone-500 font-mono mt-1 flex items-center gap-3">
                      <span>Pattern: {topic.schedulePattern?.name || 'Custom Interval'}</span>
                      <span>•</span>
                      <span>Starts: {formatDisplayDate(topic.startDate, false)}</span>
                    </div>
                  </div>

                  {/* Summary Metric Badges */}
                  <div className="flex items-center gap-3 flex-wrap">
                    {/* Number of days studied */}
                    <div className="bg-stone-50 pixel-box-sm px-3 py-1.5 text-center min-w-[100px]">
                      <div className="text-[9px] font-pixel text-stone-500 uppercase">
                        Days Studied
                      </div>
                      <div className="font-pixel text-xs font-bold text-stone-900 mt-0.5">
                        {completedCount} / {totalSessions}
                        <span className="text-[10px] text-emerald-600 ml-1 font-mono">
                          ({percent}%)
                        </span>
                      </div>
                    </div>

                    {/* Total Time Studied */}
                    <div className="bg-stone-50 pixel-box-sm px-3 py-1.5 text-center min-w-[90px]">
                      <div className="text-[9px] font-pixel text-stone-500 uppercase">
                        Study Time
                      </div>
                      <div className="font-pixel text-xs font-bold text-stone-900 mt-0.5 flex items-center justify-center gap-1">
                        <Clock size={11} className="text-pink-600" />
                        <span>{formatMinutes(topic.totalMinutesStudied || 0)}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="w-full bg-stone-200 h-2.5 pixel-box-sm overflow-hidden p-0.5">
                  <div
                    className="bg-emerald-500 h-full transition-all duration-300"
                    style={{ width: `${percent}%` }}
                  ></div>
                </div>

                {/* THE REQUESTED TICK MARKS MATRIX STRIP */}
                <div className="bg-stone-50 p-2.5 pixel-box-sm space-y-1.5">
                  <div className="flex items-center justify-between text-[10px] font-pixel text-stone-700">
                    <span className="flex items-center gap-1">
                      <span>✓</span> Day-by-Day Reading & Checking Tick Marks:
                    </span>
                    <span className="font-mono text-stone-500">
                      Click any box to check/uncheck study day
                    </span>
                  </div>

                  {/* Tick Marks Grid */}
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1 pt-0.5">
                    {topic.scheduledDates?.map((dateStr, sessionIdx) => {
                      const isCompleted = topic.studyLogs?.some((l) => l.sessionIndex === sessionIdx);
                      const isTodayDate = dateStr === todayStr;
                      const isOverdue = dateStr < todayStr && !isCompleted;
                      const log = topic.studyLogs?.find((l) => l.sessionIndex === sessionIdx);

                      return (
                        <button
                          key={sessionIdx}
                          type="button"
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
                          title={`Day ${sessionIdx + 1} (${formatDisplayDate(dateStr, true)}): ${
                            isCompleted
                              ? `Completed ✓ (${log?.durationMinutes || topic.estimatedMinutes}m)`
                              : isTodayDate
                              ? 'Due Today! Click to mark studied.'
                              : isOverdue
                              ? 'Overdue from past day! Click to catch up.'
                              : 'Upcoming review day'
                          }`}
                          className={`pixel-btn px-2 py-1 text-center min-w-[70px] flex-shrink-0 transition-all ${
                            isCompleted
                              ? 'bg-emerald-400 border-emerald-950 text-stone-950'
                              : isTodayDate
                              ? 'bg-amber-300 border-amber-950 text-stone-950 ring-2 ring-pink-500 animate-pulse'
                              : isOverdue
                              ? 'bg-rose-100 border-rose-800 text-rose-950'
                              : 'bg-white hover:bg-stone-100 text-stone-600'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1 text-[9px] font-mono leading-none">
                            <span className="font-bold">D{sessionIdx + 1}</span>
                            <span className="text-[11px] font-bold">
                              {isCompleted ? '✔' : isTodayDate ? '★' : isOverdue ? '!' : '○'}
                            </span>
                          </div>
                          <div className="text-[9px] font-pixel mt-0.5 truncate">
                            {formatDisplayDate(dateStr, false)}
                          </div>
                        </button>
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
