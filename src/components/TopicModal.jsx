import React, { useState } from 'react';
import { X, Calendar, Clock, BookOpen, FileText } from 'lucide-react';
import { IntervalBuilder } from './IntervalBuilder';
import { getTodayStr, calculateOffsetsFromStreakAndGaps, calculateDatesFromOffsets } from '../utils/intervals';
import { sound } from '../utils/sound';

export function TopicModal({
  isOpen,
  onClose,
  onSave,
  subjects = [],
  topicToEdit = null,
  initialSubjectId = null,
}) {
  const defaultSubId = topicToEdit?.subjectId || initialSubjectId || (subjects.length > 0 ? subjects[0].id : '');
  const [subjectId, setSubjectId] = useState(defaultSubId);

  const currentSubject = subjects.find((s) => s.id === subjectId) || subjects[0];
  const [section, setSection] = useState(
    topicToEdit?.section || (currentSubject?.sections?.[0] || 'General')
  );

  const [title, setTitle] = useState(topicToEdit?.title || '');
  const [notes, setNotes] = useState(topicToEdit?.notes || '');
  const [estimatedMinutes, setEstimatedMinutes] = useState(topicToEdit?.estimatedMinutes || 30);
  const [startDate, setStartDate] = useState(topicToEdit?.startDate || getTodayStr());

  const [schedulePattern, setSchedulePattern] = useState(
    topicToEdit?.schedulePattern || {
      presetId: 'user_staggered',
      name: '3 Days Daily + Staggered Gaps (1, 2, 3...)',
      consecutiveDays: 3,
      gaps: [1, 2, 3, 2, 1],
      offsets: [0, 1, 2, 4, 7, 11, 14, 16],
    }
  );

  if (!isOpen) return null;

  const handleSubjectChange = (newSubId) => {
    sound.playBlip();
    setSubjectId(newSubId);
    const sub = subjects.find((s) => s.id === newSubId);
    if (sub && sub.sections && sub.sections.length > 0) {
      setSection(sub.sections[0]);
    } else {
      setSection('General');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !subjectId) return;

    sound.playCheck();

    // Ensure scheduledDates are generated from offsets and startDate
    const offsets = schedulePattern.offsets || calculateOffsetsFromStreakAndGaps(schedulePattern.consecutiveDays || 3, schedulePattern.gaps || [1, 2, 3]);
    const scheduledDates = calculateDatesFromOffsets(startDate, offsets);

    onSave({
      id: topicToEdit?.id || `top-${Date.now()}`,
      subjectId,
      section,
      title: title.trim(),
      notes: notes.trim(),
      estimatedMinutes: Number(estimatedMinutes) || 30,
      startDate,
      schedulePattern: {
        ...schedulePattern,
        offsets,
      },
      scheduledDates,
      studyLogs: topicToEdit?.studyLogs || [],
      totalMinutesStudied: topicToEdit?.totalMinutesStudied || 0,
      createdAt: topicToEdit?.createdAt || new Date().toISOString(),
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="pixel-box bg-[#fffdfa] w-full max-w-2xl max-h-[92vh] overflow-y-auto p-5 relative animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between border-b-2 border-stone-800 pb-3 mb-4">
          <div>
            <h3 className="font-pixel text-sm text-stone-900 flex items-center gap-1.5">
              <span>📝</span> {topicToEdit ? 'Edit Syllabus Topic' : 'Add New Topic & Schedule'}
            </h3>
            <p className="text-xs text-stone-500 font-cute">
              Configure topic syllabus details and custom repetition intervals
            </p>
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

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Subject & Section Selector */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Subject */}
            <div>
              <label className="block text-xs font-pixel text-stone-800 mb-1 flex items-center gap-1">
                <BookOpen size={12} /> Target Subject *
              </label>
              <select
                value={subjectId}
                onChange={(e) => handleSubjectChange(e.target.value)}
                className="w-full pixel-input px-3 py-2 text-xs bg-white"
                required
              >
                {subjects.map((sub) => (
                  <option key={sub.id} value={sub.id}>
                    {sub.icon} {sub.name} ({sub.category})
                  </option>
                ))}
              </select>
            </div>

            {/* Section */}
            <div>
              <label className="block text-xs font-pixel text-stone-800 mb-1 flex items-center gap-1">
                <span>📑</span> Section / Chapter
              </label>
              <select
                value={section}
                onChange={(e) => setSection(e.target.value)}
                className="w-full pixel-input px-3 py-2 text-xs bg-white"
              >
                {currentSubject?.sections?.map((sec, idx) => (
                  <option key={idx} value={sec}>
                    {sec}
                  </option>
                ))}
                <option value="General">General / Other</option>
              </select>
            </div>
          </div>

          {/* Topic Title */}
          <div>
            <label className="block text-xs font-pixel text-stone-800 mb-1">
              Topic / Syllabus Item Title *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Krebs Cycle, Dynamic Programming, Organic Chemistry..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full pixel-input px-3 py-2 text-sm bg-white font-medium"
            />
          </div>

          {/* Start Date & Estimated Time */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-pixel text-stone-800 mb-1 flex items-center gap-1">
                <Calendar size={12} /> Start Date (Day 1)
              </label>
              <input
                type="date"
                required
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full pixel-input px-3 py-2 text-xs bg-white font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-pixel text-stone-800 mb-1 flex items-center gap-1">
                <Clock size={12} /> Target Minutes Per Session
              </label>
              <input
                type="number"
                min="5"
                max="240"
                step="5"
                value={estimatedMinutes}
                onChange={(e) => setEstimatedMinutes(e.target.value)}
                className="w-full pixel-input px-3 py-2 text-xs bg-white font-mono"
              />
            </div>
          </div>

          {/* Syllabus / Revision Notes */}
          <div>
            <label className="block text-xs font-pixel text-stone-800 mb-1 flex items-center gap-1">
              <FileText size={12} /> Study Notes / Key Points (Optional)
            </label>
            <textarea
              rows={2}
              placeholder="What to focus on during this topic's reading sessions? Important formulas, diagrams, questions..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full pixel-input px-3 py-1.5 text-xs bg-white"
            />
          </div>

          {/* Interval Builder Section */}
          <div className="pt-2 border-t-2 border-stone-800">
            <IntervalBuilder
              startDate={startDate}
              value={schedulePattern}
              onChange={(updatedPattern) => setSchedulePattern(updatedPattern)}
            />
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-2 pt-3 border-t-2 border-stone-800">
            <button
              type="button"
              onClick={() => {
                sound.playPop();
                onClose();
              }}
              className="pixel-btn bg-stone-100 hover:bg-stone-200 px-4 py-2 text-xs font-pixel text-stone-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="pixel-btn bg-emerald-400 hover:bg-emerald-500 text-stone-900 px-5 py-2 text-xs font-pixel flex items-center gap-1.5"
            >
              <span>💾</span> Save Topic & Schedule
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
