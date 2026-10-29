import React, { useState } from 'react';
import { Sparkles, Flame, Volume2, VolumeX, RefreshCw } from 'lucide-react';
import { sound } from '../utils/sound';

const PET_DIALOGUES = [
  "Let's conquer your study goals today! 🌟",
  "3 continuous days builds lasting memory! 🧠",
  "Hydrate, stretch, and check off that syllabus! 🍵",
  "Spaced repetition makes you unstoppable! 📚",
  "Look at that streak! I'm so proud of you! ✨",
  "Tick mark by tick mark, you're leveling up! 🏆",
];

export function PixelBuddy({ userProfile, onUpdateProfile, soundEnabled, onToggleSound }) {
  const [dialogueIndex, setDialogueIndex] = useState(0);
  const [isBouncing, setIsBouncing] = useState(false);

  const level = Math.floor((userProfile?.xp || 0) / 100) + 1;
  const currentXpInLevel = (userProfile?.xp || 0) % 100;
  const streak = userProfile?.streak || 0;
  const petType = userProfile?.petType || 'cat';

  const pets = ['cat', 'bunny', 'bear', 'bot'];

  const cyclePet = () => {
    sound.playPop();
    const nextIdx = (pets.indexOf(petType) + 1) % pets.length;
    onUpdateProfile({ ...userProfile, petType: pets[nextIdx] });
  };

  const pokeBuddy = () => {
    sound.playPop();
    setIsBouncing(true);
    setDialogueIndex((prev) => (prev + 1) % PET_DIALOGUES.length);
    setTimeout(() => setIsBouncing(false), 500);
  };

  return (
    <div className="pixel-box p-4 bg-amber-50 relative overflow-hidden transition-all">
      {/* Top cute border highlight */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        {/* Left: Pixel Mascot & Speech Bubble */}
        <div className="flex items-center gap-3">
          {/* Mascot SVG Box */}
          <div
            onClick={pokeBuddy}
            title="Click me for study advice!"
            className={`cursor-pointer w-16 h-16 bg-[#ffecb3] pixel-box-sm flex items-center justify-center p-1 relative select-none transition-transform ${
              isBouncing ? 'scale-110 -translate-y-1' : 'hover:-translate-y-0.5'
            }`}
          >
            {petType === 'cat' && (
              <svg viewBox="0 0 16 16" className="w-12 h-12 image-pixelated">
                {/* Pixel Cat */}
                <rect x="3" y="1" width="3" height="3" fill="#fb923c" />
                <rect x="10" y="1" width="3" height="3" fill="#fb923c" />
                <rect x="4" y="2" width="1" height="1" fill="#fbcfe8" />
                <rect x="11" y="2" width="1" height="1" fill="#fbcfe8" />
                <rect x="3" y="4" width="10" height="7" fill="#fb923c" />
                <rect x="5" y="6" width="2" height="2" fill="#28231d" />
                <rect x="9" y="6" width="2" height="2" fill="#28231d" />
                <rect x="6" y="6" width="1" height="1" fill="#fff" />
                <rect x="10" y="6" width="1" height="1" fill="#fff" />
                <rect x="7" y="8" width="2" height="1" fill="#f43f5e" />
                <rect x="3" y="8" width="1" height="1" fill="#fbcfe8" />
                <rect x="12" y="8" width="1" height="1" fill="#fbcfe8" />
                <rect x="4" y="11" width="8" height="4" fill="#f97316" />
                <rect x="5" y="14" width="2" height="1" fill="#28231d" />
                <rect x="9" y="14" width="2" height="1" fill="#28231d" />
              </svg>
            )}

            {petType === 'bunny' && (
              <svg viewBox="0 0 16 16" className="w-12 h-12 image-pixelated">
                {/* Pixel Bunny */}
                <rect x="4" y="0" width="2" height="6" fill="#fbcfe8" />
                <rect x="10" y="0" width="2" height="6" fill="#fbcfe8" />
                <rect x="4" y="1" width="1" height="4" fill="#f472b6" />
                <rect x="11" y="1" width="1" height="4" fill="#f472b6" />
                <rect x="3" y="5" width="10" height="6" fill="#ffffff" />
                <rect x="5" y="7" width="2" height="2" fill="#28231d" />
                <rect x="9" y="7" width="2" height="2" fill="#28231d" />
                <rect x="7" y="9" width="2" height="1" fill="#fb7185" />
                <rect x="4" y="11" width="8" height="4" fill="#ffffff" />
                <rect x="4" y="14" width="3" height="1" fill="#e5e7eb" />
                <rect x="9" y="14" width="3" height="1" fill="#e5e7eb" />
              </svg>
            )}

            {petType === 'bear' && (
              <svg viewBox="0 0 16 16" className="w-12 h-12 image-pixelated">
                {/* Pixel Bear */}
                <rect x="2" y="2" width="3" height="3" fill="#b45309" />
                <rect x="11" y="2" width="3" height="3" fill="#b45309" />
                <rect x="3" y="3" width="1" height="1" fill="#fde68a" />
                <rect x="12" y="3" width="1" height="1" fill="#fde68a" />
                <rect x="3" y="4" width="10" height="7" fill="#d97706" />
                <rect x="5" y="6" width="2" height="2" fill="#28231d" />
                <rect x="9" y="6" width="2" height="2" fill="#28231d" />
                <rect x="6" y="8" width="4" height="2" fill="#fef3c7" />
                <rect x="7" y="8" width="2" height="1" fill="#78350f" />
                <rect x="4" y="11" width="8" height="4" fill="#b45309" />
              </svg>
            )}

            {petType === 'bot' && (
              <svg viewBox="0 0 16 16" className="w-12 h-12 image-pixelated">
                {/* Pixel Bot */}
                <rect x="7" y="1" width="2" height="2" fill="#0284c7" />
                <rect x="6" y="0" width="4" height="1" fill="#38bdf8" />
                <rect x="3" y="3" width="10" height="8" fill="#bae6fd" />
                <rect x="4" y="5" width="8" height="4" fill="#0369a1" />
                <rect x="5" y="6" width="2" height="2" fill="#22c55e" />
                <rect x="9" y="6" width="2" height="2" fill="#22c55e" />
                <rect x="4" y="11" width="8" height="4" fill="#0284c7" />
                <rect x="6" y="12" width="4" height="2" fill="#38bdf8" />
              </svg>
            )}

            {/* Cycle Pet Mini Button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                cyclePet();
              }}
              title="Change Study Buddy"
              className="absolute -bottom-1 -right-1 bg-white pixel-box-sm p-0.5 text-stone-700 hover:text-black"
            >
              <RefreshCw size={10} />
            </button>
          </div>

          {/* Speech Bubble */}
          <div className="bg-white pixel-box-sm px-3 py-2 max-w-xs md:max-w-md relative">
            <p className="text-xs font-semibold text-stone-800 leading-tight">
              {PET_DIALOGUES[dialogueIndex]}
            </p>
            <span className="text-[10px] text-pink-600 font-pixel mt-0.5 block">
              🐾 Study Buddy Lv.{level}
            </span>
            {/* Bubble arrow */}
            <div className="absolute left-[-6px] top-4 w-0 h-0 border-t-[5px] border-t-transparent border-r-[6px] border-r-black border-b-[5px] border-b-transparent"></div>
          </div>
        </div>

        {/* Right: XP Bar, Streak Badge & Sound Toggle */}
        <div className="flex items-center gap-3 flex-wrap">
          {/* Streak Counter */}
          <div className="flex items-center gap-1.5 bg-orange-100 text-orange-950 px-3 py-1.5 pixel-box-sm">
            <Flame size={16} className="text-orange-500 fill-orange-500 animate-bounce" />
            <span className="font-pixel text-[11px] font-bold">{streak} Day Streak</span>
          </div>

          {/* Level & XP Gauge */}
          <div className="bg-white px-3 py-1.5 pixel-box-sm min-w-[140px]">
            <div className="flex items-center justify-between text-[10px] font-pixel text-stone-700 mb-1">
              <span className="flex items-center gap-1 text-purple-700">
                <Sparkles size={11} /> LVL {level}
              </span>
              <span>{currentXpInLevel}/100 XP</span>
            </div>
            {/* Pixel XP Bar */}
            <div className="w-full h-3 bg-stone-200 pixel-box-sm overflow-hidden p-0.5">
              <div
                className="h-full bg-gradient-to-r from-purple-400 to-pink-500 transition-all duration-300"
                style={{ width: `${Math.min(100, currentXpInLevel)}%` }}
              ></div>
            </div>
          </div>

          {/* Sound Toggle */}
          <button
            onClick={() => {
              const newState = !soundEnabled;
              sound.setMuted(!newState);
              onToggleSound(newState);
              if (newState) sound.playBlip();
            }}
            className={`pixel-btn px-2.5 py-1.5 text-xs font-pixel flex items-center gap-1 ${
              soundEnabled ? 'bg-emerald-100 text-emerald-950' : 'bg-stone-200 text-stone-600'
            }`}
            title={soundEnabled ? 'Sound FX On (Click to mute)' : 'Sound FX Off (Click to unmute)'}
          >
            {soundEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
            <span className="text-[10px]">{soundEnabled ? 'SFX ON' : 'MUTED'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

