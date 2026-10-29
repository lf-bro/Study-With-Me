import React, { useState } from 'react';
import { sound } from '../utils/sound';
import { triggerStudyConfetti } from '../utils/confetti';

const PET_OPTIONS = [
  { type: 'cat', label: 'Pixel Cat', emoji: '🐱' },
  { type: 'bunny', label: 'Pixel Bunny', emoji: '🐰' },
  { type: 'bear', label: 'Pixel Bear', emoji: '🐻' },
  { type: 'bot', label: 'Pixel Bot', emoji: '🤖' },
];

export function OnboardingScreen({ onComplete }) {
  const [name, setName] = useState('');
  const [petType, setPetType] = useState('cat');
  const [step, setStep] = useState(1); // 1 = Name, 2 = Pet
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleNameNext = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    sound.playCheck();
    setStep(2);
  };

  const handleFinish = () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    sound.playLevelUp();
    triggerStudyConfetti();
    setTimeout(() => {
      onComplete({ name: name.trim(), petType });
    }, 600);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-[#fef9f3]">
      {/* Decorative top pixel line */}
      <div className="w-full max-w-sm mb-6">
        <div className="flex gap-1 mb-1">
          {['bg-pink-400', 'bg-amber-400', 'bg-emerald-400', 'bg-sky-400', 'bg-purple-400', 'bg-rose-400'].map((c, i) => (
            <div key={i} className={`h-2 flex-1 ${c} border-b-2 border-stone-900`}></div>
          ))}
        </div>
      </div>

      {/* Card */}
      <div className="pixel-box bg-[#fffdf9] w-full max-w-sm p-6 space-y-5">
        {/* App Title Header */}
        <div className="text-center space-y-1.5">
          <div className="w-14 h-14 bg-pink-400 pixel-box-sm mx-auto flex items-center justify-center text-2xl shadow-[3px_3px_0px_#28231d]">
            ✏️
          </div>
          <h1 className="font-pixel text-xs text-stone-900 tracking-wide mt-2">
            STUDY WITH ME ★
          </h1>
          <p className="text-xs text-stone-500 font-cute">
            Your Cute Pixel Study Partner
          </p>
        </div>

        {/* Step Indicators */}
        <div className="flex items-center justify-center gap-2">
          <div className={`h-2 w-12 pixel-box-sm ${step >= 1 ? 'bg-pink-400' : 'bg-stone-200'}`}></div>
          <div className={`h-2 w-12 pixel-box-sm ${step >= 2 ? 'bg-emerald-400' : 'bg-stone-200'}`}></div>
        </div>

        {/* STEP 1: Enter Name */}
        {step === 1 && (
          <form onSubmit={handleNameNext} className="space-y-4">
            <div className="text-center space-y-1">
              <div className="text-2xl">👋</div>
              <h2 className="font-pixel text-[11px] text-stone-900">Welcome, Scholar!</h2>
              <p className="text-xs text-stone-500 font-cute">
                What should your Study Buddy call you?
              </p>
            </div>

            <div>
              <label className="block text-[10px] font-pixel text-stone-700 mb-1">
                Your Name *
              </label>
              <input
                type="text"
                autoFocus
                required
                maxLength={30}
                placeholder="e.g. Aarav, Luna, Pixel Scholar..."
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full pixel-input px-3 py-2 text-sm bg-white text-center font-cute font-bold"
              />
              <p className="text-[10px] text-stone-400 font-mono text-center mt-1">
                Stored locally on your device only.
              </p>
            </div>

            <button
              type="submit"
              disabled={!name.trim()}
              className="w-full pixel-btn bg-pink-400 hover:bg-pink-500 disabled:opacity-50 disabled:cursor-not-allowed text-white px-4 py-2.5 text-xs font-pixel flex items-center justify-center gap-2"
            >
              <span>Next →</span>
              <span>Choose Buddy</span>
            </button>
          </form>
        )}

        {/* STEP 2: Choose Pet Buddy */}
        {step === 2 && (
          <div className="space-y-4">
            <div className="text-center space-y-1">
              <div className="text-2xl">🐾</div>
              <h2 className="font-pixel text-[11px] text-stone-900">
                Hey, {name}! ★
              </h2>
              <p className="text-xs text-stone-500 font-cute">
                Pick your Pixel Study Buddy!
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {PET_OPTIONS.map((pet) => (
                <button
                  key={pet.type}
                  type="button"
                  onClick={() => {
                    sound.playBlip();
                    setPetType(pet.type);
                  }}
                  className={`pixel-btn p-3 flex flex-col items-center gap-1 transition-all ${
                    petType === pet.type
                      ? 'bg-amber-100 border-amber-900 ring-2 ring-amber-400 -translate-y-0.5'
                      : 'bg-white hover:bg-stone-50'
                  }`}
                >
                  <span className="text-2xl">{pet.emoji}</span>
                  <span className="text-[10px] font-pixel text-stone-700">{pet.label}</span>
                </button>
              ))}
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  sound.playPop();
                  setStep(1);
                }}
                className="pixel-btn bg-stone-100 hover:bg-stone-200 text-stone-700 px-3 py-2 text-[10px] font-pixel"
              >
                ← Back
              </button>
              <button
                type="button"
                onClick={handleFinish}
                className="flex-1 pixel-btn bg-emerald-400 hover:bg-emerald-500 text-stone-950 px-4 py-2.5 text-xs font-pixel flex items-center justify-center gap-1"
              >
                <span>🚀</span> Start Studying!
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Decorative bottom pixel line */}
      <div className="w-full max-w-sm mt-6">
        <div className="flex gap-1">
          {['bg-sky-400', 'bg-purple-400', 'bg-rose-400', 'bg-pink-400', 'bg-amber-400', 'bg-emerald-400'].map((c, i) => (
            <div key={i} className={`h-2 flex-1 ${c} border-t-2 border-stone-900`}></div>
          ))}
        </div>
      </div>

      <p className="text-[10px] font-mono text-stone-400 mt-4">
        Your data stays on your device • No account needed ★
      </p>
    </div>
  );
}
