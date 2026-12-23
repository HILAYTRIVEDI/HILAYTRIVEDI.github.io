// Shared by the portfolio and the blog: post artwork and the contents dot.
(() => {
  const C = { coral: '#ff5b3a', lemon: '#f7df3e', sky: '#8fd8ff', porcelain: '#f4f6ee', petrol: '#17726c', ink: '#0d3f42' };
  const shade = (hex, k) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');

  // ---------- artwork: small blocks drawn in the same view as the hero ----------
  function drawing(u, cx, cy) {
    let n = 0, out = '';
    const P = (x, y, z) => `${(cx + (x - y) * 0.866 * u).toFixed(1)},${(cy + (x + y) * 0.5 * u - z * u).toFixed(1)}`;
    const face = (c, ...p) => `<polygon points="${p.join(' ')}" fill="${c}"/>`;
    return {
      box(x, y, z, w, d, h, c, lift = 6) {
        out += `<g style="--n:${n++};--l:${lift}">${face(shade(c, 0.78), P(x, y + d, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x, y + d, z + h))}${face(shade(c, 0.58), P(x + w, y, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x + w, y, z + h))}${face(c, P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h))}</g>`;
      },
      svg: () => `<svg viewBox="0 0 640 300" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${out}</svg>`,
    };
  }
  const ART = {
    // Two rises, two crashes, and a third rise.
    crashes() {
      const d = drawing(30, 66, 246);
      [0.7, 1.2, 2, 3.2, 4.4, 0.6, 0.9, 1.5, 2.5, 3.8, 5.2, 0.6, 1, 1.9, 3.2, 4.8, 6.4].forEach((h, i) => d.box(i * 0.62, -i * 0.62, 0, 0.58, 0.58, h, i === 5 || i === 11 ? C.coral : i > 11 ? C.lemon : i > 5 ? C.sky : C.porcelain, 3 + h * 3));
      return d.svg();
    },
    // Six layers, one for each step.
    layers() {
      const d = drawing(29, 320, 120);
      [C.lemon, C.sky, C.ink, C.coral, C.porcelain, C.lemon].forEach((c, i) => d.box(-0.2, -0.2, i * 0.68 - 0.7, 5, 5, 0.34, c, i * 6));
      d.box(1.3, 1.3, 3.04, 1, 1, 0.8, C.coral, 40); d.box(2.7, 1.5, 3.04, 0.8, 0.8, 0.5, C.sky, 40); d.box(1.6, 2.9, 3.04, 0.7, 0.7, 0.4, C.ink, 40);
      return d.svg();
    },
    // Five rows of checks: most pass and stand up, a few fail and stay low.
    checks() {
      const d = drawing(31, 262, 66), fail = new Set(['0-5', '1-2', '2-7', '3-4', '4-1', '4-6']);
      for (let x = 0; x < 9; x++) for (let y = 0; y < 5; y++) { const bad = fail.has(`${y}-${x}`); d.box(x * 0.94, y * 0.94, 0, 0.84, 0.84, bad ? 0.14 : 0.5 + ((x * 7 + y * 5) % 4) * 0.16, bad ? C.coral : x > 6 ? C.petrol : y % 2 ? C.sky : C.porcelain, bad ? 0 : 4 + ((x + y) % 3) * 4); }
      return d.svg();
    },
  };
  const FOR = { 'is-the-ai-bubble-bursting': 'crashes', 'build-an-ai-agent-harness-in-python': 'layers', 'ai-evals-explained-how-to-test-your-ai-app': 'checks' };
  const paint = (root = document) => root.querySelectorAll('[data-art]:empty').forEach((el) => { el.innerHTML = ART[FOR[el.dataset.art] || 'layers'](); });

  // ---------- the dot: opens a list of what is on this page ----------
  function contents(items) {
    items = items.filter((i) => document.getElementById(i.id)); if (items.length < 2) return;
    const box = document.createElement('nav'); box.className = 'toc'; box.setAttribute('aria-label', 'On this page');
    box.innerHTML = '<button class="toc-dot" aria-expanded="false" aria-controls="toc-list" aria-label="On this page"><i></i></button><div class="toc-list" id="toc-list"><p>On this page</p><ol></ol></div>';
    const dot = box.firstChild, ol = box.querySelector('ol');
    items.forEach(({ id, label, sub }) => { const li = document.createElement('li'); if (sub) li.className = 'sub'; const a = document.createElement('a'); a.href = '#' + id; a.textContent = label; li.append(a); ol.append(li); });
    document.body.append(box);
    const links = [...ol.querySelectorAll('a')], spots = items.map((i) => document.getElementById(i.id)); let queued = 0;
    const show = (on) => { box.classList.toggle('open', on); dot.setAttribute('aria-expanded', on); if (on) links.find((a) => a.hasAttribute('aria-current'))?.scrollIntoView({ block: 'nearest', behavior: 'instant' }); };
    const mark = () => { queued = 0; let now = 0; spots.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * 0.4) now = i; }); if (scrollY + innerHeight > document.documentElement.scrollHeight - 4) now = spots.length - 1; links.forEach((a, i) => (i === now ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'))); };
    dot.addEventListener('click', () => show(!box.classList.contains('open')));
    ol.addEventListener('click', (e) => { if (e.target.closest('a')) show(false); });
    document.addEventListener('click', (e) => { if (!box.contains(e.target)) show(false); });
    box.addEventListener('keydown', (e) => { if (e.key === 'Escape') { show(false); dot.focus(); } });
    box.addEventListener('focusout', (e) => { if (e.relatedTarget && !box.contains(e.relatedTarget)) show(false); });
    addEventListener('scroll', () => { queued ||= requestAnimationFrame(mark); }, { passive: true }); mark();
  }
  window.Page = { paint, contents }; paint();
})();
