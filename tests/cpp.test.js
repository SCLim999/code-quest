// Self-check for the C++ mode. Run: node tests/cpp.test.js
const assert = require('assert');
const fs = require('fs');
const vm = require('vm');
const path = require('path');
const { cppToJs } = require('../js/cpp.js');
const { createRunState, createApi, finalizeRun } = require('../js/engine.js');
const LEVELS = vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../js/levels.js'), 'utf8') + ';LEVELS');

function runCpp(levelId, cpp) {
  const level = LEVELS.find((l) => l.id === levelId);
  const state = createRunState(level);
  const api = createApi(state, level.maxSteps || 400, 'en');
  const names = Object.keys(api);
  new Function(...names, cppToJs(cpp))(...names.map((n) => api[n]));
  finalizeRun(state, 'en');
  return state.status;
}
const missingLine = (src) => {
  try { cppToJs(src); return null; } catch (e) { return e.cppLine; }
};

// Translator basics; line count must not change so error line numbers match.
const src = '#include <iostream>\nusing namespace std;\nvoid go(int n);\nint main() {\n  for (int i = 0; i < 2; i++) {}\n  return 0;\n}';
const js = cppToJs(src);
assert.strictEqual(js.split('\n').length, src.split('\n').length + 1); // + the main(); call
assert.match(js, /function main\(\) \{/);
assert.match(js, /for \(let i = 0;/);
assert.doesNotMatch(js, /#include|using namespace|void go/);
assert.match(cppToJs('void walk(const int n, bool b)\n{'), /^function walk\(n, b\)\n\{$/);
assert.strictEqual(cppToJs('if (isItemHere()) pickUp();'), 'if (isItemHere()) pickUp();');
assert.match(cppToJs('void side() { // comment\n}'), /^function side\(\) \{/);

// Missing semicolons are errors, with the right line number.
assert.strictEqual(missingLine('int main() {\n  moveForward()\n  return 0;\n}'), 2);
assert.strictEqual(missingLine('int main() {\n  moveForward();\n  return 0\n}'), 3);
assert.strictEqual(missingLine('moveForward() // go'), 1);
assert.strictEqual(missingLine('int i = 0\n'), 1);
assert.strictEqual(missingLine('for (int i = 0; i < 3; i++)\n  moveForward();'), null);
assert.strictEqual(missingLine('if (isWallAhead())\n  turnLeft();\nelse\n  moveForward();'), null);
assert.strictEqual(missingLine('void side()\n{\n}'), null);
assert.strictEqual(missingLine('/* a comment\n   that ends with words */\nmoveForward();'), null);
assert.strictEqual(missingLine('do {\n  moveForward();\n} while (!isWallAhead());'), null);

// Every starter is real C++-style code that translates.
LEVELS.forEach((l) => ['zh', 'en'].forEach((ui) => {
  const s = l.starter.cpp[ui];
  assert.match(s, /int main\(\) \{/, `level ${l.id} starter has no main()`);
  assert.doesNotMatch(s.replace(/\/\/.*/g, ''), /\bfunction\b|\blet\b/, `level ${l.id} starter is not C++`);
  new Function(cppToJs(s));
}));

// Every level can be cleared with the C++ idea it teaches. Keyed by level id (ids stay with their maps).
const solutions = {
  1: 'int main() {\n  moveForward();\n  moveForward();\n  moveForward();\n  return 0;\n}',
  2: 'int main() {\n  moveForward();\n  moveForward();\n  turnRight();\n  moveForward();\n  moveForward();\n  return 0;\n}',
  3: '/* level 3 */\nint main() {\n  moveForward();  // to the gem\n  pickUp();\n  moveForward();\n  moveForward();\n  return 0;\n}',
  4: 'int main() {\n  for (int i = 0; i < 9; i++) {\n    moveForward();\n  }\n  return 0;\n}',
  5: 'int main() {\n  for (int i = 0; i < 5; i++) {\n    pickUp();\n    moveForward();\n  }\n  moveForward();\n  return 0;\n}',
  6: 'int main() {\n  while (!isWallAhead()) {\n    moveForward();\n  }\n  turnRight();\n  while (!isWallAhead()) {\n    moveForward();\n  }\n  return 0;\n}',
  7: `int main() {
  bool goRight = true;
  for (int i = 0; i < 4; i++) {
    while (!isWallAhead()) {
      moveForward();
    }
    if (goRight) {
      turnRight();
    } else {
      turnLeft();
    }
    goRight = !goRight;
  }
  return 0;
}`,
  8: LEVELS.find((l) => l.id === 8).starter.cpp.en,
  9: `int main() {
  while (!isWallAhead()) {
    if (isItemHere()) pickUp();
    moveForward();
  }
  if (isItemHere()) pickUp();
  turnRight(); moveForward(); turnRight();
  while (!isWallAhead()) {
    if (isItemHere()) pickUp();
    moveForward();
  }
  if (isItemHere()) pickUp();
  turnLeft(); moveForward(); turnLeft();
  while (!isWallAhead()) {
    if (isItemHere()) pickUp();
    moveForward();
  }
  return 0;
}`,
  10: `#include <iostream>
using namespace std;

void walkAndCollect(int n);

int main() {
  walkAndCollect(4);
  turnRight();
  walkAndCollect(3);
  turnLeft();
  walkAndCollect(2);
  turnRight();
  walkAndCollect(2);
  return 0;
}

void walkAndCollect(int n) {
  for (int i = 0; i < n; i++) {
    if (isItemHere()) pickUp();
    moveForward();
  }
}`,
};
LEVELS.forEach((l) => assert.strictEqual(runCpp(l.id, solutions[l.id]), 'success', `level ${l.id} solution failed`));


// Course order: nothing a level shows or needs may use a C++ feature taught in a later level.
// Patterns match code shapes ("for ("), so English words like "for each" don't count.
// Number = position in LEVELS (play order) where the feature is first taught.
const FEATURES = [
  ['while', /\bwhile\s*\(/, 4],
  ['for', /\bfor\s*\(/, 5],
  ['if', /\bif\s*\(/, 7],
  ['else', /\belse\b|\bif \/ else\b/, 8],
  ['bool variable', /\bbool\s+\w+\s*=/, 8],
  ['own function', /\bvoid\s+\w+\s*\(/, 9],
  ['parameter', /\bvoid\s+\w+\s*\(\s*(?:const\s+)?(?:int|bool)\s+\w+/, 10],
];
LEVELS.forEach((l, i) => {
  const pos = i + 1;
  const texts = { starter: l.starter.cpp.en, hint: l.hint.en, concept: l.concept_text.en, solution: solutions[l.id] };
  for (const [what, text] of Object.entries(texts)) {
    for (const [name, re, taughtAt] of FEATURES) {
      assert.ok(!re.test(text) || taughtAt <= pos, `level ${pos} ${what} uses "${name}", taught only at level ${taughtAt}`);
    }
  }
});

console.log('cpp tests passed');
