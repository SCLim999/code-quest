/*
 * "机器人闯关" / "Robot Quest" track.
 * Grid legend: '#' wall, '.' floor, '*' item, 'G' goal.
 * start.dir — 0=North 1=East 2=South 3=West.
 * Text fields are bilingual: { zh, en }. Use tr(field) (js/i18n.js) to resolve.
 */
const LEVELS = [
  {
    id: 1,
    title: { zh: '第一步 · 顺序执行', en: 'First Steps · Sequencing' },
    concept: { zh: '顺序执行', en: 'Sequencing' },
    grid: ['######', '#...G#', '######'],
    start: { x: 1, y: 1, dir: 1 },
    description: {
      zh: '让机器人走到旗子(G)那里。依次调用几次 moveForward()。',
      en: 'Get the robot to the flag (G). Call moveForward() a few times in a row.',
    },
    concept_text: {
      zh: '程序会按你写的顺序一行一行执行。想让机器人走 3 步,就调用 3 次 moveForward()。',
      en: 'A program runs line by line, in the order you write it. To make the robot take 3 steps, call moveForward() three times.',
    },
    hint: {
      zh: '旗子在机器人右边 3 格。试试写三次 moveForward();',
      en: 'The flag is 3 cells to the right. Try writing moveForward(); three times.',
    },
    starter: {
      javascript: {
        zh: '// 让机器人走到旗子(G)那里\nmoveForward();\n',
        en: '// Get the robot to the flag (G)\nmoveForward();\n',
      },
      python: {
        zh: '# 让机器人走到旗子(G)那里\nmove_forward()\n',
        en: '# Get the robot to the flag (G)\nmove_forward()\n',
      },
    },
  },
  {
    id: 2,
    title: { zh: '转弯 · turnLeft / turnRight', en: 'Turning · turnLeft / turnRight' },
    concept: { zh: 'turnLeft / turnRight', en: 'turnLeft / turnRight' },
    grid: ['#####', '#...#', '###.#', '###G#'],
    start: { x: 1, y: 1, dir: 1 },
    description: {
      zh: '这次路会转弯。走到底之后,用 turnRight() 转向,再继续走。',
      en: 'This path turns a corner. Walk to the end, call turnRight() to turn, then keep going.',
    },
    concept_text: {
      zh: 'turnLeft() 和 turnRight() 让机器人原地转 90 度,不会移动位置。转错方向可以再转一次纠正。',
      en: 'turnLeft() and turnRight() rotate the robot 90° in place without moving it. If you turn the wrong way, just turn again to fix it.',
    },
    hint: {
      zh: '先向前走 2 步,turnRight(),再向前走 2 步。',
      en: 'Move forward twice, call turnRight(), then move forward twice more.',
    },
    starter: {
      javascript: {
        zh: '// 先走到转角,再 turnRight(),然后继续走\nmoveForward();\n',
        en: '// Walk to the corner, call turnRight(), then keep going\nmoveForward();\n',
      },
      python: {
        zh: '# 先走到转角,再 turn_right(),然后继续走\nmove_forward()\n',
        en: '# Walk to the corner, call turn_right(), then keep going\nmove_forward()\n',
      },
    },
  },
  {
    id: 3,
    title: { zh: '捡起水晶 · pickUp()', en: 'Collect the Gem · pickUp()' },
    concept: { zh: '函数调用 + 状态', en: 'Function calls + state' },
    grid: ['######', '#.*.G#', '######'],
    start: { x: 1, y: 1, dir: 1 },
    description: {
      zh: '路上有一颗水晶 (*),必须捡起来才能过关 — 走到那一格,调用 pickUp()。',
      en: 'There is a gem (*) on the path — you must pick it up to clear the level. Walk onto its cell and call pickUp().',
    },
    concept_text: {
      zh: 'pickUp() 只有在机器人站在有水晶的格子上才有效,否则会报错。过关条件是:所有水晶都被捡起,并且站在旗子上。',
      en: 'pickUp() only works while the robot is standing on a cell with a gem — otherwise it errors. To clear a level: collect every gem, then stand on the goal.',
    },
    hint: {
      zh: '走 1 步到水晶格,pickUp(),再走 2 步到旗子。',
      en: 'Move forward once onto the gem, call pickUp(), then move forward twice more to the flag.',
    },
    starter: {
      javascript: {
        zh: '// 走到水晶那里,pickUp(),再走到旗子\nmoveForward();\n',
        en: '// Walk to the gem, pickUp(), then walk to the flag\nmoveForward();\n',
      },
      python: {
        zh: '# 走到水晶那里,pick_up(),再走到旗子\nmove_forward()\n',
        en: '# Walk to the gem, pick_up(), then walk to the flag\nmove_forward()\n',
      },
    },
  },
  {
    id: 4,
    title: { zh: '长走廊 · for 循环', en: 'Long Corridor · for loops' },
    concept: { zh: 'for 循环', en: 'for loops' },
    grid: ['############', '#.........G#', '############'],
    start: { x: 1, y: 1, dir: 1 },
    description: {
      zh: '这条走廊很长。不要写 9 次 moveForward() —— 用循环重复执行!',
      en: 'This corridor is long. Don’t write moveForward() nine times — use a loop instead!',
    },
    concept_text: {
      zh: 'JavaScript: for (let i = 0; i < 9; i++) { moveForward(); }\nPython: for i in range(9): move_forward()',
      en: 'JavaScript: for (let i = 0; i < 9; i++) { moveForward(); }\nPython: for i in range(9): move_forward()',
    },
    hint: {
      zh: '用一个循环重复调用 moveForward() 9 次。',
      en: 'Use a loop to call moveForward() nine times.',
    },
    starter: {
      javascript: {
        zh: '// 用 for 循环走到旗子,不要写 9 行 moveForward()\nfor (let i = 0; i < 9; i++) {\n  moveForward();\n}\n',
        en: '// Use a for loop to reach the flag — don\'t write 9 lines of moveForward()\nfor (let i = 0; i < 9; i++) {\n  moveForward();\n}\n',
      },
      python: {
        zh: '# 用 for 循环走到旗子,不要写 9 行 move_forward()\nfor i in range(9):\n    move_forward()\n',
        en: '# Use a for loop to reach the flag — don\'t write 9 lines of move_forward()\nfor i in range(9):\n    move_forward()\n',
      },
    },
  },
  {
    id: 5,
    title: { zh: '沿路捡水晶 · 循环里做两件事', en: 'Gems Along the Way · two actions per loop' },
    concept: { zh: 'for 循环 + 多个动作', en: 'for loop + multiple actions' },
    grid: ['#########', '#*****.G#', '#########'],
    start: { x: 1, y: 1, dir: 1 },
    description: {
      zh: '这条路上每一格都有水晶,要边走边捡。循环体里可以放多条语句。',
      en: 'Every cell on this path has a gem — collect as you go. A loop body can contain more than one statement.',
    },
    concept_text: {
      zh: '循环的每一轮可以执行多个动作,例如先 pickUp() 再 moveForward()。顺序很重要 —— 要先捡起脚下的水晶,再往前走。',
      en: 'Each loop iteration can run several actions, e.g. pickUp() then moveForward(). Order matters — pick up the gem under your feet before moving on.',
    },
    hint: {
      zh: '循环 5 次:每次先 pickUp() 再 moveForward();最后再单独走 1 步到旗子。',
      en: 'Loop 5 times: each time call pickUp() then moveForward(); then take one more step to reach the flag.',
    },
    starter: {
      javascript: {
        zh: '// 循环:每一格先 pickUp() 再 moveForward()\nfor (let i = 0; i < 5; i++) {\n  pickUp();\n  moveForward();\n}\n// 最后再走一步到旗子\nmoveForward();\n',
        en: '// Loop: pickUp() then moveForward() on every cell\nfor (let i = 0; i < 5; i++) {\n  pickUp();\n  moveForward();\n}\n// One more step to reach the flag\nmoveForward();\n',
      },
      python: {
        zh: '# 循环:每一格先 pick_up() 再 move_forward()\nfor i in range(5):\n    pick_up()\n    move_forward()\n# 最后再走一步到旗子\nmove_forward()\n',
        en: '# Loop: pick_up() then move_forward() on every cell\nfor i in range(5):\n    pick_up()\n    move_forward()\n# One more step to reach the flag\nmove_forward()\n',
      },
    },
  },
  {
    id: 6,
    title: { zh: '感知墙壁 · 条件判断', en: 'Sensing Walls · conditionals' },
    concept: { zh: 'if / while + isWallAhead()', en: 'if / while + isWallAhead()' },
    grid: ['######', '#....#', '####.#', '####G#'],
    start: { x: 1, y: 1, dir: 1 },
    description: {
      zh: '不知道走廊多长?用 isWallAhead() 感知前方,写一个 while 循环走到墙边,再转弯。',
      en: 'Not sure how long the corridor is? Use isWallAhead() to sense what’s ahead, walk to the wall with a while loop, then turn.',
    },
    concept_text: {
      zh: 'isWallAhead() 返回 true/false,不会消耗步数。\nJS: while (!isWallAhead()) { moveForward(); }\nPython: while not is_wall_ahead(): move_forward()',
      en: 'isWallAhead() returns true/false and doesn’t cost a step.\nJS: while (!isWallAhead()) { moveForward(); }\nPython: while not is_wall_ahead(): move_forward()',
    },
    hint: {
      zh: '先用 while 循环走到墙边,turnRight(),再走 2 步到旗子。',
      en: 'Walk to the wall with a while loop first, call turnRight(), then move forward twice to the flag.',
    },
    starter: {
      javascript: {
        zh: '// 走到墙边再转弯\nwhile (!isWallAhead()) {\n  moveForward();\n}\nturnRight();\n',
        en: '// Walk to the wall, then turn\nwhile (!isWallAhead()) {\n  moveForward();\n}\nturnRight();\n',
      },
      python: {
        zh: '# 走到墙边再转弯\nwhile not is_wall_ahead():\n    move_forward()\nturn_right()\n',
        en: '# Walk to the wall, then turn\nwhile not is_wall_ahead():\n    move_forward()\nturn_right()\n',
      },
    },
  },
  {
    id: 7,
    title: { zh: '曲折走廊 · while + if 组合', en: 'Winding Corridor · combining while + if' },
    concept: { zh: 'while 循环 + 多次转弯', en: 'while loops + several turns' },
    grid: [
      '#######',
      '#...###',
      '###.###',
      '###...#',
      '#####.#',
      '#####G#',
      '#######',
    ],
    start: { x: 1, y: 1, dir: 1 },
    description: {
      zh: '这条走廊转了好几个弯。重复使用「走到墙边 → 转弯」的模式即可通过。',
      en: 'This corridor turns several times. Reuse the "walk to the wall, then turn" pattern to get through.',
    },
    concept_text: {
      zh: '把上一关学到的 while (!isWallAhead()) 模式重复使用几次,中间穿插 turnLeft() 或 turnRight(),就能走完曲折的路。',
      en: 'Reuse the while (!isWallAhead()) pattern from the last level a few times, with turnLeft() or turnRight() in between, to walk the whole winding path.',
    },
    hint: {
      zh: '走到墙边→turnRight→走到墙边→turnLeft→走到墙边→turnRight→走到墙边(到达旗子)。',
      en: 'Walk to a wall → turnRight → walk to a wall → turnLeft → walk to a wall → turnRight → walk to a wall (you’re at the flag).',
    },
    starter: {
      javascript: {
        zh: '// 走到墙边就转弯,重复几次就能到旗子\nwhile (!isWallAhead()) { moveForward(); }\nturnRight();\nwhile (!isWallAhead()) { moveForward(); }\nturnLeft();\nwhile (!isWallAhead()) { moveForward(); }\nturnRight();\nwhile (!isWallAhead()) { moveForward(); }\n',
        en: '// Turn whenever you hit a wall — repeat a few times to reach the flag\nwhile (!isWallAhead()) { moveForward(); }\nturnRight();\nwhile (!isWallAhead()) { moveForward(); }\nturnLeft();\nwhile (!isWallAhead()) { moveForward(); }\nturnRight();\nwhile (!isWallAhead()) { moveForward(); }\n',
      },
      python: {
        zh: '# 走到墙边就转弯,重复几次就能到旗子\nwhile not is_wall_ahead(): move_forward()\nturn_right()\nwhile not is_wall_ahead(): move_forward()\nturn_left()\nwhile not is_wall_ahead(): move_forward()\nturn_right()\nwhile not is_wall_ahead(): move_forward()\n',
        en: '# Turn whenever you hit a wall — repeat a few times to reach the flag\nwhile not is_wall_ahead(): move_forward()\nturn_right()\nwhile not is_wall_ahead(): move_forward()\nturn_left()\nwhile not is_wall_ahead(): move_forward()\nturn_right()\nwhile not is_wall_ahead(): move_forward()\n',
      },
    },
  },
  {
    id: 8,
    title: { zh: '自定义指令 · 函数', en: 'Your Own Command · functions' },
    concept: { zh: '自定义函数 + 循环', en: 'Custom functions + loops' },
    grid: ['######', '#....#', '#.##.#', '#G##.#', '#....#', '######'],
    start: { x: 1, y: 1, dir: 1 },
    description: {
      zh: '这是一个方形环路。定义一个函数,把「走 3 步再转弯」包起来,让代码更简洁。',
      en: 'This is a square loop path. Define a function that wraps "move 3 steps, then turn" to keep your code short.',
    },
    concept_text: {
      zh: '把重复用到的一组动作写成一个函数,给它一个好名字,之后直接调用,代码会清楚很多。\nJS: function side() { for (let i=0;i<3;i++) moveForward(); turnRight(); }\nPython: def side():\n    for i in range(3): move_forward()\n    turn_right()',
      en: 'Wrap a group of actions you repeat into a function with a good name, then just call it — your code gets much clearer.\nJS: function side() { for (let i=0;i<3;i++) moveForward(); turnRight(); }\nPython: def side():\n    for i in range(3): move_forward()\n    turn_right()',
    },
    hint: {
      zh: '定义一个 side() 函数(走3步+转弯),调用它 3 次,最后再走 1 步到旗子。',
      en: 'Define a side() function (3 steps + a turn), call it 3 times, then take one more step to reach the flag.',
    },
    starter: {
      javascript: {
        zh: '// 定义一个函数:走 3 步再右转\nfunction side() {\n  for (let i = 0; i < 3; i++) {\n    moveForward();\n  }\n  turnRight();\n}\n\n// 调用 3 次绕过三条边,再走 1 步到旗子\nside();\nside();\nside();\nmoveForward();\n',
        en: '// Define a function: move 3 steps then turn right\nfunction side() {\n  for (let i = 0; i < 3; i++) {\n    moveForward();\n  }\n  turnRight();\n}\n\n// Call it 3 times to go around three sides, then one more step to the flag\nside();\nside();\nside();\nmoveForward();\n',
      },
      python: {
        zh: '# 定义一个函数:走 3 步再右转\ndef side():\n    for i in range(3):\n        move_forward()\n    turn_right()\n\n# 调用 3 次绕过三条边,再走 1 步到旗子\nside()\nside()\nside()\nmove_forward()\n',
        en: '# Define a function: move 3 steps then turn right\ndef side():\n    for i in range(3):\n        move_forward()\n    turn_right()\n\n# Call it 3 times to go around three sides, then one more step to the flag\nside()\nside()\nside()\nmove_forward()\n',
      },
    },
  },
  {
    id: 9,
    title: { zh: '全部收集 · 循环 + 条件', en: 'Collect Them All · loop + conditional' },
    concept: { zh: 'if isItemHere() 判断', en: 'if isItemHere()' },
    grid: ['######', '#.*.*#', '#*.*.#', '#.*.G#', '######'],
    start: { x: 1, y: 1, dir: 1 },
    description: {
      zh: '房间里散落着好几颗水晶。走过每一格时,先判断这里有没有水晶,有才捡。',
      en: 'Several gems are scattered around this room. On every cell, check whether there’s a gem before picking it up.',
    },
    concept_text: {
      zh: 'isItemHere() 用来检查脚下有没有水晶,不消耗步数。配合 if 语句:如果有水晶才调用 pickUp(),没有的话直接跳过,不会报错。',
      en: 'isItemHere() checks for a gem under the robot and doesn’t cost a step. Combine it with an if statement: only call pickUp() when there’s a gem, otherwise skip — no error.',
    },
    hint: {
      zh: '像扫地机器人一样,一行一行走完整个房间,每格都用 if (isItemHere()) pickUp(); 检查。',
      en: 'Like a robot vacuum, sweep the room row by row, checking every cell with if (isItemHere()) pickUp();.',
    },
    starter: {
      javascript: {
        zh: '// 走遍房间,每一格都检查一下\nif (isItemHere()) pickUp();\nmoveForward();\nif (isItemHere()) pickUp();\nmoveForward();\nif (isItemHere()) pickUp();\nmoveForward();\n// 转弯,继续走完剩下的格子……\n',
        en: '// Sweep the room, checking every cell\nif (isItemHere()) pickUp();\nmoveForward();\nif (isItemHere()) pickUp();\nmoveForward();\nif (isItemHere()) pickUp();\nmoveForward();\n// Turn, then keep covering the rest of the room…\n',
      },
      python: {
        zh: '# 走遍房间,每一格都检查一下\nif is_item_here(): pick_up()\nmove_forward()\nif is_item_here(): pick_up()\nmove_forward()\nif is_item_here(): pick_up()\nmove_forward()\n# 转弯,继续走完剩下的格子……\n',
        en: '# Sweep the room, checking every cell\nif is_item_here(): pick_up()\nmove_forward()\nif is_item_here(): pick_up()\nmove_forward()\nif is_item_here(): pick_up()\nmove_forward()\n# Turn, then keep covering the rest of the room…\n',
      },
    },
  },
  {
    id: 10,
    title: { zh: '终极挑战 · 综合运用', en: 'Final Challenge · putting it all together' },
    concept: { zh: '综合:循环 + 条件 + 函数', en: 'Combined: loops + conditionals + functions' },
    grid: [
      '#########',
      '#..*..###',
      '#####.###',
      '#####*###',
      '#####...#',
      '#######*#',
      '#######G#',
      '#########',
    ],
    start: { x: 1, y: 1, dir: 1 },
    description: {
      zh: '综合前面学到的一切:循环走过直路、感知墙壁转弯、捡起路上的水晶,走到终点。',
      en: 'Put everything together: loop along straight stretches, sense walls to turn, pick up gems along the way, and reach the goal.',
    },
    concept_text: {
      zh: '试着把「沿直路走并捡水晶」写成一个函数,例如 walkAndCollect(n),在每个转弯之间调用它,让代码保持简洁。',
      en: 'Try wrapping "walk a straight stretch and collect gems" into a function, e.g. walkAndCollect(n), and call it between turns to keep your code tidy.',
    },
    hint: {
      zh: '每段直路都可以用 for 循环 + if(isItemHere()) pickUp() 的组合,段与段之间转弯。',
      en: 'Each straight stretch can use a for loop + if (isItemHere()) pickUp(), with a turn between stretches.',
    },
    starter: {
      javascript: {
        zh: '// 综合运用:循环 + 条件 + 你写的函数\nfunction walkAndCollect(n) {\n  for (let i = 0; i < n; i++) {\n    if (isItemHere()) pickUp();\n    moveForward();\n  }\n}\n\nwalkAndCollect(4);\nturnRight();\n',
        en: '// Put it together: loops + conditionals + your own function\nfunction walkAndCollect(n) {\n  for (let i = 0; i < n; i++) {\n    if (isItemHere()) pickUp();\n    moveForward();\n  }\n}\n\nwalkAndCollect(4);\nturnRight();\n',
      },
      python: {
        zh: '# 综合运用:循环 + 条件 + 你写的函数\ndef walk_and_collect(n):\n    for i in range(n):\n        if is_item_here():\n            pick_up()\n        move_forward()\n\nwalk_and_collect(4)\nturn_right()\n',
        en: '# Put it together: loops + conditionals + your own function\ndef walk_and_collect(n):\n    for i in range(n):\n        if is_item_here():\n            pick_up()\n        move_forward()\n\nwalk_and_collect(4)\nturn_right()\n',
      },
    },
  },
];

if (typeof module !== 'undefined') {
  module.exports = { LEVELS };
}
