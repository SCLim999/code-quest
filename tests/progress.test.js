// Progress, storage and compatibility self-check. Run: node tests/progress.test.js
const assert = require('assert');
const P = require('../js/progress.js');
const { runProgram } = require('../js/interpreter.js');
const { solutions, LEVELS } = require('./solutions.js');

const plain = (x) => JSON.parse(JSON.stringify(x));

// ---- Original levels: ids, order and maps exactly as before Code Quest 2.0 (commit 801cca7) ----
const ORIGINAL = [
  [1, '######/#...G#/######'], [2, '#####/#...#/###.#/###G#'], [3, '######/#.*.G#/######'],
  [6, '######/#....#/####.#/####G#'], [4, '############/#.........G#/############'], [5, '#########/#*****.G#/#########'],
  [9, '######/#.*.*#/#*.*.#/#.*.G#/######'], [7, '#######/#...###/###.###/###...#/#####.#/#####G#/#######'],
  [8, '######/#....#/#.##.#/#G##.#/#....#/######'], [10, '#########/#..*..###/#####.###/#####*###/#####...#/#######*#/#######G#/#########'],
];
assert.deepStrictEqual(plain(LEVELS.map((l) => [l.id, l.grid.join('/')])), ORIGINAL);
LEVELS.forEach((l) => assert.deepStrictEqual(plain(l.start), { x: 1, y: 1, dir: 1 }));
for (const l of LEVELS) assert.strictEqual(runProgram(solutions[l.id], l, 'en').status, 'success', `level ${l.id}`);

// ---- Sequential unlocking ----
const unlocked = (done) => plain(LEVELS.map((_, i) => P.isLevelUnlocked(LEVELS, i, new Set(done))));
assert.deepStrictEqual(unlocked([]), [true, false, false, false, false, false, false, false, false, false]);
// Display level 4 is id 6: finishing ids 1, 2, 3 opens it, not id 4.
assert.deepStrictEqual(unlocked([1, 2, 3]).slice(0, 5), [true, true, true, true, false]);
// A finished level stays open even if an earlier one is not done (old saves after the reorder).
assert.strictEqual(unlocked([10])[9], true);

// ---- Legacy and corrupted progress ----
assert.deepStrictEqual([...P.parseProgress(null, [1, 2, 3]).robot], [1, 2, 3]); // v1 migrated
assert.deepStrictEqual([...P.parseProgress({ robot: [4] }, [1, 2, 3]).robot], [4]); // v2 wins
assert.deepStrictEqual([...P.parseProgress({ robot: 'oops' }, null).robot], []); // not a Set of characters
assert.deepStrictEqual([...P.parseProgress({ robot: [1, '2', null, -3, 2.5, 5] }, null).robot], [1, 5]);
assert.deepStrictEqual([...P.parseProgress('garbage', 'more').robot], []);
assert.deepStrictEqual([...P.parseProgress([1, 2], null).robot], []); // an array is not a v2 object
// Legacy progress without any timing: still counted as done (the report counts done levels, not timed ones).
const legacy = P.parseProgress(null, [1, 2, 3, 6]);
const time = P.parseTimeStore(null);
assert.strictEqual(LEVELS.filter((l) => legacy.robot.has(l.id)).length, 4);
assert.deepStrictEqual(time, { robot: {}, web: {}, quiz: {}, debug: {} });
// Time stores: old shape (no debug) loads; bad values are dropped.
assert.deepStrictEqual(P.parseTimeStore({ robot: { 1: 30, 2: 'x', 3: -1, 4: 12.7 } }).robot, { 1: 30, 4: 12 });
assert.deepStrictEqual(P.parseTimeStore({ robot: [], debug: { D01: 9 } }), { robot: {}, web: {}, quiz: {}, debug: { D01: 9 } });

// ---- Storage that throws or is missing ----
{
  const store = P.cqStore;
  // Node may have its own localStorage: replace it for each case.
  const setGlobal = (v) => Object.defineProperty(globalThis, 'localStorage', { value: v, configurable: true, writable: true });
  // No storage at all: memory only, never throws.
  setGlobal(undefined);
  assert.strictEqual(store.get('nope'), null);
  assert.strictEqual(store.set('k', 'v'), false);
  assert.strictEqual(store.get('k'), 'v');
  store.set('bad', '{not json');
  assert.deepStrictEqual(store.getJson('bad', { ok: 1 }), { ok: 1 });
  // Blocked storage: every call throws.
  setGlobal({ getItem() { throw new Error('SecurityError'); }, setItem() { throw new Error('QuotaExceeded'); } });
  assert.strictEqual(store.set('x', '1'), false);
  assert.strictEqual(store.get('x'), '1');
  // Even reading the localStorage property throws (some privacy settings).
  Object.defineProperty(globalThis, 'localStorage', { get() { throw new Error('SecurityError'); }, configurable: true });
  assert.strictEqual(store.set('z', '3'), false);
  assert.strictEqual(store.get('z'), '3');
  // Working storage is used for real.
  const data = {};
  setGlobal({ getItem: (k) => (k in data ? data[k] : null), setItem: (k, v) => { data[k] = v; } });
  assert.strictEqual(store.set('y', '2'), true);
  assert.strictEqual(data.y, '2');
  assert.strictEqual(store.get('y'), '2');
}

// ---- Attempt stats ----
{
  const stats = {};
  const k = P.statsKey('robot', 4);
  assert.strictEqual(k, 'robot:4');
  P.recordAttempt(stats, k, 'syntax');
  P.recordAttempt(stats, k, 'logic');
  P.recordHint(stats, k);
  P.recordAttempt(stats, k, 'success');
  P.recordAttempt(stats, k, 'success');
  assert.deepStrictEqual(stats[k], { attempts: 4, syntaxErrors: 1, logicFailures: 1, successes: 2, hints: 1, firstSuccessAttempt: 3 });
  // Round trip, and junk is dropped.
  const back = P.parseStats(JSON.parse(JSON.stringify({ ...stats, 'debug:D05': { attempts: 2, hints: -4, firstSuccessAttempt: 'x' }, 'evil:1': {}, 'robot:<img>': {} })));
  assert.deepStrictEqual(back[k], stats[k]);
  assert.deepStrictEqual(back['debug:D05'], { attempts: 2, syntaxErrors: 0, logicFailures: 0, successes: 0, hints: 0, firstSuccessAttempt: null });
  assert.deepStrictEqual(Object.keys(back).sort(), ['debug:D05', 'robot:4']);
  assert.deepStrictEqual(P.parseStats('x'), {});
}

// ---- Run outcomes come from real runs ----
{
  const L1 = LEVELS[0];
  const outcome = (src) => { const r = runProgram(src, L1, 'en'); return P.runOutcome(r.status, r); };
  assert.strictEqual(outcome(solutions[1]), 'success');
  assert.strictEqual(outcome('int main() {\n  moveForward()\n  return 0;\n}'), 'syntax');
  assert.strictEqual(outcome('int main() {\n  moveForward();\n  return 0;\n}'), 'logic'); // not at the flag
  assert.strictEqual(outcome('int main() {\n  pickUp();\n  return 0;\n}'), 'logic'); // ran, then a robot error
  assert.strictEqual(P.runOutcome('looped', null), 'logic'); // timeout
}

// ---- Report labels: describe what happened, never "mastered" ----
const S = (o) => P.reportStatus(o);
assert.strictEqual(S({ done: false, unlocked: false }), 'locked');
assert.strictEqual(S({ done: false, unlocked: true }), 'notStarted');
assert.strictEqual(S({ done: false, unlocked: true, inProgress: true }), 'practicing');
assert.strictEqual(S({ done: false, unlocked: true, entry: { attempts: 2 } }), 'practicing');
assert.strictEqual(S({ done: true, unlocked: true, entry: { firstSuccessAttempt: 1 } }), 'completed');
assert.strictEqual(S({ done: true, unlocked: true }), 'completed'); // legacy: done with no stats
assert.strictEqual(S({ done: true, unlocked: true, entry: { firstSuccessAttempt: P.MORE_PRACTICE_TRIES } }), 'morePractice');
assert.strictEqual(S({ done: true, unlocked: true, entry: { firstSuccessAttempt: 1 }, solutionViewed: true }), 'morePractice');

// ---- CSV: quoted, BOM for Excel, formulas defused ----
const csv = P.toCsv([['a', 'b,c'], ['say "hi"', '=HYPERLINK("x")'], [1, null]]);
assert.strictEqual(csv, '\uFEFF"a","b,c"\r\n"say ""hi""","\'=HYPERLINK(""x"")"\r\n"1",""\r\n');

console.log('progress tests passed');
