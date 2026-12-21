/*
 * Debugging Missions: a separate track of broken programs to fix.
 * Ids are 'D01'..'D10' — their own namespace, never mixed with the stable
 * level ids in js/levels.js. A mission unlocks when its prerequisite level
 * (a stable level id) is complete.
 *
 * Each mission: expected behaviour, broken code, a "what is wrong?" question,
 * three hints (observation → concept → where to look), a reference solution,
 * an explanation shown after the fix, and rules the fix must meet (same rule
 * format as challenge mode in js/lessons.js), so a fix has to work AND use
 * the idea being practised. Any program that passes counts; the reference
 * solution is only one of them.
 * Grid legend as in levels.js. brokenReason is what the broken code does
 * (checked by tests/debug-missions.test.js).
 */
const DEBUG_MISSIONS = [
  {
    id: 'D01',
    prereq: 1,
    title: { zh: '少了一个分号', en: 'A missing semicolon' },
    concept: { zh: '分号 ;', en: 'Semicolons ;' },
    objective: {
      zh: '看懂「缺少分号」的错误信息,找到它真正指的那一行。',
      en: 'Read a "missing semicolon" error and find the line it really means.',
    },
    expected: { zh: '机器人向下走 3 格,到达旗子。', en: 'The robot moves 3 cells down and reaches the flag.' },
    grid: ['###', '#.#', '#.#', '#.#', '#G#', '###'],
    start: { x: 1, y: 1, dir: 2 },
    broken: 'int main() {\n  moveForward();\n  moveForward()\n  moveForward();\n  return 0;\n}\n',
    brokenReason: 'missingSemicolon',
    cause: {
      options: [
        { zh: '少写了一次 moveForward();', en: 'One moveForward(); is missing' },
        { zh: '有一条语句末尾少了分号', en: 'A statement is missing its semicolon' },
        { zh: 'return 0; 写错了位置', en: 'return 0; is in the wrong place' },
      ],
      answer: 1,
    },
    hints: [
      { zh: '按「运行」:程序根本没有开始,机器人一步也没动。错误信息说的是哪一行?', en: 'Press Run: the program never starts and the robot does not move. Which line does the error mention?' },
      { zh: 'C++ 的每条语句都以分号 ; 结尾。没有分号,编译器会以为这条语句还没写完。', en: 'Every C++ statement ends with a semicolon ;. Without it, the compiler thinks the statement is not finished.' },
      { zh: '一行一行看三条 moveForward:哪一条的末尾和别的不一样?', en: 'Look at the three moveForward lines one by one: which one ends differently?' },
    ],
    solution: 'int main() {\n  moveForward();\n  moveForward();\n  moveForward();\n  return 0;\n}\n',
    explain: {
      zh: '第 3 行 moveForward() 后面少了分号。在真正的 C++ 编译器里,往往读到下一行才发现语句没结束,所以错误常常指向下一行 —— 遇到「缺少分号」,也要看看上一行。',
      en: 'Line 3, moveForward(), had no semicolon. A real C++ compiler often only notices on the next line, so its error may point one line too far — for "missing semicolon", also check the line above.',
    },
    rules: {},
  },
  {
    id: 'D02',
    prereq: 2,
    title: { zh: '大小写不对', en: 'Wrong capital letter' },
    concept: { zh: '区分大小写', en: 'Case-sensitivity' },
    objective: {
      zh: '知道 C++ 区分大小写,函数名必须一字不差。',
      en: 'Know that C++ is case-sensitive: a function name must match exactly.',
    },
    expected: { zh: '机器人走 1 格,右转,再走 2 格到旗子。', en: 'The robot moves 1 cell, turns right, then moves 2 cells to the flag.' },
    grid: ['#####', '#..##', '##.##', '##G##', '#####'],
    start: { x: 1, y: 1, dir: 1 },
    broken: 'int main() {\n  moveForward();\n  TurnRight();\n  moveForward();\n  moveForward();\n  return 0;\n}\n',
    brokenReason: 'caseHint',
    cause: {
      options: [
        { zh: '机器人应该左转', en: 'The robot should turn left' },
        { zh: '少走了一步', en: 'One step is missing' },
        { zh: '有一个函数名的大小写写错了', en: 'A function name has the wrong capital letter' },
      ],
      answer: 2,
    },
    hints: [
      { zh: '程序没有运行。错误信息说有一个名字它不认识。', en: 'The program did not run. The error says there is a name it does not know.' },
      { zh: 'C++ 区分大小写:A 和 a 是不同的字母,所以 Name 和 name 是两个不同的名字。', en: 'C++ is case-sensitive: A and a are different letters, so Name and name are different names.' },
      { zh: '把第 3 行的函数名和「概念」里的写法逐个字母比较。', en: 'Compare the function name on line 3 with the correct spelling, letter by letter.' },
    ],
    solution: 'int main() {\n  moveForward();\n  turnRight();\n  moveForward();\n  moveForward();\n  return 0;\n}\n',
    explain: {
      zh: '函数叫 turnRight,不是 TurnRight。只差一个大写字母,对 C++ 来说就是一个没有定义过的名字。',
      en: 'The function is turnRight, not TurnRight. One capital letter makes it a name C++ has never seen.',
    },
    rules: {},
  },
  {
    id: 'D03',
    prereq: 2,
    title: { zh: '顺序弄反了', en: 'Steps in the wrong order' },
    concept: { zh: '语句的顺序', en: 'Statement order' },
    objective: {
      zh: '知道语句从上到下按顺序执行,顺序不同,结果就不同。',
      en: 'Know that statements run top to bottom, so a different order gives a different result.',
    },
    expected: { zh: '机器人先向下走 1 格,再左转,向右走 2 格到旗子。', en: 'The robot moves 1 cell down, turns left, then moves 2 cells right to the flag.' },
    grid: ['#####', '#.###', '#..G#', '#####'],
    start: { x: 1, y: 1, dir: 2 },
    broken: 'int main() {\n  turnLeft();\n  moveForward();\n  moveForward();\n  moveForward();\n  return 0;\n}\n',
    brokenReason: 'hitWall',
    cause: {
      options: [
        { zh: '机器人转弯转得太早了', en: 'The robot turns too early' },
        { zh: '应该用 turnRight(); 而不是 turnLeft();', en: 'It should be turnRight(); instead of turnLeft();' },
        { zh: 'moveForward(); 写多了', en: 'There are too many moveForward(); calls' },
      ],
      answer: 0,
    },
    hints: [
      { zh: '用「下一步」看:机器人第一步之前面向哪里?撞墙时在哪一格?', en: 'Use Next step: which way does the robot face before its first move? Where does it hit the wall?' },
      { zh: '程序从上到下一条一条执行。同样的几条语句,换个顺序,机器人走的路就不一样。', en: 'The program runs one statement at a time, top to bottom. The same statements in another order make a different path.' },
      { zh: '看前两行:机器人应该先走,还是先转?', en: 'Look at the first two lines: should the robot move first or turn first?' },
    ],
    solution: 'int main() {\n  moveForward();\n  turnLeft();\n  moveForward();\n  moveForward();\n  return 0;\n}\n',
    explain: {
      zh: '机器人一开始面向下方。要先 moveForward(); 走到转角,再 turnLeft();。先转弯的话,它面向右边的墙,第一步就撞上了。',
      en: 'The robot starts facing down. It must moveForward(); to the corner first, then turnLeft();. Turning first makes it face the wall on the right, so its first step hits it.',
    },
    rules: {},
  },
  {
    id: 'D04',
    prereq: 6,
    title: { zh: 'while 条件写反了', en: 'A while condition the wrong way round' },
    concept: { zh: 'while 的条件', en: 'while conditions' },
    objective: {
      zh: '知道 while 在条件为 true 时才执行循环体,会用 ! 把条件反过来。',
      en: 'Know that while runs its body only while the condition is true, and use ! to flip a condition.',
    },
    expected: { zh: '机器人一直往前走,直到前面是墙,停在旗子上。', en: 'The robot keeps moving until a wall is ahead, stopping on the flag.' },
    grid: ['#######', '#....G#', '#######'],
    start: { x: 1, y: 1, dir: 1 },
    broken: 'int main() {\n  while (isWallAhead()) {\n    moveForward();\n  }\n  return 0;\n}\n',
    brokenReason: 'notAtGoal',
    cause: {
      options: [
        { zh: '循环条件写反了,一开始就是 false', en: 'The loop condition is backwards and is false from the start' },
        { zh: '循环体里少了 turnRight();', en: 'turnRight(); is missing from the loop body' },
        { zh: 'while 循环永远不会结束', en: 'The while loop never ends' },
      ],
      answer: 0,
    },
    hints: [
      { zh: '程序运行了,但机器人一步也没走。打开「执行详情」,看看条件第一次判断的结果。', en: 'The program runs but the robot never moves. Open "Execution details" and look at the first condition result.' },
      { zh: 'while (条件) 只有在条件为 true 时才执行循环体。! 可以把 true 变成 false,把 false 变成 true。', en: 'while (condition) runs its body only while the condition is true. ! turns true into false and false into true.' },
      { zh: '一开始前面有墙吗?我们想要的是「前面没有墙就继续走」。', en: 'Is there a wall ahead at the start? We want "keep going while there is NO wall ahead".' },
    ],
    solution: 'int main() {\n  while (!isWallAhead()) {\n    moveForward();\n  }\n  return 0;\n}\n',
    explain: {
      zh: 'isWallAhead() 一开始是 false(前面没墙),所以 while (isWallAhead()) 一次都不执行。改成 while (!isWallAhead()),意思是「前面不是墙就继续走」。',
      en: 'isWallAhead() starts as false (no wall ahead), so while (isWallAhead()) never runs. while (!isWallAhead()) means "keep going while there is no wall ahead".',
    },
    rules: { uses: ['While'], maxCalls: { moveForward: 1 } },
  },
  {
    id: 'D05',
    prereq: 4,
    title: { zh: '多走了一步', en: 'One step too many' },
    concept: { zh: '差一错误(off-by-one)', en: 'Off-by-one errors' },
    objective: {
      zh: '会数 for 循环执行几次,分清 < 和 <=。',
      en: 'Count how many times a for loop runs, and tell < from <=.',
    },
    expected: { zh: '机器人向右走 5 格,停在旗子上。', en: 'The robot moves 5 cells right and stops on the flag.' },
    grid: ['########', '#.....G#', '########'],
    start: { x: 1, y: 1, dir: 1 },
    broken: 'int main() {\n  for (int i = 0; i <= 5; i++) {\n    moveForward();\n  }\n  return 0;\n}\n',
    brokenReason: 'hitWall',
    cause: {
      options: [
        { zh: '循环多执行了一次', en: 'The loop runs one extra time' },
        { zh: 'i++ 应该写成 i--', en: 'i++ should be i--' },
        { zh: '循环少执行了一次', en: 'The loop runs one time too few' },
      ],
      answer: 0,
    },
    hints: [
      { zh: '机器人走过了旗子,撞到墙上。它一共走了几步?应该走几步?', en: 'The robot walks past the flag into the wall. How many steps did it take? How many should it take?' },
      { zh: 'i 从 0 开始:i < 5 时 i 是 0、1、2、3、4,共 5 次;i <= 5 还要再加上 5,共 6 次。', en: 'With i starting at 0: i < 5 gives 0, 1, 2, 3, 4 — 5 times; i <= 5 adds 5 — 6 times.' },
      { zh: '看第 2 行 for 的条件部分。', en: 'Look at the condition part of the for on line 2.' },
    ],
    solution: 'int main() {\n  for (int i = 0; i < 5; i++) {\n    moveForward();\n  }\n  return 0;\n}\n',
    explain: {
      zh: '从 0 开始数到 <= 5 一共是 6 次。想重复 n 次,常见写法是 for (int i = 0; i < n; i++)。',
      en: 'Counting from 0 while <= 5 is 6 times. To repeat n times, the usual form is for (int i = 0; i < n; i++).',
    },
    rules: { uses: ['For'], maxCalls: { moveForward: 1 } },
  },
  {
    id: 'D06',
    prereq: 5,
    title: { zh: '大括号不见了', en: 'Missing braces' },
    concept: { zh: '循环的大括号', en: 'Loop braces' },
    objective: {
      zh: '知道没有大括号的 for 只重复紧跟着的一条语句,缩进不会改变这一点。',
      en: 'Know that a for without braces repeats only the next statement; indentation does not change that.',
    },
    expected: { zh: '机器人边走边捡起 3 颗水晶,然后走到旗子。', en: 'The robot collects 3 gems as it walks, then reaches the flag.' },
    grid: ['#######', '#***.G#', '#######'],
    start: { x: 1, y: 1, dir: 1 },
    broken: 'int main() {\n  for (int i = 0; i < 3; i++)\n    pickUp();\n    moveForward();\n  moveForward();\n  return 0;\n}\n',
    brokenReason: 'nothingToPickUp',
    cause: {
      options: [
        { zh: '循环次数应该是 4', en: 'The loop should run 4 times' },
        { zh: 'pickUp(); 和 moveForward(); 应该换位置', en: 'pickUp(); and moveForward(); should swap places' },
        { zh: '只有 pickUp(); 在循环里,moveForward(); 不在', en: 'Only pickUp(); is in the loop; moveForward(); is not' },
      ],
      answer: 2,
    },
    hints: [
      { zh: '用「下一步」看:第二次 pickUp(); 的时候,机器人走了没有?', en: 'Use Next step: has the robot moved before the second pickUp();?' },
      { zh: 'for 后面不加 { },只有紧跟着的那一条语句会被重复。缩进只是给人看的,C++ 不管。', en: 'Without { }, a for repeats only the one statement right after it. Indentation is only for people; C++ ignores it.' },
      { zh: '想让第 3、4 行一起重复,要用什么把它们包起来?', en: 'To repeat lines 3 and 4 together, what do you need to wrap them in?' },
    ],
    solution: 'int main() {\n  for (int i = 0; i < 3; i++) {\n    pickUp();\n    moveForward();\n  }\n  moveForward();\n  return 0;\n}\n',
    explain: {
      zh: '没有大括号时,for 只重复 pickUp();。机器人在同一格捡了第二次,那里已经没有水晶了。用 { } 把 pickUp(); 和 moveForward(); 一起包进循环。',
      en: 'Without braces the for repeats only pickUp();, so the robot picks up twice on the same cell, which is empty by then. Wrap pickUp(); and moveForward(); together in { }.',
    },
    rules: { uses: ['For'], maxCalls: { pickUp: 1 } },
  },
  {
    id: 'D07',
    prereq: 9,
    title: { zh: '条件判断反了', en: 'A condition that means the opposite' },
    concept: { zh: 'bool 条件和 !', en: 'Boolean conditions and !' },
    objective: {
      zh: '读懂 if 里的条件,知道 ! 会把意思反过来。',
      en: 'Read the condition in an if, and know that ! flips its meaning.',
    },
    expected: { zh: '机器人一路走到墙边,遇到有水晶的格子就捡起来。', en: 'The robot walks to the wall, picking up a gem on every cell that has one.' },
    grid: ['########', '#.*.*.G#', '########'],
    start: { x: 1, y: 1, dir: 1 },
    broken: 'int main() {\n  while (!isWallAhead()) {\n    moveForward();\n    if (!isItemHere()) {\n      pickUp();\n    }\n  }\n  return 0;\n}\n',
    brokenReason: 'nothingToPickUp',
    cause: {
      options: [
        { zh: 'if 的条件反了:在没有水晶的格子捡', en: 'The if condition is reversed: it picks up where there is no gem' },
        { zh: 'while 的条件反了', en: 'The while condition is reversed' },
        { zh: 'pickUp(); 应该放在 moveForward(); 前面', en: 'pickUp(); should come before moveForward();' },
      ],
      answer: 0,
    },
    hints: [
      { zh: '机器人在哪一格出错?那一格有没有水晶?', en: 'On which cell does the robot fail? Is there a gem on that cell?' },
      { zh: 'isItemHere() 在有水晶时是 true。! 把它反过来:!isItemHere() 在没有水晶时才是 true。', en: 'isItemHere() is true when there is a gem. ! flips it: !isItemHere() is true only when there is NO gem.' },
      { zh: '看第 4 行 if 的条件:我们想在什么情况下捡?', en: 'Look at the if condition on line 4: when do we want to pick up?' },
    ],
    solution: 'int main() {\n  while (!isWallAhead()) {\n    moveForward();\n    if (isItemHere()) {\n      pickUp();\n    }\n  }\n  return 0;\n}\n',
    explain: {
      zh: 'if (!isItemHere()) 的意思是「这里没有水晶就捡」,正好反了。while 里的 ! 是对的(前面不是墙就走),if 里的 ! 要去掉。',
      en: 'if (!isItemHere()) means "pick up when there is no gem" — the exact opposite. The ! in the while is right (keep going while no wall); the ! in the if must go.',
    },
    rules: { uses: ['If', 'While'], maxCalls: { pickUp: 1 } },
  },
  {
    id: 'D08',
    prereq: 7,
    title: { zh: 'if 和 else 放反了', en: 'if and else swapped' },
    concept: { zh: 'if / else 和 bool 变量', en: 'if / else and bool variables' },
    objective: {
      zh: '知道条件为 true 时执行 if 部分,为 false 时执行 else 部分。',
      en: 'Know that the if part runs when the condition is true and the else part when it is false.',
    },
    expected: { zh: '机器人走 2 格,朝旗子那边转弯,再走 1 格到旗子。', en: 'The robot moves 2 cells, turns toward the flag, then moves 1 cell onto it.' },
    grid: ['#####', '###G#', '#...#', '#####'],
    start: { x: 1, y: 2, dir: 1 },
    broken: 'int main() {\n  bool flagOnLeft = true;\n  moveForward();\n  moveForward();\n  if (flagOnLeft) {\n    turnRight();\n  } else {\n    turnLeft();\n  }\n  moveForward();\n  return 0;\n}\n',
    brokenReason: 'hitWall',
    cause: {
      options: [
        { zh: 'flagOnLeft 应该是 false', en: 'flagOnLeft should be false' },
        { zh: 'if 和 else 里的转弯放反了', en: 'The turns in the if and else parts are swapped' },
        { zh: '少走了一步', en: 'One step is missing' },
      ],
      answer: 1,
    },
    hints: [
      { zh: '旗子在机器人的左边还是右边?机器人最后转向了哪边?', en: 'Is the flag on the robot\'s left or right? Which way did it turn?' },
      { zh: '条件为 true,执行 if 后面的 { };为 false,执行 else 后面的 { }。', en: 'When the condition is true, the { } after if runs; when false, the { } after else runs.' },
      { zh: 'flagOnLeft 是 true,所以执行的是第 6 行。「旗子在左边」时应该怎么转?', en: 'flagOnLeft is true, so line 6 runs. If the flag is on the left, which way should the robot turn?' },
    ],
    solution: 'int main() {\n  bool flagOnLeft = true;\n  moveForward();\n  moveForward();\n  if (flagOnLeft) {\n    turnLeft();\n  } else {\n    turnRight();\n  }\n  moveForward();\n  return 0;\n}\n',
    explain: {
      zh: '变量名说「旗子在左边」,值也是 true,所以 if 部分应该 turnLeft();,else 部分才是 turnRight();。把变量改成 false 也能过关,但名字和意思就对不上了 —— 好的代码让名字说真话。',
      en: 'The variable says "flag on the left" and is true, so the if part should turnLeft(); and the else part turnRight();. Setting it to false also passes, but then the name says the wrong thing — good code keeps names truthful.',
    },
    rules: { uses: ['IfElse', 'BoolVar'] },
  },
  {
    id: 'D09',
    prereq: 8,
    title: { zh: '函数没有被调用', en: 'A function that was not called' },
    concept: { zh: '调用自己的函数', en: 'Calling your own function' },
    objective: {
      zh: '知道调用函数要写括号,只写名字不会执行它。',
      en: 'Know that calling a function needs parentheses; the name alone does not run it.',
    },
    expected: { zh: '机器人调用两次 walkTwo(),一共走 4 格到旗子。', en: 'The robot calls walkTwo() twice, moving 4 cells to the flag.' },
    grid: ['#######', '#....G#', '#######'],
    start: { x: 1, y: 1, dir: 1 },
    broken: 'void walkTwo() {\n  moveForward();\n  moveForward();\n}\n\nint main() {\n  walkTwo();\n  walkTwo;\n  return 0;\n}\n',
    brokenReason: 'needCall',
    cause: {
      options: [
        { zh: 'walkTwo 应该写在 main() 后面', en: 'walkTwo should be written after main()' },
        { zh: 'walkTwo() 里应该走 4 步', en: 'walkTwo() should move 4 steps' },
        { zh: '第二次调用少了括号 ()', en: 'The second call is missing its parentheses ()' },
      ],
      answer: 2,
    },
    hints: [
      { zh: '程序没有运行。看错误信息说的是哪一行。', en: 'The program did not run. Check which line the error mentions.' },
      { zh: '调用函数 = 名字 + 括号 () + 分号 ;。只写名字,并没有让函数运行。', en: 'Calling a function = name + parentheses () + semicolon ;. The name alone does not run it.' },
      { zh: '比较 main() 里的两行:它们有什么不同?', en: 'Compare the two lines in main(): how are they different?' },
    ],
    solution: 'void walkTwo() {\n  moveForward();\n  moveForward();\n}\n\nint main() {\n  walkTwo();\n  walkTwo();\n  return 0;\n}\n',
    explain: {
      zh: 'walkTwo; 只是提到了这个函数的名字,并没有调用它。写成 walkTwo(); 才会执行函数里的语句。',
      en: 'walkTwo; only names the function; it does not call it. walkTwo(); runs the statements inside.',
    },
    rules: { minFunctions: 1, maxCalls: { moveForward: 2 } },
  },
  {
    id: 'D10',
    prereq: 10,
    title: { zh: '参数给错了', en: 'The wrong argument' },
    concept: { zh: '函数参数', en: 'Function parameters' },
    objective: {
      zh: '知道调用时括号里的值会传给参数,决定函数这一次怎么做。',
      en: 'Know that the value in the call\'s parentheses goes into the parameter and decides what the function does this time.',
    },
    expected: { zh: '机器人走 3 格,右转,再走 2 格到旗子。', en: 'The robot moves 3 cells, turns right, then moves 2 cells to the flag.' },
    grid: ['#######', '#....##', '####.##', '####G##', '#######'],
    start: { x: 1, y: 1, dir: 1 },
    broken: 'void walk(int n) {\n  for (int i = 0; i < n; i++) {\n    moveForward();\n  }\n}\n\nint main() {\n  walk(4);\n  turnRight();\n  walk(2);\n  return 0;\n}\n',
    brokenReason: 'hitWall',
    cause: {
      options: [
        { zh: 'walk 函数里的循环写错了', en: 'The loop inside walk is wrong' },
        { zh: '第一次调用 walk 时给的数字不对', en: 'The first call to walk passes the wrong number' },
        { zh: '应该用 turnLeft();', en: 'It should use turnLeft();' },
      ],
      answer: 1,
    },
    hints: [
      { zh: '机器人在转弯之前就撞墙了。转弯前它应该走几格?', en: 'The robot hits a wall before it turns. How many cells should it move before turning?' },
      { zh: 'walk(4) 会把 4 传给参数 n,函数里的循环就走 n 步。函数本身没问题,问题在给它的值。', en: 'walk(4) puts 4 into the parameter n, and the loop moves n steps. The function is fine; the value given to it is not.' },
      { zh: '看 main() 里第一次调用 walk 的那一行。', en: 'Look at the first call to walk in main().' },
    ],
    solution: 'void walk(int n) {\n  for (int i = 0; i < n; i++) {\n    moveForward();\n  }\n}\n\nint main() {\n  walk(3);\n  turnRight();\n  walk(2);\n  return 0;\n}\n',
    explain: {
      zh: '函数 walk 写得没错;调用时括号里的数(实参)不对。walk(3) 才会在转角前停下。',
      en: 'The walk function was correct; the number in the call (the argument) was wrong. walk(3) stops at the corner.',
    },
    rules: { minParamFunctions: 1, maxCalls: { moveForward: 1 } },
  },
];

const debugMissionById = (id) => DEBUG_MISSIONS.find((m) => m.id === id) || null;
// The map a mission runs on, in the same shape the engine uses for levels.
const debugMissionLevel = (id) => {
  const m = debugMissionById(id);
  return m ? { id: m.id, grid: m.grid, start: m.start } : null;
};

if (typeof module !== 'undefined') module.exports = { DEBUG_MISSIONS, debugMissionById, debugMissionLevel };
