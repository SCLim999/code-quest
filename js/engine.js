/*
 * Pure simulation engine — no DOM access. Loaded both on the main thread
 * (for level-select previews) and inside workers via importScripts().
 */

// Direction order: 0=North 1=East 2=South 3=West
const DIR_VECTORS = [
  { dx: 0, dy: -1 }, // N
  { dx: 1, dy: 0 },  // E
  { dx: 0, dy: 1 },  // S
  { dx: -1, dy: 0 }, // W
];
const DIR_ANGLES = [0, 90, 180, 270];

const ENGINE_MESSAGES = {
  zh: {
    tooManySteps: '执行了太多步骤,可能是无限循环。',
    hitWall: '撞到墙了!',
    nothingToPickUp: '这里没有可以捡的物品。',
    itemsRemaining: (n) => `还有 ${n} 个物品没捡。`,
    notAtGoal: '还没到达终点旗子。',
    levelComplete: '过关了!',
    programError: (msg) => `程序出错:${msg}`,
    pyLoadFailed: '无法加载 Python 环境,请检查网络连接后重试。',
  },
  en: {
    tooManySteps: 'Ran too many steps — possible infinite loop.',
    hitWall: 'Hit a wall!',
    nothingToPickUp: 'There is nothing to pick up here.',
    itemsRemaining: (n) => `${n} item${n === 1 ? '' : 's'} still not collected.`,
    notAtGoal: 'Not standing on the goal yet.',
    levelComplete: 'Level complete!',
    programError: (msg) => `Program error: ${msg}`,
    pyLoadFailed: 'Failed to load the Python runtime — check your connection and try again.',
  },
};
function em(lang, key, ...args) {
  const table = ENGINE_MESSAGES[lang] || ENGINE_MESSAGES.zh;
  const entry = table[key] != null ? table[key] : ENGINE_MESSAGES.zh[key];
  return typeof entry === 'function' ? entry(...args) : entry;
}

class EngineStop extends Error {}

function parseGrid(rows) {
  const cells = rows.map((row) => row.split(''));
  const items = new Set();
  for (let y = 0; y < cells.length; y++) {
    for (let x = 0; x < cells[y].length; x++) {
      if (cells[y][x] === '*') {
        items.add(x + ',' + y);
        cells[y][x] = '.';
      }
    }
  }
  return { cells, items };
}

function createRunState(level) {
  const { cells, items } = parseGrid(level.grid);
  return {
    cells,
    items,
    width: cells[0].length,
    height: cells.length,
    robot: { x: level.start.x, y: level.start.y, dir: level.start.dir },
    steps: 0,
    actionLog: [],
    status: 'running',
    message: '',
  };
}

function inBounds(state, x, y) {
  return x >= 0 && y >= 0 && y < state.height && x < state.width;
}

function isWallAt(state, x, y) {
  return !inBounds(state, x, y) || state.cells[y][x] === '#';
}

function isGoalAt(state, x, y) {
  return inBounds(state, x, y) && state.cells[y][x] === 'G';
}

function bumpStep(state, limit, lang) {
  state.steps++;
  if (state.steps > limit) {
    state.status = 'looped';
    state.message = em(lang, 'tooManySteps');
    throw new EngineStop();
  }
}

function createApi(state, limit, lang) {
  return {
    moveForward() {
      bumpStep(state, limit, lang);
      const v = DIR_VECTORS[state.robot.dir];
      const nx = state.robot.x + v.dx;
      const ny = state.robot.y + v.dy;
      if (isWallAt(state, nx, ny)) {
        state.status = 'crashed';
        state.message = em(lang, 'hitWall');
        state.actionLog.push({ type: 'crash', x: state.robot.x, y: state.robot.y, dir: state.robot.dir });
        throw new EngineStop();
      }
      state.robot.x = nx;
      state.robot.y = ny;
      state.actionLog.push({ type: 'move', x: nx, y: ny, dir: state.robot.dir });
    },
    turnLeft() {
      bumpStep(state, limit, lang);
      state.robot.dir = (state.robot.dir + 3) % 4;
      state.actionLog.push({ type: 'turn', x: state.robot.x, y: state.robot.y, dir: state.robot.dir });
    },
    turnRight() {
      bumpStep(state, limit, lang);
      state.robot.dir = (state.robot.dir + 1) % 4;
      state.actionLog.push({ type: 'turn', x: state.robot.x, y: state.robot.y, dir: state.robot.dir });
    },
    isWallAhead() {
      const v = DIR_VECTORS[state.robot.dir];
      return isWallAt(state, state.robot.x + v.dx, state.robot.y + v.dy);
    },
    isItemHere() {
      return state.items.has(state.robot.x + ',' + state.robot.y);
    },
    pickUp() {
      bumpStep(state, limit, lang);
      const key = state.robot.x + ',' + state.robot.y;
      if (!state.items.has(key)) {
        state.status = 'error';
        state.message = em(lang, 'nothingToPickUp');
        throw new EngineStop();
      }
      state.items.delete(key);
      state.actionLog.push({ type: 'pickup', x: state.robot.x, y: state.robot.y, dir: state.robot.dir });
    },
    itemsLeft() {
      return state.items.size;
    },
  };
}

function finalizeRun(state, lang) {
  if (state.status !== 'running') return;
  if (state.items.size > 0) {
    state.status = 'incomplete';
    state.message = em(lang, 'itemsRemaining', state.items.size);
  } else if (!isGoalAt(state, state.robot.x, state.robot.y)) {
    state.status = 'incomplete';
    state.message = em(lang, 'notAtGoal');
  } else {
    state.status = 'success';
    state.message = em(lang, 'levelComplete');
  }
}

// Node/worker environments without `module` will just skip this.
if (typeof module !== 'undefined') {
  module.exports = { createRunState, createApi, finalizeRun, EngineStop, DIR_ANGLES, em };
}
