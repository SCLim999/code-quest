(function () {
  'use strict';

  const CELL_SIZE = 48;
  const STORAGE_PROGRESS = 'codequest_progress_v1';
  const STORAGE_LANG = 'codequest_lang_v1';
  const codeKey = (levelId, lang) => `codequest_code_v1_${levelId}_${lang}`;

  const RUN_TIMEOUT_JS = 4000;
  const RUN_TIMEOUT_PY_FIRST = 45000;
  const RUN_TIMEOUT_PY_WARM = 8000;

  // ---------- Progress ----------
  function loadProgress() {
    try {
      return new Set(JSON.parse(localStorage.getItem(STORAGE_PROGRESS) || '[]'));
    } catch (e) {
      return new Set();
    }
  }
  function saveProgress(set) {
    localStorage.setItem(STORAGE_PROGRESS, JSON.stringify([...set]));
  }
  let progress = loadProgress();

  function isUnlocked(index) {
    if (index === 0) return true;
    return progress.has(LEVELS[index - 1].id);
  }

  // ---------- DOM refs ----------
  const levelSelectScreen = document.getElementById('level-select-screen');
  const gameScreen = document.getElementById('game-screen');
  const levelGridEl = document.getElementById('level-grid');
  const backBtn = document.getElementById('back-to-levels-btn');
  const levelTitleEl = document.getElementById('level-title');
  const levelDescEl = document.getElementById('level-desc');
  const conceptTextEl = document.getElementById('concept-text');
  const worldEl = document.getElementById('world');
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
  const langButtons = [...document.querySelectorAll('.lang-btn')];

  // ---------- State ----------
  let currentLevel = null;
  let currentLang = localStorage.getItem(STORAGE_LANG) || 'javascript';
  let cellEls = [];
  let itemEls = {};
  let robotEl = null;
  let running = false;
  let animTimer = null;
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

  // ---------- Level select screen ----------
  function renderLevelSelect() {
    progress = loadProgress();
    levelGridEl.innerHTML = '';
    LEVELS.forEach((level, index) => {
      const unlocked = isUnlocked(index);
      const done = progress.has(level.id);
      const card = document.createElement('button');
      card.className = 'level-card' + (unlocked ? '' : ' locked');
      card.innerHTML = `
        <span class="level-num">关卡 ${level.id}</span>
        ${done ? '<span class="done-badge">✅</span>' : ''}
        <h3>${level.title}</h3>
        <div class="concept-tag">${level.concept}</div>
      `;
      card.disabled = !unlocked;
      card.addEventListener('click', () => { if (unlocked) openLevel(level); });
      levelGridEl.appendChild(card);
    });
  }

  function showLevelSelect() {
    gameScreen.classList.add('hidden');
    levelSelectScreen.classList.remove('hidden');
    renderLevelSelect();
  }

  // ---------- Game screen ----------
  function openLevel(level) {
    currentLevel = level;
    levelSelectScreen.classList.add('hidden');
    gameScreen.classList.remove('hidden');
    levelTitleEl.textContent = `关卡 ${level.id} · ${level.title}`;
    levelDescEl.textContent = level.description;
    conceptTextEl.textContent = level.concept_text;
    hintBox.classList.add('hidden');
    hintBox.textContent = level.hint;
    nextLevelBtn.classList.add('hidden');
    setLang(currentLang, true);
    buildWorld(level);
    setStatus('info', '点击「运行」看看会发生什么。');
  }

  function setLang(lang, silent) {
    currentLang = lang;
    localStorage.setItem(STORAGE_LANG, lang);
    langButtons.forEach((b) => b.classList.toggle('active', b.dataset.lang === lang));
    const saved = localStorage.getItem(codeKey(currentLevel.id, lang));
    editor.value = saved != null ? saved : currentLevel.starter[lang];
    updateLineNumbers();
    if (!silent) setStatus('info', '已切换到 ' + (lang === 'python' ? 'Python' : 'JavaScript') + '。');
  }

  langButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (running) return;
      setLang(btn.dataset.lang);
    });
  });

  // ---------- World rendering ----------
  function buildWorld(level) {
    const height = level.grid.length;
    const width = level.grid[0].length;
    worldEl.style.gridTemplateColumns = `repeat(${width}, var(--cell-size))`;
    worldEl.style.gridTemplateRows = `repeat(${height}, var(--cell-size))`;
    worldEl.innerHTML = '';
    cellEls = [];
    itemEls = {};

    for (let y = 0; y < height; y++) {
      const row = [];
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
        row.push(cell);
      }
      cellEls.push(row);
    }

    robotEl = document.createElement('div');
    robotEl.className = 'robot';
    robotEl.textContent = '🤖';
    worldEl.appendChild(robotEl);
    placeRobotInstant(level.start.x, level.start.y, level.start.dir);
  }

  function placeRobotInstant(x, y, dir) {
    robotEl.style.transition = 'none';
    setRobotTransform(x, y, dir);
    // force reflow so the next transform change animates again
    // eslint-disable-next-line no-unused-expressions
    robotEl.offsetHeight;
    robotEl.style.transition = '';
    robotEl.classList.remove('crashed');
  }

  function setRobotTransform(x, y, dir) {
    robotEl.style.transform = `translate(${x * CELL_SIZE}px, ${y * CELL_SIZE}px) rotate(${DIR_ANGLES[dir]}deg)`;
  }

  function resetWorldVisual() {
    Object.values(itemEls).forEach((el) => el.classList.remove('collected'));
    placeRobotInstant(currentLevel.start.x, currentLevel.start.y, currentLevel.start.dir);
    setStatus('info', '已重置场景。');
  }

  // ---------- Status box ----------
  function setStatus(kind, text) {
    statusBox.className = 'status-box status-' + kind;
    statusBox.textContent = text;
  }

  // ---------- Editor ----------
  function updateLineNumbers() {
    const lines = editor.value.split('\n').length;
    let out = '';
    for (let i = 1; i <= lines; i++) out += i + '\n';
    lineNumbers.textContent = out;
  }
  editor.addEventListener('input', () => {
    updateLineNumbers();
    if (currentLevel) localStorage.setItem(codeKey(currentLevel.id, currentLang), editor.value);
  });
  editor.addEventListener('scroll', () => { lineNumbers.scrollTop = editor.scrollTop; });
  editor.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const start = editor.selectionStart, end = editor.selectionEnd;
      editor.value = editor.value.slice(0, start) + '  ' + editor.value.slice(end);
      editor.selectionStart = editor.selectionEnd = start + 2;
      updateLineNumbers();
    }
  });

  restoreCodeBtn.addEventListener('click', () => {
    if (!currentLevel || running) return;
    if (!confirm('恢复这一关的初始代码?你目前写的代码会被覆盖。')) return;
    editor.value = currentLevel.starter[currentLang];
    localStorage.setItem(codeKey(currentLevel.id, currentLang), editor.value);
    updateLineNumbers();
  });

  // ---------- Run / animate ----------
  function runCode() {
    if (running || !currentLevel) return;
    running = true;
    runBtn.disabled = true;
    langButtons.forEach((b) => (b.disabled = true));
    nextLevelBtn.classList.add('hidden');
    resetWorldVisual();
    setStatus('info', currentLang === 'python' && !pyWarm ? '首次运行需要加载 Python 环境,请稍候…' : '运行中…');

    const token = ++runToken;
    const worker = getWorker(currentLang);
    const timeoutMs =
      currentLang === 'python' ? (pyWarm ? RUN_TIMEOUT_PY_WARM : RUN_TIMEOUT_PY_FIRST) : RUN_TIMEOUT_JS;

    worker.onmessage = (e) => {
      if (token !== runToken) return;
      const data = e.data;
      if (data.kind === 'status' && data.phase === 'loaded') {
        pyWarm = true;
        setStatus('info', '运行中…');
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
      finishRun('error', '运行器出错 (Worker error): ' + err.message, []);
    };

    runTimeoutId = setTimeout(() => {
      if (token !== runToken) return;
      killWorker(currentLang);
      finishRun('looped', '执行超时,可能是死循环 (Execution timed out — possible infinite loop).', []);
    }, timeoutMs);

    worker.postMessage({ code: editor.value, levelId: currentLevel.id });
  }

  function animateResult(data) {
    const speedMs = () => 620 - Number(speedRange.value) * 55;
    let i = 0;
    const items = { ...itemEls };

    function step() {
      if (i >= data.actionLog.length) {
        finishRun(data.status, data.message, data.actionLog);
        return;
      }
      const action = data.actionLog[i++];
      if (action.type === 'crash') {
        setRobotTransform(action.x, action.y, action.dir);
        robotEl.classList.add('crashed');
      } else {
        setRobotTransform(action.x, action.y, action.dir);
        if (action.type === 'pickup') {
          const key = action.x + ',' + action.y;
          if (items[key]) items[key].classList.add('collected');
        }
      }
      animTimer = setTimeout(step, speedMs());
    }
    if (data.actionLog.length === 0) {
      finishRun(data.status, data.message, data.actionLog);
    } else {
      step();
    }
  }

  function finishRun(status, message, actionLog) {
    running = false;
    runBtn.disabled = false;
    langButtons.forEach((b) => (b.disabled = false));
    setStatus(status, message);
    if (status === 'success') {
      progress.add(currentLevel.id);
      saveProgress(progress);
      const idx = LEVELS.findIndex((l) => l.id === currentLevel.id);
      nextLevelBtn.classList.toggle('hidden', idx >= LEVELS.length - 1);
      if (idx >= LEVELS.length - 1) setStatus('success', message + ' 🎉 你已经完成所有关卡!');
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

  window.addEventListener('beforeunload', () => {
    if (jsWorker) jsWorker.terminate();
    if (pyWorker) pyWorker.terminate();
  });

  showLevelSelect();
})();
