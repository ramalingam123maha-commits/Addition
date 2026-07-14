# FitTrack – Personal Fitness Tracker

A modern, responsive fitness tracking web application built with pure **HTML5**, **CSS3**, and **Vanilla JavaScript**. No frameworks, no build tools, no server required — open `index.html` and start tracking.

---

## 📋 Table of Contents

1. [Features](#features)
2. [Project Structure](#project-structure)
3. [Getting Started](#getting-started)
4. [Usage Guide](#usage-guide)
5. [Technical Details](#technical-details)
6. [Data & Privacy](#data--privacy)
7. [Customization](#customization)
8. [Browser Support](#browser-support)

---

## Features

| Feature | Description |
|---|---|
| **Dashboard** | Live weekly stats — calories burned, workouts logged, active minutes, and day streak |
| **Bar Chart** | 7-day visual activity chart with hover tooltips |
| **Workout Logging** | Log sessions with type, date, duration, calories, intensity, and notes |
| **Progress Bars** | Animated progress bars tracking weekly goals |
| **History Table** | Full sortable workout history with per-row deletion |
| **Goal Setting** | Customizable weekly targets for calories, sessions, and minutes |
| **Responsive Design** | Fully mobile-friendly with hamburger navigation |
| **Local Persistence** | All data stored in `localStorage` — no backend needed |

---

## Project Structure

```
Addition/
├── index.html              # Main entry point
├── css/
│   └── styles.css          # All styles (variables, layout, components)
├── js/
│   └── script.js           # Application logic (data, rendering, events)
├── assets/                 # Reserved for images / icons
├── README.md               # This file
└── .gitignore
```

---

## Getting Started

### Option 1 – Open directly in a browser

```bash
# Clone or download the project, then:
open index.html          # macOS
start index.html         # Windows
xdg-open index.html      # Linux
```

### Option 2 – Local dev server (recommended to avoid CORS quirks)

```bash
# Python 3
python -m http.server 8080
# then open: http://localhost:8080

# Node.js (npx)
npx serve .
# then open: http://localhost:3000
```

### Option 3 – Deploy to GitHub Pages

1. Push the repo to GitHub.
2. Go to **Settings → Pages → Source → main branch / root**.
3. Your site will be live at `https://<username>.github.io/<repo>/`.

---

## Usage Guide

### Logging a Workout

1. Navigate to **Log Workout** (nav bar or hero CTA).
2. Select a **workout type** from the dropdown.
3. Pick a **date** (defaults to today).
4. Enter **duration** (minutes) and **calories burned**.
5. Choose an **intensity** level (Low / Medium / High).
6. Add optional **notes**.
7. Click **Log Workout** — the dashboard updates instantly.

### Reading the Dashboard

- **Stats cards** — totals for the current week (Sunday–Saturday).
- **Bar chart** — each bar represents daily calorie burn for the last 7 days. Hover to see the value.
- **Recent Workouts** — last 5 sessions in reverse chronological order.
- **Day Streak** — consecutive days with at least one logged workout.

### Tracking Progress

The **Progress** section shows three animated progress bars compared against your weekly goals:

- 🔥 Calories burned vs. calorie goal
- 🏋️ Workout sessions vs. session goal
- ⏱️ Active minutes vs. minutes goal

### Setting Goals

1. Navigate to **Goals**.
2. Update any of the three input fields.
3. Click **Save Goals** — progress bars update immediately.

### Deleting Workouts

- **Single entry** — click **Delete** in the History table row.
- **All history** — click the 🗑️ **Clear All** button in the Progress section.

---

## Technical Details

### Architecture

The entire application is a single-page application (SPA) with hash-based anchor navigation.

| Layer | File | Responsibility |
|---|---|---|
| Markup | `index.html` | Semantic HTML structure, all sections |
| Styles | `css/styles.css` | CSS custom properties, layout, components |
| Logic | `js/script.js` | Data layer, rendering, event handling |

### Data Model

Each workout object stored in `localStorage` has this shape:

```json
{
  "id":        "1720000000000",
  "type":      "Running",
  "date":      "2024-07-14",
  "duration":  45,
  "calories":  380,
  "intensity": "Medium",
  "notes":     "Morning park run, felt great!"
}
```

### Key Functions (`js/script.js`)

| Function | Purpose |
|---|---|
| `loadWorkouts()` | Read workout array from `localStorage` |
| `saveWorkouts(list)` | Persist workout array to `localStorage` |
| `thisWeekWorkouts(list)` | Filter to Sunday–Saturday of the current week |
| `computeStats(list)` | Aggregate weekly totals |
| `computeStreak(list)` | Calculate consecutive active days |
| `animateCount(el, target)` | Smooth counter animation via `requestAnimationFrame` |
| `renderDashboard()` | Orchestrate all render functions |
| `renderBarChart(list)` | Build 7-day calorie bar chart |
| `renderRecentWorkouts(list)` | Show last 5 workout cards |
| `renderProgress(stats)` | Animate progress bars vs. goals |
| `renderHistoryTable(list)` | Build sortable history table |

### CSS Design Tokens

All colours and sizing come from CSS custom properties in `:root`:

```css
--primary:    #6c63ff   /* Indigo — buttons, accents */
--accent2:    #ff6584   /* Pink — intensity High, progress bar 2 */
--accent3:    #43c6ac   /* Teal — success, progress bar 3 */
--bg:         #0f0f1a   /* Page background */
--bg-card:    #1a1a2e   /* Card background */
--radius:     14px      /* Rounded corners */
```

---

## Data & Privacy

- All workout and goal data is saved exclusively in **your browser's `localStorage`**.
- No data is sent to any server.
- Clearing your browser data or `localStorage` will erase all records.
- Data is scoped to the origin — different domains cannot access it.

---

## Customization

### Change colour scheme

Edit the CSS variables in `css/styles.css` `:root {}`:

```css
--primary: #your-color;
--accent2: #your-color;
```

### Add a new workout type

In `js/script.js` add an entry to `WORKOUT_ICONS`:

```js
'Jump Rope': '🪢',
```

Then add a matching `<option>` in the `#workoutType` `<select>` in `index.html`.

### Change default weekly goals

Edit `defaultGoals` in `js/script.js`:

```js
const defaultGoals = { calories: 5000, workouts: 6, minutes: 200 };
```

---

## Browser Support

| Browser | Version |
|---|---|
| Chrome / Edge | 88+ |
| Firefox | 85+ |
| Safari | 14+ |
| Mobile Safari | 14+ |
| Chrome for Android | 88+ |

> **Note:** All features use standard Web APIs (`localStorage`, `requestAnimationFrame`, CSS custom properties) available in every modern browser.

---

## License

This project is released under the [MIT License](https://opensource.org/licenses/MIT). Feel free to use, modify, and distribute it for personal or commercial projects.

---

*Built with ❤️ for fitness enthusiasts.*
