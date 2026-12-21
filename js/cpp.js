/*
 * C++-style mode: student writes C++-like code, we translate it to JavaScript
 * and run it in the same JS worker. Line count is kept so error lines match.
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

  const out = src.split('\n').map((line) => {
    if (/^\s*#\s*include\b/.test(line) || /^\s*using\s+namespace\b/.test(line)) return '';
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

// Turn a level's JavaScript starter into the C++-style starter.
function jsStarterToCpp(js) {
  return js
    .replace(/\blet\s+/g, 'int ')
    .replace(/\bfunction\s+(\w+)\s*\(([^)]*)\)/g, (_, name, params) =>
      `void ${name}(${params.trim() ? params.split(',').map((p) => 'int ' + p.trim()).join(', ') : ''})`);
}

if (typeof module !== 'undefined') module.exports = { cppToJs, jsStarterToCpp };
