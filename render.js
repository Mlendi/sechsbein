/* ===== Grafik: alles per Code gezeichnet, Licht kommt von links oben ===== */
const FARBE = [
  { a: '#b9a98a', d: '#6f6048', h: '#efe6cf', name: spr('Frei') },
  { a: '#17b3a4', d: '#07605a', h: '#9bf5e6', name: spr('Du') },
  { a: '#e54b34', d: '#86200f', h: '#ffb4a2', name: spr('Rot') },
  { a: '#9b5fe6', d: '#4f2b92', h: '#dfc7ff', name: spr('Violett') },
  { a: '#f2a516', d: '#8f5703', h: '#ffe5a1', name: spr('Gelb') },
  { a: '#3f82ea', d: '#173f8c', h: '#bcd8ff', name: spr('Blau') },
  { a: '#ee5fae', d: '#8e1f60', h: '#ffcbe6', name: spr('Pink') }
];
['', spr('Türkis'), spr('Rot'), spr('Violett'), spr('Gelb'), spr('Blau'), spr('Pink')].forEach((n, i) => { FARBE[i].farbe = n; });
// Mehrspieler: Das eigene Volk ist auf jedem Gerät die Nummer 1, bekommt aber die Farbe, die es bei allen hat
const FARBE0 = [...FARBE]; let farbeIch = 1;
function farbenFuer(ich) { if (ich === farbeIch) return; farbeIch = ich; FARBE0.forEach((f, i) => { FARBE[i] = f; }); FARBE[1] = FARBE0[ich]; FARBE[ich] = FARBE0[1]; kCache.clear(); nCache.clear(); }
const LAND = {
  wiese: { g1: '#8fb544', g2: '#5f8f33', g3: '#3f6e2a', halm: ['#a9cc58', '#6d9c38', '#4a7a2d', '#c3dc77'], weg: '#dcbf85', wegd: '#9c7a45', wegh: '#f0dcae', deko: ['gaense', 'klee', 'loewenzahn', 'stein', 'klee', 'gaense', 'erdbeere', 'farn'], licht: 'rgba(255,244,180,.20)', schatten: 'rgba(24,58,20,.16)' },
  wald: { g1: '#8a8a45', g2: '#66652f', g3: '#434a26', halm: ['#9da24f', '#6f7634', '#525a2a', '#b3a65a'], weg: '#cfa873', wegd: '#7b5a35', wegh: '#e8cb9c', deko: ['blatt', 'pilz', 'blatt', 'eichel', 'zweig', 'farn', 'blatt', 'stein'], licht: 'rgba(255,226,150,.20)', schatten: 'rgba(40,32,10,.20)' },
  daemmer: { g1: '#3f6a78', g2: '#2b4c63', g3: '#1d3450', halm: ['#5a8b8c', '#3a6a74', '#2a4f64', '#79a99a'], weg: '#a99cbf', wegd: '#4d4872', wegh: '#cdc2dc', deko: ['glockenblume', 'farn', 'pilz', 'stein', 'klee', 'glockenblume', 'farn'], licht: 'rgba(170,200,255,.10)', schatten: 'rgba(8,14,44,.24)', nacht: true },
  regen: { g1: '#6ba06a', g2: '#457d59', g3: '#2d5a48', halm: ['#8bbd7b', '#558f62', '#386d52', '#a7cf93'], weg: '#b79c74', wegd: '#67533a', wegh: '#d6c09a', deko: ['farn', 'klee', 'pfuetze', 'stein', 'schachtel', 'farn', 'gaense', 'pfuetze'], licht: 'rgba(210,235,255,.10)', schatten: 'rgba(14,40,44,.20)' },
  glut: { g1: '#d08a45', g2: '#a85f34', g3: '#763a2b', halm: ['#e6ad5c', '#bd7a3a', '#8f4f30', '#f2c777'], weg: '#f0cd92', wegd: '#8d5230', wegh: '#ffe8bd', deko: ['blatt', 'stein', 'mohn', 'zweig', 'mohn', 'eichel', 'blatt', 'stein'], licht: 'rgba(255,214,130,.24)', schatten: 'rgba(84,20,20,.18)' }
};
const TAU = Math.PI * 2;
const ruhig = matchMedia('(prefers-reduced-motion:reduce)').matches;
const neu = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
const ell = (c, x, y, a, b, w = 0) => { c.beginPath(); c.ellipse(x, y, a, b, w, 0, TAU); };
const linie = (c, ...p) => { c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); };

/* ---------- Käfer ---------- */
function malBein(c, art, ph, dick, spann, xs) {
  c.lineWidth = dick; c.lineCap = 'round'; c.lineJoin = 'round';
  xs.forEach((x, i) => { for (const s of [-1, 1]) { const p = Math.sin(ph + i * 2.1 + (s > 0 ? Math.PI : 0)) * 2.4, vor = (i - 1) * -3.6; linie(c, x, s * 2, x + vor * 0.5 + p * 0.4, s * (spann * 0.62), x + vor + p, s * spann); } });
}
function malKrabbler(c, art, o, ph, f = FARBE[o]) {
  c.save();
  if (art === 'ameise') {
    c.strokeStyle = f.bein || '#2a1712'; malBein(c, art, ph, 1.25, 8.6, [3, 0.4, -2.2]);
    c.lineWidth = 1; for (const s of [-1, 1]) { linie(c, 8.6, s * 1.6, 11.4, s * 4.4, 14.6, s * 3.7 + Math.sin(ph) * 0.7); }
    c.fillStyle = f.d; ell(c, 0.4, 0, 4.3, 2.7); c.fill(); ell(c, -3.7, 0, 1.6, 1.5); c.fill();
    c.fillStyle = f.a; ell(c, -9, 0, 6, 4.6); c.fill(); c.fillStyle = f.d; for (const x of [-7.6, -10.4]) { c.fillRect(x, -4.1, 0.9, 8.2); }
    c.fillStyle = f.a; ell(c, 7, 0, 3.7, 3.4); c.fill();
    c.fillStyle = '#1b0f0c'; ell(c, 8, -2.1, 0.9, 1); c.fill(); ell(c, 8, 2.1, 0.9, 1); c.fill();
    c.fillStyle = 'rgba(255,255,255,.55)'; ell(c, -9.6, -1.9, 2.8, 1.1, -0.2); c.fill(); ell(c, 6.4, -1.4, 1.2, 0.7); c.fill();
  } else if (art === 'hopser') {
    c.strokeStyle = f.bein || '#1f3315'; c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = 1.5; for (const s of [-1, 1]) { linie(c, 5, s * 2, 8 + Math.sin(ph) * 2, s * 8); linie(c, 0, s * 2, 1 - Math.sin(ph) * 2, s * 8.5); c.lineWidth = 3; linie(c, -4, s * 3, 1, s * 10.5); c.lineWidth = 1.7; linie(c, 1, s * 10.5, -13, s * 12); c.lineWidth = 1.5; }
    c.lineWidth = 1; for (const s of [-1, 1]) linie(c, 12, s * 1.5, 19, s * 6, 22, s * 5 + Math.sin(ph));
    c.fillStyle = f.d; ell(c, -5, 0, 13, 4.6); c.fill(); c.fillStyle = f.a; c.beginPath(); c.moveTo(5, -4.6); c.quadraticCurveTo(-8, -7, -19, 0); c.quadraticCurveTo(-8, 7, 5, 4.6); c.fill(); c.strokeStyle = f.d; c.lineWidth = 1; linie(c, 5, 0, -18, 0);
    c.fillStyle = f.d; ell(c, 5.4, 0, 4.4, 5); c.fill(); c.fillStyle = f.a; ell(c, 10.8, 0, 4, 4.2); c.fill(); c.fillStyle = '#16210f'; ell(c, 11.6, -3.2, 1.7, 1.5); c.fill(); ell(c, 11.6, 3.2, 1.7, 1.5); c.fill(); c.fillStyle = 'rgba(255,255,255,.5)'; ell(c, -4, -2.6, 6, 1, -0.05); c.fill();
  } else if (art === 'wanze') {
    c.strokeStyle = f.bein || '#20120f'; malBein(c, art, ph, 1.5, 9.6, [4, 0, -4]);
    c.lineWidth = 1.2; for (const s of [-1, 1]) linie(c, 10.5, s * 1.4, 14.4, s * 4.6, 17, s * 4.2 + Math.sin(ph) * 0.6);
    c.fillStyle = '#20120f'; ell(c, 9.6, 0, 3, 2.7); c.fill();
    c.fillStyle = f.a; c.beginPath(); c.moveTo(9, -3.6); c.bezierCurveTo(5, -8, -6, -8, -12, -2.4); c.quadraticCurveTo(-13.4, 0, -12, 2.4); c.bezierCurveTo(-6, 8, 5, 8, 9, 3.6); c.closePath(); c.fill();
    c.fillStyle = '#20120f'; c.beginPath(); c.moveTo(4.6, -3.4); c.lineTo(-1.4, 0); c.lineTo(4.6, 3.4); c.closePath(); c.fill();
    for (const s of [-1, 1]) { ell(c, -4.6, s * 3.5, 1.9, 1.5); c.fill(); } ell(c, -9.6, 0, 1.7, 1.9); c.fill();
    c.fillStyle = 'rgba(255,255,255,.5)'; ell(c, -1.6, -5, 4, 0.9, -0.05); c.fill();
  } else {
    c.strokeStyle = f.bein || '#1d1210'; malBein(c, art, ph, 2.5, 12, [5, -0.5, -6]);
    c.fillStyle = '#241512'; ell(c, 12.2, 0, 4.2, 4); c.fill();
    c.strokeStyle = '#241512'; c.lineWidth = 2.7; c.beginPath(); c.moveTo(13, 0); c.quadraticCurveTo(18.5, 0.4, 20.6, -3.4); c.stroke();
    c.fillStyle = f.a; ell(c, -4.4, 0, 11.4, 9.1); c.fill(); c.fillStyle = f.d; c.beginPath(); c.ellipse(-4.4, 0, 11.4, 9.1, 0, 0.25, Math.PI - 0.25); c.quadraticCurveTo(-4, 5, 6.6, 2.3); c.globalAlpha = 0.5; c.fill(); c.globalAlpha = 1;
    c.fillStyle = f.d; c.beginPath(); c.ellipse(7, 0, 4.6, 7.4, 0, 0, TAU); c.fill();
    c.strokeStyle = f.d; c.lineWidth = 1.1; linie(c, 3, 0, -15.4, 0);
    c.fillStyle = 'rgba(255,255,255,.6)'; ell(c, -5.4, -4.6, 5.4, 1.5, -0.12); c.fill(); ell(c, 7, -3.4, 1.6, 1.3); c.fill();
  }
  c.restore();
}
const KS = 2.6, kCache = new Map();
function krabbler(art, o, fr, skin = '') { const k = art + o + fr + skin; let q = kCache.get(k); if (!q) kCache.set(k, q = skinBild(art, o, fr * TAU / 6, skin, KS)); return q; }
const KGR = { ameise: 0.92, wanze: 0.86, kaefer: 0.9, hopser: 0.88 };

/* ---------- Nester ---------- */
function malNest(c, typ, r, o, R) {
  const f = FARBE[o]; c.save(); c.scale(r / 50, r / 50);
  c.fillStyle = 'rgba(20,18,10,.30)'; ell(c, 9, 15, 60, 42); c.fill();
  if (o) { // farbiger Kranz aus Steinen
    for (let i = 0; i < 22; i++) { const w = i / 22 * TAU, x = Math.cos(w) * 57, y = Math.sin(w) * 43 + 7; c.fillStyle = f.d; ell(c, x + 1, y + 2, 7.4, 5.8, w); c.fill(); c.fillStyle = i % 3 ? f.a : f.h; ell(c, x, y, 7, 5.2, w); c.fill(); c.fillStyle = 'rgba(255,255,255,.45)'; ell(c, x - 2, y - 1.8, 2.4, 1.2, w); c.fill(); }
  }
  if (typ === 'frei') { // leeres Schneckenhaus
    const g = c.createRadialGradient(-14, -20, 4, 0, 0, 58); g.addColorStop(0, '#fbeed0'); g.addColorStop(0.55, '#d9ba8c'); g.addColorStop(1, '#94714a');
    c.fillStyle = '#7d5f3f'; c.beginPath(); c.moveTo(20, 28); c.bezierCurveTo(52, 34, 62, 18, 50, 2); c.lineTo(20, 0); c.fill();
    c.fillStyle = '#3a2817'; ell(c, 43, 17, 13, 9.5, -0.5); c.fill();
    c.fillStyle = g; ell(c, -3, -4, 43, 38); c.fill();
    c.strokeStyle = '#8a6540'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); for (let a = 0; a < 15.2; a += 0.15) { const q = 2 + a * 2.45, x = -5 + Math.cos(a) * q, y = -4 + Math.sin(a) * q * 0.88; a ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
    c.strokeStyle = 'rgba(255,248,224,.75)'; c.lineWidth = 2.4; c.beginPath(); c.arc(-7, -8, 31, 3.5, 4.8); c.stroke();
    c.strokeStyle = 'rgba(120,82,48,.35)'; c.lineWidth = 2; for (let i = 0; i < 14; i++) { const w = i / 14 * TAU; linie(c, -4 + Math.cos(w) * 33, -4 + Math.sin(w) * 29, -3 + Math.cos(w) * 41, -4 + Math.sin(w) * 36); }
  } else if (typ === 'ameise') { // Nadelhügel
    c.fillStyle = '#5d3a20'; c.beginPath(); c.moveTo(-50, 20); c.bezierCurveTo(-42, -14, -20, -46, 0, -46); c.bezierCurveTo(22, -46, 42, -12, 50, 20); c.bezierCurveTo(34, 42, -34, 42, -50, 20); c.fill();
    c.fillStyle = '#84542c'; c.beginPath(); c.moveTo(-48, 18); c.bezierCurveTo(-40, -14, -20, -45, 0, -45); c.bezierCurveTo(10, -42, 4, 10, -8, 32); c.bezierCurveTo(-28, 32, -40, 28, -48, 18); c.fill();
    c.lineCap = 'round'; for (let i = 0; i < 190; i++) { const v = R(), h = -42 + v * 72, b = 6 + 42 * Math.pow(v, 0.75), x = (R() * 2 - 1) * b, w = R() * Math.PI, l = 5 + R() * 7; c.strokeStyle = ['#c08a4a', '#a06a34', '#6e4522', '#dcae6c', '#8b5a2b'][Math.floor(R() * 5)]; c.lineWidth = 1.5; linie(c, x, h, x + Math.cos(w) * l, h + Math.sin(w) * l * 0.6); }
    for (const [x, y, a] of [[3, 14, 12], [-21, 4, 6], [21, -9, 5.5]]) { c.fillStyle = '#c9965a'; ell(c, x, y - 1, a + 3, a * 0.72 + 2.6); c.fill(); c.fillStyle = '#1f110a'; ell(c, x, y, a, a * 0.7); c.fill(); }
  } else if (typ === 'wanze') { // Lindenblatt über Rinde
    c.fillStyle = '#5a4030'; c.beginPath(); c.roundRect(-48, -20, 96, 54, 20); c.fill(); c.fillStyle = '#7a5941'; c.beginPath(); c.roundRect(-46, -22, 92, 44, 18); c.fill();
    c.strokeStyle = '#4b3324'; c.lineWidth = 2.4; for (let i = -3; i < 4; i++) { c.beginPath(); c.moveTo(-44, i * 6); c.bezierCurveTo(-15, i * 6 + 5, 15, i * 6 - 5, 44, i * 6 + 2); c.stroke(); }
    c.fillStyle = '#1f110a'; ell(c, 2, 22, 15, 9); c.fill();
    c.save(); c.translate(-2, -12); c.rotate(-0.25); c.fillStyle = '#3e7a35'; c.beginPath(); c.moveTo(0, 28); c.bezierCurveTo(-48, 26, -48, -30, -14, -30); c.quadraticCurveTo(-4, -30, 0, -22); c.quadraticCurveTo(4, -30, 14, -30); c.bezierCurveTo(48, -30, 48, 26, 0, 28); c.fill();
    c.fillStyle = '#69a848'; c.beginPath(); c.moveTo(0, 25); c.bezierCurveTo(-42, 22, -44, -28, -14, -27); c.quadraticCurveTo(-4, -28, 0, -20); c.fill();
    c.strokeStyle = '#cfe08e'; c.lineWidth = 2; linie(c, 0, 32, 0, -20); c.lineWidth = 1.3; for (const s of [-1, 1]) for (let i = 0; i < 4; i++) linie(c, 0, 18 - i * 10, s * (26 - i * 2), 4 - i * 9); c.restore();
  } else if (typ === 'hopser') { // Grashorst
    c.fillStyle = '#4b3a22'; ell(c, 0, 14, 47, 25); c.fill(); c.lineCap = 'round'; for (let i = 0; i < 90; i++) { const x = (R() * 2 - 1) * 42, y = 12 + (R() - 0.5) * 22, h = 24 + R() * 30, k = x * 0.45 + (R() - 0.5) * 14; c.strokeStyle = ['#3f7d2e', '#5fa03c', '#86c255', '#b5d978'][Math.floor(R() * 4)]; c.lineWidth = 3 + R() * 2; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + k * 0.2, y - h * 0.6, x + k, y - h); c.stroke(); } c.fillStyle = '#1a2410'; ell(c, 2, 18, 16, 10); c.fill(); c.strokeStyle = '#86c255'; c.lineWidth = 3; for (const x of [-15, -9, 14, 20]) linie(c, x, 28, x * 1.3, 12);
  } else if (typ === 'tempel') { // Steinkreis mit schwebendem Tautropfen
    c.fillStyle = '#6d7568'; ell(c, 0, 12, 50, 28); c.fill(); c.fillStyle = '#97a08e'; ell(c, -3, 8, 46, 24); c.fill(); c.fillStyle = '#7c8674'; ell(c, -1, 9, 28, 14); c.fill(); c.fillStyle = '#3f8fae'; ell(c, 0, 9, 21, 10); c.fill(); c.fillStyle = '#9adcec'; ell(c, -5, 6, 10, 3.4); c.fill();
    for (const [x, y, h] of [[-40, 4, 42], [40, 4, 42], [-24, -8, 36], [24, -8, 36], [-28, 28, 38], [28, 28, 38]]) { c.fillStyle = '#5d6458'; c.beginPath(); c.roundRect(x - 7, y - h, 15, h, 5); c.fill(); c.fillStyle = '#a9b29f'; c.beginPath(); c.roundRect(x - 7, y - h, 9, h, 5); c.fill(); c.fillStyle = '#7fae4e'; ell(c, x, y - h + 1, 9, 4); c.fill(); }
  } else if (typ === 'labor') { // Nussschale mit Essenztropfen
    c.fillStyle = '#5a3a22'; c.beginPath(); c.moveTo(-50, -4); c.quadraticCurveTo(-44, 38, 0, 40); c.quadraticCurveTo(44, 38, 50, -4); c.fill(); c.fillStyle = '#85582f'; c.beginPath(); c.moveTo(-50, -4); c.quadraticCurveTo(-42, 30, -8, 38); c.lineTo(4, -4); c.fill(); c.strokeStyle = '#4a2f1a'; c.lineWidth = 2.4; for (const x of [-30, -12, 10, 30]) { c.beginPath(); c.moveTo(x, 4); c.quadraticCurveTo(x + 7, 16, x * 0.7, 32); c.stroke(); }
    c.fillStyle = '#c79256'; ell(c, 0, -5, 50, 19); c.fill(); c.fillStyle = '#4b2a86'; ell(c, 0, -4, 41, 14); c.fill(); c.fillStyle = '#8d5fe0'; ell(c, -3, -6, 34, 9); c.fill();
    for (const [x, y, r, k] of [[-20, -26, 13, '#c9a2ff'], [6, -36, 17, '#b07cff'], [27, -22, 10, '#e2ccff']]) { c.fillStyle = '#5a2fb0'; ell(c, x + 1, y + 1, r, r); c.fill(); c.fillStyle = k; ell(c, x - 1, y - 1, r - 2, r - 2); c.fill(); c.fillStyle = 'rgba(255,255,255,.85)'; ell(c, x - r * 0.4, y - r * 0.45, r * 0.28, r * 0.18, -0.6); c.fill(); }
  } else if (typ === 'wacht') { // Tannenzapfen als Turm
    c.fillStyle = '#4a321f'; c.beginPath(); c.moveTo(-26, 32); c.bezierCurveTo(-46, 2, -30, -46, 0, -60); c.bezierCurveTo(30, -46, 46, 2, 26, 32); c.quadraticCurveTo(0, 42, -26, 32); c.fill();
    for (let y = -42, z = 0; y < 34; y += 12, z++) { const b = 34 * Math.sin((y + 62) / 102 * Math.PI * 0.86) + 5; for (let x = -b; x <= b; x += 15) { const q = x + (z % 2 ? 7 : 0); if (Math.abs(q) > b) continue; c.fillStyle = '#6d4a2b'; c.beginPath(); c.moveTo(q - 9, y); c.quadraticCurveTo(q, y + 17, q + 9, y); c.quadraticCurveTo(q, y - 5, q - 9, y); c.fill(); c.fillStyle = q < 0 ? '#b98a56' : '#94683c'; c.beginPath(); c.moveTo(q - 7, y); c.quadraticCurveTo(q, y + 9, q + 7, y); c.quadraticCurveTo(q, y - 4, q - 7, y); c.fill(); } }
    c.fillStyle = '#1a0e08'; ell(c, 0, 24, 11, 10); c.fill(); c.fillStyle = '#ffd98a'; ell(c, 0, -30, 6, 7); c.fill();
  } else if (typ === 'loch') { // Erdloch der Wellen
    c.fillStyle = '#5a4127'; ell(c, 0, 6, 54, 38); c.fill(); c.fillStyle = '#7d5d3a'; ell(c, -4, 2, 50, 33); c.fill(); c.fillStyle = '#120a06'; ell(c, 0, 6, 36, 23); c.fill(); c.fillStyle = '#8d6a44'; for (let i = 0; i < 16; i++) { const w = i / 16 * TAU; ell(c, Math.cos(w) * 47, Math.sin(w) * 33 + 4, 6 + R() * 5, 5 + R() * 3, w); c.fill(); } c.fillStyle = '#ff5a3c'; for (const x of [-10, 8]) { ell(c, x, 5, 3, 3.6); c.fill(); ell(c, x + 6, 5, 3, 3.6); c.fill(); }
  } else { // Baumstumpf
    c.fillStyle = '#4d3322'; c.beginPath(); c.moveTo(-45, -8); c.lineTo(-52, 26); c.quadraticCurveTo(-38, 26, -30, 36); c.quadraticCurveTo(-8, 30, 6, 40); c.quadraticCurveTo(20, 30, 36, 33); c.quadraticCurveTo(44, 22, 54, 22); c.lineTo(45, -8); c.fill();
    c.strokeStyle = '#2f1d12'; c.lineWidth = 2.6; for (const x of [-34, -20, -4, 13, 30]) { c.beginPath(); c.moveTo(x, 8); c.quadraticCurveTo(x + 4, 18, x - 2, 30); c.stroke(); }
    c.fillStyle = '#70492d'; c.beginPath(); c.moveTo(-45, -8); c.lineTo(-52, 26); c.quadraticCurveTo(-38, 26, -30, 34); c.lineTo(-20, 10); c.fill();
    c.fillStyle = '#d8ac73'; ell(c, 0, -12, 46, 25); c.fill(); c.fillStyle = '#ecc991'; ell(c, -5, -14, 37, 19); c.fill();
    c.strokeStyle = '#b07f49'; c.lineWidth = 1.7; for (let i = 1; i < 6; i++) { ell(c, -2, -12.5, i * 7.6, i * 4); c.stroke(); } c.strokeStyle = '#8c5f35'; linie(c, 5, -12, 36, -20);
    c.fillStyle = '#1a0e08'; c.beginPath(); c.ellipse(3, 27, 16, 14, 0, Math.PI, TAU); c.lineTo(19, 34); c.lineTo(-13, 32); c.fill();
    c.fillStyle = '#7fa646'; ell(c, -36, -2, 11, 6, 0.4); c.fill(); ell(c, 32, 4, 9, 5, -0.4); c.fill(); c.fillStyle = '#a5c763'; ell(c, -38, -4, 6, 3, 0.4); c.fill();
  }
  c.restore();
}
const NS = 2, nCache = new Map();
function nestBild(typ, g, o, skin = '') { const r = GROESSE[g].r, k = typ + g + o + skin; let q = nCache.get(k); if (!q) { const s = r * 3; q = neu(s * NS, s * NS); const c = q.getContext('2d'); c.scale(NS, NS); c.translate(s / 2, s / 2); malNest(c, typ, r, o, rng(typ.length * 31 + r)); if (skin) malNestSkin(c, r, skin); nCache.set(k, q); } return q; }

/* ---------- Pilzturm ---------- */
function malPilz(c, o, h, puls = 0) {
  const f = FARBE[o]; c.save(); c.scale(h, h);
  c.fillStyle = 'rgba(20,18,10,.28)'; ell(c, 5, 4, 17, 7); c.fill();
  c.fillStyle = '#d8c7a2'; c.beginPath(); c.moveTo(-6, 3); c.quadraticCurveTo(-4, -8, -5, -18); c.lineTo(5, -18); c.quadraticCurveTo(5, -8, 8, 3); c.quadraticCurveTo(0, 7, -6, 3); c.fill();
  c.fillStyle = '#f7edd3'; c.beginPath(); c.moveTo(-6, 3); c.quadraticCurveTo(-4, -8, -5, -18); c.lineTo(0, -18); c.quadraticCurveTo(-1, -6, 0, 5); c.fill();
  c.translate(0, -17); c.scale(1 + puls * 0.13, 1 - puls * 0.16);
  c.fillStyle = '#efe0bc'; ell(c, 0, 0, 17, 5.4); c.fill(); c.strokeStyle = '#b79f73'; c.lineWidth = 1; for (let i = -4; i < 5; i++) linie(c, i * 1.4, -1, i * 3.8, 3.6 - Math.abs(i) * 0.6);
  c.fillStyle = f.d; c.beginPath(); c.moveTo(-19, 0); c.bezierCurveTo(-20, -25, 20, -25, 19, 0); c.quadraticCurveTo(0, 5, -19, 0); c.fill();
  c.fillStyle = f.a; c.beginPath(); c.moveTo(-19, 0); c.bezierCurveTo(-20, -25, 14, -26, 13, -2); c.quadraticCurveTo(-4, 3, -19, 0); c.fill();
  c.fillStyle = '#fff7e2'; for (const [x, y, a] of [[-9, -8, 3.4], [2, -14, 2.8], [6, -5, 2.8], [-14, -2.6, 1.8], [-3, -4, 1.9]]) { ell(c, x, y, a, a * 0.78); c.fill(); }
  c.fillStyle = 'rgba(255,255,255,.4)'; ell(c, -10, -13.4, 4.4, 1.6, -0.6); c.fill(); c.restore();
}

/* ---------- Dekoration am Boden ---------- */
const DEKO = {
  gaense(c, R) { c.strokeStyle = '#4d7c2c'; c.lineWidth = 2; const n = 2 + Math.floor(R() * 3); for (let i = 0; i < n; i++) { const x = (R() - 0.5) * 34, y = (R() - 0.5) * 26, s = 0.75 + R() * 0.5; c.fillStyle = 'rgba(20,40,10,.22)'; ell(c, x + 4, y + 5, 10 * s, 7 * s); c.fill(); c.fillStyle = '#fffdf3'; for (let k = 0; k < 11; k++) { const w = k / 11 * TAU; ell(c, x + Math.cos(w) * 7.4 * s, y + Math.sin(w) * 7 * s, 5 * s, 2.1 * s, w); c.fill(); } c.fillStyle = '#d98a12'; ell(c, x + 0.6, y + 0.8, 3.9 * s, 3.7 * s); c.fill(); c.fillStyle = '#ffd23f'; ell(c, x, y, 3.5 * s, 3.2 * s); c.fill(); } },
  loewenzahn(c, R) { c.fillStyle = '#3f7029'; for (let k = 0; k < 7; k++) { const w = k / 7 * TAU + R() * 0.4; c.save(); c.rotate(w); c.beginPath(); c.moveTo(4, 0); c.quadraticCurveTo(16, -7, 29, 0); c.quadraticCurveTo(16, 7, 4, 0); c.fill(); c.restore(); } for (const [r, f] of [[11, '#e9a90c'], [8.4, '#ffcf26'], [4.6, '#ffe873']]) { c.strokeStyle = f; c.lineWidth = 2.6; for (let k = 0; k < 18; k++) { const w = k / 18 * TAU + r; linie(c, Math.cos(w) * 2, Math.sin(w) * 2, Math.cos(w) * r, Math.sin(w) * r * 0.94); } } },
  klee(c, R) { for (let i = 0; i < 6; i++) { const x = (R() - 0.5) * 52, y = (R() - 0.5) * 38, s = 0.7 + R() * 0.6, w0 = R() * TAU; for (let k = 0; k < 3; k++) { const w = w0 + k * TAU / 3; c.fillStyle = 'rgba(16,40,12,.2)'; ell(c, x + Math.cos(w) * 6 * s + 2, y + Math.sin(w) * 6 * s + 3, 6 * s, 5 * s, w); c.fill(); } for (let k = 0; k < 3; k++) { const w = w0 + k * TAU / 3; c.fillStyle = k ? '#4f8f3b' : '#63a548'; ell(c, x + Math.cos(w) * 6 * s, y + Math.sin(w) * 6 * s, 6 * s, 5 * s, w); c.fill(); c.strokeStyle = '#a3cf7c'; c.lineWidth = 1.2; c.beginPath(); c.arc(x + Math.cos(w) * 5 * s, y + Math.sin(w) * 5 * s, 3 * s, w - 1, w + 1); c.stroke(); } } },
  stein(c, R) { for (let i = 0; i < 3; i++) { const x = (R() - 0.5) * 40, y = (R() - 0.5) * 26, a = 8 + R() * 11, b = a * (0.62 + R() * 0.18), w = R() * 0.8; c.fillStyle = 'rgba(16,16,12,.28)'; ell(c, x + 4, y + 5, a, b, w); c.fill(); c.fillStyle = '#7d8079'; ell(c, x, y, a, b, w); c.fill(); c.fillStyle = '#a9aba0'; ell(c, x - a * 0.14, y - b * 0.2, a * 0.8, b * 0.68, w); c.fill(); c.fillStyle = 'rgba(255,255,240,.5)'; ell(c, x - a * 0.34, y - b * 0.42, a * 0.3, b * 0.18, w); c.fill(); } },
  farn(c, R) { c.lineCap = 'round'; const n = 4 + Math.floor(R() * 2), w0 = R() * TAU; for (let i = 0; i < n; i++) { c.save(); c.rotate(w0 + i / n * TAU + R() * 0.3); const l = 34 + R() * 18, g = R() < 0.5 ? ['#2f6a3a', '#57985a'] : ['#38774a', '#6bab63']; for (let k = 3; k < l; k += 4) { const b = (1 - k / l) * 12 + 2; for (const s of [-1, 1]) { c.fillStyle = s < 0 ? g[1] : g[0]; c.beginPath(); c.moveTo(k, 0); c.quadraticCurveTo(k + 2, s * b * 0.7, k + 6, s * b); c.quadraticCurveTo(k + 6, s * b * 0.3, k + 4, 0); c.fill(); } } c.strokeStyle = g[0]; c.lineWidth = 1.7; linie(c, 0, 0, l + 2, 0); c.restore(); } },
  pilz(c, R) { for (let i = 0; i < 3; i++) { const x = (R() - 0.5) * 36, y = (R() - 0.5) * 22, s = 0.6 + R() * 0.5; c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = 'rgba(16,14,10,.28)'; ell(c, 6, 6, 15, 8); c.fill(); c.fillStyle = '#eadfc4'; c.fillRect(-4, -8, 8, 13); c.fillStyle = '#8a5a34'; c.beginPath(); c.moveTo(-15, -6); c.bezierCurveTo(-14, -25, 14, -25, 15, -6); c.quadraticCurveTo(0, -1, -15, -6); c.fill(); c.fillStyle = '#b57d49'; c.beginPath(); c.moveTo(-15, -6); c.bezierCurveTo(-14, -25, 8, -25, 7, -7); c.quadraticCurveTo(-4, -3, -15, -6); c.fill(); c.fillStyle = 'rgba(255,240,210,.5)'; ell(c, -6, -15, 4, 1.7, -0.5); c.fill(); c.restore(); } },
  blatt(c, R) { const pal = [['#c4562a', '#e58a3b'], ['#b98a24', '#e4bd4a'], ['#8e3a22', '#c0603a'], ['#8b7a2e', '#b9a74b']]; for (let i = 0; i < 2; i++) { const [d, h] = pal[Math.floor(R() * 4)]; c.save(); c.translate((R() - 0.5) * 34, (R() - 0.5) * 24); c.rotate(R() * TAU); const s = 0.8 + R() * 0.6; c.scale(s, s); c.fillStyle = 'rgba(20,14,8,.25)'; ell(c, 3, 5, 23, 10); c.fill(); c.fillStyle = d; c.beginPath(); c.moveTo(-24, 0); for (let k = 0; k < 4; k++) c.quadraticCurveTo(-20 + k * 11, -15 + (k === 3 ? 6 : 0), -11 + k * 11, -6); c.quadraticCurveTo(28, -2, 27, 0); c.quadraticCurveTo(28, 2, 22, 6); for (let k = 3; k >= 0; k--) c.quadraticCurveTo(-20 + k * 11, 15, -22 + k * 11, 5); c.closePath(); c.fill(); c.fillStyle = h; c.beginPath(); c.moveTo(-24, 0); for (let k = 0; k < 4; k++) c.quadraticCurveTo(-20 + k * 11, -15 + (k === 3 ? 6 : 0), -11 + k * 11, -6); c.quadraticCurveTo(28, -2, 27, 0); c.closePath(); c.fill(); c.strokeStyle = 'rgba(255,235,190,.6)'; c.lineWidth = 1.4; linie(c, -33, 1, 25, 0); for (let k = 0; k < 4; k++) { linie(c, -16 + k * 10, 0, -9 + k * 10, -8); linie(c, -16 + k * 10, 0, -9 + k * 10, 8); } c.restore(); } },
  eichel(c, R) { for (let i = 0; i < 2; i++) { c.save(); c.translate((R() - 0.5) * 34, (R() - 0.5) * 22); c.rotate(R() * TAU); c.fillStyle = 'rgba(20,14,8,.28)'; ell(c, 3, 5, 15, 8); c.fill(); c.fillStyle = '#a56f2d'; ell(c, 4, 0, 12, 7.6); c.fill(); c.fillStyle = '#d39c4c'; ell(c, 4, -2, 10, 4.4); c.fill(); c.fillStyle = '#5f4527'; ell(c, -6, 0, 7, 9); c.fill(); c.fillStyle = '#80613a'; for (let k = 0; k < 7; k++) { ell(c, -7 + (k % 2) * 3, -6 + k * 2, 1.7, 1.4); c.fill(); } c.strokeStyle = '#5f4527'; c.lineWidth = 2.4; linie(c, -12, 0, -18, -2); c.restore(); } },
  zweig(c, R) { c.rotate(R() * TAU); c.lineCap = 'round'; c.strokeStyle = 'rgba(20,14,8,.25)'; c.lineWidth = 7; linie(c, -44, 6, 0, 9, 46, 3); c.strokeStyle = '#5b412c'; c.lineWidth = 7; linie(c, -46, 0, 0, 4, 46, -2); c.lineWidth = 4; linie(c, -8, 3, 14, -16); linie(c, 14, 2, 32, 16); c.strokeStyle = '#90704e'; c.lineWidth = 2; linie(c, -44, -2, 0, 2, 44, -4); },
  erdbeere(c, R) { c.fillStyle = '#3f7a30'; for (let k = 0; k < 5; k++) { const w = k / 5 * TAU; ell(c, Math.cos(w) * 15, Math.sin(w) * 12, 12, 8, w); c.fill(); } for (let i = 0; i < 2; i++) { const x = i * 17 - 7, y = 5 + i * 5; c.fillStyle = 'rgba(16,30,10,.25)'; ell(c, x + 3, y + 4, 8, 9); c.fill(); c.fillStyle = '#d92f2f'; c.beginPath(); c.moveTo(x, y + 11); c.bezierCurveTo(x - 12, y, x - 8, y - 8, x, y - 7); c.bezierCurveTo(x + 8, y - 8, x + 12, y, x, y + 11); c.fill(); c.fillStyle = '#ffdf7a'; for (const [a, b] of [[-3, -2], [3, -3], [0, 2], [-3, 4], [3, 3]]) { ell(c, x + a, y + b, 0.8, 1.1); c.fill(); } c.fillStyle = '#7dba4b'; ell(c, x, y - 7, 5.5, 2.4); c.fill(); } },
  glockenblume(c, R) { for (let i = 0; i < 4; i++) { const x = (R() - 0.5) * 40, y = (R() - 0.5) * 30, w0 = R(); c.fillStyle = 'rgba(8,12,40,.3)'; ell(c, x + 3, y + 5, 9, 7); c.fill(); for (let k = 0; k < 5; k++) { const w = w0 + k / 5 * TAU; c.fillStyle = k % 2 ? '#8b86ea' : '#aaa6ff'; ell(c, x + Math.cos(w) * 5, y + Math.sin(w) * 5, 6, 3.6, w); c.fill(); } c.fillStyle = '#fff3b8'; ell(c, x, y, 2.4, 2.2); c.fill(); } },
  mohn(c, R) { for (let i = 0; i < 2; i++) { const x = (R() - 0.5) * 34, y = (R() - 0.5) * 24, s = 0.8 + R() * 0.4; c.fillStyle = 'rgba(50,10,6,.28)'; ell(c, x + 4, y + 6, 16 * s, 12 * s); c.fill(); for (let k = 0; k < 4; k++) { const w = k / 4 * TAU + 0.4; c.fillStyle = k % 2 ? '#c5281c' : '#ea4630'; ell(c, x + Math.cos(w) * 7 * s, y + Math.sin(w) * 7 * s, 10 * s, 9 * s, w); c.fill(); } c.fillStyle = '#2b1410'; ell(c, x, y, 5 * s, 4.6 * s); c.fill(); c.fillStyle = '#a7bd63'; ell(c, x, y, 2.3 * s, 2.1 * s); c.fill(); } },
  schachtel(c, R) { c.lineCap = 'round'; for (let i = 0; i < 6; i++) { const x = (R() - 0.5) * 34, y = (R() - 0.5) * 22; c.strokeStyle = '#3c7a56'; c.lineWidth = 3; linie(c, x, y + 10, x + 1, y - 16); c.strokeStyle = '#7db888'; c.lineWidth = 1.2; for (let k = 0; k < 4; k++) { const h = y + 6 - k * 6; linie(c, x - 8 + k, h - 4, x, h, x + 8 - k, h - 4); } } },
  pfuetze(c, R) { const a = 30 + R() * 16; c.fillStyle = 'rgba(20,40,44,.35)'; ell(c, 0, 2, a + 4, a * 0.55 + 3); c.fill(); c.fillStyle = '#6fa3b0'; ell(c, 0, 0, a, a * 0.52); c.fill(); c.fillStyle = '#9ccbd2'; ell(c, -5, -3, a * 0.7, a * 0.3); c.fill(); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 1.6; c.beginPath(); c.ellipse(-6, -4, a * 0.5, a * 0.2, 0, 3.4, 5); c.stroke(); }
};

/* ---------- Hintergrund: einmal malen, dann nur noch kopieren ---------- */
function malBoden(g, sicht, px) {
  const q = neu(sicht.w * px, sicht.h * px), c = q.getContext('2d'), L = LAND[g.level.land || 'wiese'], R = rng(g.n.length * 97 + Math.round(g.n[0].x));
  c.scale(px, px); c.translate(-sicht.x, -sicht.y); const { x: X, y: Y, w: B, h: Hh } = sicht, fl = B * Hh / 1.44e6;
  let gr = c.createLinearGradient(X, Y, X + B, Y + Hh); gr.addColorStop(0, L.g1); gr.addColorStop(1, L.g2); c.fillStyle = gr; c.fillRect(X, Y, B, Hh);
  for (let i = 0; i < 60 * fl; i++) { const x = X + R() * B, y = Y + R() * Hh, a = 70 + R() * 190; gr = c.createRadialGradient(x, y, 0, x, y, a); const f = R() < 0.5 ? L.g3 : L.g1; gr.addColorStop(0, f + '55'); gr.addColorStop(1, f + '00'); c.fillStyle = gr; c.fillRect(x - a, y - a, 2 * a, 2 * a); }
  c.lineCap = 'round'; for (let i = 0; i < 5200 * fl; i++) { const x = X + R() * B, y = Y + R() * Hh, l = 5 + R() * 11, k = (R() - 0.5) * 8; c.strokeStyle = L.halm[Math.floor(R() * 4)]; c.globalAlpha = 0.35 + R() * 0.45; c.lineWidth = 1 + R() * 1.3; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + k * 0.2, y - l * 0.6, x + k, y - l); c.stroke(); } c.globalAlpha = 1;
  // Trampelpfade
  const bahn = (b, f) => { c.strokeStyle = f; c.lineWidth = b; c.lineJoin = 'round'; g.w.forEach(e => { c.beginPath(); e.p.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); c.stroke(); }); };
  bahn(48, 'rgba(20,24,8,.16)'); bahn(41, L.wegd); bahn(35, L.weg);
  g.w.forEach(e => { const n = e.len / 3; for (let i = 0; i < n; i++) { const s = R() * e.len, p = g.punkt(e, s), a = (R() - 0.5) * 38, x = p.x - Math.sin(p.w) * a, y = p.y + Math.cos(p.w) * a, am = Math.abs(a); c.fillStyle = am > 14 ? (R() < 0.5 ? L.wegd : L.halm[2]) : (R() < 0.6 ? L.wegh : L.wegd); c.globalAlpha = 0.35 + R() * 0.5; ell(c, x, y, 1 + R() * 3.2, 0.8 + R() * 1.8, R() * 3); c.fill(); } }); c.globalAlpha = 1;
  g.w.forEach(e => { for (let s = 4; s < e.len; s += 7 + R() * 8) { const p = g.punkt(e, s); for (const v of [-1, 1]) { const x = p.x - Math.sin(p.w) * v * (20 + R() * 4), y = p.y + Math.cos(p.w) * v * (20 + R() * 4); c.strokeStyle = L.halm[Math.floor(R() * 4)]; c.lineWidth = 1.8; for (let k = 0; k < 3; k++) linie(c, x + k * 2 - 2, y + 3, x + (k - 1) * 4, y - 6 - R() * 7); } } });
  g.n.forEach(n => { gr = c.createRadialGradient(n.x, n.y + 6, n.r * 0.6, n.x, n.y + 6, n.r * 1.75); gr.addColorStop(0, L.weg); gr.addColorStop(0.62, L.weg + 'e0'); gr.addColorStop(1, L.weg + '00'); c.fillStyle = gr; ell(c, n.x, n.y + 6, n.r * 1.75, n.r * 1.4); c.fill(); });
  // Dekoration, weg von Nestern und Wegen
  const frei = (x, y, r) => g.n.every(n => Math.hypot(n.x - x, n.y - y) > n.r + 44 + r) && g.w.every(e => e.p.every(p => Math.hypot(p.x - x, p.y - y) > 24 + r)), da = [];
  for (let v = 0; v < 1500 * fl && da.length < 95 * fl; v++) { const x = X + R() * B, y = Y + R() * Hh, s = 0.75 + R() * 0.65, r = 30 * s; if (!frei(x, y, r) || da.some(d => Math.hypot(d.x - x, d.y - y) < d.r + r)) continue; da.push({ x, y, r, s, k: L.deko[Math.floor(R() * L.deko.length)] }); }
  da.sort((a, b) => a.y - b.y).forEach(d => { c.save(); c.translate(d.x, d.y); c.scale(d.s, d.s); DEKO[d.k](c, R); c.restore(); });
  // Licht und Rand
  gr = c.createRadialGradient(X + B * 0.25, Y + Hh * 0.12, 0, X + B * 0.25, Y + Hh * 0.12, Math.max(B, Hh) * 0.85); gr.addColorStop(0, L.licht); gr.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gr; c.fillRect(X, Y, B, Hh);
  gr = c.createRadialGradient(X + B / 2, Y + Hh / 2, Math.min(B, Hh) * 0.42, X + B / 2, Y + Hh / 2, Math.hypot(B, Hh) * 0.56); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, L.nacht ? 'rgba(6,8,34,.62)' : 'rgba(16,26,8,.42)'); c.fillStyle = gr; c.fillRect(X, Y, B, Hh);
  return q;
}
// Grosse, unscharfe Blätter am Bildrand für Tiefe
function malRand(w, h, land) {
  const q = neu(w / 2, h / 2), c = q.getContext('2d'), L = LAND[land], R = rng(41); c.scale(0.5, 0.5); c.filter = 'blur(3px)'; const m = Math.min(w, h);
  for (const [x, y, w0] of [[0, 0, 0.8], [w, 0, 2.3], [0, h, -0.8], [w, h, -2.35]]) for (let i = 0; i < 5; i++) { c.save(); c.translate(x, y); c.rotate(w0 + (i - 2) * 0.42 + (R() - 0.5) * 0.2); const l = m * (0.13 + R() * 0.09); c.fillStyle = L.nacht ? '#0e1c33' : i % 2 ? L.g3 : '#23401d'; c.globalAlpha = 0.93; c.beginPath(); c.moveTo(-10, 0); c.quadraticCurveTo(l * 0.5, -l * 0.2, l, 0); c.quadraticCurveTo(l * 0.5, l * 0.2, -10, 0); c.fill(); c.strokeStyle = 'rgba(255,255,220,.14)'; c.lineWidth = 3; linie(c, 0, 0, l * 0.9, 0); c.restore(); }
  return q;
}

/* ---------- Bühne: zeichnet ein laufendes Spiel ---------- */
class Buehne {
  constructor(cv) { this.cv = cv; this.c = cv.getContext('2d'); this.teil = []; this.schuss = []; this.ringe = []; this.puls = []; this.t = 0; this.wackel = 0; this.demo = false; this.saft = new Saft(this); this.pollen = Array.from({ length: 46 }, (_, i) => { const R = rng(i + 3); return { x: R(), y: R(), v: 0.4 + R(), p: R() * 9, r: 1 + R() * 2 }; }); }
  setze(g) { this.g = g; this.start = g.n.map(n => n.o); this.teil = []; this.schuss = []; this.ringe = []; this.puls = g.n.map(() => 0); this.zeigZ = g.n.map(n => n.z); this.saft.neu(g); this.sonderNeu(); this.passe(); }
  // Hochformat: Karte an der Diagonalen spiegeln, damit sie das Handy füllt
  drehe(g, hoch) { if (!!g.hoch === hoch) return; g.hoch = hoch; const t = o => { const x = o.x; o.x = o.y; o.y = x; }; g.n.forEach(t); g.w.forEach(e => e.p.forEach(t)); if (g.horn) t(g.horn); if (g.jaeger) t(g.jaeger); g.zapfen?.forEach(t); if (g.schwarm) { const s = g.schwarm; [s.x1, s.y1, s.x2, s.y2] = [s.y1, s.x1, s.y2, s.x2]; } }
  passe() {
    const g = this.g; if (!g) return; const r = this.cv.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1), w = r.width || innerWidth, h = r.height || innerHeight;
    this.cv.width = w * dpr; this.cv.height = h * dpr; this.dpr = dpr; this.w = w; this.h = h; this.drehe(g, g.festHoch ?? h > w * 1.1);
    const eng = h > w * 1.1, quer = !this.demo && !eng && h <= 560, seit = !this.demo && !eng && !quer && !!g.festHoch && w > 900; document.body.classList.toggle('seitlich', seit); document.body.classList.toggle('quer', quer); const ob = (this.demo ? 0 : quer ? 42 : eng ? (g.mp ? 148 : 128) : seit && w > 1200 ? 72 : 104) + (g.level.endlos && !this.demo ? (quer ? 54 : eng ? 26 : 46) : 0); this.ob = ob; const leiste = document.getElementById('unten')?.offsetHeight || 60, un = this.demo ? 0 : quer ? (g.level.training || g.level.tipps?.length && !g.ohneTipps ? 60 : 6) : leiste + 26 + (!seit && (g.level.tipps?.length && !g.ohneTipps || g.level.training) ? (w < 600 ? 112 : 78) : 0), xs = g.n.map(n => n.x), ys = g.n.map(n => n.y), x0 = Math.min(...xs) - 108, x1 = Math.max(...xs) + 108, y0 = Math.min(...ys) - (quer ? 82 : 96), y1 = Math.max(...ys) + (quer ? 74 : 104);
    const luft = eng ? 26 : quer ? 196 : 0, versatz = eng ? 18.2 : 0; this.s = Math.min((w - luft) / (x1 - x0), (h - ob - un) / (y1 - y0), 1.7); this.ox = (w + versatz) / 2 - (x0 + x1) / 2 * this.s; this.oy = ob + (h - ob - un) / 2 - (y0 + y1) / 2 * this.s;
    document.documentElement.style.setProperty('--un', leiste + 28 + 'px');
    const sicht = { x: -this.ox / this.s - 8, y: -this.oy / this.s - 8, w: w / this.s + 16, h: h / this.s + 16 }; this.sicht = sicht;
    this.boden = malBoden(g, sicht, Math.min(this.s * dpr, 2.2)); this.rand = malRand(w, h, g.level.land || 'wiese');
  }
  zuWelt(px, py) { return { x: (px - this.ox) / this.s, y: (py - this.oy) / this.s }; }
  zuSchirm(x, y) { return { x: x * this.s + this.ox, y: y * this.s + this.oy }; }
  funke(x, y, n, f, v = 90, extra = {}) { if (ruhig) n = Math.ceil(n / 3); for (let i = 0; i < n && this.teil.length < 420; i++) { const w = Math.random() * TAU, q = v * (0.3 + Math.random() * 0.7); this.teil.push({ x, y, vx: Math.cos(w) * q, vy: Math.sin(w) * q, l: 0, m: 0.4 + Math.random() * 0.6, r: 2 + Math.random() * 3.4, f: Array.isArray(f) ? f[i % f.length] : f, ...extra }); } }
  ereignis(e) {
    this.saft.ereignis(e);
    const n = e.n != null ? this.g.n[e.n] : null, f = FARBE[e.o || 0]; this.sonderEreignis(e, n);
    if (e.k === 'treffer') { this.puls[e.n] = Math.min(1, this.puls[e.n] + 0.35); this.funke(n.x + (Math.random() - 0.5) * n.r, n.y + (Math.random() - 0.5) * n.r * 0.7, 2, [f.a, '#fff3d0'], 70); }
    if (e.k === 'tot') { if (e.warum === 'turm') this.funke(e.x, e.y, 5, ['#d9f08a', '#f6ffd0', f.a], 60); else { this.funke(e.x, e.y, 3, [f.a, f.d], 55); } if (ruhig && this.teil.length < 380) this.teil.push({ x: e.x, y: e.y, vx: 0, vy: -8, l: 0, m: 1.1, tot: true, o: e.o, art: e.art, w: Math.random() * TAU }); }
    if (e.k === 'schuss') { const u = this.turmOrt(n); this.schuss.push({ x: u.x, y: u.y - 26, zx: e.x, zy: e.y, l: 0, o: e.o }); n.pp = 1; }
    if (e.k === 'erobert') { this.ringe.push({ x: n.x, y: n.y, l: 0, r: n.r, f: f.a }); this.ringe.push({ x: n.x, y: n.y, l: -0.12, r: n.r, f: f.h }); this.funke(n.x, n.y, 34, [f.a, f.h, '#fff7de'], 210, { blatt: true }); this.puls[e.n] = 1; if (e.o === 1 || e.alt === 1) this.wackel = 0.25; }
    if (e.k === 'erobert') { const sp = SKINS[this.g.volk[e.o]?.skin]?.spur; if (sp) this.funke(n.x, n.y, 26, sp, 260); }
    if (e.k === 'gold') { this.funke(n.x, n.y, 30, ['#ffd23f', '#fff6c9', '#f0a818'], 190); this.ringe.push({ x: n.x, y: n.y, l: 0, r: n.r * 0.5, f: '#ffd23f' }); }
    if (e.k === 'turm') { const u = this.turmOrt(n); this.funke(u.x, u.y, 16, ['#e8dcae', '#c9b27a', f.a], 90); n.pp = 1; }
    if (e.k === 'mut') { this.ringe.push({ x: n.x, y: n.y, l: 0, r: n.r, f: '#ffd23f' }); this.funke(n.x, n.y, 18, ['#ffd23f', '#fff1b3'], 130, { blatt: true }); }
    if (e.k === 'zucker') { this.funke(n.x, n.y, 14, ['#ffffff', '#dff6ff'], 120); n.fall = 1; }
    if (e.k === 'umbrut') { this.funke(n.x, n.y, 26, [f.a, f.h, '#fff'], 150, { blatt: true }); this.ringe.push({ x: n.x, y: n.y, l: 0, r: n.r * 0.6, f: f.h }); } if (e.k === 'opfer') { this.funke(n.x, n.y, 30, ['#c9a2ff', '#f0e2ff', '#8d5fe0'], 170); this.ringe.push({ x: n.x, y: n.y, l: 0, r: n.r * 0.5, f: '#c9a2ff' }); } if (e.k === 'eilbrut') { this.funke(n.x, n.y, 30, ['#fff3c0', f.a], 150); this.puls[e.n] = 1; } if (e.k === 'gift') this.funke(n.x, n.y, 26, ['#a6d94a', '#5f9e35'], 140); if (e.k === 'pick') { this.funke(n.x, n.y, 40, ['#e8d9b0', f.a, '#8a6a40'], 230); this.puls[e.n] = 1; this.wackel = 0.4; } if (e.k === 'ast') { this.funke(e.x, e.y, 26, ['#7a5637', '#6fa844', '#d8ac73'], 170, { blatt: true }); this.wackel = 0.2; } if (e.k === 'spinneaus') this.funke(e.x, e.y, 26, ['#3b2a42', f.a], 160);
    if (e.k === 'spinnetot') this.funke(e.x, e.y, 36, ['#3b2a3e', '#8d7a96', '#e7dff0'], 190); if (e.k === 'hornissetot') { this.funke(e.x, e.y, 50, ['#ffc928', '#2a1a10', '#fff0b0'], 240); this.wackel = 0.4; }
  }
  turmOrt(n) { return n.bau === 'wacht' ? { x: n.x, y: n.y - n.r * 0.35 } : { x: n.x + n.r * 0.98, y: n.y - n.r * 0.38 }; }

  zeichne(dt, ui = {}) {
    const g = this.g, c = this.c, L = LAND[g.level.land || 'wiese']; if (!g) return; this.t += dt; this.saft.schritt(dt); if (!this.demo) this.saft.zieh(ui.zug); const t = this.t, K = this.saft.kamera(), S = K.s * this.dpr;
    let wx = 0, wy = 0; if (this.wackel > 0) { this.wackel -= dt; if (!ruhig) { wx = Math.sin(t * 70) * this.wackel * 9; wy = Math.cos(t * 83) * this.wackel * 9; } }
    c.setTransform(S, 0, 0, S, (K.ox + wx) * this.dpr, (K.oy + wy) * this.dpr);
    c.drawImage(this.boden, this.sicht.x, this.sicht.y, this.sicht.w, this.sicht.h);
    // Überflutung und Regenwarnung
    if (g.level.regen) g.level.regen.wege.forEach(i => { const e = g.w[i]; const a = e.flut ? 1 : g.regen && !g.regen.an ? 0.35 + 0.2 * Math.sin(t * 7) : 0.13; c.lineCap = 'round'; c.beginPath(); e.p.forEach((p, k) => k > 2 && k < e.p.length - 3 && (k === 3 ? c.moveTo(p.x, p.y) : c.lineTo(p.x, p.y))); c.strokeStyle = `rgba(28,88,120,${0.5 * a})`; c.lineWidth = 50; c.stroke(); c.strokeStyle = `rgba(110,190,220,${0.75 * a})`; c.lineWidth = 42; c.stroke();
      if (e.flut) { c.lineWidth = 1.8; for (let k = 0; k < 7; k++) { const p = g.punkt(e, ((k * 0.137 + 0.1) % 0.8 + 0.1) * e.len), q = (t * 0.9 + k * 0.37) % 1; c.strokeStyle = `rgba(255,255,255,${0.8 * (1 - q)})`; ell(c, p.x + Math.sin(k * 5) * 11, p.y + Math.cos(k * 7) * 11, q * 15, q * 8); c.stroke(); } } });
    for (const e of g.w) { const wahl = ui.weg === e.i; if (!(e.nass > 0) && !wahl) continue; c.lineCap = 'round'; c.beginPath(); e.p.forEach((p, k) => k > 2 && k < e.p.length - 3 && (k === 3 ? c.moveTo(p.x, p.y) : c.lineTo(p.x, p.y))); c.strokeStyle = wahl ? 'rgba(255,210,63,.75)' : 'rgba(110,190,220,.75)'; c.lineWidth = 42; c.stroke(); if (!wahl) { c.strokeStyle = 'rgba(230,246,255,.8)'; c.lineWidth = 2; for (let k = 0; k < 12; k++) { const p = g.punkt(e, ((k * 0.083 + 0.05) % 0.9 + 0.05) * e.len), q = (t * 1.6 + k * 0.31) % 1, x = p.x + Math.sin(k * 5) * 16; linie(c, x + 5, p.y - 90 + q * 90, x, p.y - 66 + q * 90); } } }
    // Nachschubstrassen
    for (const n of g.n) if (n.vorrat != null && n.o && n.vr) this.spur(n.vr, n.stau ? { d: '#3a3a36', h: '#b9b9ae' } : FARBE[n.o], n.o === 1 ? 0.95 : 0.38, n.stau ? 0.3 : t);
    // Spinnennetze und Reichweite
    for (const n of g.n) if (n.turm && (ui.wahl?.has(n.i) || ui.ueber === n.i)) { c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2.2; c.setLineDash([9, 9]); c.lineDashOffset = -t * 14; ell(c, n.x, n.y, g.reich(n), g.reich(n)); c.stroke(); c.setLineDash([]); c.fillStyle = 'rgba(255,255,255,.08)'; c.fill(); }
    for (const e of g.w) { if (e.spinne) this.spinne(g.punkt(e, e.spinne.s), e.spinne, t); if (e.sperre > 0) this.ast(g.punkt(e, e.len / 2), e.sperre, t); }
    this.sonderUnten(c, t, dt); if (ui.zug) this.zug(ui.zug, t);
    this.saft.unten(c);
    // Käfer (nach Höhe sortiert ist unnötig, sie sind flach)
    c.fillStyle = 'rgba(16,20,8,.28)'; const pos = [];
    // Nahe am Nest laufen Käfer obenauf: Eigene purzeln aus dem Eingang oder schlüpfen hinein, fremde klettern aufs Nest
    for (const u of g.u) {
      const p = g.punkt(u.e, u.s), ab = u.d > 0 ? u.s : u.e.len - u.s, bis = u.e.len - ab, A = g.n[u.d > 0 ? u.e.a : u.e.b], B = g.n[u.d > 0 ? u.e.b : u.e.a], feind = !g.freund(B.o, u.o), schluss = u.k === u.r.length - 1, raus = !ruhig && u.k === 1 && ab < A.r, rein = !ruhig && bis < B.r && (feind || schluss), rand = Math.min(1, ab / 60, feind ? 1 : bis / 60);
      const quer = u.q + (ruhig ? 0 : Math.sin(t * 4.3 + u.f * 5) * 2.8), x = p.x - Math.sin(p.w) * quer * rand, y0 = p.y + Math.cos(p.w) * quer * rand, klein = raus ? 0.3 + 0.7 * ab / A.r : rein && !feind ? 0.3 + 0.7 * bis / B.r : 1;
      const h = ruhig ? 0 : g.fertig ? (g.freund(u.o, g.fertig.o) ? Math.abs(Math.sin(t * 9 + u.f)) * 14 : 0) : raus ? Math.sin(ab / A.r * Math.PI) * 22 - (1 - ab / A.r) * A.r * 0.26 : rein ? (feind ? Math.sin(Math.min(1, (1 - bis / B.r) * 1.15) * Math.PI) * 24 + (1 - bis / B.r) * B.r * 0.15 : -(1 - bis / B.r) * B.r * 0.26) : u.art === 'hopser' ? Math.abs(Math.sin(t * 7 + u.f)) * 15 : Math.abs(Math.sin(t * 10 + u.f * 4)) * 2.4;
      { const sp = SKINS[g.volk[u.o].skin]?.spur; if (sp && dt && !ruhig && this.teil.length < 260 && Math.random() < dt * 1.6) this.teil.push({ x: x - Math.cos(p.w) * u.d * 13, y: y0 - Math.sin(p.w) * u.d * 13, vx: 0, vy: -7, l: 0, m: 0.5 + Math.random() * 0.5, r: 1.4 + Math.random() * 1.8, f: sp[Math.floor(Math.random() * sp.length)] }); }
      pos.push([u, x, y0 - h, u.d > 0 ? p.w : p.w + Math.PI, klein, raus || rein]); if (!raus && !rein) { c.beginPath(); c.ellipse(x + 3, y0 + 4, 11, 5.5, p.w, 0, TAU); c.fill(); }
    }
    const kaefer = oben => { for (const [u, x, y, w, klein, auf] of pos) { if (auf !== oben) continue; const art = u.art, fr = Math.floor((t * g.tempo(u.o, art) / 9 + u.f) % 6), q = krabbler(art, u.o, fr, g.volk[u.o].skin), k = KGR[art] / KS * klein * (u.riese ? 1.35 + 0.15 * u.hp : 1) * (0.93 + u.f * 0.028) * (ruhig ? 1 : 1 + Math.sin(t * 16 + u.f * 3) * 0.05); if (u.mut || g.volk[u.o].rasend > 0) { c.fillStyle = u.mut ? 'rgba(255,214,70,.42)' : 'rgba(255,90,40,.45)'; ell(c, x, y, 16, 13); c.fill(); } c.save(); c.translate(x, y); c.rotate(w + Math.sin(t * 9 + u.f) * (g.fertig && !g.freund(u.o, g.fertig.o) ? 0.5 : 0.1)); c.scale(k, k); c.drawImage(q, -q.width / 2, -q.height / 2); c.restore(); if (u.hp < 0.75) { c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(x - 8, y - 14, 16, 3); c.fillStyle = '#fff'; c.fillRect(x - 8, y - 14, 16 * Math.max(0.05, u.hp), 3); } } }; kaefer(false);
    [...g.n].sort((a, b) => a.y - b.y).forEach(n => this.nest(n, t, dt, ui)); kaefer(true); g.n.forEach(n => this.zahl(n, ui));
    for (const q of g.spinnen) { const p = g.spinneOrt(q); this.spinne({ ...p, w: q.e && q.d < 0 ? p.w + Math.PI : p.w }, q, t, q.o); }
    // Sporen
    this.schuss = this.schuss.filter(s => { if ((s.l += dt * 5.5) < 1) return true; this.saft.knall(s.zx, s.zy, 13, FARBE[s.o].h); this.saft.wolke(s.zx, s.zy, 12, 3, '214,240,160'); return false; }); for (const s of this.schuss) { const q = s.l, x = s.x + (s.zx - s.x) * q, y = s.y + (s.zy - s.y) * q - Math.sin(q * Math.PI) * 34; c.fillStyle = FARBE[s.o].h; ell(c, x, y, 4.6, 4.6); c.fill(); c.fillStyle = 'rgba(240,255,190,.55)'; ell(c, x - (s.zx - s.x) * 0.035, y + 2, 3, 3); c.fill(); }
    // Teilchen
    this.teil = this.teil.filter(p => (p.l += dt) < p.m); for (const p of this.teil) { p.x += p.vx * dt; p.y += p.vy * dt; const a = 1 - p.l / p.m; c.globalAlpha = Math.min(1, a * 1.6); if (p.tot) { const art = p.art, q = krabbler(art, p.o, 0, g.volk[p.o]?.skin), k = KGR[art] / KS; c.globalAlpha = a * 0.75; c.save(); c.translate(p.x, p.y); c.rotate(p.w); c.scale(k, -k * (0.4 + a * 0.6)); c.drawImage(q, -q.width / 2, -q.height / 2); c.restore(); } else { p.vx *= 1 - 2.2 * dt; p.vy *= 1 - 2.2 * dt; c.fillStyle = p.f; if (p.blatt) { c.beginPath(); c.ellipse(p.x, p.y, p.r * 1.7, p.r * 0.8, p.l * 7 + p.r, 0, TAU); } else ell(c, p.x, p.y, p.r * a + 0.4, p.r * a + 0.4); c.fill(); } } c.globalAlpha = 1;
    this.ringe = this.ringe.filter(r => (r.l += dt * 1.6) < 1); for (const r of this.ringe) if (r.l > 0) { c.strokeStyle = r.f; c.globalAlpha = 1 - r.l; c.lineWidth = 9 * (1 - r.l) + 1; ell(c, r.x, r.y, r.r + r.l * 105, (r.r + r.l * 105) * 0.86); c.stroke(); } c.globalAlpha = 1;
    this.saft.oben(c);
    if (g.horn && g.horn.modus !== 'tot') this.hornisse(g.horn, t);
    if (g.jaeger) this.hornisse(g.jaeger, t);
    if (g.vogel) this.vogel(g.vogel, t);
    this.sonderOben(c, t);
    // Am Anfang einer Partie steht bei jedem Startnest, wem es gehört
    if (g.mp && !this.demo && g.t < 9) { c.globalAlpha = Math.min(1, 9 - g.t); for (const n of g.n) if (n.o && this.start[n.i] === n.o && g.volk[n.o]) { const ich = n.o === 1, s = Math.max(ich ? 34 : 27, (ich ? 21 : 16) / this.s), txt = ich ? spr('Das bist du') : g.volk[n.o].name, oben = (n.y - n.r - s * 2.5) * this.s + this.oy > this.ob - 4, v = oben ? 1 : -1, y = (oben ? n.y - n.r - s * 1.5 : n.y + n.r * 0.86 + Math.max(24, 15 / this.s) * 0.75 + s * 1.5) + (ruhig ? 0 : Math.sin(t * 4) * 5); c.font = `800 ${s}px Grandstander,"Trebuchet MS",sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; const b = c.measureText(txt).width + s * 1.1, x = Math.max(this.sicht.x + b / 2 + 16, Math.min(this.sicht.x + this.sicht.w - b / 2 - 16, n.x)); c.fillStyle = FARBE[n.o].d; c.strokeStyle = ich ? '#fff' : FARBE[n.o].a; c.lineWidth = s * 0.13; c.beginPath(); c.roundRect(x - b / 2, y - s * 0.8, b, s * 1.6, s * 0.6); c.fill(); c.stroke(); c.beginPath(); c.moveTo(n.x - s * 0.4, y + s * 0.8 * v); c.lineTo(n.x + s * 0.4, y + s * 0.8 * v); c.lineTo(n.x, y + s * 1.25 * v); c.fill(); c.fillStyle = '#fff'; c.fillText(txt, x, y + s * 0.08); } c.globalAlpha = 1; }
    if (ui.kasten) { const k = ui.kasten; c.fillStyle = 'rgba(155,245,230,.2)'; c.strokeStyle = '#eafffb'; c.lineWidth = 2 / this.s; c.fillRect(k.x, k.y, k.w, k.h); c.strokeRect(k.x, k.y, k.w, k.h); }
    if (ui.finger) this.finger(ui.finger, t);
    // Wetter und Stimmung
    c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); const w = this.w, h = this.h;
    if (!ruhig) { c.fillStyle = L.schatten; for (let i = 0; i < 5; i++) { const x = ((i * 0.27 + t * 0.006) % 1.3 - 0.15) * w, y = (0.2 + 0.6 * ((i * 0.37) % 1)) * h + Math.sin(t * 0.3 + i) * 14; ell(c, x, y, w * 0.13, h * 0.09, 0.5 + Math.sin(t * 0.2 + i) * 0.1); c.fill(); } }
    if (L.nacht) { for (const n of g.n) if (n.o) { const p = this.zuSchirm(n.x, n.y), r = n.r * 2.6 * this.s, q = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, r); q.addColorStop(0, FARBE[n.o].a + '4a'); q.addColorStop(1, FARBE[n.o].a + '00'); c.fillStyle = q; c.fillRect(p.x - r, p.y - r, 2 * r, 2 * r); } }
    for (const p of this.pollen) { const x = ((p.x + (ruhig ? 0 : t * 0.008 * p.v)) % 1) * w, y = (p.y + Math.sin(t * 0.4 * p.v + p.p) * 0.025) * h; if (L.nacht) { const a = 0.35 + 0.65 * Math.max(0, Math.sin(t * 1.7 * p.v + p.p)); c.fillStyle = `rgba(226,255,120,${a * 0.22})`; ell(c, x, y, p.r * 5, p.r * 5); c.fill(); c.fillStyle = `rgba(250,255,190,${a})`; } else c.fillStyle = 'rgba(255,252,220,.5)'; ell(c, x, y, p.r, p.r); c.fill(); }
    if (g.regen) { const a = g.regen.an ? 1 : 0.4; c.fillStyle = `rgba(16,42,62,${0.24 * a})`; c.fillRect(0, 0, w, h); if (g.regen.an) { c.strokeStyle = 'rgba(214,238,255,.55)'; c.lineWidth = 1.5; c.beginPath(); for (let i = 0; i < 130; i++) { const x = (i * 97.3 + t * 160) % (w + 60) - 30, y = (i * 173.7 + t * (ruhig ? 200 : 940) * (0.8 + i % 5 * 0.1)) % (h + 40) - 20; c.moveTo(x, y); c.lineTo(x - 4, y + 20); } c.stroke(); } }
    if (g.nebel > 0) { const a = Math.min(1, g.nebel / 2, (REGEL.nebelZeit - g.nebel) / 2 + 0.05); for (let i = 0; i < 9; i++) { const x = ((i * 0.171 + t * 0.011 * (1 + i % 3)) % 1.3 - 0.15) * w, y = ((i * 0.37) % 1) * h, r = Math.max(w, h) * 0.3, q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(226,234,236,${0.34 * a})`); q.addColorStop(1, 'rgba(226,234,236,0)'); c.fillStyle = q; c.fillRect(x - r, y - r, 2 * r, 2 * r); } }
    this.sonderHimmel(c, w, h, t, dt); if (g.volk[1].rasend > 0 && !this.demo) { c.strokeStyle = `rgba(255,100,40,${0.5 + Math.sin(t * 8) * 0.2})`; c.lineWidth = 12; c.strokeRect(0, 0, w, h); }
    c.drawImage(this.rand, 0, 0, w, h);
  }
  spur(r, f, a, t) { const c = this.c, g = this.g; for (let i = 1; i < r.length; i++) { const e = g.kante(r[i - 1], r[i]), vor = e.a === r[i - 1]; for (let s = (t * 42) % 32; s < e.len; s += 32) { if (s < 56 || s > e.len - 56) continue; const p = g.punkt(e, vor ? s : e.len - s); c.save(); c.translate(p.x, p.y); c.rotate(vor ? p.w : p.w + Math.PI); c.globalAlpha = a; c.strokeStyle = f.d; c.lineWidth = 7.5; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-5, -9); c.lineTo(5, 0); c.lineTo(-5, 9); c.stroke(); c.strokeStyle = f.h; c.lineWidth = 3.8; c.stroke(); c.restore(); } } }
  zug(z, t) {
    const c = this.c, g = this.g; for (const q of z.von) {
      const n = g.n[q]; if (z.nach != null && z.nach !== q) { const r = g.route(q, z.nach, 1); if (r) { c.lineCap = 'round'; c.lineJoin = 'round'; for (const [b, f] of [[17, 'rgba(6,60,56,.55)'], [10, '#eafffb']]) { c.strokeStyle = f; c.lineWidth = b; if (b === 10) { c.setLineDash([16, 13]); c.lineDashOffset = -t * 74; } for (let i = 1; i < r.r.length; i++) { const e = g.kante(r.r[i - 1], r.r[i]), p = e.a === r.r[i - 1] ? e.p : [...e.p].reverse(); c.beginPath(); p.forEach((k, j) => j ? c.lineTo(k.x, k.y) : c.moveTo(k.x, k.y)); c.stroke(); } c.setLineDash([]); } continue; } }
      c.strokeStyle = z.nach != null && z.nach !== q ? '#ff7a63' : 'rgba(234,255,251,.85)'; c.lineWidth = 6; c.lineCap = 'round'; c.setLineDash([4, 14]); c.lineDashOffset = -t * 50; linie(c, n.x, n.y, z.x, z.y); c.setLineDash([]);
    }
    if (z.nach != null && z.halt > 0.12) { const n = g.n[z.nach]; c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 13; ell(c, n.x, n.y, n.r + 24, n.r + 24); c.stroke(); c.strokeStyle = '#ffd23f'; c.lineWidth = 9; c.beginPath(); c.arc(n.x, n.y, n.r + 24, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(1, z.halt)); c.stroke(); }
  }
  nest(n, t, dt, ui) {
    const c = this.c, g = this.g, f = FARBE[n.o]; this.puls[n.i] = Math.max(0, this.puls[n.i] - dt * 3); const p = this.puls[n.i], v = n.o ? n.art : 'frei', b = nestBild(n.bau || (n.fest ? 'loch' : v), n.g, n.o, n.fest ? '' : g.volk[n.o]?.skin), s = b.width / NS;
    if (ui.wahl?.has(n.i)) { c.strokeStyle = '#fffbe0'; c.lineWidth = 5; c.setLineDash([18, 10]); c.lineDashOffset = -t * 30; ell(c, n.x, n.y + 6, n.r * 1.42, n.r * 1.16); c.stroke(); c.setLineDash([]); }
    else if (ui.ueber === n.i) { c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 4; ell(c, n.x, n.y + 6, n.r * 1.4, n.r * 1.14); c.stroke(); }
    if (n.mut > 0) { c.save(); c.translate(n.x, n.y + 4); c.rotate(t * 0.8); c.fillStyle = `rgba(255,210,50,${Math.min(1, n.mut) * (0.75 + Math.sin(t * 6) * 0.2)})`; for (let i = 0; i < 12; i++) { c.rotate(TAU / 12); c.beginPath(); c.moveTo(n.r * 1.25, -5); c.lineTo(n.r * 1.62, 0); c.lineTo(n.r * 1.25, 5); c.fill(); } c.restore(); }
    const fe = this.saft.feder[n.i]?.p || 0, not = n.o === 1 && n.z < 5 && this.saft.blitz[n.i] > 0 && !ruhig ? Math.sin(t * 60) * 3 : 0, fuss = n.r * 0.55; c.save(); c.translate(n.x + not, n.y + fuss); const at = n.o && !ruhig ? Math.sin(t * 2 + n.i) * 0.012 : 0; const auf = 0.3 + 0.7 * elast(this.saft.wuchs[n.i] ?? 9); c.scale((1 - fe * 0.6 + at) * auf, (1 + fe - at) * auf); if (n.zu) { c.globalAlpha = 0.4; c.scale(0.6, 0.6); } c.drawImage(b, -s / 2, -s / 2 - fuss, s, s); if (!this.demo) { c.save(); c.translate(0, -fuss); c.scale(n.r / 50, n.r / 50); this.saft.augen(n, t, ui); c.restore(); } if (this.saft.blitz[n.i] > 0.05) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.min(0.75, this.saft.blitz[n.i] * 0.6); c.drawImage(b, -s / 2, -s / 2 - fuss, s, s); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; } c.restore();
    // Krabbler auf dem Nest zeigen, wie voll es ist
    if (n.bau === 'tempel') { const q = n.lad / REGEL.tempelZeit, y = n.y - n.r * 1.05 + Math.sin(t * 2) * 4, s = 9 + q * 9; if (q >= 1) { c.fillStyle = `rgba(150,225,255,${0.35 + Math.sin(t * 5) * 0.15})`; ell(c, n.x, y, s * 2.1, s * 2.1); c.fill(); } c.fillStyle = q >= 1 ? '#d8f6ff' : '#5fb2cf'; c.beginPath(); c.moveTo(n.x, y - s * 1.5); c.quadraticCurveTo(n.x + s * 1.3, y + s * 0.2, n.x, y + s); c.quadraticCurveTo(n.x - s * 1.3, y + s * 0.2, n.x, y - s * 1.5); c.fill(); if (n.o) { c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 7; ell(c, n.x, y, 27, 27); c.stroke(); c.strokeStyle = '#d8f6ff'; c.lineWidth = 4.5; c.beginPath(); c.arc(n.x, y, 27, -Math.PI / 2, -Math.PI / 2 + TAU * q); c.stroke(); } }
    if (n.bau === 'labor' && n.o && !ruhig) for (let i = 0; i < 3; i++) { const q = (t * 0.45 + i / 3) % 1; c.fillStyle = `rgba(201,162,255,${1 - q})`; ell(c, n.x + Math.sin(i * 4 + t) * n.r * 0.5, n.y - n.r * 0.5 - q * 46, 6 - q * 3, 6 - q * 3); c.fill(); }
    if (n.o && !n.fest) { const k = Math.min(9, Math.floor(n.z / 6)); for (let i = 0; i < k; i++) { const w = t * (0.25 + i % 3 * 0.09) * (i % 2 ? 1 : -1) + i * 2.4, x = n.x + Math.cos(w) * n.r * (0.75 + i % 3 * 0.17), y = n.y + 6 + Math.sin(w) * n.r * (0.52 + i % 3 * 0.13), q = krabbler(v, n.o, Math.floor((t * 6 + i) % 6), g.volk[n.o].skin), m = KGR[v] / KS * 0.72; c.save(); c.translate(x, y); c.rotate(Math.atan2(Math.cos(w) * 0.7, -Math.sin(w)) + (i % 2 ? 0 : Math.PI)); c.scale(m, m); c.drawImage(q, -q.width / 2, -q.height / 2); c.restore(); } }
    if (n.fest) return;
    if (n.o) { const h = this.saft.hiss[n.i] ?? 9; if (h > 0) { const k = elast(h, 13, 6), fy = n.y - n.r * 0.72 + 10; c.save(); c.translate(n.x + not, n.y + fuss); c.scale(1, (1 + fe) * auf); c.translate(-n.x, -n.y - fuss); c.translate(n.x - n.r * 0.2, fy); c.scale(Math.min(1, 0.4 + k * 0.6), k); c.translate(-n.x + n.r * 0.2, -fy); this.fahne(n, f, t); c.restore(); } }
    if (g.regeln.sieg === 'krone' && g.regeln.krone === n.i) { const y = n.y - n.r * 1.62 + (ruhig ? 0 : Math.sin(t * 2.2) * 4); c.save(); c.translate(n.x + n.r * 0.5, y); c.scale(0.62, 0.62); Sieg.krone(c); c.restore(); }
    n.pp = Math.max(0, (n.pp || 0) - dt * 5); if (n.turm && !n.bau) { const u = this.turmOrt(n); const wa = elast(this.saft.turm[n.i] ?? 9, 14, 5.5); if (n.turm > 1) { c.save(); c.translate(u.x + 17, u.y + 11); malPilz(c, n.o, 0.78 * wa, n.pp); c.restore(); } c.save(); c.translate(u.x, u.y + 8); malPilz(c, n.o, 1.12 * (n.turm > 1 ? 0.8 + wa * 0.2 : wa), n.pp); c.restore(); }
    if (n.zucker > 0) { n.fall = Math.max(0, (n.fall || 0) - dt * 2); this.zucker(n.x - n.r * 0.86, n.y - n.r * 0.42 - n.fall * n.fall * 240, n.zucker / REGEL.zuckerZeit, t); }
    if (n.gift > 0) for (let i = 0; i < 9; i++) { const w = i * 0.7 + t * (0.5 + i % 3 * 0.2), q = n.r * (0.4 + i % 4 * 0.24); c.fillStyle = i % 2 ? 'rgba(150,210,60,.42)' : 'rgba(96,160,50,.4)'; const s = 17 + Math.sin(t * 3 + i) * 5; ell(c, n.x + Math.cos(w) * q, n.y + Math.sin(w) * q * 0.7 - 6, s, s * 0.8); c.fill(); }
  }
  // Zahl und Käferart: liegen über den kletternden Käfern, damit man sie immer lesen kann
  zahl(n, ui) {
    if (n.fest) return; const c = this.c, g = this.g, f = FARBE[n.o];
    // Zahl, hüpft bei jeder Änderung
    const zp = ruhig ? 0 : Math.sin(Math.min(1, this.saft.zahlP[n.i] || 0) * Math.PI) * 0.17; c.save(); c.translate(n.x, n.y + n.r * 0.86); c.scale(1 + zp, 1 + zp); c.translate(-n.x, -n.y - n.r * 0.86);
    const txt = g.nebel > 0 && !g.freund(n.o, 1) && !(g.nebelVon && g.freund(g.nebelVon, 1)) && !this.demo ? '?' : String(Math.max(0, Math.floor(n.z + 0.001))), y = n.y + n.r * 0.86, gr = Math.max(24, 15 / this.s); c.font = `800 ${gr}px Grandstander,"Trebuchet MS",sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; const br = Math.max(gr * 1.7, c.measureText(txt).width + gr * 0.8), ho = gr * 1.3; c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.roundRect(n.x - br / 2, y - ho / 2 + 3, br, ho, ho / 2); c.fill(); c.fillStyle = n.o ? f.d : '#5b4d38'; c.beginPath(); c.roundRect(n.x - br / 2, y - ho / 2, br, ho, ho / 2); c.fill(); if (n.o) { c.save(); c.clip(); c.fillStyle = f.a; c.fillRect(n.x - br / 2, y - ho / 2, br * (txt === '?' ? 0.5 : Math.min(1, n.z / n.cap)), ho); c.restore(); } c.strokeStyle = n.z >= n.cap && n.o && txt !== '?' ? '#ffd23f' : 'rgba(255,255,255,.85)'; c.lineWidth = 2; c.beginPath(); c.roundRect(n.x - br / 2, y - ho / 2, br, ho, ho / 2); c.stroke(); c.lineWidth = 4; c.lineJoin = 'round'; c.strokeStyle = n.o ? f.d : '#3d3222'; c.strokeText(txt, n.x, y + gr * 0.08); c.fillStyle = '#fff'; c.fillText(txt, n.x, y + gr * 0.08);
    // Käferart gross neben der Zahl, damit man die Konter sofort sieht
    if (n.o && !this.demo) { const R0 = ho * 0.86, ax = n.x - br / 2 - R0 * 0.72; c.fillStyle = 'rgba(0,0,0,.35)'; ell(c, ax, y + 3, R0, R0); c.fill(); c.fillStyle = '#fff8dc'; ell(c, ax, y, R0, R0); c.fill(); c.strokeStyle = f.d; c.lineWidth = 2.5; c.stroke(); const q = krabbler(n.art, n.o, 1), m = R0 * 3.14 / q.width; c.save(); c.translate(ax, y); c.rotate(-0.5); c.scale(m, m); c.drawImage(q, -q.width / 2, -q.height / 2); c.restore(); }
    c.restore();
    if (ui.zug && ui.zug.nach === n.i && !g.freund(n.o, 1) && !ui.zug.sp) this.vorteil(n, ui.zug);
  }
  vorteil(n, zug) {
    const g = this.g, c = this.c; let vor = 0, nach = 0; for (const i of zug.von) { const a = g.n[i].art; if (n.o && ARTEN[a].gut === n.art) vor++; if (n.o && ARTEN[n.art].gut === a) nach++; }
    const txt = vor > nach ? spr('Vorteil +12 %') : nach > vor ? spr('Nachteil') : null; if (!txt) return; const s = Math.max(22, 15 / this.s), y = n.y - n.r - s * 1.7; c.font = `800 ${s}px Grandstander,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; const b = c.measureText(txt).width + s * 1.2; c.fillStyle = vor > nach ? '#1c8f4b' : '#b5301c'; c.beginPath(); c.roundRect(n.x - b / 2, y - s * 0.8, b, s * 1.6, s * 0.8); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2.5; c.stroke(); c.fillStyle = '#fff'; c.fillText(txt, n.x, y + s * 0.08);
  }
  fahne(n, f, t) { const c = this.c, x = n.x - n.r * 0.2, y = n.y - n.r * 0.72, w = ruhig ? 0 : Math.sin(t * 3 + n.i) * 3; c.strokeStyle = '#4a3420'; c.lineWidth = 3.2; c.lineCap = 'round'; linie(c, x, y + 10, x, y - 28); c.fillStyle = f.a; c.strokeStyle = f.d; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y - 29); if (n.o === 1) { c.quadraticCurveTo(x + 16, y - 40 + w, x + 30, y - 21 + w); c.quadraticCurveTo(x + 14, y - 6 + w, x, y - 11); } else if (n.o === 2) { c.lineTo(x + 30, y - 20 + w); c.lineTo(x, y - 10); } else if (n.o === 3) { c.lineTo(x + 29, y - 29 + w); c.lineTo(x + 20, y - 20 + w); c.lineTo(x + 29, y - 11 + w); c.lineTo(x, y - 10); } else if (n.o === 5) { c.lineTo(x + 28, y - 29 + w); c.lineTo(x + 22, y - 25 + w); c.lineTo(x + 28, y - 20 + w); c.lineTo(x + 22, y - 15 + w); c.lineTo(x + 28, y - 11 + w); c.lineTo(x, y - 10); } else if (n.o === 6) { c.lineTo(x + 14, y - 33 + w); c.arc(x + 17, y - 20 + w, 12, -1.6, 1.6); c.lineTo(x, y - 10); } else { c.lineTo(x + 26, y - 29 + w); c.lineTo(x + 26, y - 11 + w); c.lineTo(x, y - 10); } c.closePath(); c.fill(); c.stroke(); }
  zucker(x, y, f, t) { const c = this.c; c.save(); c.translate(x, y); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 6; ell(c, 0, 0, 25, 25); c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.arc(0, 0, 25, -Math.PI / 2, -Math.PI / 2 + TAU * f); c.stroke(); c.fillStyle = '#fdfdff'; c.beginPath(); c.moveTo(0, -17); c.lineTo(16, -9); c.lineTo(0, 0); c.lineTo(-16, -9); c.fill(); c.fillStyle = '#d5e3f0'; c.beginPath(); c.moveTo(-16, -9); c.lineTo(0, 0); c.lineTo(0, 18); c.lineTo(-16, 8); c.fill(); c.fillStyle = '#b2c7dc'; c.beginPath(); c.moveTo(16, -9); c.lineTo(0, 0); c.lineTo(0, 18); c.lineTo(16, 8); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2; for (let i = 0; i < 3; i++) { const q = (t * 0.9 + i / 3) % 1, a = Math.sin(q * Math.PI) * 6, px = [-19, 15, 2][i], py = [-15, -17, 11][i]; linie(c, px - a, py, px + a, py); linie(c, px, py - a, px, py + a); } c.restore(); }
  ast(p, rest, t) { const c = this.c, a = Math.min(1, rest); c.save(); c.globalAlpha = a; c.translate(p.x, p.y); c.rotate(p.w + 1.35); c.lineCap = 'round'; c.strokeStyle = 'rgba(16,12,6,.3)'; c.lineWidth = 24; linie(c, -62, 9, 62, 9); c.strokeStyle = '#4a3220'; c.lineWidth = 22; linie(c, -62, 0, 62, -3); c.lineWidth = 9; linie(c, -22, 0, -44, -30); linie(c, 24, -2, 44, 28); c.strokeStyle = '#7a5637'; c.lineWidth = 9; linie(c, -60, -4, 60, -7); c.fillStyle = '#d8ac73'; ell(c, 66, -3, 6, 11); c.fill(); c.fillStyle = '#6fa844'; for (const [x, y, w] of [[-48, -36, 0.6], [-36, -40, 2], [48, 34, 1], [36, 36, 2.4], [-52, -24, 3]]) { ell(c, x, y, 13, 6, w); c.fill(); } c.restore(); c.globalAlpha = 1; c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 6; ell(c, p.x, p.y, 17, 17); c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.arc(p.x, p.y, 17, -Math.PI / 2, -Math.PI / 2 + TAU * rest / REGEL.astZeit); c.stroke(); }
  vogel(v, t) {
    const c = this.c, n = this.g.n[v.n], f = Math.max(0, v.t / REGEL.vogelWarn), zu = v.t <= 0, r = n.r * (1.5 + f * 1.4); c.strokeStyle = `rgba(255,70,50,${0.6 + Math.sin(t * 9) * 0.3})`; c.lineWidth = 6; c.setLineDash([16, 12]); c.lineDashOffset = -t * 40; ell(c, n.x, n.y, r, r); c.stroke(); c.setLineDash([]);
    const w = t * 1.5, bx = zu ? n.x + 10 + (-v.t) * 260 : n.x + Math.cos(w) * 250 * f, by = zu ? n.y - 46 - (-v.t) * 260 : n.y - 60 + Math.sin(w) * 150 * f - 60 * f, s = 1.5 + f * 0.8, fl = ruhig ? 0.4 : Math.sin(t * 13) * 0.55;
    c.save(); c.translate(bx + 40 * s, by + 70 * s); c.scale(s, s); c.fillStyle = 'rgba(10,16,10,.28)'; ell(c, 0, 0, 34, 15); c.fill(); ell(c, 0, 0, 13, 42); c.fill(); c.restore();
    c.save(); c.translate(bx, by); c.rotate(zu ? -0.8 : Math.cos(w) * 0.25); c.scale(s, s); c.fillStyle = '#33566f'; for (const k of [-1, 1]) { c.save(); c.scale(1, k); c.rotate(fl * 0.3); c.beginPath(); c.moveTo(12, 6); c.quadraticCurveTo(4, 46 + fl * 8, -22, 50 + fl * 10); c.quadraticCurveTo(-12, 26, -14, 6); c.fill(); c.fillStyle = '#e9f0f2'; c.beginPath(); c.moveTo(6, 16); c.quadraticCurveTo(-2, 32, -14, 38); c.lineTo(-11, 30); c.quadraticCurveTo(-2, 24, 0, 14); c.fill(); c.fillStyle = '#33566f'; c.restore(); }
    c.beginPath(); c.moveTo(-18, -5); c.lineTo(-46, -10); c.lineTo(-42, 0); c.lineTo(-46, 10); c.lineTo(-18, 5); c.fill(); c.fillStyle = '#dcc13a'; ell(c, 0, 0, 24, 13); c.fill(); c.fillStyle = '#7c9440'; ell(c, -3, -3, 19, 8); c.fill(); c.fillStyle = '#1c2530'; ell(c, 22, 0, 12, 11); c.fill(); c.fillStyle = '#fff'; ell(c, 21, -7, 6, 3.4); c.fill(); ell(c, 21, 7, 6, 3.4); c.fill(); c.fillStyle = '#4a4238'; c.beginPath(); c.moveTo(32, -3.4); c.lineTo(44, 0); c.lineTo(32, 3.4); c.fill(); c.restore();
  }
  spinne(p, s, t, o = 0) {
    const c = this.c; c.save(); c.translate(p.x, p.y); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 1.5; if (o) { c.scale(0.82, 0.82); c.fillStyle = FARBE[o].a + '66'; c.strokeStyle = FARBE[o].a; c.lineWidth = 4; ell(c, 0, 0, 38, 33); c.fill(); c.stroke(); } else for (let i = 0; i < 10; i++) { const w = i / 10 * TAU; linie(c, 0, 0, Math.cos(w) * 66, Math.sin(w) * 58); } if (!o) for (let r = 1; r < 5; r++) { c.beginPath(); for (let i = 0; i <= 10; i++) { const w = i / 10 * TAU, x = Math.cos(w) * r * 15, y = Math.sin(w) * r * 13; if (!i) c.moveTo(x, y); else { const m = w - TAU / 20; c.quadraticCurveTo(Math.cos(m) * r * 12.6, Math.sin(m) * r * 11, x, y); } } c.stroke(); }
    const biss = Math.max(0, 1 - (this.g.t - s.biss) * 5), sch = 1 + biss * 0.14; c.scale(sch, sch); c.rotate(p.w + Math.sin(t * 1.3) * 0.12); c.fillStyle = 'rgba(16,10,20,.32)'; ell(c, 5, 9, 26, 17); c.fill();
    c.strokeStyle = '#2b1e30'; c.lineWidth = 4.2; c.lineCap = 'round'; c.lineJoin = 'round'; for (let i = 0; i < 4; i++) for (const v of [-1, 1]) { const b = Math.sin(t * 2.4 + i * 1.7 + v) * 3, x = 10 - i * 6; linie(c, x, v * 6, x + (1.5 - i) * 9, v * 24 + b, x + (1.5 - i) * 18, v * 40 + b); } c.lineWidth = 1.8; c.strokeStyle = '#b59ac2'; for (let i = 0; i < 4; i++) for (const v of [-1, 1]) { const b = Math.sin(t * 2.4 + i * 1.7 + v) * 3, x = 10 - i * 6; linie(c, x + (1.5 - i) * 7, v * 19 + b * 0.8, x + (1.5 - i) * 9, v * 24 + b); }
    c.fillStyle = '#3b2a42'; ell(c, -14, 0, 19, 16); c.fill(); c.fillStyle = '#5b4366'; ell(c, -16, -4, 13, 8); c.fill(); c.fillStyle = '#f3c9d6'; for (const [x, y] of [[-24, 0], [-16, 0], [-8, 0]]) { ell(c, x, y, 2.6, 4.2); c.fill(); } c.fillStyle = '#2b1e30'; ell(c, 9, 0, 11, 9.4); c.fill(); c.fillStyle = '#ffe9a8'; for (const [x, y, r] of [[16, -3, 2.3], [16, 3, 2.3], [13, -6, 1.5], [13, 6, 1.5]]) { ell(c, x, y, r, r); c.fill(); } c.strokeStyle = '#f0e0c8'; c.lineWidth = 2.4; linie(c, 19, -3, 24 + biss * 5, -1.5); linie(c, 19, 3, 24 + biss * 5, 1.5); c.restore(); this.balken(p.x, p.y - (o ? 44 : 58), s.hp / s.max, o ? FARBE[o].a : '#c79ad8', Math.ceil(s.hp));
  }
  balken(x, y, f, farbe, txt) { const c = this.c; c.fillStyle = 'rgba(20,12,20,.78)'; c.beginPath(); c.roundRect(x - 34, y - 8, 68, 16, 8); c.fill(); c.fillStyle = farbe; c.beginPath(); c.roundRect(x - 32, y - 6, Math.max(6, 64 * Math.max(0, f)), 12, 6); c.fill(); if (txt != null) { c.font = '800 15px Grandstander,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText(txt, x, y + 1); } }
  hornisse(h, t) {
    const c = this.c, flug = h.modus === 'hin' || h.modus === 'rueck', hoch = h.modus === 'heim' ? 14 : flug ? 46 : 16; c.fillStyle = 'rgba(16,12,8,.3)'; ell(c, h.x + 16, h.y + hoch, 27, 13); c.fill(); c.save(); c.translate(h.x, h.y + (flug && !ruhig ? Math.sin(t * 9) * 4 : 0)); c.rotate(flug ? h.w : Math.sin(t * (h.modus === 'frisst' ? 9 : 1.4)) * 0.16 - 0.5); c.scale(1.22, 1.22);
    const fl = ruhig ? 0.5 : Math.abs(Math.sin(t * (h.modus === 'heim' ? 3 : 46))); c.fillStyle = `rgba(232,246,255,${0.5 + fl * 0.25})`; c.strokeStyle = 'rgba(120,150,170,.7)'; c.lineWidth = 1.1; for (const v of [-1, 1]) { ell(c, -3, v * (15 + fl * 5), 8, 18, v * (0.55 - fl * 0.5)); c.fill(); c.stroke(); ell(c, 6, v * (17 + fl * 5), 8.5, 21, v * (-0.2 - fl * 0.35)); c.fill(); c.stroke(); }
    c.strokeStyle = '#4a2512'; c.lineWidth = 2.6; c.lineCap = 'round'; for (let i = 0; i < 3; i++) for (const v of [-1, 1]) linie(c, 8 - i * 5, v * 5, 5 - i * 9, v * 14, 1 - i * 10, v * 17);
    c.save(); ell(c, -17, 0, 18, 10); c.clip(); c.fillStyle = '#ffc928'; c.fillRect(-36, -12, 40, 24); c.fillStyle = '#32170c'; for (const x of [-7, -15, -23]) c.fillRect(x, -12, 4.4, 24); c.fillStyle = 'rgba(255,255,255,.35)'; ell(c, -16, -5, 14, 2.4); c.fill(); c.restore(); c.fillStyle = '#32170c'; c.beginPath(); c.moveTo(-34, -2.4); c.lineTo(-44, 0); c.lineTo(-34, 2.4); c.fill();
    c.fillStyle = '#5a2a14'; ell(c, 7, 0, 10, 8.6); c.fill(); c.fillStyle = '#7f4220'; ell(c, 5, -3, 6, 3); c.fill(); c.fillStyle = '#f2a516'; ell(c, 20, 0, 8, 8.4); c.fill(); c.fillStyle = '#2a120a'; ell(c, 22, -5.4, 3, 4, 0.4); c.fill(); ell(c, 22, 5.4, 3, 4, -0.4); c.fill(); c.strokeStyle = '#5a2a14'; c.lineWidth = 2; linie(c, 26, -3, 33, -9, 38, -7); linie(c, 26, 3, 33, 9, 38, 7); c.restore(); this.balken(h.x, h.y - 50, h.hp / h.max, '#ffb01f', Math.ceil(h.hp));
  }
  finger(f, t) { const g = this.g, c = this.c, r = g.route(f.von, f.nach, 1); if (!r) return; const e = g.kante(r.r[0], r.r[1]), q = (t * 0.45) % 1, k = Math.min(1, q * 1.35), p = g.punkt(e, (e.a === r.r[0] ? k : 1 - k) * e.len); c.globalAlpha = q > 0.85 ? (1 - q) / 0.15 : 1; c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 4; ell(c, p.x, p.y, 20 + Math.sin(t * 6) * 3, 20 + Math.sin(t * 6) * 3); c.stroke(); c.save(); c.translate(p.x + 3, p.y + 4); c.rotate(-0.35); c.fillStyle = '#fff'; c.strokeStyle = '#1d3a2b'; c.lineWidth = 3; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-6, 0); c.quadraticCurveTo(0, -8, 6, 0); c.lineTo(6, 20); c.lineTo(22, 25); c.quadraticCurveTo(28, 29, 25, 40); c.lineTo(21, 54); c.lineTo(-3, 54); c.lineTo(-17, 36); c.quadraticCurveTo(-16, 28, -6, 32); c.closePath(); c.fill(); c.stroke(); c.restore(); c.globalAlpha = 1; }
}
