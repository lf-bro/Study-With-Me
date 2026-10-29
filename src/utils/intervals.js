// Interval calculation and date formatting utilities

// Helper to format Date to YYYY-MM-DD
export function formatDate(date) {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// Get today's date formatted as YYYY-MM-DD
export function getTodayStr() {
  return formatDate(new Date());
}

// Add days to a YYYY-MM-DD string
export function addDays(dateStr, days) {
  const d = new Date(dateStr + 'T00:00:00');
  d.setDate(d.getDate() + Number(days));
  return formatDate(d);
}

// Calculate difference in days between two YYYY-MM-DD strings (date2 - date1)
export function diffInDays(date1Str, date2Str) {
  const d1 = new Date(date1Str + 'T00:00:00');
  const d2 = new Date(date2Str + 'T00:00:00');
  const diffTime = d2.getTime() - d1.getTime();
  return Math.round(diffTime / (1000 * 60 * 60 * 24));
}

// Format date for friendly display (e.g., "Oct 28", "Wed, Oct 28")
export function formatDisplayDate(dateStr, includeWeekday = true) {
  if (!dateStr) return '';
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-US', {
    weekday: includeWeekday ? 'short' : undefined,
    month: 'short',
    day: 'numeric',
  });
}

// Format minutes into clean string: "45m" or "2h 15m"
export function formatMinutes(mins) {
  const m = Number(mins) || 0;
  if (m < 60) return `${m}m`;
  const hours = Math.floor(m / 60);
  const remainder = m % 60;
  return remainder > 0 ? `${hours}h ${remainder}m` : `${hours}h`;
}

/**
 * Calculates day offsets from initial consecutive days and gap array.
 * Example:
 * consecutiveDays = 3 -> offsets [0, 1, 2]
 * gaps = [1, 2, 3, 2, 1]
 * - Gap 1 -> after day 2 + 1 day off + 1 = day 4
 * - Gap 2 -> day 4 + 2 days off + 1 = day 7
 * - Gap 3 -> day 7 + 3 days off + 1 = day 11
 * - Gap 2 -> day 11 + 2 days off + 1 = day 14
 * - Gap 1 -> day 14 + 1 days off + 1 = day 16
 * Result: [0, 1, 2, 4, 7, 11, 14, 16]
 */
export function calculateOffsetsFromStreakAndGaps(consecutiveDays = 3, gaps = [1, 2, 3, 2, 1]) {
  const offsets = [];
  // Add initial consecutive days
  for (let i = 0; i < Math.max(1, consecutiveDays); i++) {
    offsets.push(i);
  }

  let currentOffset = offsets[offsets.length - 1];
  for (const gap of gaps) {
    const gapVal = Math.max(0, Number(gap) || 0);
    currentOffset += gapVal + 1;
    offsets.push(currentOffset);
  }

  return offsets;
}

/**
 * Given a start date and array of day offsets, returns array of YYYY-MM-DD dates
 */
export function calculateDatesFromOffsets(startDateStr, offsets) {
  const base = startDateStr || getTodayStr();
  return offsets.map((offset) => addDays(base, offset));
}

// Standard Study Interval Presets
export const INTERVAL_PRESETS = [
  {
    id: 'user_staggered',
    name: '3 Days Daily + Staggered Gaps (1, 2, 3...)',
    description: '3 consecutive days first, then gaps of 1, 2, 3, 2, 1 days',
    icon: '⚡',
    badge: 'Popular',
    consecutiveDays: 3,
    gaps: [1, 2, 3, 2, 1],
    offsets: [0, 1, 2, 4, 7, 11, 14, 16],
  },
  {
    id: 'ebbinghaus',
    name: 'Spaced Repetition (Ebbinghaus Curve)',
    description: 'Days 0, 1, 3, 7, 14, 30 for long-term memory retention',
    icon: '🧠',
    badge: 'Scientific',
    consecutiveDays: 2,
    gaps: [1, 3, 6, 15],
    offsets: [0, 1, 3, 7, 14, 30],
  },
  {
    id: 'intensive_3',
    name: 'Intensive Sprint (3 Days Daily, then +2, +3)',
    description: 'Quick mastery: 3 days straight then 2 gap days',
    icon: '🔥',
    badge: 'Fast',
    consecutiveDays: 3,
    gaps: [2, 2, 3],
    offsets: [0, 1, 2, 5, 8, 12],
  },
  {
    id: 'alternate',
    name: 'Alternate Days (Every 2nd Day)',
    description: 'Steady pace: study with 1 rest day in between',
    icon: '🌱',
    badge: 'Steady',
    consecutiveDays: 1,
    gaps: [1, 1, 1, 1, 1],
    offsets: [0, 2, 4, 6, 8, 10],
  },
  {
    id: 'weekly',
    name: 'Weekly Deep Review',
    description: 'Once a week deep revision for 5 weeks',
    icon: '📚',
    badge: 'Light',
    consecutiveDays: 1,
    gaps: [6, 6, 6, 6],
    offsets: [0, 7, 14, 21, 28],
  },
  {
    id: 'custom',
    name: 'Custom Interval Builder',
    description: 'Customize consecutive days and any custom gap sequence',
    icon: '🛠️',
    badge: 'Flexible',
    consecutiveDays: 3,
    gaps: [1, 2, 3],
    offsets: [0, 1, 2, 4, 7, 11],
  },
];

