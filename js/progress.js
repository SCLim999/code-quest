/*
 * Progress, stats and storage helpers (no DOM; tested in tests/progress.test.js).
 *
 * Everything stays in this browser's localStorage: no names, no accounts, nothing uploaded.
 * cqStore never throws: when storage is blocked, full or broken (private mode, file://
 * with storage off, a corrupted value), the game keeps working for this visit from memory.
 */
const cqStore = (() => {
  const memory = new Map(); // used only when real storage fails
  const ls = () => { try { return typeof localStorage !== 'undefined' ? localStorage : null; } catch (e) { return null; } };
  return {
    get(key) {
      try { const s = ls(); if (s) { const v = s.getItem(key); if (v != null) return v; } } catch (e) { /* fall back */ }
      return memory.has(key) ? memory.get(key) : null;
    },
    set(key, value) {
      memory.set(key, String(value));
      try { const s = ls(); if (!s) return false; s.setItem(key, String(value)); return true; } catch (e) { return false; }
    },
    getJson(key, fallback) {
      try { const v = JSON.parse(this.get(key)); return v == null ? fallback : v; } catch (e) { return fallback; }
    },
  };
})();

const isPlainObject = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const idList = (v) => (Array.isArray(v) ? v.filter((x) => Number.isInteger(x) && x > 0) : []);

// Level progress: v2 { robot: [...ids] } wins; otherwise migrate legacy v1 (a flat array of ids).
// Anything malformed is ignored rather than trusted (a string would otherwise become a Set of characters).
function parseProgress(v2, v1) {
  if (isPlainObject(v2)) return { robot: new Set(idList(v2.robot)), web: new Set(idList(v2.web)), quiz: new Set(idList(v2.quiz)) };
  return { robot: new Set(idList(v1)), web: new Set(), quiz: new Set() };
}

// Timing stores: { track: { [id]: seconds } }; non-numbers dropped.
const TIME_TRACKS = ['robot', 'web', 'quiz', 'debug'];
function parseTimeStore(v) {
  const out = {};
  for (const track of TIME_TRACKS) {
    out[track] = {};
    const src = isPlainObject(v) && isPlainObject(v[track]) ? v[track] : {};
    for (const [id, s] of Object.entries(src)) if (Number.isFinite(s) && s >= 0) out[track][id] = Math.floor(s);
  }
  return out;
}

// Sequential unlocking: the first level, any finished level, or the one after a finished level.
function isLevelUnlocked(levels, index, doneSet) {
  return index === 0 || doneSet.has(levels[index].id) || doneSet.has(levels[index - 1].id);
}

// ---- Attempt stats: codequest_stats_v1 = { 'robot:4': {...}, 'debug:D05': {...} } ----
const statsKey = (track, id) => track + ':' + id;
function emptyEntry() { return { attempts: 0, syntaxErrors: 0, logicFailures: 0, successes: 0, hints: 0, firstSuccessAttempt: null }; }
function parseStats(v) {
  const out = {};
  if (!isPlainObject(v)) return out;
  for (const [k, e] of Object.entries(v)) {
    if (!/^(robot|debug):[A-Za-z0-9]+$/.test(k) || !isPlainObject(e)) continue;
    const clean = emptyEntry();
    for (const f of ['attempts', 'syntaxErrors', 'logicFailures', 'successes', 'hints']) clean[f] = Number.isInteger(e[f]) && e[f] > 0 ? e[f] : 0;
    clean.firstSuccessAttempt = Number.isInteger(e.firstSuccessAttempt) && e.firstSuccessAttempt > 0 ? e.firstSuccessAttempt : null;
    out[k] = clean;
  }
  return out;
}
// outcome: 'success' | 'syntax' (the program could not start) | 'logic' (it ran but did not finish the mission)
function recordAttempt(stats, key, outcome) {
  const e = stats[key] || (stats[key] = emptyEntry());
  e.attempts++;
  if (outcome === 'success') {
    e.successes++;
    if (e.firstSuccessAttempt == null) e.firstSuccessAttempt = e.attempts;
  } else if (outcome === 'syntax') e.syntaxErrors++;
  else e.logicFailures++;
  return e;
}
function recordHint(stats, key) {
  const e = stats[key] || (stats[key] = emptyEntry());
  e.hints++;
  return e;
}
// Which outcome a finished run counts as. A run with no stats never compiled.
function runOutcome(status, result) {
  if (status === 'success') return 'success';
  if (status === 'error' && result && result.stats == null) return 'syntax';
  return 'logic';
}

// Report status. Completing a mission is not proof of mastery, so the labels describe
// what happened, and "more practice" is a suggestion, never a penalty.
const MORE_PRACTICE_TRIES = 6; // first success on attempt 6 or later
function reportStatus({ done, unlocked, entry, inProgress, solutionViewed }) {
  if (done) {
    const late = entry && entry.firstSuccessAttempt != null && entry.firstSuccessAttempt >= MORE_PRACTICE_TRIES;
    return late || solutionViewed ? 'morePractice' : 'completed';
  }
  if (!unlocked) return 'locked';
  if ((entry && entry.attempts > 0) || inProgress) return 'practicing';
  return 'notStarted';
}

// CSV for a local download. Cells are quoted; a leading = + - @ is defused so a spreadsheet never runs it.
function toCsv(rows) {
  const cell = (v) => {
    let s = v == null ? '' : String(v);
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
    return '"' + s.replace(/"/g, '""') + '"';
  };
  return '\uFEFF' + rows.map((r) => r.map(cell).join(',')).join('\r\n') + '\r\n';
}

if (typeof module !== 'undefined') {
  module.exports = { cqStore, parseProgress, parseTimeStore, isLevelUnlocked, statsKey, parseStats, recordAttempt, recordHint, runOutcome, reportStatus, toCsv, MORE_PRACTICE_TRIES };
}
