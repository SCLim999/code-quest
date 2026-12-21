/* Runs student code in a worker so a runaway program can be stopped with
 * worker.terminate() without freezing the page. The code is interpreted by
 * interpreter.js (never turned into JavaScript), so it can only use the
 * robot commands. */
importScripts('engine.js', 'levels.js', 'lessons.js', 'debug-missions.js', 'interpreter.js');

self.onmessage = function (e) {
  const d = e.data || {};
  const lang = d.lang === 'en' ? 'en' : 'zh';
  // A lesson demo runs on its own small map, a debugging mission on its own map, a level on the level's map.
  const level = d.lessonId != null ? lessonDemoLevel(d.lessonId)
    : typeof d.debugId === 'string' ? debugMissionLevel(d.debugId)
    : LEVELS.find((l) => l.id === d.levelId);
  if (typeof d.code !== 'string' || !level) {
    postMessage({ kind: 'result', status: 'error', message: 'bad request', actionLog: [], steps: 0 });
    return;
  }
  postMessage({ kind: 'result', ...runProgram(d.code, level, lang) });
};
