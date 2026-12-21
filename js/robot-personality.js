/*
 * The robot's moods and feedback (no DOM). game.js draws them; tests check them.
 *
 * Feedback is a list of lines, each { kind, key, args }:
 *   kind 'confirmed' — a fact seen in this run (where the robot stopped, what is left)
 *   kind 'possible'  — a likely cause the student should check; never stated as certain
 *   kind 'tip'       — a general reminder about the C++ rule involved
 * key/args name a string in js/i18n.js, so every line exists in Chinese and English.
 * The robot never blames the student, rushes them, or says more than the run shows.
 */
const ROBOT_MOODS = ['idle', 'thinking', 'working', 'happy', 'confused', 'error', 'victory'];

// Mood while one playback step is shown; null keeps the current mood.
function moodForStep(step) {
  if (step.action) {
    if (step.action.type === 'pickup') return 'happy';
    if (step.action.type === 'crash') return 'error';
    return 'working';
  }
  const ev = step.ev;
  if (!ev) return null;
  if (ev.t === 'cond') return 'thinking';
  if (ev.t === 'stmt' || ev.t === 'call' || ev.t === 'return' || ev.t === 'var') return 'working';
  return null;
}

function goalOf(level) {
  for (let y = 0; y < level.grid.length; y++) {
    const x = level.grid[y].indexOf('G');
    if (x >= 0) return { x, y };
  }
  return null;
}

// Facts about one run, read from its trace and action log.
function runFacts(result, level) {
  const trace = Array.isArray(result.trace) ? result.trace : [];
  const log = Array.isArray(result.actionLog) ? result.actionLog : [];
  const loopChecks = trace.filter((e) => e.t === 'cond' && e.of !== 'If');
  const calls = {};
  for (const e of trace) if (e.t === 'call' && e.name !== 'main') calls[e.name] = (calls[e.name] || 0) + 1;
  const last = log.length ? log[log.length - 1] : level.start;
  const totalItems = level.grid.join('').split('*').length - 1;
  const pickups = log.filter((a) => a.type === 'pickup').length;
  const goal = goalOf(level);
  return {
    usedLoop: loopChecks.length > 0,
    loopRounds: loopChecks.filter((e) => e.result).length,
    calls,
    actions: log.filter((a) => a.type !== 'crash').length,
    pickups,
    itemsLeft: totalItems - pickups,
    pos: { x: last.x, y: last.y },
    goal,
    distance: goal ? Math.abs(goal.x - last.x) + Math.abs(goal.y - last.y) : 0,
  };
}

const line = (kind, key, ...args) => ({ kind, key, args });

// What the robot says about a finished run.
// ctx: { unmet: [challenge rules not met], timeout: true when the page had to stop the worker,
//        demo: true for a lesson example (never called a completed mission) }
function robotFeedback(result, level, ctx = {}) {
  if (ctx.timeout) {
    return { mood: 'error', lines: [line('confirmed', 'fbTimeout'), line('possible', 'fbMaybeEndless')] };
  }
  const f = runFacts(result, level);
  const at = result.errorLine || 0;

  if (result.status === 'success') {
    if (ctx.unmet && ctx.unmet.length) {
      return { mood: 'confused', lines: [line('confirmed', 'fbReachedButRules'), line('tip', 'fbRulesTip')] };
    }
    const fnNames = Object.keys(f.calls);
    let main;
    if (f.loopRounds > 0) main = line('confirmed', 'fbSuccessLoop', f.loopRounds);
    else if (fnNames.length) main = line('confirmed', 'fbSuccessFunctions', fnNames.join(', '));
    else main = line('confirmed', 'fbSuccessSteps', f.actions);
    return { mood: 'victory', lines: [line('confirmed', ctx.demo ? 'fbDemoDone' : 'fbSuccess'), main] };
  }

  switch (result.reason) {
    case 'hitWall':
      return {
        mood: 'error',
        lines: [
          line('confirmed', 'fbHitWall', at),
          ...(f.usedLoop ? [line('possible', 'fbMaybeLoopCount')] : [line('possible', 'fbMaybeStepCount')]),
          line('possible', 'fbMaybeDirection'),
        ],
      };
    case 'itemsRemaining':
      return {
        mood: 'confused',
        lines: [
          line('confirmed', 'fbItemsLeft', f.itemsLeft),
          f.pickups === 0 ? line('confirmed', 'fbNoPickUp') : line('possible', 'fbMaybeMissedCell'),
        ],
      };
    case 'notAtGoal':
      return {
        mood: 'confused',
        lines: [
          line('confirmed', 'fbNotAtGoal', f.distance),
          line('possible', 'fbMaybeMoreSteps'),
          line('possible', 'fbMaybeDirection'),
        ],
      };
    case 'nothingToPickUp':
      return {
        mood: 'error',
        lines: [
          line('confirmed', 'fbNothingHere', at),
          line('possible', f.usedLoop ? 'fbMaybeBraces' : 'fbMaybeMoveFirst'),
        ],
      };
    case 'tooManySteps':
    case 'tooManyInstructions':
      return { mood: 'error', lines: [line('confirmed', 'fbTooMany'), line('possible', 'fbMaybeEndless')] };
    default:
      break;
  }

  // Compile-time and run-time errors from the interpreter.
  const lines = at ? [line('confirmed', 'fbCantRun', at)] : [];
  const advice = {
    missingSemicolon: line('possible', 'fbMaybeSemicolon'),
    caseHint: line('tip', 'fbCase'),
    unknownName: line('possible', 'fbMaybeSpelling'),
    notDeclaredYet: line('tip', 'fbOrder'),
    expected: line('possible', 'fbMaybeBracket'),
    expectedEnd: line('possible', 'fbMaybeBracket'),
    elseWithoutIf: line('possible', 'fbMaybeBracket'),
    fullWidth: line('tip', 'fbFullWidth'),
    unsupported: line('tip', 'fbSubset'),
    noConsole: line('tip', 'fbSubset'),
    floatNumber: line('tip', 'fbSubset'),
    uninit: line('tip', 'fbInit'),
    divZero: line('tip', 'fbDivZero'),
    tooDeep: line('possible', 'fbMaybeRecursion'),
    noReturn: line('tip', 'fbReturn'),
    returnMissingValue: line('tip', 'fbReturn'),
    returnValueInVoid: line('tip', 'fbReturn'),
    argCount: line('tip', 'fbArgs'),
    needCall: line('tip', 'fbNeedCall'),
  }[result.reason];
  lines.push(advice || line('tip', 'fbReadMessage'));
  return { mood: result.status === 'incomplete' ? 'confused' : 'error', lines };
}

// Every message key robotFeedback can use (tests check each exists in both languages).
const FEEDBACK_KEYS = [
  'fbTimeout', 'fbMaybeEndless', 'fbReachedButRules', 'fbRulesTip', 'fbSuccess', 'fbDemoDone', 'fbSuccessLoop', 'fbSuccessFunctions',
  'fbSuccessSteps', 'fbHitWall', 'fbMaybeLoopCount', 'fbMaybeStepCount', 'fbMaybeDirection', 'fbItemsLeft', 'fbNoPickUp',
  'fbMaybeMissedCell', 'fbNotAtGoal', 'fbMaybeMoreSteps', 'fbNothingHere', 'fbMaybeBraces', 'fbMaybeMoveFirst', 'fbTooMany',
  'fbCantRun', 'fbMaybeSemicolon', 'fbCase', 'fbMaybeSpelling', 'fbOrder', 'fbMaybeBracket', 'fbFullWidth', 'fbSubset',
  'fbInit', 'fbDivZero', 'fbMaybeRecursion', 'fbReturn', 'fbArgs', 'fbNeedCall', 'fbReadMessage',
];

if (typeof module !== 'undefined') module.exports = { ROBOT_MOODS, moodForStep, runFacts, robotFeedback, FEEDBACK_KEYS };
