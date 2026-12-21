/*
 * "Teach Me" lessons and mission versions, keyed by the stable level id
 * (see js/levels.js). Each lesson has its own small demo map, so running a
 * demo never touches the mission's map, saved code, progress or timer.
 *
 * Learning flow per level: goal → explanation → example code → predict →
 * run / step through the example → start the mission.
 *
 * Mission versions:
 *   guided    — the level's original starter (unchanged)
 *   practice  — a starter with the key part left for the student
 *               (same as guided where the original starter is already incomplete)
 *   challenge — an empty main() plus rules checked on the program's structure
 *               (parsed code, not keyword search): see challengeRuleList
 * Text fields are bilingual { zh, en }; resolve with tr().
 */
const LESSONS = {
  1: {
    objective: {
      zh: '知道 C++ 程序从 main() 开始运行,每条语句以分号 ; 结尾。',
      en: 'Know that a C++ program starts in main() and every statement ends with a semicolon ;',
    },
    explain: {
      zh: 'C++ 程序从 int main() 开始运行。\nmain() 的大括号 { } 里面的语句,会从上到下一条一条执行。\n每条语句最后要写分号 ;,就像一句话最后的句号。\nreturn 0; 表示程序正常结束,写在 main() 的最后。',
      en: 'A C++ program starts running at int main().\nThe statements inside main()\'s braces { } run one by one, from top to bottom.\nEach statement ends with a semicolon ; — like the full stop at the end of a sentence.\nreturn 0; means the program finished normally. It goes last in main().',
    },
    demo: {
      grid: ['#####', '#..G#', '#####'],
      start: { x: 1, y: 1, dir: 1 },
      code: {
        zh: 'int main() {\n  moveForward();  // 第 1 条语句\n  moveForward();  // 第 2 条语句\n  return 0;\n}\n',
        en: 'int main() {\n  moveForward();  // statement 1\n  moveForward();  // statement 2\n  return 0;\n}\n',
      },
      expect: { status: 'success', actions: 2 },
    },
    predict: {
      question: { zh: '运行后,机器人会走几格?', en: 'How many cells will the robot move?' },
      options: [{ zh: '1 格', en: '1 cell' }, { zh: '2 格', en: '2 cells' }, { zh: '3 格', en: '3 cells' }],
      answer: 1,
      why: {
        zh: 'main() 里有两条 moveForward(); 语句,按顺序各执行一次,所以走 2 格。',
        en: 'main() has two moveForward(); statements. Each runs once, in order, so the robot moves 2 cells.',
      },
    },
    challenge: {},
  },

  2: {
    objective: {
      zh: '会调用函数(名字 + 括号 + 分号),并知道 C++ 区分大小写。',
      en: 'Call functions (name + parentheses + semicolon) and know that C++ is case-sensitive.',
    },
    explain: {
      zh: 'moveForward、turnLeft、turnRight 都是函数,也就是机器人能听懂的指令。\n调用函数的写法:名字 + 括号 () + 分号 ;,例如 turnRight();\nC++ 区分大小写:turnRight 可以,turnright 或 TurnRight 都会出错。\nturnLeft(); / turnRight(); 让机器人原地转 90 度,不会移动。\n注意:这些机器人指令是本游戏自带的,不属于标准 C++。',
      en: 'moveForward, turnLeft and turnRight are functions — commands the robot understands.\nTo call a function, write its name + parentheses () + a semicolon ;, e.g. turnRight();\nC++ is case-sensitive: turnRight works, but turnright or TurnRight is an error.\nturnLeft(); / turnRight(); turn the robot 90° on the spot without moving.\nNote: these robot commands belong to this game; they are not part of standard C++.',
    },
    demo: {
      grid: ['####', '#..#', '##G#', '####'],
      start: { x: 1, y: 1, dir: 1 },
      code: {
        zh: 'int main() {\n  moveForward();\n  turnRight();\n  moveForward();\n  return 0;\n}\n',
        en: 'int main() {\n  moveForward();\n  turnRight();\n  moveForward();\n  return 0;\n}\n',
      },
      expect: { status: 'success', actions: 3 },
    },
    predict: {
      question: { zh: '执行 turnRight(); 之后,机器人面朝哪边?', en: 'After turnRight();, which way does the robot face?' },
      options: [{ zh: '北(上)', en: 'North (up)' }, { zh: '东(右)', en: 'East (right)' }, { zh: '南(下)', en: 'South (down)' }, { zh: '西(左)', en: 'West (left)' }],
      answer: 2,
      why: {
        zh: '机器人一开始面朝东(右),向右转 90 度后面朝南(下)。',
        en: 'The robot starts facing East (right). Turning right by 90° makes it face South (down).',
      },
    },
    challenge: {},
  },

  3: {
    objective: {
      zh: '会写 // 和 /* */ 注释,知道程序运行时会跳过注释。',
      en: 'Write // and /* */ comments, and know the program skips them.',
    },
    explain: {
      zh: '// 后面直到这一行结束,都是注释。\n/* 和 */ 之间也是注释,可以跨好几行。\n注释是写给人看的说明,程序运行时会完全跳过。\n好的注释说明「为什么这样写」,让别人(和以后的你)看得懂。',
      en: 'Everything after // until the end of the line is a comment.\nAnything between /* and */ is a comment too, and can span several lines.\nComments are notes for people; the program skips them completely.\nGood comments explain why the code does something, for others and for future you.',
    },
    demo: {
      grid: ['#####', '#.*G#', '#####'],
      start: { x: 1, y: 1, dir: 1 },
      code: {
        zh: 'int main() {\n  moveForward();   // 走到水晶上\n  // pickUp();     这一行变成了注释\n  moveForward();\n  return 0;\n}\n',
        en: 'int main() {\n  moveForward();   // walk onto the gem\n  // pickUp();     this line became a comment\n  moveForward();\n  return 0;\n}\n',
      },
      expect: { status: 'incomplete', actions: 2 },
    },
    predict: {
      question: { zh: '机器人会捡到水晶吗?', en: 'Will the robot pick up the gem?' },
      options: [{ zh: '会', en: 'Yes' }, { zh: '不会', en: 'No' }],
      answer: 1,
      why: {
        zh: 'pickUp(); 写在 // 后面,变成了注释,程序会跳过它,所以水晶还留在地上。',
        en: 'pickUp(); comes after //, so it is a comment. The program skips it and the gem stays on the floor.',
      },
    },
    challenge: { minComments: 1 },
  },

  6: {
    objective: {
      zh: '会用 bool、! 和 while 循环:条件为 true 时一直重复。',
      en: 'Use bool, ! and while loops: repeat while a condition is true.',
    },
    explain: {
      zh: 'isWallAhead() 会回答一个 bool 值:true(是)或 false(否)。它只是看一看,不算一步。\n! 表示「不是」:!isWallAhead() 就是「前面没有墙」。\nwhile (条件) { ... }:只要条件是 true,就一直重复大括号里的语句;条件变成 false,循环结束,接着执行后面的语句。\n大括号 { } 把几条语句包成一组,叫作代码块。{ 和 } 必须成对出现。',
      en: 'isWallAhead() answers with a bool value: true or false. It only looks; it is not a step.\n! means "not": !isWallAhead() means "no wall ahead".\nwhile (condition) { ... } repeats the statements in the braces as long as the condition is true. When it becomes false, the loop ends and the code after it runs.\nBraces { } group statements into a block. Every { needs a matching }.',
    },
    demo: {
      grid: ['#######', '#....G#', '#######'],
      start: { x: 1, y: 1, dir: 1 },
      code: {
        zh: 'int main() {\n  // 前面没有墙,就一直往前走\n  while (!isWallAhead()) {\n    moveForward();\n  }\n  return 0;\n}\n',
        en: 'int main() {\n  // keep walking while there is no wall ahead\n  while (!isWallAhead()) {\n    moveForward();\n  }\n  return 0;\n}\n',
      },
      expect: { status: 'success', actions: 4 },
    },
    predict: {
      question: { zh: '循环里的 moveForward(); 会执行几次?', en: 'How many times will moveForward(); inside the loop run?' },
      options: [{ zh: '1 次', en: 'Once' }, { zh: '4 次', en: '4 times' }, { zh: '一直执行,停不下来', en: 'Forever, it never stops' }],
      answer: 1,
      why: {
        zh: '每走一格都会重新检查条件。走了 4 格后前面是墙,!isWallAhead() 变成 false,循环结束。',
        en: 'The condition is checked again before every step. After 4 steps there is a wall ahead, !isWallAhead() becomes false, and the loop ends.',
      },
    },
    challenge: { uses: ['While'], maxCalls: { moveForward: 2 } },
  },

  4: {
    objective: {
      zh: '会用 for 循环和 int 变量,把一件事重复固定的次数。',
      en: 'Use a for loop and an int variable to repeat something a set number of times.',
    },
    explain: {
      zh: '知道要重复几次时,用 for 循环最方便:for (int i = 0; i < 3; i++) { ... }\n① int i = 0:声明整数变量 i,从 0 开始(只在循环开始时执行一次)\n② i < 3:每一轮开始前检查,true 才执行大括号里的语句\n③ i++:每一轮结束后,i 加 1\n所以 i 依次是 0、1、2,一共执行 3 次;i 变成 3 时条件为 false,循环结束。\n按「下一步」可以在「执行详情」里看到 i 的变化。',
      en: 'When you know how many times to repeat, a for loop is easiest: for (int i = 0; i < 3; i++) { ... }\n① int i = 0 — declare an int variable i starting at 0 (runs once, when the loop starts)\n② i < 3 — checked before every round; the braces run only while it is true\n③ i++ — after every round, add 1 to i\nSo i is 0, 1, 2: three rounds. When i becomes 3 the condition is false and the loop ends.\nPress "Next step" to watch i change in "Execution details".',
    },
    demo: {
      grid: ['######', '#...G#', '######'],
      start: { x: 1, y: 1, dir: 1 },
      code: {
        zh: 'int main() {\n  for (int i = 0; i < 3; i++) {\n    moveForward();\n  }\n  return 0;\n}\n',
        en: 'int main() {\n  for (int i = 0; i < 3; i++) {\n    moveForward();\n  }\n  return 0;\n}\n',
      },
      expect: { status: 'success', actions: 3, lastValue: { i: 3 } },
    },
    predict: {
      question: { zh: '循环结束时,i 的值是多少?', en: 'What is the value of i when the loop ends?' },
      options: [{ zh: '2', en: '2' }, { zh: '3', en: '3' }, { zh: '4', en: '4' }],
      answer: 1,
      why: {
        zh: 'i 是 0、1、2 时条件都是 true;第三轮之后 i++ 让 i 变成 3,i < 3 是 false,循环停止。所以最后 i 是 3,但循环体只执行了 3 次。',
        en: 'For i = 0, 1, 2 the condition is true. After round three, i++ makes i equal 3, i < 3 is false, and the loop stops. So i ends at 3, but the body ran only 3 times.',
      },
    },
    practice: {
      zh: 'int main() {\n  // 旗子在 9 格外:把 1 改成正确的次数\n  for (int i = 0; i < 1; i++) {\n    moveForward();\n  }\n  return 0;\n}\n',
      en: 'int main() {\n  // The flag is 9 cells away: change 1 to the right count\n  for (int i = 0; i < 1; i++) {\n    moveForward();\n  }\n  return 0;\n}\n',
    },
    challenge: { uses: ['For'], maxCalls: { moveForward: 1 } },
  },

  5: {
    objective: {
      zh: '知道循环的大括号里可以放好几条语句,而且顺序很重要。',
      en: 'Know that a loop\'s braces can hold several statements, and that their order matters.',
    },
    explain: {
      zh: '循环的大括号 { } 里可以放好几条语句,每一轮都会从上到下全部执行一遍。\n没有大括号时,for 只重复紧跟在它后面的那一条语句——下一行就算缩进了,也不在循环里!缩进只是给人看的。\n顺序也很重要:先 pickUp(); 再 moveForward();,和先走再捡,结果不一样。',
      en: 'A loop\'s braces { } can hold several statements; each round runs all of them, top to bottom.\nWithout braces, for repeats only the one statement right after it. The next line is NOT in the loop, even if it is indented — indentation is only for people.\nOrder matters too: pickUp(); then moveForward(); is different from moving first.',
    },
    demo: {
      grid: ['#####', '#**G#', '#####'],
      start: { x: 1, y: 1, dir: 1 },
      code: {
        zh: 'int main() {\n  for (int i = 0; i < 2; i++)\n    pickUp();\n    moveForward();   // 没有大括号:这一行不在循环里!\n  return 0;\n}\n',
        en: 'int main() {\n  for (int i = 0; i < 2; i++)\n    pickUp();\n    moveForward();   // no braces: this line is NOT in the loop!\n  return 0;\n}\n',
      },
      expect: { status: 'error', actions: 1 },
    },
    predict: {
      question: { zh: '没有大括号,第二轮循环会做什么?', en: 'With no braces, what happens in the second round?' },
      options: [
        { zh: '捡起第二颗水晶', en: 'Pick up the second gem' },
        { zh: '在原地再捡一次,但这里已经没有水晶了', en: 'Try to pick up again on the same cell, which is now empty' },
        { zh: '走到旗子那里', en: 'Walk to the flag' },
      ],
      answer: 1,
      why: {
        zh: '没有大括号,循环只重复 pickUp();,机器人没有移动就又捡了一次,所以出错。改成 for (...) { pickUp(); moveForward(); } 就对了。',
        en: 'Without braces the loop repeats only pickUp();. The robot never moves, picks up on the same empty cell again, and gets an error. Writing for (...) { pickUp(); moveForward(); } fixes it.',
      },
    },
    practice: {
      zh: 'int main() {\n  // 每一格:先 pickUp(); 再 moveForward();\n  // 把 pickUp(); 也放进循环的大括号里\n  for (int i = 0; i < 5; i++) {\n    moveForward();\n  }\n  moveForward();\n  return 0;\n}\n',
      en: 'int main() {\n  // Each cell: pickUp(); first, then moveForward();\n  // Put pickUp(); inside the loop\'s braces too\n  for (int i = 0; i < 5; i++) {\n    moveForward();\n  }\n  moveForward();\n  return 0;\n}\n',
    },
    challenge: { uses: ['For'], maxCalls: { pickUp: 1, moveForward: 2 } },
  },

  9: {
    objective: {
      zh: '会用 if 判断:条件为 true 才执行,false 就跳过。',
      en: 'Use if: run a statement only when a condition is true, skip it when false.',
    },
    explain: {
      zh: 'if (条件) 语句;——条件是 true 才执行;是 false 就跳过,不会出错。\n例:if (isItemHere()) pickUp(); 只有脚下有水晶时才捡。\nif 后面只有一条语句时可以不写大括号;有两条或更多,一定要用 { } 包起来。\n把 if 放进循环里,就能每走一格检查一次。',
      en: 'if (condition) statement; runs the statement only when the condition is true; when false it is skipped, with no error.\nExample: if (isItemHere()) pickUp(); picks up only when there is a gem underfoot.\nWith one statement after if you may leave out the braces; with two or more you must use { }.\nPut an if inside a loop to check every cell as you go.',
    },
    demo: {
      grid: ['#######', '#.*.*G#', '#######'],
      start: { x: 1, y: 1, dir: 1 },
      code: {
        zh: 'int main() {\n  while (!isWallAhead()) {\n    if (isItemHere()) pickUp();  // 有水晶才捡\n    moveForward();\n  }\n  return 0;\n}\n',
        en: 'int main() {\n  while (!isWallAhead()) {\n    if (isItemHere()) pickUp();  // pick up only if there is a gem\n    moveForward();\n  }\n  return 0;\n}\n',
      },
      expect: { status: 'success', actions: 6 },
    },
    predict: {
      question: { zh: 'pickUp(); 一共会执行几次?', en: 'How many times will pickUp(); run?' },
      options: [{ zh: '1 次', en: 'Once' }, { zh: '2 次', en: 'Twice' }, { zh: '4 次', en: '4 times' }],
      answer: 1,
      why: {
        zh: '循环检查了 4 个格子,但只有 2 个格子有水晶,isItemHere() 只有 2 次是 true,所以 pickUp(); 只执行 2 次。',
        en: 'The loop checks 4 cells, but only 2 have a gem. isItemHere() is true only twice, so pickUp(); runs twice.',
      },
    },
    challenge: { uses: ['If', 'While'] },
  },

  7: {
    objective: {
      zh: '会用 if / else 在两条路里选一条,会用 bool 变量记住 true 或 false。',
      en: 'Use if / else to choose one of two paths, and a bool variable to remember true or false.',
    },
    explain: {
      zh: 'if (条件) { A } else { B }:条件为 true 执行 A,否则执行 B——两条路一定会走其中一条。\nbool 变量可以记住 true 或 false:bool goRight = true;\ngoRight = !goRight; 把 true 变成 false、false 变成 true,很适合「轮流」。',
      en: 'if (condition) { A } else { B } runs A when the condition is true, otherwise B — exactly one of the two always runs.\nA bool variable remembers true or false: bool goRight = true;\ngoRight = !goRight; turns true into false and false into true — handy for taking turns.',
    },
    demo: {
      grid: ['#####', '#G..#', '##.##', '#####'],
      start: { x: 2, y: 2, dir: 0 },
      code: {
        zh: 'int main() {\n  bool goRight = false;\n  moveForward();\n  if (goRight) {\n    turnRight();\n  } else {\n    turnLeft();\n  }\n  moveForward();\n  return 0;\n}\n',
        en: 'int main() {\n  bool goRight = false;\n  moveForward();\n  if (goRight) {\n    turnRight();\n  } else {\n    turnLeft();\n  }\n  moveForward();\n  return 0;\n}\n',
      },
      expect: { status: 'success', actions: 3 },
    },
    predict: {
      question: { zh: 'goRight 是 false,机器人会往哪边转?', en: 'goRight is false. Which way will the robot turn?' },
      options: [
        { zh: '向右(执行 if 部分)', en: 'Right (the if part runs)' },
        { zh: '向左(执行 else 部分)', en: 'Left (the else part runs)' },
        { zh: '不转', en: 'It does not turn' },
      ],
      answer: 1,
      why: {
        zh: '条件 goRight 是 false,所以跳过 if 的大括号,执行 else 里的 turnLeft();。',
        en: 'The condition goRight is false, so the if braces are skipped and turnLeft(); in the else part runs.',
      },
    },
    challenge: { uses: ['IfElse', 'BoolVar'] },
  },

  8: {
    objective: {
      zh: '会定义和调用自己的 void 函数,把重复的步骤只写一次。',
      en: 'Define and call your own void function, so repeated steps are written once.',
    },
    explain: {
      zh: '定义函数的写法:返回类型 名字() { 语句 }\nvoid 表示这个函数只做事,不返回值。\n定义好以后,写 名字(); 就能调用它,函数里的语句会全部执行一遍——重复的步骤只需写一次。\nC++ 要求先声明后使用:函数要写在 main() 前面,或者先在前面写一行声明,例如 void hop();',
      en: 'Define a function like this: return-type name() { statements }\nvoid means the function just does its job and returns no value.\nAfter that, name(); calls it and all its statements run — repeated steps are written only once.\nC++ needs a declaration before use: put the function above main(), or first add a declaration line such as void hop();',
    },
    demo: {
      grid: ['#######', '#....G#', '#######'],
      start: { x: 1, y: 1, dir: 1 },
      code: {
        zh: '// 定义函数:往前跳 2 格\nvoid hop() {\n  moveForward();\n  moveForward();\n}\n\nint main() {\n  hop();\n  hop();\n  return 0;\n}\n',
        en: '// Define a function: hop 2 cells forward\nvoid hop() {\n  moveForward();\n  moveForward();\n}\n\nint main() {\n  hop();\n  hop();\n  return 0;\n}\n',
      },
      expect: { status: 'success', actions: 4 },
    },
    predict: {
      question: { zh: '机器人一共走几格?', en: 'How many cells does the robot move in total?' },
      options: [{ zh: '2 格', en: '2 cells' }, { zh: '4 格', en: '4 cells' }, { zh: '6 格', en: '6 cells' }],
      answer: 1,
      why: {
        zh: 'hop() 里走 2 格,main() 调用了 hop() 两次,所以一共 2 × 2 = 4 格。',
        en: 'hop() moves 2 cells and main() calls hop() twice, so 2 × 2 = 4 cells.',
      },
    },
    practice: {
      zh: '// 定义一个函数:走 3 步再右转\nvoid side() {\n  // 在这里写:走 3 步,再 turnRight();\n}\n\nint main() {\n  side();\n  // 再调用 side(); 两次,然后走 1 步到旗子\n  return 0;\n}\n',
      en: '// Define a function: walk 3 steps, then turn right\nvoid side() {\n  // Write here: 3 steps, then turnRight();\n}\n\nint main() {\n  side();\n  // Call side(); two more times, then take 1 step to the flag\n  return 0;\n}\n',
    },
    challenge: { minFunctions: 1, maxCalls: { moveForward: 2 } },
  },

  10: {
    objective: {
      zh: '会写带参数的函数,让同一个函数每次做稍有不同的事。',
      en: 'Write a function with a parameter, so one function can do slightly different things each call.',
    },
    explain: {
      zh: '函数可以带参数:void walk(int n) { ... }\n参数也要写类型:int n 表示 n 是整数。\n调用时把值写进括号:walk(3); 时 n 是 3,walk(1); 时 n 是 1。\n参数是复制进去的值:在函数里改 n,不会影响调用它的地方。',
      en: 'A function can take a parameter: void walk(int n) { ... }\nParameters need a type too: int n means n is an integer.\nPut the value in the parentheses when calling: with walk(3); n is 3, with walk(1); n is 1.\nA parameter is a copy: changing n inside the function does not change anything where it was called.',
    },
    demo: {
      grid: ['######', '#....#', '####G#', '######'],
      start: { x: 1, y: 1, dir: 1 },
      code: {
        zh: 'void walk(int n) {\n  for (int i = 0; i < n; i++) {\n    moveForward();\n  }\n}\n\nint main() {\n  walk(3);\n  turnRight();\n  walk(1);\n  return 0;\n}\n',
        en: 'void walk(int n) {\n  for (int i = 0; i < n; i++) {\n    moveForward();\n  }\n}\n\nint main() {\n  walk(3);\n  turnRight();\n  walk(1);\n  return 0;\n}\n',
      },
      expect: { status: 'success', actions: 5 },
    },
    predict: {
      question: { zh: '第二次调用 walk(1); 时,n 是多少?', en: 'In the second call, walk(1);, what is n?' },
      options: [{ zh: '3', en: '3' }, { zh: '1', en: '1' }, { zh: '4', en: '4' }],
      answer: 1,
      why: {
        zh: '每次调用都会把括号里的值复制给 n:第一次 n 是 3,第二次 n 是 1。按「下一步」可以看到「调用 walk(n = 1)」这一步。',
        en: 'Each call copies the value in the parentheses into n: 3 the first time, 1 the second. Press "Next step" to see the "Call walk(n = 1)" step.',
      },
    },
    challenge: { minParamFunctions: 1 },
  },
};

const MISSION_MODES = ['guided', 'practice', 'challenge'];

// Lesson demo as a level-like object (what engine.js and the interpreter run on).
function lessonDemoLevel(levelId) {
  const lesson = LESSONS[levelId];
  return lesson ? { id: 'lesson-' + levelId, grid: lesson.demo.grid, start: lesson.demo.start } : null;
}

// Starter code for a mission version. Challenge gets an empty main() with the goal as comments.
function missionStarter(level, mode, lang, ruleTexts) {
  const lesson = LESSONS[level.id];
  if (mode === 'practice' && lesson && lesson.practice) return lesson.practice[lang] || lesson.practice.zh;
  if (mode === 'challenge') {
    const head = lang === 'en' ? '// Challenge: write it yourself.' : '// 挑战:自己写出完整程序。';
    const rules = (ruleTexts || []).map((r) => '\n  // · ' + r).join('');
    return `int main() {\n  ${head}${rules}\n  return 0;\n}\n`;
  }
  return level.starter.cpp[lang] || level.starter.cpp.zh;
}

// Every rule of a challenge as a list: { rule, arg?, limit? }.
function challengeRuleList(rules) {
  return [
    ...(rules.uses || []).map((u) => ({ rule: 'uses', arg: u })),
    ...Object.entries(rules.maxCalls || {}).map(([name, max]) => ({ rule: 'maxCalls', arg: name, limit: max })),
    ...['minFunctions', 'minParamFunctions', 'minComments'].filter((k) => rules[k]).map((k) => ({ rule: k, limit: rules[k] })),
  ];
}

// The rules a run's code structure (interpreter stats) does not meet; empty = all met.
function unmetChallengeRules(rules, stats) {
  const s = stats && typeof stats === 'object' ? stats : {};
  const calls = s.calls || {};
  const uses = Array.isArray(s.uses) ? s.uses : [];
  const count = { minFunctions: s.functions, minParamFunctions: s.paramFunctions, minComments: s.comments };
  return challengeRuleList(rules).filter((r) => {
    if (r.rule === 'uses') return !uses.includes(r.arg);
    if (r.rule === 'maxCalls') return (calls[r.arg] || 0) > r.limit;
    return (count[r.rule] || 0) < r.limit;
  });
}

if (typeof module !== 'undefined') {
  module.exports = { LESSONS, MISSION_MODES, lessonDemoLevel, missionStarter, unmetChallengeRules, challengeRuleList };
}
