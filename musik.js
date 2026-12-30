/* ===== Musik: eigenes Orchester, komplett im Browser erzeugt =====
   Jedes Instrument wird beim Start einmal in kurze Klänge gerechnet und danach nur noch abgespielt, das schont Handys.
   stufe 0 = Menü (ruhig), 1 = Aufbau, 2 = Kampf, 3 = Entscheidung. Die Schichten blenden weich ein und aus. */
const hz = m => 440 * 2 ** ((m - 69) / 12);
// Akkorde: Grundton (Midi) und Dreiklang. Eigenes Thema in d-Moll, vier Teile zu acht Takten
const AKK = { d: [38, [62, 65, 69]], b: [34, [62, 65, 70]], f: [41, [60, 65, 69]], c: [36, [60, 64, 67]], g: [43, [62, 67, 70]], a: [45, [61, 64, 69]] };
const THEMA = [
  { akk: 'dbfcdbga', melodie: [[[0, 6, 62], [6, 2, 64], [8, 8, 69]], [[0, 6, 70], [6, 2, 69], [8, 8, 65]], [[0, 8, 72], [8, 4, 69], [12, 4, 65]], [[0, 12, 67], [12, 4, 64]], [[0, 6, 62], [6, 2, 64], [8, 8, 69]], [[0, 6, 74], [6, 2, 72], [8, 8, 70]], [[0, 4, 70], [4, 4, 69], [8, 4, 67], [12, 4, 70]], [[0, 8, 69], [8, 8, 73]]] },
  { akk: 'gdbfgbca', weich: true, melodie: [[[0, 8, 70], [8, 4, 69], [12, 4, 67]], [[0, 12, 69], [12, 4, 65]], [[0, 8, 65], [8, 4, 67], [12, 4, 70]], [[0, 16, 69]], [[0, 8, 70], [8, 8, 74]], [[0, 8, 77], [8, 8, 74]], [[0, 8, 76], [8, 8, 72]], [[0, 8, 73], [8, 8, 76]]] },
  { akk: 'dcbfgdba', gross: true, melodie: [[[0, 6, 74], [6, 2, 76], [8, 8, 77]], [[0, 6, 76], [6, 2, 74], [8, 8, 72]], [[0, 6, 74], [6, 2, 72], [8, 8, 70]], [[0, 8, 72], [8, 8, 69]], [[0, 6, 70], [6, 2, 72], [8, 8, 74]], [[0, 6, 77], [6, 2, 76], [8, 8, 74]], [[0, 4, 74], [4, 4, 72], [8, 4, 70], [12, 4, 74]], [[0, 12, 73], [12, 4, 69]]] },
  { akk: 'ddbbggaa', atem: true, melodie: [[[0, 16, 62]], [[0, 8, 65], [8, 8, 64]], [[0, 16, 62]], [[0, 8, 65], [8, 8, 70]], [[0, 16, 67]], [[0, 8, 70], [8, 8, 69]], [[0, 16, 64]], [[0, 8, 69], [8, 8, 73]]] }
];
const TEILE = [0, 1, 2, 3], TEMPO = 60 / 124 / 4; // Dauer einer Sechzehntel
const MISCHUNG = { // Lautstärke der Schichten je Stufe
  chor: [1, 0.8, 1.15, 1.4], streich: [0.45, 1.15, 1.35, 1.4], bass: [0.3, 0.4, 0.5, 0.55], blech: [0.75, 1, 1.6, 1.75], geige: [0.25, 0.6, 1.7, 2.1], trommel: [0.16, 0.36, 0.47, 0.56]
};

const ende0 = w => w === 7 || w === 3;
class Musik {
  constructor(ac, ziel) {
    this.ac = ac; this.stufe = 0; this.k = {}; this.schritt = 0; this.naechst = ac.currentTime + 0.15; this.bereit = 0;
    const aus = this.aus = ac.createGain(), raum = ac.createConvolver(), hall = ac.createGain(); aus.gain.value = 1; hall.gain.value = 0.5; raum.buffer = this.hall(2.6); raum.connect(hall); hall.connect(aus); const tief = this.filter(ac, 'lowshelf', 95), weg = this.filter(ac, 'highpass', 34), glanz = this.filter(ac, 'highshelf', 2200); tief.gain.value = -3; glanz.gain.value = 5; // Das volle Orchester kommt mit Spitzen bis 2,5 an. Ein sanfter Verdichter fängt sie auf, erst danach rundet eine weiche Kennlinie letzte Spitzen ab.
    // Die Kennlinie deckt ±3 ab: Ein WaveShaper schneidet alles ausserhalb seiner Tabelle hart ab, genau das klang früher übersteuert
    const vor = ac.createGain(), dicht = ac.createDynamicsCompressor(), eng = ac.createGain(), rund = ac.createWaveShaper(), kv = new Float32Array(2049); vor.gain.value = 0.42; dicht.threshold.value = -20; dicht.knee.value = 14; dicht.ratio.value = 3; dicht.attack.value = 0.008; dicht.release.value = 0.22; eng.gain.value = 1 / 3; for (let i = 0; i < 2049; i++) { const x = (i / 1024 - 1) * 3, a = Math.abs(x); kv[i] = Math.sign(x) * (a < 0.6 ? a : 0.6 + 0.4 * Math.tanh((a - 0.6) / 0.4)); } rund.curve = kv; rund.oversample = "2x";
    aus.connect(weg); weg.connect(vor); vor.connect(dicht); dicht.connect(eng); eng.connect(rund); rund.connect(tief); tief.connect(glanz); glanz.connect(ziel); this.klingt = new Set();
    this.schicht = {}; const send = { chor: 0.9, streich: 0.35, bass: 0.12, blech: 0.6, geige: 0.6, trommel: 0.4 };
    for (const n in MISCHUNG) { const g = ac.createGain(), s = ac.createGain(); g.gain.value = MISCHUNG[n][0]; s.gain.value = send[n]; g.connect(aus); g.connect(s); s.connect(raum); this.schicht[n] = { g, pan: [-0.45, 0, 0.45].map(p => { if (!ac.createStereoPanner) return g; const q = ac.createStereoPanner(); q.pan.value = p; q.connect(g); return q; }) }; }
  }
  hall(l) { const sr = this.ac.sampleRate, n = Math.floor(l * sr), b = this.ac.createBuffer(2, n, sr); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let tp = 0; for (let i = 0; i < n; i++) { const t = i / n; tp += (Math.random() * 2 - 1 - tp) * (0.75 - 0.6 * t); d[i] = tp * (1 - t) ** 2.6 * (i < sr * 0.012 ? 0.2 : 1); } } return b; }
  // Einen Klang ausrechnen. bau(c) verdrahtet ihn und gibt nichts zurück, alles landet in c.destination
  async klang(name, m, l, bau) { const sr = this.ac.sampleRate, C = window.OfflineAudioContext || window.webkitOfflineAudioContext, c = new C(1, Math.ceil(l * sr), sr); bau(c, hz(m)); const b = await c.startRendering(); (this.k[name] ||= []).push([m, b]); }
  saegen(c, f, zahl, breite, ziel, vib = 0) { for (let i = 0; i < zahl; i++) { const o = c.createOscillator(), g = c.createGain(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = zahl > 1 ? (i / (zahl - 1) - 0.5) * 2 * breite + (Math.random() - 0.5) * 3 : 0; if (vib) { const v = c.createOscillator(), vg = c.createGain(); v.frequency.value = 4.6 + Math.random() * 1.2; vg.gain.setValueAtTime(0, 0); vg.gain.linearRampToValueAtTime(vib, 0.7); v.connect(vg); vg.connect(o.detune); v.start(); } g.gain.value = 1 / Math.sqrt(zahl) * 0.5; o.connect(g); g.connect(ziel); o.start(Math.random() * 0.004); } }
  filter(c, typ, f, q = 0.7) { const x = c.createBiquadFilter(); x.type = typ; x.frequency.value = f; x.Q.value = q; return x; }
  huelle(c, punkte) { const g = c.createGain(); g.gain.setValueAtTime(0, 0); for (const [t, v] of punkte) g.gain.linearRampToValueAtTime(v, t); return g; }
  rausch(c, l) { const b = c.createBuffer(1, Math.ceil(l * c.sampleRate), c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const s = c.createBufferSource(); s.buffer = b; s.start(); return s; }
  async lade() {
    const K = (...a) => this.klang(...a), von = (a, z, s) => Array.from({ length: Math.floor((z - a) / s) + 1 }, (_, i) => a + i * s);
    const trommel = (c, f, l, laut, schlag) => { const o = c.createOscillator(), g = this.huelle(c, [[0.003, laut], [l * 0.25, laut * 0.45], [l, 0]]), z = c.createWaveShaper(), kv = new Float32Array(257); for (let i = 0; i < 257; i++) kv[i] = Math.tanh((i / 128 - 1) * 1.8) / Math.tanh(1.8); z.curve = kv; o.frequency.setValueAtTime(f * 2.5, 0); o.frequency.exponentialRampToValueAtTime(f, 0.06); o.frequency.exponentialRampToValueAtTime(f * 0.82, l); o.connect(g); g.connect(z); z.connect(c.destination); o.start(); const r = this.rausch(c, 0.2), t = this.filter(c, 'lowpass', schlag), rg = this.huelle(c, [[0.001, laut * 1.5], [0.04, laut * 0.4], [0.17, 0]]); r.connect(t); t.connect(rg); rg.connect(c.destination); };
    await K('taiko', 0, 1.3, c => trommel(c, 58, 1.1, 0.9, 1500)); await K('tom', 0, 0.7, c => trommel(c, 104, 0.6, 0.8, 2400)); await K('holz', 0, 0.25, c => trommel(c, 210, 0.2, 0.5, 3800));
    await K('becken', 0, 3, c => { const r = this.rausch(c, 3), h = this.filter(c, 'highpass', 4200), p = this.filter(c, 'peaking', 7400, 1.5); p.gain.value = 7; const g = this.huelle(c, [[0.004, 0.5], [0.25, 0.2], [1.2, 0.06], [2.95, 0]]); r.connect(h); h.connect(p); p.connect(g); g.connect(c.destination); });
    await K('sog', 0, TEMPO * 16, c => { const l = TEMPO * 16, r = this.rausch(c, l), h = this.filter(c, 'highpass', 2600), g = this.huelle(c, [[l * 0.5, 0.03], [l * 0.85, 0.16], [l * 0.985, 0.42], [l, 0]]); r.connect(h); h.connect(g); g.connect(c.destination); });
    // Kriegstrommel, Marschtrommel, Amboss, Schlachtruf und Kriegshorn
    await K('boom', 0, 2.4, c => { trommel(c, 41, 2.3, 1, 900); trommel(c, 63, 1.2, 0.6, 2600); });
    await K('marsch', 0, 0.22, c => { const r = this.rausch(c, 0.2), h = this.filter(c, 'bandpass', 2300, 0.6), g = this.huelle(c, [[0.001, 0.9], [0.05, 0.28], [0.2, 0]]); r.connect(h); h.connect(g); g.connect(c.destination); trommel(c, 175, 0.12, 0.35, 5000); });
    await K('amboss', 0, 1.1, c => { [[523, 1], [1187, 0.8], [1893, 0.6], [2741, 0.5], [3907, 0.3], [5230, 0.2]].forEach(([f, v], i) => { const o = c.createOscillator(), g = this.huelle(c, [[0.001, v * 0.22], [0.05, v * 0.1], [1.05 - i * 0.12, 0]]); o.type = i ? 'sine' : 'triangle'; o.frequency.value = f; o.connect(g); g.connect(c.destination); o.start(); }); });
    for (const m of [38, 45, 52]) await K('ruf', m, 0.6, (c, f) => { const ein = c.createGain(), g = this.huelle(c, [[0.03, 1], [0.14, 0.8], [0.3, 0.2], [0.58, 0]]); for (const [k, v] of [[1, 1], [1.007, 0.8], [0.992, 0.8], [2, 0.5], [1.5, 0.3]]) { const o = c.createOscillator(), og = c.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f * k * 1.12, 0); o.frequency.exponentialRampToValueAtTime(f * k, 0.07); o.frequency.exponentialRampToValueAtTime(f * k * 0.86, 0.5); og.gain.value = v * 0.35; o.connect(og); og.connect(ein); o.start(); } const r = this.rausch(c, 0.5), rg = c.createGain(); rg.gain.value = 0.35; r.connect(rg); rg.connect(ein); for (const [ff, q, v] of [[480, 4, 1.8], [860, 6, 1.5], [2450, 7, 0.5]]) { const b = this.filter(c, 'bandpass', ff, q), bg = c.createGain(); bg.gain.value = v; ein.connect(b); b.connect(bg); bg.connect(g); } g.connect(c.destination); });
    for (const m of [26, 33]) await K('horn', m, 3, (c, f) => { const t = this.filter(c, 'lowpass', 200, 1.6), z = c.createWaveShaper(), kv = new Float32Array(513), g = this.huelle(c, [[0.05, 0.9], [0.5, 1], [2.2, 0.7], [2.98, 0]]); for (let i = 0; i < 513; i++) kv[i] = Math.tanh((i / 256 - 1) * 3.2) * 0.72; z.curve = kv; t.frequency.setValueAtTime(140, 0); t.frequency.exponentialRampToValueAtTime(2300, 0.22); t.frequency.exponentialRampToValueAtTime(620, 1.6); t.frequency.exponentialRampToValueAtTime(240, 2.9); this.saegen(c, f, 4, 12, z); this.saegen(c, f * 2, 4, 16, z); this.saegen(c, f * 3, 2, 9, z); z.connect(t); t.connect(g); g.connect(c.destination); });
    // Streicher kurz gestrichen
    for (const m of von(38, 74, 4)) await K('streich', m, 0.42, (c, f) => { const t = this.filter(c, 'lowpass', 900, 1.1), g = this.huelle(c, [[0.012, 1], [0.09, 0.62], [0.24, 0.16], [0.41, 0]]); t.frequency.setValueAtTime(Math.min(7000, f * 14), 0); t.frequency.exponentialRampToValueAtTime(Math.max(500, f * 3.2), 0.28); this.saegen(c, f, 6, 13, t); const r = this.rausch(c, 0.05), rf = this.filter(c, 'bandpass', 2400, 0.8), rg = this.huelle(c, [[0.004, 0.16], [0.045, 0]]); r.connect(rf); rf.connect(rg); rg.connect(c.destination); t.connect(g); g.connect(c.destination); });
    this.bereit = 1;
    for (const m of von(26, 46, 5)) await K('bass', m, 2.4, (c, f) => { const t = this.filter(c, 'lowpass', 340, 0.9), g = this.huelle(c, [[0.03, 1], [0.3, 0.72], [2.38, 0.6]]), o = c.createOscillator(), og = c.createGain(); t.frequency.setValueAtTime(900, 0); t.frequency.exponentialRampToValueAtTime(320, 0.35); this.saegen(c, f, 3, 9, t); this.saegen(c, f * 2, 2, 6, t); o.frequency.value = f; og.gain.value = 0.5; o.connect(og); og.connect(g); o.start(); t.connect(g); g.connect(c.destination); });
    // Chor: Sägen durch die Resonanzen eines gesungenen «Aah»
    for (const m of von(48, 76, 4)) await K('chor', m, 2.6, (c, f) => { const ein = c.createGain(), g = this.huelle(c, [[0.32, 0.9], [0.8, 1], [2.58, 0.95]]); this.saegen(c, f, 7, 17, ein, 9); for (const [ff, q, v] of [[640, 5, 1.5], [1080, 8, 1.1], [2550, 9, 0.42], [3400, 9, 0.16]]) { const b = this.filter(c, 'bandpass', ff, q), bg = c.createGain(); bg.gain.value = v; ein.connect(b); b.connect(bg); bg.connect(g); } const t = this.filter(c, 'lowpass', Math.max(300, f * 1.3)), tg = c.createGain(); tg.gain.value = 0.5; ein.connect(t); t.connect(tg); tg.connect(g); g.connect(c.destination); });
    // Hörner und Posaunen: der Filter öffnet sich mit dem Anblasen
    for (const m of von(38, 82, 4)) await K('blech', m, 2.6, (c, f) => { const t = this.filter(c, 'lowpass', 400, 1.3), g = this.huelle(c, [[0.045, 0.95], [0.16, 0.75], [0.7, 0.88], [2.58, 0.8]]), a = Math.min(5200, f * 7 + 500); t.frequency.setValueAtTime(f * 1.4 + 120, 0); t.frequency.linearRampToValueAtTime(a, 0.075); t.frequency.exponentialRampToValueAtTime(a * 0.55, 0.32); t.frequency.linearRampToValueAtTime(a * 0.72, 1.4); this.saegen(c, f, 5, 8, t, 5); t.connect(g); g.connect(c.destination); });
    for (const m of von(62, 94, 4)) await K('geige', m, 2.6, (c, f) => { const h = this.filter(c, 'highpass', 320), t = this.filter(c, 'lowpass', Math.min(8500, f * 6), 0.6), g = this.huelle(c, [[0.1, 0.85], [0.5, 1], [2.58, 0.9]]); this.saegen(c, f, 7, 15, h, 12); h.connect(t); t.connect(g); g.connect(c.destination); });
    this.bereit = 2;
  }
  spiele(schicht, name, m, t, l, v, pan = 1) {
    const L = this.k[name]; if (!L || MISCHUNG[schicht][this.stufe] < 0.02) return; let b = L[0]; for (const q of L) if (Math.abs(q[0] - m) < Math.abs(b[0] - m)) b = q;
    const a = this.ac, s = a.createBufferSource(), g = a.createGain(); s.buffer = b[1]; if (b[0]) s.playbackRate.value = 2 ** ((m - b[0]) / 12); g.gain.setValueAtTime(v, t); const d = b[1].duration / s.playbackRate.value, e = l ? Math.min(d - 0.05, l) : 0;
    if (e) { g.gain.setValueAtTime(v, t + Math.max(0.02, e - 0.04)); g.gain.linearRampToValueAtTime(0, t + e + 0.16); } s.connect(g); g.connect(this.schicht[schicht].pan[pan]); s.start(t); s.stop(t + (e ? e + 0.2 : d)); const x = { s, g }; this.klingt.add(x); s.onended = () => this.klingt.delete(x);
  }
  setStufe(s) { if (s === this.stufe) return; const auf = s > this.stufe; this.stufe = s; for (const n in this.schicht) this.schicht[n].g.gain.setTargetAtTime(MISCHUNG[n][s], this.ac.currentTime, auf ? 0.5 : 1.8); if (auf && s > 1 && this.bereit) { const t = this.ac.currentTime + 0.02; this.spiele('trommel', 'becken', 0, t, 0, 0.4, 2); this.spiele('trommel', 'taiko', 0, t, 0, 0.9); } }
  // Alles bis zum Zeitpunkt «bis» einplanen
  plane(bis) { while (this.naechst < bis) { if (this.bereit) this.sechzehntel(this.schritt++, this.naechst); this.naechst += TEMPO; } }
  sechzehntel(i, t) {
    const takt = Math.floor(i / 16), p = i % 16, runde = Math.floor(takt / 32), T = THEMA[TEILE[Math.floor(takt / 8) % 4]], w = takt % 8, tr = [0, 2, 0, -2][runde % 4], [gr, drei] = AKK[T.akk[w]], S = this.stufe, zuf = 0.92 + Math.random() * 0.16, z = TEMPO;
    // Streicher-Ostinato, treibend mit kleinem Galopp
    const mu = [0, null, 0, 0, 7, null, 0, 0, 12, null, 7, 7, drei[1] % 12 - gr % 12 + (drei[1] % 12 < gr % 12 ? 12 : 0), null, 7, 7][p];
    if (mu != null && (S > 0 || p % 4 === 0) && !(T.atem && S < 2 && p % 2)) { const tief = gr < 41 ? gr + 12 : gr, v = (p % 8 === 0 ? 0.62 : p % 4 === 0 ? 0.5 : p % 2 ? 0.26 : 0.4) * zuf; this.spiele('streich', 'streich', tief + mu + tr, t, 0, v, 0); if (S > 1) this.spiele('streich', 'streich', tief + mu + 12 + tr, t, 0, v * 0.55, 2); }
    // Bass: lange Töne, im Kampf mit Akzenten
    if (p === 0) this.spiele('bass', 'bass', (gr > 41 ? gr - 12 : gr) + tr, t, z * (S > 1 ? 6 : 15.5), 0.5); if (S > 1 && (p === 6 || p === 12)) this.spiele('bass', 'bass', (gr > 41 ? gr - 12 : gr) + tr, t, z * (p === 6 ? 5.6 : 3.6), 0.42);
    // Chor: ganze Takte, im grossen Teil eine Oktave dazu
    if (p === 0) drei.forEach((m, k) => { this.spiele('chor', 'chor', m + tr, t, z * 16, 0.3, k); if (T.gross && S > 1 && k) this.spiele('chor', 'chor', m + 12 + tr > 77 ? m + tr : m + 12 + tr, t, z * 16, 0.15, 2 - k); });
    // Thema: Hörner, im grossen Teil mit Posaunen darunter und Geigen darüber
    for (const [a, l, m] of T.melodie[w]) if (a === p) { const v = T.weich ? 0.3 : T.atem ? 0.26 : 0.4; this.spiele('blech', 'blech', m + tr, t, z * l * 0.96, v, 1); if (T.gross || S > 1) this.spiele('blech', 'blech', m - 12 + tr, t, z * l * 0.96, v * 0.8, 0); if (!T.atem) this.spiele('geige', 'geige', m + 12 + tr, t, z * l, T.gross ? 0.24 : 0.16, 2); }
    // Tiefe Blechschläge am Anfang jeder Phrase
    if (S > 1 && p === 0 && w % 4 === 0) for (const m of [gr, gr + 7, gr + 12]) this.spiele('blech', 'blech', m + tr, t, z * 7, 0.34, 0);
    // Kriegshörner: im Menü aus der Ferne, im Gefecht zu Beginn jeder Phrase
    if (p === 0 && (w === 0 || S > 1 && w === 4 || S > 2 && w % 2 === 0)) this.spiele('blech', 'horn', (gr > 38 ? gr - 12 : gr) + tr, t, 0, [0.16, 0.3, 0.42, 0.46][S], w % 4 ? 2 : 0);
    // Schlachtrufe des Heeres
    if (S > 1) { const ruf = S > 2 || T.gross ? [0, 6, 12] : ende0(w) ? [0, 6, 12, 14] : [0]; if (ruf.includes(p)) [0, 1, 2].forEach(k => this.spiele('chor', 'ruf', [38, 45, 50][k] + (gr % 12 === 9 ? -5 : gr % 12 === 0 ? -2 : 0) * (k < 2 ? 1 : 0) + tr, t + k * 0.011, 0, (p ? 0.42 : 0.6) * zuf, k)); }
    // Trommeln
    const D = (n, v, pan = 1) => this.spiele('trommel', n, 0, t, 0, v * zuf, pan), ende = w === 7 || w === 3, heer = (n, v) => { D(n, v, 1); this.spiele('trommel', n, 0, t + 0.012, 0, v * 0.6, 0); this.spiele('trommel', n, 0, t + 0.021, 0, v * 0.55, 2); };
    if (S > 0 && p === 0 && w % 4 === 0) D('boom', S > 1 ? 1 : 0.6); if (S > 1 && p === 8 && ende) D('boom', 0.7);
    if (S > 0 && !(T.atem && S < 2)) { const r = [0.5, 0, 0.16, 0.2, 0.42, 0, 0.2, 0.26, 0.5, 0.16, 0.2, 0.24, 0.46, 0.2, 0.3, 0.36][p] * (S > 1 ? 1 : 0.55); if (r) D('marsch', r, p % 2 ? 2 : 1); }
    if (S > 1 && (p === 4 || p === 12)) D('amboss', S > 2 ? 0.5 : 0.36, 2);
    if (T.atem && S < 2) { if (p === 0) D('taiko', 0.6); }
    else { if (S > 1 && (p === 0 || p === 6 || p === 10)) heer('taiko', p ? 0.62 : 0.9); else { if (p === 0) D('taiko', 0.95); if (p === 8) D('taiko', 0.6); } if (S > 0) { if (p === 3 || p === 11) D('tom', 0.36, 0); if (p === 6 || p === 14) D('taiko', 0.5); if (p === 12) D('tom', 0.5, 2); } if (S > 1) { if (p % 4 === 2) D('holz', 0.3, 2); if (p === 10) D('tom', 0.46, 0); if (p === 13) D('tom', 0.34, 2); } if (S > 2 && p % 2) D('holz', 0.24, p % 4 === 1 ? 0 : 2); }
    if (S > 0 && w === 7 && p > 7) D(p % 2 ? 'tom' : 'taiko', 0.25 + (p - 8) * 0.07, p % 3); else if (S > 1 && ende && p > 11) D('tom', 0.4 + (p - 12) * 0.1, p % 3);
    if (p === 0 && w === 0) D('becken', T.gross ? 0.6 : 0.34, 2); if (p === 0 && w === 7) D('sog', S > 1 ? 0.6 : 0.3, 0);
  }
  // Was gerade klingt, in kurzer Zeit ausblenden, damit sich Kampfmusik und Fanfare nicht aufschaukeln
  leere(t, l = 0.12) { for (const { s, g } of this.klingt) { g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, l / 3); try { s.stop(t + l * 2); } catch (e) { } } }
  // Schluss: Sieg als Fanfare in D-Dur mit ruhigem Ausklang, Niederlage tief und dunkel. FANFARE sagt der Siegesszene (sieg.js), wann die Schläge kommen
  fanfare(sieg) {
    if (this.bereit < 2) return false; const t = this.ac.currentTime + 0.05, B = (m, a, l, v, p = 1) => this.spiele('blech', 'blech', m, t + a, l, v, p), M = this.schicht, D = (n, a, v, p = 1) => this.spiele('trommel', n, 0, t + a, 0, v, p); this.leere(this.ac.currentTime);
    const pegel = { chor: 1.35, blech: 1.5, trommel: 0.42, geige: 1.7, streich: 1.1, bass: 0.42 }, dauer = sieg ? 7.2 : 4.2; for (const n in M) { const q = M[n].g.gain; q.cancelScheduledValues(t); q.setTargetAtTime(pegel[n], t, 0.02); q.setTargetAtTime(MISCHUNG[n][0], t + dauer, 0.8); }
    this.naechst = t + dauer + 0.2; this.schritt = 0; this.stufe = 3;
    if (sieg) {
      const S = FANFARE.schlag, E = S * 6;
      // Auftakt: Hörner und Pauken, darunter die Terz, damit es sofort hell klingt
      for (const [m, tief, a, l] of [[62, 57, 0, 0.7], [62, 57, 1, 0.35], [62, 57, 1.5, 0.35], [69, 62, 2, 1.7], [66, 62, 4, 0.8], [69, 66, 5, 0.8]]) { B(m, a * S, l * S, 0.42); B(tief, a * S, l * S, 0.26, 0); }
      D('boom', 0, 0.6); D('taiko', 2 * S, 0.8); D('taiko', 4 * S, 0.7, 0); D('taiko', 5 * S, 0.8, 2); [5.25, 5.5, 5.75].forEach((a, i) => D('tom', a * S, 0.3 + i * 0.12, i)); this.spiele('trommel', 'sog', 0, t + Math.max(0, E - TEMPO * 16), 0, 0.4, 0);
      // Zielakkord, dann G, A und zurück nach D
      D('boom', E, 0.75); D('becken', E, 0.55, 2); D('taiko', E + 3 * S, 0.55); D('taiko', E + 5 * S, 0.6); D('boom', E + 7 * S, 0.5); D('becken', E + 7 * S, 0.3, 0);
      for (const [a, l, bass, drei] of [[0, 2.9, 38, [62, 66, 69]], [3, 1.95, 43, [62, 67, 71]], [5, 1.95, 45, [61, 64, 69]], [7, 7, 38, [62, 66, 69]]]) { this.spiele('bass', 'bass', bass, t + E + a * S, Math.min(2.2, l * S), 0.5); drei.forEach((m, k) => { this.spiele('chor', 'chor', m, t + E + a * S, l * S, 0.34, k); B(m - 12, E + a * S, Math.min(2.2, l * S), a ? 0.2 : 0.3, k); }); }
      for (const [m, a, l] of [[74, 0, 1.9], [73, 2, 0.45], [74, 2.5, 0.45], [71, 3, 0.95], [74, 4, 0.95], [76, 5, 0.95], [73, 6, 0.95], [74, 7, 6]]) { B(m, E + a * S, l * S, a > 6.5 ? 0.24 : 0.36); this.spiele('geige', 'geige', m + 12, t + E + a * S, Math.min(2.4, l * S), 0.13, 2); }
      for (let i = 0; i < 14; i++) this.spiele('streich', 'streich', [62, 66, 69, 74][i % 4] + (i < 6 ? 0 : i < 10 ? [0, 1, 2, 0][i % 4] : [-1, -2, 0, -1][i % 4]), t + E + i * S / 2, 0, 0.26 + (i % 2 ? 0 : 0.12), i % 2 ? 2 : 0);
    }
    else { [[57, 0, 0.6], [56, 0.7, 0.6], [53, 1.4, 0.6]].forEach(([m, a, l]) => { B(m, a, l, 0.36); B(m - 12, a, l, 0.28, 0); }); for (const m of [38, 45, 50, 53]) B(m, 2.1, 1.9, 0.26, m % 3); for (const m of [50, 53, 57]) this.spiele('chor', 'chor', m, t + 2, 2.3, 0.36, m % 3); [0, 0.7, 1.4, 2.1].forEach(a => D('taiko', a, 0.7)); }
    setTimeout(() => { if (this.stufe === 3) this.stufe = 0; }, dauer * 1000); return true;
  }
}
// Schlag der Siegesfanfare in Sekunden. Auf Schlag 4, 5 und 6 fallen in der Siegesszene die drei Sterne
const FANFARE = { schlag: 0.36, sterne: [4, 5, 6] };
