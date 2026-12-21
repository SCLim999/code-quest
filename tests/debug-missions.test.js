// Debugging missions self-check. Run: node tests/debug-missions.test.js
const assert = require('assert');
const { runProgram, compile } = require('../js/interpreter.js');
const { DEBUG_MISSIONS, debugMissionById, debugMissionLevel } = require('../js/debug-missions.js');
const { unmetChallengeRules } = require('../js/lessons.js');
const { LEVELS } = require('./solutions.js');

const both = (f) => assert.ok(f && typeof f.zh === 'string' && f.zh && typeof f.en === 'string' && f.en, 'needs zh and en');
const run = (m, src) => runProgram(src, debugMissionLevel(m.id), 'en');
const passes = (m, src) => {
  const r = run(m, src);
  return r.status === 'success' && unmetChallengeRules(m.rules, r.stats).length === 0;
};

// ---- Ids: D01..D10, their own namespace, never a level id ----
assert.deepStrictEqual(DEBUG_MISSIONS.map((m) => m.id), ['D01', 'D02', 'D03', 'D04', 'D05', 'D06', 'D07', 'D08', 'D09', 'D10']);
const levelIds = new Set(LEVELS.map((l) => l.id));
for (const m of DEBUG_MISSIONS) assert.ok(!levelIds.has(m.id) && typeof m.id === 'string');
assert.strictEqual(debugMissionById('D99'), null);
assert.strictEqual(debugMissionLevel('D99'), null);
assert.strictEqual(debugMissionLevel(1), null);

// ---- Content is complete and bilingual ----
for (const m of DEBUG_MISSIONS) {
  assert.ok(levelIds.has(m.prereq), `${m.id}: prerequisite ${m.prereq} is not a level id`);
  [m.title, m.concept, m.objective, m.expected, m.explain, ...m.hints, ...m.cause.options].forEach(both);
  assert.strictEqual(m.hints.length, 3, `${m.id}: three hints`);
  assert.ok(Number.isInteger(m.cause.answer) && m.cause.options[m.cause.answer]);
  // A real map: exactly one flag, the robot starts on floor inside it.
  assert.strictEqual(m.grid.join('').split('G').length - 1, 1, `${m.id}: one flag`);
  assert.ok(m.grid.every((row) => row.length === m.grid[0].length), `${m.id}: rectangular map`);
  assert.notStrictEqual(m.grid[m.start.y][m.start.x], '#');
}

// ---- Broken code fails exactly the way the mission says; the reference fix passes ----
for (const m of DEBUG_MISSIONS) {
  const broken = run(m, m.broken);
  assert.notStrictEqual(broken.status, 'success', `${m.id}: broken code already works`);
  assert.strictEqual(broken.reason, m.brokenReason, `${m.id}: broken code fails with ${broken.reason}`);
  assert.ok(passes(m, m.solution), `${m.id}: reference solution does not pass`);
  // The fix is small: a debugging mission, not a rewrite.
  // Lines added or removed (by content, so an inserted line does not shift the rest).
  const sol = m.solution.split('\n'), bro = m.broken.split('\n');
  const diff = Math.max(sol.filter((l) => !bro.includes(l)).length, bro.filter((l) => !sol.includes(l)).length);
  assert.ok(m.solution !== m.broken && diff <= 3, `${m.id}: solution changes ${diff} lines`);
}

// ---- Other valid fixes are accepted ----
const alt = {
  D01: 'int main() {\n  moveForward(); moveForward(); moveForward();\n  return 0;\n}',
  D03: 'int main() {\n  moveForward();\n  turnRight();\n  turnRight();\n  turnRight();\n  moveForward();\n  moveForward();\n  return 0;\n}',
  D04: 'int main() {\n  while (isWallAhead() == false) {\n    moveForward();\n  }\n  return 0;\n}',
  D05: 'int main() {\n  for (int i = 1; i <= 5; i++) {\n    moveForward();\n  }\n  return 0;\n}',
  D06: 'int main() {\n  for (int i = 0; i < 3; i++) {\n    pickUp();\n    moveForward();\n  }\n  moveForward();\n  return 0;\n}',
  D08: 'int main() {\n  bool flagOnLeft = false;\n  moveForward();\n  moveForward();\n  if (flagOnLeft) {\n    turnRight();\n  } else {\n    turnLeft();\n  }\n  moveForward();\n  return 0;\n}',
  D10: 'void walk(int n) {\n  int i = 0;\n  while (i < n) {\n    moveForward();\n    i++;\n  }\n}\n\nint main() {\n  walk(3);\n  turnRight();\n  walk(2);\n  return 0;\n}',
};
for (const [id, src] of Object.entries(alt)) assert.ok(passes(debugMissionById(id), src), `${id}: valid alternative rejected`);

// ---- Fixes that dodge the idea being practised are not accepted ----
const dodge = {
  D04: 'int main() {\n  moveForward();\n  moveForward();\n  moveForward();\n  moveForward();\n  return 0;\n}',
  D05: 'int main() {\n' + '  moveForward();\n'.repeat(5) + '  return 0;\n}',
  D06: 'int main() {\n  pickUp();\n  moveForward();\n  pickUp();\n  moveForward();\n  pickUp();\n  moveForward();\n  moveForward();\n  return 0;\n}',
  D07: 'int main() {\n  moveForward();\n  pickUp();\n  moveForward();\n  moveForward();\n  pickUp();\n  moveForward();\n  moveForward();\n  return 0;\n}',
  D08: 'int main() {\n  moveForward();\n  moveForward();\n  turnLeft();\n  moveForward();\n  return 0;\n}',
  D09: 'int main() {\n  moveForward();\n  moveForward();\n  moveForward();\n  moveForward();\n  return 0;\n}',
  D10: 'void walkThree() {\n  moveForward();\n  moveForward();\n  moveForward();\n}\n\nint main() {\n  walkThree();\n  turnRight();\n  moveForward();\n  moveForward();\n  return 0;\n}',
};
for (const [id, src] of Object.entries(dodge)) {
  const m = debugMissionById(id);
  assert.strictEqual(run(m, src).status, 'success', `${id}: dodge test should reach the flag`);
  assert.ok(!passes(m, src), `${id}: a fix without the required idea was accepted`);
}

// ---- Missions run only on their own map, never a level's ----
for (const m of DEBUG_MISSIONS) {
  const lvl = LEVELS.find((l) => l.id === m.prereq);
  assert.notDeepStrictEqual(JSON.parse(JSON.stringify(m.grid)), JSON.parse(JSON.stringify(lvl.grid)), `${m.id} reuses level ${m.prereq}'s map`);
}

// ---- Every broken program at least compiles far enough to report a line, or runs ----
for (const m of DEBUG_MISSIONS) {
  const r = run(m, m.broken);
  if (r.status === 'error' && r.stats == null) assert.ok(r.errorLine > 0, `${m.id}: compile error without a line`);
  else assert.doesNotThrow(() => compile(m.broken));
}

console.log('debug missions tests passed');
