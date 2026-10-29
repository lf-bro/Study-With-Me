import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, CheckCircle, X } from 'lucide-react';
import { sound } from '../utils/sound';
import { triggerStarBurst } from '../utils/confetti';

export function StudyTimer({ activeTopic, onCompleteSession, onClose }) {
  const [initialMinutes, setInitialMinutes] = useState(activeTopic?.estimatedMinutes || 25);
  const [secondsLeft, setSecondsLeft] = useState((activeTopic?.estimatedMinutes || 25) * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const timerRef = useRef(null);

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
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRunning, secondsLeft]);

  const toggleTimer = () => {
    sound.playBlip();
    setIsRunning(!isRunning);
  };

  const resetTimer = (mins = initialMinutes) => {
    sound.playPop();
    setIsRunning(false);
    setIsFinished(false);
    setInitialMinutes(mins);
    setSecondsLeft(mins * 60);
  };

  const handleFinishAndLog = () => {
    sound.playCheck();
    if (onCompleteSession && activeTopic) {
      onCompleteSession(activeTopic, initialMinutes);
    }
    if (onClose) onClose();
  };

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;
  const timeFormatted = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  const totalSeconds = initialMinutes * 60;
  const progressPercent = totalSeconds > 0 ? ((totalSeconds - secondsLeft) / totalSeconds) * 100 : 0;

  return (
    <div className="pixel-box bg-[#fefcf8] p-4 relative space-y-3">
      {/* Top title bar */}
      <div className="flex items-center justify-between border-b-2 border-stone-800 pb-2">
        <div className="flex items-center gap-1.5">
          <span className="text-base">⏱️</span>
          <h4 className="font-pixel text-xs text-stone-900">Pixel Focus Timer</h4>
        </div>
        {onClose && (
          <button
            onClick={() => {
              sound.playPop();
              onClose();
            }}
            className="pixel-btn bg-stone-100 hover:bg-stone-200 p-1 text-stone-700"
          >
            <X size={14} />
          </button>
        )}
      </div>

      {/* Active Topic Banner */}
      {activeTopic ? (
        <div className="bg-amber-50 pixel-box-sm p-2 text-xs flex items-center justify-between">
          <div className="truncate pr-2">
            <span className="text-[10px] font-pixel text-amber-800 block">Studying Topic:</span>
            <span className="font-bold text-stone-800 truncate block">{activeTopic.title}</span>
          </div>
          <span className="text-[10px] font-mono bg-white px-1.5 py-0.5 pixel-box-sm flex-shrink-0">
            {activeTopic.estimatedMinutes}m goal
          </span>
        </div>
      ) : (
        <div className="text-stone-500 text-xs text-center py-1 font-cute">
          Free Study Session (No specific topic selected)
        </div>
      )}

      {/* Retro LED / Digital Display */}
      <div className="bg-stone-900 pixel-box text-emerald-400 p-4 text-center rounded-none relative overflow-hidden">
        <div className="font-pixel text-3xl sm:text-4xl tracking-wider select-none">
          {timeFormatted}
        </div>
        <div className="text-[10px] font-pixel text-emerald-600 mt-1 uppercase tracking-widest">
          {isRunning ? '● RUNNING' : isFinished ? '★ COMPLETED!' : '|| PAUSED'}
        </div>

        {/* Progress Bar under display */}
        <div className="w-full bg-stone-800 h-2 mt-3 pixel-box-sm overflow-hidden">
          <div
            className="bg-emerald-400 h-full transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          ></div>
        </div>
      </div>

      {/* Quick Interval Preset Pills */}
      <div className="flex items-center justify-center gap-1.5 flex-wrap">
        {[15, 25, 30, 45, 60].map((mins) => (
          <button
            key={mins}
            onClick={() => resetTimer(mins)}
            className={`pixel-btn text-[10px] font-pixel px-2 py-1 ${
              initialMinutes === mins && !isRunning
                ? 'bg-amber-200 text-amber-950 font-bold ring-1 ring-black'
                : 'bg-white hover:bg-stone-100 text-stone-700'
            }`}
          >
            {mins}m
          </button>
        ))}
      </div>

      {/* Control Buttons */}
      <div className="flex items-center justify-center gap-2 pt-1">
        <button
          onClick={toggleTimer}
          className={`pixel-btn px-5 py-2 text-xs font-pixel flex items-center gap-1.5 ${
            isRunning
              ? 'bg-amber-300 hover:bg-amber-400 text-stone-900'
              : 'bg-emerald-400 hover:bg-emerald-500 text-stone-900'
          }`}
        >
          {isRunning ? <Pause size={14} /> : <Play size={14} />}
          <span>{isRunning ? 'Pause' : 'Start Focus'}</span>
        </button>

        <button
          onClick={() => resetTimer(initialMinutes)}
          className="pixel-btn bg-stone-100 hover:bg-stone-200 text-stone-800 px-3 py-2 text-xs font-pixel"
          title="Reset Timer"
        >
          <RotateCcw size={14} />
        </button>

        {activeTopic && (
          <button
            onClick={handleFinishAndLog}
            className="pixel-btn bg-pink-200 hover:bg-pink-300 text-pink-950 px-3 py-2 text-xs font-pixel flex items-center gap-1"
            title="Mark this session complete and log minutes"
          >
            <CheckCircle size={14} />
            <span>Check & Log</span>
          </button>
        )}
      </div>

      {/* Finished Celebration Prompt */}
      {isFinished && (
        <div className="bg-emerald-100 border-2 border-emerald-700 p-2.5 text-center pixel-box-sm animate-bounce">
          <p className="text-xs font-bold text-emerald-950 mb-1">
            🎉 Great job! Study session finished!
          </p>
          {activeTopic && (
            <button
              onClick={handleFinishAndLog}
              className="pixel-btn bg-emerald-400 text-black px-3 py-1 text-xs font-pixel mt-1"
            >
              ✓ Save Study Log ({initialMinutes} mins)
            </button>
          )}
        </div>
      )}
    </div>
  );
}
