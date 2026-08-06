/*
 * "网页世界" track — HTML / CSS / JS front-end levels.
 * panels: which editor tabs are shown & editable ('html' | 'css' | 'js').
 * fixed: content used for any of html/css/js that is NOT in `panels`
 *        (baked into the preview untouched, so the level can stay focused).
 * checks: [{ label, test }] — `test` is a JS source string used as a
 *         function body inside the sandboxed preview iframe; it must
 *         `return` a boolean. Two helpers are available: ruleFor(selector)
 *         finds a CSS rule by selector text, mediaRuleFor(selector) finds a
 *         rule nested inside a max-width @media block.
 */
const WEB_LEVELS = [
  {
    id: 'w1',
    track: 'web',
    title: '第一个网页 · HTML 结构',
    concept: 'HTML 标签',
    description: '用 <h1> 写一个标题,再用 <p> 写一段介绍文字。',
    concept_text: 'HTML 用标签描述页面结构。<h1> 是最大的标题,<p> 是一段普通文字。标签要成对出现:<h1>...</h1>。',
    hint: '写 <h1>你的名字</h1>,再写一个 <p>介绍你自己</p>。',
    panels: ['html'],
    fixed: {},
    starter: { html: '<!-- 在这里写你的第一个网页内容 -->\n' },
    checks: [
      { label: '页面里必须有一个 <h1> 标题', test: "return !!document.querySelector('h1');" },
      { label: '<h1> 里面不能是空的', test: "var h=document.querySelector('h1'); return !!h && h.textContent.trim().length>0;" },
      { label: '页面里必须至少有一个 <p> 段落', test: "return document.querySelectorAll('p').length>0;" },
    ],
  },
  {
    id: 'w2',
    track: 'web',
    title: '链接与图片 · 标签属性',
    concept: '属性 (attribute)',
    description: '加一个可以点的链接 <a>,和一张图片 <img>。属性要写完整,不能偷懒。',
    concept_text: '标签可以带「属性」提供额外信息:<a href="...">链接去哪</a>,<img src="..." alt="...">图片是什么、图片说明文字。alt 很重要——图片加载不出来,或者盲人用屏幕阅读器时,靠它才知道图片内容。',
    hint: '<a href="https://example.com">链接文字</a>\n<img src="https://picsum.photos/200" alt="一张随机图片">',
    panels: ['html'],
    fixed: {},
    starter: { html: '<!-- 加一个链接 <a> 和一张图片 <img> -->\n' },
    checks: [
      { label: '必须有一个 <a> 链接', test: "return !!document.querySelector('a');" },
      { label: '<a> 必须有 href,而且不能是空的或只是 "#"', test: "var a=document.querySelector('a'); if(!a) return false; var h=(a.getAttribute('href')||'').trim(); return h!=='' && h!=='#';" },
      { label: '必须有一个 <img>', test: "return !!document.querySelector('img');" },
      { label: '<img> 必须有 alt 属性,并且不能是空的', test: "var img=document.querySelector('img'); return !!img && (img.getAttribute('alt')||'').trim().length>0;" },
    ],
  },
  {
    id: 'w3',
    track: 'web',
    title: '语义化标签 + 列表',
    concept: '语义化元素',
    description: '用 <header> 和 <footer> 标出页面的头和尾,再用列表标签列出至少 3 项内容。',
    concept_text: '<header>/<footer>/<nav>/<main> 这些「语义化标签」告诉浏览器和搜索引擎「这块内容是什么角色」,比全用 <div> 更清楚。<ul>(无序列表)或 <ol>(有序列表)里面用 <li> 表示每一项。',
    hint: '<header><h1>我的网站</h1></header>\n<ul>\n  <li>项目一</li>\n  <li>项目二</li>\n  <li>项目三</li>\n</ul>\n<footer>版权信息</footer>',
    panels: ['html'],
    fixed: {},
    starter: { html: '<!-- 用 <header>、<footer> 和一个列表(至少 3 项)搭出页面骨架 -->\n' },
    checks: [
      { label: '必须有一个 <header>', test: "return !!document.querySelector('header');" },
      { label: '必须有一个 <footer>', test: "return !!document.querySelector('footer');" },
      { label: '必须有一个列表(ul 或 ol),里面至少 3 个 <li>', test: "return document.querySelectorAll('ul li, ol li').length>=3;" },
    ],
  },
  {
    id: 'w4',
    track: 'web',
    title: 'CSS 基础 · 选择器与样式',
    concept: 'CSS 选择器',
    description: '页面已经写好了 HTML,你只写 CSS。用 #id 和 .class 选择器,给标题上色、加大文字、给按钮上背景色。',
    concept_text: 'CSS 用选择器找到元素再设置样式:#title 选中 id="title" 的元素,.lead 选中 class="lead" 的元素。花括号里写「属性: 值;」,例如 color: blue;。',
    hint: '#title { color: darkgreen; }\n.lead { font-size: 20px; }\n#cta { background-color: orange; }',
    panels: ['css'],
    fixed: { html: '<h1 id="title">欢迎来到我的网站</h1>\n<p class="lead">这是一段介绍文字。</p>\n<button id="cta">点击我</button>\n' },
    starter: { css: '/* 用 #title、.lead、#cta 选择器写样式 */\n' },
    checks: [
      { label: '#title 选择器要设置 color 属性', test: "var r=ruleFor('#title'); return !!r && !!r.style.color;" },
      { label: '.lead 选择器要设置 font-size,并且比默认的 16px 大', test: "var r=ruleFor('.lead'); if(!r||!r.style.fontSize) return false; return parseFloat(r.style.fontSize)>16;" },
      { label: '#cta 选择器要设置 background-color', test: "var r=ruleFor('#cta'); return !!r && !!r.style.backgroundColor;" },
    ],
  },
  {
    id: 'w5',
    track: 'web',
    title: 'Flexbox 排版',
    concept: 'display: flex',
    description: '下面是一个导航栏,3 个链接现在挤在一起。用 Flexbox 让它们均匀分散开。',
    concept_text: 'display: flex 让一个容器变成「弹性容器」，里面的子元素会自动排成一行。justify-content: space-between 让子元素之间的间隔平均分配，两端贴边。',
    hint: '.navbar {\n  display: flex;\n  justify-content: space-between;\n}',
    panels: ['css'],
    fixed: { html: '<div class="navbar">\n  <a href="#">首页</a>\n  <a href="#">产品</a>\n  <a href="#">联系我们</a>\n</div>\n' },
    starter: { css: '/* 让 .navbar 里的 3 个链接横向分散排列 */\n' },
    checks: [
      { label: '.navbar 要设置 display: flex', test: "var r=ruleFor('.navbar'); return !!r && r.style.display==='flex';" },
      { label: '.navbar 要设置 justify-content: space-between', test: "var r=ruleFor('.navbar'); return !!r && r.style.justifyContent==='space-between';" },
    ],
  },
  {
    id: 'w6',
    track: 'web',
    title: 'Grid 布局 · 网格相册',
    concept: 'display: grid',
    description: '下面有 6 张照片,现在是竖着一张一张排的。用 Grid 让它们排成至少 3 列的网格。',
    concept_text: 'display: grid 把容器变成网格,grid-template-columns 定义有几列、每列多宽。repeat(3, 1fr) 表示「3 列,每列平均分宽度」。',
    hint: '.gallery {\n  display: grid;\n  grid-template-columns: repeat(3, 1fr);\n}',
    panels: ['css'],
    fixed: {
      html: '<div class="gallery">\n  <div class="photo">1</div>\n  <div class="photo">2</div>\n  <div class="photo">3</div>\n  <div class="photo">4</div>\n  <div class="photo">5</div>\n  <div class="photo">6</div>\n</div>\n',
      css: '.photo { background: #8ecae6; height: 60px; display: flex; align-items: center; justify-content: center; }\n',
    },
    starter: { css: '/* 让 .gallery 变成至少 3 列的网格 */\n' },
    checks: [
      { label: '.gallery 要设置 display: grid', test: "var r=ruleFor('.gallery'); return !!r && r.style.display==='grid';" },
      {
        label: '.gallery 的 grid-template-columns 要分成至少 3 列',
        test:
          "var r=ruleFor('.gallery'); if(!r||!r.style.gridTemplateColumns) return false; var val=r.style.gridTemplateColumns.trim(); var m=val.match(/repeat\\(\\s*(\\d+)/); if(m) return parseInt(m[1],10)>=3; return val.split(/\\s+/).filter(Boolean).length>=3;",
      },
    ],
  },
  {
    id: 'w7',
    track: 'web',
    title: '响应式设计 · @media',
    concept: 'media query',
    description: '这次的 CSS 已经帮你把导航栏排成横向了。加一条 @media 规则:当屏幕宽度 ≤ 600px 时,把导航栏改成竖向排列。',
    concept_text: '@media (max-width: 600px) { ... } 里面的样式只在屏幕宽度不超过 600px 时生效——这就是响应式设计的基本写法。flex-direction: column 能让 flex 容器里的子元素改成竖向排列。',
    hint: '@media (max-width: 600px) {\n  .navbar {\n    flex-direction: column;\n  }\n}',
    panels: ['css'],
    fixed: { html: '<div class="navbar">\n  <a href="#">首页</a>\n  <a href="#">产品</a>\n  <a href="#">联系我们</a>\n</div>\n' },
    starter: { css: '.navbar {\n  display: flex;\n  justify-content: space-between;\n}\n\n/* 在下面加一个 max-width: 600px 的 @media,让 .navbar 变成竖向排列 */\n' },
    checks: [
      {
        label: '要写一个 max-width 的 @media 规则',
        test:
          "var has=false; Array.prototype.forEach.call(document.styleSheets, function(sheet){ var rules; try{ rules=sheet.cssRules; } catch(e){ return; } Array.prototype.forEach.call(rules||[], function(r){ if(r.media && /max-width/.test(r.media.mediaText)) has=true; }); }); return has;",
      },
      { label: '@media 里面要让 .navbar 的 flex-direction 变成 column', test: "var r=mediaRuleFor('.navbar'); return !!r && r.style.flexDirection==='column';" },
    ],
  },
  {
    id: 'w8',
    track: 'web',
    title: 'JS 交互 · 事件监听',
    concept: 'addEventListener + DOM',
    description: '给按钮加一个点击事件:点一下,把下面隐藏的消息显示出来。',
    concept_text: 'addEventListener("click", fn) 给元素注册一个「点击时执行」的函数。classList.toggle("hidden") 可以在「有/没有」这个 class 之间切换,配合 CSS 的 .hidden { display: none; } 就能做出显示/隐藏的效果。',
    hint: 'const btn = document.getElementById("toggle-btn");\nconst msg = document.getElementById("msg");\nbtn.addEventListener("click", () => {\n  msg.classList.toggle("hidden");\n});',
    panels: ['js'],
    fixed: {
      html: '<button id="toggle-btn">显示/隐藏消息</button>\n<p id="msg" class="hidden">你好!你点到我了 🎉</p>\n',
      css: '.hidden { display: none; }\n',
    },
    starter: { js: '// 给 #toggle-btn 加一个点击事件,切换 #msg 的显示/隐藏\n' },
    checks: [
      {
        label: '点击按钮之后,#msg 必须变成可见的',
        test:
          "var btn=document.getElementById('toggle-btn'); var msg=document.getElementById('msg'); if(!btn||!msg) return false; btn.click(); return getComputedStyle(msg).display!=='none';",
      },
    ],
  },
  {
    id: 'w9',
    track: 'web',
    title: '表单验证 · 综合运用',
    concept: 'JS + DOM 综合',
    description: '输入框是空的时候点提交,要在下面显示错误提示;填了内容再点提交,提示要变成别的信息(比如成功提示)。',
    concept_text: '典型的表单验证逻辑:监听按钮的 click 事件,读取 input.value,用 if 判断是否为空,再把结果写进另一个元素的 textContent。',
    hint: 'const input = document.getElementById("email");\nconst btn = document.getElementById("submit-btn");\nconst feedback = document.getElementById("feedback");\nbtn.addEventListener("click", () => {\n  if (input.value.trim() === "") {\n    feedback.textContent = "请输入邮箱!";\n  } else {\n    feedback.textContent = "提交成功,谢谢!";\n  }\n});',
    panels: ['js'],
    fixed: { html: '<input type="text" id="email" placeholder="输入你的邮箱">\n<button id="submit-btn">提交</button>\n<p id="feedback"></p>\n' },
    starter: { js: '// 点击提交时检查 #email 是否为空,把提示写到 #feedback 里\n' },
    checks: [
      {
        label: '输入框为空时点提交,#feedback 要显示提示文字',
        test:
          "var input=document.getElementById('email'); var btn=document.getElementById('submit-btn'); var fb=document.getElementById('feedback'); if(!input||!btn||!fb) return false; input.value=''; btn.click(); return fb.textContent.trim().length>0;",
      },
      {
        label: '输入框有内容时点提交,提示要跟着变化',
        test:
          "var input=document.getElementById('email'); var btn=document.getElementById('submit-btn'); var fb=document.getElementById('feedback'); input.value=''; btn.click(); var emptyMsg=fb.textContent; input.value='test@example.com'; btn.click(); var filledMsg=fb.textContent; return filledMsg!==emptyMsg;",
      },
    ],
  },
];

if (typeof module !== 'undefined') {
  module.exports = { WEB_LEVELS };
}
