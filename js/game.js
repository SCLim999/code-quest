(function () {
  'use strict';

  const CELL_SIZE = 48;
  const STORAGE_PROGRESS_V1 = 'codequest_progress_v1'; // legacy: flat array of robot level ids
  const STORAGE_PROGRESS = 'codequest_progress_v2'; // { robot: [...], web: [...] }
  const STORAGE_LANG = 'codequest_lang_v1';
  const codeKey = (levelId, lang) => `codequest_code_v1_${levelId}_${lang}`;
  const webCodeKey = (levelId, panel) => `codequest_webcode_v1_${levelId}_${panel}`;

  const RUN_TIMEOUT_JS = 4000;
  const RUN_TIMEOUT_PY_FIRST = 45000;
  const RUN_TIMEOUT_PY_WARM = 8000;
  const WEB_RUN_TIMEOUT = 3000;

  // ---------- Progress (shared by all tracks) ----------
  function loadProgressAll() {
    try {
      const v2 = JSON.parse(localStorage.getItem(STORAGE_PROGRESS) || 'null');
      if (v2) return { robot: new Set(v2.robot || []), web: new Set(v2.web || []), quiz: new Set(v2.quiz || []) };
    } catch (e) { /* fall through to migration */ }
    try {
      const v1 = JSON.parse(localStorage.getItem(STORAGE_PROGRESS_V1) || '[]');
      return { robot: new Set(v1), web: new Set(), quiz: new Set() };
    } catch (e) {
      return { robot: new Set(), web: new Set(), quiz: new Set() };
    }
  }
  function saveProgressAll(p) {
    localStorage.setItem(STORAGE_PROGRESS, JSON.stringify({ robot: [...p.robot], web: [...p.web], quiz: [...p.quiz] }));
  }
  let progress = loadProgressAll();

  // ---------- Per-level timing ----------
  const STORAGE_TIME = 'codequest_time_v1'; // { robot: { [id]: seconds }, web: { [id]: seconds } } — first-completion time
  const STORAGE_TIME_PROGRESS = 'codequest_time_inprogress_v1'; // same shape, for levels not yet completed

  function loadTimeStore(key) {
    try {
      const v = JSON.parse(localStorage.getItem(key) || 'null');
      if (v) return { robot: v.robot || {}, web: v.web || {}, quiz: v.quiz || {} };
    } catch (e) { /* ignore */ }
    return { robot: {}, web: {}, quiz: {} };
  }
  function saveTimeStore(key, data) { localStorage.setItem(key, JSON.stringify(data)); }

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
  const uiLangButtons = [...document.querySelectorAll('.ui-lang-btn')];
  function updateUiLangButtons() {
    uiLangButtons.forEach((b) => b.classList.toggle('active', b.dataset.uilang === getUiLang()));
  }
  function applyStaticI18n() {
    document.title = t('pageTitle');
    document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
  }
  function levelHeading(levels, level) {
    const idx = levels.findIndex((l) => l.id === level.id);
    return t('levelLabel', idx + 1) + ' · ' + tr(level.title);
  }
  function refreshCurrentScreenText() {
    updateTrackDesc();
    if (currentLevel && !gameScreen.classList.contains('hidden')) {
      levelTitleEl.textContent = levelHeading(LEVELS, currentLevel);
      levelDescEl.textContent = tr(currentLevel.description);
      conceptTextEl.textContent = tr(currentLevel.concept_text);
      hintBox.textContent = tr(currentLevel.hint);
      updateWorldScrollHint();
    }
    if (currentWebLevel && !webGameScreen.classList.contains('hidden')) {
      webLevelTitleEl.textContent = levelHeading(WEB_LEVELS, currentWebLevel);
      webLevelDescEl.textContent = tr(currentWebLevel.description);
      webConceptTextEl.textContent = tr(currentWebLevel.concept_text);
      webHintBox.textContent = tr(currentWebLevel.hint);
    }
    if (currentQuizLevel && !quizGameScreen.classList.contains('hidden')) {
      renderQuizLevelContent(currentQuizLevel);
    }
    if (!levelSelectScreen.classList.contains('hidden')) renderLevelSelect();
    if (!reportScreen.classList.contains('hidden')) renderReport();
    if (!wikiScreen.classList.contains('hidden')) renderWiki();
  }
  uiLangButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.dataset.uilang === getUiLang()) return;
      setUiLang(btn.dataset.uilang);
      updateUiLangButtons();
      applyStaticI18n();
      refreshCurrentScreenText();
    });
  });

  // ---------- DOM refs: level select ----------
  const levelSelectScreen = document.getElementById('level-select-screen');
  const levelGridEl = document.getElementById('level-grid');
  const trackDescEl = document.getElementById('track-desc');
  const trackTabButtons = [...document.querySelectorAll('.track-tab')];
  const reportBtn = document.getElementById('report-btn');
  const wikiBtn = document.getElementById('wiki-btn');
  let currentTrack = 'robot';

  // ---------- DOM refs: wiki / illustrated guide ----------
  const wikiScreen = document.getElementById('wiki-screen');
  const wikiBackBtn = document.getElementById('wiki-back-btn');
  const wikiBodyEl = document.getElementById('wiki-body');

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
  const restoreCodeBtn = document.getElementById('restore-code-btn');
  const speedRange = document.getElementById('speed-range');
  const statusBox = document.getElementById('status-box');
  const editor = document.getElementById('code-editor');
  const lineNumbers = document.getElementById('line-numbers');
  const hintBtn = document.getElementById('hint-btn');
  const hintBox = document.getElementById('hint-box');
  const nextLevelBtn = document.getElementById('next-level-btn');
  const langButtons = [...document.querySelectorAll('#game-screen .lang-btn')];
  const levelTimerEl = document.getElementById('level-timer');

  // ---------- DOM refs: web game screen ----------
  const webGameScreen = document.getElementById('web-game-screen');
  const webBackBtn = document.getElementById('web-back-btn');
  const webLevelTitleEl = document.getElementById('web-level-title');
  const webLevelDescEl = document.getElementById('web-level-desc');
  const webConceptTextEl = document.getElementById('web-concept-text');
  const webConceptDemoEl = document.getElementById('web-concept-demo');
  let webPreview = document.getElementById('web-preview');
  const webRunBtn = document.getElementById('web-run-btn');
  const webChecklistEl = document.getElementById('web-checklist');
  const webPanelTabsEl = document.getElementById('web-panel-tabs');
  const webEditor = document.getElementById('web-code-editor');
  const webLineNumbers = document.getElementById('web-line-numbers');
  const webHintBtn = document.getElementById('web-hint-btn');
  const webHintBox = document.getElementById('web-hint-box');
  const webRestoreBtn = document.getElementById('web-restore-btn');
  const webNextLevelBtn = document.getElementById('web-next-level-btn');
  const webLevelTimerEl = document.getElementById('web-level-timer');

  // ---------- DOM refs: quiz game screen ----------
  const quizGameScreen = document.getElementById('quiz-game-screen');
  const quizBackBtn = document.getElementById('quiz-back-btn');
  const quizLevelTitleEl = document.getElementById('quiz-level-title');
  const quizConceptTextEl = document.getElementById('quiz-concept-text');
  const quizConceptDemoEl = document.getElementById('quiz-concept-demo');
  const quizQuestionEl = document.getElementById('quiz-question');
  const quizOptionsEl = document.getElementById('quiz-options');
  const quizFeedbackEl = document.getElementById('quiz-feedback');
  const quizRetryBtn = document.getElementById('quiz-retry-btn');
  const quizNextLevelBtn = document.getElementById('quiz-next-level-btn');
  const quizLevelTimerEl = document.getElementById('quiz-level-timer');

  const TRACKS = { robot: LEVELS, web: WEB_LEVELS, quiz: QUIZ_LEVELS };
  function levelsFor(track) { return TRACKS[track] || LEVELS; }
  function progressSetFor(track) { return progress[track] || progress.robot; }

  // ================================================================
  // Level select
  // ================================================================
  function updateTrackDesc() {
    trackDescEl.textContent = t(currentTrack === 'web' ? 'trackDescWeb' : currentTrack === 'quiz' ? 'trackDescQuiz' : 'trackDescRobot');
  }

  function renderLevelSelect() {
    progress = loadProgressAll();
    const levels = levelsFor(currentTrack);
    const doneSet = progressSetFor(currentTrack);
    levelGridEl.innerHTML = '';
    levels.forEach((level, index) => {
      const unlocked = index === 0 || doneSet.has(levels[index - 1].id);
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
        if (currentTrack === 'web') openWebLevel(level);
        else if (currentTrack === 'quiz') openQuizLevel(level);
        else openLevel(level);
      });
      levelGridEl.appendChild(card);
    });
  }

  function showLevelSelect() {
    pauseLevelTimer();
    gameScreen.classList.add('hidden');
    webGameScreen.classList.add('hidden');
    quizGameScreen.classList.add('hidden');
    reportScreen.classList.add('hidden');
    wikiScreen.classList.add('hidden');
    levelSelectScreen.classList.remove('hidden');
    renderLevelSelect();
  }

  trackTabButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      currentTrack = btn.dataset.track;
      trackTabButtons.forEach((b) => b.classList.toggle('active', b === btn));
      updateTrackDesc();
      renderLevelSelect();
    });
  });

  // ================================================================
  // Wiki / illustrated guide
  // ================================================================
  function renderWiki() {
    wikiBodyEl.innerHTML = '';
    QUIZ_LEVELS.forEach((level) => {
      const section = document.createElement('div');
      section.className = 'wiki-section';
      section.innerHTML = `
        <h3>${escapeHtml(tr(level.concept))}</h3>
        <p>${escapeHtml(tr(level.concept_text))}</p>
        ${level.demo ? `<div class="concept-demo-wrap">${level.demo}</div>` : ''}
      `;
      wikiBodyEl.appendChild(section);
    });
  }
  wikiBtn.addEventListener('click', () => {
    levelSelectScreen.classList.add('hidden');
    wikiScreen.classList.remove('hidden');
    renderWiki();
  });
  wikiBackBtn.addEventListener('click', showLevelSelect);

  // ================================================================
  // Progress report
  // ================================================================
  function renderReport() {
    progress = loadProgressAll();
    reportBodyEl.innerHTML = '';
    [
      ['robot', LEVELS, t('trackRobot')],
      ['web', WEB_LEVELS, t('trackWeb')],
      ['quiz', QUIZ_LEVELS, t('trackQuiz')],
    ].forEach(([track, levels, trackLabel]) => {
      const doneSet = progressSetFor(track);
      let totalSeconds = 0;
      let completedCount = 0;
      const rows = levels
        .map((level, index) => {
          const unlocked = index === 0 || doneSet.has(levels[index - 1].id);
          const done = doneSet.has(level.id);
          let statusText;
          let seconds = null;
          if (done) {
            statusText = t('reportStatusDone');
            seconds = timeData[track][level.id];
            if (seconds != null) { totalSeconds += seconds; completedCount++; }
          } else if (!unlocked) {
            statusText = t('reportStatusLocked');
          } else if (timeProgress[track][level.id] != null) {
            statusText = t('reportStatusInProgress');
            seconds = timeProgress[track][level.id];
          } else {
            statusText = t('reportStatusNotStarted');
          }
          const timeText = seconds != null ? formatTime(seconds) : t('reportNoTime');
          return `<tr><td>${index + 1}</td><td>${escapeHtml(tr(level.title))}</td><td>${statusText}</td><td>${timeText}</td></tr>`;
        })
        .join('');
      const section = document.createElement('div');
      section.className = 'report-section';
      section.innerHTML = `
        <h3>${escapeHtml(trackLabel)}</h3>
        <table class="report-table">
          <thead><tr>
            <th>${t('reportColLevel')}</th><th>${t('reportColTitle')}</th><th>${t('reportColStatus')}</th><th>${t('reportColTime')}</th>
          </tr></thead>
          <tbody>${rows}</tbody>
        </table>
        <p class="report-summary">${escapeHtml(t('reportSummary', completedCount, levels.length, formatTime(totalSeconds)))}</p>
      `;
      reportBodyEl.appendChild(section);
    });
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
  let currentLang = localStorage.getItem(STORAGE_LANG) || 'javascript';
  let itemEls = {};
  let robotEl = null;
  let running = false;
  let runTimeoutId = null;
  let runToken = 0;

  let jsWorker = null;
  let pyWorker = null;
  let pyWarm = false;

  function getWorker(lang) {
    if (lang === 'python') {
      if (!pyWorker) pyWorker = new Worker('js/py-worker.js');
      return pyWorker;
    }
    if (!jsWorker) jsWorker = new Worker('js/js-worker.js');
    return jsWorker;
  }
  function killWorker(lang) {
    if (lang === 'python' && pyWorker) { pyWorker.terminate(); pyWorker = null; pyWarm = false; }
    if (lang === 'javascript' && jsWorker) { jsWorker.terminate(); jsWorker = null; }
  }

  function openLevel(level) {
    pauseLevelTimer();
    currentLevel = level;
    levelSelectScreen.classList.add('hidden');
    webGameScreen.classList.add('hidden');
    gameScreen.classList.remove('hidden');
    levelTitleEl.textContent = levelHeading(LEVELS, level);
    levelDescEl.textContent = tr(level.description);
    conceptTextEl.textContent = tr(level.concept_text);
    hintBox.classList.add('hidden');
    hintBox.textContent = tr(level.hint);
    nextLevelBtn.classList.add('hidden');
    setLang(currentLang, true);
    buildWorld(level);
    setStatus('info', t('clickRunPrompt'));
    startLevelTimer('robot', level.id, levelTimerEl);
  }

  function setLang(lang, silent) {
    currentLang = lang;
    localStorage.setItem(STORAGE_LANG, lang);
    langButtons.forEach((b) => b.classList.toggle('active', b.dataset.lang === lang));
    const saved = localStorage.getItem(codeKey(currentLevel.id, lang));
    editor.value = saved != null ? saved : tr(currentLevel.starter[lang]);
    updateLineNumbersFor(editor, lineNumbers);
    if (!silent) setStatus('info', t('langSwitchedTo', lang === 'python' ? 'Python' : 'JavaScript'));
  }

  langButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (running) return;
      setLang(btn.dataset.lang);
    });
  });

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
        if (ch === 'G') cell.textContent = '🏁';
        if (ch === '*') {
          const item = document.createElement('span');
          item.className = 'item';
          item.textContent = '💎';
          cell.appendChild(item);
          itemEls[x + ',' + y] = item;
        }
        worldEl.appendChild(cell);
      }
    }

    robotEl = document.createElement('div');
    robotEl.className = 'robot';
    robotEl.textContent = '🤖';
    worldEl.appendChild(robotEl);
    placeRobotInstant(level.start.x, level.start.y, level.start.dir);
    updateWorldScrollHint();
  }

  function updateWorldScrollHint() {
    const overflowing = worldScrollEl.scrollWidth > worldScrollEl.clientWidth + 1;
    worldScrollHintEl.classList.toggle('hidden', !overflowing);
    if (overflowing) worldScrollHintEl.textContent = t('scrollHint');
  }

  function placeRobotInstant(x, y, dir) {
    robotEl.style.transition = 'none';
    setRobotTransform(x, y, dir);
    // force reflow so the next transform change animates again
    void robotEl.offsetHeight;
    robotEl.style.transition = '';
    robotEl.classList.remove('crashed');
  }

  function setRobotTransform(x, y, dir) {
    robotEl.style.transform = `translate(${x * CELL_SIZE}px, ${y * CELL_SIZE}px) rotate(${DIR_ANGLES[dir]}deg)`;
  }

  function resetWorldVisual() {
    Object.values(itemEls).forEach((el) => el.classList.remove('collected'));
    placeRobotInstant(currentLevel.start.x, currentLevel.start.y, currentLevel.start.dir);
    setStatus('info', t('sceneReset'));
  }

  function setStatus(kind, text) {
    statusBox.className = 'status-box status-' + kind;
    statusBox.textContent = text;
  }

  wireEditor(editor, lineNumbers, () => {
    if (currentLevel) localStorage.setItem(codeKey(currentLevel.id, currentLang), editor.value);
  });

  restoreCodeBtn.addEventListener('click', () => {
    if (!currentLevel || running) return;
    if (!confirm(t('confirmRestoreRobot'))) return;
    editor.value = tr(currentLevel.starter[currentLang]);
    localStorage.setItem(codeKey(currentLevel.id, currentLang), editor.value);
    updateLineNumbersFor(editor, lineNumbers);
  });

  function runCode() {
    if (running || !currentLevel) return;
    running = true;
    runBtn.disabled = true;
    langButtons.forEach((b) => (b.disabled = true));
    nextLevelBtn.classList.add('hidden');
    resetWorldVisual();
    setStatus('info', currentLang === 'python' && !pyWarm ? t('loadingPython') : t('running'));

    const token = ++runToken;
    const worker = getWorker(currentLang);
    const timeoutMs =
      currentLang === 'python' ? (pyWarm ? RUN_TIMEOUT_PY_WARM : RUN_TIMEOUT_PY_FIRST) : RUN_TIMEOUT_JS;

    worker.onmessage = (e) => {
      if (token !== runToken) return;
      const data = e.data;
      if (data.kind === 'status' && data.phase === 'loaded') {
        pyWarm = true;
        setStatus('info', t('running'));
        return;
      }
      if (data.kind === 'result') {
        clearTimeout(runTimeoutId);
        animateResult(data);
      }
    };
    worker.onerror = (err) => {
      if (token !== runToken) return;
      clearTimeout(runTimeoutId);
      finishRun('error', t('workerError', err.message));
    };

    runTimeoutId = setTimeout(() => {
      if (token !== runToken) return;
      killWorker(currentLang);
      finishRun('looped', t('runTimeout'));
    }, timeoutMs);

    worker.postMessage({ code: editor.value, levelId: currentLevel.id, lang: getUiLang() });
  }

  function animateResult(data) {
    const speedMs = () => 620 - Number(speedRange.value) * 55;
    let i = 0;
    const items = { ...itemEls };

    function step() {
      if (i >= data.actionLog.length) {
        finishRun(data.status, data.message);
        return;
      }
      const action = data.actionLog[i++];
      setRobotTransform(action.x, action.y, action.dir);
      if (action.type === 'crash') {
        robotEl.classList.add('crashed');
      } else if (action.type === 'pickup') {
        const key = action.x + ',' + action.y;
        if (items[key]) items[key].classList.add('collected');
      }
      setTimeout(step, speedMs());
    }
    if (data.actionLog.length === 0) finishRun(data.status, data.message);
    else step();
  }

  function finishRun(status, message) {
    running = false;
    runBtn.disabled = false;
    langButtons.forEach((b) => (b.disabled = false));
    setStatus(status, message);
    if (status === 'success') {
      completeLevelTimer();
      progress.robot.add(currentLevel.id);
      saveProgressAll(progress);
      const idx = LEVELS.findIndex((l) => l.id === currentLevel.id);
      nextLevelBtn.classList.toggle('hidden', idx >= LEVELS.length - 1);
      if (idx >= LEVELS.length - 1) setStatus('success', t('allRobotLevelsDone', message));
    }
  }

  runBtn.addEventListener('click', runCode);
  resetBtn.addEventListener('click', () => { if (!running) resetWorldVisual(); });
  backBtn.addEventListener('click', () => { if (!running) showLevelSelect(); });
  hintBtn.addEventListener('click', () => hintBox.classList.toggle('hidden'));
  nextLevelBtn.addEventListener('click', () => {
    const idx = LEVELS.findIndex((l) => l.id === currentLevel.id);
    if (idx >= 0 && idx < LEVELS.length - 1) openLevel(LEVELS[idx + 1]);
    else showLevelSelect();
  });

  // ================================================================
  // Web track (HTML/CSS/JS)
  // ================================================================
  const WEB_HELPERS_SRC = `
    function ruleFor(sel){
      var found=null;
      Array.prototype.forEach.call(document.styleSheets, function(sheet){
        var rules; try { rules = sheet.cssRules; } catch(e){ return; }
        Array.prototype.forEach.call(rules||[], function(r){
          if (r.selectorText) {
            var sels = r.selectorText.split(',').map(function(s){ return s.trim(); });
            if (sels.indexOf(sel) !== -1) found = r;
          }
        });
      });
      return found;
    }
    function mediaRuleFor(sel){
      var found=null;
      Array.prototype.forEach.call(document.styleSheets, function(sheet){
        var rules; try { rules = sheet.cssRules; } catch(e){ return; }
        Array.prototype.forEach.call(rules||[], function(r){
          if (r.media && /max-width/.test(r.media.mediaText)) {
            Array.prototype.forEach.call(r.cssRules||[], function(inner){
              if (inner.selectorText) {
                var sels = inner.selectorText.split(',').map(function(s){ return s.trim(); });
                if (sels.indexOf(sel) !== -1) found = inner;
              }
            });
          }
        });
      });
      return found;
    }
  `;

  let currentWebLevel = null;
  let webBuffers = { html: '', css: '', js: '' };
  let webActivePanel = 'html';
  let webRunning = false;
  let webRunTimeoutId = null;
  let webRunToken = 0;
  let currentWebFrameWindow = null;

  function buildGradingScript(checks, token) {
    const checksSrc = checks
      .map((c) => `{ label: ${JSON.stringify(tr(c.label))}, fn: function(){ ${c.test} } }`)
      .join(',\n');
    return `
      (function(){
        ${WEB_HELPERS_SRC}
        var results = [];
        var checks = [${checksSrc}];
        checks.forEach(function(c){
          var passed=false, err=null;
          try { passed = !!c.fn(); } catch(e){ err = (e && e.message) ? e.message : String(e); }
          results.push({ label: c.label, passed: passed, err: err });
        });
        try {
          parent.postMessage({ type: 'codequest-web-result', token: ${token}, results: results, jsError: window.__cqError || null }, '*');
        } catch(e) {}
      })();
    `;
  }

  function contentFor(level, buffers, key) {
    return level.panels.includes(key) ? (buffers[key] || '') : tr((level.fixed && level.fixed[key]) || '');
  }

  function buildWebDoc(level, buffers, token) {
    const htmlContent = contentFor(level, buffers, 'html');
    const cssContent = contentFor(level, buffers, 'css');
    const jsContent = contentFor(level, buffers, 'js');
    return `<!doctype html><html><head><meta charset="utf-8">
<style>
body { animation: cq-preview-fade .4s ease; }
@keyframes cq-preview-fade { from { opacity: 0; } to { opacity: 1; } }
${cssContent}
</style>
</head><body>
${htmlContent}
<script>window.onerror=function(m){ window.__cqError = m; };</script>
<script>${jsContent}</script>
<script>${buildGradingScript(level.checks, token)}</script>
</body></html>`;
  }

  function openWebLevel(level) {
    pauseLevelTimer();
    currentWebLevel = level;
    levelSelectScreen.classList.add('hidden');
    gameScreen.classList.add('hidden');
    webGameScreen.classList.remove('hidden');
    webLevelTitleEl.textContent = levelHeading(WEB_LEVELS, level);
    webLevelDescEl.textContent = tr(level.description);
    webConceptTextEl.textContent = tr(level.concept_text);
    webConceptDemoEl.innerHTML = level.demo || '';
    webHintBox.classList.add('hidden');
    webHintBox.textContent = tr(level.hint);
    webNextLevelBtn.classList.add('hidden');
    webChecklistEl.innerHTML = '';

    webBuffers = { html: '', css: '', js: '' };
    level.panels.forEach((key) => {
      const saved = localStorage.getItem(webCodeKey(level.id, key));
      webBuffers[key] = saved != null ? saved : tr(level.starter[key] || '');
    });
    webActivePanel = level.panels[0];
    renderPanelTabs();
    loadActivePanelIntoEditor();
    runWebCode();
    startLevelTimer('web', level.id, webLevelTimerEl);
  }

  function renderPanelTabs() {
    webPanelTabsEl.innerHTML = '';
    currentWebLevel.panels.forEach((panel) => {
      const btn = document.createElement('button');
      btn.className = 'panel-tab' + (panel === webActivePanel ? ' active' : '');
      btn.textContent = panel.toUpperCase();
      btn.addEventListener('click', () => {
        if (webRunning || panel === webActivePanel) return;
        webActivePanel = panel;
        loadActivePanelIntoEditor();
        renderPanelTabs();
      });
      webPanelTabsEl.appendChild(btn);
    });
  }

  function loadActivePanelIntoEditor() {
    webEditor.value = webBuffers[webActivePanel] || '';
    updateLineNumbersFor(webEditor, webLineNumbers);
  }

  wireEditor(webEditor, webLineNumbers, () => {
    webBuffers[webActivePanel] = webEditor.value;
    if (currentWebLevel) localStorage.setItem(webCodeKey(currentWebLevel.id, webActivePanel), webEditor.value);
  });

  webRestoreBtn.addEventListener('click', () => {
    if (!currentWebLevel || webRunning) return;
    if (!confirm(t('confirmRestoreWeb'))) return;
    const starter = tr((currentWebLevel.starter && currentWebLevel.starter[webActivePanel]) || '');
    webBuffers[webActivePanel] = starter;
    localStorage.setItem(webCodeKey(currentWebLevel.id, webActivePanel), starter);
    loadActivePanelIntoEditor();
  });

  function runWebCode() {
    if (webRunning || !currentWebLevel) return;
    webRunning = true;
    webRunBtn.disabled = true;
    webNextLevelBtn.classList.add('hidden');
    webChecklistEl.innerHTML = '';

    const token = ++webRunToken;

    // Replace the iframe with a fresh one so a hung previous run can't
    // interfere, and so infinite-loop scripts from a past run are discarded.
    const freshFrame = document.createElement('iframe');
    freshFrame.id = 'web-preview';
    freshFrame.className = 'web-preview';
    freshFrame.setAttribute('sandbox', 'allow-scripts');
    freshFrame.setAttribute('title', 'preview');
    webPreview.replaceWith(freshFrame);
    webPreview = freshFrame;
    currentWebFrameWindow = freshFrame.contentWindow;

    webRunTimeoutId = setTimeout(() => {
      if (token !== webRunToken) return;
      finishWebRun([], null, t('webRunTimeout'));
    }, WEB_RUN_TIMEOUT);

    freshFrame.srcdoc = buildWebDoc(currentWebLevel, webBuffers, token);
  }

  window.addEventListener('message', (e) => {
    if (!e.data || e.data.type !== 'codequest-web-result') return;
    if (e.data.token !== webRunToken) return;
    if (e.source !== currentWebFrameWindow) return;
    clearTimeout(webRunTimeoutId);
    finishWebRun(e.data.results || [], e.data.jsError, null);
  });

  function renderChecklist(results, jsError, timeoutMessage) {
    webChecklistEl.innerHTML = '';
    if (timeoutMessage) {
      const div = document.createElement('div');
      div.className = 'check-item fail';
      div.innerHTML = `<span class="mark">⏱️</span><span>${escapeHtml(timeoutMessage)}</span>`;
      webChecklistEl.appendChild(div);
      return;
    }
    results.forEach((r) => {
      const div = document.createElement('div');
      div.className = 'check-item ' + (r.passed ? 'pass' : 'fail');
      const extra = r.err ? t('checkRuntimeError', r.err) : '';
      div.innerHTML = `<span class="mark">${r.passed ? '✅' : '❌'}</span><span>${escapeHtml(r.label)}${escapeHtml(extra)}</span>`;
      webChecklistEl.appendChild(div);
    });
    if (jsError) {
      const div = document.createElement('div');
      div.className = 'check-item fail';
      div.innerHTML = `<span class="mark">⚠️</span><span>${escapeHtml(t('jsErrorPrefix', jsError))}</span>`;
      webChecklistEl.appendChild(div);
    }
    if (results.length > 0 && results.every((r) => r.passed)) {
      const div = document.createElement('div');
      div.className = 'check-item pass';
      div.innerHTML = `<span class="mark">🎉</span><span>${escapeHtml(t('allChecksPassed'))}</span>`;
      webChecklistEl.appendChild(div);
    }
  }

  function finishWebRun(results, jsError, timeoutMessage) {
    webRunning = false;
    webRunBtn.disabled = false;
    renderChecklist(results, jsError, timeoutMessage);
    const allPass = !timeoutMessage && results.length > 0 && results.every((r) => r.passed);
    if (allPass) {
      completeLevelTimer();
      progress.web.add(currentWebLevel.id);
      saveProgressAll(progress);
      const idx = WEB_LEVELS.findIndex((l) => l.id === currentWebLevel.id);
      webNextLevelBtn.classList.toggle('hidden', idx >= WEB_LEVELS.length - 1);
    }
  }

  webRunBtn.addEventListener('click', runWebCode);
  webBackBtn.addEventListener('click', () => { if (!webRunning) showLevelSelect(); });
  webHintBtn.addEventListener('click', () => webHintBox.classList.toggle('hidden'));
  webNextLevelBtn.addEventListener('click', () => {
    const idx = WEB_LEVELS.findIndex((l) => l.id === currentWebLevel.id);
    if (idx >= 0 && idx < WEB_LEVELS.length - 1) openWebLevel(WEB_LEVELS[idx + 1]);
    else showLevelSelect();
  });

  // ================================================================
  // Quiz track (How the Web Works)
  // ================================================================
  let currentQuizLevel = null;
  let quizAnswered = false;

  function openQuizLevel(level) {
    pauseLevelTimer();
    currentQuizLevel = level;
    levelSelectScreen.classList.add('hidden');
    gameScreen.classList.add('hidden');
    webGameScreen.classList.add('hidden');
    quizGameScreen.classList.remove('hidden');
    renderQuizLevelContent(level);
    startLevelTimer('quiz', level.id, quizLevelTimerEl);
  }

  // Renders a level's question fresh, or — if it was already completed
  // earlier — shows it already answered correctly (used both when opening
  // a level and when the UI language changes mid-level).
  function renderQuizLevelContent(level) {
    quizLevelTitleEl.textContent = levelHeading(QUIZ_LEVELS, level);
    quizConceptTextEl.textContent = tr(level.concept_text);
    quizConceptDemoEl.innerHTML = level.demo || '';
    quizQuestionEl.textContent = tr(level.question);
    renderQuizOptions(level);

    const idx = QUIZ_LEVELS.findIndex((l) => l.id === level.id);
    if (progress.quiz.has(level.id)) {
      quizAnswered = true;
      const buttons = [...quizOptionsEl.children];
      buttons.forEach((b, i) => {
        b.disabled = true;
        if (i === level.correctIndex) b.classList.add('correct');
      });
      quizFeedbackEl.className = 'quiz-feedback pass';
      quizFeedbackEl.textContent = '✅ ' + tr(level.explanation);
      quizFeedbackEl.classList.remove('hidden');
      quizRetryBtn.classList.add('hidden');
      quizNextLevelBtn.classList.toggle('hidden', idx >= QUIZ_LEVELS.length - 1);
    } else {
      quizAnswered = false;
      quizFeedbackEl.classList.add('hidden');
      quizRetryBtn.classList.add('hidden');
      quizNextLevelBtn.classList.add('hidden');
    }
  }

  function renderQuizOptions(level) {
    quizOptionsEl.innerHTML = '';
    level.options.forEach((opt, idx) => {
      const btn = document.createElement('button');
      btn.className = 'quiz-option';
      btn.textContent = tr(opt);
      btn.addEventListener('click', () => selectQuizOption(idx));
      quizOptionsEl.appendChild(btn);
    });
  }

  function selectQuizOption(idx) {
    if (quizAnswered) return;
    quizAnswered = true;
    const correct = idx === currentQuizLevel.correctIndex;
    [...quizOptionsEl.children].forEach((b, i) => {
      b.disabled = true;
      if (i === currentQuizLevel.correctIndex) b.classList.add('correct');
      else if (i === idx) b.classList.add('incorrect');
    });
    quizFeedbackEl.className = 'quiz-feedback ' + (correct ? 'pass' : 'fail');
    quizFeedbackEl.textContent = (correct ? '✅ ' : '❌ ') + tr(currentQuizLevel.explanation);
    quizFeedbackEl.classList.remove('hidden');

    if (correct) {
      completeLevelTimer();
      progress.quiz.add(currentQuizLevel.id);
      saveProgressAll(progress);
      const idx2 = QUIZ_LEVELS.findIndex((l) => l.id === currentQuizLevel.id);
      quizNextLevelBtn.classList.toggle('hidden', idx2 >= QUIZ_LEVELS.length - 1);
    } else {
      quizRetryBtn.classList.remove('hidden');
    }
  }

  quizRetryBtn.addEventListener('click', () => {
    quizAnswered = false;
    quizFeedbackEl.classList.add('hidden');
    quizRetryBtn.classList.add('hidden');
    renderQuizOptions(currentQuizLevel);
  });
  quizBackBtn.addEventListener('click', showLevelSelect);
  quizNextLevelBtn.addEventListener('click', () => {
    const idx = QUIZ_LEVELS.findIndex((l) => l.id === currentQuizLevel.id);
    if (idx >= 0 && idx < QUIZ_LEVELS.length - 1) openQuizLevel(QUIZ_LEVELS[idx + 1]);
    else showLevelSelect();
  });

  window.addEventListener('beforeunload', () => {
    pauseLevelTimer();
    if (jsWorker) jsWorker.terminate();
    if (pyWorker) pyWorker.terminate();
  });

  updateUiLangButtons();
  applyStaticI18n();
  updateTrackDesc();
  showLevelSelect();
})();
