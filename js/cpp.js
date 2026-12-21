/*
 * C++-style mode: student writes C++-like code, we translate it to JavaScript
 * and run it in the same JS worker. Line count is kept so error lines match.
 * Missing ';' is reported as an error, like a real C++ compiler would.
 * shortcut: regex translation of a small C++ subset (typed variables, typed
 * functions, main(), #include/using lines). No classes, pointers, cout or
 * integer division (7 / 2 gives 3.5) — upgrade to a real parser or a WASM
 * C++ interpreter if levels ever need those.
 */
const CPP_TYPE = '(?:(?:const|unsigned|signed|static)\\s+)*(?:void|int|bool|auto|double|float|char|long|short|size_t|std::string|string)';

function cppToJs(src) {
  const fnDef = new RegExp('^(\\s*)' + CPP_TYPE + '\\s+([A-Za-z_]\\w*)\\s*\\(([^)]*)\\)\\s*(\\{?)\\s*$');
  const fnProto = new RegExp('^\\s*' + CPP_TYPE + '\\s+[A-Za-z_]\\w*\\s*\\([^)]*\\)\\s*;\\s*$');
  const varDecl = new RegExp('\\b' + CPP_TYPE + '\\s+(?=[A-Za-z_]\\w*\\s*(?:=|;|,|\\)))', 'g');
  const paramType = new RegExp('^\\s*' + CPP_TYPE + '\\s*&?\\s*');
  let hasMain = false;
  // Blank out /* */ comments but keep their newlines, so line numbers still match.
  const noBlock = src.replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, ' '));

  const out = noBlock.split('\n').map((raw, i) => {
    // shortcut: also cuts "//" inside string literals; fine while levels have no strings.
    const line = raw.replace(/\/\/.*$/, '').replace(/\s+$/, '');
    if (/^\s*#\s*include\b/.test(line) || /^\s*using\s+namespace\b/.test(line)) return '';
    if (needsSemicolon(line.trim())) {
      const err = new Error(`line ${i + 1}: missing ';'`);
      err.cppLine = i + 1;
      throw err;
    }
    if (fnProto.test(line)) return ''; // forward declaration: JS hoists functions anyway
    const m = line.match(fnDef);
    if (m) {
      const [, indent, name, params, brace] = m;
      if (name === 'main') hasMain = true;
      const names = params.trim() === '' || params.trim() === 'void'
        ? ''
        : params.split(',').map((p) => p.replace(paramType, '').trim()).join(', ');
      return `${indent}function ${name}(${names}) ${brace}`.trimEnd();
    }
    return line.replace(varDecl, 'let ');
  });
  // C++ programs start at main(); call it if the student wrote one.
  if (hasMain) out.push('main();');
  return out.join('\n');
}

// C++ needs ';' after every statement; JavaScript would quietly accept it missing.
// A line that ends like a statement (word, ')', ']', ++, --) and is not a
// control header (if/for/while/else/do) or a function header is missing one.
// shortcut: line-based, so a condition split over two lines is flagged by mistake.
function needsSemicolon(code) {
  if (!code || !/(?:[\w)\]]|\+\+|--)$/.test(code)) return false;
  if (/^}?\s*(?:if|else|for|while|do|switch)\b/.test(code)) return false;
  if (new RegExp('^' + CPP_TYPE + '\\s+[A-Za-z_]\\w*\\s*\\([^)]*\\)$').test(code)) return false; // function header, brace on next line
  return true;
}

if (typeof module !== 'undefined') module.exports = { cppToJs };
