/*
 * UI-facing (main thread) translations, plus small helpers used by game.js:
 * - t(key, ...args)  — static UI strings
 * - tr(field)         — resolves a bilingual level-content field, which can be
 *                        either a plain string (untranslated) or {zh, en}.
 */
const UI_STRINGS = {
  zh: {
    pageTitle: 'Code Quest — 玩着学编程',
    appSubtitle: '写代码闯关:操控机器人解谜,或亲手做网页',
    selectLevel: '选择关卡',
    trackRobot: '🤖 机器人闯关',
    trackWeb: '🌐 网页世界',
    trackQuiz: '🌍 网络原理',
    trackDescRobot: '从关卡 1 开始,按顺序解锁。每一关都会介绍一个新的编程概念。',
    trackDescWeb: '从关卡 1 开始,按顺序解锁。学会用 HTML、CSS、JavaScript 做网页。',
    trackDescQuiz: '从关卡 1 开始,按顺序解锁。答对才能过关,答错可以重试。',
    quizRetry: '↺ 重新选择',
    levelLabel: (n) => `关卡 ${n}`,
    backToLevels: '← 返回关卡列表',
    run: '▶ 运行',
    runCheck: '▶ 运行 / 检查',
    resetScene: '↺ 重置场景',
    speed: '速度',
    hint: '🔎 提示',
    restoreCode: '↺ 恢复初始代码',
    nextLevel: '下一关 →',
    conceptHeading: '💡 概念讲解',
    footerNote: 'Code Quest · 代码在浏览器本地运行,不会上传到任何服务器',
    disclaimer: '⚠️ 免责声明:本游戏仅供教育用途,旨在帮助学生学习编程基础知识,不作其他商业或专业用途。',
    clickRunPrompt: '点击「运行」看看会发生什么。',
    sceneReset: '已重置场景。',
    scrollHint: '↔ 地图比较宽,可以左右滑动查看完整地图',
    langSwitchedTo: (lang) => `已切换到 ${lang}。`,
    confirmRestoreRobot: '恢复这一关的初始代码?你目前写的代码会被覆盖。',
    confirmRestoreWeb: '恢复当前标签页的初始代码?你写的内容会被覆盖。',
    loadingPython: '首次运行需要加载 Python 环境,请稍候…',
    running: '运行中…',
    workerError: (msg) => `运行器出错:${msg}`,
    runTimeout: '执行超时,可能是死循环。',
    allRobotLevelsDone: (msg) => `${msg} 🎉 你已经完成机器人闯关的所有关卡!`,
    webRunTimeout: '检测超时,可能是死循环或代码里有问题。',
    allChecksPassed: '全部通过!过关了!',
    checkRuntimeError: (err) => ` (运行出错:${err})`,
    jsErrorPrefix: (err) => `JS 报错:${err}`,
    confirmRestoreWebOk: '已恢复初始代码。',
    reportButton: '📊 学习报告',
    wikiButton: '📖 图解百科',
    wikiTitle: '图解百科 · 网页是怎么运作的',
    wikiIntro: '不答题,先看图理解一遍——把「网络原理」关卡里的核心概念整理成一页,配上小动画。',
    reportTitle: '学习报告',
    reportBack: '← 返回关卡列表',
    reportColLevel: '#',
    reportColTitle: '关卡',
    reportColStatus: '状态',
    reportColTime: '用时',
    reportStatusDone: '✅ 完成',
    reportStatusInProgress: '⏳ 进行中',
    reportStatusNotStarted: '○ 未开始',
    reportStatusLocked: '🔒 未解锁',
    reportNoTime: '—',
    reportSummary: (done, total, time) => `已完成 ${done} / ${total} 关,累计用时 ${time}`,
  },
  en: {
    pageTitle: 'Code Quest — learn to code by playing',
    appSubtitle: 'Write real code to play: guide a robot through puzzles, or build real web pages',
    selectLevel: 'Choose a Level',
    trackRobot: '🤖 Robot Quest',
    trackWeb: '🌐 Web World',
    trackQuiz: '🌍 How the Web Works',
    trackDescRobot: 'Levels unlock in order starting from Level 1. Each one introduces a new programming concept.',
    trackDescWeb: 'Levels unlock in order starting from Level 1. Learn to build web pages with HTML, CSS and JavaScript.',
    trackDescQuiz: 'Levels unlock in order starting from Level 1. Answer correctly to clear a level — you can retry if you get it wrong.',
    quizRetry: '↺ Try again',
    levelLabel: (n) => `Level ${n}`,
    backToLevels: '← Back to levels',
    run: '▶ Run',
    runCheck: '▶ Run / Check',
    resetScene: '↺ Reset scene',
    speed: 'Speed',
    hint: '🔎 Hint',
    restoreCode: '↺ Restore starter code',
    nextLevel: 'Next level →',
    conceptHeading: '💡 Concept',
    footerNote: 'Code Quest · Your code runs locally in your browser — nothing is uploaded to any server',
    disclaimer: '⚠️ Disclaimer: This game is for educational purposes only, intended to help students learn programming fundamentals. It is not intended for any other commercial or professional use.',
    clickRunPrompt: 'Click "Run" to see what happens.',
    sceneReset: 'Scene reset.',
    scrollHint: '↔ This map is wide — scroll sideways to see all of it',
    langSwitchedTo: (lang) => `Switched to ${lang}.`,
    confirmRestoreRobot: 'Restore this level’s starter code? Your current code will be overwritten.',
    confirmRestoreWeb: 'Restore the starter code for this tab? Your current content will be overwritten.',
    loadingPython: 'Loading the Python runtime for the first time, please wait…',
    running: 'Running…',
    workerError: (msg) => `Worker error: ${msg}`,
    runTimeout: 'Execution timed out — possible infinite loop.',
    allRobotLevelsDone: (msg) => `${msg} 🎉 You’ve completed every Robot Quest level!`,
    webRunTimeout: 'Timed out waiting for a result — possible infinite loop or a problem in your code.',
    allChecksPassed: 'All checks passed! Level complete!',
    checkRuntimeError: (err) => ` (runtime error: ${err})`,
    jsErrorPrefix: (err) => `JS error: ${err}`,
    confirmRestoreWebOk: 'Starter code restored.',
    reportButton: '📊 Progress report',
    wikiButton: '📖 Illustrated Guide',
    wikiTitle: 'Illustrated Guide · How the Web Works',
    wikiIntro: 'No quiz here — just a visual walkthrough of the core ideas from the "How the Web Works" track, one page, with small animations.',
    reportTitle: 'Progress Report',
    reportBack: '← Back to levels',
    reportColLevel: '#',
    reportColTitle: 'Level',
    reportColStatus: 'Status',
    reportColTime: 'Time spent',
    reportStatusDone: '✅ Done',
    reportStatusInProgress: '⏳ In progress',
    reportStatusNotStarted: '○ Not started',
    reportStatusLocked: '🔒 Locked',
    reportNoTime: '—',
    reportSummary: (done, total, time) => `Completed ${done} / ${total} levels, total time ${time}`,
  },
};

const UI_LANG_KEY = 'codequest_uilang_v1';
let uiLang = localStorage.getItem(UI_LANG_KEY) || 'zh';

function getUiLang() {
  return uiLang;
}
function setUiLang(lang) {
  uiLang = lang === 'en' ? 'en' : 'zh';
  localStorage.setItem(UI_LANG_KEY, uiLang);
}
function t(key, ...args) {
  const table = UI_STRINGS[uiLang] || UI_STRINGS.zh;
  const entry = table[key] != null ? table[key] : UI_STRINGS.zh[key];
  return typeof entry === 'function' ? entry(...args) : entry;
}
// Resolves a bilingual level-content field: either a plain string, or {zh, en}.
function tr(field) {
  if (field == null) return '';
  if (typeof field === 'string') return field;
  return field[uiLang] || field.zh || field.en || '';
}
