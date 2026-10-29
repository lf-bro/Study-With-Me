import React, { useRef } from 'react';
import {
  Download,
  Upload,
  RefreshCw,
  Cookie,
  HardDrive,
  Award,
  Flame,
} from 'lucide-react';
import { formatMinutes } from '../utils/intervals';
import { sound } from '../utils/sound';
import { exportDataToJson, importDataFromJson, generateFreshData } from '../utils/storage';
import { triggerStudyConfetti } from '../utils/confetti';

export function DataStatsView({
  appData,
  onResetData,
  onImportData,
}) {
  const fileInputRef = useRef(null);

  const { topics = [], userProfile = {} } = appData;

  // Compute stats
  const totalTopics = topics.length;
  const totalSessionsCompleted = topics.reduce(
    (acc, t) => acc + (t.studyLogs?.length || 0),
    0
  );
  const totalMinutesStudied = topics.reduce(
    (acc, t) => acc + (t.totalMinutesStudied || 0),
    0
  );
  const totalScheduledSessions = topics.reduce(
    (acc, t) => acc + (t.scheduledDates?.length || 0),
    0
  );

  const overallPercent = totalScheduledSessions > 0
    ? Math.round((totalSessionsCompleted / totalScheduledSessions) * 100)
    : 0;

  // Handle Export
  const handleExport = () => {
    sound.playCheck();
    triggerStudyConfetti();
    exportDataToJson(appData);
  };

  // Handle Import File
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result;
      if (typeof content === 'string') {
        const res = importDataFromJson(content);
        if (res.success) {
          sound.playLevelUp();
          triggerStudyConfetti();
          onImportData(res.data);
          alert('Study data successfully restored!');
        } else {
          alert('Error importing data: ' + res.error);
        }
      }
    };
    reader.readAsText(file);
  };

  const handleResetToDemo = () => {
    if (confirm('Reset your study plan? This clears all subjects, topics and progress but keeps your name and settings.')) {
      sound.playPop();
      // Preserve the user's name and pet when resetting
      const freshData = generateFreshData(appData?.userProfile?.name || '');
      freshData.userProfile.petType = appData?.userProfile?.petType || 'cat';
      onResetData(freshData);
    }
  };

  return (
    <div className="space-y-4">
      {/* Top Banner */}
      <div className="pixel-box p-4 bg-gradient-to-r from-purple-50 via-pink-50 to-amber-50 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-pixel text-xs text-stone-900 flex items-center gap-1.5">
            <Award className="text-amber-500" size={16} /> Study Hall of Fame & Achievements
          </h3>
          <p className="text-xs text-stone-600 font-cute">
            Track your total hours, streak records, and local storage / cookie backups
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExport}
            className="pixel-btn bg-emerald-300 hover:bg-emerald-400 text-emerald-950 px-3 py-1.5 text-xs font-pixel flex items-center gap-1"
          >
            <Download size={13} /> Export JSON
          </button>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="pixel-btn bg-white hover:bg-stone-100 text-stone-800 px-3 py-1.5 text-xs font-pixel flex items-center gap-1"
          >
            <Upload size={13} /> Import
          </button>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".json"
            className="hidden"
          />
        </div>
      </div>

      {/* 4 Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="pixel-box p-3 bg-white text-center space-y-1">
          <div className="text-[10px] font-pixel text-stone-500 uppercase">STUDY SESSIONS</div>
          <div className="font-pixel text-xl font-bold text-emerald-600">
            {totalSessionsCompleted}
          </div>
          <div className="text-[10px] font-mono text-stone-400">Total days ticked</div>
        </div>

        <div className="pixel-box p-3 bg-white text-center space-y-1">
          <div className="text-[10px] font-pixel text-stone-500 uppercase">TOTAL TIME</div>
          <div className="font-pixel text-xl font-bold text-purple-600">
            {formatMinutes(totalMinutesStudied)}
          </div>
          <div className="text-[10px] font-mono text-stone-400">Deep study logged</div>
        </div>

        <div className="pixel-box p-3 bg-white text-center space-y-1">
          <div className="text-[10px] font-pixel text-stone-500 uppercase">ACTIVE STREAK</div>
          <div className="font-pixel text-xl font-bold text-orange-500 flex items-center justify-center gap-1">
            <Flame size={18} className="fill-orange-500" />
            <span>{userProfile.streak || 0}d</span>
          </div>
          <div className="text-[10px] font-mono text-stone-400">Consecutive days</div>
        </div>

        <div className="pixel-box p-3 bg-white text-center space-y-1">
          <div className="text-[10px] font-pixel text-stone-500 uppercase">SYLLABUS PROGRESS</div>
          <div className="font-pixel text-xl font-bold text-pink-600">
            {overallPercent}%
          </div>
          <div className="text-[10px] font-mono text-stone-400">{totalTopics} topics loaded</div>
        </div>
      </div>

      {/* Cute Achievements Shelf */}
      <div className="pixel-box p-4 bg-white space-y-3">
        <h4 className="font-pixel text-xs text-stone-800 flex items-center gap-1.5">
          <span>🏅</span> Pixel Badges & Trophies
        </h4>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
          <div className={`p-2.5 pixel-box-sm flex items-center gap-2.5 ${totalSessionsCompleted >= 1 ? 'bg-amber-50 border-amber-800' : 'bg-stone-100 opacity-60'}`}>
            <span className="text-2xl">🌱</span>
            <div>
              <div className="text-xs font-bold text-stone-900">First Step</div>
              <div className="text-[10px] text-stone-500">Completed 1st study session</div>
            </div>
          </div>

          <div className={`p-2.5 pixel-box-sm flex items-center gap-2.5 ${userProfile.streak >= 3 ? 'bg-amber-50 border-amber-800' : 'bg-stone-100 opacity-60'}`}>
            <span className="text-2xl">🔥</span>
            <div>
              <div className="text-xs font-bold text-stone-900">3-Day Streaker</div>
              <div className="text-[10px] text-stone-500">Studied 3 days in a row</div>
            </div>
          </div>

          <div className={`p-2.5 pixel-box-sm flex items-center gap-2.5 ${totalMinutesStudied >= 60 ? 'bg-amber-50 border-amber-800' : 'bg-stone-100 opacity-60'}`}>
            <span className="text-2xl">⏳</span>
            <div>
              <div className="text-xs font-bold text-stone-900">Focus Adept</div>
              <div className="text-[10px] text-stone-500">Logged 1+ hour of study</div>
            </div>
          </div>

          <div className={`p-2.5 pixel-box-sm flex items-center gap-2.5 ${totalTopics >= 3 ? 'bg-amber-50 border-amber-800' : 'bg-stone-100 opacity-60'}`}>
            <span className="text-2xl">📐</span>
            <div>
              <div className="text-xs font-bold text-stone-900">Curriculum Architect</div>
              <div className="text-[10px] text-stone-500">Organized 3+ syllabus topics</div>
            </div>
          </div>

          <div className={`p-2.5 pixel-box-sm flex items-center gap-2.5 ${totalSessionsCompleted >= 10 ? 'bg-amber-50 border-amber-800' : 'bg-stone-100 opacity-60'}`}>
            <span className="text-2xl">👑</span>
            <div>
              <div className="text-xs font-bold text-stone-900">Spaced Repetition Master</div>
              <div className="text-[10px] text-stone-500">Ticked 10 study review days</div>
            </div>
          </div>

          <div className={`p-2.5 pixel-box-sm flex items-center gap-2.5 ${userProfile.xp >= 300 ? 'bg-amber-50 border-amber-800' : 'bg-stone-100 opacity-60'}`}>
            <span className="text-2xl">⭐</span>
            <div>
              <div className="text-xs font-bold text-stone-900">High Scholar</div>
              <div className="text-[10px] text-stone-500">Earned 300+ Study XP</div>
            </div>
          </div>
        </div>
      </div>

      {/* Storage and Persistence Status */}
      <div className="pixel-box p-4 bg-stone-50 space-y-3">
        <h4 className="font-pixel text-xs text-stone-800 flex items-center gap-1.5">
          <span>💾</span> Local Storage & Cookie Synchronization
        </h4>
        <p className="text-xs text-stone-600 font-cute">
          Your syllabus topics, custom interval patterns, tick marks, and study times are automatically saved
          to your browser's LocalStorage and synchronized with document cookies.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <div className="bg-white p-3 pixel-box-sm flex items-center gap-3">
            <HardDrive className="text-emerald-600 flex-shrink-0" size={24} />
            <div>
              <div className="text-xs font-bold text-stone-900">LocalStorage Active</div>
              <div className="text-[11px] text-stone-500 font-mono">
                Key: study_with_me_pixel_v1
              </div>
            </div>
          </div>

          <div className="bg-white p-3 pixel-box-sm flex items-center gap-3">
            <Cookie className="text-amber-600 flex-shrink-0" size={24} />
            <div>
              <div className="text-xs font-bold text-stone-900">Cookie Backup Synced</div>
              <div className="text-[11px] text-stone-500 font-mono">
                Cookie: study_with_me_backup
              </div>
            </div>
          </div>
        </div>

        {/* Demo Data Reset Button */}
        <div className="pt-2 flex items-center justify-between border-t border-stone-200">
          <span className="text-[11px] text-stone-500 font-cute">
            Need to start fresh and clear all study data?
          </span>
          <button
            onClick={handleResetToDemo}
            className="pixel-btn bg-rose-100 hover:bg-rose-200 text-rose-900 px-3 py-1 text-xs font-pixel flex items-center gap-1"
          >
            <RefreshCw size={12} /> Clear All Data
          </button>
        </div>
      </div>
    </div>
  );
}
