/* Runs student Python via Pyodide (loaded lazily from a CDN) inside its own
 * worker, so it can be terminated on timeout the same way as the JS worker. */
importScripts('engine.js', 'levels.js');

const PYODIDE_CDN = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/';
let pyodideReadyPromise = null;

function ensurePyodide() {
  if (!pyodideReadyPromise) {
    importScripts(PYODIDE_CDN + 'pyodide.js');
    pyodideReadyPromise = loadPyodide({ indexURL: PYODIDE_CDN });
  }
  return pyodideReadyPromise;
}

function lastPyErrorLine(err) {
  const msg = err && err.message ? err.message : String(err);
  const lines = msg.trim().split('\n').filter(Boolean);
  return lines[lines.length - 1] || msg;
}

self.onmessage = async function (e) {
  const { code, levelId } = e.data;
  const level = LEVELS.find((l) => l.id === levelId);
  const state = createRunState(level);
  const limit = level.maxSteps || 400;
  const api = createApi(state, limit);

  try {
    let pyodide;
    try {
      pyodide = await ensurePyodide();
      postMessage({ kind: 'status', phase: 'loaded' });
    } catch (loadErr) {
      postMessage({
        kind: 'result',
        status: 'error',
        message: '无法加载 Python 环境,请检查网络连接后重试 (Failed to load Python runtime).',
        actionLog: [],
        steps: 0,
      });
      return;
    }

    pyodide.globals.set('move_forward', api.moveForward);
    pyodide.globals.set('turn_left', api.turnLeft);
    pyodide.globals.set('turn_right', api.turnRight);
    pyodide.globals.set('is_wall_ahead', api.isWallAhead);
    pyodide.globals.set('is_item_here', api.isItemHere);
    pyodide.globals.set('pick_up', api.pickUp);
    pyodide.globals.set('items_left', api.itemsLeft);

    pyodide.runPython(code);
    finalizeRun(state);
  } catch (err) {
    if (state.status === 'running') {
      state.status = 'error';
      state.message = '程序出错 (Error): ' + lastPyErrorLine(err);
    }
  }

  postMessage({
    kind: 'result',
    status: state.status,
    message: state.message,
    actionLog: state.actionLog,
    steps: state.steps,
  });
};
