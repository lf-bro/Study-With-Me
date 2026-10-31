import React, { useState, useEffect, useRef, useCallback } from 'react';
import { X, Droplets, Coffee, Zap, Moon } from 'lucide-react';

/**
 * StudyBuddyAlerts
 * Shows timed popup alerts for:
 *  - Break reminders (every breakInterval minutes, default 25 = Pomodoro)
 *  - Water reminders (every 20 minutes — scientific recommendation)
 *
 * Props:
 *  isRunning          — whether the timer is currently running
 *  sessionMinutes     — total session length (used to pick scientific defaults)
 *  customBreakMinutes — user-defined break interval (optional)
 *  onDismiss          — called when user dismisses an alert
 */

const ALERT_TYPES = {
  BREAK: {
    id: 'break',
    icon: Coffee,
    color: 'bg-amber-100 border-amber-700',
    textColor: 'text-amber-950',
    badge: 'bg-amber-400',
    badgeText: '☕ Break Time!',
    emoji: '🧘',
  },
  WATER: {
    id: 'water',
    icon: Droplets,
    color: 'bg-sky-100 border-sky-700',
    textColor: 'text-sky-950',
    badge: 'bg-sky-400',
    badgeText: '💧 Hydrate!',
    emoji: '💧',
  },
  STRETCH: {
    id: 'stretch',
    icon: Zap,
    color: 'bg-emerald-100 border-emerald-700',
    textColor: 'text-emerald-950',
    badge: 'bg-emerald-400',
    badgeText: '🤸 Stretch!',
    emoji: '🤸',
  },
};

const BREAK_MESSAGES = [
  "Your brain needs rest! Take a 5-min break 🧠✨",
  "Pomodoro says: step away! Rest sharpens focus 🍅",
  "Time for a breather — your memory consolidates during breaks! 💭",
  "Science says: breaks boost creativity by 30%! Go for it 🌟",
  "Eyes need rest too! Look 20 feet away for 20 seconds 👀",
];

const WATER_MESSAGES = [
  "Stay hydrated! Even 2% dehydration hurts focus 🌊",
  "Drink a glass of water now — your brain is 73% water! 💧",
  "Water time! Proper hydration improves memory by 15% 📚",
  "Hydration check! A sip keeps the brain sharp 🧠💧",
];

const STRETCH_MESSAGES = [
  "Roll your shoulders back — posture affects focus! 🤸",
  "Quick stretch! 30 seconds of movement resets your mind 🧘",
  "Stand up briefly! Your spine will thank you later 🌿",
];

function getRandomItem(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function getBreakInterval(sessionMinutes, customBreakMinutes) {
  if (customBreakMinutes && customBreakMinutes > 0) return customBreakMinutes * 60;
  // Scientific defaults based on session length
  if (sessionMinutes <= 20) return 15 * 60;  // short session → 15 min
  if (sessionMinutes <= 45) return 25 * 60;  // standard → Pomodoro 25 min
  return 30 * 60;                             // long session → 30 min
}

export function StudyBuddyAlerts({ isRunning, sessionMinutes = 25, customBreakMinutes = null }) {
  const [alerts, setAlerts] = useState([]);
  const [dismissingIds, setDismissingIds] = useState(new Set());
  const elapsedRef = useRef(0);
  const lastBreakRef = useRef(0);
  const lastWaterRef = useRef(0);
  const lastStretchRef = useRef(0);
  const tickRef = useRef(null);
  const alertIdRef = useRef(0);

  const pushAlert = useCallback((type, message) => {
    const id = ++alertIdRef.current;
    setAlerts((prev) => [...prev.slice(-2), { id, type, message }]); // max 3 visible
    // Auto-dismiss after 12 seconds
    setTimeout(() => dismissAlert(id), 12000);
  }, []);

  const dismissAlert = useCallback((id) => {
    setDismissingIds((prev) => new Set(prev).add(id));
    setTimeout(() => {
      setAlerts((prev) => prev.filter((a) => a.id !== id));
      setDismissingIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }, 320);
  }, []);

  useEffect(() => {
    if (!isRunning) {
      if (tickRef.current) clearInterval(tickRef.current);
      return;
    }

    const breakInterval = getBreakInterval(sessionMinutes, customBreakMinutes);
    const waterInterval = 20 * 60; // always 20 min
    const stretchInterval = 35 * 60; // every 35 min

    tickRef.current = setInterval(() => {
      elapsedRef.current += 1;
      const elapsed = elapsedRef.current;

      // Break alert
      if (elapsed - lastBreakRef.current >= breakInterval) {
        lastBreakRef.current = elapsed;
        pushAlert(ALERT_TYPES.BREAK, getRandomItem(BREAK_MESSAGES));
      }

      // Water alert
      if (elapsed - lastWaterRef.current >= waterInterval) {
        lastWaterRef.current = elapsed;
        // Don't double-fire if break just triggered
        if (elapsed - lastBreakRef.current > 5) {
          pushAlert(ALERT_TYPES.WATER, getRandomItem(WATER_MESSAGES));
        }
      }

      // Stretch alert
      if (elapsed - lastStretchRef.current >= stretchInterval) {
        lastStretchRef.current = elapsed;
        if (elapsed - lastBreakRef.current > 5 && elapsed - lastWaterRef.current > 5) {
          pushAlert(ALERT_TYPES.STRETCH, getRandomItem(STRETCH_MESSAGES));
        }
      }
    }, 1000);

    return () => {
      if (tickRef.current) clearInterval(tickRef.current);
    };
  }, [isRunning, sessionMinutes, customBreakMinutes, pushAlert]);

  // Reset counters when timer starts fresh
  useEffect(() => {
    if (isRunning) {
      elapsedRef.current = 0;
      lastBreakRef.current = 0;
      lastWaterRef.current = 0;
      lastStretchRef.current = 0;
    }
  }, [isRunning]);

  if (alerts.length === 0) return null;

  return (
    <div className="fixed bottom-24 right-4 z-[60] flex flex-col gap-2 items-end pointer-events-none">
      {alerts.map((alert) => {
        const cfg = alert.type;
        const Icon = cfg.icon;
        const isDismissing = dismissingIds.has(alert.id);

        return (
          <div
            key={alert.id}
            className={`pointer-events-auto w-72 pixel-box ${cfg.color} p-0 overflow-hidden ${
              isDismissing ? 'alert-slide-out' : 'alert-slide-in'
            }`}
          >
            {/* Badge bar */}
            <div className={`${cfg.badge} px-3 py-1.5 flex items-center justify-between border-b-2 border-stone-800`}>
              <span className="font-pixel text-[10px] text-stone-900 flex items-center gap-1.5">
                <Icon size={12} />
                {cfg.badgeText}
              </span>
              <button
                onClick={() => dismissAlert(alert.id)}
                className="hover:scale-110 transition-transform text-stone-800"
              >
                <X size={14} />
              </button>
            </div>

            {/* Content */}
            <div className="px-3 py-2.5 flex items-start gap-2.5">
              <span className="text-2xl flex-shrink-0">{cfg.emoji}</span>
              <p className="text-xs font-semibold leading-snug text-stone-800 font-cute">
                {alert.message}
              </p>
            </div>

            {/* Auto-dismiss progress bar */}
            <div className="h-1 bg-stone-200">
              <div
                className={`h-full ${cfg.badge} opacity-60`}
                style={{
                  width: '100%',
                  animation: 'countdown 12s linear forwards',
                }}
              />
            </div>
          </div>
        );
      })}

      <style>{`
        @keyframes countdown {
          from { width: 100%; }
          to   { width: 0%; }
        }
      `}</style>
    </div>
  );
}

/**
 * Small hook to get break interval info for display in the timer UI.
 */
export function getBreakIntervalDisplay(sessionMinutes, customBreakMinutes) {
  const secs = getBreakInterval(sessionMinutes, customBreakMinutes);
  const mins = Math.round(secs / 60);
  return `${mins}m`;
}
