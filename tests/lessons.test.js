// Teach Me lessons and mission versions self-check. Run: node tests/lessons.test.js
const assert = require('assert');
const { runProgram, compile } = require('../js/interpreter.js');
const { LESSONS, MISSION_MODES, lessonDemoLevel, missionStarter, unmetChallengeRules, challengeRuleList } = require('../js/lessons.js');
const { solutions, LEVELS } = require('./solutions.js');

const both = (f) => assert.ok(f && typeof f.zh === 'string' && f.zh && typeof f.en === 'string' && f.en, 'needs zh and en');
// levels.js is loaded in a vm context, so compare plain copies.
const plain = (x) => JSON.parse(JSON.stringify(x));
const valuesOf = (r, name) => r.trace.filter((e) => e.t === 'var' && e.name === name).map((e) => e.value);

// ---- Every level has a complete, bilingual lesson ----
assert.deepStrictEqual(Object.keys(LESSONS).map(Number).sort((a, b) => a - b), plain(LEVELS.map((l) => l.id)).sort((a, b) => a - b));
for (const level of LEVELS) {
  const L = LESSONS[level.id];
  [L.objective, L.explain, L.demo.code, L.predict.question, L.predict.why, ...L.predict.options].forEach(both);
  assert.ok(Number.isInteger(L.predict.answer) && L.predict.options[L.predict.answer], `lesson ${level.id}: answer index`);
  if (L.practice) both(L.practice);
  assert.ok(L.challenge && typeof L.challenge === 'object');
  // The demo map is its own map, not the mission's.
  assert.notDeepStrictEqual(plain(L.demo.grid), plain(level.grid), `lesson ${level.id} demo reuses the mission map`);
}

// ---- Every demo runs as the lesson says, in both languages ----
const demoRuns = {};
for (const level of LEVELS) {
  const L = LESSONS[level.id];
  for (const lang of ['zh', 'en']) {
    const r = runProgram(L.demo.code[lang], lessonDemoLevel(level.id), lang);
    assert.strictEqual(r.status, L.demo.expect.status, `lesson ${level.id} ${lang}: ${r.message}`);
    assert.strictEqual(r.actionLog.length, L.demo.expect.actions, `lesson ${level.id} ${lang}: actions`);
    for (const [name, v] of Object.entries(L.demo.expect.lastValue || {})) assert.strictEqual(valuesOf(r, name).at(-1), v);
    demoRuns[level.id] = r;
  }
}

// ---- Each prediction's right answer is what the demo really does ----
const robotActions = (r, type) => r.actionLog.filter((a) => a.type === type).length;
const facts = {
  1: (r) => robotActions(r, 'move') === 2, // "2 cells"
  2: (r) => r.actionLog.find((a) => a.type === 'turn').dir === 2, // South
  3: (r) => r.status === 'incomplete' && robotActions(r, 'pickup') === 0, // "No"
  6: (r) => robotActions(r, 'move') === 4, // "4 times"
  4: (r) => valuesOf(r, 'i').at(-1) === 3, // "3"
  5: (r) => r.status === 'error' && robotActions(r, 'pickup') === 1, // second pickUp on the same empty cell
  9: (r) => robotActions(r, 'pickup') === 2, // "Twice"
  7: (r) => r.trace.some((e) => e.t === 'robot' && e.action === 'turnLeft') && !r.trace.some((e) => e.action === 'turnRight'), // else part
  8: (r) => robotActions(r, 'move') === 4, // "4 cells"
  10: (r) => r.trace.filter((e) => e.t === 'call' && e.name === 'walk').map((e) => e.args.n).join() === '3,1', // n is 1 the second time
};
for (const level of LEVELS) assert.ok(facts[level.id](demoRuns[level.id]), `lesson ${level.id}: the answer does not match the demo`);

// ---- Mission versions ----
const rulesOf = (id) => LESSONS[id].challenge;
const ruleTexts = (id) => challengeRuleList(rulesOf(id)).map((r) => r.rule + ':' + (r.arg || '') + ':' + (r.limit || ''));
assert.deepStrictEqual(MISSION_MODES, ['guided', 'practice', 'challenge']);
for (const level of LEVELS) {
  for (const lang of ['zh', 'en']) {
    // Guided is the original starter, unchanged.
    assert.strictEqual(missionStarter(level, 'guided', lang, []), level.starter.cpp[lang]);
    for (const mode of ['practice', 'challenge']) {
      const src = missionStarter(level, mode, lang, ruleTexts(level.id));
      assert.doesNotThrow(() => compile(src), `level ${level.id} ${mode} ${lang} does not compile`);
      // Practice and Challenge never hand over a finished answer.
      assert.notStrictEqual(runProgram(src, level, lang).status, 'success', `level ${level.id} ${mode} ${lang} starter already wins`);
    }
  }
}
// The three levels whose original starter already wins get a real practice version.
for (const id of [4, 5, 8]) {
  const level = LEVELS.find((l) => l.id === id);
  assert.strictEqual(runProgram(level.starter.cpp.en, level, 'en').status, 'success', `level ${id}: guided example still works`);
  assert.ok(LESSONS[id].practice, `level ${id} needs a practice starter`);
}
// The challenge starter lists its rules as comments.
const L5 = LEVELS.find((l) => l.id === 4);
assert.match(missionStarter(L5, 'challenge', 'en', ['use a for loop']), /\/\/ · use a for loop/);

// ---- Challenge rules: reference solutions pass; copy-paste style solutions do not ----
for (const level of LEVELS) {
  const r = runProgram(solutions[level.id], level, 'en');
  assert.strictEqual(r.status, 'success');
  assert.deepStrictEqual(unmetChallengeRules(rulesOf(level.id), r.stats), [], `level ${level.id} solution misses a challenge rule`);
}
const unmetFor = (id, src) => {
  const level = LEVELS.find((l) => l.id === id);
  const r = runProgram(src, level, 'en');
  assert.strictEqual(r.status, 'success', r.message);
  return unmetChallengeRules(rulesOf(id), r.stats).map((u) => u.rule + ':' + (u.arg || ''));
};
const inMain = (body) => 'int main() {\n' + body + '\n  return 0;\n}';
// Level 5 (for): nine moveForward lines reach the flag but miss the point.
assert.deepStrictEqual(unmetFor(4, inMain('  moveForward();\n'.repeat(9))), ['uses:For', 'maxCalls:moveForward']);
// Level 3 (comments): no comment at all.
assert.deepStrictEqual(unmetFor(3, inMain('  moveForward();\n  pickUp();\n  moveForward();\n  moveForward();')), ['minComments:']);
// Level 10 (parameters): the same path written out in main(), with no function.
const L10 = LEVELS.find((l) => l.id === 10);
let dir = L10.start.dir;
const unrolled = runProgram(solutions[10], L10, 'en').actionLog.map((act) => {
  if (act.type === 'pickup') return '  pickUp();';
  if (act.type === 'move') return '  moveForward();';
  const right = act.dir === (dir + 1) % 4;
  dir = act.dir;
  return right ? '  turnRight();' : '  turnLeft();';
});
assert.deepStrictEqual(unmetFor(10, inMain(unrolled.join('\n'))), ['minParamFunctions:']);
// Rules read the parsed code: a "for" inside a comment does not count.
assert.deepStrictEqual(unmetFor(4, inMain('  // for (int i = 0; i < 9; i++)\n' + '  moveForward();\n'.repeat(9))), ['uses:For', 'maxCalls:moveForward']);
// Missing stats (e.g. a compile error) means the rules are not met, never a crash.
assert.ok(unmetChallengeRules(rulesOf(4), undefined).length > 0);

console.log('lessons tests passed');
