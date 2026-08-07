# Code Quest — 玩着学编程

> ⚠️ **免责声明 / Disclaimer**:本项目仅供教育用途,旨在帮助学生学习编程基础
> 知识,不作其他商业或专业用途。This project is for educational purposes
> only, intended to help students learn programming fundamentals — it is not
> intended for any other commercial or professional use. 页面底部也会显示这段
> 声明。

一个浏览器里的编程学习游戏,纯静态网页,不需要服务器,也不会把代码上传到任何
地方。有三个关卡系列:

- **🤖 机器人闯关**——灵感来自 Human Resource Machine / CodeCombat 那种沙盒式
  解谜:写**真正的 JavaScript 或 Python 代码**,操控机器人在网格世界里移动、
  转弯、捡水晶,学顺序执行、循环、条件判断、函数。
- **🌐 网页世界**——写**真正的 HTML / CSS / JavaScript**,通过一系列小任务学会
  标签、属性、选择器、Flexbox/Grid 布局、响应式设计、事件监听/DOM 操作,每关
  用一份「过关清单」检查你写的代码有没有满足要求。
- **🌍 网络原理**——选择题闯关,讲浏览器、DNS/HTTP、静态与动态网页、搜索引擎、
  全栈开发这些概念性知识,答对才过关,答错可以重试并看解释。

三个系列各自独立解锁、独立记录进度,在关卡选择页顶部切换。关卡选择页还有一个
**📖 图解百科** 按钮——不用答题,把「网络原理」里能视觉化的概念(浏览器结构、
DNS/HTTP 请求流程、静态vs动态、DOM 树、404、前端vs后端、技术栈分层等)整理成
一页配动画的科普内容,方便答题前先看图理解。

界面右上角有 **中文 / English** 切换 —— 关卡标题、说明、概念讲解、提示、起始代码
注释、过关清单文字、运行结果提示,都是双语的,切换后立即生效(选择会记在
`localStorage` 里,下次打开还是你上次选的语言)。

每一关打开时右上角会有一个 **⏱ 计时器**,记录你在这一关花的时间;过关那一刻会
定格(只记第一次过关的用时,重玩不会覆盖)。半路退出再回来会接着算,不会清零。
关卡选择页有个 **📊 学习报告** 按钮,列出两个系列每一关的状态(未开始/进行中/
完成/未解锁)和用时,以及总完成数和累计用时。

界面适配手机屏幕:窄屏下两个面板会改成上下堆叠,地图比屏幕宽的关卡(比如第 4
关那条长走廊)会在自己的框里横向滚动,不会把整个页面撑宽——如果需要滑动会有
一行「↔」提示。

## 玩法 · 机器人闯关

- 每一关是一个小网格地图:`#` 墙、`.` 地板、`💎` 水晶(必须全部捡起)、`🏁` 终点。
- 在右侧编辑器里写代码,调用机器人可以理解的指令:

  | JavaScript | Python | 作用 |
  |---|---|---|
  | `moveForward()` | `move_forward()` | 向前走一格,撞墙会失败 |
  | `turnLeft()` / `turnRight()` | `turn_left()` / `turn_right()` | 原地转 90 度 |
  | `isWallAhead()` | `is_wall_ahead()` | 前方是墙吗?(不消耗步数) |
  | `isItemHere()` | `is_item_here()` | 脚下有水晶吗?(不消耗步数) |
  | `pickUp()` | `pick_up()` | 捡起脚下的水晶 |
  | `itemsLeft()` | `items_left()` | 地图上还剩几颗水晶 |

- 点击「运行」,代码会先在后台完整模拟一遍,然后把机器人的动作像动画一样播放
  出来,速度可调。全部水晶捡完 + 站在终点旗子上才算过关。
- 关卡按顺序解锁,进度保存在浏览器 `localStorage` 里(换设备/清缓存会重置)。
- 10 个关卡循序介绍:顺序执行 → 转弯 → 调用函数(pickUp）→ for 循环 → 循环里
  做多件事 → if / while + 感知(isWallAhead）→ 组合转弯 → 自定义函数 → 循环 +
  条件(isItemHere) → 综合挑战。

## 玩法 · 网页世界

- 每一关右侧编辑器有 1~3 个标签页(HTML / CSS / JS),只显示这一关要练习的
  那些——其余部分(比如「Flexbox 关」的 HTML 结构)已经写好并直接生效,让你
  专心练要学的东西。
- 左侧是一个 `<iframe>` 实时预览,点击「运行 / 检查」会重新渲染(渐入动画提示
  你预览刚刚更新了),并且跑一遍这一关的「过关清单」——比如「必须有一个
  `<h1>`」「`.navbar` 要设置 `display: flex`」,清单会用 ✅/❌ 标出每一条满足
  了没有,全部满足才算过关。
- 每一关展开「💡 概念讲解」还会看到一个小动画,把这一关的概念形象化演示一遍
  (比如 Flexbox 那一关会看到几个方块从挤在一起变成均匀分散开,循环播放)。
- 9 个关卡循序介绍:HTML 标签 → 属性(链接/图片) → 语义化标签 + 列表 → CSS
  选择器与颜色 → Flexbox 排版 → Grid 布局 → 响应式 @media → JS 事件监听 →
  表单验证综合运用。

## 玩法 · 网络原理

- 每一关是一道选择题,展开「💡 概念讲解」可以先看背景知识再答题,10 关里有 9
  关配了小动画(比如浏览器 → DNS → 服务器 的请求流程、HTML 代码和渲染结果的
  切换、DOM 树逐层展开、技术栈一层层堆起来);只有 SEO 那一关没做动画,因为
  内容是行为准则,不是一个视觉化的流程。
- 选完立刻看结果:答对显示 ✅ 和解释,直接解锁下一关;答错显示 ❌、正确答案
  会被标出来,并给出解释,点「重新选择」可以再试一次。
- 10 个关卡覆盖:浏览器是什么 → DNS 域名解析 → HTTP GET 请求 → HTML 的作用 →
  静态网页 vs 动态网页 → DOM 文档树 → 搜索引擎优化(SEO) → 404 与网页服务器 →
  前端 vs 后端 → 全栈开发与技术栈。内容改编自一份网页开发入门教材的第一章。

## 文件结构

```
index.html            页面结构(三个关卡系列各自的游戏画面 + 关卡选择/报告)
css/style.css          样式
js/i18n.js              界面文字的中英文对照表 + t()/tr() 辅助函数
js/engine.js            机器人闯关的纯逻辑引擎(网格模拟,无 DOM 依赖)
js/levels.js            机器人闯关的 10 个关卡定义(标题/说明/提示/起始代码双语)
js/web-levels.js        网页世界的 9 个关卡定义(HTML/CSS/JS + 过关清单,双语)
js/quiz-levels.js        网络原理的 10 个选择题关卡定义(问题/选项/解释,双语)
js/js-worker.js          在独立 Worker 里执行机器人闯关的 JavaScript
js/py-worker.js          在独立 Worker 里通过 Pyodide 执行机器人闯关的 Python
js/game.js              页面逻辑:关卡选择(三个系列切换)、语言切换、机器人
                        动画回放、网页世界的 iframe 预览 + 过关清单判定、
                        选择题判分、进度保存
```

## 关于死循环保护

学生写的代码在**独立的 Web Worker** 里运行,不会卡住页面主线程:

- JavaScript:调用一次机器人指令算一步,超过步数上限(默认 400)会主动停止并
  提示「可能是死循环」;另外主线程还设置了执行超时(4 秒),超时会
  `worker.terminate()` 强制结束,这对纯 CPU 死循环(例如 `while(true){}`,完全
  不调用任何机器人指令)也有效。
- Python:同样的步数上限 + 超时终止机制,只是 Python 环境(Pyodide)首次加载
  需要下载 ~10MB 的 WASM 运行时,所以第一次运行的超时时间更长(45 秒),需要
  联网;加载后会被这个 Worker 缓存,后续运行会快很多。
- 网页世界的代码在一个 **sandboxed `<iframe>`**(`sandbox="allow-scripts"`,
  不给 `allow-same-origin`)里运行,是独立的「不透明来源」,学生的 JS 无法碰到
  父页面或 cookie/localStorage;结果通过 `postMessage` 传回来。每次点「运行」
  都会整个换一个新的 `<iframe>`,并设 3 秒超时,即使代码卡死也能丢弃重来。

## 本地运行 / 部署

⚠️ **不能直接双击打开 `index.html`**——这个游戏用到 Web Worker
(`new Worker(...)` + `importScripts`),浏览器在 `file://` 协议下会拒绝创建
Worker。必须用一个简单的静态服务器:

```bash
# 任选一种
python3 -m http.server 8000
# 或
npx serve .
```

然后打开 `http://localhost:8000`。

**部署给学生玩:** 直接推到 GitHub Pages、Netlify 或任何静态网站托管都可以——
它们本身就是走 http(s),不会有上面的限制。Python 模式需要学生的浏览器能访问
`cdn.jsdelivr.net`(Pyodide 的 CDN)。

## 增加新关卡

打开 `js/levels.js`,在 `LEVELS` 数组里新增一个对象:

- `grid`:字符串数组,每个字符是 `#`(墙)/`.`(地板)/`*`(水晶)/`G`(终点)。
- `start`:`{ x, y, dir }`,`dir` 是 0=North 1=East 2=South 3=West。
- `starter.javascript` / `starter.python`:进入关卡时编辑器里的初始代码。
- `title` / `concept` / `description` / `concept_text` / `hint`:都写成
  `{ zh: '...', en: '...' }` 双语对象(`starter.javascript`/`starter.python`
  同理),游戏里用 `tr(field)` 按当前界面语言取出对应文字。只想先做中文版也
  可以只写 `zh`,`tr()` 会自动用 `zh` 兜底。
- 可选 `maxSteps`:覆盖默认的 400 步上限(循环很多的关卡可以调大)。

引擎(`engine.js`)是纯逻辑、不依赖 DOM,建议新关卡设计好之后先用 Node 跑一下
参考解法,确认地图真的可以走通(仓库开发时就是这样验证全部 10 关的)。

## 增加网页世界的新关卡

打开 `js/web-levels.js`,在 `WEB_LEVELS` 数组里新增一个对象:

- `panels`:这一关显示哪些可编辑标签页,例如 `['css']` 或 `['html','css']`。
- `fixed`:不在 `panels` 里的部分用什么内容(始终生效,学生看不到也改不了)。
  如果 `fixed.html` 里有看得到的文字,也写成 `{ zh, en }` 双语对象。
- `starter`:`panels` 里每个标签页进入关卡时的初始代码,同样是 `{ zh, en }`。
- `checks`:`[{ label, test }]`——`label` 是 `{ zh, en }` 双语对象;`test` 是
  一段 JS 代码字符串,会在预览的
  `<iframe>` 里当函数体执行,必须 `return` true/false。可以用两个内置小工具:
  - `ruleFor(selector)`——找到某个 CSS 选择器对应的规则(`.style.xxx` 拿属性)。
  - `mediaRuleFor(selector)`——找到 `max-width` 的 `@media` 里对应选择器的规则。
  - 也可以直接操作 `document`,比如 `document.querySelector(...)`、模拟点击
    `btn.click()` 再检查结果,像 w8/w9 两关那样测试 JS 交互。

`checks` 里的字符串是关卡作者自己写的、烤进预览页面的可信代码,不是学生输入,
所以直接拼进生成的 HTML 是安全的——但反过来也要注意:**不要把学生的代码原样
拼进 `checks` 或其它不经沙盒的地方**。

- 可选 `demo`:一段纯 HTML 字符串,会插到「💡 概念讲解」文字下面,用来做一个
  小动画演示这一关的概念。直接写 `<div class="concept-demo"><div class="demo-XX">...</div></div>`,
  在 `css/style.css` 的「Concept demo animations」那一节里给 `demo-XX` 加对应
  的 `@keyframes`(可以参考已有的 `demo-w1`~`demo-w9` 抄一个相近的)。因为是
  作者自己写的固定内容,不需要跑翻译,尽量用形状/emoji 而不是文字,不然要考虑
  中英双语。

## 增加网络原理的新关卡

打开 `js/quiz-levels.js`,在 `QUIZ_LEVELS` 数组里新增一个对象:

- `question`:题目文字,`{ zh, en }`。
- `options`:选项数组,每项也是 `{ zh, en }`,建议 3~4 个。
- `correctIndex`:正确选项在 `options` 里的下标(从 0 开始)。
- `explanation`:答完后不管对错都会显示的解释文字,`{ zh, en }`。
- 可选 `demo`:和网页世界一样,一段纯 HTML,插在「💡 概念讲解」下面;可以直接用
  已有的 `demo-flow`(流程图)、`demo-compare`(左右对比)、`demo-split`(左右
  分栏)这几个通用样式,不用每关都设计新的动画。

答对会立刻解锁下一关并记录用时;答错会标出正确答案、显示解释,并出现「重新
选择」按钮,可以无限重试直到答对。
