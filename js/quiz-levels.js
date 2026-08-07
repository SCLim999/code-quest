/*
 * "网络原理" / "How the Web Works" track — multiple-choice quiz levels
 * adapted from an intro web-development chapter (browsers, DNS/HTTP,
 * static vs dynamic pages, search engines, full stack roles, etc).
 *
 * Each level: { id, track:'quiz', title, concept, concept_text, demo,
 *   question, options: [{zh,en}, ...], correctIndex, explanation }
 * Text fields are bilingual: { zh, en }. Use tr(field) (js/i18n.js) to resolve.
 */
const QUIZ_LEVELS = [
  {
    id: 'q1',
    track: 'quiz',
    title: { zh: '什么是浏览器?', en: 'What Is a Browser?' },
    concept: { zh: 'Web 浏览器', en: 'Web browsers' },
    concept_text: {
      zh: '浏览器是用来访问、搜索、和互联网内容互动的软件。它有地址栏(输网址)、前进/后退/刷新按钮,还有显示网页内容的空间。',
      en: 'A browser is software used to access, search, and interact with content on the Internet. It has an address bar (for URLs), back/forward/reload buttons, and a space to display page content.',
    },
    demo: '<div class="concept-demo"><div class="demo-browser"><div class="demo-browser-bar"><span class="demo-bpart step-1">◀ ▶ ⟳</span><span class="demo-bpart step-2 demo-browser-url">example.com</span></div><div class="demo-bpart step-3 demo-browser-body">🌐</div></div></div>',
    question: {
      zh: '网页浏览器(比如 Chrome、Safari)最主要的作用是什么?',
      en: 'What is the main purpose of a web browser (like Chrome or Safari)?',
    },
    options: [
      { zh: '访问、搜索并与互联网内容互动的软件', en: 'Software used to access, search, and interact with Internet content' },
      { zh: '一种用来写代码的文字编辑器', en: 'A text editor for writing code' },
      { zh: '专门用来存密码的数据库', en: 'A database that stores passwords' },
      { zh: '一种编程语言', en: 'A programming language' },
    ],
    correctIndex: 0,
    explanation: {
      zh: '浏览器是软件应用,提供用户界面让你输入网址、查看网页内容,是我们上网的入口。',
      en: 'A browser is a software application that provides the interface — the address bar, buttons, and content area — we use to get onto the web.',
    },
  },
  {
    id: 'q2',
    track: 'quiz',
    title: { zh: '域名怎么变成服务器地址?', en: 'From Domain Name to Server Address' },
    concept: { zh: 'DNS', en: 'DNS' },
    concept_text: {
      zh: '你输入的网址(比如 www.bbc.com)本身不是电脑能直接用来连接的地址。浏览器会先问最近的 DNS(域名系统)服务器:「这个网址对应的 IP 地址是什么?」,拿到 IP 地址后才能真正连上网站所在的服务器。',
      en: 'The address you type (like www.bbc.com) isn’t something a computer can connect to directly. The browser first asks the nearest DNS (Domain Name System) server, "what IP address does this belong to?" — only with that IP can it actually connect to the server.',
    },
    demo: '<div class="concept-demo"><div class="demo-flow"><div class="demo-node step-1">🌐<br>Browser</div><div class="demo-arrow">→</div><div class="demo-node step-2">🗂️<br>DNS</div><div class="demo-arrow">→</div><div class="demo-node step-3">🖥️<br>Server</div></div></div>',
    question: {
      zh: '浏览器要把网址(URL)文字转换成 IP 地址,需要连接哪一个服务?',
      en: 'To translate a URL into an IP address, which service does the browser connect to?',
    },
    options: [
      { zh: 'HTTP', en: 'HTTP' },
      { zh: 'DNS(域名系统)服务器', en: 'A DNS (Domain Name System) server' },
      { zh: 'CSS 样式表', en: 'A CSS stylesheet' },
      { zh: 'PHP 引擎', en: 'The PHP engine' },
    ],
    correctIndex: 1,
    explanation: {
      zh: 'DNS 服务器专门负责把人看得懂的网址,翻译成电脑网络能用的 IP 地址。',
      en: 'A DNS server’s job is to translate human-readable domain names into the IP addresses computer networks actually use.',
    },
  },
  {
    id: 'q3',
    track: 'quiz',
    title: { zh: 'HTTP 请求', en: 'HTTP Requests' },
    concept: { zh: 'HTTP GET', en: 'HTTP GET' },
    concept_text: {
      zh: 'HTTP 是浏览器和网页服务器之间沟通用的「网络语言」。浏览器想看一个网页时,会发一个 GET 请求,问服务器:「请把这个网址对应的网页内容给我。」',
      en: 'HTTP is the "networking language" browsers and web servers use to talk to each other. When a browser wants to view a page, it sends a GET request asking the server to return that page’s content.',
    },
    demo: '<div class="concept-demo"><div class="demo-reqres"><div class="demo-node">🌐<br>Browser</div><div class="demo-reqres-mid"><span class="demo-arrow-label demo-req">GET →</span><span class="demo-arrow-label demo-res">← HTML</span></div><div class="demo-node">🖥️<br>Server</div></div></div>',
    question: {
      zh: '浏览器想读取(而不是提交表单)一个网页时,通常发送哪种 HTTP 请求?',
      en: 'When a browser wants to read (not submit a form to) a webpage, what kind of HTTP request does it typically send?',
    },
    options: [
      { zh: 'GET', en: 'GET' },
      { zh: 'POST', en: 'POST' },
      { zh: 'DELETE', en: 'DELETE' },
      { zh: 'PING', en: 'PING' },
    ],
    correctIndex: 0,
    explanation: {
      zh: 'GET 请求是「向服务器要内容」;之后表单提交那一关会学到 POST 是「把数据送给服务器」。',
      en: 'GET means "give me this content." Later in the form-submission level you’ll see POST, which means "here’s data, please save it."',
    },
  },
  {
    id: 'q4',
    track: 'quiz',
    title: { zh: 'HTML 是什么', en: 'What HTML Is For' },
    concept: { zh: 'HTML', en: 'HTML' },
    concept_text: {
      zh: 'HTML(超文本标记语言)是构成网页内容和结构的代码。浏览器收到服务器传回的 HTML 后,会把它解析成一棵「文档树」(DOM),再画到屏幕上。',
      en: 'HTML (Hypertext Markup Language) is the code that makes up a webpage’s content and structure. After the browser receives HTML from the server, it parses it into a "document tree" (the DOM) and paints it on screen.',
    },
    demo: '<div class="concept-demo"><div class="demo-html-toggle"><div class="demo-toggle-view demo-toggle-code">&lt;h1&gt;Hi!&lt;/h1&gt;<br>&lt;p&gt;Welcome&lt;/p&gt;</div><div class="demo-toggle-view demo-toggle-rendered"><strong>Hi!</strong><br>Welcome</div></div></div>',
    question: {
      zh: '构成一个网页的内容和结构、由浏览器解析显示的代码语言是什么?',
      en: 'Which language makes up a webpage’s content and structure, and gets parsed and displayed by the browser?',
    },
    options: [
      { zh: 'HTML', en: 'HTML' },
      { zh: 'SQL', en: 'SQL' },
      { zh: 'TCP/IP', en: 'TCP/IP' },
      { zh: 'DNS', en: 'DNS' },
    ],
    correctIndex: 0,
    explanation: {
      zh: 'HTML 就是网页本身的代码;SQL 是操作数据库用的,TCP/IP 和 DNS 是底层网络协议,不是页面内容语言。',
      en: 'HTML is the page’s own code. SQL is for databases, and TCP/IP and DNS are lower-level networking protocols — neither describes page content.',
    },
  },
  {
    id: 'q5',
    track: 'quiz',
    title: { zh: '静态网页 vs 动态网页', en: 'Static vs Dynamic Pages' },
    concept: { zh: '静态 vs 动态网页', en: 'Static vs dynamic pages' },
    concept_text: {
      zh: '静态网页是服务器上现成的一个文本文件,请求来了直接原样送回去。动态网页则要现场从数据库拿数据,和 HTML 模板拼在一起,才能送回浏览器——内容可能每次都不一样。',
      en: 'A static page is a ready-made text file on the server — a request just gets it sent back as-is. A dynamic page has to be built on the spot: the server pulls data from a database and combines it with an HTML template before sending it — the content can differ every time.',
    },
    demo: '<div class="concept-demo"><div class="demo-compare"><div class="demo-col"><span class="demo-label">Static</span><div class="demo-node small">📄</div><div class="demo-arrow">→</div><div class="demo-node small">🌐</div></div><div class="demo-col"><span class="demo-label">Dynamic</span><div class="demo-combo"><div class="demo-node small">📄</div><div class="demo-node small">🗄️</div></div><div class="demo-arrow">→</div><div class="demo-node small">🌐</div></div></div></div>',
    question: {
      zh: '静态网页和动态网页最主要的差别是什么?',
      en: 'What’s the key difference between a static page and a dynamic page?',
    },
    options: [
      { zh: '静态网页直接返回现成的文件,动态网页要从数据库现场拼出内容', en: 'A static page returns a ready-made file; a dynamic page is assembled on the spot from a database' },
      { zh: '静态网页只能用 CSS,动态网页只能用 JavaScript', en: 'Static pages can only use CSS; dynamic pages can only use JavaScript' },
      { zh: '动态网页一定比静态网页快', en: 'Dynamic pages are always faster than static pages' },
      { zh: '两者完全没有区别', en: 'There’s no real difference' },
    ],
    correctIndex: 0,
    explanation: {
      zh: '动态网页多了一步「查数据库、拼内容」,所以能显示随时变化的数据(比如你的购物车),但也因此比静态网页多花一点处理时间。',
      en: 'Dynamic pages add a "query the database, assemble content" step, so they can show data that changes (like your shopping cart) — at the cost of a bit more processing time than a static page.',
    },
  },
  {
    id: 'q6',
    track: 'quiz',
    title: { zh: '浏览器怎么画出网页', en: 'How the Browser Draws a Page' },
    concept: { zh: 'DOM', en: 'The DOM' },
    concept_text: {
      zh: '浏览器拿到 HTML 后,会用 DOM(文档对象模型)把整个页面重建成一棵「树」——最外层是 <html>,里面一层层套着其他标签。如果页面还有 CSS,浏览器会再套一层 CSSOM 来决定怎么上色排版。',
      en: 'After getting the HTML, the browser rebuilds the whole page as a tree using the DOM (Document Object Model) — the outermost node is <html>, with other tags nested inside. If the page has CSS, the browser also builds a CSSOM to work out how everything should look.',
    },
    demo: '<div class="concept-demo"><div class="demo-tree"><div class="demo-node step-1">&lt;html&gt;</div><div class="demo-tree-children"><div class="demo-node small step-2">&lt;head&gt;</div><div class="demo-node small step-3">&lt;body&gt;</div></div></div></div>',
    question: {
      zh: '浏览器用来表示 HTML 页面结构的那个「树状模型」叫什么?',
      en: 'What’s the name of the "tree" the browser uses to represent an HTML page’s structure?',
    },
    options: [
      { zh: 'CSSOM', en: 'CSSOM' },
      { zh: 'DOM(文档对象模型)', en: 'The DOM (Document Object Model)' },
      { zh: 'JSON', en: 'JSON' },
      { zh: 'API', en: 'API' },
    ],
    correctIndex: 1,
    explanation: {
      zh: 'DOM 管的是「页面结构」;CSSOM 是紧接着建立的、管「页面样式」的模型。',
      en: 'The DOM represents structure; the CSSOM, built right after, represents styling.',
    },
  },
  {
    id: 'q7',
    track: 'quiz',
    title: { zh: '搜索引擎的规则', en: 'Search Engine Rules' },
    concept: { zh: 'SEO', en: 'SEO' },
    concept_text: {
      zh: 'Google 会用「爬虫」自动发现和收录网页,之后有人搜索时就从索引库里找结果。SEO(搜索引擎优化)就是让你的网站更容易被找到、排名更高——但 Google 明确说过:专门为了骗爬虫而堆关键词或买链接,并不会稳定地提高排名。',
      en: 'Google uses "crawlers" to automatically discover and index pages, then serves results from that index when someone searches. SEO (search engine optimization) is about making your site easier to find and rank well — but Google is explicit that stuffing keywords or buying links to game the crawler doesn’t reliably improve ranking.',
    },
    question: {
      zh: '以下哪一项符合 Google 给网站开发者的建议?',
      en: 'Which of these matches Google’s actual advice to website developers?',
    },
    options: [
      { zh: '专门针对 Googlebot 调整内容来刷排名', en: 'Tailor your content specifically to trick the Googlebot crawler' },
      { zh: '做对真人有用的内容,并使用有效、经过多浏览器测试的 HTML', en: 'Build genuinely useful content for humans, using valid HTML tested across browsers' },
      { zh: '大量制造无意义的链接指向自己网站', en: 'Create lots of meaningless links pointing back to your own site' },
      { zh: '堆砌关键词的页面', en: 'Stuff pages full of keywords' },
    ],
    correctIndex: 1,
    explanation: {
      zh: 'Google 的规则很直接:做对人有用的东西,别耍花招。刷关键词、买链接都不是稳定提高排名的方法。',
      en: 'Google’s rules are straightforward: build things that are actually useful to people, not tricks. Keyword-stuffing and artificial links aren’t reliable ways to rank higher.',
    },
  },
  {
    id: 'q8',
    track: 'quiz',
    title: { zh: '网页服务器其实就是文件服务器', en: 'A Web Server Is Just a File Server' },
    concept: { zh: '404 与网页服务器', en: '404s and web servers' },
    concept_text: {
      zh: '可以把网址想象成一个文件路径。网页服务器收到浏览器的 GET 请求后,会去自己的文件夹里找对应的文件——找到了就送回去,找不到就返回一个 404(「文件找不到」)错误。',
      en: 'You can think of a URL as a file path. When a web server gets a browser’s GET request, it looks in its own folders for the matching file — if it finds it, it sends it back; if not, it returns a 404 ("file not found") error.',
    },
    demo: '<div class="concept-demo"><div class="demo-filesearch"><div class="demo-node small">📁</div><div class="demo-arrow">→</div><div class="demo-filesearch-result"><span class="demo-fb-bad">❌ 404</span><span class="demo-fb-good">✅ OK</span></div></div></div>',
    question: {
      zh: '如果网页服务器找不到你请求的那个文件,通常会返回什么?',
      en: 'If a web server can’t find the file you requested, what does it typically return?',
    },
    options: [
      { zh: '200 成功', en: 'A 200 success response' },
      { zh: '404「文件找不到」错误', en: 'A 404 "file not found" error' },
      { zh: '直接让浏览器崩溃', en: 'It crashes the browser' },
      { zh: '自动帮你创建这个文件', en: 'It automatically creates the missing file' },
    ],
    correctIndex: 1,
    explanation: {
      zh: '404 是最常见的「找不到页面」错误代码,来自网页服务器在自己的文件夹里没找到对应文件。',
      en: '404 is the classic "page not found" code — it means the web server looked in its folders and came up empty.',
    },
  },
  {
    id: 'q9',
    track: 'quiz',
    title: { zh: '前端 vs 后端', en: 'Front-End vs Back-End' },
    concept: { zh: '前端 / 后端', en: 'Front-end / back-end' },
    concept_text: {
      zh: '前端开发做的是使用者看得到、能直接互动的部分(界面、排版、按钮)。后端开发做的是服务器端的逻辑和数据库——用户通常看不到,但撑起了网站真正的运作。',
      en: 'Front-end development is the part users see and interact with directly — the interface, layout, buttons. Back-end development is server-side logic and the database — usually invisible to users, but what actually makes the site work.',
    },
    demo: '<div class="concept-demo"><div class="demo-split"><div class="demo-half demo-half-front">🎨<br>Front-end</div><div class="demo-half demo-half-back">⚙️<br>Back-end</div></div></div>',
    question: {
      zh: '「前端开发(Front-end development)」主要负责的是什么?',
      en: 'What does "front-end development" mainly cover?',
    },
    options: [
      { zh: '用户看得到、可以互动的界面', en: 'The interface users see and interact with' },
      { zh: '服务器端逻辑和数据库', en: 'Server-side logic and the database' },
      { zh: '网络路由器的设置', en: 'Configuring network routers' },
      { zh: '域名注册', en: 'Registering domain names' },
    ],
    correctIndex: 0,
    explanation: {
      zh: '前端 = 用户界面这一侧;服务器端逻辑和数据库属于后端。能两边都做的人就是「全栈开发者」。',
      en: 'Front-end is the user-interface side; server logic and databases belong to the back-end. Someone who does both is a "full stack developer."',
    },
  },
  {
    id: 'q10',
    track: 'quiz',
    title: { zh: '全栈开发与技术栈', en: 'Full Stack Development & the Tech Stack' },
    concept: { zh: '全栈开发', en: 'Full stack development' },
    concept_text: {
      zh: '「技术栈(technology stack)」是完成一件事从头到尾要用到的所有软件——比如 HTML/CSS/JS 加上网页服务器、数据库。全栈开发者能同时处理前端和后端,通常还会用版本控制软件(比如 Git)来管理团队一起改代码的过程。',
      en: 'A "technology stack" is the full list of software needed to get something done end to end — e.g. HTML/CSS/JS plus a web server and a database. A full stack developer can work across front-end and back-end, and typically uses version-control software (like Git) to manage a team changing code together.',
    },
    demo: '<div class="concept-demo"><div class="demo-stack"><div class="demo-stack-layer step-1">🎨 Front-end</div><div class="demo-stack-layer step-2">⚙️ Back-end</div><div class="demo-stack-layer step-3">🗄️ Database</div><div class="demo-stack-layer step-4">📚 Version Control</div></div></div>',
    question: {
      zh: '「全栈开发者(full stack developer)」是指?',
      en: 'What is a "full stack developer"?',
    },
    options: [
      { zh: '只专注写前端界面的人', en: 'Someone who only writes front-end interfaces' },
      { zh: '只维护服务器硬件的人', en: 'Someone who only maintains server hardware' },
      { zh: '前端和后端都能做的开发者', en: 'A developer who can work on both front-end and back-end' },
      { zh: '专门注册域名的人', en: 'Someone who specializes in registering domain names' },
    ],
    correctIndex: 2,
    explanation: {
      zh: '全栈开发者横跨前端(界面)和后端(服务器/数据库),通常还要会用项目管理和版本控制工具。',
      en: 'A full stack developer spans both front-end (interface) and back-end (server/database) — and typically uses project-management and version-control tools too.',
    },
  },
];

if (typeof module !== 'undefined') {
  module.exports = { QUIZ_LEVELS };
}
