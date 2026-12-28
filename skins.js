/* ===== Skins: reine Optik über den Käfern aus render.js =====
   Regel: Die Volksfarbe muss immer erkennbar bleiben. Verdeckt ein Skin den Körper, bekommt er in SKINS (fortschritt.js) rand: true und damit einen Rand in der Volksfarbe.
   Jeder Eintrag in SKINMAL bekommt c (Käfer schaut nach rechts, Ursprung in der Mitte), die Körperteile K, die Volksfarbe f und die Beinphase ph. Zeichnen im Rumpf mit clip, Hüte ohne. */
// Körperteile je Art: [x, y, Breite, Höhe], zuerst der grösste Teil, zuletzt der Kopf
const KOERPER = {
  ameise: [[-9, 0, 6, 4.6], [0.4, 0, 4.3, 2.7], [7, 0, 3.7, 3.4]],
  wanze: [[-1.8, 0, 11, 6.4], [4.6, 0, 4, 5], [9.6, 0, 3, 2.7]],
  hopser: [[-6.5, 0, 11.5, 5], [5.4, 0, 4.4, 5], [10.8, 0, 4, 4.2]],
  kaefer: [[-4.4, 0, 11.4, 9.1], [7, 0, 4.6, 7.4], [12.2, 0, 4.2, 4]]
};
// Eigene Körperfarben: a Körper, d dunkel, h hell, bein Beine
const SKINFARBE = {
  tiger: f => ({ ...f, bein: '#20130a' }), ritter: f => ({ a: '#c3ccd6', d: '#6d7a88', h: '#fff', bein: '#4a5563' }),
  skelett: () => ({ a: '#1b1922', d: '#0d0c12', h: '#4a4658', bein: '#efeadb' }), eis: () => ({ a: '#9adfff', d: '#3f97d8', h: '#eefaff', bein: '#6cc3ee' }),
  neon: f => ({ a: '#141a2c', d: '#0a0e1a', h: '#26304e', bein: f.h }), lava: () => ({ a: '#33201d', d: '#170c0b', h: '#6b3a2c', bein: '#ff7a1f' }),
  galaxie: () => ({ a: '#2a1a66', d: '#120b38', h: '#8d6bff', bein: '#9d84ff' }), midas: () => ({ a: '#ffc928', d: '#b9780a', h: '#fff6c9', bein: '#a8690a' }),
  pirat: f => ({ ...f, bein: '#23202a' }), feuerwerk: f => ({ a: '#1a1640', d: '#0d0b26', h: '#4a43a0', bein: f.h }), narr: f => ({ ...f, bein: '#3a1a5c' }), bluete: () => ({ a: '#6b4436', d: '#472b22', h: '#a87762', bein: '#5a382c' }), zucker: f => ({ ...f, bein: '#8a3f63' })
};
const rumpf = (c, K, malen, m = 0.96) => { c.save(); c.beginPath(); for (const [x, y, a, b] of K) { c.moveTo(x + a * m, y); c.ellipse(x, y, a * m, b * m, 0, 0, TAU); } c.clip(); malen(); c.restore(); };
const glut = (c, f, b) => { c.shadowColor = f; c.shadowBlur = b; };
const SKINMAL = {
  punkte(c, K) {
    const [x, , a, b] = K[0], [kx, , ka, kb] = K[2]; c.fillStyle = '#1d1216'; rumpf(c, K, () => { ell(c, kx + 1, 0, ka, kb); c.fill(); c.lineWidth = 0.9; c.strokeStyle = '#1d1216'; linie(c, x - a, 0, x + a, 0); for (const [u, v, r] of [[0.45, 0.5, 0.2], [0.45, -0.5, 0.2], [-0.15, 0.58, 0.23], [-0.15, -0.58, 0.23], [-0.68, 0.34, 0.17], [-0.68, -0.34, 0.17]]) { ell(c, x + u * a, v * b, r * a * 0.8, r * b * 1.15); c.fill(); } });
    c.fillStyle = '#fff'; for (const s of [-1, 1]) { ell(c, kx + ka * 0.35, s * kb * 0.6, 1, 1); c.fill(); }
  },
  tiger(c, K, f) {
    const [x, , a, b] = K[0], [tx, , ta, tb] = K[1]; rumpf(c, K, () => { c.fillStyle = f.h; ell(c, x, 0, a, b * 0.32); c.fill(); c.fillStyle = '#20130a'; const streif = (sx, h, d) => { for (const s of [-1, 1]) { c.beginPath(); c.moveTo(sx - d, s * h); c.quadraticCurveTo(sx + d * 0.4, s * h * 0.55, sx + d * 0.6, s * h * 0.12); c.quadraticCurveTo(sx + d * 1.4, s * h * 0.55, sx + d, s * h); c.fill(); } }; for (let i = 0; i < 5; i++) streif(x - a * 0.75 + i * a * 0.36, b * 1.1, a * 0.11); streif(tx, tb * 1.1, ta * 0.2); });
  },
  blatt(c, K, f, ph) {
    const w = Math.sin(ph) * 0.05; c.save(); c.translate(K[0][0] + K[0][2] * 0.35, 0); c.rotate(-0.35 + w); c.fillStyle = 'rgba(20,40,10,.35)'; c.beginPath(); c.moveTo(-14, 1.5); c.quadraticCurveTo(-3, -9, 12, 1.5); c.quadraticCurveTo(-3, 11, -14, 1.5); c.fill();
    c.fillStyle = '#4f9a34'; c.beginPath(); c.moveTo(-14, 0); c.quadraticCurveTo(-3, -11, 12, 0); c.quadraticCurveTo(-3, 9, -14, 0); c.fill(); c.fillStyle = '#86cf52'; c.beginPath(); c.moveTo(-14, 0); c.quadraticCurveTo(-3, -11, 12, 0); c.fill(); c.strokeStyle = '#dff2a8'; c.lineWidth = 0.9; linie(c, -14, 0, 12, 0); c.lineWidth = 0.6; for (const q of [-8, -3, 2]) { linie(c, q, 0, q + 3, -3.2); linie(c, q, 0, q + 3, 2.8); } c.restore();
  },
  zucker(c, K) {
    const [x, , a, b] = K[0], [kx, , ka, kb] = K[2]; c.fillStyle = 'rgba(120,40,80,.35)'; c.beginPath(); for (let i = 0; i <= 40; i++) { const w = i / 40 * TAU, r = 0.74 + 0.11 * Math.sin(w * 7); c.lineTo(x + Math.cos(w) * a * r + 0.4, Math.sin(w) * b * r + 0.7); } c.fill(); c.fillStyle = '#fff4fa'; c.beginPath(); for (let i = 0; i <= 40; i++) { const w = i / 40 * TAU, r = 0.74 + 0.11 * Math.sin(w * 7); c.lineTo(x + Math.cos(w) * a * r, Math.sin(w) * b * r); } c.fill();
    c.lineWidth = 1.15; c.lineCap = 'round'; [['#ff4f9a', -0.4, -0.3, 0.6], ['#35b8ff', 0.1, -0.42, 2], ['#ffc21f', 0.42, 0.05, 1], ['#58c94a', -0.05, 0.12, 2.6], ['#a45bff', -0.42, 0.3, 0.2], ['#ff7a3d', 0.22, 0.42, 1.6]].forEach(([q, u, v, w]) => { c.strokeStyle = q; const X = x + u * a, Y = v * b; linie(c, X - Math.cos(w), Y - Math.sin(w), X + Math.cos(w), Y + Math.sin(w)); });
    c.fillStyle = '#e3174a'; ell(c, kx - ka * 0.1, 0, 2.5, 2.5); c.fill(); c.fillStyle = '#fff'; ell(c, kx - ka * 0.1 + 0.6, -0.9, 0.8, 0.6); c.fill();
  },
  ritter(c, K, f) {
    const [x, , a, b] = K[0], [tx, , ta, tb] = K[1], [kx, , ka, kb] = K[2]; rumpf(c, K, () => { const g = c.createLinearGradient(0, -b, 0, b); g.addColorStop(0, '#fbfdff'); g.addColorStop(0.45, '#b4bfca'); g.addColorStop(1, '#6d7a88'); c.fillStyle = g; c.fillRect(x - a, -b - 2, a * 2 + 30, b * 2 + 4); c.strokeStyle = '#56626f'; c.lineWidth = 0.8; for (let i = 1; i < 4; i++) { c.beginPath(); c.ellipse(x - a + i * a * 0.5, 0, a * 0.2, b, 0, -Math.PI / 2, Math.PI / 2); c.stroke(); } c.fillStyle = f.a; c.fillRect(x - a, -b * 0.24, a * 2, b * 0.48); c.fillRect(tx - ta * 0.3, -tb, ta * 0.6, tb * 2); });
    c.fillStyle = '#98a4b1'; ell(c, kx, 0, ka * 1.12, kb * 1.12); c.fill(); c.fillStyle = '#e9eff5'; ell(c, kx - 0.4, -0.7, ka * 0.8, kb * 0.7); c.fill(); c.strokeStyle = '#1c232b'; c.lineWidth = 1.1; c.beginPath(); c.arc(kx - ka * 0.35, 0, ka, -0.75, 0.75); c.stroke(); c.strokeStyle = f.d; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(kx, 0); c.quadraticCurveTo(kx - 5, -2.4, kx - 9.5, 0.6); c.stroke(); c.strokeStyle = f.a; c.lineWidth = 1.9; c.stroke();
  },
  pirat(c, K) {
    const [x, , a, b] = K[0], [kx, , ka, kb] = K[2]; rumpf(c, [K[0]], () => { c.fillStyle = '#fff7ea'; for (let i = 0; i < 5; i++) c.fillRect(x - a + i * a * 0.44, -b, a * 0.2, b * 2); }); const h = Math.max(4.6, kb * 1.35), X = kx - 1.2; c.fillStyle = '#17141d'; c.beginPath(); c.moveTo(X + h * 0.95, 0); c.quadraticCurveTo(X + h * 0.2, -h * 0.75, X - h * 0.75, -h * 1.25); c.quadraticCurveTo(X - h * 0.45, 0, X - h * 0.75, h * 1.25); c.quadraticCurveTo(X + h * 0.2, h * 0.75, X + h * 0.95, 0); c.fill(); c.strokeStyle = '#ffd23f'; c.lineWidth = 0.8; c.stroke(); c.fillStyle = '#fff'; ell(c, X, 0, 1.7, 1.9); c.fill(); c.fillRect(X + 1, -0.9, 1.4, 1.8); c.fillStyle = '#17141d'; for (const s of [-1, 1]) { ell(c, X + 0.3, s * 0.8, 0.5, 0.5); c.fill(); }
  },
  skelett(c, K) {
    const [x, , a, b] = K[0], [tx, , ta, tb] = K[1], [kx, , ka, kb] = K[2]; c.lineCap = 'round'; c.strokeStyle = '#f3efe2'; c.lineWidth = 1.5; linie(c, x - a * 0.85, 0, tx + ta, 0); c.lineWidth = 1.2; for (let i = 0; i < 4; i++) { const X = x - a * 0.6 + i * a * 0.38, h = b * 0.78 * Math.sqrt(1 - ((X - x) / a) ** 2); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(X, 0); c.quadraticCurveTo(X + 1.6, s * h * 0.7, X - 0.8, s * h); c.stroke(); } } for (const s of [-1, 1]) linie(c, tx, 0, tx - 0.6, s * tb * 0.65);
    const r = Math.max(3, kb * 0.95); c.fillStyle = '#fbf8ee'; ell(c, kx - 0.4, 0, r, r); c.fill(); c.beginPath(); c.roundRect(kx + r * 0.35, -r * 0.55, r * 0.85, r * 1.1, 0.7); c.fill(); c.fillStyle = '#17141d'; for (const s of [-1, 1]) { ell(c, kx + r * 0.15, s * r * 0.45, r * 0.32, r * 0.28); c.fill(); }
  },
  eis(c, K) {
    const [x, , a, b] = K[0], [kx, , ka, kb] = K[2]; rumpf(c, K, () => { c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.moveTo(x - a, -b); c.lineTo(x + a * 0.2, -b); c.lineTo(x - a * 0.35, b * 0.2); c.fill(); c.fillStyle = 'rgba(40,120,200,.35)'; c.beginPath(); c.moveTo(x + a, b); c.lineTo(x - a * 0.2, b); c.lineTo(x + a * 0.3, -b * 0.1); c.fill(); });
    for (const [u, v, l, w] of [[-0.55, -0.25, 1, -2.5], [-0.55, 0.3, 0.9, 2.5], [-0.05, -0.1, 1.25, -2.95], [0.4, 0.2, 0.9, 2.8]]) { c.save(); c.translate(x + u * a, v * b); c.rotate(w); const L = l * b * 1.25, B = b * 0.27; c.fillStyle = '#4aa8e6'; c.beginPath(); c.moveTo(0, -B); c.lineTo(L * 0.7, -B); c.lineTo(L, 0); c.lineTo(L * 0.7, B); c.lineTo(0, B); c.fill(); c.fillStyle = '#eefaff'; c.beginPath(); c.moveTo(0, -B); c.lineTo(L * 0.7, -B); c.lineTo(L, 0); c.lineTo(0, 0.1); c.fill(); c.restore(); }
    c.strokeStyle = '#fff'; c.lineWidth = 0.8; for (let i = 0; i < 3; i++) { const w = i * Math.PI / 3; linie(c, kx - Math.cos(w) * kb * 0.8, -Math.sin(w) * kb * 0.8, kx + Math.cos(w) * kb * 0.8, Math.sin(w) * kb * 0.8); }
  },
  neon(c, K, f, ph) {
    const [x, , a, b] = K[0], [tx, , ta, tb] = K[1], [kx, , ka, kb] = K[2]; glut(c, f.a, 7); c.strokeStyle = f.a; c.lineWidth = 1.5; for (const [X, , A, B] of K) { ell(c, X, 0, A * 0.86, B * 0.84); c.stroke(); } glut(c, f.h, 4); c.strokeStyle = f.h; c.lineWidth = 0.8; ell(c, x, 0, a * 0.86, b * 0.84); c.stroke(); linie(c, x - a * 0.6, 0, x - a * 0.1, 0, x + a * 0.25, -b * 0.45); linie(c, x - a * 0.1, 0, x + a * 0.25, b * 0.45); glut(c, '#ff6bf0', 5); c.fillStyle = '#ffc4fa'; for (const [X, Y] of [[x - a * 0.6, 0], [x + a * 0.25, -b * 0.45], [x + a * 0.25, b * 0.45]]) { const r = 1 + 0.25 * Math.sin(ph); ell(c, X, Y, r, r); c.fill(); } c.shadowBlur = 0; c.fillStyle = '#7dfcff'; c.beginPath(); c.roundRect(kx + ka * 0.05, -kb * 0.7, ka * 0.45, kb * 1.4, 1); c.fill();
  },
  lava(c, K, f, ph) {
    const [x, , a, b] = K[0], [tx, , ta, tb] = K[1], [kx, , ka, kb] = K[2]; rumpf(c, K, () => { const riss = () => { linie(c, x - a, b * 0.15, x - a * 0.5, -b * 0.2, x - a * 0.15, b * 0.2, x + a * 0.3, -b * 0.12, x + a, b * 0.1); linie(c, x - a * 0.5, -b * 0.2, x - a * 0.62, -b); linie(c, x - a * 0.15, b * 0.2, x - a * 0.28, b); linie(c, x + a * 0.3, -b * 0.12, x + a * 0.16, -b); linie(c, x + a * 0.3, -b * 0.12, x + a * 0.55, b); linie(c, tx - ta * 0.2, -tb, tx + ta * 0.2, 0, tx - ta * 0.1, tb); }; c.lineCap = c.lineJoin = 'round'; glut(c, '#ff5a1f', 7); c.strokeStyle = '#ff5a1f'; c.lineWidth = 2.4; riss(); c.shadowBlur = 0; c.strokeStyle = '#ffb12e'; c.lineWidth = 1.35; riss(); c.strokeStyle = '#fff3a8'; c.lineWidth = 0.55 + 0.15 * Math.sin(ph); riss(); });
    glut(c, '#ff5a1f', 5); c.fillStyle = '#ffd23f'; for (const s of [-1, 1]) { ell(c, kx + ka * 0.35, s * kb * 0.5, 1.15, 0.95); c.fill(); } c.shadowBlur = 0;
  },
  galaxie(c, K, f, ph) {
    const [x, , a, b] = K[0], [kx, , ka, kb] = K[2]; rumpf(c, K, () => { const g = c.createRadialGradient(x - a * 0.2, -b * 0.2, 0.5, x, 0, a * 1.15); g.addColorStop(0, '#ffe3fb'); g.addColorStop(0.18, '#ff7bd5'); g.addColorStop(0.45, '#7a3df0'); g.addColorStop(0.8, '#2b1a86'); g.addColorStop(1, '#120b38'); c.fillStyle = g; c.fillRect(x - a, -b, a * 2, b * 2); c.strokeStyle = 'rgba(190,225,255,.75)'; c.lineWidth = 0.9; for (const q of [0, Math.PI]) { c.beginPath(); for (let i = 0; i < 16; i++) { const w = q + i * 0.24, r = 0.12 + i * 0.055; c.lineTo(x - a * 0.2 + Math.cos(w) * r * a, -b * 0.2 + Math.sin(w) * r * b); } c.stroke(); } const R = rng(11); c.fillStyle = '#fff'; for (let i = 0; i < 26; i++) { const X = x - a + R() * (kx + ka - x + a), Y = (R() * 2 - 1) * b, r = 0.25 + R() * 0.4; ell(c, X, Y, r, r); c.fill(); } });
    c.strokeStyle = '#fff'; c.lineWidth = 0.55; for (const [X, Y, r] of [[x + a * 0.5, -b * 0.35, 2 + 0.6 * Math.sin(ph)], [x - a * 0.55, b * 0.42, 1.7 - 0.5 * Math.sin(ph)]]) { linie(c, X - r, Y, X + r, Y); linie(c, X, Y - r, X, Y + r); } glut(c, '#8fd6ff', 4); c.fillStyle = '#d6f1ff'; for (const s of [-1, 1]) { ell(c, kx + ka * 0.35, s * kb * 0.5, 1, 0.9); c.fill(); } c.shadowBlur = 0;
  },
  // Skins des Monats
  feuerwerk(c, K, f, ph) {
    const [x, , a, b] = K[0], [tx, , ta, tb] = K[1], [kx, , ka, kb] = K[2], stern = (X, Y, r, q, n, d) => { glut(c, q, 4); c.strokeStyle = q; c.lineWidth = 0.75; c.lineCap = 'round'; for (let i = 0; i < n; i++) { const w = i / n * TAU + d; linie(c, X + Math.cos(w) * r * 0.28, Y + Math.sin(w) * r * 0.28, X + Math.cos(w) * r * 0.75, Y + Math.sin(w) * r * 0.75); c.fillStyle = q; ell(c, X + Math.cos(w) * r, Y + Math.sin(w) * r, 0.5, 0.5); c.fill(); } c.shadowBlur = 0; c.fillStyle = '#fff'; ell(c, X, Y, 0.7, 0.7); c.fill(); };
    rumpf(c, K, () => { stern(x + a * 0.3, -b * 0.12, b * (0.78 + 0.08 * Math.sin(ph)), '#ffd23f', 10, 0); stern(x - a * 0.5, b * 0.24, b * (0.58 - 0.07 * Math.sin(ph)), '#ff4f7a', 8, 0.3); stern(x - a * 0.42, -b * 0.6, b * 0.32, '#6fd6ff', 7, 0.1); stern(x + a * 0.22, b * 0.76, b * 0.3, '#9dff7a', 7, 0.2); stern(tx, 0, tb * 0.7, '#6fd6ff', 7, 0.2); });
    c.fillStyle = '#ffd23f'; for (const s of [-1, 1]) { ell(c, kx + ka * 0.35, s * kb * 0.5, 1.05, 0.95); c.fill(); }
  },
  narr(c, K, f) {
    const [x, , a, b] = K[0], [kx, , ka, kb] = K[2], F = ['#ffd23f', f.a, '#8a3df0', f.a]; rumpf(c, [K[0]], () => { const s = a * 0.42, h = b * 0.62; let n = 0; for (let i = -3; i < 4; i++) for (let j = -2; j < 3; j++) { c.fillStyle = F[(n++ + j + 8) % 4]; const X = x + i * s, Y = j * h + (i & 1 ? h / 2 : 0); c.beginPath(); c.moveTo(X - s, Y); c.lineTo(X, Y - h / 2); c.lineTo(X + s, Y); c.lineTo(X, Y + h / 2); c.fill(); } c.strokeStyle = 'rgba(40,14,70,.55)'; c.lineWidth = 0.5; linie(c, x - a, 0, x + a, 0); c.fillStyle = 'rgba(255,255,255,.4)'; ell(c, x - a * 0.1, -b * 0.55, a * 0.5, b * 0.13, -0.05); c.fill(); });
    const r = Math.max(3.4, kb); for (const s of [-1, 1]) { c.fillStyle = s < 0 ? '#8a3df0' : '#ffd23f'; c.beginPath(); c.moveTo(kx - r * 0.1, s * r * 0.1); c.quadraticCurveTo(kx - r * 0.4, s * r * 1.5, kx - r * 1.7, s * r * 1.75); c.quadraticCurveTo(kx - r * 1.5, s * r * 0.7, kx - r * 0.9, 0); c.fill(); c.fillStyle = '#fff3b0'; ell(c, kx - r * 1.7, s * r * 1.75, 1.15, 1.15); c.fill(); }
    c.fillStyle = '#fff'; c.beginPath(); c.ellipse(kx + r * 0.35, 0, r * 0.5, r * 1.02, 0, 0, TAU); c.fill(); c.fillStyle = '#2a0f45'; for (const s of [-1, 1]) { ell(c, kx + r * 0.42, s * r * 0.46, r * 0.2, r * 0.27, s * 0.4); c.fill(); }
  },
  bluete(c, K, f, ph) {
    const [x, , a, b] = K[0], [tx] = K[1], [kx, , ka, kb] = K[2], blume = (X, Y, r, d) => { for (let i = 0; i < 5; i++) { const w = i / 5 * TAU + d; c.fillStyle = i % 2 ? '#ffc4dc' : '#ffe3ee'; ell(c, X + Math.cos(w) * r * 0.58, Y + Math.sin(w) * r * 0.58, r * 0.5, r * 0.36, w); c.fill(); } c.fillStyle = '#e8487f'; ell(c, X, Y, r * 0.24, r * 0.24); c.fill(); c.fillStyle = '#ffe27a'; ell(c, X, Y, r * 0.11, r * 0.11); c.fill(); };
    c.strokeStyle = '#7fb65a'; c.lineWidth = 1; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - a * 0.8, b * 0.2); c.quadraticCurveTo(x, -b * 0.6, tx, 0); c.stroke(); const s = b * (0.62 + 0.03 * Math.sin(ph)); blume(x + a * 0.32, -b * 0.3, s, 0.2); blume(x - a * 0.42, b * 0.12, s * 1.1, 0.8); blume(x + a * 0.18, b * 0.56, s * 0.72, 0.5); blume(x - a * 0.36, -b * 0.66, s * 0.6, 1.1); blume(kx - ka * 0.25, 0, Math.max(3, kb * 0.95), 0.3);
    c.fillStyle = '#fff'; for (const q of [-1, 1]) { ell(c, kx + ka * 0.62, q * kb * 0.55, 0.9, 0.9); c.fill(); }
  },
  midas(c, K, f, ph) {
    const [x, , a, b] = K[0], [kx, , ka, kb] = K[2]; rumpf(c, K, () => { const g = c.createLinearGradient(x - a, -b, x + a, b); g.addColorStop(0, '#fff6c9'); g.addColorStop(0.35, '#ffd23f'); g.addColorStop(0.6, '#f0a818'); g.addColorStop(1, '#a8690a'); c.fillStyle = g; c.fillRect(x - a, -b, 40, b * 2); c.strokeStyle = '#a8690a'; c.lineWidth = 0.8; linie(c, x - a, 0, x + a, 0); c.fillStyle = 'rgba(255,255,255,.75)'; c.save(); c.translate(x + a * (-0.35 + 0.1 * Math.sin(ph)), 0); c.rotate(0.45); c.fillRect(-a * 0.09, -b * 2, a * 0.18, b * 4); c.restore(); });
    const r = Math.max(4.3, kb * 1.25), X = kx - 0.6; c.fillStyle = '#8a5205'; c.beginPath(); for (let i = 0; i < 16; i++) { const w = i / 16 * TAU, q = i % 2 ? r * 0.72 : r * 1.12; c.lineTo(X + Math.cos(w) * q, Math.sin(w) * q); } c.fill(); c.fillStyle = '#ffe15a'; c.beginPath(); for (let i = 0; i < 16; i++) { const w = i / 16 * TAU, q = i % 2 ? r * 0.6 : r; c.lineTo(X + Math.cos(w) * q, Math.sin(w) * q); } c.fill(); c.fillStyle = f.d; ell(c, X, 0, r * 0.5, r * 0.5); c.fill(); c.fillStyle = f.a; ell(c, X - 0.2, -0.2, r * 0.38, r * 0.38); c.fill(); c.fillStyle = '#fff'; ell(c, X - 0.7, -0.8, 0.65, 0.45); c.fill();
  }
};
const RAND = 2.2; // Breite des Randes in der Volksfarbe
const roh = (art, o, ph, skin, s) => { const q = neu(52 * s, 40 * s), c = q.getContext('2d'); c.scale(s, s); c.translate(26, 20); malKrabbler(c, art, o, ph, skin ? { ...FARBE[o], ...SKINFARBE[skin]?.(FARBE[o]) } : FARBE[o]); if (skin) { c.save(); SKINMAL[skin](c, KOERPER[art], FARBE[o], ph); c.restore(); } return q; };
// Fertiges Bild eines Käfers, 52 × 40 Einheiten gross, s Bildpunkte pro Einheit
function skinBild(art, o, ph, skin, s) {
  skin = skinOk(skin); const b = roh(art, o, ph, skin, s); if (!skin || !SKINS[skin].rand) return b;
  const f = FARBE[o], m = neu(b.width, b.height), k = m.getContext('2d'); k.drawImage(b, 0, 0); k.globalCompositeOperation = 'source-in'; k.fillStyle = f.a; k.fillRect(0, 0, m.width, m.height);
  const z = neu(b.width, b.height), c = z.getContext('2d'); if (SKINS[skin].glut) { c.shadowColor = f.a; c.shadowBlur = 4 * s; } for (let i = 0; i < 12; i++) c.drawImage(m, Math.cos(i / 12 * TAU) * RAND * 0.62 * s, Math.sin(i / 12 * TAU) * RAND * 0.62 * s); c.shadowBlur = 0; c.drawImage(b, 0, 0); return z;
}
// Nestkranz: jeder dritte Stein in den Farben des Skins, dazu funkelnde Ecken bei den seltenen
function malNestSkin(c, r, skin) {
  const s = SKINS[skinOk(skin)]; if (!s) return; c.save(); c.scale(r / 50, r / 50); for (let i = 0; i < 21; i += 3) { const w = i / 21 * TAU + 0.15, x = Math.cos(w) * 57, y = Math.sin(w) * 43 + 7; if (s.glut) glut(c, s.stein[0], 16); c.fillStyle = s.stein[0]; if (s.art < 2) { ell(c, x, y, 9.5, 7, w); c.fill(); } else { c.beginPath(); c.moveTo(x, y - 17); c.lineTo(x + 8, y + 1); c.lineTo(x, y + 7); c.lineTo(x - 8, y + 1); c.fill(); } c.shadowBlur = 0; c.fillStyle = s.stein[1]; if (s.art < 2) { ell(c, x - 2, y - 2, 4, 2.4, w); c.fill(); } else { c.beginPath(); c.moveTo(x, y - 14); c.lineTo(x, y + 4); c.lineTo(x - 6, y); c.fill(); } } c.restore();
}
