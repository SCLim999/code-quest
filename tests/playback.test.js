// Step-by-step playback self-check, driven by a fake timer. Run: node tests/playback.test.js
const assert = require('assert');
const fs = require('fs');
const vm = require('vm');
const path = require('path');
const { runProgram } = require('../js/interpreter.js');
const { buildSteps, Player } = require('../js/playback.js');
const LEVELS = vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../js/levels.js'), 'utf8') + ';LEVELS');
const byId = (id) => LEVELS.find((l) => l.id === id);

// A fake clock: timers only fire when the test says so.
function fakeClock() {
  const pending = new Map();
  let id = 0;
  return {
    setTimer: (fn, ms) => { pending.set(++id, fn); return id; },
    clearTimer: (k) => pending.delete(k),
    fireAll() { let n = 0; while (pending.size) { const [k, fn] = pending.entries().next().value; pending.delete(k); fn(); n++; } return n; },
    get pending() { return pending.size; },
  };
}
function makePlayer(result, level, delay = 10) {
  const clock = fakeClock();
  const log = { views: [], finishes: [] };
  const p = new Player(result, {
    level,
    onStep: (view) => log.views.push(view),
    onFinish: (status, message) => log.finishes.push([status, message]),
    delayFor: (step) => (typeof delay === 'function' ? delay(step) : delay),
    setTimer: clock.setTimer,
    clearTimer: clock.clearTimer,
  });
  return { p, clock, log };
}

// ---- A winning run plays every step, ends where the robot really ends, and finishes once ----
const L5 = byId(4); // level 5: for loop corridor
const win = runProgram(L5.starter.cpp.en, L5, 'en');
assert.strictEqual(win.status, 'success');
let { p, clock, log } = makePlayer(win, L5);
p.play();
clock.fireAll();
assert.strictEqual(p.state, 'done');
assert.deepStrictEqual(log.finishes, [['success', win.message]]);
assert.strictEqual(log.views.length, p.steps.length);
const last = log.views[log.views.length - 1];
const lastAction = win.actionLog[win.actionLog.length - 1];
assert.deepStrictEqual(last.robot, { x: lastAction.x, y: lastAction.y, dir: lastAction.dir });
assert.strictEqual(last.actions, win.actionLog.length);
assert.strictEqual(last.line, 0); // highlight cleared at the end
// Calling next/play after the end does nothing and never finishes twice.
assert.strictEqual(p.next(), null);
p.play();
clock.fireAll();
assert.strictEqual(log.finishes.length, 1);

// ---- Pause stops playback; Next step moves one step; Resume continues to the end ----
({ p, clock, log } = makePlayer(win, L5));
p.play(); // shows step 1, schedules step 2
assert.strictEqual(log.views.length, 1);
p.pause();
assert.strictEqual(clock.pending, 0, 'pause clears the timer');
clock.fireAll();
assert.strictEqual(log.views.length, 1, 'nothing plays while paused');
assert.strictEqual(log.finishes.length, 0, 'pausing never completes the mission');
p.next();
p.next();
assert.strictEqual(log.views.length, 3);
assert.strictEqual(log.views[2].index, 3);
p.play();
clock.fireAll();
assert.strictEqual(log.views.length, p.steps.length);
assert.deepStrictEqual(log.finishes, [['success', win.message]]);

// ---- Stepping only: the mission completes exactly once, on the last step ----
({ p, clock, log } = makePlayer(win, L5));
for (let k = 0; k < p.steps.length - 1; k++) p.next();
assert.strictEqual(log.finishes.length, 0);
p.next();
assert.strictEqual(log.finishes.length, 1);

// ---- Cancel (Reset / back to levels / new run) stops everything, with no finish ----
({ p, clock, log } = makePlayer(win, L5));
p.play();
p.cancel();
clock.fireAll();
assert.strictEqual(log.views.length, 1);
assert.strictEqual(log.finishes.length, 0);
assert.strictEqual(p.next(), null);

// ---- Steps follow the real trace: for-loop variable and condition values in order ----
({ p, clock, log } = makePlayer(win, L5));
p.play();
clock.fireAll();
const iSeen = log.views.filter((v, k) => p.steps[k].ev && p.steps[k].ev.t === 'var').map((v) => v.vars.i);
assert.deepStrictEqual(iSeen, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
const robotLines = p.steps.filter((s) => s.action).map((s) => s.ev.line);
assert.ok(robotLines.every((l) => l === 4), 'every move comes from line 4 (moveForward inside the loop)');

// ---- Function calls: parameters shown inside, caller's variables come back after return ----
const L10 = byId(10);
const fnSrc = 'void walkAndCollect(int n) {\n  for (int i = 0; i < n; i++) {\n    if (isItemHere()) pickUp();\n    moveForward();\n  }\n}\n\nint main() {\n  int stretch = 4;\n  walkAndCollect(stretch);\n  turnRight();\n  return 0;\n}';
const fnRun = runProgram(fnSrc, L10, 'en');
({ p, clock, log } = makePlayer(fnRun, L10));
p.play();
clock.fireAll();
const callIdx = p.steps.findIndex((s) => s.ev && s.ev.t === 'call' && s.ev.name === 'walkAndCollect');
assert.deepStrictEqual(log.views[callIdx].vars, { n: 4 });
assert.strictEqual(log.views[callIdx].fn, 'walkAndCollect');
const retIdx = p.steps.findIndex((s) => s.ev && s.ev.t === 'return' && s.ev.name === 'walkAndCollect');
assert.deepStrictEqual(log.views[retIdx].vars, { stretch: 4 });
// Gem count goes down with each pickup.
const pickups = p.steps.filter((s) => s.action && s.action.type === 'pickup').length;
const totalGems = L10.grid.join('').split('*').length - 1;
assert.strictEqual(log.views[log.views.length - 1].items, totalGems - pickups);

// ---- A wall crash: the crash is shown, then the error, on the line that crashed ----
const L1 = byId(1);
const crash = runProgram('int main() {\n  turnLeft();\n  moveForward();\n  return 0;\n}', L1, 'en');
assert.strictEqual(crash.status, 'crashed');
const crashSteps = buildSteps(crash);
const ci = crashSteps.findIndex((s) => s.action && s.action.type === 'crash');
assert.ok(ci >= 0 && crashSteps[ci + 1].ev.t === 'error');
({ p, clock, log } = makePlayer(crash, L1));
p.play();
clock.fireAll();
assert.strictEqual(log.views[log.views.length - 1].line, 3);
assert.deepStrictEqual(log.finishes, [['crashed', crash.message]]);

// ---- A compile error is one step on the error line ----
const bad = runProgram('int main() {\n  moveForward()\n  return 0;\n}', L1, 'en');
({ p, clock, log } = makePlayer(bad, L1));
p.next();
assert.strictEqual(log.views[0].line, 2);
assert.deepStrictEqual(log.finishes, [['error', bad.message]]);

// ---- Infinite loop: the trace is cut, fast-forwarding needs no timer per step ----
const loop = runProgram('int main() {\n  while (true) {}\n  return 0;\n}', L1, 'en');
assert.strictEqual(loop.truncated, true);
({ p, clock, log } = makePlayer(loop, L1, (step) => (step.action ? 10 : 0)));
p.play();
assert.strictEqual(p.state, 'done', 'zero-delay steps run without waiting');
assert.strictEqual(log.finishes[0][0], 'looped');

// ---- Truncated trace still plays every robot action ----
const many = runProgram('int main() {\n  for (int i = 0; i < 40; i++) turnLeft();\n  return 0;\n}', L1, 'en', { maxTrace: 20 });
assert.strictEqual(many.truncated, true);
assert.strictEqual(buildSteps(many).filter((s) => s.action).length, 40);

// ---- A fresh Player after Reset starts from the level start, not the old run ----
({ p, clock, log } = makePlayer(win, L5));
p.next();
assert.strictEqual(p.steps[0].ev.t, 'call'); // step 1: the program enters main()
assert.deepStrictEqual(log.views[0].robot, { ...L5.start });
const again = makePlayer(win, L5);
assert.deepStrictEqual(again.p.view.robot, { ...L5.start });
assert.strictEqual(again.p.view.actions, 0);

console.log('playback tests passed');
