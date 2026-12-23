// Portfolio content and behaviour. The 3D intro lives in src/hero/hero.js.
const PROJECTS = [
  { kicker:'rtCamp, 2026', title:'Razu: engineering knowledge base', metric:'83.2%', metricLabel:'recall@10 at launch, ~300 queries/day',
    summary:'Built most of Razu (48 merged PRs), rtCamp’s engineering knowledge base over 5,675 documents from a 16-year delivery history, used by 36 senior engineers.',
    details:['Hybrid BM25 and BGE dense search in Weaviate with size-adaptive chunking.','Retrieval and answer eval suites on a hard dataset, gated in CI and synced to Langfuse datasets.','Chat app with streaming API, citations, feedback, rate limiting, company-only Google sign-in and Playwright E2E.','MCP server launched as an org-wide pilot, usable from Claude as a custom connector.'],
    stack:'Python · Weaviate · BM25 + BGE · MCP · Langfuse · Playwright' },
  { kicker:'rtCamp, in development', title:'AbilityHub: control panel for AI agents', metric:'4', metricLabel:'permission tiers, with every ability off by default',
    summary:'Built a WordPress plugin that lets a site owner decide what AI agents may do, approve risky actions, and see every run in one log.',
    details:['Read, draft, publish and destructive tiers. Each write tier needs its own grant.','One execution path for every run: policy check, permission check, capability sandbox, then an audit log row.','Outside agents connect through MCP over OAuth 2.1, and actions can be held for human approval.','Kill switch, a fixed blocked list, and a reviewed registry of skill packs with checksum checks.'],
    stack:'WordPress · PHP · React · Abilities API · MCP · OAuth 2.1', links:[['Skill pack registry','https://github.com/HILAYTRIVEDI/ability-hub-registry']] },
  { kicker:'rtCamp, 2026', title:'Persistent AI memory layer', metric:'32%', metricLabel:'less token usage per task, 80+ engineers',
    summary:'Led the project and shipped a Claude Code plugin giving coding agents shared memory, used by 80+ engineers.',
    details:['Cut token usage per task by 32% on the company’s internal ops metric, measured through LiteLLM and Langfuse.','Three-tier scoping (org / project / personal), git-backed markdown as source of truth, human-approved promotion.','Deterministic non-LLM reranking and per-subagent model tiers for cost.'],
    stack:'Claude Code plugins · LiteLLM · Langfuse · Git' },
  { kicker:'rtCamp, in team review', title:'WordPress backend pipeline: issue to reviewed PR', metric:'7', metricLabel:'Claude Code skills and 5 agent roles',
    summary:'Built a gated pipeline that takes a WordPress plugin backend issue through planning, lead approval, build, verification and independent review to a PR.',
    details:['Separate planner, builder, reviewer, fixer and check agents, so no agent reviews its own work.','Runtime checks for REST roles, admin, CLI, cron, activation and upgrades, plus a backward-compatibility gate.','A git guard blocks agents from merging or approving. Only leads can.','Can split one epic into child issues and build them in dependency order on a schedule.'],
    stack:'Claude Code skills and hooks · Python · WordPress · GitHub' },
  { kicker:'rtCamp, 2025 to 2026', title:'AMC Copilot: automated maintenance contracts', metric:'~100', metricLabel:'PRs, top contributor',
    summary:'Led a WordPress plugin that automates rtCamp’s maintenance contracts: scheduled checks, CVE matching, Slack alerts, and engineer and client reports.',
    details:['Safety built in from the start: read-only to client data and redaction.','One audited access gate and an egress allowlist.','Kill switch and circuit breaker.'],
    stack:'WordPress · PHP · CVE feeds · Slack' },
  { kicker:'Project', title:'Tower of Agents: governed multi-agent platform', metric:'3', metricLabel:'layers: graph, governance, execution',
    summary:'Neo4j content graph with GraphRAG retrieval; LangGraph governance with agent registry, HITL gates, and audit trail; MCP execution layer exposing governed capabilities as an SDK.',
    details:['Neo4j content graph with GraphRAG retrieval.','LangGraph governance with agent registry, HITL gates, and audit trail.','MCP execution layer exposing governed capabilities as an SDK.'],
    stack:'Neo4j · GraphRAG · LangGraph · MCP · Next.js', links:[['towerofagents.vercel.app','https://towerofagents.vercel.app']] },
  { kicker:'Project', title:'Advoksha: multi-agent legal research', metric:'22', metricLabel:'practicing lawyers in the free pilot',
    summary:'Supervisor, Researcher, Linguistic, and Drafter agents on shared Redis state; research grounded in Indian case law. Taken from lawyer interviews to a free pilot.',
    details:['OCR, regional-language translation, schema-validated contract drafting.','Chose a ~33M-parameter BGE embedding model to stay self-hostable, far below ~$250/seat/month incumbent pricing.','Deployed, now archived.'],
    stack:'Next.js · FastAPI · LangGraph · Gemini 2.5 · BGE · Supabase · Redis · Docker', links:[['GitHub','https://github.com/HILAYTRIVEDI/advoksha']] },
  { kicker:'Project', title:'LessonBuild: human-in-the-loop learning agent', metric:'PDF→', metricLabel:'approved lesson plan, MCQs and report',
    summary:'Turns a PDF into an approved lesson plan, objective-scoped MCQs, retryable feedback, and a personalized report.',
    details:['Postgres checkpointer makes every interrupt durable.','Answer-leak guardrail enforced structurally and verified with an adversarial test.'],
    stack:'TypeScript · LangGraph.js · CopilotKit · Next.js · PostgreSQL · Docker', links:[['GitHub','https://github.com/HILAYTRIVEDI/LessonBuild']] }
];

const EXPERIENCE = [
  { period:'Aug 2026 to Present', org:'rtCamp (WordPress VIP Gold Agency)', place:'Remote', role:'Technical AI Lead', bullets:[
    'Technical lead of one of rtCamp’s two AI initiative teams, reporting directly to the CTO. Own planning, proposals, architecture documentation, POC delivery with the team, and leadership presentations for org-wide adoption.',
    'Architected the centralized company AI system: Razu as the knowledge retrieval foundation, a persistent memory layer on top, and an MCP server as a single queryable interface for the whole organization.',
    'Evaluated models and agent workflows on deterministic cost and quality metrics, traced in Langfuse and LiteLLM; consolidated 5 workflows making ~12 separate model calls into a single agent tool.',
    'Built AbilityHub (v1, in development), a WordPress control panel for AI agents with permission tiers, human approvals, audit log, kill switch and MCP access over OAuth 2.1.',
    'Built a WordPress backend pipeline of 7 Claude Code skills and 5 agent roles that takes an issue from plan to reviewed PR, with lead-only merges (in team review).',
    'Built an AI code security skill that runs OWASP 2025 checks on AI-written and PR code, catching 129+ issues across 23 repos.',
    'Authored the company AI development framework: tooling inventory, governance standards, and agent workflow guidelines.'] },
  { period:'Apr 2025 to Present', org:'rtCamp (WordPress VIP Gold Agency)', place:'Remote', role:'Senior Software Engineer', bullets:[
    'Built most of Razu, rtCamp’s engineering knowledge base (48 merged PRs): hybrid BM25 + BGE search in Weaviate over 5,675 documents, 83.2% recall@10 at launch, used by 36 senior engineers at ~300 queries/day.',
    'Led AMC Copilot (~100 PRs, top contributor), a WordPress plugin that automates maintenance contracts with scheduled checks, CVE matching, Slack alerts and reports, behind a read-only, audited, kill-switched safety design.',
    'Built AI image, video, and audio generation features for rtCamp’s Digital Asset Management product.',
    'Tech lead for a 12-engineer team on a US prop trading firm’s platform serving 30K to 50K daily users: architecture, sprint planning, code review, incident response and the full platform migration.',
    'Senior Developer for Canada’s largest media house.',
    'Pre-sales and growth engineering: own discovery, solution scoping, pricing, and proposals for enterprise leads; onboarded 4 high-ticket clients in one month and won back a multi-year, multi-million-dollar engagement.',
    'Interview engineering candidates and mentor engineers through internal AI learning initiatives.'] },
  { period:'Nov 2024 to May 2025', org:'Tesseract Technolabs (part-time, employer-approved)', place:'Ahmedabad', role:'Data Science Intern', bullets:[
    'Built an end-to-end AI agent hiring pipeline, from MCQ screening and a video interview to the final shortlist.',
    'Built an AI coding-interview stage that scores candidate code on unit-test pass rate and reviews it for engineering best practices.'] },
  { period:'Jan 2023 to Apr 2025', org:'rtCamp (WordPress VIP Gold Agency)', place:'Remote', role:'Web Engineer, then Team Lead', bullets:[
    'Led a 14-person cross-company team (8 rtCamp engineers plus 6 client engineers I trained) to ship 200+ landing pages in 6 weeks on a reusable PHP/ACF component system. The client reported a 32% sales increase and 200% daily visitor growth.',
    'Designed a 3-day onboarding program and mentored a junior engineer to senior in 6 months.',
    'Built the Gutenberg block system for Canada’s largest media publisher: 90+ mobile / 99 desktop Lighthouse on a multisite network serving millions of readers.',
    'Led the revamp and redesign of a multisite network, increasing daily visits by 23%.',
    'Architected headless multisite networks (GraphQL + Next.js), replicating Gutenberg blocks in Next.js; built a QuickBooks integration from WordPress.'] },
  { period:'Dec 2020 to Jan 2023', org:'Multidots Solutions', place:'Ahmedabad', role:'Full Stack Developer', bullets:[
    'Contributed to the backend migration of a legacy .NET platform to WordPress VIP (custom plugins, WooCommerce, REST APIs), delivering a 34% post-launch sales increase.',
    'Built an in-house server-side rendered Gutenberg block library (PHP + React) reused across projects, accelerating team delivery.',
    'Modernized legacy PHP codebases and consulted directly with clients on architecture, timelines, and budget.'] },
  { period:'Sep 2020 to Oct 2020', org:'Llychee Inc. (Hong Kong)', place:'Remote', role:'Machine Learning Intern', bullets:[
    'Built ML models for an HR-tech candidate-matching system, including a LinkedIn profile scraper with ML relevance scoring against job descriptions.'] }
];

const SKILLS = [
  ['AI / ML','LLM integration (Claude, Gemini, OpenAI), multi-agent orchestration (LangGraph, LangGraph.js), human-in-the-loop interrupts, RAG and GraphRAG, hybrid retrieval (BM25 + dense), Weaviate, pgvector, Neo4j, BGE / bge-m3 embeddings, structured output, prompt-injection defense, eval design, MCP servers and clients, llama.cpp'],
  ['LLM observability and evals','Langfuse, LiteLLM, OpenTelemetry, recall@k, retrieval and answer eval suites gated in CI, cost and usage tracking'],
  ['Agentic development','Claude Code skills, hooks and plugins, CLAUDE.md / AGENTS.md instruction layers, agent permissions and approval flows, audit logging, spec-driven planning with approval gates, model-tier cost optimization, deterministic (non-LLM) metrics, Codex, Copilot'],
  ['Languages','Python, TypeScript, Swift, PHP 8+, JavaScript, SQL'],
  ['Backend / infra','FastAPI, NestJS, PostgreSQL (RLS, JSONB), Neo4j, MySQL, Redis, REST, GraphQL, WebSockets, Docker, GitHub Actions, Vercel, Supabase'],
  ['Frontend and apps','React, Next.js App Router, CopilotKit, Tailwind CSS, Playwright, SwiftUI, D3.js, Three.js'],
  ['WordPress VIP','Custom plugin architecture, multisite, headless (WPGraphQL + Next.js), Gutenberg / FSE, SSR blocks, ACF Pro, WooCommerce']
];

const EDUCATION = [
  { period:'Aug 2025 to Dec 2026', title:'Executive Diploma in Machine Learning and AI, IIIT Bangalore', note:'Module credential earned Dec 2025. Coursework: statistics, regression, decision trees, clustering, NLP, neural networks, PySpark.' },
  { period:'2017 to 2021', title:'B.Tech in Computer Engineering, L.J. Institute of Engineering and Technology', note:'CGPA 9.6 / 10' },
  { period:'2022 to 2023', title:'Diploma in Management, Ahmedabad Management Association', note:'' }
];

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const still = matchMedia('(prefers-reduced-motion: reduce)').matches, fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const PAIRS = [['coral', 'sky'], ['lemon', 'coral'], ['sky', 'lemon'], ['porcelain', 'coral'], ['coral', 'lemon'], ['sky', 'porcelain'], ['lemon', 'sky'], ['porcelain', 'lemon']];
const layers = (i) => `--a:var(--${PAIRS[i % 8][0]});--b:var(--${PAIRS[i % 8][1]})`;
const dots = (list) => `<ul class="dots">${list.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
const GLYPH = `<span class="glyph" aria-hidden="true"><span>${['#f7df3e', '#8fd8ff', '#0d2f31', '#ff5b3a', '#f4f6ee'].map((c, i) => `<i style="--i:${4 - i};--c:${c}"></i>`).join('')}</span></span>`;

// ---------- content ----------
$('cards').innerHTML = PROJECTS.map((p, i) => `<article class="slab rise" style="${layers(i)}"><span class="face"></span>
  <span class="kick">${esc(p.kicker)}</span><h3>${esc(p.title)}</h3>
  <div class="metric"><span class="num">${esc(p.metric)}</span><span>${esc(p.metricLabel)}</span></div>
  <p>${esc(p.summary)}</p><div class="more" id="more-${i}"><div>${dots(p.details)}</div></div>
  <p class="stackline push">${esc(p.stack.replace(/ · /g, ', '))}</p>
  <div class="row"><button class="btn" aria-expanded="false" aria-controls="more-${i}">How it works</button>${(p.links || []).map(([t, u]) => `<a class="link" href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>`).join('')}</div></article>`).join('');
// Keep resting cards at their own height, so an open card does not stretch its neighbour.
function freeCards() { const g = $('cards'); if (g.classList.contains('free') || g.querySelector('.open')) return; const all = [...g.children], h = all.map((c) => c.offsetHeight); all.forEach((c, i) => { c.style.minHeight = `${h[i]}px`; }); g.classList.add('free'); }
let cardsWide = innerWidth; addEventListener('resize', () => { if (innerWidth === cardsWide) return; cardsWide = innerWidth; $('cards').classList.remove('free'); [...$('cards').children].forEach((c) => { c.style.minHeight = ''; }); });
$('cards').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; freeCards(); const open = b.closest('.slab').classList.toggle('open'); b.setAttribute('aria-expanded', open); b.textContent = open ? 'Close' : 'How it works'; });
$('jobs').innerHTML = EXPERIENCE.map((e, i) => `<details class="job"${i ? '' : ' open'}><summary><time>${esc(e.period)}</time><div><h3>${esc(e.role)}</h3><p>${esc(e.org)}, ${esc(e.place)}</p></div>${GLYPH}</summary>${dots(e.bullets)}</details>`).join('');
$('skillList').innerHTML = SKILLS.map(([t, x], i) => `<li class="rise" style="--c:var(--${['coral', 'lemon', 'sky', 'porcelain'][i % 4]})"><h3>${esc(t)}</h3><p>${esc(x)}</p></li>`).join('');
$('eduList').innerHTML = EDUCATION.map((e) => `<li class="rise"><span class="yr">${esc(e.period)}</span><div><h3>${esc(e.title)}</h3>${e.note ? `<p>${esc(e.note)}</p>` : ''}</div></li>`).join('');
fetch('blog/index.json').then((r) => r.json()).then(({ posts }) => {
  const list = posts.filter((p) => !p.draft).slice(0, 3); if (!list.length) return;
  $('posts').innerHTML = list.map((p, i) => `<a class="slab rise" style="${layers(i + 1)}" href="blog/post.html?p=${encodeURIComponent(p.slug)}"><span class="face"></span><span class="kick">${new Date(p.date + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}, ${p.readingMinutes} min read</span><h3>${esc(p.title)}</h3><p>${esc(p.summary)}</p></a>`).join('');
  watch($('posts'));
}).catch(() => {});

// ---------- arriving on screen ----------
function count(el) {
  const to = +el.dataset.count; if (still || !to || el.dataset.done) return; el.dataset.done = 1; const t0 = performance.now();
  (function step(now) { const p = Math.min(1, Math.max(0, (now - t0) / 1000)); el.textContent = Math.round(to * (1 - (1 - p) ** 4)); if (p < 1) requestAnimationFrame(step); })(t0);
}
const seen = new IntersectionObserver((list) => list.forEach(({ isIntersecting, target }) => {
  if (!isIntersecting) return; seen.unobserve(target); target.classList.add('on'); target.querySelectorAll('[data-count]').forEach(count); setTimeout(() => target.classList.add('done'), 1300);
}), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
function watch(root) { root.querySelectorAll('.rise, [data-on]').forEach((el) => { if (el.parentElement.closest('[data-on]')) return; const k = [...el.parentElement.children].filter((c) => c.classList.contains('rise')).indexOf(el); el.style.setProperty('--d', `${Math.max(0, k % 4) * 0.07}s`); seen.observe(el); }); document.querySelectorAll('[data-on] .rise').forEach((el, i) => el.style.setProperty('--d', `${(i % 4) * 0.08}s`)); }
watch(document);

// ---------- navigation ----------
const nav = $('nav'), track = $('track'), menu = nav.querySelector('.menu'), links = [...nav.querySelectorAll('.links a')], places = links.map((a) => document.querySelector(a.hash)); let queued = 0;
function onScroll() { queued = 0; nav.classList.toggle('solid', track.getBoundingClientRect().bottom < 170); let now = -1, best = -Infinity; places.forEach((s, i) => { const y = s.getBoundingClientRect().top; if (y < innerHeight * 0.45 && y > best) { best = y; now = i; } }); const inside = now >= 0 && places[now].getBoundingClientRect().bottom > innerHeight * 0.3; links.forEach((a, i) => (inside && i === now ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'))); }
addEventListener('scroll', () => { queued ||= requestAnimationFrame(onScroll); }, { passive: true }); onScroll();
menu.addEventListener('click', (e) => { if (e.target.closest('a')) menu.open = false; }); document.addEventListener('click', (e) => { if (!menu.contains(e.target)) menu.open = false; }); menu.addEventListener('keydown', (e) => { if (e.key === 'Escape') { menu.open = false; menu.firstElementChild.focus(); } });

// ---------- Notchbee: approve or deny a command, and the stack answers ----------
const rig = $('rig'), scene = document.querySelector('[data-scene]'); let back = 0;
function answer(ok) { clearTimeout(back); rig.classList.toggle('yes', ok); $('nb-state').textContent = ok ? 'approved' : 'denied'; $('nb-cmd').textContent = ok ? 'Running: npm test' : 'The agent did not run it.'; back = setTimeout(() => { rig.classList.remove('yes'); $('nb-state').textContent = 'needs approval'; $('nb-cmd').textContent = '$ npm test && git push'; }, 3200); }
$('nb-ok').addEventListener('click', () => answer(true)); $('nb-no').addEventListener('click', () => answer(false));
if (fine && !still) { scene.addEventListener('pointermove', (e) => { const b = scene.getBoundingClientRect(); rig.style.setProperty('--tx', (((e.clientX - b.left) / b.width) - 0.5) * 16); rig.style.setProperty('--ty', (0.5 - (e.clientY - b.top) / b.height) * 12); }); scene.addEventListener('pointerleave', () => { rig.style.setProperty('--tx', 0); rig.style.setProperty('--ty', 0); }); }

// ---------- contact: the hero's floor again, drawn flat so it costs little ----------
(function field() {
  const c = $('field'), x = c.getContext('2d'); if (!x) return;
  const CAM = 3.1, FAR = 15, waves = []; let W = 0, H = 0, on = false, raf = 0, t = 0, last = 0, next = 0, mouse = null, press = { x: 0, z: 0, k: 0 };
  const scale = (z) => (W < 700 ? 1.5 : 1) * W * 0.62 / (z + 2.6), hor = () => H * 0.02, put = (px, y, z) => { const s = scale(z); return [W / 2 + px * s, hor() + (CAM - y) * s * H / W * 1.02]; };
  const mix = (a, b, p) => a.map((v, i) => Math.round(v + (b[i] - v) * p)), rgb = (v) => `rgb(${v})`, LOW = [226, 72, 42], MID = [255, 138, 104], TOP = [247, 223, 62];
  function size() { const b = c.getBoundingClientRect(), d = Math.min(devicePixelRatio, 1.5); W = b.width; H = b.height; c.width = W * d; c.height = H * d; x.setTransform(d, 0, 0, d, 0, 0); draw(0); }
  function draw(dt) {
    x.clearRect(0, 0, W, H); if (mouse) { press.k += (1 - press.k) * Math.min(1, dt * 6); press.x += (mouse.x - press.x) * Math.min(1, dt * 9); press.z += (mouse.z - press.z) * Math.min(1, dt * 9); } else press.k *= Math.exp(-4 * dt);
    for (let z = FAR; z > -0.9; z -= 0.72) { const reach = Math.ceil((W / 2) / scale(z) / 0.72) + 1; for (let i = -reach; i <= reach; i++) {
      const px = i * 0.72, fade = Math.min(1, (FAR + 0.7 - z) / 6), r = 0.33 * fade; let h = still ? 0 : 0.05 * Math.sin(px * 0.8 + t) * Math.cos(z * 0.7 - t * 0.8); h += press.k * 0.55 * Math.exp(-((px - press.x) ** 2 + (z - press.z) ** 2) / 1.3);
      for (const w of waves) { const a = t - w.t, q = Math.hypot(px - w.x, z - w.z) - a * 4.6; h += w.a * Math.exp(-a * 0.8) * Math.exp(-q * q / 0.5); }
      h = Math.min(0.7, h); const g = Math.max(0, Math.min(1, h / 0.42)), top = mix(mix(LOW, MID, Math.min(1, g * 1.5 + 0.12)), TOP, Math.max(0, g - 0.5) * 1.8), A = put(px - r, h, z + r), B = put(px + r, h, z + r), C = put(px + r, h, z - r), D = put(px - r, h, z - r), E = put(px + r, h - 0.4, z - r), F = put(px - r, h - 0.4, z - r);
      x.fillStyle = rgb(mix(top, [120, 26, 12], 0.5)); x.beginPath(); x.moveTo(...D); x.lineTo(...C); x.lineTo(...E); x.lineTo(...F); x.fill(); x.fillStyle = rgb(top); x.beginPath(); x.moveTo(...A); x.lineTo(...B); x.lineTo(...C); x.lineTo(...D); x.fill();
    } }
  }
  function frame(now) { raf = 0; const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now; t += dt; if (t > next) { waves.push({ x: (Math.random() - 0.5) * 7, z: 2 + Math.random() * 5, a: 0.45, t }); if (waves.length > 5) waves.shift(); next = t + 3.4; } draw(dt); if (on && !document.hidden) raf = requestAnimationFrame(frame); }
  const wake = () => { if (on && !raf && !still) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  const spot = (e) => { const b = c.getBoundingClientRect(), sy = Math.max(1, e.clientY - b.top - hor()), z = CAM * H / W * 1.02 * (W < 700 ? 1.5 : 1) * W * 0.62 / sy - 2.6; return { x: (e.clientX - b.left - W / 2) / scale(z), z }; };
  c.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') mouse = spot(e); }); c.addEventListener('pointerleave', () => { mouse = null; }); c.addEventListener('pointerdown', (e) => { if (!still) waves.push({ ...spot(e), a: 0.75, t }); if (waves.length > 5) waves.shift(); });
  new ResizeObserver(size).observe(c); new IntersectionObserver(([e]) => { on = e.isIntersecting; wake(); }).observe(c); document.addEventListener('visibilitychange', wake);
})();
