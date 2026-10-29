# ✏️ Study With Me ★ Cute Pixel Study Partner & Interval Tracker

A cute, retro pixel-styled study partner application built with **React 19**, **Vite**, and **Tailwind CSS**. Designed for spaced repetition and flexible syllabus tracking, it allows you to structure courses, configure custom reading intervals, check off daily study sessions with retro checkboxes and tick marks, and track total study time.

---

## ✨ Key Features

### 1. 📚 Subject & Syllabus Hub

- **Subjects Management**: Add subjects with custom name, cute pixel icon (💻, 🧬, 📚, 📐, 🌸, ⚡, ☕, etc.), color themes, and goals.
- **Categories & Tags**: Group by "Tech & Code", "Science", "Mathematics", "Languages", "Exam Prep", or custom categories.
- **Modules / Sections**: Break down subjects into units/chapters (e.g. _Module 1: Cellular Energetics_, _Module 2: Genetics_).
- **Topics & Syllabus**: Add specific syllabus items, estimated study minutes per session, and key study notes.

### 2. 📅 Flexible Day Interval & Spaced Repetition Engine

- **Custom Day Intervals**: Full support for custom reading sequences, such as:
  > _"At first continue for 3 days, then gap with 1, 2, 3 days, then after some days again with only 1 or 2 days of gap for checking/study."_
- **Visual Interval Timeline**: Live interactive timeline showing exact generated review dates (`Day 1 (Oct 28) → Day 2 (Oct 29) → Day 3 (Oct 30) → +1d gap → Day 5 (Nov 1) → +2d gap → Day 8 (Nov 4) ...`).
- **Presets Included**:
  - `3 Days Daily + Staggered Gaps (1, 2, 3, 2, 1)` (User favorite!)
  - `Ebbinghaus Spaced Repetition (Days 0, 1, 3, 7, 14, 30)`
  - `Intensive Sprint (3 days daily, then +2, +3)`
  - `Alternate Days (Every 2nd Day)`
  - `Weekly Deep Review (Every 7 Days)`
  - `Custom Step-by-Step Builder` (Adjust initial streak days, add/remove gap pills)

### 3. ✅ Daily Checklist & Master Tick Marks Grid

- **Daily Study Checklist**:
  - Filter by date (Previous Day, Today, Next Day, or direct date picker).
  - Checkbox to tick off study tasks for today.
  - Overdue catch-up queue for missed past days.
  - Pixel Focus Timer (stopwatch with 15m, 25m Pomodoro, 45m presets) that logs study minutes directly to the topic.
- **Topics Master Grid ("All Data & Tick Marks")**:
  - Full matrix of all topics across all subjects.
  - Days studied count (e.g. `4 / 8 days [50%]`).
  - Total time studied (e.g. `2h 15m`).
  - **Day-by-Day Tick Marks Matrix**:
    - `[✔]` Green tick: Completed review session
    - `[★]` Yellow glowing badge: Due today (click to mark studied!)
    - `[!]` Red badge: Overdue session (catch up)
    - `[○]` Grey badge: Upcoming scheduled review

### 4. 🐾 Cute Pixel Aesthetic & Gamification

- **Pixel Buddy Mascot**: Animated pet companion (choose between Cat 🐱, Bunny 🐰, Bear 🐻, or Bot 🤖) that reacts to study progress with cute quotes!
- **Level & EXP System**: Earn +35 XP for every study session checked, level up, and build a daily streak 🔥.
- **Web Audio 8-Bit Synthesizer**: Retro blips, check chimes, level-up fanfares, and timer bells (zero external sound files needed). Includes Mute/Unmute toggle.
- **Pixel Confetti & Star Bursts**: Celebrations whenever you tick off a goal.
- **Trophy Shelf**: Unlock achievements (_First Step_, _3-Day Streaker_, _Focus Adept_, _Spaced Repetition Master_).

### 5. 💾 Local Storage & Cookie Synchronization

- Automatically persists your complete study plan in browser **LocalStorage** (`study_with_me_pixel_v1`).
- Synchronizes backup state to **Cookies** (`study_with_me_backup`).
- One-click **Export JSON** and **Import JSON** backup buttons.
- Pre-loaded with rich sample study plans (Computer Science, Biology, Linear Algebra, Japanese).

---

## 🚀 Getting Started

### Development

```bash
npm install
npm run dev
```

### Build & Lint

```bash
npm run build
npm run lint
```
