// Self-check for the C++ levels. Run: node tests/cpp.test.js
// (Interpreter details are in tests/interpreter.test.js.)
const assert = require('assert');
const fs = require('fs');
const vm = require('vm');
const path = require('path');
const { runProgram, compile } = require('../js/interpreter.js');
const LEVELS = vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../js/levels.js'), 'utf8') + ';LEVELS');

function runCpp(levelId, cpp) {
  return runProgram(cpp, LEVELS.find((l) => l.id === levelId), 'en').status;
}
const missingLine = (src) => {
  try { compile(src); return null; } catch (e) { return e.key === 'missingSemicolon' ? e.args[0] : 'other:' + e.key; }
};
const inMain = (body) => 'int main() {\n' + body + '\n  return 0;\n}';

// Accepted C++ lines: #include, using namespace std, prototypes, const parameters, brace on its own line.
assert.strictEqual(missingLine('#include <iostream>\nusing namespace std;\nvoid go(int n);\nint main() {\n  for (int i = 0; i < 2; i++) {}\n  return 0;\n}\nvoid go(int n) {}'), null);
assert.strictEqual(missingLine('void walk(const int n, bool b)\n{\n}\nint main() {\n  walk(1, true);\n  return 0;\n}'), null);
assert.strictEqual(missingLine(inMain('  if (isItemHere()) pickUp();')), null);
assert.strictEqual(missingLine('void side() { // comment\n}\nint main() {\n  return 0;\n}'), null);

// Missing semicolons are errors, with the line number of the statement.
assert.strictEqual(missingLine('int main() {\n  moveForward()\n  return 0;\n}'), 2);
assert.strictEqual(missingLine('int main() {\n  moveForward();\n  return 0\n}'), 3);
assert.strictEqual(missingLine('int main() {\n  moveForward() // go\n}'), 2);
assert.strictEqual(missingLine('int main() {\n  int i = 0\n}'), 2);
assert.strictEqual(missingLine(inMain('  for (int i = 0; i < 3; i++)\n    moveForward();')), null);
assert.strictEqual(missingLine(inMain('  if (isWallAhead())\n    turnLeft();\n  else\n    moveForward();')), null);
assert.strictEqual(missingLine('void side()\n{\n}\nint main() {\n  return 0;\n}'), null);
assert.strictEqual(missingLine('/* a comment\n   that ends with words */\nint main() {\n  moveForward();\n  return 0;\n}'), null);
assert.strictEqual(missingLine(inMain('  do {\n    moveForward();\n  } while (!isWallAhead());')), null);
// A condition split over two lines is fine (the old line-based check got this wrong).
assert.strictEqual(missingLine(inMain('  if (isWallAhead() &&\n      isItemHere()) pickUp();')), null);

// Every starter is valid code in the subset, with main(), and not JavaScript.
LEVELS.forEach((l) => ['zh', 'en'].forEach((ui) => {
  const st = l.starter.cpp[ui];
  assert.match(st, /int main\(\) \{/, `level ${l.id} starter has no main()`);
  assert.doesNotMatch(st.replace(/\/\/.*/g, ''), /\bfunction\b|\blet\b/, `level ${l.id} starter is not C++`);
  assert.doesNotThrow(() => compile(st), `level ${l.id} ${ui} starter does not compile`);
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
