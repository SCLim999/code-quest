/*
 * "网页世界" / "Web World" track — HTML / CSS / JS front-end levels.
 * panels: which editor tabs are shown & editable ('html' | 'css' | 'js').
 * fixed: content used for any of html/css/js that is NOT in `panels`
 *        (baked into the preview untouched, so the level can stay focused).
 *        Note: fixed.html can contain visible text, so it's bilingual too.
 * checks: [{ label, test }] — `label` is bilingual { zh, en }; `test` is a JS
 *         source string used as a function body inside the sandboxed preview
 *         iframe; it must `return` a boolean. Two helpers are available:
 *         ruleFor(selector) finds a CSS rule by selector text,
 *         mediaRuleFor(selector) finds a rule nested inside a max-width
 *         @media block.
 * Text fields are bilingual: { zh, en }. Use tr(field) (js/i18n.js) to resolve.
 */
const WEB_LEVELS = [
  {
    id: 'w1',
    track: 'web',
    title: { zh: '第一个网页 · HTML 结构', en: 'Your First Page · HTML structure' },
    concept: { zh: 'HTML 标签', en: 'HTML tags' },
    description: {
      zh: '用 <h1> 写一个标题,再用 <p> 写一段介绍文字。',
      en: 'Write a heading with <h1>, then an introduction with <p>.',
    },
    concept_text: {
      zh: 'HTML 用标签描述页面结构。<h1> 是最大的标题,<p> 是一段普通文字。标签要成对出现:<h1>...</h1>。',
      en: 'HTML uses tags to describe page structure. <h1> is the biggest heading, <p> is a plain paragraph. Tags come in pairs: <h1>...</h1>.',
    },
    demo: '<div class="concept-demo"><div class="demo-w1"><div class="demo-tag">&lt;h1&gt;</div><div class="demo-tag">&lt;p&gt;</div></div></div>',
    hint: {
      zh: '写 <h1>你的名字</h1>,再写一个 <p>介绍你自己</p>。',
      en: 'Write <h1>Your name</h1>, then <p>a short introduction</p>.',
    },
    panels: ['html'],
    fixed: {},
    starter: {
      html: { zh: '<!-- 在这里写你的第一个网页内容 -->\n', en: '<!-- Write your first web page content here -->\n' },
    },
    checks: [
      { label: { zh: '页面里必须有一个 <h1> 标题', en: 'The page must have an <h1> heading' }, test: "return !!document.querySelector('h1');" },
      { label: { zh: '<h1> 里面不能是空的', en: 'The <h1> can’t be empty' }, test: "var h=document.querySelector('h1'); return !!h && h.textContent.trim().length>0;" },
      { label: { zh: '页面里必须至少有一个 <p> 段落', en: 'The page must have at least one <p> paragraph' }, test: "return document.querySelectorAll('p').length>0;" },
    ],
  },
  {
    id: 'w2',
    track: 'web',
    title: { zh: '链接与图片 · 标签属性', en: 'Links & Images · tag attributes' },
    concept: { zh: '属性 (attribute)', en: 'Attributes' },
    description: {
      zh: '加一个可以点的链接 <a>,和一张图片 <img>。属性要写完整,不能偷懒。',
      en: 'Add a clickable link <a> and an image <img>. Fill in their attributes properly — no shortcuts.',
    },
    concept_text: {
      zh: '标签可以带「属性」提供额外信息:<a href="...">链接去哪</a>,<img src="..." alt="...">图片是什么、图片说明文字。alt 很重要——图片加载不出来,或者盲人用屏幕阅读器时,靠它才知道图片内容。',
      en: 'Tags can carry "attributes" with extra info: <a href="...">where the link goes</a>, <img src="..." alt="...">what the image is. alt matters a lot — it’s what screen readers announce, and what shows if the image fails to load.',
    },
    demo: '<div class="concept-demo"><div class="demo-w2"><span class="demo-tag">&lt;img</span><span class="demo-attr">&nbsp;src="..."</span><span class="demo-attr">&nbsp;alt="..."</span><span class="demo-tag">&gt;</span></div></div>',
    hint: {
      zh: '<a href="https://example.com">链接文字</a>\n<img src="https://picsum.photos/200" alt="一张随机图片">',
      en: '<a href="https://example.com">link text</a>\n<img src="https://picsum.photos/200" alt="a random photo">',
    },
    panels: ['html'],
    fixed: {},
    starter: {
      html: { zh: '<!-- 加一个链接 <a> 和一张图片 <img> -->\n', en: '<!-- Add a link <a> and an image <img> -->\n' },
    },
    checks: [
      { label: { zh: '必须有一个 <a> 链接', en: 'There must be an <a> link' }, test: "return !!document.querySelector('a');" },
      { label: { zh: '<a> 必须有 href,而且不能是空的或只是 "#"', en: 'The <a> needs a non-empty href (not just "#")' }, test: "var a=document.querySelector('a'); if(!a) return false; var h=(a.getAttribute('href')||'').trim(); return h!=='' && h!=='#';" },
      { label: { zh: '必须有一个 <img>', en: 'There must be an <img>' }, test: "return !!document.querySelector('img');" },
      { label: { zh: '<img> 必须有 alt 属性,并且不能是空的', en: 'The <img> needs a non-empty alt attribute' }, test: "var img=document.querySelector('img'); return !!img && (img.getAttribute('alt')||'').trim().length>0;" },
    ],
  },
  {
    id: 'w3',
    track: 'web',
    title: { zh: '语义化标签 + 列表', en: 'Semantic Tags + Lists' },
    concept: { zh: '语义化元素', en: 'Semantic elements' },
    description: {
      zh: '用 <header> 和 <footer> 标出页面的头和尾,再用列表标签列出至少 3 项内容。',
      en: 'Mark the top and bottom of the page with <header> and <footer>, then list at least 3 items.',
    },
    concept_text: {
      zh: '<header>/<footer>/<nav>/<main> 这些「语义化标签」告诉浏览器和搜索引擎「这块内容是什么角色」,比全用 <div> 更清楚。<ul>(无序列表)或 <ol>(有序列表)里面用 <li> 表示每一项。',
      en: '"Semantic tags" like <header>/<footer>/<nav>/<main> tell browsers and search engines what role a block of content plays — clearer than using <div> for everything. <ul> (unordered) or <ol> (ordered) lists use <li> for each item.',
    },
    demo: '<div class="concept-demo"><div class="demo-w3"><div class="demo-region">header</div><div class="demo-region">main</div><div class="demo-region">footer</div></div></div>',
    hint: {
      zh: '<header><h1>我的网站</h1></header>\n<ul>\n  <li>项目一</li>\n  <li>项目二</li>\n  <li>项目三</li>\n</ul>\n<footer>版权信息</footer>',
      en: '<header><h1>My Site</h1></header>\n<ul>\n  <li>Item one</li>\n  <li>Item two</li>\n  <li>Item three</li>\n</ul>\n<footer>Copyright info</footer>',
    },
    panels: ['html'],
    fixed: {},
    starter: {
      html: {
        zh: '<!-- 用 <header>、<footer> 和一个列表(至少 3 项)搭出页面骨架 -->\n',
        en: '<!-- Build the page skeleton with <header>, <footer>, and a list of at least 3 items -->\n',
      },
    },
    checks: [
      { label: { zh: '必须有一个 <header>', en: 'There must be a <header>' }, test: "return !!document.querySelector('header');" },
      { label: { zh: '必须有一个 <footer>', en: 'There must be a <footer>' }, test: "return !!document.querySelector('footer');" },
      { label: { zh: '必须有一个列表(ul 或 ol),里面至少 3 个 <li>', en: 'There must be a list (ul or ol) with at least 3 <li> items' }, test: "return document.querySelectorAll('ul li, ol li').length>=3;" },
    ],
  },
  {
    id: 'w4',
    track: 'web',
    title: { zh: 'CSS 基础 · 选择器与样式', en: 'CSS Basics · selectors & styling' },
    concept: { zh: 'CSS 选择器', en: 'CSS selectors' },
    description: {
      zh: '页面已经写好了 HTML,你只写 CSS。用 #id 和 .class 选择器,给标题上色、加大文字、给按钮上背景色。',
      en: 'The HTML is already written — you only write CSS. Use #id and .class selectors to color the heading, enlarge the text, and give the button a background color.',
    },
    concept_text: {
      zh: 'CSS 用选择器找到元素再设置样式:#title 选中 id="title" 的元素,.lead 选中 class="lead" 的元素。花括号里写「属性: 值;」,例如 color: blue;。',
      en: 'CSS uses selectors to find elements and style them: #title matches the element with id="title", .lead matches class="lead". Inside the braces write "property: value;", e.g. color: blue;.',
    },
    demo: '<div class="concept-demo"><div class="demo-w4"><div class="demo-swatch"></div><div class="demo-text">Aa</div></div></div>',
    hint: {
      zh: '#title { color: darkgreen; }\n.lead { font-size: 20px; }\n#cta { background-color: orange; }',
      en: '#title { color: darkgreen; }\n.lead { font-size: 20px; }\n#cta { background-color: orange; }',
    },
    panels: ['css'],
    fixed: {
      html: {
        zh: '<h1 id="title">欢迎来到我的网站</h1>\n<p class="lead">这是一段介绍文字。</p>\n<button id="cta">点击我</button>\n',
        en: '<h1 id="title">Welcome to my site</h1>\n<p class="lead">This is an introduction.</p>\n<button id="cta">Click me</button>\n',
      },
    },
    starter: {
      css: { zh: '/* 用 #title、.lead、#cta 选择器写样式 */\n', en: '/* Style #title, .lead and #cta */\n' },
    },
    checks: [
      { label: { zh: '#title 选择器要设置 color 属性', en: 'The #title rule must set a color property' }, test: "var r=ruleFor('#title'); return !!r && !!r.style.color;" },
      { label: { zh: '.lead 选择器要设置 font-size,并且比默认的 16px 大', en: 'The .lead rule must set a font-size bigger than the default 16px' }, test: "var r=ruleFor('.lead'); if(!r||!r.style.fontSize) return false; return parseFloat(r.style.fontSize)>16;" },
      { label: { zh: '#cta 选择器要设置 background-color', en: 'The #cta rule must set a background-color' }, test: "var r=ruleFor('#cta'); return !!r && !!r.style.backgroundColor;" },
    ],
  },
  {
    id: 'w5',
    track: 'web',
    title: { zh: 'Flexbox 排版', en: 'Flexbox Layout' },
    concept: { zh: 'display: flex', en: 'display: flex' },
    description: {
      zh: '下面是一个导航栏,3 个链接现在挤在一起。用 Flexbox 让它们均匀分散开。',
      en: 'Below is a navbar with 3 links currently bunched together. Use Flexbox to spread them out evenly.',
    },
    concept_text: {
      zh: 'display: flex 让一个容器变成「弹性容器」,里面的子元素会自动排成一行。justify-content: space-between 让子元素之间的间隔平均分配,两端贴边。',
      en: 'display: flex turns a container into a "flex container" — its children line up in a row automatically. justify-content: space-between spreads them out evenly, flush against both ends.',
    },
    demo: '<div class="concept-demo"><div class="demo-w5"><div class="demo-box">1</div><div class="demo-box">2</div><div class="demo-box">3</div></div></div>',
    hint: {
      zh: '.navbar {\n  display: flex;\n  justify-content: space-between;\n}',
      en: '.navbar {\n  display: flex;\n  justify-content: space-between;\n}',
    },
    panels: ['css'],
    fixed: { html: { zh: '<div class="navbar">\n  <a href="#">首页</a>\n  <a href="#">产品</a>\n  <a href="#">联系我们</a>\n</div>\n', en: '<div class="navbar">\n  <a href="#">Home</a>\n  <a href="#">Products</a>\n  <a href="#">Contact</a>\n</div>\n' } },
    starter: {
      css: { zh: '/* 让 .navbar 里的 3 个链接横向分散排列 */\n', en: '/* Spread the 3 links in .navbar horizontally */\n' },
    },
    checks: [
      { label: { zh: '.navbar 要设置 display: flex', en: '.navbar must set display: flex' }, test: "var r=ruleFor('.navbar'); return !!r && r.style.display==='flex';" },
      { label: { zh: '.navbar 要设置 justify-content: space-between', en: '.navbar must set justify-content: space-between' }, test: "var r=ruleFor('.navbar'); return !!r && r.style.justifyContent==='space-between';" },
    ],
  },
  {
    id: 'w6',
    track: 'web',
    title: { zh: 'Grid 布局 · 网格相册', en: 'Grid Layout · a photo grid' },
    concept: { zh: 'display: grid', en: 'display: grid' },
    description: {
      zh: '下面有 6 张照片,现在是竖着一张一张排的。用 Grid 让它们排成至少 3 列的网格。',
      en: 'Below are 6 photos, currently stacked one on top of another. Use Grid to arrange them into at least 3 columns.',
    },
    concept_text: {
      zh: 'display: grid 把容器变成网格,grid-template-columns 定义有几列、每列多宽。repeat(3, 1fr) 表示「3 列,每列平均分宽度」。',
      en: 'display: grid turns a container into a grid, and grid-template-columns defines how many columns and how wide each is. repeat(3, 1fr) means "3 equal-width columns".',
    },
    demo: '<div class="concept-demo"><div class="demo-w6"><div class="demo-box">1</div><div class="demo-box">2</div><div class="demo-box">3</div><div class="demo-box">4</div><div class="demo-box">5</div><div class="demo-box">6</div></div></div>',
    hint: {
      zh: '.gallery {\n  display: grid;\n  grid-template-columns: repeat(3, 1fr);\n}',
      en: '.gallery {\n  display: grid;\n  grid-template-columns: repeat(3, 1fr);\n}',
    },
    panels: ['css'],
    fixed: {
      html: {
        zh: '<div class="gallery">\n  <div class="photo">1</div>\n  <div class="photo">2</div>\n  <div class="photo">3</div>\n  <div class="photo">4</div>\n  <div class="photo">5</div>\n  <div class="photo">6</div>\n</div>\n',
        en: '<div class="gallery">\n  <div class="photo">1</div>\n  <div class="photo">2</div>\n  <div class="photo">3</div>\n  <div class="photo">4</div>\n  <div class="photo">5</div>\n  <div class="photo">6</div>\n</div>\n',
      },
      css: '.photo { background: #8ecae6; height: 60px; display: flex; align-items: center; justify-content: center; }\n',
    },
    starter: {
      css: { zh: '/* 让 .gallery 变成至少 3 列的网格 */\n', en: '/* Turn .gallery into a grid with at least 3 columns */\n' },
    },
    checks: [
      { label: { zh: '.gallery 要设置 display: grid', en: '.gallery must set display: grid' }, test: "var r=ruleFor('.gallery'); return !!r && r.style.display==='grid';" },
      {
        label: { zh: '.gallery 的 grid-template-columns 要分成至少 3 列', en: '.gallery’s grid-template-columns must have at least 3 columns' },
        test:
          "var r=ruleFor('.gallery'); if(!r||!r.style.gridTemplateColumns) return false; var val=r.style.gridTemplateColumns.trim(); var m=val.match(/repeat\\(\\s*(\\d+)/); if(m) return parseInt(m[1],10)>=3; return val.split(/\\s+/).filter(Boolean).length>=3;",
      },
    ],
  },
  {
    id: 'w7',
    track: 'web',
    title: { zh: '响应式设计 · @media', en: 'Responsive Design · @media' },
    concept: { zh: 'media query', en: 'Media queries' },
    description: {
      zh: '这次的 CSS 已经帮你把导航栏排成横向了。加一条 @media 规则:当屏幕宽度 ≤ 600px 时,把导航栏改成竖向排列。',
      en: 'The navbar is already laid out horizontally. Add an @media rule so that, at screen widths ≤600px, it switches to a vertical layout.',
    },
    concept_text: {
      zh: '@media (max-width: 600px) { ... } 里面的样式只在屏幕宽度不超过 600px 时生效——这就是响应式设计的基本写法。flex-direction: column 能让 flex 容器里的子元素改成竖向排列。',
      en: '@media (max-width: 600px) { ... } styles only apply when the screen is 600px wide or narrower — the basic building block of responsive design. flex-direction: column switches a flex container’s children to a vertical stack.',
    },
    demo: '<div class="concept-demo"><div class="demo-w7-frame"><div class="demo-w7-inner"><div class="demo-box">A</div><div class="demo-box">B</div><div class="demo-box">C</div></div></div></div>',
    hint: {
      zh: '@media (max-width: 600px) {\n  .navbar {\n    flex-direction: column;\n  }\n}',
      en: '@media (max-width: 600px) {\n  .navbar {\n    flex-direction: column;\n  }\n}',
    },
    panels: ['css'],
    fixed: { html: { zh: '<div class="navbar">\n  <a href="#">首页</a>\n  <a href="#">产品</a>\n  <a href="#">联系我们</a>\n</div>\n', en: '<div class="navbar">\n  <a href="#">Home</a>\n  <a href="#">Products</a>\n  <a href="#">Contact</a>\n</div>\n' } },
    starter: {
      css: {
        zh: '.navbar {\n  display: flex;\n  justify-content: space-between;\n}\n\n/* 在下面加一个 max-width: 600px 的 @media,让 .navbar 变成竖向排列 */\n',
        en: '.navbar {\n  display: flex;\n  justify-content: space-between;\n}\n\n/* Add a max-width: 600px @media below that stacks .navbar vertically */\n',
      },
    },
    checks: [
      {
        label: { zh: '要写一个 max-width 的 @media 规则', en: 'There must be a max-width @media rule' },
        test:
          "var has=false; Array.prototype.forEach.call(document.styleSheets, function(sheet){ var rules; try{ rules=sheet.cssRules; } catch(e){ return; } Array.prototype.forEach.call(rules||[], function(r){ if(r.media && /max-width/.test(r.media.mediaText)) has=true; }); }); return has;",
      },
      { label: { zh: '@media 里面要让 .navbar 的 flex-direction 变成 column', en: 'Inside the @media, .navbar’s flex-direction must become column' }, test: "var r=mediaRuleFor('.navbar'); return !!r && r.style.flexDirection==='column';" },
    ],
  },
  {
    id: 'w8',
    track: 'web',
    title: { zh: 'JS 交互 · 事件监听', en: 'JS Interactivity · event listeners' },
    concept: { zh: 'addEventListener + DOM', en: 'addEventListener + DOM' },
    description: {
      zh: '给按钮加一个点击事件:点一下,把下面隐藏的消息显示出来。',
      en: 'Add a click event to the button: clicking it should reveal the hidden message below.',
    },
    concept_text: {
      zh: 'addEventListener("click", fn) 给元素注册一个「点击时执行」的函数。classList.toggle("hidden") 可以在「有/没有」这个 class 之间切换,配合 CSS 的 .hidden { display: none; } 就能做出显示/隐藏的效果。',
      en: 'addEventListener("click", fn) registers a function to run "on click". classList.toggle("hidden") flips a class on/off — paired with CSS’s .hidden { display: none; }, that’s a show/hide toggle.',
    },
    demo: '<div class="concept-demo"><div class="demo-w8"><div class="demo-cursor">👆</div><div class="demo-btn">Click</div><div class="demo-msg">🎉</div></div></div>',
    hint: {
      zh: 'const btn = document.getElementById("toggle-btn");\nconst msg = document.getElementById("msg");\nbtn.addEventListener("click", () => {\n  msg.classList.toggle("hidden");\n});',
      en: 'const btn = document.getElementById("toggle-btn");\nconst msg = document.getElementById("msg");\nbtn.addEventListener("click", () => {\n  msg.classList.toggle("hidden");\n});',
    },
    panels: ['js'],
    fixed: {
      html: { zh: '<button id="toggle-btn">显示/隐藏消息</button>\n<p id="msg" class="hidden">你好!你点到我了 🎉</p>\n', en: '<button id="toggle-btn">Show/hide message</button>\n<p id="msg" class="hidden">Hi! You clicked me 🎉</p>\n' },
      css: '.hidden { display: none; }\n',
    },
    starter: {
      js: { zh: '// 给 #toggle-btn 加一个点击事件,切换 #msg 的显示/隐藏\n', en: '// Add a click event to #toggle-btn that toggles #msg\n' },
    },
    checks: [
      {
        label: { zh: '点击按钮之后,#msg 必须变成可见的', en: 'After clicking the button, #msg must become visible' },
        test:
          "var btn=document.getElementById('toggle-btn'); var msg=document.getElementById('msg'); if(!btn||!msg) return false; btn.click(); return getComputedStyle(msg).display!=='none';",
      },
    ],
  },
  {
    id: 'w9',
    track: 'web',
    title: { zh: '表单验证 · 综合运用', en: 'Form Validation · putting it together' },
    concept: { zh: 'JS + DOM 综合', en: 'JS + DOM combined' },
    description: {
      zh: '输入框是空的时候点提交,要在下面显示错误提示;填了内容再点提交,提示要变成别的信息(比如成功提示)。',
      en: 'Clicking submit while the input is empty should show an error below; with content typed in, the message should change (e.g. to a success message).',
    },
    concept_text: {
      zh: '典型的表单验证逻辑:监听按钮的 click 事件,读取 input.value,用 if 判断是否为空,再把结果写进另一个元素的 textContent。',
      en: 'Classic form-validation logic: listen for the button’s click event, read input.value, use an if to check whether it’s empty, then write the result into another element’s textContent.',
    },
    demo: '<div class="concept-demo"><div class="demo-w9"><div class="demo-input"></div><div class="demo-btn">Submit</div><div class="demo-feedback"><span class="demo-fb-bad">❌</span><span class="demo-fb-good">✅</span></div></div></div>',
    hint: {
      zh: 'const input = document.getElementById("email");\nconst btn = document.getElementById("submit-btn");\nconst feedback = document.getElementById("feedback");\nbtn.addEventListener("click", () => {\n  if (input.value.trim() === "") {\n    feedback.textContent = "请输入邮箱!";\n  } else {\n    feedback.textContent = "提交成功,谢谢!";\n  }\n});',
      en: 'const input = document.getElementById("email");\nconst btn = document.getElementById("submit-btn");\nconst feedback = document.getElementById("feedback");\nbtn.addEventListener("click", () => {\n  if (input.value.trim() === "") {\n    feedback.textContent = "Please enter an email!";\n  } else {\n    feedback.textContent = "Submitted, thank you!";\n  }\n});',
    },
    panels: ['js'],
    fixed: {
      html: {
        zh: '<input type="text" id="email" placeholder="输入你的邮箱">\n<button id="submit-btn">提交</button>\n<p id="feedback"></p>\n',
        en: '<input type="text" id="email" placeholder="Enter your email">\n<button id="submit-btn">Submit</button>\n<p id="feedback"></p>\n',
      },
    },
    starter: {
      js: { zh: '// 点击提交时检查 #email 是否为空,把提示写到 #feedback 里\n', en: '// On submit, check whether #email is empty and write a message into #feedback\n' },
    },
    checks: [
      {
        label: { zh: '输入框为空时点提交,#feedback 要显示提示文字', en: 'Submitting with an empty input must show a message in #feedback' },
        test:
          "var input=document.getElementById('email'); var btn=document.getElementById('submit-btn'); var fb=document.getElementById('feedback'); if(!input||!btn||!fb) return false; input.value=''; btn.click(); return fb.textContent.trim().length>0;",
      },
      {
        label: { zh: '输入框有内容时点提交,提示要跟着变化', en: 'Submitting with content typed in must change the message' },
        test:
          "var input=document.getElementById('email'); var btn=document.getElementById('submit-btn'); var fb=document.getElementById('feedback'); input.value=''; btn.click(); var emptyMsg=fb.textContent; input.value='test@example.com'; btn.click(); var filledMsg=fb.textContent; return filledMsg!==emptyMsg;",
      },
    ],
  },
];

if (typeof module !== 'undefined') {
  module.exports = { WEB_LEVELS };
}
