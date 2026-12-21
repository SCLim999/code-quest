// Self-check for the C++-style mode. Run: node tests/cpp.test.js
const assert = require('assert');
const fs = require('fs');
const vm = require('vm');
const path = require('path');
const { cppToJs, jsStarterToCpp } = require('../js/cpp.js');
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

// Translator basics; line count must not change so error line numbers match.
const src = '#include <iostream>\nusing namespace std;\nvoid go(int n);\nint main() {\n  for (int i = 0; i < 2; i++) {}\n  return 0;\n}';
const js = cppToJs(src);
assert.strictEqual(js.split('\n').length, src.split('\n').length + 1); // + the main(); call
assert.match(js, /function main\(\) \{/);
assert.match(js, /for \(let i = 0;/);
assert.doesNotMatch(js, /#include|using namespace|void go/);
assert.match(cppToJs('void walk(const int n, bool b)\n{'), /^function walk\(n, b\)\n\{$/);
assert.strictEqual(cppToJs('if (isItemHere()) pickUp();'), 'if (isItemHere()) pickUp();');

// Every derived C++ starter must translate to valid JS.
LEVELS.forEach((l) => {
  ['zh', 'en'].forEach((ui) => new Function(cppToJs(jsStarterToCpp(l.starter.javascript[ui]))));
});
assert.match(jsStarterToCpp('function f(n) {\nfor (let i = 0; i < n; i++) {}'), /void f\(int n\) \{\nfor \(int i = 0;/);

// Real C++-style solutions clear real levels.
assert.strictEqual(runCpp(4, 'for (int i = 0; i < 9; i++) {\n  moveForward();\n}'), 'success');
assert.strictEqual(runCpp(6, 'while (!isWallAhead()) moveForward();\nturnRight();\nwhile (!isWallAhead()) moveForward();'), 'success');
assert.strictEqual(runCpp(8, jsStarterToCpp(LEVELS[7].starter.javascript.en)), 'success');
assert.strictEqual(runCpp(10, `#include <iostream>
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
}`), 'success');

console.log('cpp tests passed');
