/* ===== Geräusche: alle im Browser erzeugt, keine fremden Aufnahmen =====
   Jedes Geräusch wird beim Start einmal in mehreren Varianten ausgerechnet und danach nur noch abgespielt.
   Töne liegen auf der d-Moll-Pentatonik der Musik und wandern mit ihrer Tonart mit (tonart), damit nichts schief klingt.
   Neue Geräusche in KLANG eintragen: [Länge in s, Varianten, gestimmt?, Bauplan]. Danach node test/klang.js */
const MUSIKLAUT = 0.34, PENTA = [62, 65, 67, 69, 72, 74, 77, 79, 81, 84, 86, 89, 91, 93, 96, 98];

// Werkzeugkasten zum Bauen eines Geräuschs in einem Offline-Kontext
class Werkstatt {
  constructor(c) { this.c = c; this.aus = c.destination; }
  huelle(t, l, v, an = 0.004) { const g = this.c.createGain(); g.gain.setValueAtTime(0, 0); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + an); g.gain.exponentialRampToValueAtTime(0.0006, t + Math.max(l, an + 0.01)); return g; }
  // Ton: gleitet von f nach z
  ton(f, t, l, v, { z = f, typ = 'sine', an = 0.004, gleit = l, vib = 0, tempo = 9, ziel = this.aus } = {}) { const o = this.c.createOscillator(), g = this.huelle(t, l, v, an); o.type = typ; o.frequency.setValueAtTime(f, t); if (z !== f) o.frequency.exponentialRampToValueAtTime(z, t + gleit); if (vib) { const q = this.c.createOscillator(), w = this.c.createGain(); q.frequency.value = tempo; w.gain.value = vib; q.connect(w); w.connect(o.detune); q.start(t); q.stop(t + l); } o.connect(g); g.connect(ziel); o.start(t); o.stop(t + l + 0.02); }
  rausch(t, l, v, f, { z = f, q = 1, typ = 'bandpass', an = 0.002, ziel = this.aus } = {}) { const c = this.c, n = Math.ceil((l + 0.05) * c.sampleRate), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0), s = c.createBufferSource(), x = c.createBiquadFilter(), g = this.huelle(t, l, v, an); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; s.buffer = b; x.type = typ; x.Q.value = q; x.frequency.setValueAtTime(f, t); if (z !== f) x.frequency.exponentialRampToValueAtTime(z, t + l); s.connect(x); x.connect(g); g.connect(ziel); s.start(t); }
  // Holzstab wie auf einem Marimbafon: warm, kurz, freundlich
  stab(m, t, v, l = 0.42) { const f = hz(m); this.ton(f, t, l, v); this.ton(f * 3.93, t, l * 0.28, v * 0.3); this.ton(f * 9.2, t, 0.05, v * 0.1); this.rausch(t, 0.018, v * 0.35, 2600); }
  glocke(m, t, v, l = 0.9) { const f = hz(m); [[1, 1], [2.01, 0.45], [3.02, 0.2], [5.4, 0.1]].forEach(([k, a], i) => this.ton(f * k, t, l / (1 + i * 0.55), v * a)); }
  // Blase: Tonhöhe schnellt hoch, das klingt nach «plopp»
  blase(f, t, v, l = 0.09) { this.ton(f, t, l, v, { z: f * 2.3, gleit: l * 0.7 }); }
  // Käferstimme: winziger Kehlkopf durch zwei Resonanzen
  stimme(f, z, t, l, v, hell = 1) { const c = this.c, ein = c.createGain(), g = this.huelle(t, l, v, 0.02); for (const [ff, q, a] of [[950 * hell, 4, 1], [2300 * hell, 6, 0.7], [3900 * hell, 7, 0.25]]) { const b = c.createBiquadFilter(), w = c.createGain(); b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(ff * 0.75, t); b.frequency.linearRampToValueAtTime(ff * 1.12, t + l * 0.6); w.gain.value = a * 2.6; ein.connect(b); b.connect(w); w.connect(g); } g.connect(this.aus); this.ton(f, t, l + 0.05, 0.9, { z, typ: 'sawtooth', an: 0.012, gleit: l * 0.7, vib: 28, tempo: 13, ziel: ein }); }
  fuss(t, v) { this.rausch(t, 0.02, v, 2500 + Math.random() * 2600, { q: 2.5 }); this.ton(330 + Math.random() * 190, t, 0.022, v * 0.5, { z: 210 }); }
  wumms(t, v, f = 120, l = 0.28) { this.ton(f, t, l, v, { z: f * 0.38, gleit: l * 0.6 }); }
}
const zuf = (a, b) => a + Math.random() * (b - a);
const KLANG = {
  // Oberfläche
  klick: [0.12, 3, false, w => { w.blase(zuf(500, 560), 0, 0.42, 0.06); w.rausch(0, 0.012, 0.22, 3200); }],
  nimm: [0.16, 2, true, w => { w.blase(hz(69), 0, 0.34, 0.08); w.ton(hz(81), 0.03, 0.1, 0.12); }],
  ziel: [0.18, 1, true, w => w.stab(86, 0, 0.24, 0.16)],
  nein: [0.3, 2, false, w => { w.stimme(330, 250, 0, 0.1, 0.55, 0.8); w.stimme(270, 185, 0.13, 0.14, 0.55, 0.75); }],
  // Käfer
  los: [0.62, 4, false, w => { for (let i = 0; i < 11; i++) w.fuss(0.02 + i * 0.047 + zuf(0, 0.016), 0.3 * (1 - i / 16)); w.rausch(0, 0.26, 0.16, 700, { z: 2600, an: 0.07 }); w.stimme(zuf(520, 640), zuf(900, 1080), 0.03, 0.15, 0.5, 1.25); }],
  heer: [0.95, 3, false, w => { for (let i = 0; i < 26; i++) w.fuss(0.02 + i * 0.03 + zuf(0, 0.02), 0.34 * (1 - i / 34)); w.rausch(0, 0.36, 0.24, 500, { z: 2300, an: 0.1 }); for (let i = 0; i < 4; i++) w.stimme(zuf(430, 700), zuf(800, 1150), 0.03 + i * 0.045, 0.2, 0.34, zuf(1.05, 1.35)); w.wumms(0.02, 0.3, 130); }],
  treffer: [0.13, 5, false, w => { w.rausch(0, 0.04, 0.34, zuf(1100, 2100), { z: 600, q: 1.6 }); w.ton(zuf(210, 270), 0, 0.075, 0.42, { z: 105 }); }],
  dumpf: [0.18, 4, false, w => { w.ton(zuf(150, 185), 0, 0.13, 0.6, { z: 72 }); w.rausch(0, 0.045, 0.2, 520); }],
  stab: [0.36, 1, true, w => w.stab(74, 0, 0.4, 0.3)],
  tot: [0.2, 6, false, w => { w.stimme(zuf(880, 1150), zuf(380, 520), 0, 0.1, 0.34, 1.35); w.blase(zuf(300, 420), 0.085, 0.22, 0.05); }],
  schuss: [0.24, 4, false, w => { w.rausch(0, 0.09, 0.34, 1500, { z: 420, q: 0.9 }); w.blase(zuf(260, 320), 0, 0.5, 0.07); w.rausch(0.04, 0.16, 0.06, 4200, { z: 1800 }); }],
  // Grosse Momente
  gewonnen: [1.05, 3, true, w => { w.wumms(0, 0.5, 150, 0.22); w.blase(240, 0, 0.45, 0.12); [74, 77, 81, 86].forEach((m, i) => w.stab(m, 0.05 + i * 0.068, 0.36, 0.5)); w.glocke(98, 0.27, 0.07, 0.7); for (let i = 0; i < 6; i++) w.stimme(zuf(520, 820), zuf(980, 1350), 0.16 + zuf(0, 0.12), zuf(0.18, 0.3), 0.18, zuf(1.05, 1.45)); }],
  verloren: [0.95, 2, true, w => { w.wumms(0, 0.55, 110, 0.34); [69, 65, 62].forEach((m, i) => { w.stab(m, 0.05 + i * 0.13, 0.32, 0.4); w.ton(hz(m - 12), 0.05 + i * 0.13, 0.3, 0.16, { typ: 'triangle' }); }); w.stimme(520, 300, 0.2, 0.36, 0.42, 1); }],
  warnung: [0.42, 1, true, w => { w.stab(81, 0, 0.32, 0.16); w.stab(77, 0.13, 0.32, 0.22); w.ton(hz(65), 0, 0.3, 0.12, { typ: 'triangle' }); }],
  turm: [0.62, 2, true, w => { w.rausch(0, 0.2, 0.2, 380, { z: 900 }); w.ton(hz(50), 0, 0.3, 0.5, { z: hz(74), gleit: 0.22, vib: 45, tempo: 17 }); w.blase(hz(69), 0.24, 0.42, 0.1); w.stab(86, 0.3, 0.26, 0.3); }],
  mut: [0.8, 1, true, w => { w.ton(hz(50), 0, 0.32, 0.3, { typ: 'triangle' }); [74, 81, 86].forEach((m, i) => w.glocke(m, i * 0.07, 0.24, 0.62)); }],
  zucker: [1.1, 2, true, w => { w.rausch(0, 0.24, 0.07, 5200, { z: 2300, an: 0.1 }); w.blase(420, 0.24, 0.34); [98, 93, 96, 101, 105].forEach((m, i) => w.glocke(m, 0.27 + i * 0.075, 0.1, 0.55)); }],
  strasse: [0.6, 1, true, w => { w.stab(74, 0, 0.36, 0.2); w.stab(81, 0.1, 0.38, 0.32); for (let i = 0; i < 7; i++) w.fuss(0.18 + i * 0.05, 0.24 * (1 - i / 9)); }],
  tausch: [0.62, 2, true, w => { w.ton(hz(62), 0, 0.26, 0.26, { z: hz(86), typ: 'triangle', vib: 60, tempo: 22 }); w.rausch(0, 0.24, 0.1, 900, { z: 4200, an: 0.1 }); w.blase(hz(74), 0.25, 0.4); w.glocke(93, 0.28, 0.1, 0.32); }],
  opfer: [0.75, 1, true, w => { w.ton(hz(86), 0, 0.42, 0.2, { z: hz(62), vib: 50, tempo: 14 }); [62, 69, 77].forEach((m, i) => w.glocke(m + 12, 0.16 + i * 0.05, 0.14, 0.55)); }],
  brut: [0.55, 3, true, w => { [62, 67, 69, 74, 77, 81].forEach((m, i) => w.blase(hz(m), i * 0.055 + zuf(0, 0.012), 0.36, 0.08)); w.stimme(680, 1000, 0.3, 0.16, 0.34, 1.4); }],
  gelernt: [0.95, 1, true, w => { [69, 74, 77, 81, 86].forEach((m, i) => w.stab(m, i * 0.055, 0.28, 0.4)); w.glocke(93, 0.28, 0.17, 0.65); w.glocke(98, 0.36, 0.1, 0.55); }],
  raserei: [1.15, 1, false, w => { [0, 0.13, 0.26].forEach((t, i) => w.wumms(t, 0.5 + i * 0.12, 135, 0.22)); for (let i = 0; i < 7; i++) w.stimme(zuf(300, 460), zuf(520, 700), 0.36 + zuf(0, 0.03), 0.42, 0.24, zuf(0.9, 1.2)); w.rausch(0.34, 0.6, 0.12, 900, { z: 3000 }); }],
  gift: [0.95, 2, false, w => { w.rausch(0, 0.26, 0.24, 1700, { z: 420 }); for (let i = 0; i < 11; i++) w.blase(zuf(130, 330), 0.12 + i * 0.062 + zuf(0, 0.03), 0.34 * (1 - i / 16), zuf(0.05, 0.1)); }],
  krone: [1.25, 1, true, w => { [62, 69, 74, 77, 81].forEach((m, i) => w.ton(hz(m), i * 0.09, 0.8 - i * 0.08, 0.17, { typ: 'triangle', an: 0.02 })); [86, 93].forEach((m, i) => w.glocke(m, 0.36 + i * 0.1, 0.16, 0.75)); w.wumms(0, 0.34, 120); }],
  tick: [0.16, 1, true, w => { w.stab(81, 0, 0.42, 0.12); w.rausch(0, 0.02, 0.2, 3600); }],
  // Tiere und Wetter
  hornisse: [2.1, 1, false, w => { const c = w.c, g = c.createGain(), f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(420, 0); f.frequency.linearRampToValueAtTime(2300, 1); f.frequency.linearRampToValueAtTime(600, 2); g.gain.setValueAtTime(0, 0); g.gain.linearRampToValueAtTime(0.22, 0.9); g.gain.linearRampToValueAtTime(0, 2.05); f.connect(g); g.connect(w.aus); for (const d of [0, 2.7, -3.9]) { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(128 + d, 0); o.frequency.linearRampToValueAtTime(176 + d, 1); o.frequency.linearRampToValueAtTime(140 + d, 2); o.connect(f); o.start(); } }],
  meise: [1.2, 1, false, w => [0, 0.36, 0.72].forEach(t => { w.ton(5100, t, 0.12, 0.17, { z: 4900, an: 0.012 }); w.ton(3650, t + 0.15, 0.16, 0.2, { z: 3500, an: 0.012 }); })],
  pick: [0.7, 2, false, w => { w.rausch(0, 0.24, 0.3, 500, { z: 2800, an: 0.17 }); w.wumms(0.2, 0.75, 170, 0.2); w.rausch(0.2, 0.06, 0.55, 1900); w.rausch(0.3, 0.3, 0.2, 900, { z: 300 }); }],
  donner: [2.4, 2, false, w => { w.rausch(0, 0.09, 0.4, 2400, { z: 700, q: 0.6 }); w.rausch(0.03, 2.2, 3.4, 210, { z: 60, typ: 'lowpass', q: 0.4, an: 0.05 }); for (let i = 0; i < 5; i++) w.rausch(0.15 + i * 0.24 + zuf(0, 0.1), 0.6, 1.5, zuf(120, 240), { typ: 'lowpass', an: 0.08 }); }],
  ast: [0.95, 2, false, w => { [0, 0.05, 0.13].forEach(t => { w.rausch(t, 0.045, 0.55, zuf(1300, 2300), { q: 2 }); w.ton(zuf(300, 420), t, 0.05, 0.3, { z: 160 }); }); w.wumms(0.3, 0.7, 115, 0.26); for (let i = 0; i < 9; i++) w.rausch(0.3 + i * 0.05, 0.12, 0.1, zuf(2800, 5200), { q: 0.7 }); }],
  nebel: [1.7, 1, true, w => { w.rausch(0, 1.6, 0.13, 420, { z: 900, an: 0.7 }); [62, 69, 74].forEach(m => w.ton(hz(m), 0, 1.6, 0.09, { an: 0.6, vib: 12, tempo: 4 })); }],
  regen: [3, 1, false, w => { w.rausch(0, 3, 0, 1000); const c = w.c, n = 3 * c.sampleRate, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0), s = c.createBufferSource(), h = c.createBiquadFilter(); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * 0.2 + (Math.random() < 0.0009 ? zuf(-1, 1) : 0); h.type = 'bandpass'; h.frequency.value = 2400; h.Q.value = 0.35; s.buffer = b; s.connect(h); h.connect(w.aus); s.start(); }],
  spinne: [0.75, 1, false, w => { for (let i = 0; i < 8; i++) w.fuss(i * 0.028, 0.42); w.stimme(760, 240, 0.08, 0.42, 0.6, 0.9); w.wumms(0.4, 0.5, 130); }],
  welle: [1.1, 1, true, w => { [50, 57].forEach(m => w.ton(hz(m), 0, 1, 0.3, { typ: 'sawtooth', an: 0.09 })); w.wumms(0, 0.5, 110); w.wumms(0.24, 0.5, 110); }],
  // Sonderereignisse in eigenen Karten
  beben: [2.6, 2, false, w => { w.rausch(0, 2.4, 2.6, 150, { z: 55, typ: 'lowpass', q: 0.5, an: 0.12 }); for (let i = 0; i < 9; i++) { w.wumms(0.05 + i * 0.2 + zuf(0, 0.08), 0.42 * (1 - i / 13), zuf(70, 110), 0.24); w.rausch(0.1 + i * 0.21, 0.12, 0.2, zuf(500, 1400)); } }],
  heu: [3.4, 1, false, w => { const c = w.c, g = c.createGain(), f = c.createBiquadFilter(), am = c.createOscillator(), ag = c.createGain(); f.type = 'bandpass'; f.Q.value = 0.8; f.frequency.setValueAtTime(700, 0); f.frequency.linearRampToValueAtTime(2300, 1.6); f.frequency.linearRampToValueAtTime(600, 3.3); g.gain.setValueAtTime(0, 0); g.gain.linearRampToValueAtTime(0.42, 1.5); g.gain.linearRampToValueAtTime(0, 3.35); am.frequency.value = 31; ag.gain.value = 0.2; am.connect(ag); ag.connect(g.gain); am.start(0); am.stop(3); f.connect(g); g.connect(w.aus); for (const d of [0, 7, -9, 15, 23]) { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 212 + d; const q = c.createGain(); q.gain.value = 0.24; o.connect(q); q.connect(f); o.start(); } }],
  zapfen: [0.7, 3, false, w => { w.wumms(0, 0.85, 150, 0.24); w.rausch(0, 0.05, 0.5, 1500); for (let i = 0; i < 6; i++) w.rausch(0.04 + i * 0.05, 0.06, 0.16 * (1 - i / 8), zuf(900, 2600), { q: 2 }); }],
  graben: [1.1, 1, false, w => { for (let i = 0; i < 6; i++) { w.rausch(i * 0.13, 0.11, 0.42, zuf(380, 700), { z: 260, q: 1.4 }); w.wumms(i * 0.13, 0.2, 100, 0.1); } w.stimme(420, 760, 0.8, 0.16, 0.42, 0.9); }],
  hitze: [1.8, 1, true, w => { w.rausch(0, 1.7, 0.12, 5200, { z: 3200, an: 0.6 }); [81, 86, 89].forEach((m, i) => w.ton(hz(m), i * 0.12, 1.4, 0.07, { an: 0.4, vib: 9, tempo: 6 })); w.ton(hz(50), 0, 1.5, 0.18, { typ: 'triangle', an: 0.3 }); }],
  mond: [2.1, 1, true, w => { [62, 69, 74, 77].forEach((m, i) => w.ton(hz(m), i * 0.1, 1.8, 0.11, { an: 0.45, vib: 6, tempo: 4 })); w.ton(330, 0.35, 1.1, 0.14, { z: 520, an: 0.25, gleit: 0.5, vib: 16, tempo: 5 }); [93, 98, 101].forEach((m, i) => w.glocke(m, 0.5 + i * 0.16, 0.08, 0.9)); }],
  // Abschluss. stern spielt im D-Dur des Schlussakkords
  stern: [0.9, 1, false, w => { w.wumms(0, 0.3, 190, 0.14); w.glocke(86, 0, 0.36, 0.8); w.stab(98, 0.01, 0.2, 0.3); w.rausch(0.02, 0.4, 0.05, 6800, { an: 0.03 }); }],
  zaehl: [0.06, 1, false, w => w.stab(93, 0, 0.18, 0.045)], konfetti: [0.5, 2, false, w => { w.wumms(0, 0.42, 230, 0.12); w.rausch(0, 0.06, 0.5, 1500); for (let i = 0; i < 9; i++) w.rausch(0.08 + i * 0.04, 0.05, 0.08, zuf(3000, 7000)); }],
  sieg: [1.7, 1, false, w => { [62, 69, 74, 78, 81, 86].forEach((m, i) => { w.stab(m, i * 0.11, 0.34, 0.6); w.ton(hz(m), i * 0.11, 0.6, 0.12, { typ: 'triangle' }); }); [74, 78, 81, 86].forEach(m => w.glocke(m, 0.72, 0.14, 0.95)); }],
  aus: [1.5, 1, false, w => [69, 65, 64, 62].forEach((m, i) => { w.stab(m, i * 0.24, 0.34, 0.6); w.ton(hz(m - 12), i * 0.24, 0.5, 0.18, { typ: 'triangle' }); })],
  // Für Gold und Skins vorbereitet
  muenze: [0.6, 3, true, w => { w.glocke(93, 0, 0.2, 0.2); w.glocke(98, 0.065, 0.26, 0.5); w.rausch(0, 0.015, 0.2, 6000); }],
  skin: [1.6, 1, true, w => { w.rausch(0, 0.5, 0.1, 700, { z: 6000, an: 0.4 }); [62, 69, 74, 77, 81, 86].forEach((m, i) => w.stab(m, i * 0.06, 0.26, 0.4)); [86, 89, 93, 98].forEach(m => w.glocke(m, 0.46, 0.15, 1.05)); w.wumms(0.46, 0.42, 150); }]
};
// Reihenfolge beim Ausrechnen: Was zuerst gebraucht wird, kommt zuerst
const KLANGFOLGE = [...new Set(['klick', 'nimm', 'ziel', 'los', 'treffer', 'stab', 'gewonnen', 'nein', ...Object.keys(KLANG)])];
async function baueKlang(k, sr) { const [l, zahl, , bau] = KLANG[k], C = window.OfflineAudioContext || window.webkitOfflineAudioContext, R = []; for (let i = 0; i < zahl; i++) { const c = new C(1, Math.ceil(l * sr), sr); bau(new Werkstatt(c)); R.push(await c.startRendering()); } return R; }

// Ausgang: Musik und Geräusche haben je einen Verdichter, danach kommt eine gemeinsame Grenze. So kann auch der lauteste Moment nicht übersteuern
function baueKette(a) {
  const druck = a.createDynamicsCompressor(), grenze = a.createDynamicsCompressor(), eng = a.createGain(), rund = a.createWaveShaper(), kv = new Float32Array(2049);
  druck.threshold.value = -14; druck.ratio.value = 4; druck.attack.value = 0.003; druck.release.value = 0.16; grenze.threshold.value = -5; grenze.knee.value = 3; grenze.ratio.value = 14; grenze.attack.value = 0.002; grenze.release.value = 0.12;
  eng.gain.value = 1 / 3; for (let i = 0; i < 2049; i++) { const x = (i / 1024 - 1) * 3, b = Math.abs(x); kv[i] = Math.sign(x) * (b < 0.7 ? b : 0.7 + 0.26 * Math.tanh((b - 0.7) / 0.26)); } rund.curve = kv;
  druck.connect(grenze); grenze.connect(eng); eng.connect(rund); rund.connect(a.destination); const musik = a.createGain(); musik.gain.value = MUSIKLAUT; musik.connect(grenze); return { effekte: druck, musik, ende: grenze };
}

class Ton {
  constructor() { this.an = true; this.musik = true; this.letzt = {}; this.k = {}; this.stimmen = 0; this.dran = {}; }
  start() {
    if (this.ac) { this.ac.resume?.(); return; }
    try {
      const A = window.AudioContext || window.webkitAudioContext, a = this.ac = new A(), kette = baueKette(a);
      this.laut = a.createGain(); this.laut.gain.value = 1.1; this.laut.connect(kette.effekte);
      this.mus = kette.musik; this.mus.gain.value = this.musik ? MUSIKLAUT : 0; this.senke = a.createGain(); this.mus.disconnect(); this.mus.connect(this.senke); this.senke.connect(kette.ende);
      this.m = new Musik(a, this.mus); this.fertig = this.lade(); this.m.lade().catch(() => { }); setInterval(() => this.takt(), 90);
    } catch (e) { this.ac = null; }
  }
  async lade() { for (const k of KLANGFOLGE) try { this.k[k] = await baueKlang(k, this.ac.sampleRate); if (this.offen?.k === k && performance.now() - this.offen.t < 250) this.spiel(k); } catch (e) { } }
  // Halbtöne, um die die Musik gerade verschoben ist (siehe tr in musik.js)
  tonart() { return this.musik && this.m ? [0, 2, 0, -2][Math.floor(Math.floor(this.m.schritt / 16) / 32) % 4] : 0; }
  // k = Name, pause = kürzester Abstand in s, v = Lautstärke, stufe = Halbtöne, pan = links/rechts
  spiel(k, pause = 0.05, { v = 1, stufe = 0, pan = 0, nach = 0 } = {}) {
    if (!this.an || !this.ac) return; const a = this.ac, t = a.currentTime; if (t - (this.letzt[k] ?? -9) < pause) return; const L = this.k[k]; if (!L) { this.offen = { k, t: performance.now() }; return; } if (this.stimmen > 22 && v < 0.6) return; this.letzt[k] = t;
    let i = Math.floor(Math.random() * L.length); if (L.length > 1 && i === this.dran[k]) i = (i + 1) % L.length; this.dran[k] = i;
    const s = a.createBufferSource(), g = a.createGain(), gestimmt = KLANG[k][2]; s.buffer = L[i]; s.playbackRate.value = 2 ** ((stufe + (gestimmt ? this.tonart() : 0)) / 12) * (gestimmt || stufe ? 1 : 0.95 + Math.random() * 0.1); g.gain.value = v; s.connect(g);
    if (pan && a.createStereoPanner) { const p = a.createStereoPanner(); p.pan.value = Math.max(-0.75, Math.min(0.75, pan)); g.connect(p); p.connect(this.laut); } else g.connect(this.laut);
    this.stimmen++; s.onended = () => this.stimmen--; s.start(t + nach);
  }
  // Musik kurz leiser, damit ein grosser Moment durchkommt
  ducke(auf = 0.55, l = 0.45) { if (!this.ac) return; const g = this.senke.gain, t = this.ac.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(auf, t, 0.03); g.setTargetAtTime(1, t + l, 0.3); }
  rumpel(muster) { if (this.an) try { navigator.vibrate?.(muster); } catch (e) { } }
  // Spielereignis zu Geräusch. Eigene Käfer klingen laut, fremde Kämpfe leise im Hintergrund, alles aus der richtigen Richtung
  ereignis(e, g, b) {
    if (!this.an || !this.ac) return; const n = e.n != null ? g.n[e.n] : null, x = n ? n.x : e.x, y = n ? n.y : e.y, pan = x == null ? 0 : (b.zuSchirm(x, y).x / b.w * 2 - 1) * 0.7, ich = e.o === 1, S = (k, pause, o = {}) => this.spiel(k, pause, { pan, ...o });
    switch (e.k) {
      case 'los': if (ich && e.z > 1) S(e.z > 24 ? 'heer' : 'los', 0.07, { v: Math.min(1, 0.55 + e.z / 45) }); break;
      // Je leerer das Nest, desto höher der Ton: Man hört, dass es gleich fällt
      case 'treffer': if (ich) { S('treffer', 0.045, { v: 0.62 }); if (n.o !== 1) S('stab', 0.06, { v: 0.5, stufe: PENTA[Math.max(0, Math.min(9, 9 - Math.floor(n.z * 0.7)))] - 74 }); } else if (n.o === 1) { S('dumpf', 0.06, { v: 0.7 }); if (n.z < 5) { S('warnung', 3.5, { v: 0.8 }); } } else S('treffer', 0.12, { v: 0.16 }); break;
      case 'tot': S('tot', 0.09, { v: ich ? 0.34 : 0.26 }); break;
      case 'schuss': S('schuss', 0.08, { v: ich ? 0.5 : 0.36 }); break;
      case 'erobert': if (ich) { this.ducke(); const k = Math.min(3, (b.saft?.serie || 1) - 1); S('gewonnen', 0.08, { stufe: [0, 3, 5, 7][k] }); if (k) S('konfetti', 0.1, { v: 0.6 }); this.rumpel(k ? [14, 30, 24] : 16); } else if (e.alt === 1) { this.ducke(); S('verloren', 0.1); this.rumpel([30, 40, 30]); } else S('dumpf', 0.1, { v: 0.4 }); break;
      case 'turm': if (ich) S('turm'); break; case 'gold': if (ich) S('muenze'); break; case 'mut': if (ich) S('mut'); break; case 'strasse': if (ich) S('strasse'); break; case 'umbrut': if (ich) S('tausch'); break; case 'opfer': if (ich) S('opfer'); break; case 'eilbrut': if (ich) S('brut'); break; case 'gelernt': if (ich) this.spiel('gelernt'); break;
      case 'zucker': S('zucker'); break; case 'gift': S('gift'); break; case 'raserei': this.ducke(0.7); this.spiel('raserei', 0.1, { v: ich ? 1 : 0.5 }); break;
      case 'vogel': S('meise', 0.5); break; case 'pick': S('pick'); this.rumpel(30); break; case 'ast': S('ast'); break; case 'nebel': this.spiel('nebel'); break; case 'geladen': if (ich) S('zucker'); break; case 'guss': case 'wolken': S('donner', 0.4, { v: 0.8 }); break;
      case 'ende': this.ducke(0.3, 1.1); if (g.freund(e.o, 1)) { this.spiel('gewonnen', 0, { stufe: 5 }); this.rumpel([20, 40, 60]); } break;
      case 'spinnetot': S('spinne'); break; case 'loch': S('donner'); S('ast'); break; case 'welle': this.spiel('welle'); break; case 'krone': this.ducke(0.6, 0.8); this.spiel(g.freund(e.o, 1) ? 'krone' : 'verloren'); this.zahl = null; break;
      case 'beben': this.ducke(0.5, 1.4); this.spiel('beben'); this.rumpel([60, 40, 90, 40, 60]); break; case 'schwarm': this.spiel('heu', 1, { v: 0.35 }); break; case 'schwarmda': this.ducke(0.6, 2.2); this.spiel('heu', 1); break; case 'einschlag': S('zapfen', 0.04); this.rumpel(24); break; case 'gefressen': S('pick', 0.12, { v: 0.4 }); break;
      case 'tunnel': S('graben'); break; case 'hitze': this.spiel('hitze'); break; case 'mond': this.spiel('mond'); break; case 'unruhe': this.spiel('raserei', 0.5, { v: ich ? 0.8 : 0.35 }); if (ich) this.spiel('warnung', 0.5); break; case 'frei': if (e.alt === 1) { this.ducke(); S('verloren'); } else S('dumpf'); break; case 'ruhe': if (ich) S('mut'); break;
      case 'hornisse': S('hornisse', 1, { v: 0.8 }); break; case 'hornissetot': this.ducke(); this.spiel('sieg'); this.rumpel([30, 50, 60]); break;
    }
  }
  // Zustände, die andauern: Regen und die letzten 5 Sekunden der Krone
  lage(g, still) {
    if (!this.ac) return; const nass = this.an && !still && !!g?.regen?.an; if (nass && !this.guss && this.k.regen) { const s = this.ac.createBufferSource(), q = this.ac.createGain(); s.buffer = this.k.regen[0]; s.loop = true; q.gain.value = 0; q.gain.setTargetAtTime(0.5, this.ac.currentTime, 0.7); s.connect(q); q.connect(this.laut); s.start(); this.guss = { s, q }; } else if (!nass && this.guss) { const { s, q } = this.guss; q.gain.setTargetAtTime(0, this.ac.currentTime, 0.5); s.stop(this.ac.currentTime + 2.5); this.guss = null; }
    if (still || !g || g.fertig) return; const k = g.volk.findIndex(v => v?.krone > 0); if (k < 0) { this.zahl = null; return; } const r = Math.ceil(g.regeln.halten - g.volk[k].krone); if (r <= 5 && r > 0 && r !== this.zahl) { this.zahl = r; const gut = g.freund(k, 1); this.spiel(gut ? 'tick' : 'warnung', 0, { stufe: gut ? [0, 12, 8, 5, 3, 0][r] : 0, v: 0.9 }); }
  }
  // Das Orchester steht in musik.js. Hier wird es nur am Laufen gehalten und an die Lage im Spiel angepasst
  takt() { const m = this.m; if (!m) return; const t = this.ac.currentTime; if (!this.musik || document.hidden || this.ac.state !== 'running') { m.naechst = Math.max(m.naechst, t + 0.1); return; } if (m.naechst < t) m.naechst = t + 0.05; m.plane(t + 0.35); }
  stimmung(s) { if (this.m && this.musik) this.m.setStufe(s); }
  setMusik(a) { this.musik = a; if (this.mus) this.mus.gain.setTargetAtTime(a ? MUSIKLAUT : 0, this.ac.currentTime, 0.1); }
}
