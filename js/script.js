/* =============================================
   FitTrack – Application Logic
   ============================================= */

'use strict';

// ---- Storage helpers ----
const STORAGE_KEY  = 'fittrack_workouts';
const GOALS_KEY    = 'fittrack_goals';

const defaultGoals = { calories: 3500, workouts: 5, minutes: 150 };

function loadWorkouts() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch { return []; }
}

function saveWorkouts(list) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

function loadGoals() {
  try {
    return { ...defaultGoals, ...(JSON.parse(localStorage.getItem(GOALS_KEY)) || {}) };
  } catch { return { ...defaultGoals }; }
}

function saveGoals(goals) {
  localStorage.setItem(GOALS_KEY, JSON.stringify(goals));
}

// ---- Workout emoji map ----
const WORKOUT_ICONS = {
  'Running':          '🏃',
  'Cycling':          '🚴',
  'Strength Training':'🏋️',
  'Swimming':         '🏊',
  'Yoga':             '🧘',
  'HIIT':             '⚡',
  'Walking':          '🚶',
  'Sports':           '🏅',
  'Other':            '💪',
};

// ---- Date helpers ----
function startOfWeek() {
  const d = new Date();
  const day = d.getDay(); // 0=Sun
  d.setDate(d.getDate() - day);
  d.setHours(0, 0, 0, 0);
  return d;
}

function thisWeekWorkouts(list) {
  const start = startOfWeek();
  return list.filter(w => new Date(w.date) >= start);
}

function formatDate(dateStr) {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

// ---- Compute weekly stats ----
function computeStats(list) {
  const week = thisWeekWorkouts(list);
  const totalCalories = week.reduce((s, w) => s + Number(w.calories), 0);
  const totalWorkouts = week.length;
  const totalMinutes  = week.reduce((s, w) => s + Number(w.duration), 0);
  return { totalCalories, totalWorkouts, totalMinutes };
}

// ---- Streak calculation ----
function computeStreak(list) {
  if (!list.length) return 0;
  const days = [...new Set(list.map(w => w.date))].sort().reverse();
  let streak = 0;
  let cursor = new Date();
  cursor.setHours(0, 0, 0, 0);
  for (const day of days) {
    const d = new Date(day + 'T00:00:00');
    const diff = Math.round((cursor - d) / 86400000);
    if (diff > 1) break;
    streak++;
    cursor = d;
  }
  return streak;
}

// ---- Animate counter ----
function animateCount(el, target, suffix = '') {
  const dur = 800;
  const start = performance.now();
  const from  = parseInt(el.textContent) || 0;
  function step(now) {
    const t = Math.min((now - start) / dur, 1);
    const ease = 1 - Math.pow(1 - t, 3);
    el.textContent = Math.round(from + (target - from) * ease) + suffix;
    if (t < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

// ---- Render dashboard ----
function renderDashboard() {
  const list  = loadWorkouts();
  const stats = computeStats(list);
  const streak = computeStreak(list);

  animateCount(document.getElementById('totalCalories'), stats.totalCalories);
  animateCount(document.getElementById('totalWorkouts'), stats.totalWorkouts);
  animateCount(document.getElementById('totalMinutes'),  stats.totalMinutes);
  animateCount(document.getElementById('currentStreak'), streak);

  // Hero stats
  animateCount(document.getElementById('heroCalories'), stats.totalCalories);
  animateCount(document.getElementById('heroWorkouts'), stats.totalWorkouts);
  animateCount(document.getElementById('heroMinutes'),  stats.totalMinutes);

  renderBarChart(list);
  renderRecentWorkouts(list);
  renderProgress(stats);
  renderHistoryTable(list);
}

// ---- Bar chart (last 7 days) ----
function renderBarChart(list) {
  const chart  = document.getElementById('barChart');
  const labels = document.getElementById('barLabels');
  chart.innerHTML  = '';
  labels.innerHTML = '';

  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(d);
  }

  const dayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const maxCals   = Math.max(...days.map(d => {
    const key = d.toISOString().slice(0, 10);
    return list.filter(w => w.date === key).reduce((s, w) => s + Number(w.calories), 0);
  }), 1);

  days.forEach(d => {
    const key  = d.toISOString().slice(0, 10);
    const cals = list.filter(w => w.date === key).reduce((s, w) => s + Number(w.calories), 0);
    const pct  = Math.max((cals / maxCals) * 100, cals > 0 ? 4 : 4);

    const bar = document.createElement('div');
    bar.className = 'bar-item';
    bar.style.height = pct + '%';
    bar.setAttribute('data-val', cals > 0 ? cals + ' kcal' : '—');
    chart.appendChild(bar);

    const lbl = document.createElement('span');
    lbl.textContent = dayLabels[d.getDay()];
    labels.appendChild(lbl);
  });
}

// ---- Recent workouts (last 5) ----
function renderRecentWorkouts(list) {
  const container = document.getElementById('recentList');
  container.innerHTML = '';

  if (!list.length) {
    container.innerHTML = '<p class="empty-msg">No workouts yet. Log your first session below! 👇</p>';
    return;
  }

  const sorted = [...list].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);

  sorted.forEach(w => {
    const item = document.createElement('div');
    item.className = 'workout-item';
    item.innerHTML = `
      <div class="workout-item-left">
        <span class="workout-item-icon">${WORKOUT_ICONS[w.type] || '💪'}</span>
        <div>
          <div class="workout-item-name">${w.type}</div>
          <div class="workout-item-date">${formatDate(w.date)}</div>
        </div>
      </div>
      <div class="workout-item-right">
        <div class="workout-item-stat">
          <span>${w.calories}</span><span>kcal</span>
        </div>
        <div class="workout-item-stat">
          <span>${w.duration}</span><span>min</span>
        </div>
        <span class="intensity-badge ${w.intensity}">${w.intensity}</span>
      </div>`;
    container.appendChild(item);
  });
}

// ---- Progress bars ----
function renderProgress(stats) {
  const goals = loadGoals();
  const pairs = [
    { fill: 'calProgress', pct: 'calPct',  val: stats.totalCalories, goal: goals.calories },
    { fill: 'wkProgress',  pct: 'wkPct',   val: stats.totalWorkouts, goal: goals.workouts },
    { fill: 'minProgress', pct: 'minPct',  val: stats.totalMinutes,  goal: goals.minutes  },
  ];
  pairs.forEach(({ fill, pct, val, goal }) => {
    const percent = Math.min(Math.round((val / goal) * 100), 100);
    setTimeout(() => {
      document.getElementById(fill).style.width = percent + '%';
      document.getElementById(pct).textContent   = percent + '%';
    }, 100);
  });
}

// ---- History table ----
function renderHistoryTable(list) {
  const tbody = document.getElementById('historyBody');
  tbody.innerHTML = '';

  if (!list.length) {
    tbody.innerHTML = '<tr><td colspan="7" class="empty-msg">No workouts recorded yet.</td></tr>';
    return;
  }

  const sorted = [...list].sort((a, b) => new Date(b.date) - new Date(a.date));
  sorted.forEach((w, i) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${formatDate(w.date)}</td>
      <td>${WORKOUT_ICONS[w.type] || '💪'} ${w.type}</td>
      <td>${w.duration} min</td>
      <td>${w.calories} kcal</td>
      <td><span class="intensity-badge ${w.intensity}">${w.intensity}</span></td>
      <td>${w.notes || '—'}</td>
      <td><button class="delete-btn" data-id="${w.id}">Delete</button></td>`;
    tbody.appendChild(tr);
  });

  // Delete handlers
  tbody.querySelectorAll('.delete-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      const updated = loadWorkouts().filter(w => w.id !== id);
      saveWorkouts(updated);
      renderDashboard();
    });
  });
}

// ---- Handle form submit ----
function initForm() {
  const form    = document.getElementById('workoutForm');
  const success = document.getElementById('formSuccess');

  // Set today's date as default
  const dateInput = document.getElementById('workoutDate');
  dateInput.value = new Date().toISOString().slice(0, 10);

  form.addEventListener('submit', e => {
    e.preventDefault();

    const type      = document.getElementById('workoutType').value;
    const date      = document.getElementById('workoutDate').value;
    const duration  = document.getElementById('duration').value;
    const calories  = document.getElementById('calories').value;
    const intensity = document.querySelector('input[name="intensity"]:checked').value;
    const notes     = document.getElementById('notes').value.trim();

    if (!type || !date || !duration || !calories) return;

    const workout = {
      id: Date.now().toString(),
      type, date,
      duration: parseInt(duration),
      calories: parseInt(calories),
      intensity,
      notes,
    };

    const list = loadWorkouts();
    list.push(workout);
    saveWorkouts(list);

    form.reset();
    dateInput.value = new Date().toISOString().slice(0, 10);
    document.querySelector('input[name="intensity"][value="Medium"]').checked = true;

    // Show success message
    success.style.display = 'block';
    setTimeout(() => { success.style.display = 'none'; }, 2500);

    renderDashboard();
  });

  document.getElementById('resetBtn').addEventListener('click', () => {
    dateInput.value = new Date().toISOString().slice(0, 10);
  });
}

// ---- Goals ----
function initGoals() {
  const goals = loadGoals();
  document.getElementById('goalCalories').value = goals.calories;
  document.getElementById('goalWorkouts').value = goals.workouts;
  document.getElementById('goalMinutes').value  = goals.minutes;

  document.getElementById('saveGoalsBtn').addEventListener('click', () => {
    const newGoals = {
      calories: parseInt(document.getElementById('goalCalories').value) || defaultGoals.calories,
      workouts: parseInt(document.getElementById('goalWorkouts').value) || defaultGoals.workouts,
      minutes:  parseInt(document.getElementById('goalMinutes').value)  || defaultGoals.minutes,
    };
    saveGoals(newGoals);
    const success = document.getElementById('goalSuccess');
    success.style.display = 'block';
    setTimeout(() => { success.style.display = 'none'; }, 2500);
    renderDashboard();
  });
}

// ---- Clear all history ----
function initClearHistory() {
  document.getElementById('clearHistoryBtn').addEventListener('click', () => {
    if (confirm('Delete all workout history? This cannot be undone.')) {
      saveWorkouts([]);
      renderDashboard();
    }
  });
}

// ---- Navbar scroll shadow + hamburger ----
function initNav() {
  const navbar = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 10);
  });

  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('navLinks');
  hamburger.addEventListener('click', () => {
    navLinks.classList.toggle('open');
  });

  // Close nav on link click (mobile)
  navLinks.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => navLinks.classList.remove('open'));
  });
}

// ---- Bootstrap ----
document.addEventListener('DOMContentLoaded', () => {
  initNav();
  initForm();
  initGoals();
  initClearHistory();
  renderDashboard();
});
