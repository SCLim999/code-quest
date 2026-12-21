/* Runs student code in a worker so a runaway program can be stopped with
 * worker.terminate() without freezing the page. The code is interpreted by
 * interpreter.js (never turned into JavaScript), so it can only use the
 * robot commands. */
importScripts('engine.js', 'levels.js', 'interpreter.js');

self.onmessage = function (e) {
  const d = e.data || {};
  const lang = d.lang === 'en' ? 'en' : 'zh';
  const level = LEVELS.find((l) => l.id === d.levelId);
  if (typeof d.code !== 'string' || !level) {
    postMessage({ kind: 'result', status: 'error', message: 'bad request', actionLog: [], steps: 0 });
    return;
  }
  postMessage({ kind: 'result', ...runProgram(d.code, level, lang) });
};
