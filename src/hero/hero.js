// Live hero: the brand H from studio/engine/brand/stage.js (same shapes, materials, light), made interactive.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, p) => a + (b - a) * p;
const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt)), out = (p) => 1 - (1 - p) ** 4;
const rng = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const V = (x, y, z = 0) => new THREE.Vector3(x, y, z);
const C = { petrol: '#0b5a57', porcelain: '#f4f6ee', coral: '#ff5b3a', lemon: '#f7df3e', sky: '#8fd8ff' };

const $ = (s) => document.querySelector(s), hero = $('#hero'), canvas = $('#stage'), tag = $('#tag');
const intro = $('#intro'), detail = $('#detail'), toggle = $('#toggle'), buttons = [...document.querySelectorAll('#layers button')];
const track = $('#track');
let onReplay = () => {}, goTo = null;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches, coarse = matchMedia('(pointer: coarse)').matches;

$('#hint').textContent = coarse ? 'Scroll to go through what I built.' : 'Scroll to go through what I built. Click the floor for a ripple.';

// name, what it is, number, its unit, how it works, built with, links. All facts come from the current site and the studio docs.
const WORK = [
  ['Notchbee', 'A macOS app that runs Claude, Codex and Cursor sessions from the MacBook notch.', '1 key', 'to approve a shell command',
    ['Start a session or answer an agent’s question without switching apps.', 'It also follows sessions you started in a terminal or IDE.', 'Free and open source, with all telemetry removed.'],
    'Swift, SwiftUI, Sparkle, MCP', [['Get Notchbee', 'https://notchbee.vercel.app'], ['GitHub', 'https://github.com/HILAYTRIVEDI/notchbee']]],
  ['Tower of Agents', 'A platform where AI agents work under rules, and people approve the steps that matter.', '3', 'layers: graph, governance, execution',
    ['A Neo4j graph holds the content, and agents search it with GraphRAG.', 'Governance keeps an agent registry, human approval gates and an audit trail.', 'Agents act through an MCP layer that exposes only governed abilities.'],
    'Neo4j, GraphRAG, LangGraph, MCP, Next.js', [['Visit the site', 'https://towerofagents.vercel.app']]],
  ['Studio harness', 'My Claude Code setup for making videos, from the first idea to the final render.', '3', 'stops where I approve: idea, script, draft',
    ['Helper agents research, check facts and review frames.', 'The final render refuses to run until I approve the draft.', 'Results after posting feed back into its rules.'],
    'Claude Code, HyperFrames, three.js', [['Watch the videos', 'https://www.youtube.com/@HilayTrivedi']]],
  ['Advoksha', 'Four agents that research and draft for lawyers, grounded in Indian case law.', '22', 'practicing lawyers in the free pilot',
    ['Supervisor, Researcher, Linguistic and Drafter agents share one state.', 'It reads scans, translates regional languages and checks each contract draft against a schema.', 'I took it from lawyer interviews to a free pilot. It is now archived.'],
    'LangGraph, FastAPI, Next.js, Redis, Supabase', [['GitHub', 'https://github.com/HILAYTRIVEDI/advoksha']]],
  ['Backend pipeline', 'Takes a WordPress plugin issue through planning, build and review to a pull request.', '5', 'agent roles, and none reviews its own work',
    ['A lead approves the plan before any code is written.', 'Runtime checks cover REST roles, admin, CLI, cron and upgrades.', 'A git guard stops agents from merging or approving. Only leads can.'],
    'Claude Code skills and hooks, Python, WordPress', []],
  ['AbilityHub', 'A WordPress plugin where the site owner decides what AI agents may do.', '4', 'permission tiers, all off by default',
    ['Read, draft, publish and destructive actions are separate tiers.', 'Every run passes the same checks and leaves a row in the audit log.', 'Risky actions can wait for a person, and a kill switch stops everything.'],
    'PHP, React, Abilities API, MCP, OAuth 2.1', [['Skill pack registry', 'https://github.com/HILAYTRIVEDI/ability-hub-registry']]],
];

// ---------- page state: works with or without WebGL ----------
let selected = -1, hovered = -1, openTarget = 1, wake = () => {}, refit = () => {};
const pickLayer = (i) => { if (goTo) goTo(i); else select(i); };
let counting = 0;
function count(node, text, run) {   // numbers count up once, and always end on the exact value
  const m = /^(\d+)(.*)$/.exec(text), id = ++counting, t0 = performance.now(); node.textContent = text; if (!run || still || !m) return;
  (function step(now) { if (id !== counting) return; const p = clamp((now - t0) / 800); node.textContent = p < 1 ? Math.round(m[1] * out(p)) + m[2] : text; if (p < 1) requestAnimationFrame(step); })(t0);
}
const el = (t, text) => { const n = document.createElement(t); n.textContent = text; return n; };
function select(i, focus = true) {               // i: a layer to open, or -1 to close
  const from = selected; selected = i; 
  buttons.forEach((b, k) => b.setAttribute('aria-pressed', k === i));
  hero.classList.toggle('picked', i >= 0); intro.hidden = i >= 0; detail.hidden = i < 0;
  if (i >= 0) {
    const [n, d, num, unit, how, stack, links] = WORK[i]; $('#d-name').textContent = n; $('#d-text').textContent = d; count($('#d-num'), num, i !== from); $('#d-unit').textContent = unit; $('#d-stack').textContent = stack;
    $('#d-how').replaceChildren(...how.map((x) => el('li', x))); $('#d-links').replaceChildren(...links.map(([x, href]) => Object.assign(el('a', x), { href, target: '_blank', rel: 'noopener' })));
    $('#next').textContent = `Next: ${WORK[(i + 1) % WORK.length][0]}`; detail.scrollTop = 0;
    if (i !== from) { detail.style.animation = 'none'; void detail.offsetWidth; detail.style.animation = ''; } if (focus) $('#d-name').focus({ preventScroll: true });
  } else if (from >= 0 && focus) buttons[from].focus({ preventScroll: true });
  refit(); wake();
}
buttons.forEach((b, i) => {
  b.addEventListener('click', () => pickLayer(i === selected ? -1 : i));
  b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { hovered = i; wake(); } }); b.addEventListener('pointerleave', () => { hovered = -1; wake(); });
  b.addEventListener('focus', () => { if (b.matches(':focus-visible')) { hovered = i; wake(); } }); b.addEventListener('blur', () => { hovered = -1; wake(); });
});
toggle.addEventListener('click', () => replay(true));
$('#hero h1').innerHTML = $('#hero h1').textContent.split(' ').map((w, i) => `<span class="w"><span style="--i:${i}">${w}</span></span>`).join(' ');
function replay(rewind) {
  if (selected >= 0) select(-1, false); if (rewind) scrollTo({ top: 0, behavior: 'instant' }); openTarget = 1;
  hero.classList.remove('enter'); void hero.offsetWidth; hero.classList.add('enter'); onReplay(); refit(); wake();
}
$('#back').addEventListener('click', () => pickLayer(-1)); $('#next').addEventListener('click', () => pickLayer((selected + 1) % WORK.length));
addEventListener('keydown', (e) => { if (e.key === 'Escape' && selected >= 0 && track.getBoundingClientRect().bottom > innerHeight * 0.5) pickLayer(-1); });

try { start(); } catch (err) { console.warn('3D unavailable, showing the still logo.', err); hero.classList.add('no3d'); track.classList.add('flat'); goTo = null; }
replay();

function start() {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  r.toneMapping = THREE.NeutralToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(26, 1, 0.1, 80), rig = new THREE.Group(); scene.add(rig); let floor;
  { // studio light, same values as the brand stage
    const s = new THREE.Scene(); s.background = new THREE.Color('#1b2226');
    for (const [x, y, z, w, h, k] of [[0, 9, 2, 10, 6, 5], [-9, 2, 4, 3, 9, 6], [9, 3, 1, 2, 9, 4], [3, 1, 10, 7, 1.2, 2.2], [0, -8, 0, 12, 12, 0.35], [-3, 2, -9, 3, 8, 3]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff').multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); }
    const p = new THREE.PMREMGenerator(r); scene.environment = p.fromScene(s, 0.02).texture; scene.environmentIntensity = 0.62; p.dispose();
    const key = new THREE.DirectionalLight('#fff4e6', 2.6), S = coarse ? 1024 : 2048; key.position.set(-4, 7, 6); key.castShadow = true; key.shadow.mapSize.set(S, S); Object.assign(key.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 24 }); key.shadow.radius = 7; key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02;
    const rim = new THREE.DirectionalLight('#bfe8ff', 2.2); rim.position.set(6, 3, -5); scene.add(key, rim);
    floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ color: '#000', opacity: 0.42 })); floor.rotation.x = -Math.PI / 2; floor.position.y = -2.35; floor.receiveShadow = true; scene.add(floor);
  }
  // ---------- the H ----------
  const PTS = [[-1.5, -1.7], [-0.5, -1.7], [-0.5, -0.45], [0.5, -0.45], [0.5, -1.7], [1.5, -1.7], [1.5, 1.7], [0.5, 1.7], [0.5, 0.45], [-0.5, 0.45], [-0.5, 1.7], [-1.5, 1.7]];
  const shape = (() => { const s = new THREE.Shape(), n = PTS.length, R = 0.2; PTS.forEach((p, i) => { const u = (q) => { const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy); return [p[0] + (dx / l) * R, p[1] + (dy / l) * R]; }, A = u(PTS[(i + n - 1) % n]), B = u(PTS[(i + 1) % n]); i ? s.lineTo(...A) : s.moveTo(...A); s.quadraticCurveTo(p[0], p[1], ...B); }); s.closePath(); return s; })();
  const plate = (d, b = 0.045) => new THREE.ExtrudeGeometry(shape, { depth: d - b * 2, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelOffset: -b, bevelSegments: 6, curveSegments: 16 }).translate(0, 0, b - d / 2);
  const inH = (x, y, m) => (Math.abs(x) > 0.5 + m && Math.abs(x) < 1.5 - m && Math.abs(y) < 1.7 - m) || (Math.abs(x) <= 0.5 + m && Math.abs(y) < 0.45 - m);
  const phys = (o) => new THREE.MeshPhysicalMaterial({ roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.12, ...o });
  const rand = rng(3), layers = [], hit = [];
  const add = (depth, mat, extra) => { const l = new THREE.Group(), m = new THREE.Mesh(plate(depth), mat); m.userData.i = layers.length; l.add(m); hit.push(m); extra?.(l, depth); l.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); rig.add(l); layers.push({ l, depth, y: 0, z: 0 }); };
  const parts = (l, depth) => {
    const step = 0.19, spots = [], colors = [C.lemon, C.lemon, C.porcelain, C.sky, C.coral]; for (let x = -2.1; x <= 2.1; x += step) for (let y = -1.7; y <= 1.7; y += step) if (inH(x, y, 0.16) && rand() < 0.82) spots.push([x, y, rand(), rand()]);
    const m = new THREE.InstancedMesh(new RoundedBoxGeometry(1, 1, 1, 3, 0.12), phys({ color: '#fff', metalness: 0.25, roughness: 0.28 }), spots.length), M = new THREE.Matrix4(), q = new THREE.Quaternion();
    spots.forEach(([x, y, a, b], i) => { const z = lerp(0.05, 0.17, a); m.setMatrixAt(i, M.compose(V(x, y, depth / 2 + z / 2 - 0.01), q, V(step * (b > 0.6 ? 0.82 : 0.56), step * 0.62, z))); m.setColorAt(i, new THREE.Color(colors[Math.floor(b * colors.length)])); }); l.add(m);
  };
  add(0.24, phys({ color: C.porcelain }));
  add(0.16, phys({ color: C.coral, roughness: 0.42, emissive: C.coral, emissiveIntensity: 0.18 }));
  add(0.14, phys({ color: '#0d2f31', metalness: 0.6, roughness: 0.35 }), parts);
  add(0.16, coarse ? phys({ color: C.sky, transparent: true, opacity: 0.86, roughness: 0.08 }) : phys({ color: C.sky, transmission: 0.3, thickness: 0.35, ior: 1.35, roughness: 0.08 }));
  add(0.16, phys({ color: C.lemon, emissive: C.lemon, emissiveIntensity: 0.22, roughness: 0.4 }));
  add(0.24, phys({ color: C.porcelain }));
  const SPREAD = [2.05, 1.45, 0.2, -0.45, -1.05, -1.65], shut = []; { let z = layers.reduce((s, x) => s + x.depth, 0) / 2; for (const x of layers) { shut.push(z - x.depth / 2); z -= x.depth + 0.004; } }

  // ---------- loose blocks: they drift, and the cursor pushes them ----------
  const N = 70, fly3 = new THREE.InstancedMesh(new RoundedBoxGeometry(1, 1, 1, 3, 0.14), phys({ color: '#fff', metalness: 0.2, roughness: 0.28 }), N); fly3.castShadow = true; fly3.frustumCulled = false; rig.add(fly3);
  const bits = [...Array(N)].map((_, i) => { fly3.setColorAt(i, new THREE.Color([C.lemon, C.coral, C.sky, C.porcelain, C.coral][i % 5])); return { s: [rand(), rand(), rand(), rand(), rand()], o: V(0, 0), v: V(0, 0), spin: 0 }; });
  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = V(0, 0), S3 = V(1, 1, 1), D = V(0, 0), home = V(0, 0);

  // ---------- variation 1: a floor of tiles that ripples ----------
  const FY = -2.35, spots = []; for (let x = -11.4; x <= 11.4; x += 0.6) for (let z = -11.4; z <= 11.4; z += 0.6) { const d = Math.hypot(x, z); if (d < 11.3) spots.push([x, z, d, rand()]); }
  const tiles = new THREE.InstancedMesh(new RoundedBoxGeometry(0.56, 0.5, 0.56, 2, 0.06), new THREE.MeshStandardMaterial({ color: '#fff', roughness: 0.38 }), spots.length); tiles.receiveShadow = true; tiles.frustumCulled = false; scene.add(tiles);
  const cLow = new THREE.Color('#0a4a48'), cEdge = new THREE.Color('#053234'), cMid = new THREE.Color('#1c968e'), cTop = new THREE.Color(C.lemon), col = new THREE.Color(), waves = [], ground = new THREE.Plane(V(0, 1, 0), -FY), under = V(0, 0), press = { x: 0, z: 0, k: 0 }, I4 = new THREE.Quaternion(); let nextWave = 0;
  const wave = (x, z, a = 0.5, c = C.lemon) => { if (still) return; waves.push({ x, z, a, t, c: new THREE.Color(c) }); if (waves.length > 7) waves.shift(); };
  function moveTiles(dt) {
    let on = 0; if (over && !drag) { ray.setFromCamera(ndc, cam); if (ray.ray.intersectPlane(ground, under)) { on = 1; press.x = damp(press.x, under.x, 9, dt); press.z = damp(press.z, under.z, 9, dt); } } press.k = damp(press.k, on, 5, dt);
    if (t > nextWave) { wave(0, 0.3, 0.26); nextWave = t + 6; }
    spots.forEach(([x, z, d, n], i) => {
      let h = still ? 0 : 0.05 * Math.sin(x * 0.7 + t * 0.9) * Math.cos(z * 0.6 - t * 0.7); h += press.k * 0.5 * Math.exp(-((x - press.x) ** 2 + (z - press.z) ** 2) / 1.5);
      let best = 0, tone = cTop; for (const w of waves) { const age = t - w.t, q = Math.hypot(x - w.x, z - w.z) - age * 4.6, v = w.a * Math.exp(-age * 0.75) * Math.exp(-q * q / 0.55) * Math.min(1, age * 5); h += v; if (v > best) { best = v; tone = w.c; } }
      h = Math.min(h, 0.62); const grow = still ? 1 : out(clamp((t - born) * 1.1 - d * 0.075)), s = clamp((11.3 - d) / 5.2) ** 0.7 * grow;
      tiles.setMatrixAt(i, M4.compose(P.set(x, FY - 0.25 + h - (1 - grow) * 1.5, z), I4, S3.set(Math.max(s, 1e-3), 1, Math.max(s, 1e-3))));
      col.copy(cLow).lerp(cEdge, clamp(d / 9 + n * 0.25)); const g = clamp(h / 0.32) * clamp((x + 5) / 2.6); col.lerp(cMid, Math.min(1, g * 1.1)); if (g > 0.75) col.lerp(tone, (g - 0.75) * (n > 0.55 ? 2.6 : 0.7)); tiles.setColorAt(i, col);
    }); tiles.instanceMatrix.needsUpdate = tiles.instanceColor.needsUpdate = true;
  }
  // ---------- variation 2: loose blocks fly in and become the H; the rest keep circling it ----------
  const LAYER = [C.porcelain, C.coral, '#0d2f31', C.sky, C.lemon, C.porcelain], vox = [], step = 0.2; for (let i = 0; i < 6; i++) for (let x = -1.4; x <= 1.41; x += step) for (let y = -1.6; y <= 1.61; y += step) if (inH(x, y, 0.02)) { const a = rand() * 6.28, R = 4 + rand() * 6; vox.push({ to: [x, y, shut[i]], from: [Math.cos(a) * R, (rand() - 0.5) * 7, Math.sin(a) * R * 0.7], w: rand() * 0.7, r: rand() * 6, d: layers[i].depth, c: i === 2 && rand() > 0.4 ? [C.lemon, C.sky, C.coral][Math.floor(rand() * 3)] : LAYER[i] }); }
  const solid = new THREE.InstancedMesh(new RoundedBoxGeometry(1, 1, 1, 2, 0.1), phys({ color: '#fff', roughness: 0.3 }), vox.length); vox.forEach((v, i) => solid.setColorAt(i, col.set(v.c))); solid.castShadow = !coarse; solid.frustumCulled = false; rig.add(solid);
  const belt = new THREE.InstancedMesh(new RoundedBoxGeometry(1, 1, 1, 3, 0.14), phys({ color: '#fff', metalness: 0.2, roughness: 0.28 }), 240), ring = [...Array(240)].map((_, i) => ({ a: rand() * 6.283, R: 3.15 + rand() * 1.15, y: (rand() - 0.5) * 0.5, s: 0.05 + 0.15 * rand() ** 3, v: 0.16 + rand() * 0.1, r: rand() * 6, o: V(0, 0), k: V(0, 0), c: new THREE.Color([C.lemon, C.coral, C.sky, C.porcelain][i % 4]), now: new THREE.Color([C.lemon, C.coral, C.sky, C.porcelain][i % 4]) })); belt.castShadow = !coarse; belt.frustumCulled = false; rig.add(belt);
  const NEED = 2.3, tint = new THREE.Color(), spot = new THREE.Vector2(), sc = V(0, 0);
  function moveBlocks(dt, fly) {
    const age = still ? 99 : t - born; solid.visible = age < NEED + 0.45;
    if (solid.visible) { vox.forEach((v, i) => { const p = out(clamp((age - v.w) / 1.6)), a = (1 - p) * 2.2, c = Math.cos(a), n = Math.sin(a), [x, y, z] = v.from, X = x * c - z * n, Z = x * n + z * c, s = (1 - clamp((age - NEED) / 0.4)) * Math.min(1, age * 3); E.set(v.r * (1 - p), v.r * (1 - p) + a, 0); solid.setMatrixAt(i, M4.compose(P.set(lerp(X, v.to[0], p), lerp(y, v.to[1], p), lerp(Z, v.to[2], p)), Q.setFromEuler(E), S3.set(step * 0.94 * s + 1e-4, step * 0.94 * s + 1e-4, lerp(step, v.d, p) * s + 1e-4))); }); solid.instanceMatrix.needsUpdate = true; }
    const pick = selected >= 0 ? tint.set(selected === 2 ? C.lemon : LAYER[selected]) : null, grow = still ? 1 : out(clamp((age - 1.4) / 1.6)), aspect = W / H;
    ring.forEach((b, i) => { const a = b.a + t * b.v; const wide = b.R * (1 + fly * 0.12); home.set(Math.cos(a) * wide, lerp(Math.sin(a * 2 + b.r) * 0.12 + b.y + Math.sin(a) * 0.55 - 0.1, -1.72 + b.y * 0.4, fly), Math.sin(a) * wide);
      P.copy(home).add(b.o); sc.copy(P).applyMatrix4(rig.matrixWorld).project(cam); spot.set((sc.x - ndc.x) * aspect, sc.y - ndc.y); const far = spot.length();   // pushed on screen, so it works at any depth
      if (over && !drag && !still && far < 0.26 && far > 0.001) { D.set(spot.x / far, spot.y / far, 0.25).applyAxisAngle(V(0, 1, 0), -rig.rotation.y); b.k.addScaledVector(D, (0.26 - far) * 130 * dt); }
      b.k.addScaledVector(b.o, -9 * dt).multiplyScalar(Math.exp(-5 * dt)); b.o.addScaledVector(b.k, dt * 3); b.now.lerp(pick ?? b.c, still ? 1 : 1 - Math.exp(-4 * dt)); belt.setColorAt(i, b.now);
      E.set(b.r + t * 0.6, b.r * 2 + t * 0.4, b.k.length()); belt.setMatrixAt(i, M4.compose(P.copy(home).add(b.o), Q.setFromEuler(E), S3.setScalar(b.s * grow + 1e-4))); });
    belt.instanceMatrix.needsUpdate = belt.instanceColor.needsUpdate = true;
  }
  // ---------- variation 3: scrolling peels the stack, one project at a time ----------
  let prog = -1, born = 0, landed = false; const room = () => track.offsetHeight - innerHeight, aim = () => (room() > 0 ? -1 + 6 * clamp(-track.getBoundingClientRect().top / room()) : -1);
  addEventListener('scroll', () => { idle = 0; wake(); }, { passive: true }); goTo = (i) => { if (i >= 0) $('#d-name').focus({ preventScroll: true }); scrollTo({ top: track.offsetTop + ((i + 1) / 6) * room(), behavior: still ? 'instant' : 'smooth' }); wake(); };
  onReplay = () => { born = t; prog = -1; u = still ? 1 : 0; landed = still; waves.length = 0; nextWave = t + 9; Object.assign(spin, { yaw: 0, pitch: 0, vy: 0 }); floor.visible = false; };

  // ---------- pointer ----------
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(9, 9), look = { x: 0, y: 0 }, spin = { yaw: 0, pitch: 0, vy: 0 }, inv = new THREE.Matrix4(), local = new THREE.Ray(), plane = new THREE.Plane(V(0, 0, 1), -0.25), touchPt = V(99, 99);
  let drag = null, over = false, overLayer = -1, idle = 0;
  const place = (e) => { const b = canvas.getBoundingClientRect(); ndc.set(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1); };
  hero.addEventListener('pointermove', (e) => {
    place(e); over = e.target === canvas; look.x = still ? 0 : ndc.x; look.y = still ? 0 : ndc.y; idle = 0;
    if (drag && e.pointerId === drag.id) { const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; drag.far += Math.abs(dx) + Math.abs(dy); spin.yaw += dx * 0.008; spin.vy = clamp(dx * 0.12, -3, 3); if (e.pointerType === 'mouse') spin.pitch = clamp(spin.pitch + dy * 0.005, -0.26, 0.6); }
    wake();
  });
  hero.addEventListener('pointerleave', () => { over = false; look.x = look.y = 0; wake(); });
  canvas.addEventListener('pointerdown', (e) => { place(e); over = true; drag = { id: e.pointerId, x: e.clientX, y: e.clientY, far: 0 }; spin.vy = 0; canvas.setPointerCapture(e.pointerId); hero.classList.add('dragging'); });
  const drop = (e) => { if (!drag || e.pointerId !== drag.id) return; const tap = drag.far < 6 && e.type === 'pointerup'; drag = null; hero.classList.remove('dragging'); if (tap) { place(e); const i = pick(); ray.setFromCamera(ndc, cam); if (i >= 0) goTo(i); else if (ray.ray.intersectPlane(ground, under)) wave(under.x, under.z, 0.6); } if (e.pointerType !== 'mouse') over = false; wake(); };
  canvas.addEventListener('pointerup', drop); canvas.addEventListener('pointercancel', drop);
  function pick() { ray.setFromCamera(ndc, cam); const h = ray.intersectObjects(hit, false)[0]; return h && h.object.parent.visible ? h.object.userData.i : -1; }

  // ---------- frame ----------
  let W = 0, H = 0, u = still ? 1 : 0, t = 0, last = 0, raf = 0, visible = true, lx = 0, ly = 0, settle = 0; const fit = { dx: 0, dy: 0, zoom: 0 }, goal = { dx: 0, dy: 0, zoom: 1 };
  // sharpness adapts: if frames run slow for a while, draw fewer pixels
  let sharp = 1, slow = 0, seen = 0; const ratio = () => Math.max(1, Math.min(devicePixelRatio, coarse ? 1.5 : 1.75) * sharp);
  function pace(ms) { if (still || ms > 250 || ms <= 0) return; slow += ms; if (++seen < 45) return; const avg = slow / seen; slow = seen = 0; if (avg > 21 && ratio() > 1) { sharp *= 0.82; r.setPixelRatio(ratio()); r.setSize(W, H, false); } }
  function resize() {
    const b = canvas.getBoundingClientRect(); W = Math.round(b.width); H = Math.round(b.height); if (!W || !H) return; r.setPixelRatio(ratio()); r.setSize(W, H, false);
    refit(); Object.assign(fit, goal);
  }
  refit = () => {   // fit the object into the space the text and buttons leave free (view is 6.23 units tall at zoom 1)
    if (!W) return; const b = canvas.getBoundingClientRect(), box = (q) => { const c = $(q).getBoundingClientRect(); return { r: c.right - b.left, t: c.top - b.top, b: c.bottom - b.top }; }, wide = matchMedia('(min-width: 900px)').matches, sheet = !wide && selected >= 0;
    const L = wide ? box('.copy').r - 40 : 0, T = wide || sheet ? $('.bar').offsetTop + $('.bar').offsetHeight : box('.copy').b, B = sheet ? box('#detail').t - 4 : box('.foot').t + (wide ? 20 : 6), R = W - (wide ? 24 : 0);
    goal.zoom = Math.min((B - T) / H * 6.23 / 5.9, (R - L) / H * 6.23 / 6.1) * 0.92; goal.dx = (L + R) / 2 / W - 0.5; goal.dy = (T + B) / 2 / H - 0.5 + goal.zoom * 0.045; wake();
  };
  function frame(now) {
    raf = 0; const real = now - last, dt = clamp(real / 1000 || 0.016, 0, 0.05); pace(real); last = now; if (!still) t += dt; idle += dt; settle -= dt;
    const hold = !still && t - born < NEED;
    u = still ? openTarget : hold ? 0 : clamp(u + Math.sign(openTarget - u) * dt / 1.7, Math.min(u, openTarget), Math.max(u, openTarget));
    if (!drag) { spin.yaw += spin.vy * dt; spin.vy *= Math.exp(-3.2 * dt); if (idle > 3 && !still) { const full = Math.round(spin.yaw / (Math.PI * 2)) * Math.PI * 2; spin.yaw = damp(spin.yaw, full, 1.2, dt); spin.pitch = damp(spin.pitch, 0, 1.2, dt); } }
    for (const k in fit) fit[k] = still ? goal[k] : damp(fit[k], goal[k], 6, dt);
    lx = damp(lx, look.x, 4, dt); ly = damp(ly, look.y, 4, dt);
    prog = still ? aim() : damp(prog, aim(), 7, dt); const fly = clamp(prog + 1);
    { const now2 = prog > -0.5 ? clamp(Math.round(prog), 0, 5) : -1; if (now2 !== selected) { select(now2, false); if (now2 >= 0) wave(0, 0.3, 0.5, now2 === 2 ? C.lemon : LAYER[now2]); } }
    if (!hold && !landed) { landed = true; wave(0, 0.3, 0.62); nextWave = t + 6; }
    rig.rotation.y = -0.62 + fly * 0.2 + spin.yaw + lx * 0.16 + Math.sin(t * 0.5) * 0.03; rig.position.y = Math.sin(t * 0.8) * 0.04;
    const el = clamp(0.3 - fly * 0.12 + spin.pitch - ly * 0.07, 0.03, 0.95), dist = 13.5 / fit.zoom / (1 + fly * 0.12); cam.aspect = W / H; cam.position.set(0, Math.sin(el) * dist, Math.cos(el) * dist); cam.lookAt(0, 0, 0); cam.setViewOffset(W, H, -fit.dx * W, -fit.dy * H, W, H); cam.updateMatrixWorld(); rig.updateMatrixWorld();

    overLayer = over && !drag && !coarse ? pick() : -1; canvas.style.cursor = drag ? 'grabbing' : overLayer >= 0 ? 'pointer' : 'grab';
    const hot = overLayer >= 0 ? overLayer : hovered, focus = -1;
    layers.forEach((L, i) => {
      const p = out(clamp(u * 1.5 - (i / 5) * 0.5)), lift = i === focus ? 0.62 : i === hot ? 0.22 : 0, part = focus < 0 ? 0 : i < focus ? 0.12 : i > focus ? -0.4 : 0;
      L.y = still ? lift * p : damp(L.y, lift * p, 9, dt); L.z = still ? part * p : damp(L.z, part * p, 7, dt); {
        const base = shut[i] + SPREAD[i] * p + L.z, d = prog - i, up = Math.max(0, d); L.l.visible = !hold && up < 0.97;   // up: how far this layer has peeled away
        L.l.position.set(-up * 1.1 * fly, L.y * (1 - fly) + up * up * 8, lerp(base, 1.5 + Math.min(0, d) * 0.92 + up * 3.4, fly)); L.l.rotation.set(-up * 0.95, up * 0.5, up * 0.22);
      }
    });
    // cursor position in the H's own space, on the plane where the blocks float
    touchPt.set(99, 99, 0); if (over && !still) { ray.setFromCamera(ndc, cam); local.copy(ray.ray).applyMatrix4(inv.copy(rig.matrixWorld).invert()); local.intersectPlane(plane, touchPt); }
    const open = out(clamp(u * 1.3 - 0.3)), k = open * clamp(2.6 - prog); fly3.visible = k > 0.001;
    bits.forEach((b, i) => {
      const [a, y, c, d, e] = b.s, size = (0.09 + 0.22 * e * e) * k; home.set((a - 0.5) * 3.6 * (0.7 + 0.5 * k * y), 1.5 + (0.15 + y * y * 1.35) * k + Math.sin(t * 0.9 + i) * 0.05, 0.25 + (c - 0.5) * 1.5 + d * 0.3);
      P.copy(home).add(b.o); D.copy(P).sub(touchPt); D.z *= 0.5; const far = D.length(); if (far < 0.95 && far > 0.001) b.v.addScaledVector(D.divideScalar(far), (0.95 - far) * 34 * dt);
      b.v.addScaledVector(b.o, -9 * dt).multiplyScalar(Math.exp(-6 * dt)); b.o.addScaledVector(b.v, dt * 3); b.spin += b.v.length() * dt * 4;
      E.set(a * 6 + t * 0.4 + b.spin, y * 6 + t * 0.3 + b.spin, c * 6); fly3.setMatrixAt(i, M4.compose(P.copy(home).add(b.o), Q.setFromEuler(E), S3.setScalar(Math.max(size, 1e-4))));
    }); fly3.instanceMatrix.needsUpdate = true;
    moveTiles(dt); moveBlocks(dt, fly);
    r.render(scene, cam);

    const shown = hot >= 0 ? hot : focus; tag.classList.toggle('on', shown >= 0 && fly < 0.3 && u > 0.7 && !drag && !coarse);
    if (shown >= 0) { const p = V(1.0, 1.72, 0).applyMatrix4(layers[shown].l.matrixWorld).project(cam); tag.firstElementChild.textContent = shown === focus ? WORK[shown][0] : `${WORK[shown][0]}: see what I built`; const half = tag.offsetWidth / 2 + 8; tag.style.transform = `translate(${clamp(((p.x + 1) / 2) * W, half, W - half)}px,${((1 - p.y) / 2) * H}px)`; }
    if (window.__test) window.__hero = { landed, prog, waves: waves.length, press: press.k, belt: Math.max(...ring.map((b) => b.o.length())), fps: 1 / dt, u, selected, overLayer, yaw: spin.yaw, kick: Math.max(...bits.map((b) => b.o.length())), calls: r.info.render.calls, project: (i) => { const p = V(1.0, 1.3, 0.1).applyMatrix4(layers[i].l.matrixWorld).project(cam); return [((p.x + 1) / 2) * W, ((1 - p.y) / 2) * H]; }, bit: () => { const p = home.set(0, 2.1, 0.25).applyMatrix4(rig.matrixWorld).project(cam); return [((p.x + 1) / 2) * W, ((1 - p.y) / 2) * H]; } };
    if (visible && !document.hidden && (!still || settle > 0)) raf = requestAnimationFrame(frame);
  }
  wake = () => { settle = 0.4; if (!raf && visible) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  new ResizeObserver(resize).observe(canvas); new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) wake(); }).observe(hero); document.addEventListener('visibilitychange', () => wake());
  canvas.addEventListener('webglcontextlost', () => { hero.classList.add('no3d'); track.classList.add('flat'); goTo = null; });
  resize();
}
