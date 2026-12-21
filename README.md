# Code Quest — 玩着学编程

> ⚠️ **免责声明 / Disclaimer**:本项目仅供教育用途,旨在帮助学生学习编程基础
> 知识,不作其他商业或专业用途。This project is for educational purposes
> only, intended to help students learn programming fundamentals — it is not
> intended for any other commercial or professional use. 页面底部也会显示这段
> 声明。

一个浏览器里的编程学习游戏,用 **C++ 风格代码** 操控机器人解谜。纯静态网页,没有后端,
学生写的代码只在自己的浏览器里运行,不会上传到任何地方。

**🤖 机器人闯关**——灵感来自 Human Resource Machine / CodeCombat 那种沙盒式
解谜:写代码让机器人在网格世界里移动、转弯、捡水晶,按 C++ 课程顺序学
`main()`、循环、条件判断、函数。

界面右上角有 **中文 / English** 切换 —— 关卡标题、说明、概念讲解、提示、起始代码
注释、运行结果提示,都是双语的,切换后立即生效(选择会记在
`localStorage` 里,下次打开还是你上次选的语言)。

右上角的 **画风** 下拉菜单有 8 种外观:🎮 像素复古(默认)、📟 掌机绿、🛰 科幻终端、
📐 蓝图纸、🍬 糖果积木、🌸 樱花、🌳 经典木纹、⬛ 高对比(大字、黑底白字,适合投影和
视力不好的同学)。选择会记在浏览器里。想加一种新外观,只要在 `css/style.css` 里
加一个 `[data-theme="名字"]` 颜色块,再在 `index.html` 的下拉菜单和 `js/i18n.js`
里加上名字。

每一关打开时右上角会有一个 **⏱ 计时器**,记录你在这一关花的时间;过关那一刻会
定格(只记第一次过关的用时,重玩不会覆盖)。半路退出再回来会接着算,不会清零。
关卡选择页有个 **📊 学习报告** 按钮,列出每一关的状态(未开始/进行中/
完成/未解锁)和用时,以及总完成数和累计用时。

界面适配手机屏幕:窄屏下两个面板会改成上下堆叠,地图比屏幕宽的关卡(比如第 5
关那条长走廊)会在自己的框里横向滚动,不会把整个页面撑宽——如果需要滑动会有
一行「↔」提示。

## 玩法 · 机器人闯关

- 每一关是一个小网格地图:墙、地板、水晶(必须全部捡起)、终点旗子。
- 在右侧编辑器里写代码,调用机器人可以理解的指令:

  | 指令 | 作用 |
  |---|---|
  | `moveForward();` | 向前走一格,撞墙会失败 |
  | `turnLeft();` / `turnRight();` | 原地转 90 度 |
  | `isWallAhead()` | 前方是墙吗?(不消耗步数) |
  | `isItemHere()` | 脚下有水晶吗?(不消耗步数) |
  | `pickUp();` | 捡起脚下的水晶 |
  | `itemsLeft()` | 地图上还剩几颗水晶 |

- 点击「运行」,代码会先在后台完整模拟一遍,然后把机器人的动作像动画一样播放
  出来,速度可调。全部水晶捡完 + 站在终点旗子上才算过关。
- 关卡按顺序解锁:过了上一关才能玩下一关,已经过的关卡一直开放。进度和每关写的代码
  保存在浏览器 `localStorage` 里(换设备/清缓存会重置)。
- 10 个关卡按 C++ 课程顺序排列,每关教一个概念:`main()` 与分号 → 调用函数(区分大小写)→
  注释 `//` `/* */` → `bool`、`!` 与 `while` 循环 → `for` 循环与 `int` 变量 → 循环体里的
  多条语句 → `if` → `if / else` 与 `bool` 变量 → 定义 `void` 函数 → 带参数的函数(`int n`)。
  每关的初始代码都是完整的 `int main() { ... return 0; }`。

## 文件结构

```
index.html              页面结构(游戏画面 + 关卡选择/报告)
css/style.css           样式,8 种画风都在这里(`[data-theme="..."]` 颜色块)
img/*.svg               像素风精灵图:机器人、水晶、旗子(16×16)
fonts/                  像素字体 Fusion Pixel Font 12px 简体中文版 + 授权文件
js/i18n.js              界面文字的中英文对照表 + t()/tr() 辅助函数
js/engine.js            机器人闯关的纯逻辑引擎(网格模拟,无 DOM 依赖)
js/levels.js            机器人闯关的 10 个关卡定义(标题/说明/提示/起始代码双语)
js/cpp.js               C++ 风格代码 → JavaScript 的翻译(之后交给 js-worker 运行)
js/js-worker.js         在独立 Worker 里执行翻译后的代码
js/game.js              页面逻辑:关卡选择、语言/画风切换、机器人动画回放、进度保存
tests/cpp.test.js       自检:翻译器、分号检查、10 关参考解法、课程顺序
```

## C++ 模式

编辑器里直接写 C++ 风格代码:

```cpp
#include <iostream>
using namespace std;

void walk(int n) {
  for (int i = 0; i < n; i++) moveForward();
}

int main() {
  walk(3);
  return 0;
}
```

- 支持:`int/bool/double/auto/string` 等类型的变量、带类型的函数和参数、函数声明
  (原型)、`#include` / `using namespace`、`main()`(写了就会自动执行;不写
  也行,直接写语句)。
- 和真的 C++ 一样,漏写分号 `;` 会报错并指出第几行。
- 不是真的 C++ 编译器——代码会被翻译成 JavaScript 再运行。所以不支持
  `cout`、指针、类、整数除法(`7 / 2` 得到 3.5),报错信息也是 JavaScript 的。

## 关于死循环保护

学生写的代码在**独立的 Web Worker** 里运行,不会卡住页面主线程:

- 调用一次机器人指令算一步,超过步数上限(默认 400)会主动停止并
  提示「可能是死循环」;另外主线程还设置了执行超时(4 秒),超时会
  `worker.terminate()` 强制结束,这对纯 CPU 死循环(例如 `while(true){}`,完全
  不调用任何机器人指令)也有效。

## 本地运行 / 部署

⚠️ **不能直接双击打开 `index.html`**——这个游戏用到 Web Worker
(`new Worker(...)` + `importScripts`),浏览器在 `file://` 协议下会拒绝创建
Worker。必须用一个简单的静态服务器:

```bash
npx serve .
```

然后打开 `http://localhost:3000`。

**部署给学生玩:** 直接推到 GitHub Pages、Netlify 或任何静态网站托管都可以——
它们本身就是走 http(s),不会有上面的限制。不需要联网加载任何东西。

## 增加新关卡

打开 `js/levels.js`,在 `LEVELS` 数组里新增一个对象:

- `id`:保存进度和代码用的固定编号,用一个没用过的数字,以后不要改。数组顺序才是游戏里
  的「关卡 N」,所以 `id` 和关卡编号不一定相同。
- `grid`:字符串数组,每个字符是 `#`(墙)/`.`(地板)/`*`(水晶)/`G`(终点)。
- `start`:`{ x, y, dir }`,`dir` 是 0=North 1=East 2=South 3=West。
- `starter.cpp`:进入关卡时编辑器里的初始代码(C++ 风格)。
- `title` / `concept` / `description` / `concept_text` / `hint`:都写成
  `{ zh: '...', en: '...' }` 双语对象(`starter.cpp`
  同理),游戏里用 `tr(field)` 按当前界面语言取出对应文字。只想先做中文版也
  可以只写 `zh`,`tr()` 会自动用 `zh` 兜底。
- 可选 `maxSteps`:覆盖默认的 400 步上限(循环很多的关卡可以调大)。

然后在 `tests/cpp.test.js` 的 `solutions` 里加上这一关的参考解法(按 `id`),运行:

```bash
node tests/cpp.test.js
```

测试会用引擎(`engine.js`,纯逻辑、不依赖 DOM)真的跑一遍每关的参考解法,确认地图能
走通;还会检查每关的初始代码、提示、概念讲解和参考解法没有用到后面关卡才教的 C++ 语法
(`FEATURES` 表)。新关卡教新语法的话,也要在 `FEATURES` 里登记。

## 字体与授权

界面字体是 [Fusion Pixel Font](https://github.com/TakWolf/fusion-pixel-font)
(作者 TakWolf),12px 比例宽度、简体中文版,使用 SIL Open Font License 1.1
授权,可以免费使用和再分发。授权全文见 `fonts/OFL.txt`,它包含的上游字体授权见
`fonts/LICENSES/`。代码编辑器仍然用系统等宽字体,保证代码对齐。
