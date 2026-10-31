import React, { useState, useEffect, useRef } from 'react';
import {
  Play, Pause, RotateCcw, CheckCircle, X, Music, VolumeX,
  Volume2, Coffee, Maximize2, Minimize2,
} from 'lucide-react';
import { sound } from '../utils/sound';
import { studyMusic } from '../utils/studyMusic';
import { triggerStarBurst } from '../utils/confetti';
import { StudyBuddyAlerts, getBreakIntervalDisplay } from './StudyBuddyAlerts';

export function StudyTimer({ activeTopic, onCompleteSession, onClose }) {
  const [initialMinutes, setInitialMinutes] = useState(activeTopic?.estimatedMinutes || 25);
  const [secondsLeft, setSecondsLeft] = useState((activeTopic?.estimatedMinutes || 25) * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [musicEnabled, setMusicEnabled] = useState(true);
  const [musicVolume, setMusicVolume] = useState(0.18);
  const [customBreakMinutes, setCustomBreakMinutes] = useState('');
  const [showSettings, setShowSettings] = useState(false);
  const [floatingNotes, setFloatingNotes] = useState([]);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const timerRef = useRef(null);
  const noteTimerRef = useRef(null);

  const musicInfo = studyMusic.getMusicInfo(initialMinutes);

  // Floating music notes animation
  useEffect(() => {
    if (isRunning && musicEnabled) {
      noteTimerRef.current = setInterval(() => {
        const id = Date.now();
        setFloatingNotes((prev) => [...prev.slice(-4), { id, x: 20 + Math.random() * 60 }]);
        setTimeout(() => {
          setFloatingNotes((prev) => prev.filter((n) => n.id !== id));
        }, 1600);
      }, 2500);
    } else {
      if (noteTimerRef.current) clearInterval(noteTimerRef.current);
    }
    return () => { if (noteTimerRef.current) clearInterval(noteTimerRef.current); };
  }, [isRunning, musicEnabled]);

  // Main countdown
  useEffect(() => {
    if (isRunning && secondsLeft > 0) {
      timerRef.current = setInterval(() => {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            setIsRunning(false);
            setIsFinished(true);
            sound.playTimerBell();
            triggerStarBurst();
            studyMusic.stop();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [isRunning, secondsLeft]);

  // Stop music on unmount
  useEffect(() => {
    return () => {
      studyMusic.stop();
      if (noteTimerRef.current) clearInterval(noteTimerRef.current);
    };
  }, []);

  // ESC key to exit fullscreen
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape' && isFullscreen) setIsFullscreen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isFullscreen]);

  const toggleTimer = () => {
    sound.playBlip();
    const next = !isRunning;
    setIsRunning(next);
    if (next && musicEnabled) {
      studyMusic.start(initialMinutes);
    } else {
      studyMusic.stop();
    }
  };

  const resetTimer = (mins = initialMinutes) => {
    sound.playPop();
    setIsRunning(false);
    setIsFinished(false);
    setInitialMinutes(mins);
    setSecondsLeft(mins * 60);
    studyMusic.stop();
  };

  const handleFinishAndLog = () => {
    sound.playCheck();
    studyMusic.stop();
    if (onCompleteSession && activeTopic) {
      onCompleteSession(activeTopic, initialMinutes);
    }
    if (onClose) onClose();
  };

  const toggleMusic = () => {
    const next = !musicEnabled;
    setMusicEnabled(next);
    if (!next) {
      studyMusic.stop();
    } else if (isRunning) {
      studyMusic.start(initialMinutes);
    }
    studyMusic.setMuted(!next);
  };

  const handleVolumeChange = (e) => {
    const v = parseFloat(e.target.value);
    setMusicVolume(v);
    studyMusic.setVolume(v);
  };

  const parsedBreakMins = customBreakMinutes !== '' ? parseInt(customBreakMinutes, 10) : null;
  const breakDisplay = getBreakIntervalDisplay(initialMinutes, parsedBreakMins);

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;
  const timeFormatted = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  const totalSeconds = initialMinutes * 60;
  const progressPercent = totalSeconds > 0 ? ((totalSeconds - secondsLeft) / totalSeconds) * 100 : 0;

  // ─── Shared inner content ────────────────────────────────────────────────────
  const timerContent = (
    <div
      className={`relative overflow-hidden flex flex-col ${
        isFullscreen
          ? 'w-full h-full gap-6'
          : 'pixel-box bg-[#fefcf8] p-4 space-y-3'
      }`}
    >
      {/* Floating music notes */}
      {floatingNotes.map((note) => (
        <span
          key={note.id}
          className={`music-note-float absolute pointer-events-none select-none ${
            isFullscreen ? 'text-emerald-300 text-4xl' : 'text-emerald-400 text-lg'
          }`}
          style={{ left: `${note.x}%`, bottom: isFullscreen ? '160px' : '100px', zIndex: 10 }}
        >
          ♪
        </span>
      ))}

      {/* ── Title bar ────────────────────────────────────────────────────────── */}
      <div className={`flex items-center justify-between border-b-2 border-stone-800 ${isFullscreen ? 'pb-3' : 'pb-2'}`}>
        <div className="flex items-center gap-2">
          <span className={isFullscreen ? 'text-2xl' : 'text-base'}>⏱️</span>
          <h4 className={`font-pixel text-stone-900 ${isFullscreen ? 'text-base' : 'text-xs'}`}>
            Pixel Focus Timer
          </h4>
        </div>
        <div className="flex items-center gap-1.5">
          {/* Music toggle */}
          <button
            onClick={toggleMusic}
            title={musicEnabled ? `${musicInfo.emoji} ${musicInfo.name} (Click to mute)` : 'Enable study music'}
            className={`pixel-btn px-2 py-1 font-pixel flex items-center gap-1 ${
              isFullscreen ? 'text-xs' : 'text-[10px]'
            } ${
              musicEnabled ? 'bg-purple-200 text-purple-900' : 'bg-stone-100 text-stone-500'
            }`}
          >
            {musicEnabled ? <Music size={isFullscreen ? 14 : 11} /> : <VolumeX size={isFullscreen ? 14 : 11} />}
            <span className={isFullscreen ? '' : 'hidden sm:inline'}>
              {musicEnabled ? musicInfo.emoji : '—'}
            </span>
          </button>

          {/* Settings */}
          <button
            onClick={() => setShowSettings((s) => !s)}
            title="Alert & music settings"
            className={`pixel-btn bg-stone-100 hover:bg-stone-200 px-2 py-1 font-pixel text-stone-700 ${
              isFullscreen ? 'text-sm' : 'text-[10px]'
            }`}
          >
            ⚙
          </button>

          {/* Fullscreen toggle */}
          <button
            onClick={() => { sound.playPop(); setIsFullscreen((f) => !f); }}
            title={isFullscreen ? 'Exit fullscreen (Esc)' : 'Fullscreen mode'}
            className={`pixel-btn px-2 py-1 font-pixel flex items-center gap-1 ${
              isFullscreen
                ? 'bg-amber-200 text-amber-900 text-xs'
                : 'bg-amber-100 hover:bg-amber-200 text-amber-900 text-[10px]'
            }`}
          >
            {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={13} />}
          </button>

          {/* Close */}
          {onClose && (
            <button
              onClick={() => {
                sound.playPop();
                studyMusic.stop();
                onClose();
              }}
              className="pixel-btn bg-stone-100 hover:bg-stone-200 p-1 text-stone-700"
            >
              <X size={isFullscreen ? 16 : 14} />
            </button>
          )}
        </div>
      </div>

      {/* ── Settings panel ───────────────────────────────────────────────────── */}
      {showSettings && (
        <div className="bg-stone-50 pixel-box-sm p-2.5 space-y-2.5">
          <p className="font-pixel text-[9px] text-stone-700 uppercase tracking-wide">🎛 Timer Settings</p>
          <div className="flex items-center gap-2">
            <Volume2 size={12} className="text-purple-600 flex-shrink-0" />
            <span className="text-[10px] font-pixel text-stone-700 w-20 flex-shrink-0">Music Vol</span>
            <input
              type="range"
              min="0"
              max="0.5"
              step="0.01"
              value={musicVolume}
              onChange={handleVolumeChange}
              className="flex-1 accent-purple-500 h-2"
              disabled={!musicEnabled}
            />
            <span className="text-[10px] font-mono text-stone-500 w-8">{Math.round(musicVolume * 200)}%</span>
          </div>
          <div className="flex items-center gap-2">
            <Coffee size={12} className="text-amber-600 flex-shrink-0" />
            <span className="text-[10px] font-pixel text-stone-700 w-20 flex-shrink-0">Break Every</span>
            <input
              type="number"
              min="5"
              max="60"
              placeholder={breakDisplay.replace('m', '')}
              value={customBreakMinutes}
              onChange={(e) => setCustomBreakMinutes(e.target.value)}
              className="pixel-input w-14 text-xs px-2 py-1 font-mono text-center"
            />
            <span className="text-[10px] text-stone-500 font-pixel">min (auto: {breakDisplay})</span>
          </div>
        </div>
      )}

      {/* ── Topic banner ─────────────────────────────────────────────────────── */}
      {activeTopic ? (
        <div className={`bg-amber-50 pixel-box-sm flex items-center justify-between ${isFullscreen ? 'p-3' : 'p-2 text-xs'}`}>
          <div className="truncate pr-2">
            <span className={`font-pixel text-amber-800 block ${isFullscreen ? 'text-xs mb-0.5' : 'text-[10px]'}`}>
              Studying Topic:
            </span>
            <span className={`font-bold text-stone-800 truncate block ${isFullscreen ? 'text-base' : ''}`}>
              {activeTopic.title}
            </span>
          </div>
          <span className={`font-mono bg-white pixel-box-sm flex-shrink-0 ${isFullscreen ? 'text-xs px-2 py-1' : 'text-[10px] px-1.5 py-0.5'}`}>
            {activeTopic.estimatedMinutes}m goal
          </span>
        </div>
      ) : (
        <div className={`text-stone-500 text-center font-cute ${isFullscreen ? 'text-sm py-2' : 'text-xs py-1'}`}>
          Free Study Session (No specific topic selected)
        </div>
      )}

      {/* ── Music info strip ─────────────────────────────────────────────────── */}
      {isRunning && musicEnabled && (
        <div className="bg-purple-50 pixel-box-sm px-2.5 py-1.5 flex items-center justify-between">
          <span className={`font-pixel text-purple-800 flex items-center gap-1 ${isFullscreen ? 'text-xs' : 'text-[10px]'}`}>
            <Music size={isFullscreen ? 12 : 10} className="animate-pulse" />
            {musicInfo.emoji} {musicInfo.name} Playing
          </span>
          <span className="text-[9px] text-purple-600 font-mono">soft bg music ♪</span>
        </div>
      )}

      {/* ── LED Display ──────────────────────────────────────────────────────── */}
      <div
        className={`bg-stone-900 pixel-box text-emerald-400 text-center relative overflow-hidden ${
          isFullscreen ? 'py-10 px-6 flex-1 flex flex-col items-center justify-center' : 'p-4'
        }`}
      >
        {/* Scanline overlay for fullscreen */}
        {isFullscreen && (
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'repeating-linear-gradient(0deg,transparent,transparent 3px,rgba(0,0,0,0.08) 3px,rgba(0,0,0,0.08) 4px)',
            }}
          />
        )}

        <div className={`font-pixel tracking-wider select-none ${isFullscreen ? 'text-8xl sm:text-9xl' : 'text-3xl sm:text-4xl'}`}>
          {timeFormatted}
        </div>

        <div className={`font-pixel text-emerald-600 uppercase tracking-widest ${isFullscreen ? 'text-sm mt-4' : 'text-[10px] mt-1'}`}>
          {isRunning ? '● RUNNING' : isFinished ? '★ COMPLETED!' : '|| PAUSED'}
        </div>

        {isRunning && (
          <div className={`font-pixel text-stone-500 ${isFullscreen ? 'text-xs mt-2' : 'text-[9px] mt-0.5'}`}>
            break alert in ~{breakDisplay}
          </div>
        )}

        <div className={`w-full bg-stone-800 pixel-box-sm overflow-hidden ${isFullscreen ? 'h-3 mt-6' : 'h-2 mt-3'}`}>
          <div
            className="bg-emerald-400 h-full transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* ── Preset pills ─────────────────────────────────────────────────────── */}
      <div className="flex items-center justify-center gap-2 flex-wrap">
        {[15, 25, 30, 45, 60].map((mins) => (
          <button
            key={mins}
            onClick={() => resetTimer(mins)}
            className={`pixel-btn font-pixel ${isFullscreen ? 'text-sm px-4 py-2' : 'text-[10px] px-2 py-1'} ${
              initialMinutes === mins && !isRunning
                ? 'bg-amber-200 text-amber-950 font-bold ring-1 ring-black'
                : 'bg-white hover:bg-stone-100 text-stone-700'
            }`}
          >
            {mins}m
          </button>
        ))}
      </div>

      {/* ── Controls ─────────────────────────────────────────────────────────── */}
      <div className="flex items-center justify-center gap-3">
        <button
          onClick={toggleTimer}
          className={`pixel-btn font-pixel flex items-center gap-2 ${
            isFullscreen ? 'px-8 py-3 text-sm' : 'px-5 py-2 text-xs'
          } ${
            isRunning
              ? 'bg-amber-300 hover:bg-amber-400 text-stone-900'
              : 'bg-emerald-400 hover:bg-emerald-500 text-stone-900'
          }`}
        >
          {isRunning ? <Pause size={isFullscreen ? 18 : 14} /> : <Play size={isFullscreen ? 18 : 14} />}
          <span>{isRunning ? 'Pause' : 'Start Focus'}</span>
        </button>

        <button
          onClick={() => resetTimer(initialMinutes)}
          className={`pixel-btn bg-stone-100 hover:bg-stone-200 text-stone-800 font-pixel ${
            isFullscreen ? 'px-4 py-3' : 'px-3 py-2 text-xs'
          }`}
          title="Reset Timer"
        >
          <RotateCcw size={isFullscreen ? 18 : 14} />
        </button>

        {activeTopic && (
          <button
            onClick={handleFinishAndLog}
            className={`pixel-btn bg-pink-200 hover:bg-pink-300 text-pink-950 font-pixel flex items-center gap-1.5 ${
              isFullscreen ? 'px-5 py-3 text-sm' : 'px-3 py-2 text-xs'
            }`}
            title="Mark complete and log minutes"
          >
            <CheckCircle size={isFullscreen ? 18 : 14} />
            <span>Check & Log</span>
          </button>
        )}
      </div>

      {/* ── Finished celebration ──────────────────────────────────────────────── */}
      {isFinished && (
        <div className={`bg-emerald-100 border-2 border-emerald-700 text-center pixel-box-sm ${isFullscreen ? 'p-5' : 'p-2.5 animate-bounce'}`}>
          <p className={`font-bold text-emerald-950 ${isFullscreen ? 'text-lg mb-3' : 'text-xs mb-1'}`}>
            🎉 Great job! Study session finished!
          </p>
          {activeTopic && (
            <button
              onClick={handleFinishAndLog}
              className={`pixel-btn bg-emerald-400 text-black font-pixel ${isFullscreen ? 'px-6 py-2 text-sm' : 'px-3 py-1 text-xs mt-1'}`}
            >
              ✓ Save Study Log ({initialMinutes} mins)
            </button>
          )}
        </div>
      )}

      {/* ESC hint in fullscreen */}
      {isFullscreen && (
        <p className="text-center text-[10px] font-pixel text-stone-400">
          Press <kbd className="bg-stone-200 px-1 rounded text-stone-600">Esc</kbd> or click{' '}
          <Minimize2 size={10} className="inline" /> to exit fullscreen
        </p>
      )}
    </div>
  );

  // ─── Fullscreen overlay wrapper ──────────────────────────────────────────────
  if (isFullscreen) {
    return (
      <>
        <StudyBuddyAlerts
          isRunning={isRunning}
          sessionMinutes={initialMinutes}
          customBreakMinutes={parsedBreakMins}
        />
        <div
          className="fixed inset-0 z-[100] flex items-stretch justify-stretch"
          style={{
            background:
              'radial-gradient(ellipse at 50% 40%, #1a1208 0%, #0d0d0d 70%, #000 100%)',
          }}
        >
          {/* Subtle dot grid background */}
          <div
            className="absolute inset-0 pointer-events-none opacity-20"
            style={{
              backgroundImage:
                'radial-gradient(#4ade80 0.5px, transparent 0.5px)',
              backgroundSize: '28px 28px',
            }}
          />
          <div className="relative z-10 flex-1 p-6 sm:p-10 flex flex-col max-w-3xl mx-auto w-full">
            {timerContent}
          </div>
        </div>
      </>
    );
  }

  // ─── Normal floating widget ──────────────────────────────────────────────────
  return (
    <>
      <StudyBuddyAlerts
        isRunning={isRunning}
        sessionMinutes={initialMinutes}
        customBreakMinutes={parsedBreakMins}
      />
      {timerContent}
    </>
  );
}
