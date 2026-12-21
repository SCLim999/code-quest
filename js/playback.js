/*
 * Step-by-step playback of one finished run (no DOM). The worker records the
 * whole run as a trace (js/interpreter.js); the Player walks through it one
 * step at a time, so Pause / Resume / Next Step only move through real events.
 * game.js draws each view; tests drive the Player with a fake timer.
 */

// One playback step per trace event. Robot events carry the matching robot
// action; actions without an event (the wall crash, or moves after the trace
// limit) are shown just before the run ends.
function buildSteps(result) {
  const log = Array.isArray(result.actionLog) ? result.actionLog : [];
  const trace = Array.isArray(result.trace) ? result.trace : [];
  const steps = [];
  let a = 0;
  const flush = () => { while (a < log.length) steps.push({ ev: null, action: log[a++] }); };
  for (const ev of trace) {
    if (ev.t === 'robot') { steps.push({ ev, action: log[a++] || null }); continue; }
    if (ev.t === 'end' || ev.t === 'error') flush();
    steps.push({ ev, action: null });
  }
  flush();
  return steps;
}

function initialView(level) {
  const items = level.grid.join('').split('*').length - 1;
  return {
    line: 0, fn: 'main', robot: { ...level.start }, actions: 0, items,
    vars: {}, varStack: [], ev: null, action: null, index: 0, total: 0,
  };
}

// Pure: the view after one more step.
function applyStep(view, step) {
  const v = { ...view, vars: { ...view.vars }, varStack: view.varStack.slice(), ev: step.ev, action: step.action };
  const ev = step.ev;
  if (step.action) {
    const act = step.action;
    v.robot = { x: act.x, y: act.y, dir: act.dir };
    v.actions++;
    if (act.type === 'pickup') v.items--;
    if (!ev && act.line) v.line = act.line;
  }
  if (ev) {
    if (ev.line) v.line = ev.line;
    if (ev.fn) v.fn = ev.fn;
    if (ev.vars) v.vars = { ...ev.vars };
    if (typeof ev.items === 'number') v.items = ev.items;
    if (ev.t === 'var') v.vars[ev.name] = ev.value;
    if (ev.t === 'call' && ev.name !== 'main') {
      v.varStack.push(v.vars); // the caller's variables come back on return
      v.vars = { ...ev.args };
      v.fn = ev.name;
    }
    if (ev.t === 'return') v.vars = v.varStack.pop() || {};
    if (ev.t === 'end' || ev.t === 'error') v.line = ev.t === 'error' ? ev.line || v.line : 0;
  }
  return v;
}

class Player {
  // opts: level, onStep(view), onFinish(status, message), delayFor(step) -> ms,
  //       setTimer / clearTimer (default setTimeout / clearTimeout, injectable for tests)
  constructor(result, opts) {
    this.result = result;
    this.steps = buildSteps(result);
    this.opts = opts;
    this.view = { ...initialView(opts.level), total: this.steps.length };
    this.index = 0;
    this.state = 'paused'; // paused | playing | done | cancelled
    this.timer = null;
    this.setTimer = opts.setTimer || ((fn, ms) => setTimeout(fn, ms));
    this.clearTimer = opts.clearTimer || ((id) => clearTimeout(id));
  }

  get finished() { return this.state === 'done' || this.state === 'cancelled'; }

  // Shows the next step. Returns that step, or null when nothing was left.
  next() {
    if (this.finished) return null;
    if (this.index >= this.steps.length) { this.finish(); return null; }
    const step = this.steps[this.index++];
    this.view = { ...applyStep(this.view, step), index: this.index, total: this.steps.length };
    this.opts.onStep(this.view, step);
    if (this.index >= this.steps.length) this.finish();
    return step;
  }

  play() {
    if (this.finished) return;
    this.state = 'playing';
    this.loop();
  }

  loop() {
    this.timer = null;
    // Zero-delay steps (fast-forwarding long traces) run together, without a timer each.
    while (this.state === 'playing') {
      const step = this.next();
      if (!step || this.state !== 'playing') return;
      const ms = this.opts.delayFor(step, this);
      if (ms > 0) { this.timer = this.setTimer(() => this.loop(), ms); return; }
    }
  }

  pause() {
    if (this.state !== 'playing') return;
    this.state = 'paused';
    this.stopTimer();
  }

  cancel() {
    if (this.finished) return;
    this.state = 'cancelled';
    this.stopTimer();
  }

  finish() {
    if (this.finished) return;
    this.state = 'done';
    this.stopTimer();
    this.opts.onFinish(this.result.status, this.result.message);
  }

  stopTimer() {
    if (this.timer != null) this.clearTimer(this.timer);
    this.timer = null;
  }
}

if (typeof module !== 'undefined') module.exports = { buildSteps, initialView, applyStep, Player };
