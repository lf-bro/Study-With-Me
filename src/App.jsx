import React, { useState } from 'react';
import {
  Calendar,
  CheckSquare,
  Layers,
  Award,
  Plus,
  Play,
} from 'lucide-react';
import { loadAppData, saveAppData, generateFreshData } from './utils/storage';
import { sound } from './utils/sound';
import { getTodayStr } from './utils/intervals';
import { triggerStarBurst } from './utils/confetti';

import { PixelBuddy } from './components/PixelBuddy';
import { TodayChecklist } from './components/TodayChecklist';
import { TopicsMasterGrid } from './components/TopicsMasterGrid';
import { SubjectsHub } from './components/SubjectsHub';
import { DataStatsView } from './components/DataStatsView';
import { SubjectModal } from './components/SubjectModal';
import { TopicModal } from './components/TopicModal';
import { TopicDetailsModal } from './components/TopicDetailsModal';
import { StudyTimer } from './components/StudyTimer';
import { OnboardingScreen } from './components/OnboardingScreen';

export default function App() {
  const [appData, setAppData] = useState(() => loadAppData());
  const [activeTab, setActiveTab] = useState('TODAY');

  // Modal States
  const [isSubjectModalOpen, setIsSubjectModalOpen] = useState(false);
  const [subjectToEdit, setSubjectToEdit] = useState(null);

  const [isTopicModalOpen, setIsTopicModalOpen] = useState(false);
  const [topicToEdit, setTopicToEdit] = useState(null);
  const [initialSubjectIdForTopic, setInitialSubjectIdForTopic] = useState(null);

  const [selectedTopicDetails, setSelectedTopicDetails] = useState(null);

  // Focus Timer Drawer / Modal
  const [isTimerOpen, setIsTimerOpen] = useState(false);
  const [timerTopic, setTimerTopic] = useState(null);

  const [soundEnabled, setSoundEnabled] = useState(
    appData.settings?.soundEnabled ?? true
  );

  const todayStr = getTodayStr();

  // ─── Onboarding gate: show name entry if no name saved yet ────────────────
  const needsOnboarding = !appData?.userProfile?.name;

  const handleOnboardingComplete = ({ name, petType }) => {
    const freshData = generateFreshData(name);
    freshData.userProfile.petType = petType;
    saveAppData(freshData);
    setAppData(freshData);
  };

  if (needsOnboarding) {
    return <OnboardingScreen onComplete={handleOnboardingComplete} />;
  }
  // ──────────────────────────────────────────────────────────────────────────

  // Sync state changes to storage
  const updateAppData = (updater) => {
    setAppData((prev) => {
      const nextData = typeof updater === 'function' ? updater(prev) : updater;
      saveAppData(nextData);
      return nextData;
    });
  };

  // Check if today has study sessions due
  const dueTodayCount = appData.topics.filter((t) =>
    t.scheduledDates?.includes(todayStr)
  ).length;

  // Toggle study session for a topic
  const handleToggleSession = (topicId, sessionIdx, dateStr, isCompleted, customMinutes = null) => {
    updateAppData((prev) => {
      const updatedTopics = prev.topics.map((t) => {
        if (t.id !== topicId) return t;

        let logs = [...(t.studyLogs || [])];
        let totalMinutes = t.totalMinutesStudied || 0;
        const estMins = customMinutes || t.estimatedMinutes || 30;

        if (isCompleted) {
          if (!logs.some((l) => l.sessionIndex === sessionIdx)) {
            logs.push({
              sessionIndex: sessionIdx,
              scheduledDate: dateStr,
              completedAt: new Date().toISOString(),
              durationMinutes: estMins,
              notes: 'Checked as studied',
            });
            totalMinutes += estMins;
          }
        } else {
          const existing = logs.find((l) => l.sessionIndex === sessionIdx);
          if (existing) {
            totalMinutes = Math.max(0, totalMinutes - (existing.durationMinutes || estMins));
            logs = logs.filter((l) => l.sessionIndex !== sessionIdx);
          }
        }

        return { ...t, studyLogs: logs, totalMinutesStudied: totalMinutes };
      });

      const oldXp = prev.userProfile?.xp || 0;
      const newXp = isCompleted ? oldXp + 35 : Math.max(0, oldXp - 35);
      const prevStreak = prev.userProfile?.streak || 0;

      let updatedStreak = prevStreak;
      if (isCompleted && prev.userProfile?.lastActiveDate !== todayStr) {
        updatedStreak = prevStreak + 1;
      }

      if (Math.floor(newXp / 100) > Math.floor(oldXp / 100)) {
        sound.playLevelUp();
        triggerStarBurst();
      }

      return {
        ...prev,
        topics: updatedTopics,
        userProfile: {
          ...prev.userProfile,
          xp: newXp,
          streak: updatedStreak,
          lastActiveDate: todayStr,
        },
      };
    });
  };

  const handleSaveSubject = (savedSubject) => {
    updateAppData((prev) => {
      const exists = prev.subjects.some((s) => s.id === savedSubject.id);
      const subjects = exists
        ? prev.subjects.map((s) => (s.id === savedSubject.id ? savedSubject : s))
        : [...prev.subjects, savedSubject];
      return { ...prev, subjects };
    });
  };

  const handleDeleteSubject = (subjectId) => {
    updateAppData((prev) => {
      const subjects = prev.subjects.filter((s) => s.id !== subjectId);
      const topics = prev.topics.filter((t) => t.subjectId !== subjectId);
      return { ...prev, subjects, topics };
    });
  };

  const handleSaveTopic = (savedTopic) => {
    updateAppData((prev) => {
      const exists = prev.topics.some((t) => t.id === savedTopic.id);
      const topics = exists
        ? prev.topics.map((t) => (t.id === savedTopic.id ? savedTopic : t))
        : [...prev.topics, savedTopic];
      return { ...prev, topics };
    });
  };

  const handleDeleteTopic = (topicId) => {
    updateAppData((prev) => {
      const topics = prev.topics.filter((t) => t.id !== topicId);
      return { ...prev, topics };
    });
  };

  const handleCompleteTimerSession = (topic, loggedMinutes) => {
    const todayIndex = topic.scheduledDates?.indexOf(todayStr);
    const sessionIdx = todayIndex >= 0 ? todayIndex : 0;
    handleToggleSession(topic.id, sessionIdx, todayStr, true, loggedMinutes);
  };

  return (
    <div className="min-h-screen pb-16 font-cute">
      {/* Top Cute Retro Header */}
      <header className="bg-[#ffeedd] border-b-4 border-stone-900 sticky top-0 z-40 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 pixel-box-sm bg-pink-400 flex items-center justify-center text-xl shadow-[2px_2px_0px_#000]">
              ✏️
            </div>
            <div>
              <h1 className="font-pixel text-xs sm:text-sm text-stone-900 tracking-wide flex items-center gap-1.5">
                <span>STUDY WITH ME</span>
                <span className="text-[10px] text-pink-600 font-pixel">★</span>
              </h1>
              <p className="text-[11px] text-stone-600 font-mono hidden sm:block">
                Hey, <span className="text-pink-600 font-bold">{appData.userProfile?.name}</span>! Let's study ✨
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                sound.playPop();
                setTimerTopic(appData.topics[0] || null);
                setIsTimerOpen(true);
              }}
              className="pixel-btn bg-amber-200 hover:bg-amber-300 text-stone-900 px-3 py-1.5 text-xs font-pixel flex items-center gap-1.5"
            >
              <Play size={13} />
              <span className="hidden sm:inline">Focus Timer</span>
            </button>

            <button
              onClick={() => {
                sound.playPop();
                setTopicToEdit(null);
                setInitialSubjectIdForTopic(appData.subjects[0]?.id || null);
                setIsTopicModalOpen(true);
              }}
              className="pixel-btn bg-pink-400 hover:bg-pink-500 text-white px-3 py-1.5 text-xs font-pixel flex items-center gap-1"
            >
              <Plus size={14} />
              <span className="hidden sm:inline">Add Topic</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 pt-4 space-y-4">
        {/* Pixel Buddy Mascot Bar */}
        <PixelBuddy
          userProfile={appData.userProfile}
          onUpdateProfile={(updatedProfile) =>
            updateAppData((prev) => ({ ...prev, userProfile: updatedProfile }))
          }
          soundEnabled={soundEnabled}
          onToggleSound={(enabled) => {
            setSoundEnabled(enabled);
            updateAppData((prev) => ({
              ...prev,
              settings: { ...prev.settings, soundEnabled: enabled },
            }));
          }}
        />

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 select-none">
          <button
            onClick={() => { sound.playPop(); setActiveTab('TODAY'); }}
            className={`pixel-btn px-4 py-2 text-xs font-pixel flex items-center gap-2 whitespace-nowrap transition-all ${
              activeTab === 'TODAY'
                ? 'bg-emerald-300 text-emerald-950 font-bold -translate-y-0.5'
                : 'bg-white hover:bg-stone-50 text-stone-700'
            }`}
          >
            <CheckSquare size={14} />
            <span>Daily Checklist</span>
            {dueTodayCount > 0 && (
              <span className="bg-pink-500 text-white text-[9px] px-1.5 py-0.2 rounded font-mono">
                {dueTodayCount}
              </span>
            )}
          </button>

          <button
            onClick={() => { sound.playPop(); setActiveTab('MATRIX'); }}
            className={`pixel-btn px-4 py-2 text-xs font-pixel flex items-center gap-2 whitespace-nowrap transition-all ${
              activeTab === 'MATRIX'
                ? 'bg-amber-300 text-amber-950 font-bold -translate-y-0.5'
                : 'bg-white hover:bg-stone-50 text-stone-700'
            }`}
          >
            <Calendar size={14} />
            <span>All Data & Tick Marks</span>
            <span className="bg-stone-200 text-stone-800 text-[9px] px-1.5 py-0.2 rounded font-mono">
              {appData.topics.length}
            </span>
          </button>

          <button
            onClick={() => { sound.playPop(); setActiveTab('SUBJECTS'); }}
            className={`pixel-btn px-4 py-2 text-xs font-pixel flex items-center gap-2 whitespace-nowrap transition-all ${
              activeTab === 'SUBJECTS'
                ? 'bg-sky-300 text-sky-950 font-bold -translate-y-0.5'
                : 'bg-white hover:bg-stone-50 text-stone-700'
            }`}
          >
            <Layers size={14} />
            <span>Subjects & Syllabus</span>
            <span className="bg-stone-200 text-stone-800 text-[9px] px-1.5 py-0.2 rounded font-mono">
              {appData.subjects.length}
            </span>
          </button>

          <button
            onClick={() => { sound.playPop(); setActiveTab('STATS'); }}
            className={`pixel-btn px-4 py-2 text-xs font-pixel flex items-center gap-2 whitespace-nowrap transition-all ${
              activeTab === 'STATS'
                ? 'bg-purple-300 text-purple-950 font-bold -translate-y-0.5'
                : 'bg-white hover:bg-stone-50 text-stone-700'
            }`}
          >
            <Award size={14} />
            <span>Stats & Storage</span>
          </button>
        </div>

        {/* Tab 1: Daily Study Checklist */}
        {activeTab === 'TODAY' && (
          <TodayChecklist
            subjects={appData.subjects}
            topics={appData.topics}
            onToggleSession={handleToggleSession}
            onOpenTimer={(topic) => { setTimerTopic(topic); setIsTimerOpen(true); }}
            onOpenAddTopic={() => {
              setTopicToEdit(null);
              setInitialSubjectIdForTopic(appData.subjects[0]?.id || null);
              setIsTopicModalOpen(true);
            }}
            onOpenTopicDetails={(topic) => setSelectedTopicDetails(topic)}
          />
        )}

        {/* Tab 2: All Data & Tick Marks Master Grid */}
        {activeTab === 'MATRIX' && (
          <TopicsMasterGrid
            subjects={appData.subjects}
            topics={appData.topics}
            onToggleSession={handleToggleSession}
            onOpenTimer={(topic) => { setTimerTopic(topic); setIsTimerOpen(true); }}
            onEditTopic={(topic) => { setTopicToEdit(topic); setIsTopicModalOpen(true); }}
            onDeleteTopic={handleDeleteTopic}
            onOpenAddTopic={() => {
              setTopicToEdit(null);
              setInitialSubjectIdForTopic(appData.subjects[0]?.id || null);
              setIsTopicModalOpen(true);
            }}
            onOpenTopicDetails={(topic) => setSelectedTopicDetails(topic)}
          />
        )}

        {/* Tab 3: Subjects & Syllabus Hub */}
        {activeTab === 'SUBJECTS' && (
          <SubjectsHub
            subjects={appData.subjects}
            topics={appData.topics}
            onOpenAddSubject={() => { setSubjectToEdit(null); setIsSubjectModalOpen(true); }}
            onEditSubject={(subject) => { setSubjectToEdit(subject); setIsSubjectModalOpen(true); }}
            onDeleteSubject={handleDeleteSubject}
            onOpenAddTopicForSubject={(subId) => {
              setTopicToEdit(null);
              setInitialSubjectIdForTopic(subId);
              setIsTopicModalOpen(true);
            }}
            onOpenTopicDetails={(topic) => setSelectedTopicDetails(topic)}
          />
        )}

        {/* Tab 4: Stats & Storage Backup */}
        {activeTab === 'STATS' && (
          <DataStatsView
            appData={appData}
            onResetData={(newData) => {
              saveAppData(newData);
              setAppData(newData);
            }}
            onImportData={(importedData) => {
              saveAppData(importedData);
              setAppData(importedData);
            }}
          />
        )}
      </main>

      {/* Floating Focus Timer */}
      {isTimerOpen && (
        <div className="fixed bottom-4 right-4 z-50 w-80 sm:w-96 animate-in slide-in-from-bottom duration-200">
          <StudyTimer
            key={timerTopic?.id || 'timer'}
            activeTopic={timerTopic}
            onCompleteSession={handleCompleteTimerSession}
            onClose={() => setIsTimerOpen(false)}
          />
        </div>
      )}

      {/* Subject Modal */}
      {isSubjectModalOpen && (
        <SubjectModal
          key={subjectToEdit?.id || 'new-sub'}
          isOpen={isSubjectModalOpen}
          subjectToEdit={subjectToEdit}
          onClose={() => { setIsSubjectModalOpen(false); setSubjectToEdit(null); }}
          onSave={handleSaveSubject}
        />
      )}

      {/* Topic Modal */}
      {isTopicModalOpen && (
        <TopicModal
          key={topicToEdit?.id || `new-top-${initialSubjectIdForTopic || 'default'}`}
          isOpen={isTopicModalOpen}
          topicToEdit={topicToEdit}
          subjects={appData.subjects}
          initialSubjectId={initialSubjectIdForTopic}
          onClose={() => { setIsTopicModalOpen(false); setTopicToEdit(null); }}
          onSave={handleSaveTopic}
        />
      )}

      {/* Topic Details Modal */}
      <TopicDetailsModal
        isOpen={!!selectedTopicDetails}
        topic={selectedTopicDetails}
        subject={appData.subjects.find((s) => s.id === selectedTopicDetails?.subjectId)}
        onToggleSession={handleToggleSession}
        onOpenTimer={(topic) => { setTimerTopic(topic); setIsTimerOpen(true); }}
        onEditTopic={(topic) => {
          setSelectedTopicDetails(null);
          setTopicToEdit(topic);
          setIsTopicModalOpen(true);
        }}
        onDeleteTopic={(topicId) => {
          setSelectedTopicDetails(null);
          handleDeleteTopic(topicId);
        }}
        onClose={() => setSelectedTopicDetails(null)}
      />
    </div>
  );
}
