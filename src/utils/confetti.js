import confetti from 'canvas-confetti';

// Cute pastel retro pixel confetti blast
export function triggerStudyConfetti() {
  try {
    // Left burst
    confetti({
      particleCount: 40,
      angle: 60,
      spread: 55,
      origin: { x: 0.1, y: 0.8 },
      colors: ['#f472b6', '#38bdf8', '#34d399', '#fbbf24', '#a78bfa'],
      shapes: ['square'],
      scalar: 1.2,
    });

    // Right burst
    confetti({
      particleCount: 40,
      angle: 120,
      spread: 55,
      origin: { x: 0.9, y: 0.8 },
      colors: ['#f472b6', '#38bdf8', '#34d399', '#fbbf24', '#a78bfa'],
      shapes: ['square'],
      scalar: 1.2,
    });
  } catch {
    // Silently ignore if canvas not supported
  }
}

export function triggerStarBurst() {
  try {
    confetti({
      particleCount: 25,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#fbbf24', '#f59e0b', '#ec4899', '#10b981'],
      shapes: ['star', 'square'],
      scalar: 1.3,
    });
  } catch {
    // Silently ignore
  }
}

