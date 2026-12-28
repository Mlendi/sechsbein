/* ===== Effekte: alles, was das Spiel lebendig wirken lässt =====
   Saft gehört zur Buehne (render.js): federnde Nester, hüpfende Käfer, Serien, Staub, Kamera beim Sieg.
   Feier gehört zum Schlussbild (ui.js): Sterne, Punkte und Konfetti im Takt der Fanfare.
   Nichts hier ändert Spielregeln. Bei «weniger Bewegung» (ruhig) bleibt alles still. */
const SERIENZEIT = 7;
// Federt von 0 auf 1 und schwingt dabei über
const elast = (t, f = 15, d = 7) => ruhig || t > 1.2 ? 1 : 1 - Math.exp(-d * t) * Math.cos(f * t);
// Splitter des alten Nests, je nach Bauart
const SPLITTER = { frei: ['#fbeed0', '#d9ba8c', '#94714a'], ameise: ['#c08a4a', '#84542c', '#5d3a20'], wanze: ['#69a848', '#3e7a35', '#7a5941'], kaefer: ['#d8ac73', '#70492d', '#4d3322'], hopser: ['#86c255', '#3f7d2e', '#4b3a22'] };
// Eingang jedes Nests: dort schauen zwei Augen heraus (x, y, Grösse in Fünfzigsteln des Radius)
const EINGANG = { ameise: [3, 13, 1.1], wanze: [2, 14, 1.05], kaefer: [3, 20, 1.05], hopser: [2, 15, 1.1] };
class Saft {
  constructor(b) { this.b = b; this.neu({ n: [] }); }
  neu(g) { this.g = g; this.feder = g.n.map(() => ({ p: 0, v: 0 })); this.blitz = g.n.map(() => 0); this.text = []; this.huepf = []; this.puff = []; this.serie = 0; this.serieT = -99; this.ziel = null; this.q = 0; this.stoss = 0; this.jubelT = 0; this.meist = 0;
    const je = x => g.n.map(() => x); this.wuchs = je(9); this.hiss = je(9); this.turm = je(9); this.turmZahl = g.n.map(n => n.turm); this.zahl = g.n.map(n => Math.floor(n.z || 0)); this.zahlP = je(0); this.kampf = je(0); this.kampfP = je(null); this.froh = je(0); this.scherbe = []; this.stern = []; this.strahl = []; this.kennt = new WeakSet(); this.unterwegs = []; this.zugVon = ''; this.zugNach = null; }
  schubs(i, v, p) { const f = this.feder[i]; if (!f || ruhig) return; if (p != null) f.p = p; f.v = Math.max(-7, Math.min(7, f.v + v)); }
  schrift(x, y, txt, farbe, gr = 1) { if (this.text.length > 7) this.text.shift(); this.text.push({ x, y, txt, farbe, gr, l: 0, m: 1.25 }); }
  // Käfer springen vor Freude aus dem Nest und landen daneben
  jubel(n, o, zahl) { if (ruhig) return; for (let i = 0; i < zahl && this.huepf.length < 70; i++) { const w = Math.random() * TAU, v = 40 + Math.random() * 75; this.huepf.push({ x: n.x + Math.cos(w) * n.r * 0.35, y: n.y + Math.sin(w) * n.r * 0.25, vx: Math.cos(w) * v, vy: Math.sin(w) * v * 0.65, h: 0, vh: 190 + Math.random() * 130, l: -Math.random() * 0.16, o, art: n.art, w: Math.random() * TAU, d: (Math.random() - 0.5) * 9 }); } }
  wolke(x, y, r, zahl = 1, f = '255,246,220') { if (ruhig) return; for (let i = 0; i < zahl && this.puff.length < 90; i++) this.puff.push({ x: x + (Math.random() - 0.5) * r, y: y + (Math.random() - 0.5) * r * 0.6, r: 5 + Math.random() * 7, vx: (Math.random() - 0.5) * 34, vy: -8 - Math.random() * 16, l: 0, m: 0.35 + Math.random() * 0.3, f }); }
  // Kleiner Zacken-Stern dort, wo etwas trifft
  knall(x, y, r = 11, f = '#fff3b0') { if (!ruhig && this.stern.length < 40) this.stern.push({ x, y, r, f, l: 0, m: 0.2, w: Math.random() * TAU }); }
  splitter(n, art) { if (ruhig) return; const F = SPLITTER[art] || SPLITTER.frei; for (let i = 0; i < 15 && this.scherbe.length < 80; i++) { const w = i / 15 * TAU + Math.random() * 0.4, v = 70 + Math.random() * 130; this.scherbe.push({ x: n.x + Math.cos(w) * n.r * 0.5, y: n.y + Math.sin(w) * n.r * 0.35, vx: Math.cos(w) * v, vy: Math.sin(w) * v * 0.6, h: 8, vh: 120 + Math.random() * 190, w: Math.random() * TAU, d: (Math.random() - 0.5) * 16, r: n.r * (0.1 + Math.random() * 0.13), f: F[i % F.length], k: i % 3, l: 0 }); } }
  // Beim Ziehen spannt sich das eigene Nest, das Ziel reckt sich
  zieh(z) { const von = z && !z.sp ? z.von.join() : '', nach = z && !z.von.includes(z.nach) ? z.nach : null; if (von !== this.zugVon) { if (von) z.von.forEach(i => this.schubs(i, 3.6)); this.zugVon = von; } if (nach !== this.zugNach) { if (nach != null) this.schubs(nach, 3); this.zugNach = nach; } }
  ereignis(e) {
    const g = this.g, n = e.n != null ? g.n[e.n] : null, b = this.b, ich = e.o === 1 && !b.demo; if (e.n != null && !n) return;
    if (e.k === 'los') { if (e.z > 1) { this.schubs(e.n, -4.2 - Math.min(2.4, e.z / 12)); this.wolke(n.x, n.y + n.r * 0.6, n.r * 1.9, 9, '232,212,164'); } }
    if (e.k === 'treffer') { this.schubs(e.n, n.o === e.o ? 0.5 : -0.9); this.blitz[e.n] = Math.min(1, this.blitz[e.n] + 0.45); this.kampf[e.n] = Math.min(1.5, this.kampf[e.n] + 0.34); }
    if (e.k === 'erobert') {
      this.splitter(n, e.alt ? n.artAlt : 'frei'); this.wuchs[e.n] = 0; this.hiss[e.n] = -0.16; this.kampf[e.n] = 0; this.froh[e.n] = 2.2; this.turmZahl[e.n] = n.turm; if (!b.demo) this.strahl.push({ x: n.x, y: n.y, r: n.r, l: 0, m: ich ? 0.8 : 0.5, f: ich ? '255,226,120' : '255,255,255' }); this.schubs(e.n, 2, -0.16); this.blitz[e.n] = 1.1; this.jubel(n, e.o, b.demo ? 4 : ich ? 8 : 4); this.wolke(n.x, n.y, n.r * 2, 9); this.letzt = n;
      if (ich) { this.serie = g.t - this.serieT < SERIENZEIT ? this.serie + 1 : 1; this.serieT = g.t; this.stoss = 0.016 + Math.min(3, this.serie) * 0.006; this.schrift(n.x, n.y - n.r * 1.5, [spr('Erobert!'), spr('Doppelt!'), spr('Dreifach!'), spr('Käfersturm!')][Math.min(3, this.serie - 1)], this.serie > 1 ? '#ffd23f' : '#fff', Math.min(1.5, 1 + (this.serie - 1) * 0.18)); }
      else if (e.alt === 1 && !b.demo) { this.serie = 0; this.schrift(n.x, n.y - n.r * 1.5, spr('Autsch!'), '#ffb4a2'); }
    }
    if (e.k === 'loch') { this.wuchs[e.n] = 0; this.splitter(n, 'kaefer'); this.wolke(n.x, n.y, n.r * 2, 14, '190,160,110'); b.wackel = 0.4; } if (e.k === 'segen' && ich) for (const q of g.n) if (q.o === 1) { this.schubs(q.i, 3); this.froh[q.i] = 1.5; }
    if (e.k === 'turm' || e.k === 'eilbrut' || e.k === 'mut') { this.schubs(e.n, 3.2); if (e.k !== 'turm') this.froh[e.n] = 1.5; else { this.turm[e.n] = 0; this.turmZahl[e.n] = n.turm; this.wolke(b.turmOrt(n).x, b.turmOrt(n).y + 6, 34, 9, '232,212,164'); } }
    if (e.k === 'tot' && !ruhig && this.huepf.length < 80) this.huepf.push({ x: e.x, y: e.y, vx: (Math.random() - 0.5) * 90, vy: (Math.random() - 0.5) * 40, h: 2, vh: 150 + Math.random() * 90, l: 0.25, o: e.o, art: e.art, w: Math.random() * TAU, d: (Math.random() - 0.5) * 18, tot: true });
    if (e.k === 'umbrut') { this.splitter(n, n.artAlt); this.wuchs[e.n] = 0.02; this.froh[e.n] = 1.5; this.schubs(e.n, 0, -0.14); this.blitz[e.n] = 1.2; if (ich) this.jubel(n, e.o, 5); } if (e.k === 'opfer') this.schubs(e.n, -3); if (e.k === 'zucker') setTimeout(() => this.schubs(e.n, -3.4), 480); if (e.k === 'pick') this.schubs(e.n, -6);
    if (e.k === 'ende') { this.sieger = e.o; this.ziel = this.letzt && this.letzt.o === e.o ? this.letzt : g.n.find(k => k.o === e.o) || null; }
  }
  schritt(dt) {
    const g = this.g; if (!dt) return; for (const f of this.feder) if (f.p || f.v) for (let i = 0; i < 3; i++) { const h = dt / 3; f.v += (-300 * f.p - 12 * f.v) * h; f.p += f.v * h; if (Math.abs(f.p) + Math.abs(f.v) < 0.002) f.p = f.v = 0; }
    this.blitz.forEach((x, i) => { if (x) this.blitz[i] = Math.max(0, x - dt * 5); }); this.stoss = Math.max(0, this.stoss - dt * 0.09);
    this.meist = Math.max(this.meist, g.n.filter(n => n.o === 1 && !n.bau && !n.fest).length);
    if (g.fertig && this.ziel && !this.b.demo) { this.q = Math.min(1, this.q + dt / 1.1); if ((this.jubelT -= dt) < 0) { this.jubelT = 0.2; const L = g.n.filter(n => n.o && g.freund(n.o, this.sieger)), n = L[Math.floor(Math.random() * L.length)]; if (n) { this.jubel(n, n.o, 3); this.schubs(n.i, 2.6); } } }
    for (const L of [this.wuchs, this.hiss, this.turm]) for (let i = 0; i < L.length; i++) if (L[i] < 9) L[i] += dt;
    for (const n of g.n) { const i = n.i; this.kampf[i] = Math.max(0, this.kampf[i] - dt * 1.5); this.froh[i] = Math.max(0, this.froh[i] - dt); this.zahlP[i] = Math.max(0, this.zahlP[i] - dt * 4.5); const z = Math.floor(n.z || 0); if (z !== this.zahl[i]) { this.zahlP[i] = Math.max(this.zahlP[i], this.kampf[i] > 0 ? 0.75 : z > this.zahl[i] ? 0.38 : 0.2); this.zahl[i] = z; } n.artAlt = n.artJetzt || n.art; n.artJetzt = n.art; }
    if (!ruhig) {
      // Neue Käfer schieben das Nest an. Wer ankommt, schlüpft hinein oder prallt im Kampf ab
      for (const u of g.u) if (!this.kennt.has(u)) { this.kennt.add(u); const vor = u.d > 0 ? u.s : u.e.len - u.s; if (vor < 24) this.schubs(u.d > 0 ? u.e.a : u.e.b, -0.75); }
      for (const u of this.unterwegs) if (u.tot && (u.d > 0 ? u.s >= u.e.len - 1 : u.s <= 1)) {
        const n = g.n[u.d > 0 ? u.e.b : u.e.a]; if (n.o === u.o && !this.kampf[n.i]) { this.schubs(n.i, 0.6); continue; }
        this.kampfP[n.i] = g.punkt(u.e, u.d > 0 ? Math.max(0, u.e.len - n.r * 0.95) : Math.min(u.e.len, n.r * 0.95)); const x = n.x + (Math.random() - 0.5) * n.r * 0.7, y = n.y - n.r * 0.15 + (Math.random() - 0.5) * n.r * 0.5; if (Math.random() < 0.5) this.knall(x, y, 9 + Math.random() * 7);
        if (Math.random() < 0.4 && this.huepf.length < 60) { const w = Math.random() * TAU; this.huepf.push({ x, y, vx: Math.cos(w) * 120, vy: Math.sin(w) * 70, h: 10, vh: 170 + Math.random() * 90, l: 0.35, o: u.o, art: u.art, w: Math.random() * TAU, d: (Math.random() - 0.5) * 22, tot: true }); }
      }
      this.unterwegs = g.u.slice();
    }
    this.scherbe = this.scherbe.filter(s => (s.l += dt) < 0.95); for (const s of this.scherbe) { s.x += s.vx * dt; s.y += s.vy * dt; s.h += s.vh * dt; s.vh -= 780 * dt; s.w += s.d * dt; if (s.h < 0) { s.h = 0; s.vh *= -0.35; s.vx *= 0.45; s.vy *= 0.45; s.d *= 0.3; } }
    this.stern = this.stern.filter(s => (s.l += dt) < s.m); this.strahl = this.strahl.filter(s => (s.l += dt) < s.m);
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
  unten(c) { for (const p of this.puff) { const q = p.l / p.m; c.fillStyle = `rgba(${p.f},${0.62 * (1 - q)})`; ell(c, p.x, p.y, p.r * (0.6 + q * 1.5), p.r * (0.5 + q * 1.2)); c.fill(); }
    for (const s of this.strahl) { const q = s.l / s.m, R = s.r * (1.5 + 1.5 * Math.min(1, q * 2.4)), v = c.createRadialGradient(0, 0, s.r * 0.6, 0, 0, R); v.addColorStop(0, `rgba(${s.f},${0.85 * (1 - q)})`); v.addColorStop(1, `rgba(${s.f},0)`); c.save(); c.translate(s.x, s.y); c.rotate(q * 0.9); c.fillStyle = v; c.beginPath(); for (let i = 0; i < 12; i++) { const w = i / 12 * TAU, d = i % 2 ? 0.1 : 0.17; c.moveTo(0, 0); c.lineTo(Math.cos(w - d) * R, Math.sin(w - d) * R); c.lineTo(Math.cos(w + d) * R, Math.sin(w + d) * R); } c.fill(); c.restore(); } }
  // Zwei Augen im Eingang. Sie blinzeln, schauen zum Finger oder zum Angriff, erschrecken und lachen. Gezeichnet im Nest, 50 = Radius
  augen(n, t, ui) {
    const E = EINGANG[n.art]; if (!E || !n.o || n.bau || n.fest) return; const c = this.b.c, g = this.g, i = n.i, angst = this.kampf[i] > 0.15, froh = this.froh[i] > 0 || g.fertig && g.freund(n.o, g.fertig.o), aus = g.fertig && !froh, q = (t * 0.9 + i * 1.73) % 4.1, zu = !angst && !froh && !ruhig && (q < 0.13 || q > 0.3 && q < 0.4 && i % 2), z = ui.zug, P = this.kampfP[i];
    let bx = ruhig ? 0 : Math.sin(t * 0.7 + i * 2.1) * 0.8, by = 0; const zu2 = (x, y) => { const dx = x - n.x, dy = y - n.y, l = Math.hypot(dx, dy) || 1; bx = dx / l; by = dy / l; }; if (angst && P) zu2(P.x, P.y); else if (z && n.o === 1 && z.x != null) zu2(z.x, z.y);
    c.save(); c.translate(E[0], E[1]); c.scale(E[2], E[2]); c.lineCap = 'round';
    for (const s of [-1, 1]) { const x = s * 5.6; if (froh || aus) { c.strokeStyle = '#fff8dc'; c.lineWidth = 2.6; c.beginPath(); c.arc(x, froh ? 1.6 : -2, 3.4, froh ? Math.PI * 1.1 : Math.PI * 0.1, froh ? Math.PI * 1.9 : Math.PI * 0.9); c.stroke(); } else if (zu) { c.strokeStyle = '#d9c9a0'; c.lineWidth = 2; linie(c, x - 3, 0, x + 3, 0); } else { c.fillStyle = '#fffdf2'; ell(c, x, 0, angst ? 5.1 : 4.6, angst ? 6.4 : 5.2); c.fill(); c.fillStyle = '#1a0f0a'; const r = angst ? 1.7 : 2.5; ell(c, x + bx * 1.8, by * 2.1, r, r * 1.1); c.fill(); if (!angst) { c.fillStyle = '#fff'; ell(c, x + bx * 1.8 - 0.8, by * 2.1 - 1, 0.8, 0.8); c.fill(); } } } c.restore();
  }
  // Über den Nestern
  oben(c) {
    // Kampfwolke am Rand des Nests, dort wo die Angreifer ankommen
    const t = this.b.t; if (!ruhig) this.kampf.forEach((s, i) => { const P = this.kampfP[i]; if (s < 0.12 || !P) return; const a = Math.min(1, s * 1.4), r = 9 + s * 7; for (let j = 0; j < 6; j++) { const w = j / 6 * TAU + t * 5, d = r * (0.75 + 0.3 * Math.sin(t * 19 + j * 2)); c.fillStyle = `rgba(${j % 2 ? '255,250,232' : '236,222,190'},${0.82 * a})`; ell(c, P.x + Math.cos(w) * d, P.y - 6 + Math.sin(w) * d * 0.75, r * 0.72, r * 0.62); c.fill(); } if (Math.random() < 0.16) this.knall(P.x + (Math.random() - 0.5) * r * 2.6, P.y - 8 + (Math.random() - 0.5) * r * 2, 8 + Math.random() * 7, Math.random() < 0.5 ? '#ffd23f' : '#fff'); });
    for (const s of this.scherbe) { const a = Math.min(1, (0.95 - s.l) * 4); c.globalAlpha = a * 0.3; c.fillStyle = '#10140a'; ell(c, s.x + 2, s.y + 4, s.r, s.r * 0.5); c.fill(); c.globalAlpha = a; c.save(); c.translate(s.x, s.y - s.h); c.rotate(s.w); c.fillStyle = s.f; c.beginPath(); if (s.k === 0) { c.moveTo(-s.r, s.r * 0.5); c.quadraticCurveTo(-s.r * 0.2, -s.r * 1.3, s.r, -s.r * 0.2); c.lineTo(s.r * 0.3, s.r * 0.7); } else if (s.k === 1) c.roundRect(-s.r * 1.2, -s.r * 0.28, s.r * 2.4, s.r * 0.56, s.r * 0.2); else { c.moveTo(-s.r * 0.8, -s.r * 0.5); c.lineTo(s.r * 0.7, -s.r * 0.7); c.lineTo(s.r * 0.4, s.r * 0.8); } c.fill(); c.restore(); } c.globalAlpha = 1;
    for (const s of this.stern) { const q = s.l / s.m, r = s.r * (0.5 + q * 0.9); c.globalAlpha = 1 - q * q; c.save(); c.translate(s.x, s.y); c.rotate(s.w); c.fillStyle = s.f; c.beginPath(); for (let i = 0; i < 12; i++) { const w = i / 12 * TAU, k = i % 2 ? r * 0.42 : r; c.lineTo(Math.cos(w) * k, Math.sin(w) * k); } c.fill(); c.restore(); } c.globalAlpha = 1;
    for (const h of this.huepf) if (h.l > 0) { const q = krabbler(h.art, h.o, Math.floor(h.l * 14) % 6, this.g.volk[h.o]?.skin), k = KGR[h.art] / KS * (1 + h.h / 260); c.globalAlpha = Math.min(1, (1.15 - h.l) * 4); c.fillStyle = 'rgba(16,20,8,.25)'; ell(c, h.x + 3, h.y + 5, 10 - Math.min(5, h.h / 16), 5 - Math.min(2.5, h.h / 32)); c.fill(); c.save(); c.translate(h.x, h.y - h.h); c.rotate(h.w); c.scale(k, h.tot ? -k : k); c.drawImage(q, -q.width / 2, -q.height / 2); c.restore(); } c.globalAlpha = 1;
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
