/*
 * "机器人闯关" / "Robot Quest" track. Each level teaches one C++ idea, in course order:
 * main/; → calls → comments → while → for → loop bodies → if → if/else → functions → parameters.
 * Array order is the play order ("关卡 N"). id is only a stable key for saved progress and
 * code, so it does not match the level number.
 * Grid legend: '#' wall, '.' floor, '*' item, 'G' goal.
 * start.dir — 0=North 1=East 2=South 3=West.
 * Text fields are bilingual: { zh, en }. Use tr(field) (js/i18n.js) to resolve.
 */
const LEVELS = [
  {
    id: 1,
    title: { zh: "第一步 · main() 与分号", en: "First Steps · main() and semicolons" },
    concept: { zh: "main() + 分号 ;", en: "main() + semicolons ;" },
    grid: ["######", "#...G#", "######"],
    start: { x: 1, y: 1, dir: 1 },
    description: {
      zh: "让机器人走到旗子(G)那里。在 main() 里多调用几次 moveForward();",
      en: "Get the robot to the flag (G). Call moveForward(); a few more times inside main().",
    },
    concept_text: {
      zh: "每个 C++ 程序都从 main() 开始运行,大括号 { } 里的语句按顺序一条一条执行。\n像 moveForward(); 和 return 0; 这样的语句,都要以分号 ; 结尾 —— 漏掉分号,程序就不能运行。\n但不是每一行都要分号:以 { 或 } 结尾的行(比如 int main() { 和最后的 })后面不写分号。\nreturn 0; 表示程序正常结束,放在 main() 的最后。",
      en: "Every C++ program starts running at main(). The statements inside its braces { } run one after another, in order.\nStatements such as moveForward(); and return 0; end with a semicolon ; — leave one out and the program won't run.\nNot every line needs one, though: lines ending in { or } (like int main() { and the final }) take no semicolon.\nreturn 0; means the program finished normally. It goes last in main().",
    },
    hint: {
      zh: "旗子在机器人右边 3 格。在 main() 里写三次 moveForward(); —— 别忘了每行的分号。",
      en: "The flag is 3 cells to the right. Write moveForward(); three times inside main() — don't forget the semicolon on each line.",
    },
    starter: {
      cpp: {
        zh: "int main() {\n  // 让机器人走到旗子(G)那里\n  moveForward();\n  return 0;\n}\n",
        en: "int main() {\n  // Get the robot to the flag (G)\n  moveForward();\n  return 0;\n}\n",
      },
    },
  },
  {
    id: 2,
    title: { zh: "转弯 · 调用函数", en: "Turning · calling functions" },
    concept: { zh: "函数调用 + 大小写", en: "Function calls + case" },
    grid: ["#####", "#...#", "###.#", "###G#"],
    start: { x: 1, y: 1, dir: 1 },
    description: {
      zh: "这次路会转弯。走到转角后用 turnRight(); 转向,再继续走。",
      en: "This path turns a corner. Walk to the corner, call turnRight(); to turn, then keep going.",
    },
    concept_text: {
      zh: "moveForward、turnLeft、turnRight 都是「函数」。调用函数的写法是:函数名 + 圆括号 () + 分号 ;,例如 turnRight();\nC++ 区分大小写:turnRight() 可以,turnright() 或 TurnRight() 都会出错。\nturnLeft() / turnRight() 让机器人原地转 90 度,不会移动。\n注意:这些机器人函数是这个游戏提供的,不是标准 C++ 自带的;调用它们的写法和 C++ 一样。",
      en: "moveForward, turnLeft and turnRight are functions. To call one, write its name, parentheses () and a semicolon ;, e.g. turnRight();\nC++ is case-sensitive: turnRight() works, but turnright() or TurnRight() is an error.\nturnLeft() / turnRight() rotate the robot 90° in place without moving it.\nNote: these robot functions come with this game, not with standard C++ — but you call them exactly as in C++.",
    },
    hint: {
      zh: "先 moveForward(); 两次,再 turnRight();,然后 moveForward(); 两次。",
      en: "moveForward(); twice, then turnRight();, then moveForward(); twice more.",
    },
    starter: {
      cpp: {
        zh: "int main() {\n  // 先走到转角,再 turnRight();,然后继续走\n  moveForward();\n  return 0;\n}\n",
        en: "int main() {\n  // Walk to the corner, call turnRight();, then keep going\n  moveForward();\n  return 0;\n}\n",
      },
    },
  },
  {
    id: 3,
    title: { zh: "捡起水晶 · 注释", en: "Picking Up · comments" },
    concept: { zh: "注释 // 和 /* */", en: "Comments // and /* */" },
    grid: ["######", "#.*.G#", "######"],
    start: { x: 1, y: 1, dir: 1 },
    description: {
      zh: "路上有一颗水晶,必须捡起来才能过关 —— 走到那一格,调用 pickUp();",
      en: "There's a gem on the path and you must pick it up — walk onto that cell and call pickUp();",
    },
    concept_text: {
      zh: "// 后面直到行尾的内容是「注释」;/* 和 */ 之间的内容也是注释,可以跨好几行。\n注释是写给人看的说明,程序运行时会完全跳过它们。\n过关条件:所有水晶都被捡起,并且站在旗子上。pickUp() 只能在有水晶的格子上用。",
      en: "Everything after // to the end of the line is a comment; anything between /* and */ is a comment too and can span several lines.\nComments are notes for people — the program skips them completely.\nTo clear a level, pick up every gem and stand on the flag. pickUp() only works on a cell with a gem.",
    },
    hint: {
      zh: "走 1 步到水晶格,pickUp();,再走 2 步到旗子。试着给每一步写一句 // 注释。",
      en: "Move 1 step onto the gem, pickUp();, then 2 more steps to the flag. Try writing a // comment for each step.",
    },
    starter: {
      cpp: {
        zh: "/* 第 3 关\n   先走到水晶那里,pickUp();,再走到旗子 */\nint main() {\n  moveForward();  // 走到水晶那里\n  return 0;\n}\n",
        en: "/* Level 3\n   Walk to the gem, pickUp();, then walk to the flag */\nint main() {\n  moveForward();  // walk to the gem\n  return 0;\n}\n",
      },
    },
  },
  {
    id: 6,
    title: { zh: "感知墙壁 · while 循环", en: "Sensing Walls · while loops" },
    concept: { zh: "bool + ! + while { }", en: "bool + ! + while { }" },
    grid: ["######", "#....#", "####.#", "####G#"],
    start: { x: 1, y: 1, dir: 1 },
    description: {
      zh: "不知道走廊多长?用 isWallAhead() 感知前方,写一个 while 循环走到墙边,再转弯。",
      en: "Don't know how long the hallway is? Sense ahead with isWallAhead(), use a while loop to reach the wall, then turn.",
    },
    concept_text: {
      zh: "isWallAhead() 会返回一个 bool(布尔)值:true(是)或 false(否),不消耗步数。\n! 表示「不是」:!isWallAhead() 就是「前面没有墙」。\nwhile (条件) { ... } 会一直重复大括号 { } 里的语句,直到条件变成 false。\n例:while (!isWallAhead()) { moveForward(); }",
      en: "isWallAhead() returns a bool value: true or false. It doesn't cost a step.\n! means \"not\": !isWallAhead() means \"no wall ahead\".\nwhile (condition) { ... } keeps repeating the statements inside the braces { } until the condition becomes false.\nExample: while (!isWallAhead()) { moveForward(); }",
    },
    hint: {
      zh: "用 while 循环走到墙边,turnRight();,再用一个 while 循环走到旗子。",
      en: "Use a while loop to reach the wall, turnRight();, then another while loop to reach the flag.",
    },
    starter: {
      cpp: {
        zh: "int main() {\n  // 走到墙边再转弯\n  while (!isWallAhead()) {\n    moveForward();\n  }\n  turnRight();\n  return 0;\n}\n",
        en: "int main() {\n  // Walk to the wall, then turn\n  while (!isWallAhead()) {\n    moveForward();\n  }\n  turnRight();\n  return 0;\n}\n",
      },
    },
  },
  {
    id: 4,
    title: { zh: "长走廊 · for 循环", en: "Long Hallway · for loops" },
    concept: { zh: "for 循环 + int 变量", en: "for loop + int variable" },
    grid: ["############", "#.........G#", "############"],
    start: { x: 1, y: 1, dir: 1 },
    description: {
      zh: "这条走廊很长。不要写 9 次 moveForward(); —— 用 for 循环重复执行!",
      en: "This hallway is long. Don't write moveForward(); 9 times — repeat it with a for loop!",
    },
    concept_text: {
      zh: "上一关的 while 适合「不知道要走几步」;已经知道次数时,用 for 更方便。\nfor (int i = 0; i < 9; i++) { ... } 的圆括号里有三部分,用分号隔开:\n① int i = 0 —— 声明一个整数(int)变量 i,从 0 开始\n② i < 9 —— 条件成立就继续循环\n③ i++ —— 每一轮结束后 i 加 1\n所以大括号里的代码会执行 9 次(i = 0, 1, …, 8)。",
      en: "while suits \"I don't know how many steps\"; when you already know the count, for is handier.\nThe parentheses of for (int i = 0; i < 9; i++) { ... } hold three parts separated by semicolons:\n① int i = 0 — declare an integer (int) variable i starting at 0\n② i < 9 — keep looping while this is true\n③ i++ — add 1 to i after each round\nSo the code in the braces runs 9 times (i = 0, 1, …, 8).",
    },
    hint: {
      zh: "for (int i = 0; i < 9; i++) { moveForward(); }",
      en: "for (int i = 0; i < 9; i++) { moveForward(); }",
    },
    starter: {
      cpp: {
        zh: "int main() {\n  // 用 for 循环走到旗子,不要写 9 行 moveForward();\n  for (int i = 0; i < 9; i++) {\n    moveForward();\n  }\n  return 0;\n}\n",
        en: "int main() {\n  // Use a for loop to reach the flag — don't write 9 lines of moveForward();\n  for (int i = 0; i < 9; i++) {\n    moveForward();\n  }\n  return 0;\n}\n",
      },
    },
  },
  {
    id: 5,
    title: { zh: "沿路捡水晶 · 循环里的多条语句", en: "Gem Trail · several statements in a loop" },
    concept: { zh: "循环体里的多条语句", en: "Several statements in a loop" },
    grid: ["#########", "#*****.G#", "#########"],
    start: { x: 1, y: 1, dir: 1 },
    description: {
      zh: "这条路上每一格都有水晶,要边走边捡。在同一个循环的大括号里放两条语句。",
      en: "Every cell on this path has a gem — collect as you go. Put two statements inside the same loop's braces.",
    },
    concept_text: {
      zh: "循环的大括号 { } 里可以放好几条语句,每一轮都会从上到下把它们全部执行一遍。\n如果漏掉大括号,for 只会重复紧跟在它后面的那一条语句!\n顺序也很重要:先 pickUp(); 捡起脚下的水晶,再 moveForward();",
      en: "A loop's braces { } can hold several statements; each round runs all of them from top to bottom.\nWithout braces, the for loop repeats only the single statement right after it!\nOrder matters too: pickUp(); the gem under you first, then moveForward();",
    },
    hint: {
      zh: "循环 5 次:每次 { pickUp(); moveForward(); };循环结束后再走 1 步到旗子。",
      en: "Loop 5 times: each round { pickUp(); moveForward(); }; after the loop, take 1 more step to the flag.",
    },
    starter: {
      cpp: {
        zh: "int main() {\n  // 每一格:先 pickUp(); 再 moveForward();\n  for (int i = 0; i < 5; i++) {\n    pickUp();\n    moveForward();\n  }\n  // 最后再走一步到旗子\n  moveForward();\n  return 0;\n}\n",
        en: "int main() {\n  // Each cell: pickUp(); then moveForward();\n  for (int i = 0; i < 5; i++) {\n    pickUp();\n    moveForward();\n  }\n  // One more step to reach the flag\n  moveForward();\n  return 0;\n}\n",
      },
    },
  },
  {
    id: 9,
    title: { zh: "全部收集 · if 判断", en: "Collect Them All · if statements" },
    concept: { zh: "if + isItemHere()", en: "if + isItemHere()" },
    grid: ["######", "#.*.*#", "#*.*.#", "#.*.G#", "######"],
    start: { x: 1, y: 1, dir: 1 },
    description: {
      zh: "房间里散落着好几颗水晶。走过每一格时,先判断这里有没有水晶,有才捡。",
      en: "Gems are scattered around the room. On each cell, check whether there's a gem and only pick it up if there is.",
    },
    concept_text: {
      zh: "if (条件) 语句; —— 条件为 true 才执行,为 false 就跳过,不会报错。例:if (isItemHere()) pickUp();\nif 后面只有一条语句时可以不写大括号;有两条或更多时,一定要用 { } 包起来。\n把 if 放进 while 循环里,每走一格都检查一次,就能扫遍一整行。",
      en: "if (condition) statement; runs the statement only when the condition is true and skips it otherwise — no error. Example: if (isItemHere()) pickUp();\nWith a single statement after if you may leave out the braces; with two or more you must wrap them in { }.\nPut the if inside a while loop to check every cell as you sweep a row.",
    },
    hint: {
      zh: "一行一行扫:while (!isWallAhead()) { if (isItemHere()) pickUp(); moveForward(); } —— 到墙边后再检查一次最后一格,然后掉头到下一行。",
      en: "Sweep row by row: while (!isWallAhead()) { if (isItemHere()) pickUp(); moveForward(); } — at the wall, check the last cell once more, then turn into the next row.",
    },
    starter: {
      cpp: {
        zh: "int main() {\n  // 走遍房间,每一格都检查一下\n  if (isItemHere()) pickUp();\n  moveForward();\n  if (isItemHere()) pickUp();\n  moveForward();\n  if (isItemHere()) pickUp();\n  moveForward();\n  // 转弯,继续走完剩下的格子……\n  return 0;\n}\n",
        en: "int main() {\n  // Sweep the room, checking every cell\n  if (isItemHere()) pickUp();\n  moveForward();\n  if (isItemHere()) pickUp();\n  moveForward();\n  if (isItemHere()) pickUp();\n  moveForward();\n  // Turn, then keep covering the rest of the room…\n  return 0;\n}\n",
      },
    },
  },
  {
    id: 7,
    title: { zh: "曲折走廊 · if / else", en: "Zigzag Hallway · if / else" },
    concept: { zh: "if / else + bool 变量", en: "if / else + bool variable" },
    grid: ["#######", "#...###", "###.###", "###...#", "#####.#", "#####G#", "#######"],
    start: { x: 1, y: 1, dir: 1 },
    description: {
      zh: "这条走廊右、左、右轮流转弯。用一个 bool 变量记住下一次该往哪边转。",
      en: "This hallway turns right, left, right in turn. Use a bool variable to remember which way to turn next.",
    },
    concept_text: {
      zh: "上一关的 if 只在条件成立时做事;加上 else,条件不成立时就做另一件事。\nbool 变量可以保存 true 或 false,例如 bool goRight = true;\nif (条件) { A } else { B }:条件为 true 时执行 A,否则执行 B。\ngoRight = !goRight; 会把 true 变成 false、false 变成 true —— 正好用来「轮流」。",
      en: "Last level's if only acts when the condition is true; add else to do something different when it's false.\nA bool variable stores true or false, e.g. bool goRight = true;\nif (condition) { A } else { B } runs A when the condition is true, otherwise B.\ngoRight = !goRight; flips true to false and back — perfect for taking turns.",
    },
    hint: {
      zh: "在循环里:走到墙边后写 if (goRight) { turnRight(); } else { turnLeft(); },然后 goRight = !goRight;",
      en: "Inside the loop, after reaching the wall: if (goRight) { turnRight(); } else { turnLeft(); }, then goRight = !goRight;",
    },
    starter: {
      cpp: {
        zh: "int main() {\n  bool goRight = true;  // 下一次往右转吗?\n  for (int i = 0; i < 4; i++) {\n    while (!isWallAhead()) {\n      moveForward();\n    }\n    // 在这里用 if / else 决定往哪边转,再翻转 goRight\n\n  }\n  return 0;\n}\n",
        en: "int main() {\n  bool goRight = true;  // turn right next time?\n  for (int i = 0; i < 4; i++) {\n    while (!isWallAhead()) {\n      moveForward();\n    }\n    // Use if / else here to pick a direction, then flip goRight\n\n  }\n  return 0;\n}\n",
      },
    },
  },
  {
    id: 8,
    title: { zh: "自定义指令 · void 函数", en: "Your Own Command · void functions" },
    concept: { zh: "定义 void 函数", en: "Defining a void function" },
    grid: ["######", "#....#", "#.##.#", "#G##.#", "#....#", "######"],
    start: { x: 1, y: 1, dir: 1 },
    description: {
      zh: "这是一个方形环路。定义一个函数,把「走 3 步再右转」包起来,然后在 main() 里调用它。",
      en: "This is a square loop. Define a function that wraps \"move 3 steps, then turn right\", then call it from main().",
    },
    concept_text: {
      zh: "自己定义函数的写法:返回类型 函数名() { 语句 }\nvoid 表示这个函数做完事情,不返回任何值。\n在 C++ 里,函数要写在 main() 的上面(或者先在上面写一行声明 void side();),main() 才能调用它。",
      en: "Define your own function as: return-type name() { statements }\nvoid means the function does its job and returns no value.\nIn C++ the function must come before main() (or be declared first with a line like void side();) so main() can call it.",
    },
    hint: {
      zh: "定义 side()(走 3 步 + turnRight();),在 main() 里调用它 3 次,最后再走 1 步到旗子。",
      en: "Define side() (3 steps + turnRight();), call it 3 times in main(), then take 1 more step to the flag.",
    },
    starter: {
      cpp: {
        zh: "// 定义一个函数:走 3 步再右转\nvoid side() {\n  for (int i = 0; i < 3; i++) {\n    moveForward();\n  }\n  turnRight();\n}\n\nint main() {\n  // 调用 3 次绕过三条边,再走 1 步到旗子\n  side();\n  side();\n  side();\n  moveForward();\n  return 0;\n}\n",
        en: "// Define a function: move 3 steps then turn right\nvoid side() {\n  for (int i = 0; i < 3; i++) {\n    moveForward();\n  }\n  turnRight();\n}\n\nint main() {\n  // Call it 3 times to go around three sides, then one more step to the flag\n  side();\n  side();\n  side();\n  moveForward();\n  return 0;\n}\n",
      },
    },
  },
  {
    id: 10,
    title: { zh: "终极挑战 · 带参数的函数", en: "Final Challenge · functions with parameters" },
    concept: { zh: "函数参数 int n", en: "Function parameter int n" },
    grid: ["#########", "#..*..###", "#####.###", "#####*###", "#####...#", "#######*#", "#######G#", "#########"],
    start: { x: 1, y: 1, dir: 1 },
    description: {
      zh: "综合前面学到的一切:走直路、捡水晶、转弯,最后走到终点。",
      en: "Use everything you've learned: walk the straight stretches, collect gems, turn the corners, and reach the flag.",
    },
    concept_text: {
      zh: "函数可以带「参数」,让同一个函数每次做的事情略有不同:void walkAndCollect(int n) { ... }\n参数也要写类型:int n 表示 n 是一个整数。\n调用时把值传进去:walkAndCollect(4); 走 4 格,walkAndCollect(2); 走 2 格。",
      en: "A function can take a parameter so it does something slightly different each call: void walkAndCollect(int n) { ... }\nParameters need a type too: int n means n is an integer.\nPass a value when you call it: walkAndCollect(4); walks 4 cells, walkAndCollect(2); walks 2.",
    },
    hint: {
      zh: "每段直路调用一次 walkAndCollect(格数);,段与段之间用 turnLeft(); 或 turnRight();。数一数每段有几格。",
      en: "Call walkAndCollect(cells); once per straight stretch, with turnLeft(); or turnRight(); in between. Count the cells in each stretch.",
    },
    starter: {
      cpp: {
        zh: "// 综合运用:循环 + 条件 + 带参数的函数\nvoid walkAndCollect(int n) {\n  for (int i = 0; i < n; i++) {\n    if (isItemHere()) pickUp();\n    moveForward();\n  }\n}\n\nint main() {\n  walkAndCollect(4);\n  turnRight();\n  // 接下来呢?\n  return 0;\n}\n",
        en: "// Put it together: loops + conditionals + a function with a parameter\nvoid walkAndCollect(int n) {\n  for (int i = 0; i < n; i++) {\n    if (isItemHere()) pickUp();\n    moveForward();\n  }\n}\n\nint main() {\n  walkAndCollect(4);\n  turnRight();\n  // What next?\n  return 0;\n}\n",
      },
    },
  },
];

if (typeof module !== 'undefined') module.exports = { LEVELS };
