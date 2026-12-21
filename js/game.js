(function () {
  'use strict';

  const STORAGE_PROGRESS_V1 = 'codequest_progress_v1'; // legacy: flat array of robot level ids
  const STORAGE_PROGRESS = 'codequest_progress_v2'; // { robot: [...], web: [...] }
  const codeKey = (levelId, lang) => `codequest_code_v1_${levelId}_${lang}`;

  const RUN_TIMEOUT = 4000;

  // ---------- Progress (shared by all tracks) ----------
  // Legacy v1 is read only when v2 is missing; malformed values are ignored (js/progress.js).
  function loadProgressAll() {
    return parseProgress(cqStore.getJson(STORAGE_PROGRESS, null), cqStore.getJson(STORAGE_PROGRESS_V1, null));
  }
  function saveProgressAll(p) {
    cqStore.set(STORAGE_PROGRESS, JSON.stringify({ robot: [...p.robot], web: [...p.web], quiz: [...p.quiz] }));
  }
  let progress = loadProgressAll();

  // ---------- Per-level timing ----------
  const STORAGE_TIME = 'codequest_time_v1'; // { robot: { [id]: seconds }, web: { [id]: seconds } } — first-completion time
  const STORAGE_TIME_PROGRESS = 'codequest_time_inprogress_v1'; // same shape, for levels not yet completed

  const loadTimeStore = (key) => parseTimeStore(cqStore.getJson(key, null));
  function saveTimeStore(key, data) { cqStore.set(key, JSON.stringify(data)); }

  let timeData = loadTimeStore(STORAGE_TIME);
  let timeProgress = loadTimeStore(STORAGE_TIME_PROGRESS);

  function formatTime(totalSeconds) {
    const m = Math.floor(totalSeconds / 60);
    const s = totalSeconds % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  let timerTrack = null;
  let timerLevelId = null;
  let timerStartedAt = null;
  let timerBaseSeconds = 0;
  let timerIntervalId = null;
  let timerDisplayEl = null;

  function currentElapsedSeconds() {
    return timerBaseSeconds + Math.floor((Date.now() - timerStartedAt) / 1000);
  }
  function updateTimerDisplay() {
    if (timerDisplayEl) timerDisplayEl.textContent = '⏱ ' + formatTime(currentElapsedSeconds());
  }
  function startLevelTimer(track, levelId, displayEl) {
    stopTimerInterval();
    timerTrack = track;
    timerLevelId = levelId;
    timerDisplayEl = displayEl;
    timerStartedAt = Date.now();
    const alreadyDone = timeData[track][levelId] != null;
    timerBaseSeconds = alreadyDone ? 0 : (timeProgress[track][levelId] || 0);
    updateTimerDisplay();
    timerIntervalId = setInterval(updateTimerDisplay, 1000);
  }
  function stopTimerInterval() {
    if (timerIntervalId) { clearInterval(timerIntervalId); timerIntervalId = null; }
  }
  // Called when leaving a level before it's completed — persist elapsed time so it resumes later.
  function pauseLevelTimer() {
    if (timerTrack == null) return;
    if (timeData[timerTrack][timerLevelId] == null) {
      timeProgress[timerTrack][timerLevelId] = currentElapsedSeconds();
      saveTimeStore(STORAGE_TIME_PROGRESS, timeProgress);
    }
    stopTimerInterval();
    timerTrack = null;
  }
  // Called on first successful completion — locks in the final time for this level.
  function completeLevelTimer() {
    if (timerTrack == null) return;
    const track = timerTrack, id = timerLevelId;
    if (timeData[track][id] == null) {
      timeData[track][id] = currentElapsedSeconds();
      saveTimeStore(STORAGE_TIME, timeData);
    }
    if (timeProgress[track][id] != null) {
      delete timeProgress[track][id];
      saveTimeStore(STORAGE_TIME_PROGRESS, timeProgress);
    }
    stopTimerInterval();
    timerTrack = null;
  }

  // ---------- Shared editor helpers ----------
  function updateLineNumbersFor(editorEl, lineNumbersEl) {
    const lines = editorEl.value.split('\n').length;
    let out = '';
    for (let i = 1; i <= lines; i++) out += i + '\n';
    lineNumbersEl.textContent = out;
  }
  function wireEditor(editorEl, lineNumbersEl, onInput) {
    updateLineNumbersFor(editorEl, lineNumbersEl);
    editorEl.addEventListener('input', () => {
      updateLineNumbersFor(editorEl, lineNumbersEl);
      onInput();
    });
    editorEl.addEventListener('scroll', () => { lineNumbersEl.scrollTop = editorEl.scrollTop; });
    editorEl.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') {
        e.preventDefault();
        const start = editorEl.selectionStart, end = editorEl.selectionEnd;
        editorEl.value = editorEl.value.slice(0, start) + '  ' + editorEl.value.slice(end);
        editorEl.selectionStart = editorEl.selectionEnd = start + 2;
        updateLineNumbersFor(editorEl, lineNumbersEl);
      }
    });
  }
  function escapeHtml(str) {
    return String(str == null ? '' : str).replace(/[&<>"']/g, (c) => (
      { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
    ));
  }

  // ---------- UI language (中文 / English) ----------
  const uiLangButtons = [...document.querySelectorAll('.ui-lang-btn[data-uilang]')];
  function updateUiLangButtons() {
    uiLangButtons.forEach((b) => b.classList.toggle('active', b.dataset.uilang === getUiLang()));
  }
  function applyStaticI18n() {
    document.title = t('pageTitle');
    document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll('[data-i18n-title]').forEach((el) => { el.title = t(el.dataset.i18nTitle); el.setAttribute('aria-label', el.title); });
  }
  function levelHeading(levels, level) {
    const idx = levels.findIndex((l) => l.id === level.id);
    return t('levelLabel', idx + 1) + ' · ' + tr(level.title);
  }
  function refreshCurrentScreenText() {
    updateTrackDesc();
    if (currentLevel && !gameScreen.classList.contains('hidden')) {
      levelTitleEl.textContent = isDebug() ? debugHeading(currentLevel) : levelHeading(LEVELS, currentLevel);
      if (!isDebug()) {
        levelDescEl.textContent = tr(currentLevel.description);
        conceptTextEl.textContent = tr(currentLevel.concept_text);
        hintBox.textContent = tr(currentLevel.hint);
      }
      updateWorldScrollHint();
      if (isDebug()) renderDebug();
      else if (screenView === 'learn') refreshLearnText();
      else setTabs();
    }
    if (!levelSelectScreen.classList.contains('hidden')) renderLevelSelect();
    if (!reportScreen.classList.contains('hidden')) renderReport();
  }
  uiLangButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.dataset.uilang === getUiLang()) return;
      setUiLang(btn.dataset.uilang);
      updateUiLangButtons();
      applyStaticI18n();
      refreshCurrentScreenText();
      updatePlayButtons();
      renderExec(lastView);
      updateMotionBtn();
      if (lastFeedback) renderFeedback(lastFeedback);
    });
  });

  // ---------- Motion on/off (stored; js/theme-boot.js applies it before first paint) ----------
  const motionBtn = document.getElementById('motion-btn');
  function updateMotionBtn() {
    const off = document.documentElement.dataset.motion === 'off';
    motionBtn.textContent = t(off ? 'motionOff' : 'motionOn');
    motionBtn.setAttribute('aria-pressed', String(!off));
  }
  motionBtn.addEventListener('click', () => {
    const off = document.documentElement.dataset.motion !== 'off';
    if (off) document.documentElement.dataset.motion = 'off';
    else delete document.documentElement.dataset.motion;
    try { cqStore.set('codequest_motion_v1', off ? 'off' : 'on'); } catch (e) { /* not saved, still applied */ }
    updateMotionBtn();
  });
  updateMotionBtn();

  // ---------- Visual style (theme) ----------
  const STORAGE_THEME = 'codequest_theme_v1'; // also read by the inline script in index.html
  const themeSelect = document.getElementById('theme-select');
  themeSelect.value = document.documentElement.dataset.theme || 'retro';
  if (!themeSelect.value) themeSelect.value = 'retro'; // unknown saved value
  themeSelect.addEventListener('change', () => {
    document.documentElement.dataset.theme = themeSelect.value;
    cqStore.set(STORAGE_THEME, themeSelect.value);
  });

  // ---------- DOM refs: level select ----------
  const levelSelectScreen = document.getElementById('level-select-screen');
  const levelGridEl = document.getElementById('level-grid');
  const trackDescEl = document.getElementById('track-desc');
  const reportBtn = document.getElementById('report-btn');
  let currentTrack = 'robot';

  // ---------- DOM refs: report screen ----------
  const reportScreen = document.getElementById('report-screen');
  const reportBackBtn = document.getElementById('report-back-btn');
  const reportBodyEl = document.getElementById('report-body');

  // ---------- DOM refs: robot game screen ----------
  const gameScreen = document.getElementById('game-screen');
  const backBtn = document.getElementById('back-to-levels-btn');
  const levelTitleEl = document.getElementById('level-title');
  const levelDescEl = document.getElementById('level-desc');
  const conceptTextEl = document.getElementById('concept-text');
  const worldEl = document.getElementById('world');
  const worldScrollEl = document.querySelector('.world-scroll');
  const worldScrollHintEl = document.getElementById('world-scroll-hint');
  const runBtn = document.getElementById('run-btn');
  const resetBtn = document.getElementById('reset-btn');
  const pauseBtn = document.getElementById('pause-btn');
  const stepBtn = document.getElementById('step-btn');
  const lineHighlight = document.getElementById('line-highlight');
  const tabLearn = document.getElementById('tab-learn');
  const tabMission = document.getElementById('tab-mission');
  const missionModeWrap = document.getElementById('mission-mode-wrap');
  const missionModeSel = document.getElementById('mission-mode');
  const lessonBox = document.getElementById('lesson-box');
  const lessonObjectiveEl = document.getElementById('lesson-objective');
  const lessonExplainEl = document.getElementById('lesson-explain');
  const predictQuestionEl = document.getElementById('predict-question');
  const predictOptionsEl = document.getElementById('predict-options');
  const predictFeedbackEl = document.getElementById('predict-feedback');
  const challengeGoalEl = document.getElementById('challenge-goal');
  const startMissionBtn = document.getElementById('start-mission-btn');
  const conceptBox = document.querySelector('.concept-box');
  const execPanel = document.getElementById('exec-panel');
  const execEls = Object.fromEntries(['now', 'what', 'robot', 'actions', 'items', 'step', 'vars-title', 'vars', 'note']
    .map((k) => [k, document.getElementById('exec-' + k)]));
  const restoreCodeBtn = document.getElementById('restore-code-btn');
  const speedRange = document.getElementById('speed-range');
  const statusBox = document.getElementById('status-box');
  const editor = document.getElementById('code-editor');
  const lineNumbers = document.getElementById('line-numbers');
  const hintBtn = document.getElementById('hint-btn');
  const hintBox = document.getElementById('hint-box');
  const nextLevelBtn = document.getElementById('next-level-btn');
  const levelTimerEl = document.getElementById('level-timer');

  const TRACKS = { robot: LEVELS };
  function levelsFor(track) { return TRACKS[track] || LEVELS; }
  function progressSetFor(track) { return progress[track] || progress.robot; }

  // ================================================================
  // Level select
  // ================================================================
  function updateTrackDesc() {
    trackDescEl.textContent = t('trackDescRobot');
  }

  function renderLevelSelect() {
    progress = loadProgressAll();
    const levels = levelsFor(currentTrack);
    const doneSet = progressSetFor(currentTrack);
    levelGridEl.innerHTML = '';
    levels.forEach((level, index) => {
      const unlocked = isLevelUnlocked(levels, index, doneSet); // finished levels stay open even if reordered
      const done = doneSet.has(level.id);
      const card = document.createElement('button');
      card.className = 'level-card' + (unlocked ? '' : ' locked');
      card.innerHTML = `
        <span class="level-num">${t('levelLabel', index + 1)}</span>
        ${done ? '<span class="done-badge">✅</span>' : ''}
        <h3>${escapeHtml(tr(level.title))}</h3>
        <div class="concept-tag">${escapeHtml(tr(level.concept))}</div>
      `;
      card.disabled = !unlocked;
      card.addEventListener('click', () => {
        if (!unlocked) return;
        openLevel(level);
      });
      levelGridEl.appendChild(card);
    });
    renderDebugSelect();
  }

  // Debugging missions unlock when their prerequisite level (a stable level id) is done.
  function renderDebugSelect() {
    const grid = document.getElementById('debug-grid');
    grid.replaceChildren(...DEBUG_MISSIONS.map((m) => {
      const unlocked = progress.robot.has(m.prereq);
      const done = !!(debugState[m.id] && debugState[m.id].done);
      const card = document.createElement('button');
      card.className = 'level-card debug-card' + (unlocked ? '' : ' locked');
      card.innerHTML = `
        <span class="level-num">${escapeHtml(t('debugLabel', m.id))}</span>
        ${done ? '<span class="done-badge">✅</span>' : ''}
        <h3>${escapeHtml(tr(m.title))}</h3>
        <div class="concept-tag">${escapeHtml(unlocked ? tr(m.concept) : t('debugLocked', LEVELS.findIndex((l) => l.id === m.prereq) + 1))}</div>
      `;
      card.disabled = !unlocked;
      card.addEventListener('click', () => { if (unlocked) openDebugMission(m); });
      return card;
    }));
  }

  function showLevelSelect() {
    pauseLevelTimer();
    gameScreen.classList.add('hidden');
    reportScreen.classList.add('hidden');
    levelSelectScreen.classList.remove('hidden');
    renderLevelSelect();
  }

  // ================================================================
  // Progress report
  // ================================================================
  // Rows shared by the on-screen report and the CSV export.
  function reportData() {
    const doneSet = progress.robot;
    const robot = LEVELS.map((level, index) => {
      const entry = stats[statsKey('robot', level.id)];
      const done = doneSet.has(level.id);
      const inProgress = timeProgress.robot[level.id] != null;
      const status = reportStatus({ done, unlocked: isLevelUnlocked(LEVELS, index, doneSet), entry, inProgress });
      const seconds = done ? timeData.robot[level.id] : timeProgress.robot[level.id];
      return { num: index + 1, title: tr(level.title), concept: tr(level.concept), lesson: lessonDone(level.id), status, entry: entry || {}, seconds };
    });
    const debug = DEBUG_MISSIONS.map((m) => {
      const entry = stats[statsKey('debug', m.id)];
      const st = debugState[m.id] || {};
      const status = reportStatus({ done: !!st.done, unlocked: doneSet.has(m.prereq), entry, inProgress: timeProgress.debug[m.id] != null, solutionViewed: !!st.solution });
      const seconds = st.done ? timeData.debug[m.id] : timeProgress.debug[m.id];
      return { num: m.id, title: tr(m.title), concept: tr(m.concept), status, entry: entry || {}, solution: !!st.solution, seconds };
    });
    return { robot, debug };
  }

  function reportTable(headers, rows) {
    const wrap = document.createElement('div');
    wrap.className = 'report-table-wrap';
    const table = document.createElement('table');
    table.className = 'report-table';
    const tr_ = (cells, tag) => {
      const row = document.createElement('tr');
      cells.forEach((c) => { const cell = document.createElement(tag); cell.textContent = c; row.appendChild(cell); });
      return row;
    };
    const thead = document.createElement('thead');
    thead.appendChild(tr_(headers, 'th'));
    const tbody = document.createElement('tbody');
    rows.forEach((r) => tbody.appendChild(tr_(r, 'td')));
    table.append(thead, tbody);
    wrap.appendChild(table);
    return wrap;
  }
  function reportSection(title, ...children) {
    const section = document.createElement('div');
    section.className = 'report-section';
    const h = document.createElement('h3');
    h.textContent = title;
    section.append(h, ...children);
    return section;
  }
  const para = (text, cls) => { const p = document.createElement('p'); p.textContent = text; if (cls) p.className = cls; return p; };
  const timeText = (sec) => (sec != null ? formatTime(sec) : t('reportNoTime'));
  const n = (v) => String(v || 0);

  function renderReport() {
    progress = loadProgressAll();
    const { robot, debug } = reportData();
    const cols = t('reportCols');
    const label = (st) => t('reportStatusLabels')[st];
    const yes = (b) => (b ? t('reportYes') : t('reportNo'));

    // Count every finished level, timed or not (legacy progress has no times).
    const doneCount = robot.filter((r) => r.status === 'completed' || r.status === 'morePractice').length;
    const timed = robot.filter((r) => (r.status === 'completed' || r.status === 'morePractice') && r.seconds != null);
    const robotTime = timed.reduce((sum, r) => sum + r.seconds, 0);
    const lessonCount = robot.filter((r) => r.lesson).length;
    const debugDone = debug.filter((r) => r.status === 'completed' || r.status === 'morePractice').length;
    const all = [...robot, ...debug].map((r) => r.entry);
    const total = (f) => all.reduce((sum, e) => sum + (e[f] || 0), 0);

    const exportBtn = document.createElement('button');
    exportBtn.className = 'btn btn-ghost';
    exportBtn.textContent = t('reportExport');
    exportBtn.addEventListener('click', exportReportCsv);

    const conceptList = document.createElement('ul');
    conceptList.className = 'report-concepts';
    [...robot, ...debug].forEach((r) => {
      const li = document.createElement('li');
      const b = document.createElement('b');
      b.textContent = r.concept;
      li.append(b, ' — ' + label(r.status));
      conceptList.appendChild(li);
    });

    reportBodyEl.replaceChildren(
      para(t('reportNote'), 'report-note'),
      reportSection(t('trackRobot'),
        reportTable([cols.num, cols.title, cols.lesson, cols.status, cols.attempts, cols.syntax, cols.logic, cols.hints, cols.time],
          robot.map((r) => [String(r.num), r.title, yes(r.lesson), label(r.status), n(r.entry.attempts), n(r.entry.syntaxErrors), n(r.entry.logicFailures), n(r.entry.hints), timeText(r.seconds)])),
        para(t('reportSummary', doneCount, robot.length, lessonCount, formatTime(robotTime)), 'report-summary')),
      reportSection(t('debugSection'),
        reportTable([cols.num, cols.title, cols.status, cols.attempts, cols.syntax, cols.logic, cols.hints, cols.solution, cols.time],
          debug.map((r) => [r.num, r.title, label(r.status), n(r.entry.attempts), n(r.entry.syntaxErrors), n(r.entry.logicFailures), n(r.entry.hints), yes(r.solution), timeText(r.seconds)])),
        para(t('reportDebugSummary', debugDone, debug.length), 'report-summary')),
      reportSection(t('reportConceptsTitle'), conceptList),
      reportSection(t('reportTotalsTitle'),
        para(t('reportTotals', total('attempts'), total('syntaxErrors'), total('logicFailures'), total('hints'))),
        para(t('reportLegend'), 'report-note'),
        exportBtn,
        para(t('reportExportNote'), 'report-note')),
    );
  }

  // A CSV saved straight to this computer: built in the page, never uploaded.
  function exportReportCsv() {
    const { robot, debug } = reportData();
    const cols = t('reportCols');
    const label = (st) => t('reportStatusLabels')[st].replace(/^\S+\s/, ''); // drop the emoji in a spreadsheet
    const rows = [[cols.track, cols.num, cols.title, cols.concept, cols.lesson, cols.status, cols.attempts, cols.syntax, cols.logic, cols.hints, cols.solution, cols.seconds]];
    robot.forEach((r) => rows.push([t('trackRobot').replace(/^\S+\s/, ''), r.num, r.title, r.concept, r.lesson ? 1 : 0, label(r.status), r.entry.attempts || 0, r.entry.syntaxErrors || 0, r.entry.logicFailures || 0, r.entry.hints || 0, '', r.seconds != null ? r.seconds : '']));
    debug.forEach((r) => rows.push([t('debugSection').replace(/^\S+\s/, ''), r.num, r.title, r.concept, '', label(r.status), r.entry.attempts || 0, r.entry.syntaxErrors || 0, r.entry.logicFailures || 0, r.entry.hints || 0, r.solution ? 1 : 0, r.seconds != null ? r.seconds : '']));
    const url = URL.createObjectURL(new Blob([toCsv(rows)], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'codequest-report.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  reportBtn.addEventListener('click', () => {
    levelSelectScreen.classList.add('hidden');
    reportScreen.classList.remove('hidden');
    renderReport();
  });
  reportBackBtn.addEventListener('click', showLevelSelect);

  // ================================================================
  // Robot track
  // ================================================================
  let currentLevel = null;
  let itemEls = {};
  let robotEl = null;
  let emoteEl = null;
  let lastFeedback = null;

  // ---------- Robot moods and feedback (logic in js/robot-personality.js) ----------
  const MOOD_GLYPHS = { thinking: '?', happy: '♥', confused: '?', error: '!', victory: '★' };
  function setMood(mood) {
    if (!robotEl || !mood) return;
    ROBOT_MOODS.forEach((m) => robotEl.classList.remove('mood-' + m));
    robotEl.classList.add('mood-' + mood);
    emoteEl.className = 'robot-emote mood-' + mood + (MOOD_GLYPHS[mood] ? '' : ' hidden');
    const badge = document.createElement('span');
    badge.textContent = MOOD_GLYPHS[mood] || '';
    emoteEl.replaceChildren(badge);
    emoteEl.title = t('moodNames')[mood];
  }
  const feedbackBox = document.getElementById('robot-feedback');
  const feedbackList = document.getElementById('robot-feedback-list');
  function hideFeedback() {
    lastFeedback = null;
    feedbackBox.classList.add('hidden');
  }
  function renderFeedback(fb) {
    lastFeedback = fb;
    feedbackList.replaceChildren(...fb.lines.map((l) => {
      const li = document.createElement('li');
      li.className = 'fb-' + l.kind;
      const label = document.createElement('b');
      label.textContent = t('fbKind')[l.kind] + ' ';
      li.append(label, t(l.key, ...l.args));
      return li;
    }));
    feedbackBox.classList.remove('hidden');
  }
  // After a run: the robot's mood and what it says. ctx: { unmet, timeout }
  function showRunFeedback(ctx) {
    if (!lastResult && !ctx.timeout) { setMood('error'); return; }
    const fb = robotFeedback(lastResult || {}, worldLevel, ctx);
    setMood(fb.mood);
    renderFeedback(fb);
  }
  let screenView = 'mission'; // mission | learn (the game screen's two tabs)
  let worldLevel = null; // what the world shows: the mission level, or the lesson's demo map
  let lastResult = null;
  let shownDemoCode = '';
  let phase = 'idle'; // idle | waiting (worker running) | playing | paused | done
  let player = null;
  let lastView = null;
  let lastStep = null;
  let runTimeoutId = null;
  let runToken = 0;

  // Student code is interpreted (js/interpreter.js) inside this worker.
  let jsWorker = null;
  function getWorker() {
    if (!jsWorker) jsWorker = new Worker('js/js-worker.js');
    return jsWorker;
  }
  function killWorker() {
    if (jsWorker) { jsWorker.terminate(); jsWorker = null; }
  }

  function openLevel(level) {
    stopPlayback();
    pauseLevelTimer();
    currentLevel = level;
    levelSelectScreen.classList.add('hidden');
    gameScreen.classList.remove('hidden');
    levelTitleEl.textContent = levelHeading(LEVELS, level);
    levelDescEl.textContent = tr(level.description);
    conceptTextEl.textContent = tr(level.concept_text);
    hintBox.classList.add('hidden');
    hintBox.textContent = tr(level.hint);
    nextLevelBtn.classList.add('hidden');
    showDebugChrome(false);
    showMission();
  }

  function buildWorld(level) {
    const height = level.grid.length;
    const width = level.grid[0].length;
    worldEl.style.gridTemplateColumns = `repeat(${width}, var(--cell-size))`;
    worldEl.style.gridTemplateRows = `repeat(${height}, var(--cell-size))`;
    worldEl.innerHTML = '';
    itemEls = {};

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const ch = level.grid[y][x];
        const cell = document.createElement('div');
        cell.className = 'cell ' + (ch === '#' ? 'wall' : ch === 'G' ? 'goal' : 'floor');
        if (ch === '*') {
          const item = document.createElement('span');
          item.className = 'item';
          cell.appendChild(item);
          itemEls[x + ',' + y] = item;
        }
        worldEl.appendChild(cell);
      }
    }

    robotEl = document.createElement('div');
    robotEl.className = 'robot';
    worldEl.appendChild(robotEl);
    // The mood bubble follows the robot but does not turn with it.
    emoteEl = document.createElement('div');
    emoteEl.className = 'robot-emote';
    emoteEl.setAttribute('aria-hidden', 'true');
    worldEl.appendChild(emoteEl);
    setMood('idle');
    placeRobotInstant(level.start.x, level.start.y, level.start.dir);
    updateWorldScrollHint();
  }

  function updateWorldScrollHint() {
    const overflowing = worldScrollEl.scrollWidth > worldScrollEl.clientWidth + 1;
    worldScrollHintEl.classList.toggle('hidden', !overflowing);
    if (overflowing) worldScrollHintEl.textContent = t('scrollHint');
  }

  function placeRobotInstant(x, y, dir) {
    robotEl.style.transition = emoteEl.style.transition = 'none';
    setRobotTransform(x, y, dir);
    // force reflow so the next transform change animates again
    void robotEl.offsetHeight;
    robotEl.style.transition = emoteEl.style.transition = '';
    robotEl.classList.remove('crashed');
    setMood('idle');
    hideFeedback();
  }

  function setRobotTransform(x, y, dir) {
    // --cell-size is smaller on phones, so let CSS do the math
    const at = `translate(calc(${x} * var(--cell-size)), calc(${y} * var(--cell-size)))`;
    robotEl.style.transform = at + ` rotate(${DIR_ANGLES[dir]}deg)`;
    emoteEl.style.transform = at;
  }

  function resetWorldVisual() {
    Object.values(itemEls).forEach((el) => el.classList.remove('collected'));
    placeRobotInstant(worldLevel.start.x, worldLevel.start.y, worldLevel.start.dir);
    setStatus('info', t('sceneReset'));
  }

  function setStatus(kind, text) {
    statusBox.className = 'status-box status-' + kind;
    statusBox.textContent = text;
  }

  wireEditor(editor, lineNumbers, () => {
    // Lesson examples are scratch space: never saved over the mission code.
    if (currentLevel && screenView === 'mission') cqStore.set(codeKey(currentLevel.id, 'cpp'), editor.value);
    // The robot's last feedback was about the old code.
    if (phase === 'done') { setMood('idle'); hideFeedback(); }
    // Highlighted lines and recorded steps belong to the old code.
    if (phase === 'playing' || phase === 'paused' || phase === 'waiting') {
      stopPlayback();
      resetWorldVisual();
      setStatus('info', t('codeChangedStopped'));
    }
    clearExec();
  });
  editor.addEventListener('scroll', () => placeHighlight(lastView ? lastView.line : 0));

  restoreCodeBtn.addEventListener('click', () => {
    if (!currentLevel || phase === 'waiting') return;
    if (isDebug()) {
      if (!confirm(t('confirmRestoreDebug'))) return;
      stopPlayback();
      resetWorldVisual();
      clearExec();
      editor.value = currentLevel.broken;
      cqStore.set(codeKey(currentLevel.id, 'cpp'), editor.value);
      updateLineNumbersFor(editor, lineNumbers);
      return;
    }
    if (screenView === 'learn') {
      stopPlayback();
      resetWorldVisual();
      clearExec();
      editor.value = shownDemoCode = tr(LESSONS[currentLevel.id].demo.code);
      updateLineNumbersFor(editor, lineNumbers);
      return;
    }
    if (!confirm(t('confirmRestoreRobot'))) return;
    stopPlayback();
    resetWorldVisual();
    clearExec();
    editor.value = starterFor(currentLevel);
    cqStore.set(codeKey(currentLevel.id, 'cpp'), editor.value);
    updateLineNumbersFor(editor, lineNumbers);
  });

  // ---------- Learn / Mission tabs ----------
  const STORAGE_MISSION_MODE = 'codequest_mission_mode_v1'; // { [levelId]: 'guided' | 'practice' | 'challenge' }
  const STORAGE_LESSONS = 'codequest_lessons_v1'; // { [levelId]: { picked: optionIndex, watched: true } }
  function loadJsonObject(key) {
    try {
      const v = JSON.parse(cqStore.get(key) || 'null');
      return v && typeof v === 'object' && !Array.isArray(v) ? v : {};
    } catch (e) { return {}; }
  }
  function saveJson(key, value) {
    try { cqStore.set(key, JSON.stringify(value)); } catch (e) { /* storage full or blocked: keep going */ }
  }
  const missionModes = loadJsonObject(STORAGE_MISSION_MODE);
  const lessonState = loadJsonObject(STORAGE_LESSONS);

  const missionModeOf = (level) => (MISSION_MODES.includes(missionModes[level.id]) ? missionModes[level.id] : 'practice');
  const lessonDone = (id) => !!(lessonState[id] && lessonState[id].watched && lessonState[id].picked != null);
  function ruleText(r) {
    if (r.rule === 'uses') return t('ruleUses')[r.arg] || r.arg;
    if (r.rule === 'maxCalls') return t('ruleMaxCalls', r.arg, r.limit);
    return t('rule' + r.rule[0].toUpperCase() + r.rule.slice(1), r.limit);
  }
  function currentChallengeRules() {
    if (!currentLevel || missionModeOf(currentLevel) !== 'challenge') return null;
    return (LESSONS[currentLevel.id] && LESSONS[currentLevel.id].challenge) || {};
  }
  function starterFor(level, mode = missionModeOf(level)) {
    const rules = (LESSONS[level.id] && LESSONS[level.id].challenge) || {};
    return missionStarter(level, mode, getUiLang(), challengeRuleList(rules).map(ruleText));
  }

  function setTabs() {
    const learn = screenView === 'learn';
    tabLearn.setAttribute('aria-selected', String(learn));
    tabMission.setAttribute('aria-selected', String(!learn));
    tabLearn.classList.toggle('active', learn);
    tabMission.classList.toggle('active', !learn);
    tabLearn.textContent = t('tabLearn') + (currentLevel && lessonDone(currentLevel.id) ? ' ✓' : '');
    lessonBox.classList.toggle('hidden', !learn);
    [levelDescEl, conceptBox, hintBtn, missionModeWrap].forEach((el) => el.classList.toggle('hidden', learn));
    if (learn) { hintBox.classList.add('hidden'); nextLevelBtn.classList.add('hidden'); }
    startMissionBtn.classList.toggle('hidden', !learn);
    restoreCodeBtn.dataset.i18n = learn ? 'restoreExample' : 'restoreCode';
    restoreCodeBtn.textContent = t(restoreCodeBtn.dataset.i18n);
    renderChallengeGoal();
  }

  function renderChallengeGoal() {
    const rules = screenView === 'mission' ? currentChallengeRules() : null;
    challengeGoalEl.classList.toggle('hidden', !rules);
    if (!rules) return;
    const list = challengeRuleList(rules).map(ruleText);
    challengeGoalEl.textContent = list.length ? t('challengeGoalTitle') + ' ' + list.join(t('ruleJoin')) : t('challengeFree');
  }

  function showMission() {
    stopPlayback();
    screenView = 'mission';
    worldLevel = currentLevel;
    missionModeSel.value = missionModeOf(currentLevel);
    const saved = cqStore.get(codeKey(currentLevel.id, 'cpp'));
    editor.value = saved != null ? saved : starterFor(currentLevel);
    updateLineNumbersFor(editor, lineNumbers);
    buildWorld(currentLevel);
    clearExec();
    setTabs();
    setStatus('info', t('clickRunPrompt'));
    startLevelTimer('robot', currentLevel.id, levelTimerEl);
  }

  function showLearn() {
    const lesson = LESSONS[currentLevel.id];
    if (!lesson) return;
    stopPlayback();
    pauseLevelTimer(); // learning time is not mission time
    screenView = 'learn';
    worldLevel = lessonDemoLevel(currentLevel.id);
    editor.value = shownDemoCode = tr(lesson.demo.code);
    updateLineNumbersFor(editor, lineNumbers);
    buildWorld(worldLevel);
    clearExec();
    setTabs();
    refreshLearnText();
    setStatus('info', t('learnStatus'));
  }

  function refreshLearnText() {
    if (screenView !== 'learn' || !currentLevel) return;
    const lesson = LESSONS[currentLevel.id];
    lessonObjectiveEl.textContent = tr(lesson.objective);
    lessonExplainEl.replaceChildren(...tr(lesson.explain).split('\n').map((line) => {
      const p = document.createElement('p');
      p.textContent = line;
      return p;
    }));
    // The example follows the language only while it is unchanged.
    if (editor.value === shownDemoCode) {
      editor.value = shownDemoCode = tr(lesson.demo.code);
      updateLineNumbersFor(editor, lineNumbers);
    }
    renderPredict();
    setTabs();
  }

  function renderPredict() {
    const lesson = LESSONS[currentLevel.id];
    const state = lessonState[currentLevel.id] || {};
    predictQuestionEl.textContent = tr(lesson.predict.question);
    predictOptionsEl.replaceChildren(...lesson.predict.options.map((opt, k) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn predict-option' + (state.picked === k ? ' picked' : '');
      b.setAttribute('aria-pressed', String(state.picked === k));
      b.textContent = tr(opt);
      b.addEventListener('click', () => {
        lessonState[currentLevel.id] = { ...(lessonState[currentLevel.id] || {}), picked: k };
        saveJson(STORAGE_LESSONS, lessonState);
        renderPredict();
        setTabs();
      });
      return b;
    }));
    if (state.picked == null) { predictFeedbackEl.textContent = ''; return; }
    if (!state.watched) { predictFeedbackEl.textContent = t('predictPicked'); return; }
    const right = state.picked === lesson.predict.answer;
    predictFeedbackEl.textContent = (right ? t('predictRight') : t('predictWrong', tr(lesson.predict.options[lesson.predict.answer])))
      + ' ' + tr(lesson.predict.why);
  }

  // A finished lesson demo: show the result, reveal the prediction. No progress, no timer.
  function finishLessonRun(status, message) {
    // "Level complete!" would be wrong here: this was only the example.
    setStatus(status, status === 'success' ? t('demoSuccess') : message);
    if (editor.value !== shownDemoCode) { predictFeedbackEl.textContent = t('demoEdited'); return; }
    lessonState[currentLevel.id] = { ...(lessonState[currentLevel.id] || {}), watched: true };
    saveJson(STORAGE_LESSONS, lessonState);
    renderPredict();
    setTabs();
  }

  tabLearn.addEventListener('click', () => { if (screenView !== 'learn') showLearn(); });
  tabMission.addEventListener('click', () => { if (screenView !== 'mission') showMission(); });
  startMissionBtn.addEventListener('click', showMission);

  missionModeSel.addEventListener('change', () => {
    const from = missionModeOf(currentLevel);
    const to = missionModeSel.value;
    const edited = editor.value !== starterFor(currentLevel, from);
    if (edited && !confirm(t('confirmModeSwitch'))) { missionModeSel.value = from; return; }
    missionModes[currentLevel.id] = to;
    saveJson(STORAGE_MISSION_MODE, missionModes);
    stopPlayback();
    resetWorldVisual();
    clearExec();
    editor.value = starterFor(currentLevel);
    cqStore.set(codeKey(currentLevel.id, 'cpp'), editor.value);
    updateLineNumbersFor(editor, lineNumbers);
    renderChallengeGoal();
  });

  // ---------- Debugging missions (content in js/debug-missions.js) ----------
  // Attempts, error kinds and hints per mission, for the report (js/progress.js). Lesson runs are not counted.
  const STORAGE_STATS = 'codequest_stats_v1';
  const stats = parseStats(cqStore.getJson(STORAGE_STATS, null));
  const currentStatsKey = () => statsKey(isDebug() ? 'debug' : 'robot', currentLevel.id);
  const saveStats = () => cqStore.set(STORAGE_STATS, JSON.stringify(stats));

  const STORAGE_DEBUG = 'codequest_debug_v1'; // { [missionId]: { cause, hints, runs, solution, done } }
  const debugState = loadJsonObject(STORAGE_DEBUG);
  const isDebug = () => !!(currentLevel && typeof currentLevel.id === 'string');
  const debugHeading = (m) => t('debugLabel', m.id) + ' · ' + tr(m.title);
  const dbg = () => (debugState[currentLevel.id] = debugState[currentLevel.id] || { hints: 0, runs: 0 });
  const saveDebug = () => saveJson(STORAGE_DEBUG, debugState);
  const debugEls = Object.fromEntries(['box', 'objective', 'expected', 'cause-options', 'cause-feedback', 'hints', 'hint-btn',
    'solution-btn', 'solution-wait', 'solution', 'solution-code', 'explain'].map((k) => [k, document.getElementById('debug-' + k)]));
  const modeBar = document.querySelector('.mode-bar');

  // A debugging mission uses the game screen without the Learn tab, versions, concept or hint button.
  function showDebugChrome(on) {
    debugEls.box.classList.toggle('hidden', !on);
    [modeBar, conceptBox, hintBtn].forEach((el) => el.classList.toggle('hidden', on));
    if (on) { hintBox.classList.add('hidden'); challengeGoalEl.classList.add('hidden'); lessonBox.classList.add('hidden'); startMissionBtn.classList.add('hidden'); }
    restoreCodeBtn.dataset.i18n = on ? 'restoreBroken' : 'restoreCode';
    restoreCodeBtn.textContent = t(restoreCodeBtn.dataset.i18n);
  }

  function openDebugMission(m) {
    stopPlayback();
    pauseLevelTimer();
    currentLevel = worldLevel = m;
    screenView = 'mission';
    levelSelectScreen.classList.add('hidden');
    gameScreen.classList.remove('hidden');
    nextLevelBtn.classList.add('hidden');
    showDebugChrome(true);
    const saved = cqStore.get(codeKey(m.id, 'cpp'));
    editor.value = saved != null ? saved : m.broken;
    updateLineNumbersFor(editor, lineNumbers);
    buildWorld(m);
    clearExec();
    renderDebug();
    setStatus('info', t('clickRunPrompt'));
    startLevelTimer('debug', m.id, levelTimerEl);
  }

  function renderDebug() {
    const m = currentLevel;
    const st = dbg();
    levelTitleEl.textContent = debugHeading(m);
    debugEls.objective.textContent = tr(m.objective);
    debugEls.expected.textContent = tr(m.expected);
    const rules = challengeRuleList(m.rules);
    levelDescEl.textContent = rules.length ? t('debugRules', rules.map(ruleText).join(t('ruleJoin'))) : '';
    levelDescEl.classList.toggle('hidden', !rules.length);
    restoreCodeBtn.textContent = t('restoreBroken');

    debugEls['cause-options'].replaceChildren(...m.cause.options.map((opt, k) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn predict-option' + (st.cause === k ? ' picked' : '');
      b.setAttribute('aria-pressed', String(st.cause === k));
      b.textContent = tr(opt);
      b.addEventListener('click', () => { dbg().cause = k; saveDebug(); renderDebug(); });
      return b;
    }));
    const fb = debugEls['cause-feedback'];
    if (st.cause == null) fb.textContent = '';
    else if (!st.done) fb.textContent = t('causePicked');
    else fb.textContent = st.cause === m.cause.answer ? t('causeRight') : t('causeWrong', tr(m.cause.options[m.cause.answer]));

    // Hints come one at a time: observation, concept, where to look.
    const labels = t('debugHintLabel');
    debugEls.hints.replaceChildren(...m.hints.slice(0, st.hints).map((h, k) => {
      const li = document.createElement('li');
      const b = document.createElement('b');
      b.textContent = labels[k] + ': ';
      li.append(b, tr(h));
      return li;
    }));
    const more = st.hints < m.hints.length;
    debugEls['hint-btn'].disabled = !more;
    debugEls['hint-btn'].textContent = more ? t('debugHintBtn', st.hints + 1, m.hints.length) : t('debugNoMoreHints');

    // The worked solution only after real attempts: every hint seen and 3 runs.
    const canSee = st.hints >= m.hints.length && st.runs >= 3;
    debugEls['solution-btn'].classList.toggle('hidden', !canSee || !!st.solution);
    debugEls['solution-wait'].textContent = canSee || st.done ? '' : t('debugSolutionWait', st.runs);
    debugEls.solution.classList.toggle('hidden', !st.solution);
    debugEls['solution-code'].textContent = m.solution;

    debugEls.explain.classList.toggle('hidden', !st.done);
    debugEls.explain.textContent = t('debugExplainTitle') + ' ' + tr(m.explain);
  }

  debugEls['hint-btn'].addEventListener('click', () => {
    if (!isDebug()) return;
    const st = dbg();
    if (st.hints < currentLevel.hints.length) { st.hints++; recordHint(stats, currentStatsKey()); saveStats(); }
    saveDebug();
    renderDebug();
  });
  debugEls['solution-btn'].addEventListener('click', () => {
    if (!isDebug()) return;
    dbg().solution = true;
    saveDebug();
    renderDebug();
  });

  function finishDebugRun(status) {
    const st = dbg();
    st.runs++;
    if (status === 'success') {
      setStatus('success', t('debugSolved'));
      if (!st.done) { st.done = true; completeLevelTimer(); }
    }
    saveDebug();
    renderDebug();
  }

  // ---------- Running and step-by-step playback ----------
  // The worker runs the whole program once and returns a trace of what happened;
  // a Player (js/playback.js) then shows it step by step.
  function startRun(mode) {
    if (!currentLevel || phase === 'waiting') return;
    stopPlayback();
    resetWorldVisual();
    clearExec();
    nextLevelBtn.classList.add('hidden');
    lastResult = null;
    setPhase('waiting');
    setMood('thinking');
    setStatus('info', t('running'));

    const token = ++runToken;
    const level = worldLevel;
    const target = isDebug() ? { debugId: currentLevel.id }
      : screenView === 'learn' ? { lessonId: currentLevel.id } : { levelId: currentLevel.id };
    const worker = getWorker();
    worker.onmessage = (e) => {
      if (token !== runToken) return;
      const data = e.data;
      if (!data || data.kind !== 'result') return;
      clearTimeout(runTimeoutId);
      if (!isValidRunResult(data, level)) { finishRun('error', t('workerError', 'invalid result')); return; }
      startPlayer(data, mode);
    };
    worker.onerror = (err) => {
      if (token !== runToken) return;
      clearTimeout(runTimeoutId);
      finishRun('error', t('workerError', err.message));
    };
    runTimeoutId = setTimeout(() => {
      if (token !== runToken) return;
      killWorker();
      finishRun('looped', t('runTimeout'), { timeout: true });
    }, RUN_TIMEOUT);

    worker.postMessage({ code: editor.value, ...target, lang: getUiLang() });
  }

  function startPlayer(result, mode) {
    const items = { ...itemEls };
    lastResult = result;
    player = new Player(result, {
      level: worldLevel,
      onStep: (view, step) => {
        if (step.action) {
          setRobotTransform(step.action.x, step.action.y, step.action.dir);
          if (step.action.type === 'crash') robotEl.classList.add('crashed');
          if (step.action.type === 'pickup' && items[step.action.x + ',' + step.action.y]) {
            items[step.action.x + ',' + step.action.y].classList.add('collected');
          }
        }
        lastView = view;
        lastStep = step;
        setMood(moodForStep(step));
        renderExec(view);
      },
      onFinish: (status, message) => finishRun(status, message),
      delayFor: (step, p) => {
        const base = 620 - Number(speedRange.value) * 55;
        if (step.action) return base;
        // Long traces (big loops) fast-forward between robot moves.
        return p.steps.length > 600 ? 0 : Math.round(base * 0.35);
      },
    });
    execEls.note.classList.toggle('hidden', !result.truncated);
    if (mode === 'step') {
      setPhase('paused');
      execPanel.open = true;
      setStatus('info', t('stepMode'));
      player.next();
    } else {
      setPhase('playing');
      player.play();
    }
  }

  function stopPlayback() {
    runToken++; // ignore a result that is still on its way
    clearTimeout(runTimeoutId);
    if (player) player.cancel();
    player = null;
    setPhase('idle');
    setMood('idle');
    hideFeedback();
  }

  function setPhase(p) {
    phase = p;
    updatePlayButtons();
  }
  function updatePlayButtons() {
    runBtn.disabled = phase === 'waiting';
    stepBtn.disabled = phase === 'waiting';
    pauseBtn.disabled = phase !== 'playing' && phase !== 'paused';
    pauseBtn.dataset.i18n = phase === 'paused' ? 'resume' : 'pause';
    pauseBtn.textContent = t(pauseBtn.dataset.i18n);
  }

  function finishRun(status, message, ctx = {}) {
    setPhase('done');
    if (screenView === 'learn') { showRunFeedback({ ...ctx, demo: true }); finishLessonRun(status, message); return; }
    const rules = isDebug() ? currentLevel.rules : currentChallengeRules();
    if (status === 'success' && rules) {
      const unmet = unmetChallengeRules(rules, lastResult && lastResult.stats);
      if (unmet.length) {
        status = 'incomplete';
        message = t(isDebug() ? 'debugUnmet' : 'challengeUnmet', unmet.map(ruleText).join(t('ruleJoin')));
        ctx = { ...ctx, unmet };
      }
    }
    showRunFeedback(ctx);
    setStatus(status, message);
    // A worker failure with no result is not the student's attempt.
    if (lastResult || ctx.timeout) { recordAttempt(stats, currentStatsKey(), runOutcome(status, lastResult)); saveStats(); }
    if (isDebug()) { finishDebugRun(status); return; }
    if (status === 'success') {
      completeLevelTimer();
      progress.robot.add(currentLevel.id);
      saveProgressAll(progress);
      const idx = LEVELS.findIndex((l) => l.id === currentLevel.id);
      nextLevelBtn.classList.toggle('hidden', idx >= LEVELS.length - 1);
      if (idx >= LEVELS.length - 1) setStatus('success', t('allRobotLevelsDone', message));
    }
  }

  // ---------- Current-line highlight (a bar behind the editor text, never inside it) ----------
  function placeHighlight(line) {
    const errorStep = lastStep && lastStep.ev && lastStep.ev.t === 'error';
    if (!line) { lineHighlight.classList.add('hidden'); return; }
    const cs = getComputedStyle(editor);
    const lh = parseFloat(cs.lineHeight);
    const top = editor.offsetTop + parseFloat(cs.paddingTop) + (line - 1) * lh - editor.scrollTop;
    const visible = top >= editor.offsetTop - 1 && top + lh <= editor.offsetTop + editor.clientHeight + 1;
    lineHighlight.style.left = editor.offsetLeft + 'px';
    lineHighlight.style.transform = `translateY(${top}px)`;
    lineHighlight.style.height = lh + 'px';
    lineHighlight.classList.toggle('error', !!errorStep);
    lineHighlight.classList.toggle('hidden', !visible);
  }
  function scrollLineIntoView(line) {
    const lh = parseFloat(getComputedStyle(editor).lineHeight);
    const y = (line - 1) * lh;
    if (y < editor.scrollTop) editor.scrollTop = y;
    else if (y + lh * 2 > editor.scrollTop + editor.clientHeight) editor.scrollTop = y + lh * 2 - editor.clientHeight;
  }

  // ---------- Execution details panel ----------
  function clearExec() {
    lastView = null;
    lastStep = null;
    placeHighlight(0);
    execEls.note.classList.add('hidden');
    renderExec(null);
  }
  const showValue = (v) => (v == null ? '?' : String(v));
  function describeStep(step) {
    const ev = step.ev;
    if (!ev) return step.action && step.action.type === 'crash' ? t('evCrash') : '';
    switch (ev.t) {
      case 'stmt': return t('evStmt')[ev.kind] || '';
      case 'cond': {
        const then = t('evCondThen')[ev.of === 'If' ? 'If' : 'loop'][ev.result ? 0 : 1];
        return t('evCond', ev.text, String(ev.result), then);
      }
      case 'var':
        if (ev.declared) return ev.value == null ? t('evDeclareEmpty', ev.name) : t('evDeclare', ev.name, showValue(ev.value));
        return t('evAssign', ev.name, showValue(ev.value));
      case 'call':
        if (ev.name === 'main') return t('evCallMain');
        return t('evCall', ev.name, Object.entries(ev.args || {}).map(([k, v]) => `${k} = ${showValue(v)}`).join(', '));
      case 'return': return t('evReturn', ev.name, ev.value);
      case 'robot': return t('evRobot')[ev.action] || ev.action;
      case 'end': return t('evEnd');
      case 'error': return ev.message || '';
      default: return '';
    }
  }
  function renderExec(view) {
    const step = lastStep;
    if (!view || !worldLevel) {
      execEls.now.textContent = t('execIdle');
      execEls.what.textContent = '';
      const s = worldLevel ? worldLevel.start : null;
      execEls.robot.textContent = s ? t('execRobotAt', s.x, s.y, t('dirNames')[s.dir]) : '';
      execEls.actions.textContent = '0';
      execEls.items.textContent = worldLevel ? String(worldLevel.grid.join('').split('*').length - 1) : '';
      execEls.step.textContent = '—';
      execEls['vars-title'].textContent = '';
      execEls.vars.replaceChildren();
      return;
    }
    const lines = editor.value.split('\n');
    execEls.now.textContent = view.line ? t('execLine', view.line, (lines[view.line - 1] || '').trim()) : '';
    execEls.what.textContent = step ? describeStep(step) : '';
    execEls.robot.textContent = t('execRobotAt', view.robot.x, view.robot.y, t('dirNames')[view.robot.dir]);
    execEls.actions.textContent = String(view.actions);
    execEls.items.textContent = String(view.items);
    execEls.step.textContent = `${view.index} / ${view.total}`;
    execEls['vars-title'].textContent = t('execVarsIn', view.fn || 'main');
    const entries = Object.entries(view.vars);
    execEls.vars.replaceChildren(...(entries.length ? entries : [[null]]).map(([k, v]) => {
      const li = document.createElement('li');
      if (k === null) { li.textContent = t('execNoVars'); return li; }
      const name = document.createElement('code');
      name.textContent = k;
      li.append(name, ' = ', v == null ? t('execNoValue') : String(v));
      if (step && step.ev && step.ev.t === 'var' && step.ev.name === k) li.className = 'changed';
      return li;
    }));
    if (view.line) scrollLineIntoView(view.line);
    placeHighlight(view.line);
  }

  runBtn.addEventListener('click', () => startRun('play'));
  pauseBtn.addEventListener('click', () => {
    if (!player) return;
    if (phase === 'playing') { player.pause(); setPhase('paused'); setStatus('info', t('paused')); }
    else if (phase === 'paused') { setPhase('playing'); setStatus('info', t('running')); player.play(); }
  });
  stepBtn.addEventListener('click', () => {
    if (phase === 'waiting') return;
    if (player && (phase === 'playing' || phase === 'paused')) {
      if (phase === 'playing') { player.pause(); setPhase('paused'); }
      execPanel.open = true;
      setStatus('info', t('stepMode'));
      player.next();
      return;
    }
    startRun('step');
  });
  resetBtn.addEventListener('click', () => {
    if (!currentLevel) return;
    stopPlayback();
    resetWorldVisual();
    clearExec();
  });
  backBtn.addEventListener('click', () => { stopPlayback(); showLevelSelect(); });
  hintBtn.addEventListener('click', () => {
    hintBox.classList.toggle('hidden');
    if (!hintBox.classList.contains('hidden') && currentLevel) { recordHint(stats, currentStatsKey()); saveStats(); }
  });
  nextLevelBtn.addEventListener('click', () => {
    const idx = LEVELS.findIndex((l) => l.id === currentLevel.id);
    if (idx >= 0 && idx < LEVELS.length - 1) openLevel(LEVELS[idx + 1]);
    else showLevelSelect();
  });

  window.addEventListener('beforeunload', () => {
    pauseLevelTimer();
    if (jsWorker) jsWorker.terminate();
  });

  updateUiLangButtons();
  applyStaticI18n();
  updateTrackDesc();
  showLevelSelect();
})();
