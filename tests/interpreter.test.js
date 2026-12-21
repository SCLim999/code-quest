// Interpreter self-check: language rules, safety, limits and execution trace.
// Run: node tests/interpreter.test.js
const assert = require('assert');
const fs = require('fs');
const vm = require('vm');
const path = require('path');
const { runProgram, compile, CqError } = require('../js/interpreter.js');
const { isValidRunResult } = require('../js/engine.js');
const LEVELS = vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../js/levels.js'), 'utf8') + ';LEVELS');

// A big open room so programs can run without hitting walls.
const ROOM = { id: 0, grid: ['#######', '#.....#', '#.*...#', '#.....#', '#######'], start: { x: 1, y: 1, dir: 1 } };
const run = (src, level = ROOM, limits) => runProgram(src, level, 'en', limits);
const inMain = (body) => 'int main() {\n' + body + '\n  return 0;\n}';
// Final value of each variable, read from the trace's variable events.
function vars(body) {
  const r = run(inMain(body));
  assert.notStrictEqual(r.status, 'error', r.message);
  const out = {};
  for (const ev of r.trace) if (ev.t === 'var') out[ev.name] = ev.value;
  return out;
}
// The error key a program fails with (compile time or run time).
function errKey(src) {
  try { compile(src); } catch (e) { assert.ok(e instanceof CqError, String(e)); return e.key; }
  const r = run(src);
  return r.status === 'error' || r.status === 'looped' ? r.message : null;
}
const fails = (src, key, line) => {
  let err = null;
  try { compile(src); } catch (e) { err = e; }
  assert.ok(err, `expected ${key} for:\n${src}`);
  assert.strictEqual(err.key, key, `got ${err.key} (${err.args}) for:\n${src}`);
  if (line) assert.strictEqual(err.line, line);
};

// ---- Integer and boolean semantics follow C++ ----
let v = vars('  int a = 7 / 2;\n  int b = -7 / 2;\n  int c = -7 % 2;\n  int d = 2147483647;\n  d++;\n  int e = 3 * 4 - 10 / 3 % 2;');
assert.deepStrictEqual([v.a, v.b, v.c, v.d, v.e], [3, -3, -1, -2147483648, 11]);
v = vars('  bool b = 5;\n  int x = true;\n  int y = true + 1;\n  bool z = !0;\n  bool w = 3 > 2 && 2 >= 2;');
assert.deepStrictEqual([v.b, v.x, v.y, v.z, v.w], [true, 1, 2, true, true]);
v = vars('  int n = 10;\n  n += 5;\n  n -= 3;\n  n *= 2;\n  n /= 5;\n  n %= 3;');
assert.strictEqual(v.n, 1); // 10+5=15, 12, 24, 4, 1
// && and || stop early, so the division by zero never runs.
v = vars('  bool s = false && (1 / 0 == 0);\n  bool t = true || (1 / 0 == 0);');
assert.deepStrictEqual([v.s, v.t], [false, true]);
assert.match(run(inMain('  int z = 0;\n  int q = 1 / z;')).message, /Division by zero/);
fails('int main() {\n  int x = 1.5;\n}', 'floatNumber', 2);
fails('int main() {\n  int x = 3000000000;\n}', 'numberTooBig', 2);
fails('int main() {\n  bool b = true;\n  b++;\n}', 'boolArith', 3);

// ---- Declarations and scope ----
fails(inMain('  x = 1;'), 'unknownName', 2);
fails(inMain('  int x = 1;\n  int x = 2;'), 'redeclared', 3);
v = vars('  int x = 1;\n  {\n    int x = 2;\n    x = 5;\n  }\n  int y = x;');
assert.strictEqual(v.y, 1); // inner x shadows outer x
fails(inMain('  for (int i = 0; i < 2; i++) {}\n  i = 3;'), 'unknownName', 3);
assert.match(run(inMain('  int k;\n  int m = k + 1;')).message, /used before it had a value/);
fails(inMain('  const int k = 1;\n  k = 2;'), 'constAssign', 3);
fails('int main() {\n  int void_ok = 1;\n  void v;\n}', 'voidVar', 3);
fails('int count = 0;\nint main() {\n  return 0;\n}', 'globalVar', 1);
fails('moveForward();\nint main() {\n  return 0;\n}', 'outsideFunction', 1);

// ---- Functions ----
const twice = 'int twice(int n) {\n  return n * 2;\n}\n';
assert.strictEqual(run(twice + inMain('  int r = twice(21);')).trace.filter((e) => e.t === 'var' && e.name === 'r')[0].value, 42);
fails(twice + inMain('  int r = twice();'), 'argCount', 5);
fails(twice + inMain('  int r = twice(1, 2);'), 'argCount', 5);
fails('void side() {\n}\n' + inMain('  int r = side();'), 'voidValue', 4);
fails(inMain('  moveForward(1);'), 'argCount', 2);
fails(inMain('  side();') + '\nvoid side() {\n}', 'notDeclaredYet', 2);
assert.strictEqual(errKey('void side();\n' + inMain('  side();') + '\nvoid side() {\n}'), null); // prototype first is fine
fails('void side(int n);\n' + inMain('  side(1);') + '\nvoid side(bool n) {\n}', 'protoMismatch');
fails('void side();\n' + inMain('  side();'), 'noDefinition');
fails('void moveForward() {\n}\n' + inMain(''), 'builtinRedefine', 1);
fails('void f() {\n  return 1;\n}\n' + inMain(''), 'returnValueInVoid', 2);
fails('int f() {\n  return;\n}\n' + inMain(''), 'returnMissingValue', 2);
assert.match(run('int f() {\n  moveForward();\n}\n' + inMain('  int x = f();')).message, /ended without returning/);
fails(inMain('  moveForward;'), 'needCall', 2);
fails(inMain('  int n = 1;\n  n();'), 'notFunction', 3);
fails('void main() {\n}', 'mainType');
fails('void go() {\n}', 'noMain');
fails(inMain('  break;'), 'breakOutside', 2);
// Parameters are copies: changing n inside does not change the caller's variable.
v = run('void bump(int n) {\n  n = 99;\n}\n' + inMain('  int a = 1;\n  bump(a);\n  int b = a;'));
assert.strictEqual(v.trace.filter((e) => e.t === 'var' && e.name === 'b')[0].value, 1);
// Recursion works and is limited.
assert.strictEqual(run('int f(int n) {\n  if (n == 0) return 0;\n  return 1 + f(n - 1);\n}\n' + inMain('  int r = f(10);')).status, 'incomplete');
assert.match(run('void f() {\n  f();\n}\n' + inMain('  f();')).message, /nested too deeply/);

// ---- Control flow ----
v = vars('  int s = 0;\n  for (int i = 0; i < 10; i++) {\n    if (i == 3) continue;\n    if (i == 6) break;\n    s += i;\n  }');
assert.strictEqual(v.s, 0 + 1 + 2 + 4 + 5);
v = vars('  int n = 0;\n  do {\n    n++;\n  } while (n < 0);');
assert.strictEqual(v.n, 1); // do-while runs at least once
v = vars('  int n = 0;\n  while (n < 3) n++;\n  bool odd = n % 2 == 1;\n  int pick = 0;\n  if (odd) pick = 1; else pick = 2;');
assert.deepStrictEqual([v.n, v.odd, v.pick], [3, true, 1]);

// ---- Unsupported C++ is rejected with a message, never run ----
for (const [src, key] of [
  ['class A {\n};', 'unsupported'], [inMain('  double d = 1;'), 'unsupported'], [inMain('  int a[3];'), 'unsupported'],
  [inMain('  int* p;'), 'unsupported'], [inMain('  int x = 1 ? 2 : 3;'), 'unsupported'], [inMain('  std::cout;'), 'unsupported'],
  [inMain('  cout << 1;'), 'noConsole'], [inMain('  auto x = 1;'), 'unsupported'], ['#define N 3\n' + inMain(''), 'unsupported'],
  ['using namespace foo;\n' + inMain(''), 'unsupported'], [inMain('  int s = "hi";'), 'unsupported'], [inMain('  switch (1) {}'), 'unsupported'],
  [inMain('  moveForward()；'), 'fullWidth'], [inMain('  TurnRight();'), 'caseHint'], [inMain('  While (true) {}'), 'caseHint'],
  ['Int main() {\n  return 0;\n}', 'caseHint'], [inMain('  else moveForward();'), 'elseWithoutIf'],
]) fails(src, key);
// Browser and JavaScript features are simply unknown names: nothing outside the robot commands exists.
for (const name of ['fetch(1)', 'eval(1)', 'postMessage(1)', 'importScripts(1)', 'Function(1)', 'constructor(1)', 'globalThis(1)', 'localStorage(1)', 'alert(1)', 'toString(1)', '__proto__(1)', 'hasOwnProperty(1)']) {
  fails(inMain('  ' + name + ';'), 'unknownName');
}
fails(inMain('  self.postMessage(1);'), 'unsupported'); // '.' does not exist in the subset
fails(inMain('  this;'), 'unsupported');
const interpSrc = fs.readFileSync(path.join(__dirname, '../js/interpreter.js'), 'utf8');
assert.doesNotMatch(interpSrc, /new Function|\beval\s*\(|setTimeout|importScripts/, 'interpreter must not evaluate code');
const workerSrc = fs.readFileSync(path.join(__dirname, '../js/js-worker.js'), 'utf8');
assert.doesNotMatch(workerSrc, /new Function|\beval\s*\(/, 'worker must not evaluate student code');

// ---- Limits ----
assert.strictEqual(run(inMain('  while (true) {}')).status, 'looped');
assert.strictEqual(run(inMain('  for (;;) {}')).status, 'looped');
assert.strictEqual(run(inMain('  while (true) turnLeft();')).status, 'looped'); // robot step limit
assert.strictEqual(run(inMain('  int n = 0;\n  while (n < 50) n++;'), ROOM, { maxInstructions: 20 }).status, 'looped');
fails('int main() {\n' + '  ;\n'.repeat(10000) + '}', 'tooLong');
// A short trace limit cuts the trace but never the robot's moves.
let r = run(inMain('  for (int i = 0; i < 4; i++) moveForward();'), ROOM, { maxTrace: 5 });
assert.strictEqual(r.trace.length, 5);
assert.strictEqual(r.truncated, true);
assert.strictEqual(r.actionLog.length, 4);

// ---- Source locations ----
assert.strictEqual(compileErr(inMain('  moveForward(;')).line, 2);
assert.strictEqual(compileErr(inMain('  moveForward(;')).col, 15);
function compileErr(src) { try { compile(src); } catch (e) { return e; } return null; }
r = run(inMain('  moveForward();\n  turnRight();\n  moveForward();\n  moveForward();\n  moveForward();\n  moveForward();'));
assert.strictEqual(r.status, 'crashed');
assert.strictEqual(r.errorLine, 6); // the moveForward() that hit the wall
assert.strictEqual(r.actionLog[r.actionLog.length - 1].type, 'crash');
assert.strictEqual(r.actionLog[r.actionLog.length - 1].line, 6);

// ---- Execution trace: real events, in order, matching the simulation ----
r = run(inMain('  for (int i = 0; i < 3; i++) {\n    moveForward();\n  }'));
const iValues = r.trace.filter((e) => e.t === 'var' && e.name === 'i').map((e) => e.value);
assert.deepStrictEqual(iValues, [0, 1, 2, 3]);
const conds = r.trace.filter((e) => e.t === 'cond').map((e) => [e.vars.i, e.result]);
assert.deepStrictEqual(conds, [[0, true], [1, true], [2, true], [3, false]]);
const robotEvents = r.trace.filter((e) => e.t === 'robot');
assert.strictEqual(robotEvents.length, r.actionLog.length);
robotEvents.forEach((e, k) => {
  assert.strictEqual(e.line, 3);
  assert.deepStrictEqual(e.robot, { x: r.actionLog[k].x, y: r.actionLog[k].y, dir: r.actionLog[k].dir });
});
assert.deepStrictEqual(r.trace.filter((e) => e.t === 'stmt').map((e) => e.line), [2, 3, 3, 3, 5]);
assert.strictEqual(r.trace[r.trace.length - 1].t, 'end');
// Calls and returns, with parameter values and the function each event ran in.
r = run('void walk(int n) {\n  for (int i = 0; i < n; i++) moveForward();\n}\n' + inMain('  walk(2);'));
const call = r.trace.find((e) => e.t === 'call' && e.name === 'walk');
assert.deepStrictEqual([call.line, call.args], [5, { n: 2 }]);
assert.ok(r.trace.find((e) => e.t === 'return' && e.name === 'walk'));
assert.ok(r.trace.filter((e) => e.t === 'robot').every((e) => e.fn === 'walk'));
// Condition events report what the robot sensed at that moment.
r = run(inMain('  while (!isWallAhead()) moveForward();'));
const whileConds = r.trace.filter((e) => e.t === 'cond').map((e) => e.result);
assert.deepStrictEqual(whileConds, [true, true, true, true, false]);
// Every event's line exists in the student's source.
const lineCount = inMain('  while (!isWallAhead()) moveForward();').split('\n').length;
assert.ok(r.trace.every((e) => e.line >= 0 && e.line <= lineCount));

// ---- Gem pickup and wall crash, through the interpreter ----
assert.strictEqual(run(inMain('  turnRight();\n  moveForward();\n  turnLeft();\n  moveForward();\n  pickUp();')).actionLog.at(-1).type, 'pickup');
assert.match(run(inMain('  pickUp();')).message, /nothing to pick up/);

// ---- The page only accepts well-formed results that stay on the map ----
const L1 = LEVELS[0];
const good = { kind: 'result', ...runProgram(inMain('  moveForward();'), L1, 'en') };
assert.ok(isValidRunResult(good, L1));
assert.ok(!isValidRunResult({ ...good, status: 'won' }, L1));
assert.ok(!isValidRunResult({ ...good, actionLog: [{ type: 'move', x: 99, y: 0, dir: 1 }] }, L1));
assert.ok(!isValidRunResult({ ...good, actionLog: [{ type: 'teleport', x: 1, y: 1, dir: 1 }] }, L1));
assert.ok(!isValidRunResult({ kind: 'result', status: 'success' }, L1));
assert.ok(!isValidRunResult(null, L1));

// ---- Messages exist in both languages ----
const zh = runProgram(inMain('  moveForward()'), L1, 'zh').message;
assert.match(zh, /第 2 行末尾缺少分号/);
const { CQ_MESSAGES } = require('../js/interpreter.js');
assert.deepStrictEqual(Object.keys(CQ_MESSAGES.zh).sort(), Object.keys(CQ_MESSAGES.en).sort());

console.log('interpreter tests passed');
