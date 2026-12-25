// Kendi hareketi olan iki çizim: Sky Piece ve Silent Questions.
const ease = (t) => (t = Math.max(0, Math.min(1, t)), t * t * (3 - 2 * t));

// Nota çizgileri titreşir, gazlı bez sarıldıkça susar.
export function sky(el) {
  const g = el.querySelector("svg g"), kids = [...g.children], lines = kids.slice(0, 5), bands = kids.slice(5);
  const rest = lines.map((l) => l.getAttribute("d"));
  const bx = bands.map((b) => b.getBBox().x + 11);
  let id = 0;
  bands.forEach((b) => (b.style.opacity = 0));
  const draw = (T) => {
    const DUR = 7, p = Math.min(1, T / DUR);
    let front = 0;
    bands.forEach((b, i) => {
      const k = ease((T - 0.9 - (i / bands.length) * (DUR - 2)) / 0.7);
      b.style.opacity = k; b.style.transform = `translateY(${(1 - k) * -18}px)`;
      if (k > 0.5) front = bx[i];
    });
    lines.forEach((l, i) => {
      if (p >= 1) return l.setAttribute("d", rest[i]);
      const y = 78 + i * 28, q = ease(p); let d = "";
      for (let x = 8; x < 637; x += 4) {
        const t = x / 644, end = Math.max(0, 1 - t * 1.18) ** 1.3, amp = 13 * (1 - q + end * q);
        const sq = (134 - y) * Math.max(0, (t - 0.72) / 0.28) ** 2 * 0.55 * q, ph = T * 5 * (1 - q) ** 2;
        d += (x === 8 ? "M" : "L") + x + " " + (y + sq + amp * Math.sin(x * 0.075 + i * 1.1 - ph) * Math.sin(x * 0.021 + i)).toFixed(1);
      }
      l.setAttribute("d", d);
    });
    return p < 1;
  };
  draw(0);
  return () => { const run = ++id, t0 = performance.now(); const f = (n) => { if (run === id && draw((n - t0) / 1000)) requestAnimationFrame(f); }; requestAnimationFrame(f); };
}

// 490 soru önce dağınık, sonra bir performans, sonunda bir arşiv.
export function lacy(el) {
  const N = 490, TAU = Math.PI * 2;
  let sd = 11; const rnd = () => (sd = (sd * 1664525 + 1013904223) % 4294967296) / 4294967296;
  const gauss = () => Math.sqrt(-2 * Math.log(rnd() + 1e-9)) * Math.cos(TAU * rnd());
  const turn = (x, y) => (Math.atan2(y, x) + TAU) % TAU;
  const cloud = [], ring = [], grid = [];
  for (let i = 0; i < N; i++) { const a = rnd() * TAU; let r = Math.abs(gauss()) * 42; if (r > 90) r = 20 + rnd() * 68; cloud.push([104 + r * Math.cos(a) * 1.08, 126 + r * Math.sin(a) * 1.12]); }
  for (let i = 0; i < N; i++) { const a = TAU * (i / N), q = 42 + (i % 10) * 6; ring.push([326 + q * Math.cos(a), 126 + q * Math.sin(a)]); }
  for (let i = 0; i < N; i++) grid.push([474 + Math.floor(i / 25) * 8.4, 24 + (i % 25) * 8.4]);
  cloud.sort((a, b) => turn(a[0] - 104, a[1] - 126) - turn(b[0] - 104, b[1] - 126));
  grid.sort((a, b) => turn(a[0] - 554, a[1] - 125) - turn(b[0] - 554, b[1] - 125));
  const cv = document.createElement("canvas"), c = cv.getContext("2d");
  el.querySelector("svg").replaceWith(cv);
  const draw = (T) => {
    const s = Math.min(devicePixelRatio || 1, 2), w = el.clientWidth;
    if (cv.width !== Math.round(w * s)) { cv.width = Math.round(w * s); cv.height = Math.round(((w * 300) / 644) * s); }
    c.setTransform(cv.width / 644, 0, 0, cv.width / 644, 0, 0); c.clearRect(0, 0, 644, 300);
    c.fillStyle = c.strokeStyle = "#22201d";
    const dots = (P, r) => { c.beginPath(); for (const [x, y] of P) { c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); } c.fill(); };
    c.globalAlpha = 0.24; dots(cloud, 1.2); dots(ring, 1.2); dots(grid, 1.2);
    const mid = ease((T - 1.6) / 1.2) * (1 - ease((T - 5) / 1.2));
    c.globalAlpha = 0.25 + 0.75 * mid; c.lineWidth = 1.1; c.beginPath(); c.arc(326, 126, 30, 0, TAU); c.stroke();
    c.globalAlpha = 1;
    dots(cloud.map((p, i) => {
      const lag = (i % 49) / 49 * 0.6, a = ease((T - 1 - lag) / 1.6), b = ease((T - 4.4 - lag) / 1.6);
      return [0, 1].map((k) => (p[k] + (ring[i][k] - p[k]) * a) * (1 - b) + grid[i][k] * b);
    }), 1.6);
    return T < 7;
  };
  let id = 0, last = 9;
  draw(0);
  addEventListener("resize", () => draw(last));
  return () => { const run = ++id, t0 = performance.now(); const f = (n) => { if (run !== id) return; last = (n - t0) / 1000; if (draw(last)) requestAnimationFrame(f); }; requestAnimationFrame(f); };
}
