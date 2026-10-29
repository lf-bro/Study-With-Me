import React, { useState } from 'react';
import {
  Plus,
  Edit,
  Trash2,
  Layers,
} from 'lucide-react';
import { sound } from '../utils/sound';
import { formatMinutes } from '../utils/intervals';

export function SubjectsHub({
  subjects,
  topics,
  onOpenAddSubject,
  onEditSubject,
  onDeleteSubject,
  onOpenAddTopicForSubject,
  onOpenTopicDetails,
}) {
  const [activeSubjectId, setActiveSubjectId] = useState(subjects[0]?.id || null);

  const activeSubject = subjects.find((s) => s.id === activeSubjectId) || subjects[0];
  const subjectTopics = topics.filter((t) => t.subjectId === activeSubject?.id);

  // Group topics by section
  const topicsBySection = {};
  if (activeSubject) {
    const allSections = activeSubject.sections || ['General'];
    allSections.forEach((sec) => {
      topicsBySection[sec] = [];
    });

    subjectTopics.forEach((t) => {
      const sec = t.section || 'General';
      if (!topicsBySection[sec]) {
        topicsBySection[sec] = [];
      }
      topicsBySection[sec].push(t);
    });
  }

  return (
    <div className="space-y-4">
      {/* Top Header & Add Subject Button */}
      <div className="pixel-box p-3 bg-white flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-pixel text-xs text-stone-900 flex items-center gap-1.5">
            <span>📚</span> Syllabus & Subject Modules Hub
          </h3>
          <p className="text-xs text-stone-500 font-cute">
            Structure your courses into sections, syllabus topics, and review schedules
          </p>
        </div>

        <button
          onClick={() => {
            sound.playPop();
            onOpenAddSubject();
          }}
          className="pixel-btn bg-emerald-400 hover:bg-emerald-500 text-stone-950 px-3.5 py-1.5 text-xs font-pixel flex items-center gap-1"
        >
          <Plus size={14} /> Add Subject
        </button>
      </div>

      {/* Main Two-Column View: Subject Sidebar + Section/Topic Explorer */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        {/* Left Column: Subjects List */}
        <div className="md:col-span-4 space-y-2">
          <div className="text-[11px] font-pixel text-stone-700 px-1">
            Subjects ({subjects.length})
          </div>

          <div className="space-y-2">
            {subjects.map((sub) => {
              const isSelected = sub.id === activeSubject?.id;
              const subTopicCount = topics.filter((t) => t.subjectId === sub.id).length;
              const subMinutes = topics
                .filter((t) => t.subjectId === sub.id)
                .reduce((acc, t) => acc + (t.totalMinutesStudied || 0), 0);

              return (
                <div
                  key={sub.id}
                  onClick={() => {
                    sound.playBlip();
                    setActiveSubjectId(sub.id);
                  }}
                  className={`pixel-box p-3 cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-amber-100/90 border-stone-900 ring-2 ring-stone-900 -translate-y-0.5'
                      : 'bg-white hover:bg-stone-50'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xl p-1 bg-white pixel-box-sm">{sub.icon}</span>
                      <div>
                        <h4 className="font-bold text-stone-900 text-sm leading-tight">
                          {sub.name}
                        </h4>
                        <span className="text-[10px] font-mono text-stone-500 bg-white px-1.5 py-0.2 rounded pixel-box-sm">
                          {sub.category}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          sound.playPop();
                          onEditSubject(sub);
                        }}
                        className="pixel-btn bg-white hover:bg-stone-100 p-1 text-stone-700"
                        title="Edit Subject"
                      >
                        <Edit size={11} />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (confirm(`Delete subject "${sub.name}" and all its topics?`)) {
                            sound.playBlip();
                            onDeleteSubject(sub.id);
                          }
                        }}
                        className="pixel-btn bg-white hover:bg-rose-100 p-1 text-rose-600"
                        title="Delete Subject"
                      >
                        <Trash2 size={11} />
                      </button>
                    </div>
                  </div>

                  <div className="mt-2.5 pt-2 border-t border-stone-300/60 flex items-center justify-between text-[10px] font-mono text-stone-600">
                    <span>{subTopicCount} Topics</span>
                    <span>{formatMinutes(subMinutes)} studied</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Selected Subject Syllabus & Sections */}
        <div className="md:col-span-8">
          {activeSubject ? (
            <div className="pixel-box p-4 bg-white space-y-4">
              {/* Subject Details Header */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-stone-800 pb-3">
                <div className="flex items-center gap-3">
                  <span className="text-3xl p-2 bg-amber-100 pixel-box-sm">{activeSubject.icon}</span>
                  <div>
                    <h3 className="font-pixel text-sm text-stone-900">{activeSubject.name}</h3>
                    <p className="text-xs text-stone-500 font-cute">
                      {activeSubject.description || `Category: ${activeSubject.category}`}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => {
                    sound.playPop();
                    onOpenAddTopicForSubject(activeSubject.id);
                  }}
                  className="pixel-btn bg-pink-300 hover:bg-pink-400 text-stone-950 px-3 py-1.5 text-xs font-pixel flex items-center gap-1"
                >
                  <Plus size={13} /> Add Topic Here
                </button>
              </div>

              {/* Sections Breakdown */}
              <div className="space-y-4">
                {Object.entries(topicsBySection).map(([sectionName, secTopics]) => (
                  <div key={sectionName} className="pixel-box-sm p-3 bg-stone-50 space-y-2">
                    <div className="flex items-center justify-between border-b border-stone-200 pb-1.5">
                      <div className="flex items-center gap-1.5 text-xs font-pixel text-stone-800">
                        <Layers size={13} className="text-pink-600" />
                        <span>{sectionName}</span>
                      </div>
                      <span className="text-[10px] font-mono text-stone-500 bg-white px-2 py-0.5 rounded pixel-box-sm">
                        {secTopics.length} Topic{secTopics.length === 1 ? '' : 's'}
                      </span>
                    </div>

                    {secTopics.length === 0 ? (
                      <div className="text-stone-400 text-xs py-2 text-center italic font-cute">
                        No topics assigned to this section yet.
                      </div>
                    ) : (
                      <div className="space-y-1.5">
                        {secTopics.map((topic) => {
                          const completed = topic.studyLogs?.length || 0;
                          const total = topic.scheduledDates?.length || 0;
                          return (
                            <div
                              key={topic.id}
                              onClick={() => onOpenTopicDetails(topic)}
                              className="bg-white p-2 pixel-box-sm flex items-center justify-between gap-2 hover:bg-amber-50/50 cursor-pointer transition-colors"
                            >
                              <div className="truncate">
                                <span className="text-xs font-bold text-stone-800 block truncate">
                                  {topic.title}
                                </span>
                                <span className="text-[10px] text-stone-500 font-mono">
                                  Pattern: {topic.schedulePattern?.name}
                                </span>
                              </div>

                              <div className="flex items-center gap-2 flex-shrink-0">
                                <span className="text-[10px] font-mono bg-stone-100 px-1.5 py-0.5 pixel-box-sm">
                                  {completed}/{total} days
                                </span>
                                <span className="text-[10px] font-mono bg-emerald-100 text-emerald-900 px-1.5 py-0.5 pixel-box-sm">
                                  {formatMinutes(topic.totalMinutesStudied || 0)}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="pixel-box p-8 bg-white text-center">
              <p className="text-stone-500 font-pixel text-xs">No Subject Selected</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
