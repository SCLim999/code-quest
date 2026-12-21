/*
 * Educational C++ subset: tokenizer → parser → checker → tree-walking interpreter.
 *
 * Student code is never turned into JavaScript. Only the node types below can
 * run, and the only effects reach the outside world through the robot commands
 * of engine.js. Every run also records a trace of real execution events
 * (statements, conditions, variables, calls, robot actions) with positions in
 * the student's own source, for step-by-step playback.
 *
 * Supported: int main(), int/bool/void, const, local variables, integer and
 * boolean literals, + - * / % (C++ integer rules), comparisons, ! && ||,
 * = += -= *= /= %=, ++ --, if/else, while, do-while, for, break, continue,
 * functions with typed parameters, prototypes, return, // and block comments,
 * #include <...> and using namespace std; lines (accepted and ignored).
 * Everything else is rejected with a message, never run.
 */

const CQ_ENGINE = (typeof module !== 'undefined' && typeof createRunState === 'undefined')
  ? require('./engine.js')
  : { createRunState, createApi, finalizeRun, EngineStop, em };

const CQ_LIMITS = {
  maxSource: 20000,        // characters of source code
  maxInstructions: 100000, // statements + condition checks
  maxCallDepth: 200,       // nested function calls
  maxTrace: 5000,          // recorded execution events
};

const CQ_MESSAGES = {
  zh: {
    missingSemicolon: (n) => `第 ${n} 行末尾缺少分号 ;(C++ 的每条语句都要以 ; 结尾)`,
    expected: (want, got) => `这里应该是 ${want},却看到了 ${got}`,
    unexpectedChar: (c) => `看不懂的字符 ${c}`,
    fullWidth: (c) => `${c} 是中文(全角)符号,请切换到英文输入法再输入`,
    unsupported: (what) => `${what} 不在本游戏的「C++ 教学子集」里`,
    noConsole: (w) => `${w} 不在本游戏的「C++ 教学子集」里:机器人没有屏幕,请用 moveForward(); 等指令`,
    floatNumber: '只支持整数(int),不支持小数',
    numberTooBig: '这个数太大了,int 最大是 2147483647',
    outsideFunction: '语句要写在函数里面,例如 int main() { ... } 的大括号之内',
    globalVar: (n) => `变量 ${n} 要在函数里面声明(本游戏不支持全局变量)`,
    voidVar: (n) => `变量 ${n} 不能是 void 类型,请用 int 或 bool`,
    noMain: '程序需要一个 int main() { ... },程序从 main() 开始运行',
    mainType: 'main 要写成 int main()',
    unknownName: (n) => `不认识 ${n}:它没有被声明过,检查一下拼写`,
    caseHint: (n, s) => `不认识 ${n},是想写 ${s} 吗?C++ 区分大小写`,
    notDeclaredYet: (f) => `函数 ${f}() 在这里还没有声明。C++ 要求先声明后使用:把它写在调用它的地方之前,或在前面加一行声明,例如 void ${f}();`,
    redeclared: (n) => `${n} 在这里已经声明过了,不能再声明一次`,
    dupFunction: (f) => `函数 ${f}() 被定义了两次`,
    protoMismatch: (f) => `函数 ${f}() 的声明和定义不一致(返回类型或参数不同)`,
    noDefinition: (f) => `函数 ${f}() 只有声明,没有定义函数体 { ... }`,
    builtinRedefine: (f) => `${f} 是机器人自带的指令,不能再定义一个同名函数`,
    argCount: (f, want, got) => `${f}() 需要 ${want} 个参数,这里给了 ${got} 个`,
    voidValue: (f) => `${f}() 不返回值(void),不能当作一个值来用`,
    needCall: (f) => `要调用 ${f},请写成 ${f}();(别忘了括号)`,
    notAssignable: '只能给变量赋值',
    constAssign: (n) => `${n} 是 const(常量),不能修改`,
    boolArith: (op) => `bool 变量不能用 ${op}`,
    returnValueInVoid: (f) => `${f}() 是 void 函数,return 后面不能带值`,
    returnMissingValue: (f) => `${f}() 需要 return 一个值`,
    breakOutside: (k) => `${k}; 只能写在循环里面`,
    divZero: '除以 0 了!整数不能除以 0',
    uninit: (n) => `变量 ${n} 还没有值就被使用了,请在声明时给它一个初始值,例如 int ${n} = 0;`,
    noReturn: (f) => `函数 ${f}() 结束了,却没有 return 一个值`,
    tooManyInstructions: '程序执行了太多步骤,可能是死循环(循环条件一直为 true?)',
    tooDeep: '函数调用嵌套得太深了,可能是函数一直在调用自己',
    tooLong: '代码太长了',
    atLine: (n, msg) => `第 ${n} 行:${msg}`,
    expectedEnd: (want) => `代码已经结束了,还缺少 ${want}`,
    elseWithoutIf: 'else 前面要先有一个 if (...)',
    notFunction: (n) => `${n} 是变量,不是函数,不能用 ${n}() 调用`,
    words: { name: '一个名字', value: '一个值', type: '类型(int / bool / void)', string: '文字(字符串 "...")', char: '字符 \'c\'', pointer: '指针 *' },
  },
  en: {
    missingSemicolon: (n) => `Line ${n} is missing a semicolon ; at the end (every C++ statement ends with ;)`,
    expected: (want, got) => `Expected ${want} here but found ${got}`,
    unexpectedChar: (c) => `Unexpected character ${c}`,
    fullWidth: (c) => `${c} is a full-width (Chinese) symbol — switch your keyboard to English input`,
    unsupported: (what) => `${what} is not part of this game's Educational C++ Subset`,
    noConsole: (w) => `${w} is not part of this game's Educational C++ Subset: the robot has no screen — use commands like moveForward();`,
    floatNumber: 'Only whole numbers (int) are supported, not decimals',
    numberTooBig: 'This number is too big — the largest int is 2147483647',
    outsideFunction: 'Statements must go inside a function, e.g. inside the braces of int main() { ... }',
    globalVar: (n) => `Declare variable ${n} inside a function (global variables aren't supported here)`,
    voidVar: (n) => `Variable ${n} can't have type void — use int or bool`,
    noMain: 'The program needs an int main() { ... } — that is where it starts',
    mainType: 'Write main as int main()',
    unknownName: (n) => `Unknown name ${n}: it was never declared — check the spelling`,
    caseHint: (n, s) => `Unknown name ${n} — did you mean ${s}? C++ is case-sensitive`,
    notDeclaredYet: (f) => `Function ${f}() is not declared yet here. C++ needs a declaration before use: put the function above the code that calls it, or add a declaration first, e.g. void ${f}();`,
    redeclared: (n) => `${n} is already declared here — you can't declare it twice`,
    dupFunction: (f) => `Function ${f}() is defined twice`,
    protoMismatch: (f) => `The declaration and definition of ${f}() don't match (return type or parameters differ)`,
    noDefinition: (f) => `Function ${f}() is declared but has no body { ... }`,
    builtinRedefine: (f) => `${f} is a built-in robot command — you can't define another function with that name`,
    argCount: (f, want, got) => `${f}() needs ${want} argument${want === 1 ? '' : 's'} but got ${got}`,
    voidValue: (f) => `${f}() returns nothing (void), so it can't be used as a value`,
    needCall: (f) => `To call ${f}, write ${f}(); (don't forget the parentheses)`,
    notAssignable: 'You can only assign to a variable',
    constAssign: (n) => `${n} is const and can't be changed`,
    boolArith: (op) => `${op} can't be used on a bool variable`,
    returnValueInVoid: (f) => `${f}() is a void function, so return can't have a value`,
    returnMissingValue: (f) => `${f}() must return a value`,
    breakOutside: (k) => `${k}; can only be used inside a loop`,
    divZero: 'Division by zero! An integer can\'t be divided by 0',
    uninit: (n) => `Variable ${n} was used before it had a value — give it a starting value, e.g. int ${n} = 0;`,
    noReturn: (f) => `Function ${f}() ended without returning a value`,
    tooManyInstructions: 'The program ran too many steps — possible infinite loop (is the loop condition always true?)',
    tooDeep: 'Function calls are nested too deeply — is a function calling itself forever?',
    tooLong: 'The code is too long',
    atLine: (n, msg) => `Line ${n}: ${msg}`,
    expectedEnd: (want) => `The code ended but ${want} is still missing`,
    elseWithoutIf: 'else needs an if (...) before it',
    notFunction: (n) => `${n} is a variable, not a function — it can't be called as ${n}()`,
    words: { name: 'a name', value: 'a value', type: 'a type (int / bool / void)', string: 'Using text strings "..."', char: "Using characters 'c'", pointer: 'Using pointers *' },
  },
};

class CqError extends Error {
  constructor(key, args, at, status) {
    super(key);
    this.key = key;
    this.args = args || [];
    this.line = at ? at.line : 0;
    this.col = at ? at.col : 0;
    this.status = status || 'error';
  }
}

function formatCqError(err, lang) {
  const table = CQ_MESSAGES[lang] || CQ_MESSAGES.zh;
  const entry = table[err.key];
  const args = err.args.map((a) => (typeof a === 'string' && a[0] === '@' ? table.words[a.slice(1)] : a));
  const text = typeof entry === 'function' ? entry(...args) : entry;
  if (err.key === 'missingSemicolon' || !err.line) return text;
  return table.atLine(err.line, text);
}

// ---------- Tokenizer ----------

const CQ_KEYWORDS = new Set(['int', 'bool', 'void', 'const', 'if', 'else', 'while', 'do', 'for', 'return', 'break', 'continue', 'true', 'false']);
const CQ_UNSUPPORTED_WORDS = new Set([
  'class', 'struct', 'union', 'enum', 'template', 'typename', 'namespace', 'new', 'delete', 'switch', 'case', 'default',
  'goto', 'try', 'catch', 'throw', 'sizeof', 'typedef', 'operator', 'this', 'public', 'private', 'protected', 'virtual',
  'friend', 'static', 'extern', 'inline', 'auto', 'double', 'float', 'char', 'long', 'short', 'unsigned', 'signed',
  'string', 'std', 'size_t', 'nullptr', 'NULL', 'using', 'constexpr', 'volatile', 'register', 'mutable', 'explicit',
]);
const CQ_CONSOLE_WORDS = new Set(['cout', 'cin', 'endl', 'printf', 'scanf', 'puts', 'getline']);
const CQ_OPERATORS = ['++', '--', '+=', '-=', '*=', '/=', '%=', '==', '!=', '<=', '>=', '&&', '||',
  '+', '-', '*', '/', '%', '=', '<', '>', '!', '(', ')', '{', '}', ';', ','];
const CQ_FULL_WIDTH = '；（），｛｝＝！＜＞＋－＊／';

function tokenize(src) {
  if (src.length > CQ_LIMITS.maxSource) throw new CqError('tooLong', [], { line: 1, col: 1 });
  const toks = [];
  let i = 0, line = 1, col = 1, lineStart = true, comments = 0;
  const at = () => ({ line, col, off: i });
  const adv = (n) => {
    for (let k = 0; k < n; k++) {
      if (src[i] === '\n') { line++; col = 1; lineStart = true; } else col++;
      i++;
    }
  };
  while (i < src.length) {
    const c = src[i];
    if (c === '\n') { adv(1); continue; }
    if (c === ' ' || c === '\t' || c === '\r' || c === '\u3000' || c === '\u00a0') { adv(1); continue; }
    if (src.startsWith('//', i)) { comments++; while (i < src.length && src[i] !== '\n') adv(1); continue; }
    if (src.startsWith('/*', i)) {
      comments++;
      const end = src.indexOf('*/', i + 2);
      adv((end < 0 ? src.length : end + 2) - i);
      continue;
    }
    const pos = at();
    const rest = src.slice(i, src.indexOf('\n', i) < 0 ? src.length : src.indexOf('\n', i));
    if (c === '#') {
      // Only #include lines are accepted; they bring nothing in, the robot commands are always there.
      const m = lineStart && rest.match(/^#\s*include\s*(?:<[\w./]+>|"[\w./]+")\s*$/);
      if (!m) throw new CqError('unsupported', [rest.trim().split(/\s+/)[0] || '#'], pos);
      adv(rest.length);
      continue;
    }
    lineStart = false;
    if (/[A-Za-z_]/.test(c)) {
      const word = src.slice(i).match(/^[A-Za-z_]\w*/)[0];
      if (word === 'using') {
        const m = rest.match(/^using\s+namespace\s+std\s*;/);
        if (!m) throw new CqError('unsupported', ['using'], pos);
        adv(m[0].length);
        continue;
      }
      if (CQ_CONSOLE_WORDS.has(word)) throw new CqError('noConsole', [word], pos);
      if (CQ_UNSUPPORTED_WORDS.has(word)) throw new CqError('unsupported', [word], pos);
      toks.push({ t: CQ_KEYWORDS.has(word) ? 'kw' : 'id', v: word, ...pos });
      adv(word.length);
      continue;
    }
    if (/[0-9]/.test(c)) {
      const m = src.slice(i).match(/^[0-9]+([.eExX][0-9A-Fa-f]*)?[A-Za-z_]*/)[0];
      if (/[.eE]/.test(m)) throw new CqError('floatNumber', [], pos);
      if (!/^[0-9]+$/.test(m)) throw new CqError('unexpectedChar', [m], pos);
      if (Number(m) > 2147483647) throw new CqError('numberTooBig', [], pos);
      toks.push({ t: 'num', v: Number(m), ...pos });
      adv(m.length);
      continue;
    }
    if (c === '"') throw new CqError('unsupported', ['@string'], pos);
    if (c === "'") throw new CqError('unsupported', ['@char'], pos);
    if (CQ_FULL_WIDTH.includes(c)) throw new CqError('fullWidth', [c], pos);
    const op = CQ_OPERATORS.find((o) => src.startsWith(o, i));
    if (op) {
      toks.push({ t: 'op', v: op, ...pos });
      adv(op.length);
      continue;
    }
    if ('[]&|^~?:.<>'.includes(c) || src.startsWith('::', i)) {
      const two = src.slice(i, i + 2);
      throw new CqError('unsupported', [['<<', '>>', '::', '->'].includes(two) ? two : c], pos);
    }
    throw new CqError('unexpectedChar', [c], pos);
  }
  toks.push({ t: 'eof', v: '', line, col });
  toks.comments = comments;
  return toks;
}

// ---------- Parser ----------

const CQ_TYPES = new Set(['int', 'bool', 'void']);
const CQ_CASE_POOL = [...CQ_KEYWORDS, 'main'];

function suggestCase(name, pool) {
  const low = name.toLowerCase();
  return pool.find((p) => p !== name && p.toLowerCase() === low) || null;
}

function parse(src) {
  const toks = tokenize(src);
  let p = 0;
  const peek = (k = 0) => toks[p + k];
  const is = (v, k = 0) => (toks[p + k].t === 'op' || toks[p + k].t === 'kw') && toks[p + k].v === v;
  const next = () => toks[p++];
  const fail = (want) => {
    const tk = peek();
    if (tk.t === 'id') {
      const s = suggestCase(tk.v, CQ_CASE_POOL);
      if (s) throw new CqError('caseHint', [tk.v, s], tk);
    }
    if (tk.t === 'eof') throw new CqError('expectedEnd', [want], tk);
    throw new CqError('expected', [want, String(tk.v)], tk);
  };
  const expect = (v) => (is(v) ? next() : fail(v));
  const textBetween = (a, b) => src.slice(a.off, b.off).replace(/\s+/g, ' ').trim();
  function condition(closing) {
    const first = peek();
    const cond = parseExpr();
    cond.text = textBetween(first, peek());
    expect(closing);
    return cond;
  }
  const expectId = () => (peek().t === 'id' ? next() : fail('@name'));
  const node = (type, tk, props) => ({ type, line: tk.line, col: tk.col, pos: toks.indexOf(tk), ...props });

  function expectSemi() {
    if (is(';')) return next();
    const prev = toks[p - 1];
    // Like a compiler: a statement that ends its line without ';' is reported on that line.
    if (prev && (peek().t === 'eof' || peek().line > prev.line)) {
      throw new CqError('missingSemicolon', [prev.line], { line: prev.line, col: prev.col });
    }
    return fail(';');
  }

  function isTypeStart() {
    return is('const') || (peek().t === 'kw' && CQ_TYPES.has(peek().v));
  }
  function parseType() {
    const tk = peek();
    const isConst = is('const') ? (next(), true) : false;
    if (peek().t === 'kw' && CQ_TYPES.has(peek().v)) {
      const type = next().v;
      if (is('*')) throw new CqError('unsupported', ['@pointer'], peek());
      return { type, isConst, tk };
    }
    return fail('@type');
  }

  function parseProgram() {
    const funcs = [];
    while (peek().t !== 'eof') {
      if (!isTypeStart()) {
        if (peek().t === 'id') {
          const s = suggestCase(peek().v, CQ_CASE_POOL);
          if (s) throw new CqError('caseHint', [peek().v, s], peek());
        }
        throw new CqError('outsideFunction', [], peek());
      }
      const { type, tk } = parseType();
      const nameTk = expectId();
      if (!is('(')) throw new CqError('globalVar', [nameTk.v], nameTk);
      next();
      const params = [];
      if (is('void') && is(')', 1)) next();
      else if (!is(')')) {
        do {
          const pt = parseType();
          const pn = expectId();
          if (pt.type === 'void') throw new CqError('voidVar', [pn.v], pn);
          params.push({ name: pn.v, type: pt.type, isConst: pt.isConst, line: pn.line, col: pn.col });
        } while (is(',') && next());
      }
      expect(')');
      const fn = node('Func', nameTk, { name: nameTk.v, ret: type, params, typeTk: tk });
      if (is(';')) { next(); fn.body = null; } else fn.body = parseBlock();
      funcs.push(fn);
    }
    return { funcs, comments: toks.comments };
  }

  function parseBlock() {
    const open = expect('{');
    const body = [];
    while (!is('}')) {
      if (peek().t === 'eof') fail('}');
      body.push(parseStatement());
    }
    next();
    return node('Block', open, { body });
  }

  function parseVarDecl() {
    const { type, isConst, tk } = parseType();
    const decls = [];
    do {
      const nameTk = expectId();
      if (type === 'void') throw new CqError('voidVar', [nameTk.v], nameTk);
      let init = null;
      if (is('=')) { next(); init = parseExpr(); }
      decls.push({ name: nameTk.v, line: nameTk.line, col: nameTk.col, init });
    } while (is(',') && next());
    return node('Var', tk, { varType: type, isConst, decls });
  }

  function parseStatement() {
    const tk = peek();
    if (is('{')) return parseBlock();
    if (is(';')) { next(); return node('Empty', tk, {}); }
    if (isTypeStart()) { const d = parseVarDecl(); expectSemi(); return d; }
    if (tk.t === 'kw') {
      switch (tk.v) {
        case 'if': {
          next(); expect('(');
          const cond = condition(')');
          const then = parseStatement();
          let otherwise = null;
          if (is('else')) { next(); otherwise = parseStatement(); }
          return node('If', tk, { cond, then, otherwise });
        }
        case 'while': {
          next(); expect('(');
          const cond = condition(')');
          return node('While', tk, { cond, body: parseStatement() });
        }
        case 'do': {
          next();
          const body = parseStatement();
          expect('while'); expect('(');
          const cond = condition(')');
          expectSemi();
          return node('DoWhile', tk, { cond, body });
        }
        case 'for': {
          next(); expect('(');
          let init = null;
          if (isTypeStart()) init = parseVarDecl();
          else if (!is(';')) init = node('ExprStmt', peek(), { expr: parseExpr() });
          expect(';');
          const cond = is(';') ? (next(), null) : condition(';');
          const update = is(')') ? null : parseExpr();
          expect(')');
          return node('For', tk, { init, cond, update, body: parseStatement() });
        }
        case 'return': {
          next();
          const expr = is(';') || peek().line > tk.line ? null : parseExpr();
          expectSemi();
          return node('Return', tk, { expr });
        }
        case 'break': case 'continue': {
          next(); expectSemi();
          return node(tk.v === 'break' ? 'Break' : 'Continue', tk, {});
        }
        case 'else': throw new CqError('elseWithoutIf', [], tk);
        default: break;
      }
    }
    if (tk.t === 'id') {
      const s = suggestCase(tk.v, CQ_CASE_POOL);
      if (s && CQ_KEYWORDS.has(s)) throw new CqError('caseHint', [tk.v, s], tk);
    }
    const expr = parseExpr();
    expectSemi();
    return node('ExprStmt', tk, { expr });
  }

  // Precedence, lowest first: assignment, ||, &&, == !=, < <= > >=, + -, * / %, unary, postfix.
  function parseExpr() { return parseAssign(); }
  function parseAssign() {
    const left = parseBinary(0);
    if (peek().t === 'op' && ['=', '+=', '-=', '*=', '/=', '%='].includes(peek().v)) {
      const opTk = next();
      if (left.type !== 'Name') throw new CqError('notAssignable', [], opTk);
      return node('Assign', opTk, { op: opTk.v, target: left, value: parseAssign() });
    }
    return left;
  }
  const LEVELS_OF_OPS = [['||'], ['&&'], ['==', '!='], ['<', '<=', '>', '>='], ['+', '-'], ['*', '/', '%']];
  function parseBinary(level) {
    if (level === LEVELS_OF_OPS.length) return parseUnary();
    let left = parseBinary(level + 1);
    while (peek().t === 'op' && LEVELS_OF_OPS[level].includes(peek().v)) {
      const opTk = next();
      const right = parseBinary(level + 1);
      left = node(level < 2 ? 'Logical' : 'Binary', opTk, { op: opTk.v, left, right });
    }
    return left;
  }
  function parseUnary() {
    const tk = peek();
    if (tk.t === 'op' && ['!', '-', '+'].includes(tk.v)) { next(); return node('Unary', tk, { op: tk.v, arg: parseUnary() }); }
    if (tk.t === 'op' && (tk.v === '++' || tk.v === '--')) {
      next();
      const target = parseUnary();
      if (target.type !== 'Name') throw new CqError('notAssignable', [], tk);
      return node('Update', tk, { op: tk.v, prefix: true, target });
    }
    return parsePostfix();
  }
  function parsePostfix() {
    let e = parsePrimary();
    while (peek().t === 'op' && (peek().v === '++' || peek().v === '--')) {
      const tk = next();
      if (e.type !== 'Name') throw new CqError('notAssignable', [], tk);
      e = node('Update', tk, { op: tk.v, prefix: false, target: e });
    }
    return e;
  }
  function parsePrimary() {
    const tk = peek();
    if (tk.t === 'num') { next(); return node('Num', tk, { value: tk.v }); }
    if (is('true') || is('false')) { next(); return node('Bool', tk, { value: tk.v === 'true' }); }
    if (is('(')) { next(); const e = parseExpr(); expect(')'); return e; }
    if (tk.t === 'id') {
      next();
      if (is('(')) {
        next();
        const args = [];
        if (!is(')')) {
          do args.push(parseExpr()); while (is(',') && next());
        }
        expect(')');
        return node('Call', tk, { name: tk.v, args });
      }
      return node('Name', tk, { name: tk.v });
    }
    return fail('@value');
  }

  return parseProgram();
}

// ---------- Checker (compile-time rules, like a C++ compiler would apply) ----------

// No prototype, so names like "constructor" or "toString" are not found here.
const CQ_BUILTINS = Object.assign(Object.create(null), {
  moveForward: { ret: 'void', action: true },
  turnLeft: { ret: 'void', action: true },
  turnRight: { ret: 'void', action: true },
  pickUp: { ret: 'void', action: true },
  isWallAhead: { ret: 'bool', action: false },
  isItemHere: { ret: 'bool', action: false },
  itemsLeft: { ret: 'int', action: false },
});

function check(program) {
  const funcs = new Map(); // name -> { declPos, ret, params, def }
  const sig = (f) => f.ret + '(' + f.params.map((x) => x.type).join(',') + ')';
  for (const f of program.funcs) {
    if (CQ_BUILTINS[f.name]) throw new CqError('builtinRedefine', [f.name], f);
    const seen = funcs.get(f.name);
    if (seen) {
      if (sig(seen) !== sig(f)) throw new CqError('protoMismatch', [f.name], f);
      if (f.body && seen.def) throw new CqError('dupFunction', [f.name], f);
      if (f.body) seen.def = f;
    } else {
      funcs.set(f.name, { declPos: f.pos, ret: f.ret, params: f.params, def: f.body ? f : null });
    }
    const names = new Set();
    for (const prm of f.params) {
      if (names.has(prm.name)) throw new CqError('redeclared', [prm.name], prm);
      names.add(prm.name);
    }
  }
  const main = funcs.get('main');
  if (!main || !main.def) throw new CqError('noMain', [], { line: 1, col: 1 });
  if (main.ret !== 'int') throw new CqError('mainType', [], main.def.typeTk);
  if (main.params.length) throw new CqError('mainType', [], main.def);

  let scopes = [];
  let current = null;
  let loops = 0;
  const lookup = (name) => {
    for (let k = scopes.length - 1; k >= 0; k--) if (scopes[k].has(name)) return scopes[k].get(name);
    return null;
  };
  const visibleNames = () => scopes.flatMap((s) => [...s.keys()]);
  const unknown = (n, at) => {
    const s = suggestCase(n, [...Object.keys(CQ_BUILTINS), ...funcs.keys(), ...visibleNames(), ...CQ_CASE_POOL]);
    return s ? new CqError('caseHint', [n, s], at) : new CqError('unknownName', [n], at);
  };
  const declare = (name, info, at) => {
    const top = scopes[scopes.length - 1];
    if (top.has(name)) throw new CqError('redeclared', [name], at);
    top.set(name, info);
  };
  const notVoid = (e) => {
    const t = expr(e);
    if (t === 'void') throw new CqError('voidValue', [e.name], e);
    return t;
  };
  const assignTarget = (e, op) => {
    const v = lookup(e.name);
    if (!v) throw funcs.has(e.name) || CQ_BUILTINS[e.name] ? new CqError('notAssignable', [], e) : unknown(e.name, e);
    if (v.isConst) throw new CqError('constAssign', [e.name], e);
    if (v.type === 'bool' && op !== '=') throw new CqError('boolArith', [op], e);
    return v.type;
  };

  function expr(e) {
    switch (e.type) {
      case 'Num': return 'int';
      case 'Bool': return 'bool';
      case 'Name': {
        const v = lookup(e.name);
        if (v) return v.type;
        if (funcs.has(e.name) || CQ_BUILTINS[e.name]) throw new CqError('needCall', [e.name], e);
        throw unknown(e.name, e);
      }
      case 'Call': {
        if (lookup(e.name)) throw new CqError('notFunction', [e.name], e);
        const b = CQ_BUILTINS[e.name];
        const f = funcs.get(e.name);
        if (!b && !f) throw unknown(e.name, e);
        if (f && f.declPos > e.pos) throw new CqError('notDeclaredYet', [e.name], e);
        const want = b ? 0 : f.params.length;
        if (e.args.length !== want) throw new CqError('argCount', [e.name, want, e.args.length], e);
        e.args.forEach(notVoid);
        return b ? b.ret : f.ret;
      }
      case 'Unary': notVoid(e.arg); return e.op === '!' ? 'bool' : 'int';
      case 'Update': {
        if (assignTarget(e.target, e.op) === 'bool') throw new CqError('boolArith', [e.op], e);
        return 'int';
      }
      case 'Binary': notVoid(e.left); notVoid(e.right); return ['+', '-', '*', '/', '%'].includes(e.op) ? 'int' : 'bool';
      case 'Logical': notVoid(e.left); notVoid(e.right); return 'bool';
      case 'Assign': { const t = assignTarget(e.target, e.op); notVoid(e.value); return t; }
      default: throw new Error('unknown expression ' + e.type);
    }
  }

  function stmt(s) {
    switch (s.type) {
      case 'Block': scopes.push(new Map()); s.body.forEach(stmt); scopes.pop(); return;
      case 'Empty': case 'Break': case 'Continue':
        if (s.type !== 'Empty' && loops === 0) throw new CqError('breakOutside', [s.type.toLowerCase()], s);
        return;
      case 'Var':
        for (const d of s.decls) {
          if (d.init) notVoid(d.init);
          declare(d.name, { type: s.varType, isConst: s.isConst }, d);
        }
        return;
      case 'ExprStmt': expr(s.expr); return;
      case 'If': notVoid(s.cond); scoped(s.then); if (s.otherwise) scoped(s.otherwise); return;
      case 'While': case 'DoWhile': notVoid(s.cond); loops++; scoped(s.body); loops--; return;
      case 'For':
        scopes.push(new Map());
        if (s.init) stmt(s.init);
        if (s.cond) notVoid(s.cond);
        if (s.update) expr(s.update);
        loops++; scoped(s.body); loops--;
        scopes.pop();
        return;
      case 'Return':
        if (current.ret === 'void' && s.expr) throw new CqError('returnValueInVoid', [current.name], s);
        if (current.ret !== 'void' && !s.expr) throw new CqError('returnMissingValue', [current.name], s);
        if (s.expr) notVoid(s.expr);
        return;
      default: throw new Error('unknown statement ' + s.type);
    }
  }
  // An if/loop body is its own scope even without braces.
  const scoped = (s) => { scopes.push(new Map()); stmt(s); scopes.pop(); };

  for (const f of program.funcs) {
    if (!f.body) continue;
    current = f;
    scopes = [new Map()];
    for (const prm of f.params) declare(prm.name, { type: prm.type, isConst: prm.isConst }, prm);
    f.body.body.forEach(stmt); // the outer braces share the parameters' scope, as in C++
  }
  for (const [name, f] of funcs) if (!f.def && program.funcs.some((x) => x.name === name)) {
    // shortcut: real C++ only fails (at link time) if the function is called; we always report it.
    throw new CqError('noDefinition', [name], program.funcs.find((x) => x.name === name));
  }
  return { funcs };
}

function compile(src) {
  const program = parse(src);
  const { funcs } = check(program);
  return { program, funcs, stats: codeStats(program) };
}

// What the code is built from (read from the parsed program, not by searching text):
// calls per function name, constructs used, own functions, comments. Used by challenge rules.
function codeStats(program) {
  const calls = {};
  const uses = new Set();
  const walk = (n) => {
    if (Array.isArray(n)) { n.forEach(walk); return; }
    if (!n || typeof n !== 'object' || !n.type) return;
    if (n.type === 'Call') calls[n.name] = (calls[n.name] || 0) + 1;
    if (['For', 'While', 'DoWhile', 'If'].includes(n.type)) uses.add(n.type);
    if (n.type === 'If' && n.otherwise) uses.add('IfElse');
    if (n.type === 'Var' && n.varType === 'bool') uses.add('BoolVar');
    for (const k of Object.keys(n)) if (n[k] && typeof n[k] === 'object') walk(n[k]);
  };
  program.funcs.forEach((f) => walk(f.body));
  const own = program.funcs.filter((f) => f.body && f.name !== 'main');
  return {
    calls,
    uses: [...uses],
    functions: own.length,
    paramFunctions: own.filter((f) => f.params.length > 0).length,
    comments: program.comments,
  };
}

// ---------- Interpreter ----------

const CQ_BREAK = { signal: 'break' };
const CQ_CONTINUE = { signal: 'continue' };
class CqReturn { constructor(value) { this.value = value; } }

const toInt = (v) => (v === true ? 1 : v === false ? 0 : v);
const toBool = (v) => (typeof v === 'boolean' ? v : v !== 0);
const convert = (type, v) => (type === 'bool' ? toBool(v) : toInt(v) | 0);

function runProgram(source, level, lang, limits) {
  const lim = { ...CQ_LIMITS, ...(limits || {}) };
  const state = CQ_ENGINE.createRunState(level);
  const api = CQ_ENGINE.createApi(state, level.maxSteps || 400, lang);
  const trace = [];
  let truncated = false;
  let errorLine = 0;
  let instructions = 0;
  let frames = []; // each frame: { fn, scopes: [Map name -> { type, value }] }

  const frame = () => frames[frames.length - 1];
  const snapshot = () => {
    const out = {};
    if (!frames.length) return out;
    for (const s of frame().scopes) for (const [k, v] of s) out[k] = v.value === undefined ? null : v.value;
    return out;
  };
  function ev(t, at, extra) {
    if (trace.length >= lim.maxTrace) { truncated = true; return; }
    trace.push({
      t, line: at.line, col: at.col, fn: frames.length ? frame().fn : null, n: instructions,
      robot: { x: state.robot.x, y: state.robot.y, dir: state.robot.dir }, items: state.items.size,
      ...extra,
    });
  }
  function tick(at) {
    if (++instructions > lim.maxInstructions) throw new CqError('tooManyInstructions', [], at, 'looped');
  }
  const findVar = (name) => {
    const sc = frame().scopes;
    for (let k = sc.length - 1; k >= 0; k--) if (sc[k].has(name)) return sc[k].get(name);
    throw new Error('checker missed ' + name);
  };

  let funcs;
  let stats = null;
  try {
    ({ funcs, stats } = compile(source));
  } catch (e) {
    if (!(e instanceof CqError)) throw e;
    return finish(e);
  }

  function evalExpr(e) {
    switch (e.type) {
      case 'Num': return e.value;
      case 'Bool': return e.value;
      case 'Name': {
        const v = findVar(e.name);
        if (v.value === undefined) throw new CqError('uninit', [e.name], e);
        return v.value;
      }
      case 'Unary': {
        const a = evalExpr(e.arg);
        if (e.op === '!') return !toBool(a);
        return e.op === '-' ? (-toInt(a)) | 0 : toInt(a);
      }
      case 'Update': {
        const v = findVar(e.target.name);
        if (v.value === undefined) throw new CqError('uninit', [e.target.name], e);
        const old = v.value;
        v.value = (old + (e.op === '++' ? 1 : -1)) | 0;
        ev('var', e, { name: e.target.name, value: v.value });
        return e.prefix ? v.value : old;
      }
      case 'Binary': {
        const a = toInt(evalExpr(e.left));
        const b = toInt(evalExpr(e.right));
        return arith(e.op, a, b, e);
      }
      case 'Logical': {
        const a = toBool(evalExpr(e.left));
        if (e.op === '&&') return a ? toBool(evalExpr(e.right)) : false;
        return a ? true : toBool(evalExpr(e.right));
      }
      case 'Assign': {
        const v = findVar(e.target.name);
        let value = evalExpr(e.value);
        if (e.op !== '=') {
          if (v.value === undefined) throw new CqError('uninit', [e.target.name], e);
          value = arith(e.op[0], toInt(v.value), toInt(value), e);
        }
        v.value = convert(v.type, value);
        ev('var', e, { name: e.target.name, value: v.value });
        return v.value;
      }
      case 'Call': return call(e);
      default: throw new Error('unknown expression ' + e.type);
    }
  }

  function arith(op, a, b, at) {
    switch (op) {
      case '+': return (a + b) | 0;
      case '-': return (a - b) | 0;
      case '*': return Math.imul(a, b);
      case '/': if (b === 0) throw new CqError('divZero', [], at); return (a / b) | 0; // truncates toward 0, like C++
      case '%': if (b === 0) throw new CqError('divZero', [], at); return (a % b) | 0;
      case '<': return a < b;
      case '<=': return a <= b;
      case '>': return a > b;
      case '>=': return a >= b;
      case '==': return a === b;
      case '!=': return a !== b;
      default: throw new Error('unknown operator ' + op);
    }
  }

  function call(e) {
    const b = CQ_BUILTINS[e.name];
    if (b) {
      const before = state.actionLog.length;
      let result;
      try {
        result = api[e.name]();
      } catch (stop) {
        errorLine = e.line; // wall crash or robot step limit
        if (state.actionLog.length > before) state.actionLog[state.actionLog.length - 1].line = e.line;
        throw stop;
      }
      if (state.actionLog.length > before) {
        state.actionLog[state.actionLog.length - 1].line = e.line;
        ev('robot', e, { action: e.name });
      }
      return result;
    }
    const f = funcs.get(e.name).def;
    const args = e.args.map(evalExpr);
    if (frames.length >= lim.maxCallDepth) throw new CqError('tooDeep', [], e);
    const scope = new Map();
    const shown = {};
    f.params.forEach((prm, k) => {
      const value = convert(prm.type, args[k]);
      scope.set(prm.name, { type: prm.type, value });
      shown[prm.name] = value;
    });
    ev('call', e, { name: f.name, args: shown });
    frames.push({ fn: f.name, scopes: [scope] });
    let result;
    try {
      execList(f.body.body, f.body);
      if (f.ret !== 'void') throw new CqError('noReturn', [f.name], { line: lastLine(f.body), col: 1 });
    } catch (sig) {
      if (!(sig instanceof CqReturn)) throw sig;
      result = sig.value === undefined ? undefined : convert(f.ret, sig.value);
    }
    frames.pop();
    ev('return', e, { name: f.name, value: result === undefined ? null : result });
    return result;
  }
  const lastLine = (block) => (block.body.length ? block.body[block.body.length - 1].line : block.line);

  function execList(list) {
    for (const s of list) exec(s);
  }
  function inScope(fn) {
    frame().scopes.push(new Map());
    try { return fn(); } finally { frame().scopes.pop(); }
  }
  function cond(e, owner) {
    tick(e);
    const result = toBool(evalExpr(e));
    ev('cond', e, { result, of: owner.type, text: e.text, vars: snapshot() });
    return result;
  }
  function loopBody(s) {
    try { inScope(() => exec(s)); } catch (sig) {
      if (sig === CQ_BREAK) return false;
      if (sig !== CQ_CONTINUE) throw sig;
    }
    return true;
  }

  function declareVars(s) {
    for (const d of s.decls) {
      const value = d.init ? convert(s.varType, evalExpr(d.init)) : undefined;
      frame().scopes[frame().scopes.length - 1].set(d.name, { type: s.varType, value });
      ev('var', d, { name: d.name, value: value === undefined ? null : value, declared: true });
    }
  }

  function exec(s) {
    if (s.type === 'Block') { inScope(() => execList(s.body)); return; }
    if (s.type === 'Empty') return;
    tick(s);
    ev('stmt', s, { kind: s.type, vars: snapshot() });
    switch (s.type) {
      case 'Var': declareVars(s); return;
      case 'ExprStmt': evalExpr(s.expr); return;
      case 'If':
        if (cond(s.cond, s)) inScope(() => exec(s.then));
        else if (s.otherwise) inScope(() => exec(s.otherwise));
        return;
      case 'While':
        while (cond(s.cond, s)) if (!loopBody(s.body)) break;
        return;
      case 'DoWhile':
        do { if (!loopBody(s.body)) break; } while (cond(s.cond, s));
        return;
      case 'For':
        inScope(() => {
          // The init is part of the for header: its var event shows "i = 0", no separate statement.
          if (s.init && s.init.type === 'Var') declareVars(s.init);
          else if (s.init) evalExpr(s.init.expr);
          while (s.cond ? cond(s.cond, s) : (tick(s), true)) { // for (;;) still counts toward the step limit
            if (!loopBody(s.body)) break;
            if (s.update) { tick(s.update); evalExpr(s.update); }
          }
        });
        return;
      case 'Return': throw new CqReturn(s.expr ? evalExpr(s.expr) : undefined);
      case 'Break': throw CQ_BREAK;
      case 'Continue': throw CQ_CONTINUE;
      default: throw new Error('unknown statement ' + s.type);
    }
  }

  try {
    const mainDef = funcs.get('main').def;
    frames = [{ fn: 'main', scopes: [new Map()] }];
    ev('call', mainDef, { name: 'main', args: {} });
    try { execList(mainDef.body.body); } catch (sig) { if (!(sig instanceof CqReturn)) throw sig; }
    frames = [];
    CQ_ENGINE.finalizeRun(state, lang);
    return finish(null);
  } catch (e) {
    if (e instanceof CQ_ENGINE.EngineStop) return finish(null);
    if (e instanceof CqError) return finish(e);
    if (e instanceof RangeError) return finish(new CqError('tooDeep', [], { line: 0, col: 0 })); // JS stack ran out first
    throw e;
  }

  function finish(err) {
    if (err) {
      state.status = err.status;
      state.message = formatCqError(err, lang);
      errorLine = err.line;
    }
    ev(err || state.status === 'crashed' || state.status === 'error' || state.status === 'looped' ? 'error' : 'end',
      { line: errorLine, col: err ? err.col : 0 }, { status: state.status, message: state.message });
    return {
      status: state.status,
      message: state.message,
      actionLog: state.actionLog,
      steps: state.steps,
      errorLine,
      reason: err ? err.key : state.reason,
      trace,
      truncated,
      instructions,
      stats,
    };
  }
}

if (typeof module !== 'undefined') {
  module.exports = { tokenize, parse, check, compile, runProgram, formatCqError, CqError, CQ_LIMITS, CQ_MESSAGES };
}
