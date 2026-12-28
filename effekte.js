/* ===== Effekte: alles, was das Spiel lebendig wirken lässt =====
   Saft gehört zur Buehne (render.js): federnde Nester, hüpfende Käfer, Serien, Staub, Kamera beim Sieg.
   Feier gehört zum Schlussbild (ui.js): Sterne, Punkte und Konfetti im Takt der Fanfare.
   Nichts hier ändert Spielregeln. Bei «weniger Bewegung» (ruhig) bleibt alles still. */
const SERIENZEIT = 7;
class Saft {
  constructor(b) { this.b = b; this.neu({ n: [] }); }
  neu(g) { this.g = g; this.feder = g.n.map(() => ({ p: 0, v: 0 })); this.blitz = g.n.map(() => 0); this.text = []; this.huepf = []; this.puff = []; this.serie = 0; this.serieT = -99; this.ziel = null; this.q = 0; this.stoss = 0; this.jubelT = 0; this.meist = 0; }
  schubs(i, v, p) { const f = this.feder[i]; if (!f || ruhig) return; if (p != null) f.p = p; f.v = Math.max(-7, Math.min(7, f.v + v)); }
  schrift(x, y, txt, farbe, gr = 1) { if (this.text.length > 7) this.text.shift(); this.text.push({ x, y, txt, farbe, gr, l: 0, m: 1.25 }); }
  // Käfer springen vor Freude aus dem Nest und landen daneben
  jubel(n, o, zahl) { if (ruhig) return; for (let i = 0; i < zahl && this.huepf.length < 70; i++) { const w = Math.random() * TAU, v = 40 + Math.random() * 75; this.huepf.push({ x: n.x + Math.cos(w) * n.r * 0.35, y: n.y + Math.sin(w) * n.r * 0.25, vx: Math.cos(w) * v, vy: Math.sin(w) * v * 0.65, h: 0, vh: 190 + Math.random() * 130, l: -Math.random() * 0.16, o, art: n.art, w: Math.random() * TAU, d: (Math.random() - 0.5) * 9 }); } }
  wolke(x, y, r, zahl = 1, f = '255,246,220') { if (ruhig) return; for (let i = 0; i < zahl && this.puff.length < 90; i++) this.puff.push({ x: x + (Math.random() - 0.5) * r, y: y + (Math.random() - 0.5) * r * 0.6, r: 5 + Math.random() * 7, vx: (Math.random() - 0.5) * 34, vy: -8 - Math.random() * 16, l: 0, m: 0.35 + Math.random() * 0.3, f }); }
  ereignis(e) {
    const g = this.g, n = e.n != null ? g.n[e.n] : null, b = this.b, ich = e.o === 1 && !b.demo; if (e.n != null && !n) return;
    if (e.k === 'los') { this.schubs(e.n, -1.3 - Math.min(2, (e.z || 1) / 14)); if (e.z > 1) this.wolke(n.x, n.y + n.r * 0.6, n.r * 1.6, 5, '226,203,150'); }
    if (e.k === 'treffer') { this.schubs(e.n, n.o === e.o ? 0.5 : -0.9); this.blitz[e.n] = Math.min(1, this.blitz[e.n] + 0.45); if (Math.random() < 0.55) { const w = Math.random() * TAU; this.wolke(n.x + Math.cos(w) * n.r, n.y + Math.sin(w) * n.r * 0.7, 10); } }
    if (e.k === 'erobert') {
      this.schubs(e.n, 0, -0.5); this.blitz[e.n] = 1.6; this.jubel(n, e.o, b.demo ? 4 : ich ? 11 : 5); this.wolke(n.x, n.y, n.r * 2, 9); this.letzt = n;
      if (ich) { this.serie = g.t - this.serieT < SERIENZEIT ? this.serie + 1 : 1; this.serieT = g.t; this.stoss = 0.016 + Math.min(3, this.serie) * 0.006; this.schrift(n.x, n.y - n.r * 1.5, [spr('Erobert!'), spr('Doppelt!'), spr('Dreifach!'), spr('Käfersturm!')][Math.min(3, this.serie - 1)], this.serie > 1 ? '#ffd23f' : '#fff', Math.min(1.5, 1 + (this.serie - 1) * 0.18)); }
      else if (e.alt === 1 && !b.demo) { this.serie = 0; this.schrift(n.x, n.y - n.r * 1.5, spr('Autsch!'), '#ffb4a2'); }
    }
    if (e.k === 'turm' || e.k === 'eilbrut' || e.k === 'mut') { this.schubs(e.n, 3.2); if (e.k === 'turm') this.wolke(b.turmOrt(n).x, b.turmOrt(n).y, 30, 6, '226,203,150'); }
    if (e.k === 'umbrut') { this.schubs(e.n, 0, -0.42); this.blitz[e.n] = 1.2; if (ich) this.jubel(n, e.o, 5); } if (e.k === 'opfer') this.schubs(e.n, -3); if (e.k === 'zucker') setTimeout(() => this.schubs(e.n, -3.4), 480); if (e.k === 'pick') this.schubs(e.n, -6);
    if (e.k === 'ende') { this.sieger = e.o; this.ziel = this.letzt && this.letzt.o === e.o ? this.letzt : g.n.find(k => k.o === e.o) || null; }
  }
  schritt(dt) {
    const g = this.g; if (!dt) return; for (const f of this.feder) if (f.p || f.v) for (let i = 0; i < 3; i++) { const h = dt / 3; f.v += (-300 * f.p - 12 * f.v) * h; f.p += f.v * h; if (Math.abs(f.p) + Math.abs(f.v) < 0.002) f.p = f.v = 0; }
    this.blitz.forEach((x, i) => { if (x) this.blitz[i] = Math.max(0, x - dt * 5); }); this.stoss = Math.max(0, this.stoss - dt * 0.09);
    this.meist = Math.max(this.meist, g.n.filter(n => n.o === 1 && !n.bau && !n.fest).length);
    if (g.fertig && this.ziel && !this.b.demo) { this.q = Math.min(1, this.q + dt / 1.1); if ((this.jubelT -= dt) < 0) { this.jubelT = 0.2; const L = g.n.filter(n => n.o && g.freund(n.o, this.sieger)), n = L[Math.floor(Math.random() * L.length)]; if (n) { this.jubel(n, n.o, 3); this.schubs(n.i, 2.6); } } }
    // Staub hinter laufenden Käfern
    if (!ruhig) for (const u of g.u) if (Math.random() < dt * 0.9 && this.puff.length < 55) { const p = g.punkt(u.e, u.s); this.puff.push({ x: p.x + (Math.random() - 0.5) * 16, y: p.y + (Math.random() - 0.5) * 16, r: 2.5, vx: 0, vy: -7, l: 0, m: 0.5, f: '240,224,184' }); }
    this.text = this.text.filter(t => (t.l += dt) < t.m); this.puff = this.puff.filter(p => (p.l += dt) < p.m); this.huepf = this.huepf.filter(h => (h.l += dt) < 1.15);
    for (const p of this.puff) { p.x += p.vx * dt; p.y += p.vy * dt; }
    for (const h of this.huepf) if (h.l > 0) { h.x += h.vx * dt; h.y += h.vy * dt; h.h += h.vh * dt; h.vh -= 820 * dt; h.w += h.d * dt; if (h.h < 0) { h.h = 0; h.vh *= -0.45; h.vx *= 0.5; h.vy *= 0.5; h.d *= 0.4; } }
  }
  // Kamera: fährt beim Sieg auf das entscheidende Nest zu
  kamera() {
    const b = this.b, k = ruhig ? 0 : this.q * this.q * (3 - 2 * this.q), z = 1 + (ruhig ? 0 : this.stoss) + k * 0.24, f = k ? this.ziel : null, x = f ? f.x * b.s + b.ox : b.w / 2, y = f ? f.y * b.s + b.oy : b.h / 2, s = b.s * z, grenze = (a, lo, hi) => Math.max(lo, Math.min(hi, a));
    return { s, ox: grenze(x + (b.w / 2 - x) * k * 0.6 - (x - b.ox) * z, b.w - (b.sicht.x + b.sicht.w) * s, -b.sicht.x * s), oy: grenze(y + (b.h * 0.45 - y) * k * 0.6 - (y - b.oy) * z, b.h - (b.sicht.y + b.sicht.h) * s, -b.sicht.y * s) };
  }
  // Unter den Nestern
  unten(c) { for (const p of this.puff) { const q = p.l / p.m; c.fillStyle = `rgba(${p.f},${0.62 * (1 - q)})`; ell(c, p.x, p.y, p.r * (0.6 + q * 1.5), p.r * (0.5 + q * 1.2)); c.fill(); } }
  // Über den Nestern
  oben(c) {
    for (const h of this.huepf) if (h.l > 0) { const q = krabbler(h.art, h.o, Math.floor(h.l * 14) % 6, this.g.volk[h.o]?.skin), k = KGR[h.art] / KS * (1 + h.h / 260); c.globalAlpha = Math.min(1, (1.15 - h.l) * 4); c.fillStyle = 'rgba(16,20,8,.25)'; ell(c, h.x + 3, h.y + 5, 10 - Math.min(5, h.h / 16), 5 - Math.min(2.5, h.h / 32)); c.fill(); c.save(); c.translate(h.x, h.y - h.h); c.rotate(h.w); c.scale(k, k); c.drawImage(q, -q.width / 2, -q.height / 2); c.restore(); } c.globalAlpha = 1;
    for (const t of this.text) { const q = t.l / t.m, auf = Math.min(1, t.l / 0.16), s = Math.max(30, 20 / this.b.s) * t.gr * (ruhig ? 1 : auf < 1 ? 0.4 + auf * 0.85 : 1 + 0.25 * Math.max(0, 1 - (t.l - 0.16) / 0.14)), br = this.b.sicht; c.globalAlpha = Math.min(1, (1 - q) * 3.4); c.font = `900 ${s}px Grandstander,"Trebuchet MS",sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; const w = c.measureText(t.txt).width / 2 + 14, x = Math.max(br.x + w, Math.min(br.x + br.w - w, t.x)), y = Math.max(br.y + (this.b.ob || 0) / this.b.s + s, t.y - (ruhig ? 0 : 34 * (1 - (1 - q) ** 2))); c.lineJoin = 'round'; c.strokeStyle = '#0b2115'; c.lineWidth = s * 0.26; c.strokeText(t.txt, x, y); c.fillStyle = t.farbe; c.fillText(t.txt, x, y); } c.globalAlpha = 1;
  }
}

const Feier = {
  nr: 0,
  stopp() { this.nr++; if (this.cv) { this.cv.remove(); this.cv = null; } },
  // Sterne bei 0,55 / 0,9 / 1,25 s, Konfetti auf den Schlussakkord der Fanfare bei 1,65 s
  start(ton, sieg) {
    this.stopp(); const nr = this.nr, E = document.getElementById('ende'), da = () => nr === this.nr && !E.hidden, spaeter = (s, f) => setTimeout(() => da() && f(), s * 1000); E.classList.remove('feiert'); void E.offsetWidth; E.classList.add('feiert'); E.classList.toggle('schade', !sieg); if (!sieg) return;
    [...E.querySelectorAll('#esterne li')].forEach((li, i) => { li.style.setProperty('--i', i); if (li.classList.contains('ok')) spaeter(0.55 + i * 0.35, () => ton.spiel('stern', 0, { stufe: [0, 4, 7][i], v: 0.8 })); });
    const p = E.querySelector('#epunkte:not([hidden]) b'); if (p && !ruhig) { const ziel = +p.textContent.replace(/\D/g, ''), fertig = p.textContent, a = performance.now() + 350, z = () => { if (!da()) { p.textContent = fertig; return; } const q = Math.min(1, Math.max(0, (performance.now() - a) / 1150)); p.textContent = q < 1 ? String(Math.round(ziel * (1 - (1 - q) ** 3))).replace(/\B(?=(\d{3})+$)/g, fertig.includes(',') ? ',' : '’') : fertig; if (q < 1) { if (q > 0) ton.spiel('zaehl', 0.055, { v: 0.35, stufe: Math.round(q * 7) }); requestAnimationFrame(z); } }; p.textContent = '0'; z(); }
    spaeter(1.65, () => { ton.spiel('konfetti', 0, { v: 0.8 }); ton.rumpel([20, 40, 40]); if (!ruhig) this.konfetti(nr); });
  },
  konfetti(nr) {
    const cv = this.cv = document.createElement('canvas'), d = Math.min(2, devicePixelRatio || 1), w = innerWidth, h = innerHeight, c = cv.getContext('2d'), F = ['#ffd23f', '#17b3a4', '#e54b34', '#9b5de5', '#fff8dc', '#7fd15a']; cv.className = 'konfetti'; cv.width = w * d; cv.height = h * d; document.body.append(cv); c.scale(d, d);
    const S = Array.from({ length: Math.min(150, 60 + w / 8) }, (_, i) => { const l = i % 2, a = (l ? -0.62 : -2.52) + (Math.random() - 0.5) * 0.9, v = h * (0.75 + Math.random() * 0.95); return { x: l ? -10 : w + 10, y: h * 0.72, vx: Math.cos(a) * v * Math.max(0.6, Math.min(1.5, w / h)), vy: Math.sin(a) * v - h * 0.35, g: 4 + Math.random() * 6, w: Math.random() * TAU, d: (Math.random() - 0.5) * 12, k: Math.random() * TAU, f: F[i % F.length], b: i % 3 }; }); let t0 = performance.now(), ges = 0;
    const los = t => { const dt = Math.min(0.04, Math.max(0, (t - t0) / 1000)); t0 = t; ges += dt; if (nr !== this.nr || ges > 4.2) { cv.remove(); if (this.cv === cv) this.cv = null; return; } c.clearRect(0, 0, w, h); c.globalAlpha = Math.min(1, (4.2 - ges) * 1.5); for (const s of S) { s.vx *= 1 - 1.7 * dt; s.vy += (h * 1.25 - s.vy * 1.6) * dt; s.x += (s.vx + Math.sin(ges * 5 + s.k) * 34) * dt; s.y += s.vy * dt; s.w += s.d * dt; c.save(); c.translate(s.x, s.y); c.rotate(s.w); c.scale(1, Math.cos(ges * 8 + s.k)); c.fillStyle = s.f; if (s.b) c.fillRect(-s.g, -s.g * 0.55, s.g * 2, s.g * 1.1); else { c.beginPath(); c.ellipse(0, 0, s.g * 1.3, s.g * 0.65, 0, 0, TAU); c.fill(); } c.restore(); } requestAnimationFrame(los); }; requestAnimationFrame(los);
  }
};
