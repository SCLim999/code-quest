// Robot moods and feedback self-check. Run: node tests/robot-personality.test.js
const assert = require('assert');
const fs = require('fs');
const vm = require('vm');
const path = require('path');
const { runProgram } = require('../js/interpreter.js');
const { ROBOT_MOODS, moodForStep, robotFeedback, FEEDBACK_KEYS } = require('../js/robot-personality.js');
const { buildSteps } = require('../js/playback.js');
const { solutions, LEVELS } = require('./solutions.js');

// i18n.js is a browser script: load it in a context and read its dictionaries.
const ctx = { localStorage: { getItem: () => null, setItem() {} }, navigator: { language: 'en' }, document: { documentElement: {} } };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../js/i18n.js'), 'utf8') + ';this.I18N = UI_STRINGS;', ctx);
const I18N = ctx.I18N;

const level = (id) => LEVELS.find((l) => l.id === id);
const inMain = (body) => 'int main() {\n' + body + '\n  return 0;\n}';
const fb = (id, src, extra) => {
  const r = runProgram(src, level(id), 'en');
  return { r, f: robotFeedback(r, level(id), extra) };
};
const keys = (f) => f.lines.map((l) => l.kind + ':' + l.key);

// ---- Every key and label exists in both languages and renders to text ----
for (const lang of ['zh', 'en']) {
  for (const k of FEEDBACK_KEYS) {
    const v = I18N[lang][k];
    assert.ok(v, `${lang}.${k} missing`);
    const text = typeof v === 'function' ? v(3, 'x') : v;
    assert.ok(typeof text === 'string' && text.length > 5, `${lang}.${k}`);
  }
  for (const k of ['confirmed', 'possible', 'tip']) assert.ok(I18N[lang].fbKind[k]);
  for (const m of ROBOT_MOODS) assert.ok(I18N[lang].moodNames[m], `${lang} mood ${m}`);
  for (const k of ['motionOn', 'motionOff', 'motionLabel', 'fbHeading']) assert.ok(I18N[lang][k]);
}

// ---- Success ----
for (const l of LEVELS) {
  const { f } = fb(l.id, solutions[l.id]);
  assert.strictEqual(f.mood, 'victory');
  assert.strictEqual(f.lines[0].key, 'fbSuccess');
}
// The loop count it reports is the real count: level 5 loops 9 times.
assert.deepStrictEqual(fb(4, solutions[4]).f.lines[1], { kind: 'confirmed', key: 'fbSuccessLoop', args: [9] });
// A lesson example is never called a completed mission.
assert.strictEqual(fb(1, solutions[1], { demo: true }).f.lines[0].key, 'fbDemoDone');
// Reached the flag but a challenge rule is unmet: confused, not victory.
assert.strictEqual(fb(4, solutions[4], { unmet: [{ rule: 'uses', arg: 'For' }] }).f.mood, 'confused');

// ---- Wall: confirmed line number, possible causes depend on whether a loop ran ----
{
  const { r, f } = fb(4, inMain('  for (int i = 0; i <= 9; i++) {\n    moveForward();\n  }'));
  assert.strictEqual(r.status, 'crashed');
  assert.strictEqual(f.mood, 'error');
  assert.deepStrictEqual(f.lines[0], { kind: 'confirmed', key: 'fbHitWall', args: [3] });
  assert.deepStrictEqual(keys(f).slice(1), ['possible:fbMaybeLoopCount', 'possible:fbMaybeDirection']);
}
assert.deepStrictEqual(keys(fb(1, inMain('  moveForward();\n'.repeat(4))).f).slice(1), ['possible:fbMaybeStepCount', 'possible:fbMaybeDirection']);

// ---- Not at the flag: the distance is measured, not guessed ----
{
  const { f } = fb(1, inMain('  moveForward();'));
  assert.strictEqual(f.mood, 'confused');
  assert.deepStrictEqual(f.lines[0], { kind: 'confirmed', key: 'fbNotAtGoal', args: [2] });
}

// ---- Gems left: "never ran pickUp" is only said when it is true ----
assert.deepStrictEqual(keys(fb(3, inMain('  moveForward();\n  moveForward();\n  moveForward();')).f), ['confirmed:fbItemsLeft', 'confirmed:fbNoPickUp']);
assert.deepStrictEqual(fb(3, inMain('  moveForward();\n  moveForward();\n  moveForward();')).f.lines[0].args, [1]);

// ---- pickUp on an empty cell; with a loop, suspect the braces ----
assert.deepStrictEqual(keys(fb(1, inMain('  pickUp();')).f), ['confirmed:fbNothingHere', 'possible:fbMaybeMoveFirst']);
assert.deepStrictEqual(fb(1, inMain('  pickUp();')).f.lines[0].args, [2]);
assert.deepStrictEqual(
  keys(fb(5, inMain('  for (int i = 0; i < 5; i++)\n    pickUp();\n    moveForward();')).f),
  ['confirmed:fbNothingHere', 'possible:fbMaybeBraces'],
);

// ---- Endless loop and the page's timeout ----
assert.deepStrictEqual(keys(fb(1, inMain('  while (true) { turnLeft(); }')).f), ['confirmed:fbTooMany', 'possible:fbMaybeEndless']);
assert.deepStrictEqual(keys(robotFeedback({}, level(1), { timeout: true })), ['confirmed:fbTimeout', 'possible:fbMaybeEndless']);

// ---- Compile errors map to a specific tip; unknown errors still get one ----
const compileTip = (src) => keys(fb(1, src).f)[1];
assert.strictEqual(compileTip('int main() {\n  moveForward()\n  return 0;\n}'), 'possible:fbMaybeSemicolon');
assert.strictEqual(compileTip(inMain('  MoveForward();')), 'tip:fbCase');
assert.strictEqual(compileTip(inMain('  jump();')), 'possible:fbMaybeSpelling');
assert.strictEqual(compileTip(inMain('  walk();') + '\nvoid walk() { moveForward(); }'), 'tip:fbOrder');
assert.strictEqual(compileTip(inMain('  moveForward();\uFF1B')), 'tip:fbFullWidth');
assert.strictEqual(compileTip(inMain('  double d = 1;')), 'tip:fbSubset');
assert.strictEqual(fb(1, inMain('  MoveForward();')).f.lines[0].key, 'fbCantRun');
assert.strictEqual(keys(robotFeedback({ status: 'error', reason: 'somethingNew', errorLine: 0 }, level(1))).join(), 'tip:fbReadMessage');
// Every error the interpreter can name leads to at least one line, never an empty box.
for (const src of ['int main() {', 'int main() { int x; x = x + 1; return 0; }', inMain('  int a = 1 / 0;')]) {
  assert.ok(fb(1, src).f.lines.length >= 1);
}

// ---- Feedback never claims a cause as certain unless it was observed ----
// Lines that guess are always 'possible' or 'tip'; 'confirmed' keys come from this fixed list.
const CONFIRMED = new Set(['fbTimeout', 'fbReachedButRules', 'fbSuccess', 'fbDemoDone', 'fbSuccessLoop', 'fbSuccessFunctions', 'fbSuccessSteps',
  'fbHitWall', 'fbItemsLeft', 'fbNoPickUp', 'fbNotAtGoal', 'fbNothingHere', 'fbTooMany', 'fbCantRun']);
const samples = [solutions[4], inMain('  pickUp();'), inMain('  moveForward();'), inMain('  MoveForward();'), inMain('  moveForward();\n'.repeat(4)), 'int main() {'];
for (const src of samples) for (const l of fb(1, src).f.lines) if (l.kind === 'confirmed') assert.ok(CONFIRMED.has(l.key), l.key);

// ---- Moods during playback ----
{
  const r = runProgram(solutions[9], level(9), 'en');
  const moods = new Set(buildSteps(r).map(moodForStep).filter(Boolean));
  for (const m of ['thinking', 'working', 'happy']) assert.ok(moods.has(m), `playback mood ${m}`);
  for (const m of moods) assert.ok(ROBOT_MOODS.includes(m));
  const crash = runProgram(inMain('  moveForward();\n'.repeat(4)), level(1), 'en');
  assert.ok(buildSteps(crash).map(moodForStep).includes('error'));
}

console.log('robot personality tests passed');
