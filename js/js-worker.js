/* Runs student JavaScript in an isolated worker so an infinite loop can be
 * killed with worker.terminate() from the main thread without freezing the UI. */
importScripts('engine.js', 'levels.js');

self.onmessage = function (e) {
  const { code, levelId } = e.data;
  const level = LEVELS.find((l) => l.id === levelId);
  const state = createRunState(level);
  const limit = level.maxSteps || 400;
  const api = createApi(state, limit);

  try {
    const fn = new Function(
      'moveForward',
      'turnLeft',
      'turnRight',
      'isWallAhead',
      'isItemHere',
      'pickUp',
      'itemsLeft',
      code
    );
    fn(api.moveForward, api.turnLeft, api.turnRight, api.isWallAhead, api.isItemHere, api.pickUp, api.itemsLeft);
    finalizeRun(state);
  } catch (err) {
    if (state.status === 'running') {
      state.status = 'error';
      state.message = '程序出错 (Error): ' + (err && err.message ? err.message : String(err));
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
