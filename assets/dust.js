'use strict';
// Dust field behind the page + reveal-on-scroll + top bar background.
(() => {
  const c = document.getElementById('dust');
  const g = c.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let w, h, dpr, pts = [], mx = 0, my = 0, sx = 0, sy = 0, k = 0;
  function size() {
    dpr = Math.min(2, devicePixelRatio || 1);
    w = c.width = innerWidth * dpr;
    h = c.height = innerHeight * dpr;
  }
  function seed() {
    const n = Math.round(Math.min(2600, (innerWidth * innerHeight) / 520));
    pts = [];
    for (let i = 0; i < n; i++) {
      const ring = Math.random() < 0.72;
      pts.push({
        a: Math.random() * Math.PI * 2,
        r: ring ? 0.36 + (Math.random() - 0.5) * 0.09 * (1 + Math.random() * 2) : 0.08 + Math.random() * 0.75,
        z: Math.random(), s: 0.4 + Math.random() * 1.4, tw: Math.random() * 6.28,
      });
    }
  }
  function frame(t) {
    g.clearRect(0, 0, w, h);
    sx += (mx - sx) * 0.04;
    sy += (my - sy) * 0.04;
    // While scrolling down the ring grows, rises and fades into a quiet backdrop.
    const R = Math.min(w, h) * (0.95 + k * 0.7);
    const cx = w / 2 + sx * 30 * dpr;
    const cy = h * (0.5 - k * 0.3) + sy * 30 * dpr;
    const fade = 1 - k * 0.62;
    for (const p of pts) {
      const a = p.a + (reduce ? 0 : t * 0.00004 * (1 + p.z));
      const rr = p.r * R;
      const x = cx + Math.cos(a) * rr + sx * p.z * 40 * dpr;
      const y = cy + Math.sin(a) * rr * 0.9 + sy * p.z * 40 * dpr;
      const tw = 0.55 + 0.45 * Math.sin(t * 0.0015 + p.tw);
      g.globalAlpha = (0.25 + p.z * 0.6) * tw * fade;
      g.fillStyle = p.z > 0.93 ? '#8ff0c4' : '#e9ece9';
      g.beginPath();
      g.arc(x, y, p.s * dpr * (0.6 + p.z), 0, 6.283);
      g.fill();
    }
    requestAnimationFrame(frame);
  }
  addEventListener('resize', () => { size(); seed(); });
  addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; });
  const bar = document.querySelector('.bar');
  addEventListener('scroll', () => {
    k = Math.min(1, scrollY / innerHeight);
    if (bar) bar.classList.toggle('solid', scrollY > innerHeight * 0.6);
  }, { passive: true });
  size();
  seed();
  requestAnimationFrame(frame);

  // Reveal: elements with .rv fade in when they enter; siblings in a group stagger.
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    const d = Number(e.target.dataset.d || 0);
    setTimeout(() => e.target.classList.add('on'), d);
    io.unobserve(e.target);
  }), { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('[data-stagger]').forEach((grp) => {
    grp.querySelectorAll('.rv').forEach((el, i) => { el.dataset.d = i * 160; });
  });
  document.querySelectorAll('.rv').forEach((el) => io.observe(el));
})();
