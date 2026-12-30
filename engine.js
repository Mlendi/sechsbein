/* ===== Spielregeln (ohne Grafik, auch allein testbar) ===== */
const W = 1600, H = 900;

// Drei Arten. Tempo in Pixel/s, Kraft beim Angreifen, Zähigkeit beim Verteidigen, Brut = Nachwuchs.
const ARTEN = {
  ameise: { name: 'Waldameisen', gut: 'kaefer', tempo: 82, kraft: 1.0, zaeh: 1.0, brut: 1.14, turm: 1, kurz: 'Schnell und viele', text: 'Flitzen über die Wiese und vermehren sich rasch. Türme fegen sie weg.' },
  wanze: { name: 'Feuerwanzen', gut: 'ameise', tempo: 69, kraft: 1.17, zaeh: 1.12, brut: 0.98, turm: 1, kurz: 'Von allem etwas', text: 'Solide in allem. Gut, wenn du die Karte noch nicht kennst.' },
  kaefer: { name: 'Nashornkäfer', gut: 'wanze', tempo: 55, kraft: 1.44, zaeh: 1.27, brut: 0.88, turm: 0.5, kurz: 'Langsam, stark, gepanzert', text: 'Türme machen ihnen nur halben Schaden. Ideal gegen befestigte Engpässe.' },
  hopser: { name: 'Grashüpfer', gut: null, tempo: 88, kraft: 1.05, zaeh: 1.0, brut: 1.0, turm: 1, springt: true, kurz: 'Springt über alles', text: 'Hüpft über Äste, Wasser und Spinnen hinweg.' }
};
// Gebäude brüten nicht und zählen nicht für die 75 %. Wer sie halten will, muss dort Käfer opfern.
const BAUTEN = {
  tempel: { name: 'Tempel', text: 'Lädt 40 Sekunden, dann beschwörst du Regen, Nebel oder einen Ast.' },
  labor: { name: 'Labor', text: 'Gibt 0,4 Essenz pro Sekunde.' },
  wacht: { name: 'Alter Wachturm', text: 'Schiesst weiter als jeder Pilzturm. Lässt sich nur erobern.' }
};
const GROESSE = { s: { rate: 0.5, cap: 24, r: 40 }, m: { rate: 0.78, cap: 40, r: 50 }, l: { rate: 1.1, cap: 60, r: 62 } };
const REGEL = {
  turmKosten: 20, turm2Kosten: 25, turmReich: 165, turmTakt: [0, 0.36, 0.23, 0.3], tempelZeit: 40, labor: 0.4, wachtReich: 1.5,
  sieg: 0.75, siegZeit: 20,
  mutZeit: 10, mutPlus: 1.25, mutAb: 5,
  spinne: 40, zuckerZeit: 30, regenZeit: 15, regenTempo: 0.3,
  vorratMin: 8,
  konter: 1.12, umbrut: 6, opfer: 15, goldKaefer: 15, goldPro: 10, goldMax: 60, spinnenHp: 34,
  raserei: 25, raserZeit: 12, eilbrut: 25, eilZahl: 7, gift: 30, giftZeit: 6,
  vogelWarn: 6, astZeit: 20, nebelZeit: 16,
  laborPreis: [0, 60, 120], laborKarten: [0, 3, 4, 4], laborZahl: [0, 1, 1, 2],
  laborAst: 30, laborRegen: 25, irre: 0.7, risiko: 1.3, risikoLohn: 50, lockLohn: 35, schlaf: 10, honig: 0.65, panzer: 1.3, schubZeit: 25, riesen: 10, riesenHp: 3, vorratPlus: 5, jagdZeit: 30, nebelSicht: 0.6
};
/* Skilltree während der Partie: zahlst du mit Essenz. Auf Stufe 2 gilt entweder oder. */
const BAUM = {
  a1: { z: 'Angriff', name: 'Scharfe Kiefer', text: '8 % mehr Kraft', preis: 20 },
  a2a: { z: 'Angriff', name: 'Rammkopf', text: 'Türme machen halben Schaden, dazu 5 % mehr Kraft', preis: 35, nach: 'a1', oder: 'a2b' },
  a2b: { z: 'Angriff', name: 'Blitzmarsch', text: '12 % mehr Tempo', preis: 35, nach: 'a1', oder: 'a2a' },
  a3: { z: 'Angriff', name: 'Beutezug', text: 'Eroberte Nester starten mit 2 Käfern', preis: 55, nach: 'a2' },
  b1: { z: 'Nachwuchs', name: 'Volle Kammern', text: '8 % mehr Nachwuchs', preis: 20 },
  b2a: { z: 'Nachwuchs', name: 'Tiefe Gänge', text: '40 % mehr Platz im Nest, 8 % mehr Nachwuchs', preis: 35, nach: 'b1', oder: 'b2b' },
  b2b: { z: 'Nachwuchs', name: 'Zuckerzunge', text: 'Zucker wirkt dreifach statt doppelt', preis: 35, nach: 'b1', oder: 'b2a' },
  b3: { z: 'Nachwuchs', name: 'Königinnen', text: 'Grosse Nester brüten 30 % schneller', preis: 55, nach: 'b2' },
  c1: { z: 'Abwehr', name: 'Dicker Panzer', text: '15 % mehr Abwehr im Nest', preis: 20 },
  c2a: { z: 'Abwehr', name: 'Weitschuss', text: 'Türme schiessen 35 % weiter, dazu 5 % mehr Abwehr', preis: 35, nach: 'c1', oder: 'c2b' },
  c2b: { z: 'Abwehr', name: 'Pilzzucht', text: 'Türme kosten die Hälfte, dazu 5 % mehr Abwehr', preis: 35, nach: 'c1', oder: 'c2a' },
  c3: { z: 'Abwehr', name: 'Heiliger Zorn', text: 'Abwehrbonus: 40 % stärker, doppelt so lang', preis: 55, nach: 'c2' }
};

/* Endlosmodus: Nach jeder zweiten Welle wählst du einen von drei Segen. Sie gelten bis zum Ende der Partie und lassen sich stapeln */
const SEGEN = {
  brut: { name: 'Volle Brutkammern', text: '15 % mehr Nachwuchs in allen Nestern', max: 5 },
  kraft: { name: 'Harte Kiefer', text: '15 % mehr Kraft beim Angreifen', max: 5 },
  panzer: { name: 'Steinpanzer', text: '15 % mehr Abwehr in deinen Nestern', max: 5 },
  tempo: { name: 'Flinke Beine', text: '12 % mehr Tempo', max: 4 },
  platz: { name: 'Grosse Hallen', text: '25 % mehr Platz in jedem Nest', max: 4 },
  takt: { name: 'Schnelle Sporen', text: 'Türme schiessen 25 % schneller', max: 4 },
  reich: { name: 'Hohe Pilze', text: 'Türme schiessen 20 % weiter', max: 3 },
  essenz: { name: 'Essenzquelle', text: 'Sofort 50 Essenz, danach 0,3 pro Sekunde', max: 4 },
  beute: { name: 'Reiche Beute', text: 'Besiegte Käfer geben 50 % mehr Essenz', max: 3 },
  dornen: { name: 'Dornenhecke', text: 'Jede Welle verliert 8 % ihrer Käfer', max: 4 },
  heer: { name: 'Verstärkung', text: 'Sofort 15 Käfer in jedes deiner Nester', max: 99 },
  turm: { name: 'Pilzregen', text: 'Jedes deiner Nester bekommt sofort eine Turmstufe', max: 3 },
  spinne: { name: 'Zahme Spinne', text: 'Eine Spinne kämpft ab sofort für dich', max: 99 },
  zucker: { name: 'Zuckerregen', text: 'Zucker auf allen deinen Nestern', max: 99 }
};
// Sonderwellen: mal = Anzahl, hp = Zähigkeit der einzelnen Käfer, art = feste Art
const WELLENART = {
  normal: { name: '', mal: 1, hp: 1 },
  schwarm: { name: 'Schwarm', mal: 1.8, hp: 0.6, art: 'ameise' },
  panzer: { name: 'Panzerzug', mal: 0.62, hp: 1.6, art: 'kaefer' },
  zwilling: { name: 'Doppelwelle', mal: 0.62, hp: 1 },
  misch: { name: 'Bunter Haufen', mal: 1.05, hp: 1 },
  hornisse: { name: 'Hornisse', mal: 0.8, hp: 1 }
};
/* Experimente im Labor, nur im Endlosmodus: vor jeder geraden Welle eine Auswahl für genau diese Welle. ziel heisst, dass danach noch ein Weg angetippt wird */
const EXPERIMENTE = {
  ast: { z: 'wetter', name: 'Ast', text: 'Erschlägt alle Gegner auf einem Weg und versperrt ihn 30 Sekunden lang', ziel: true },
  regen: { z: 'wetter', name: 'Regen', text: 'Spült jeden zweiten Gegner von einem Weg und flutet ihn 25 Sekunden lang', ziel: true },
  irrnebel: { z: 'wetter', name: 'Irrnebel', text: '30 % der nächsten Welle verlaufen sich' },
  meise: { z: 'tiere', name: 'Meise', text: 'Frisst alles, was als Nächstes aus einem der Erdlöcher kommt' },
  hornisse: { z: 'tiere', name: 'Zahme Hornisse', text: 'Jagt 30 Sekunden lang Gegner' },
  panzer: { z: 'zucht', name: 'Dicke Panzer', text: 'In der nächsten Welle 30 % mehr Abwehr' },
  riesen: { z: 'zucht', name: 'Riesenkäfer', text: 'Deine nächsten 10 Käfer zählen dreifach' },
  vorrat: { z: 'zucht', name: 'Brutschub', text: 'Sofort 5 Käfer in jedem deiner Nester' },
  fieber: { z: 'abwehr', name: 'Turmfieber', text: 'In der nächsten Welle schiessen deine Türme doppelt so schnell' },
  honig: { z: 'abwehr', name: 'Honigspur', text: 'Die nächste Welle läuft 35 % langsamer' },
  schlaf: { z: 'abwehr', name: 'Schlafpilz', text: 'Die nächste Welle kommt 10 Sekunden später' },
  risiko: { z: 'risiko', name: 'Grosse Beute', text: 'Nächste Welle 30 % grösser, dafür sofort 50 Essenz' },
  lockruf: { z: 'risiko', name: 'Lockruf', text: 'Nächste Welle kommt sofort, dafür 35 Essenz' }
};
/* Eigene Karten: Diese Regeln lassen sich pro Karte ändern (level.regeln). Ohne Angabe gelten die normalen Werte.
   sieg: halten (Anteil der Nester), alle (alle Gegner besiegen), krone (ein bestimmtes Nest halten), zeit (nach Ablauf die meisten Nester) */
const REGEL0 = { sieg: 'halten', anteil: REGEL.sieg, halten: REGEL.siegZeit, minuten: 5, brut: 1, lauf: 1, platz: 1, turm: 1, essenz: 0, skills: true, zauber: true, arten: true, krone: -1 };
/* Sonderereignisse, die es nur in eigenen Karten und im freien Spiel mit «Chaos» gibt. Jedes hat ein Feld { erst, alle } im Level wie die normalen Ereignisse */
const SONDER = { hitzeZeit: 14, mondZeit: 15, mondTempo: 1.4, mondKraft: 1.25, bebenVerlust: 0.15, unruheWarn: 10, unruheHalt: 15, schwarmWarn: 5, schwarmFlug: 3.4, schwarmBreite: 125, schwarmFrisst: 0.35, zapfenZahl: 4, zapfenWarn: 3.5, zapfenRadius: 95, zapfenVerlust: 0.3, tunnelZeit: 40 };
const SONDERLISTE = ['hitze', 'mond', 'beben', 'aufstand', 'schwarm', 'zapfen', 'maulwurf'];
const endlosPunkte = w => w.nr * 100 + w.kills * 2 + w.bonus;

function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

class Spiel {
  // level: {nester:[[x,y,'s|m|l',besitzer,anzahl,turm?]], wege:[[a,b,bogen]], gegner:[{art,stil}], spinnen:[[weg,anteil]], zucker, regen, hornisse}
  constructor(level, opt = {}) {
    this.level = level; this.regeln = { ...REGEL0, ...level.regeln }; this.rnd = rng(opt.seed ?? 7); this.t = 0; this.ev = []; this.fertig = null;
    const evo = opt.evo || { tempo: 0, kraft: 0, brut: 0 };
    this.volk = [null, { art: opt.art || 'ameise', stil: 'mensch', evo }];
    level.gegner.forEach(g => this.volk.push({ art: g.art, stil: g.stil || 'normal', ...(g.freund ? { team: 1 } : {}), evo: { tempo: 0, kraft: 0, brut: 0, ...(this.stufeEvo(level, opt)) } }));
    // Mehrspieler: opt.volk beschreibt alle Völker selbst (Mensch oder KI, Name, Team)
    if (opt.volk) { this.mp = true; this.menschen = opt.volk.some(q => q.stil === 'mensch'); this.volk = [null, ...opt.volk.map(q => ({ art: q.art, stil: q.stil, name: q.name, team: q.team, skin: q.skin, evo: { tempo: 0, kraft: 0, brut: 0 } }))]; }
    this.volk.forEach(v => { if (v) { v.lebt = true; v.team ??= this.volk.indexOf(v); v.besiegt = 0; v.beutel = 0; v.baum = {}; v.segen = {}; v.essenz = Math.max(this.regeln.essenz, v === this.volk[1] ? opt.startEssenz || 0 : 0); v.rasend = 0; v.krone = 0; v.denk = 1.5 + this.rnd() * 1.5; } });
    this.stufe = opt.stufe || 'normal';
    this.n = level.nester.map((q, i) => ({ i, x: q[0], y: q[1], g: q[2], o: q[3], z: q[4], turm: q[6] === 'wacht' ? 3 : q[5] || 0, bau: BAUTEN[q[6]] ? q[6] : null, fest: q[6] === 'loch', zu: !!q[7], lad: 0, art: q[3] ? this.volk[q[3]].art : null, gift: 0, artT: -99, takt: 0, vorrat: null, vt: 0, auftrag: [], mut: 0, angriff: null, zucker: 0, treffer: -9, ...GROESSE[q[2]], cap0: GROESSE[q[2]].cap }));
    const mehr = { hart: 1.1, albtraum: 1.4 }[this.stufe]; if (mehr) this.n.forEach(n => { if (n.o > 1 && !n.fest) n.z = Math.round(n.z * mehr); }); if (!this.regeln.turm) this.n.forEach(n => { if (!n.bau) n.turm = 0; });
    this.w = level.wege.map((q, i) => this.weg(i, q));
    this.nb = this.n.map(() => []);
    this.w.forEach(e => { this.nb[e.a].push([e.b, e]); this.nb[e.b].push([e.a, e]); });
    (level.spinnen || []).forEach(([wi, f]) => { const e = this.w[wi]; e.spinne = { s: e.len * f, hp: REGEL.spinne, max: REGEL.spinne, biss: -9 }; });
    this.u = []; this.regen = null; this.zuckerT = level.zucker ? level.zucker.erst : 1e9; this.regenT = level.regen ? level.regen.erst : 1e9;
    this.spinnen = []; this.spNr = 0; this.vogel = null; this.nebel = 0; this.vogelT = level.vogel ? level.vogel.erst : 1e9; this.astT = level.ast ? level.ast.erst : 1e9; this.nebelT = level.nebel ? level.nebel.erst : 1e9;
    this.hitze = this.mond = 0; this.unruhe = this.schwarm = this.tunnel = null; this.zapfen = []; this.sonderT = {}; for (const k of SONDERLISTE) if (level[k]) this.sonderT[k] = level[k].erst;
    this.horn = null;
    if (level.hornisse) { const h = this.n[level.hornisse.nest]; this.horn = { o: h.o, heim: h.i, x: h.x, y: h.y - 30, hp: 60, max: 60, modus: 'heim', t: level.hornisse.erst || 25, ziel: null, w: 0 }; }
    this.nebelVon = 0; this.welle = level.endlos ? { nr: 0, t: 20, art: 'ameise', typ: 'normal', wahl: null, wahlNr: 0, kills: 0, bonus: 0, nach: null, dauer: 20, extra: [], mod: {}, akt: {} } : null; this.jaeger = null;
    this.labor = level.endlos ? { stufe: 1, karten: null, rest: 0, ziele: [], zuletzt: [], zahl: 0 } : null;
    this.stat = { turmKills: 0, tuerme: 0, zucker: 0, regenErob: 0, pick: 0, strassen: 0, zauber: 0, verloren: 0, erobert: 0, gefallen: 0, besiegt: 0, abgewehrt: 0 };
  }
  // Gegner bringen je nach Level eigene Evolutionspunkte mit (gleiche 5 % pro Punkt wie bei dir)
  stufeEvo(L, opt) { const e = Math.max(0, (L.evo || 0) + ({ leicht: -9, schwer: 0, hart: 0, albtraum: 1 }[opt.stufe] ?? -1)); return { tempo: Math.min(5, Math.floor(e * 0.6)), kraft: Math.min(5, e), brut: Math.min(5, e) }; }
  weg(i, [a, b, bog = 0]) {
    const A = this.level.nester[a], B = this.level.nester[b], dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy);
    const cx = (A[0] + B[0]) / 2 - dy / L * bog, cy = (A[1] + B[1]) / 2 + dx / L * bog, p = [], N = 28; let len = 0;
    for (let k = 0; k <= N; k++) { const t = k / N, q = 1 - t, x = q * q * A[0] + 2 * q * t * cx + t * t * B[0], y = q * q * A[1] + 2 * q * t * cy + t * t * B[1]; if (k) len += Math.hypot(x - p[k - 1].x, y - p[k - 1].y); p.push({ x, y, l: len }); }
    return { i, a, b, p, len, cx, cy, flut: false, nass: 0, sperre: 0 };
  }
  punkt(e, s) { const p = e.p; s = Math.max(0, Math.min(e.len, s)); let k = Math.min(p.length - 2, Math.floor(s / e.len * (p.length - 1))); while (k > 0 && p[k].l > s) k--; while (k < p.length - 2 && p[k + 1].l < s) k++; const A = p[k], B = p[k + 1], f = (s - A.l) / (B.l - A.l || 1); return { x: A.x + (B.x - A.x) * f, y: A.y + (B.y - A.y) * f, w: Math.atan2(B.y - A.y, B.x - A.x) }; }
  melde(k, d) { this.ev.push({ k, ...d }); }

  // Werte je Volk
  // Verbündete: gleiches Volk oder gleiches Team
  freund(a, b) { return a === b || !!a && !!b && this.volk[a].team === this.volk[b].team; }
  konter(a, b) { return b && ARTEN[a]?.gut === b ? REGEL.konter : 1; }
  kraft(o, art) { const v = this.volk[o]; return ARTEN[art || v.art].kraft * (1 + 0.05 * v.evo.kraft) * (v.baum.a1 ? 1.08 : 1) * (v.baum.a2a ? 1.05 : 1) * (1 + 0.15 * (v.segen.kraft || 0)) * (v.rasend > 0 ? 1.25 : 1) * (this.mond > 0 ? SONDER.mondKraft : 1); }
  zaeh(o, art) { if (!o) return 1; const v = this.volk[o]; return ARTEN[art || v.art].zaeh * (1 + 0.05 * v.evo.kraft) * (v.baum.c1 ? 1.15 : 1) * (v.baum.c2a || v.baum.c2b ? 1.05 : 1) * (1 + 0.15 * (v.segen.panzer || 0)) * (v.panzer > 0 ? REGEL.panzer : 1); }
  tempo(o, art) { const v = this.volk[o]; return ARTEN[art || v.art].tempo * (1 + 0.05 * v.evo.tempo) * (v.baum.a2b ? 1.12 : 1) * (1 + 0.12 * (v.segen.tempo || 0)) * (v.rasend > 0 ? 1.35 : 1) * this.regeln.lauf * (this.mond > 0 ? SONDER.mondTempo : 1) * (o === 2 && this.welle?.akt.honig ? REGEL.honig : 1); }
  rate(n) { if (!n.o || n.bau || n.fest || this.hitze > 0) return 0; const v = this.volk[n.o]; return n.rate * this.regeln.brut * ARTEN[n.art].brut * (1 + 0.05 * v.evo.brut) * (1 + 0.15 * (v.segen.brut || 0)) * (v.baum.b1 ? 1.08 : 1) * (v.baum.b2a ? 1.08 : 1) * (v.baum.b3 && n.g === 'l' ? 1.3 : 1) * (n.zucker > 0 ? (v.baum.b2b ? 3 : 2) : 1); }
  mutf(o) { return o && this.volk[o].baum.c3 ? 1.4 : REGEL.mutPlus; }
  reich(n) { return REGEL.turmReich * (n.bau === 'wacht' ? REGEL.wachtReich : 1) * (n.o && this.volk[n.o].baum.c2a ? 1.35 : 1) * (n.o ? 1 + 0.2 * (this.volk[n.o].segen.reich || 0) : 1) * (this.welle && this.nebel > 0 && !this.nebelVon ? REGEL.nebelSicht : 1); }
  takt(n) { return REGEL.turmTakt[n.turm] / (1 + 0.25 * (this.volk[n.o].segen.takt || 0)) * (this.volk[n.o].fieber > 0 ? 0.5 : 1) / (this.regeln.turm || 1); }
  kill(o) { if (o) this.volk[o].besiegt++; this.gib(o, 0.5 * (o ? 1 + 0.5 * (this.volk[o].segen.beute || 0) : 1)); if (o === 1) { this.stat.besiegt++; if (this.welle) this.welle.kills++; } }
  gib(o, x) { if (o) this.volk[o].essenz = Math.min(150, this.volk[o].essenz + x); }

  // Wetter aus dem Tempel: Regen und Ast treffen einen Weg, Nebel verwirrt alle anderen Völker
  wetter(i, was, o, weg) {
    const n = this.n[i], e = weg != null ? this.w[weg] : null; if (n.bau !== 'tempel' || n.o !== o || n.lad < REGEL.tempelZeit) return false;
    if (was === 'nebel') { if (this.nebel > 0) return false; this.nebel = REGEL.nebelZeit; this.nebelVon = o; this.melde('nebel', { o }); }
    else if (!e) return false; else if (was === 'regen') { e.nass = REGEL.regenZeit; this.melde('guss', { o, w: e.i }); }
    else { if (e.sperre > 0 || e.spinne) return false; e.sperre = REGEL.astZeit; const m = this.punkt(e, e.len / 2); this.melde('ast', { x: m.x, y: m.y, von: o }); }
    n.lad = 0; return true;
  }
  // Entscheidungen während der Partie
  kannLernen(o, k) { if (!this.regeln.skills) return false; const b = this.volk[o].baum, q = BAUM[k]; return !b[k] && !(q.oder && b[q.oder]) && (!q.nach || b[q.nach] || b[q.nach + 'a'] || b[q.nach + 'b']); }
  lerne(o, k) { const v = this.volk[o]; if (!this.kannLernen(o, k) || v.essenz < BAUM[k].preis) return false; v.essenz -= BAUM[k].preis; v.baum[k] = true; this.melde('gelernt', { o, was: k }); return true; }
  umbrueten(i, art, o) { const n = this.n[i]; if (!this.regeln.arten || n.o !== o || n.art === art || n.z < REGEL.umbrut + 1) return false; n.z = Math.max(1, (n.z - REGEL.umbrut) * ARTEN[art].brut / ARTEN[n.art].brut); n.art = art; n.artT = this.t; n.auftrag = []; this.melde('umbrut', { n: i, o }); return true; }
  opfere(i, o) { const n = this.n[i]; if (n.o !== o || n.z < REGEL.opfer + 1) return false; n.z -= REGEL.opfer; this.gib(o, REGEL.opfer); this.melde('opfer', { n: i, o }); return true; }
  // Käfer gegen Gold tauschen. Der Beutel zählt nur bei einem Sieg (fortschritt.js). Wer schon 75 % hält, kann nicht mehr tauschen, sonst liesse sich ein sicherer Sieg ausmelken
  goldGeht(o) { return !this.level.training && !this.level.eigen && !this.level.endlos && !this.fertig && this.volk[o].beutel < REGEL.goldMax && !this.volk.some((v, i) => v && v.krone > 0 && this.freund(i, o)); }
  goldopfer(i, o) { const n = this.n[i]; if (n.o !== o || n.z < REGEL.goldKaefer + 1 || !this.goldGeht(o)) return false; n.z -= REGEL.goldKaefer; this.volk[o].beutel += REGEL.goldPro; this.melde('gold', { n: i, o }); return true; }
  zauber(k, o, i) {
    const v = this.volk[o], n = i != null ? this.n[i] : null; if (!this.regeln.zauber || v.essenz < REGEL[k]) return false;
    if (k === 'raserei') { if (v.rasend > 0) return false; v.rasend = REGEL.raserZeit; } else if (k === 'eilbrut') { if (!n || n.o !== o) return false; n.z += REGEL.eilZahl; } else { if (!n || this.freund(n.o, o) || n.fest || n.gift > 0) return false; n.gift = REGEL.giftZeit; n.giftMenge = n.z * 0.4 / REGEL.giftZeit; n.giftVon = o; }
    if (o === 1 && k !== 'eilbrut') this.stat.zauber++; v.essenz -= REGEL[k]; this.melde(k, { o, n: i }); return true;
  }
  schickeSpinne(sp, nach, o) { if (sp.o !== o || sp.e) return false; const r = this.route(sp.ort, nach, o, false); if (!r) return false; sp.r = r.r; sp.k = 0; this.spinneLos(sp); this.melde('los', { o, n: r.r[0], z: 1 }); return true; }
  spinneLos(sp) { const a = sp.r[sp.k], b = sp.r[sp.k + 1], e = this.kante(a, b); sp.e = e; sp.d = e.a === a ? 1 : -1; sp.s = e.a === a ? 0 : e.len; sp.k++; }
  spinneOrt(sp) { if (sp.e) return this.punkt(sp.e, sp.s); const n = this.n[sp.ort]; return { x: n.x - n.r * 1.15, y: n.y + n.r * 0.35, w: 0.4 }; }

  // Kürzester Weg über eigene Nester
  route(von, nach, o, hupf = this.n[von].o === o && ARTEN[this.n[von].art]?.springt) {
    if (von === nach || this.n[nach].fest || this.n[von].zu) return null;
    const d = this.n.map(() => 1e9), vor = [], off = new Set(this.n.map(n => n.i)); d[von] = 0;
    while (off.size) {
      let u = -1, m = 1e9; for (const i of off) if (d[i] < m) { m = d[i]; u = i; }
      if (u < 0 || u === nach) break; off.delete(u);
      if (u !== von && !this.freund(this.n[u].o, o)) continue;
      for (const [v, e] of this.nb[u]) { if (e.zu || e.sperre > 0 && !hupf) continue; const k = d[u] + e.len + (hupf ? 0 : (e.spinne ? 420 : 0) + (e.flut || e.nass > 0 ? 160 : 0)); if (k < d[v]) { d[v] = k; vor[v] = u; } }
    }
    if (d[nach] >= 1e9) return null;
    const r = [nach]; while (r[0] !== von) r.unshift(vor[r[0]]);
    return { r, d: d[nach] };
  }
  kante(a, b) { const x = this.nb[a].find(q => q[0] === b); return x[1]; }

  schicke(von, nach, zahl, o) {
    const n = this.n[von]; if (n.o !== o) return 0;
    const r = this.route(von, nach, o); if (!r) return 0;
    const reserviert = n.auftrag.reduce((s, a) => s + a.z, 0);
    zahl = Math.min(Math.floor(zahl), Math.floor(n.z) - reserviert); if (zahl < 1) return 0;
    n.auftrag.push({ z: zahl, r: r.r, t: 0 }); this.melde('los', { o, n: von, z: zahl }); return zahl;
  }
  anteil(von, nach, f, o) { const n = this.n[von]; return this.schicke(von, nach, Math.max(1, Math.round(Math.floor(n.z) * f)), o); }
  strasse(von, nach, o) {
    const n = this.n[von]; if (n.o !== o || von === nach) return false;
    if (n.vorrat === nach) return 'schon';
    if (!this.route(von, nach, o)) return false;
    // Kein Kreisverkehr: Gegenstrasse wird gekappt
    const z = this.n[nach]; if (z.o === o && z.vorrat === von) z.vorrat = null;
    n.vorrat = nach; n.stau = false; n.vr = this.route(von, nach, o).r; this.melde('strasse', { o, n: von }); return true;
  }
  turmPreis(n) { if (n.bau || n.fest || !this.regeln.turm) return null; const f = n.o && this.volk[n.o].baum.c2b ? 0.5 : 1; return n.turm === 0 ? Math.round(REGEL.turmKosten * f) : n.turm === 1 ? Math.round(REGEL.turm2Kosten * f) : null; }
  baueTurm(i, o) {
    const n = this.n[i], p = this.turmPreis(n); if (n.o !== o || p == null || n.z < p + 1) return false;
    n.z -= p; n.turm++; if (o === 1) this.stat.tuerme++; n.takt = 0.4; this.melde('turm', { n: i, o }); return true;
  }

  raus(n, r) {
    n.z -= 1; const e = this.kante(r[0], r[1]), v = this.volk[n.o], riese = v.riesen > 0; if (riese) v.riesen--;
    this.u.push({ o: n.o, art: n.art, e, d: e.a === r[0] ? 1 : -1, s: e.a === r[0] ? 0 : e.len, r, k: 1, hp: riese ? REGEL.riesenHp : n.hp || 1, riese, mut: n.mut > 0, q: ((n.reihe = ((n.reihe || 0) + 1) % 3) - 1) * 12.5 + (this.rnd() - 0.5) * 4, f: this.rnd() * 6, tot: false });
  }
  sterbe(u, warum) { if (u.tot) return; u.tot = true; const p = this.punkt(u.e, u.s); this.melde('tot', { x: p.x, y: p.y, o: u.o, art: u.art, warum }); if (u.o === 1) this.stat.gefallen++; }

  ankunft(u) {
    const ni = u.r[u.k], n = this.n[ni];
    if (this.freund(n.o, u.o)) {
      if (u.k === u.r.length - 1) { n.z += (u.riese ? Math.max(1, Math.round(u.hp)) : u.hp >= 0.5 ? 1 : 0.5) * ARTEN[n.art].brut / ARTEN[u.art].brut; u.tot = true; return; }
      const e = this.kante(ni, u.r[u.k + 1]); if (e.zu || e.sperre > 0 && !ARTEN[u.art].springt) { n.z += (u.riese ? Math.max(1, Math.round(u.hp)) : 1) * ARTEN[n.art].brut / ARTEN[u.art].brut; u.tot = true; return; } u.k++; u.e = e; u.d = e.a === ni ? 1 : -1; u.s = e.a === ni ? 0 : e.len; if (n.mut > 0) u.mut = true; return;
    }
    if (n.fest) { u.tot = true; return; }
    const at = this.kraft(u.o, u.art) * this.konter(u.art, n.art) * (u.mut ? this.mutf(u.o) : 1) * u.hp, de = this.zaeh(n.o, n.art) * (n.mut > 0 ? this.mutf(n.o) : 1); this.kill(n.o);
    n.z -= at / de; n.treffer = this.t; u.tot = true; if (u.o === 1) this.stat.gefallen++;
    if (!n.angriff || n.angriff.o !== u.o) n.angriff = { o: u.o, z: 0, t: this.t }; n.angriff.z++; n.angriff.t = this.t;
    this.melde('treffer', { n: ni, o: u.o });
    if (n.z < 0) {
      const alt = n.o; if (alt && this.volk[alt].stil === 'mensch' && n.vorrat != null) n.merk = { o: alt, z: n.vorrat }; n.o = u.o; n.art = u.art; n.z = Math.min(1, -n.z + 0.3) + (this.volk[u.o].baum.a3 ? 2 : 0); n.gift = 0; n.lad = 0; this.gib(u.o, 8); if (u.o === 1 && (this.regen?.an || this.w.some(e => e.nass > 0))) this.stat.regenErob++; n.turm = n.bau === 'wacht' ? 3 : 0; n.vorrat = null; n.auftrag = []; n.mut = 0; n.angriff = null;
      if (alt === 1) this.stat.verloren++; if (u.o === 1) this.stat.erobert++;
      this.melde('erobert', { n: ni, o: u.o, alt });
      if (n.merk?.o === u.o) { const z = n.merk.z; n.merk = null; if (this.strasse(ni, z, u.o) === true) this.melde('wieder', { n: ni, o: u.o }); }
    }
  }

  schritt(dt) {
    if (this.fertig || this.welle?.wahl || this.labor?.karten) return; this.t += dt; const t = this.t;
    // Nester
    for (const v of this.volk) if (v?.lebt) { v.essenz = Math.min(150, v.essenz + (0.12 + 0.3 * (v.segen.essenz || 0)) * dt); if (v.rasend > 0) v.rasend -= dt; }
    for (const e of this.w) if (e.nass > 0) e.nass -= dt;
    { let s = 0; for (const n of this.n) { if (n.o === 1 && n.vorrat != null) s++; if (n.o && n.bau === 'labor') this.gib(n.o, REGEL.labor * dt); if (n.o && n.bau === 'tempel' && n.lad < REGEL.tempelZeit) { n.lad += dt; if (n.lad >= REGEL.tempelZeit) this.melde('geladen', { n: n.i, o: n.o }); } } this.stat.strassen = Math.max(this.stat.strassen, s); }
    for (const e of this.w) if (e.sperre > 0) { e.sperre -= dt; if (e.sperre <= 0) this.melde('astweg', {}); }
    for (const n of this.n) {
      n.cap = n.cap0 * this.regeln.platz * (n.o && this.volk[n.o].baum.b2a ? 1.4 : 1) * (n.o ? 1 + 0.25 * (this.volk[n.o].segen.platz || 0) : 1); if (n.gift > 0) { n.gift -= dt; n.z = Math.max(0, n.z - n.giftMenge * dt); }
      if (n.o) { if (n.z < n.cap && !(n.gift > 0) && !n.bau && !n.fest) n.z = Math.min(n.cap, n.z + this.rate(n) * dt); if (n.zucker > 0) { if (n.o === 1 && !n.zz) { n.zz = true; this.stat.zucker++; } n.zucker -= dt; if (n.zucker <= 0) this.melde('zuckerweg', { n: n.i }); } }
      if (n.mut > 0) n.mut -= dt;
      if (n.angriff && t - n.angriff.t > 1.3) { if (n.o && n.angriff.z >= REGEL.mutAb) { n.mut = REGEL.mutZeit * (n.o && this.volk[n.o].baum.c3 ? 2 : 1); if (n.o === 1) this.stat.abgewehrt++; this.melde('mut', { n: n.i, o: n.o }); } n.angriff = null; }
      if (n.auftrag.length) {
        const a = n.auftrag[0]; if (this.kante(a.r[0], a.r[1]).zu) { n.auftrag.shift(); continue; } if (ARTEN[n.art].springt || !(this.kante(a.r[0], a.r[1]).sperre > 0)) a.t -= dt;
        while (a.t <= 0 && a.z > 0) { if (n.z < 1) { a.z = 0; break; } this.raus(n, a.r); a.z--; a.t += 9 / this.tempo(n.o, n.art); }
        if (a.z <= 0) n.auftrag.shift();
      } else if (n.vorrat != null) {
        n.vt -= dt;
        if (n.vt <= 0 && n.z >= REGEL.vorratMin + 1) { const r = this.route(n.i, n.vorrat, n.o); if (!r) { n.vt = 0.5; if (!n.stau && this.volk[n.o].stil === 'mensch') this.melde('gekappt', { n: n.i, o: n.o }); n.stau = true; } else { n.stau = false; n.vr = r.r; this.raus(n, r.r); n.vt = 0.22; } }
      }
    }
    // Laufen
    for (const u of this.u) {
      const alt = u.s; u.s += u.d * this.tempo(u.o, u.art) * ((u.e.flut || u.e.nass > 0) && !ARTEN[u.art].springt ? REGEL.regenTempo : 1) * dt;
      const sp = u.e.spinne;
      if (sp && !ARTEN[u.art].springt && (alt - sp.s) * (u.s - sp.s) <= 0 && alt !== sp.s) {
        sp.hp -= this.kraft(u.o, u.art) * (u.mut ? this.mutf(u.o) : 1); sp.biss = t; u.s = sp.s; this.sterbe(u, 'spinne');
        if (sp.hp <= 0) { const p = this.punkt(u.e, sp.s); this.melde('spinnetot', { x: p.x, y: p.y, o: u.o }); u.e.spinne = null; this.gib(u.o, 10); const z = u.r[u.k - 1]; this.spinnen.push({ id: ++this.spNr, o: u.o, hp: REGEL.spinnenHp, max: REGEL.spinnenHp, biss: -9, e: u.e, s: sp.s, d: -u.d, r: [u.r[u.k], z], k: 1, ort: z }); }
        continue;
      }
      if (u.s <= 0 && u.d < 0 || u.s >= u.e.len && u.d > 0) this.ankunft(u);
    }
    // Begegnungen auf dem Weg
    const kn = new Map();
    for (const u of this.u) if (!u.tot) { let q = kn.get(u.e); if (!q) kn.set(u.e, q = [[], []]); q[u.d > 0 ? 0 : 1].push(u); }
    for (const [vor, rueck] of kn.values()) {
      if (!vor.length || !rueck.length) continue;
      vor.sort((a, b) => b.s - a.s); rueck.sort((a, b) => a.s - b.s);
      for (const a of vor) for (const b of rueck) {
        if (a.tot) break; if (b.tot || this.freund(a.o, b.o)) continue; if (a.s < b.s - 7) break; if (a.s > b.s + 26) continue;
        const pa = this.kraft(a.o, a.art) * this.konter(a.art, b.art) * (a.mut ? this.mutf(a.o) : 1), pb = this.kraft(b.o, b.art) * this.konter(b.art, a.art) * (b.mut ? this.mutf(b.o) : 1), x = pa * a.hp, y = pb * b.hp;
        if (Math.abs(x - y) < 0.05) { this.sterbe(a, 'kampf'); this.sterbe(b, 'kampf'); this.kill(a.o); this.kill(b.o); } else if (x > y) { a.hp -= y / pa; this.sterbe(b, 'kampf'); this.kill(a.o); } else { b.hp -= x / pb; this.sterbe(a, 'kampf'); this.kill(b.o); }
      }
    }
    // Pilztürme
    for (const n of this.n) if (n.turm && n.o) {
      n.takt -= dt; if (n.takt > 0) continue;
      const RW = this.reich(n); let ziel = null, best = RW, pz;
      if (this.horn && !this.freund(this.horn.o, n.o) && this.horn.modus !== 'tot' && this.horn.modus !== 'heim') { const d = Math.hypot(this.horn.x - n.x, this.horn.y - n.y); if (d < RW) { this.horn.hp -= 3.5; n.takt = this.takt(n); this.melde('schuss', { n: n.i, x: this.horn.x, y: this.horn.y, o: n.o }); continue; } }
      const as = this.spinnen.find(q => { if (this.freund(q.o, n.o)) return false; const p = this.spinneOrt(q); return Math.hypot(p.x - n.x, p.y - n.y) < RW; }); if (as) { const p = this.spinneOrt(as); as.hp -= 0.8; n.takt = this.takt(n); this.melde('schuss', { n: n.i, x: p.x, y: p.y, o: n.o }); continue; }
      for (const u of this.u) { if (u.tot || this.freund(u.o, n.o)) continue; const p = this.punkt(u.e, u.s), d = Math.hypot(p.x - n.x, p.y - n.y); if (d < best) { best = d; ziel = u; pz = p; } }
      if (ziel) { ziel.hp -= ARTEN[ziel.art].turm * (this.volk[ziel.o].baum.a2a ? 0.5 : 1); this.melde('schuss', { n: n.i, x: pz.x, y: pz.y, o: n.o }); if (ziel.hp <= 0.01) { this.sterbe(ziel, 'turm'); if (n.o === 1) this.stat.turmKills++; this.kill(n.o); } n.takt = this.takt(n); }
      else n.takt = 0.06;
    }
    this.u = this.u.filter(u => !u.tot);
    this.ereignisse(dt); this.sonder(dt); this.spinnenschritt(dt);
    if (this.horn) this.hornisse(dt);
    if (this.jaeger) this.jagd(dt);
    // Gegner denken
    for (let o = this.mp ? 1 : 2; o < this.volk.length; o++) { const v = this.volk[o]; if (!v.lebt || v.stil === 'mensch') continue; v.denk -= dt; if (v.denk <= 0) { denke(this, o); v.denk = STUFEN[this.stufe].takt * (0.75 + this.rnd() * 0.5); } }
    this.siegpruefung(dt);
  }

  ereignisse(dt) {
    const L = this.level, t = this.t;
    if (t > this.zuckerT) {
      this.zuckerT = t + L.zucker.alle; const kand = this.n.filter(n => !(n.zucker > 0) && !n.bau && !n.fest && (!n.o || this.nb[n.i].some(([j]) => this.n[j].o !== n.o)));
      if (kand.length) { const n = kand[Math.floor(this.rnd() * kand.length)]; n.zucker = REGEL.zuckerZeit; n.zz = false; this.melde('zucker', { n: n.i }); }
    }
    const zeit = q => q.alle * (0.8 + this.rnd() * 0.4);
    if (t > this.vogelT) { this.vogelT = t + zeit(L.vogel); const z = [...this.n].filter(n => n.o && !n.fest).sort((a, b) => b.z - a.z)[0]; if (z && z.z > 14) { this.vogel = { n: z.i, t: REGEL.vogelWarn }; this.melde('vogel', { n: z.i }); } }
    if (this.vogel) { this.vogel.t -= dt; if (this.vogel.t <= 0 && !this.vogel.zu && this.vogel.fuer) { this.vogel.zu = true; this.melde('pick', { n: this.vogel.n, z: 0, o: 2 }); } if (this.vogel.t <= 0 && !this.vogel.zu) { const n = this.n[this.vogel.n], w = Math.floor(n.z * 0.6); n.z -= w; this.vogel.zu = true; if (n.o === 1 && w > 0) this.stat.pick++; this.melde('pick', { n: n.i, z: w, o: n.o }); } if (this.vogel.t < -1.2) this.vogel = null; }
    if (t > this.astT) { this.astT = t + zeit(L.ast); const k = this.w.filter(e => !e.spinne && !e.tunnel && !(e.sperre > 0) && this.nb[e.a].length > 1 && this.nb[e.b].length > 1); if (k.length) { const e = k[Math.floor(this.rnd() * k.length)], m = this.punkt(e, e.len / 2); e.sperre = REGEL.astZeit; this.melde('ast', { x: m.x, y: m.y }); } }
    if (this.hitze > 0 || this.mond > 0) { this.nebelT = Math.max(this.nebelT, t + 2); if (!this.regen) this.regenT = Math.max(this.regenT, t + 6); }
    if (t > this.nebelT) { this.nebelT = t + REGEL.nebelZeit + zeit(L.nebel); if (!(this.nebel > 0)) { this.nebel = REGEL.nebelZeit; this.nebelVon = 0; this.melde('nebel', {}); } } if (this.nebel > 0) this.nebel -= dt;
    if (t > this.regenT - 4 && !this.regen && L.regen) { if (L.regen.zufall) { const W = this.w.filter(e => !e.tunnel).map(e => e.i); L.regen.wege = []; for (let i = 0; i < 3 && W.length; i++) L.regen.wege.push(W.splice(Math.floor(this.rnd() * W.length), 1)[0]); } this.regen = { an: false, t: 4 }; this.melde('wolken', {}); }
    if (this.regen) {
      this.regen.t -= dt;
      if (this.regen.t <= 0) {
        if (!this.regen.an) { this.regen = { an: true, t: REGEL.regenZeit }; L.regen.wege.forEach(i => this.w[i].flut = true); this.melde('regen', {}); }
        else { this.regen = null; this.regenT = t + L.regen.alle; this.w.forEach(e => e.flut = false); this.melde('trocken', {}); }
      }
    }
  }
  /* ----- Sonderereignisse ----- */
  sonder(dt) {
    const t = this.t, L = this.level, S = SONDER; if (this.hitze > 0 && (this.hitze -= dt) <= 0) this.melde('hitzeweg', {}); if (this.mond > 0 && (this.mond -= dt) <= 0) this.melde('mondweg', {});
    for (const k in this.sonderT) if (t > this.sonderT[k]) { // Himmel nur einmal belegen, sonst sieht man bei Mond, Hitze, Nebel und Regen zusammen nichts mehr
      if ((k === 'hitze' || k === 'mond') && (this.hitze > 0 || this.mond > 0 || this.nebel > 0 || this.regen)) { this.sonderT[k] = t + 3; continue; }
      this.sonderT[k] = t + L[k].alle * (0.8 + this.rnd() * 0.4); this[k + 'Los'](); }
    // Aufstand: Wer rechtzeitig genug Käfer im Nest hat, behält es
    if (this.unruhe) { const u = this.unruhe, n = this.n[u.n]; if (n.o !== u.o) this.unruhe = null; else if ((u.t -= dt) <= 0) { this.unruhe = null; if (n.z >= S.unruheHalt) this.melde('ruhe', { n: n.i, o: n.o }); else { const alt = n.o; Object.assign(n, { o: 0, art: null, turm: 0, vorrat: null, auftrag: [], mut: 0, gift: 0, angriff: null, zucker: 0, z: Math.max(4, n.z) }); if (alt === 1) this.stat.verloren++; this.melde('frei', { n: n.i, alt }); } } }
    // Heuschrecken: ziehen in einer Bahn über die Karte
    if (this.schwarm) { const s = this.schwarm, vor = s.t; s.t += dt; if (vor < 0 && s.t >= 0) this.melde('schwarmda', { x: s.x1, y: s.y1 }); if (s.t > 0) { const q = Math.min(1.15, s.t / S.schwarmFlug), dx = s.x2 - s.x1, dy = s.y2 - s.y1, l2 = dx * dx + dy * dy, bahn = p => { const f = ((p.x - s.x1) * dx + (p.y - s.y1) * dy) / l2; return [f, Math.abs((p.x - s.x1) * dy - (p.y - s.y1) * dx) / Math.sqrt(l2)]; };
      for (const n of this.n) if (!s.da.includes(n.i)) { const [f, d] = bahn(n); if (f > q) continue; s.da.push(n.i); if (d < S.schwarmBreite) { const w = Math.floor(n.z * S.schwarmFrisst); n.z -= w; if (w) this.melde('gefressen', { n: n.i, z: w, o: n.o }); } }
      for (const u of this.u) if (!u.tot) { const p = this.punkt(u.e, u.s), [f, d] = bahn(p); if (Math.abs(f - q) < 0.05 && d < S.schwarmBreite && this.rnd() < dt * 6) this.sterbe(u, 'schwarm'); } if (q >= 1.15) this.schwarm = null; } }
    // Tannzapfen: schlagen an markierten Stellen ein
    if (this.zapfen.length) { for (const z of this.zapfen) if ((z.t -= dt) <= 0) { for (const u of this.u) if (!u.tot) { const p = this.punkt(u.e, u.s); if (Math.hypot(p.x - z.x, p.y - z.y) < S.zapfenRadius) this.sterbe(u, 'zapfen'); } for (const n of this.n) if (Math.hypot(n.x - z.x, n.y - z.y) < S.zapfenRadius) { const w = Math.floor(n.z * S.zapfenVerlust); n.z -= w; if (w) this.melde('gefressen', { n: n.i, z: w, o: n.o }); } this.melde('einschlag', { x: z.x, y: z.y }); } this.zapfen = this.zapfen.filter(z => z.t > 0); }
    // Tunnel des Maulwurfs: Wer schon drin ist, kommt noch an
    if (this.tunnel && (this.tunnel.t -= dt) <= 0) { this.tunnel.e.zu = true; this.tunnel = null; this.melde('tunnelweg', {}); }
  }
  hitzeLos() { this.hitze = SONDER.hitzeZeit; this.melde('hitze', {}); }
  mondLos() { this.mond = SONDER.mondZeit; this.melde('mond', {}); }
  bebenLos() { for (const n of this.n) { if (n.turm && !n.bau) n.turm--; if (!n.fest) n.z -= Math.floor(n.z * SONDER.bebenVerlust); } this.melde('beben', {}); }
  // Es trifft immer das Volk mit den meisten Nestern, aber nie sein letztes oder zweitletztes
  aufstandLos() { if (this.unruhe) return; const zahl = this.volk.map((v, o) => v ? this.n.filter(n => n.o === o && !n.bau && !n.fest).length : 0), m = Math.max(...zahl); if (m < 3) return; const o = zahl.indexOf(m), L = this.n.filter(n => n.o === o && !n.bau && !n.fest).sort((a, b) => a.z - b.z).slice(0, Math.ceil(m / 2)), n = L[Math.floor(this.rnd() * L.length)]; this.unruhe = { n: n.i, o, t: SONDER.unruheWarn }; this.melde('unruhe', { n: n.i, o }); }
  schwarmLos() { if (this.schwarm) return; const X = this.n.map(n => n.x), Y = this.n.map(n => n.y), x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y), ziel = this.n[Math.floor(this.rnd() * this.n.length)], w = (this.rnd() - 0.5) * 1.5 + (x1 - x0 < y1 - y0 ? Math.PI / 2 : 0) + (this.rnd() < 0.5 ? Math.PI : 0), l = Math.hypot(x1 - x0, y1 - y0) * 0.5 + 260, mx = (x0 + x1) / 2, my = (y0 + y1) / 2, c = Math.cos(w), s = Math.sin(w), f = (mx - ziel.x) * c + (my - ziel.y) * s, px = ziel.x + c * f, py = ziel.y + s * f; this.schwarm = { x1: px - c * l, y1: py - s * l, x2: px + c * l, y2: py + s * l, t: -SONDER.schwarmWarn, da: [] }; this.melde('schwarm', {}); }
  zapfenLos() { const z = SONDER.zapfenZahl; for (let i = 0; i < z; i++) { const auf = i % 2 && this.w.length ? this.w[Math.floor(this.rnd() * this.w.length)] : null, n = this.n[Math.floor(this.rnd() * this.n.length)], p = auf && !auf.tunnel ? this.punkt(auf, auf.len * (0.25 + this.rnd() * 0.5)) : n; this.zapfen.push({ x: p.x, y: p.y, t: SONDER.zapfenWarn + i * 0.55, w: this.rnd() * 6 }); } this.melde('zapfen', {}); }
  // Der Maulwurf verbindet zwei Nester, die sonst weit auseinander liegen
  maulwurfLos() {
    if (this.tunnel) return; const P = []; for (const a of this.n) for (const b of this.n) if (a.i < b.i && !a.fest && !b.fest && !a.zu && !b.zu) { const alt = this.nb[a.i].find(([j]) => j === b.i); if (alt && !alt[1].tunnel) continue; const d = Math.hypot(a.x - b.x, a.y - b.y); if (d > 380) P.push([a.i, b.i, alt?.[1]]); } if (!P.length) return;
    const [a, b, alt] = P[Math.floor(this.rnd() * P.length)]; let e = alt; if (!e) { const A = this.n[a], B = this.n[b], len = Math.hypot(A.x - B.x, A.y - B.y); e = { i: this.w.length, a, b, tunnel: true, len, cx: (A.x + B.x) / 2, cy: (A.y + B.y) / 2, p: Array.from({ length: 29 }, (_, k) => ({ x: A.x + (B.x - A.x) * k / 28, y: A.y + (B.y - A.y) * k / 28, l: len * k / 28 })), flut: false, nass: 0, sperre: 0 }; this.w.push(e); this.nb[a].push([b, e]); this.nb[b].push([a, e]); }
    e.zu = false; this.tunnel = { e, t: SONDER.tunnelZeit }; this.melde('tunnel', { n: a, m: b });
  }
  // Besiegte Spinnen kämpfen für das Volk, das sie bezwungen hat
  spinnenschritt(dt) {
    for (const q of this.spinnen) {
      const p = this.spinneOrt(q);
      for (const u of this.u) { if (u.tot || this.freund(u.o, q.o) || this.t - q.biss < 0.16) continue; const x = this.punkt(u.e, u.s); if (Math.hypot(x.x - p.x, x.y - p.y) < (q.e ? 34 : 105)) { q.hp -= this.kraft(u.o, u.art) * 0.5; q.biss = this.t; this.sterbe(u, 'spinne'); this.kill(q.o); } }
      if (q.e) {
        q.s += q.d * 48 * dt; if (!(q.s <= 0 && q.d < 0 || q.s >= q.e.len && q.d > 0)) continue; const i = q.r[q.k], n = this.n[i];
        if (this.freund(n.o, q.o)) { if (q.k < q.r.length - 1 && !(this.kante(i, q.r[q.k + 1]).sperre > 0)) { this.spinneLos(q); } else { q.ort = i; q.e = null; } continue; }
        q.s = Math.max(0, Math.min(q.e.len, q.s)); n.z -= 4 * dt; q.hp -= 1.7 * dt * this.zaeh(n.o, n.art); n.treffer = this.t; if (this.t - q.biss > 0.3) { q.biss = this.t; this.melde('treffer', { n: i, o: q.o }); }
        if (n.z < 0) { const alt = n.o; n.o = q.o; n.art = this.volk[q.o].art; n.z = 1; n.lad = 0; n.turm = n.bau === 'wacht' ? 3 : 0; n.vorrat = null; n.auftrag = []; n.mut = n.gift = 0; n.angriff = null; this.gib(q.o, 8); if (alt === 1) this.stat.verloren++; if (q.o === 1) this.stat.erobert++; this.melde('erobert', { n: i, o: q.o, alt }); }
      } else { const n = this.n[q.ort]; if (this.freund(n.o, q.o)) q.hp = Math.min(q.max, q.hp + 0.7 * dt); else { const w = this.nb[q.ort].find(([j]) => this.freund(this.n[j].o, q.o)); if (w) { q.r = [q.ort, w[0]]; q.k = 0; this.spinneLos(q); } else q.hp -= 2 * dt; } }
    }
    this.spinnen = this.spinnen.filter(q => { if (q.hp > 0) return true; const p = this.spinneOrt(q); this.melde('spinneaus', { x: p.x, y: p.y, o: q.o }); return false; });
  }
  hornisse(dt) {
    const h = this.horn; if (h.modus === 'tot') return; const heim = this.n[h.heim];
    const flieg = (x, y, v) => { const dx = x - h.x, dy = y - h.y, d = Math.hypot(dx, dy); if (d < v * dt) { h.x = x; h.y = y; return true; } h.x += dx / d * v * dt; h.y += dy / d * v * dt; h.w = Math.atan2(dy, dx); return false; };
    if (h.hp <= 0) { h.modus = 'tot'; if (this.welle) { this.gib(1, 40); this.welle.bonus += 200; } this.melde('hornissetot', { x: h.x, y: h.y }); return; }
    if (h.modus === 'heim') {
      h.hp = Math.min(h.max, h.hp + 0.15 * dt); if (heim.o !== h.o) { h.t = Math.min(h.t, 0.1); }
      h.t -= dt; if (h.t <= 0) { const z = this.n.filter(n => n.o && n.o !== h.o).sort((a, b) => b.z - a.z)[0]; if (z) { h.ziel = z.i; h.modus = 'hin'; this.melde('hornisse', { n: z.i }); } else h.t = 3; }
    } else if (h.modus === 'hin') { const z = this.n[h.ziel]; if (flieg(z.x, z.y - 26, 135)) { h.modus = 'frisst'; h.t = 5; } }
    else if (h.modus === 'frisst') {
      const z = this.n[h.ziel]; if (z.o === h.o) h.t = 0; z.z = Math.max(0, z.z - 2.4 * dt); h.hp -= (0.6 + z.z * 0.24) * dt; h.t -= dt; z.treffer = this.t;
      if (h.t <= 0 || h.hp < 18) h.modus = 'rueck';
    } else if (h.modus === 'rueck') { const eig = heim.o === h.o ? heim : this.n.find(n => n.o === h.o); if (!eig) { h.hp = 0; return; } h.heim = eig.i; if (flieg(eig.x, eig.y - 30, 150)) { h.modus = 'heim'; h.t = this.level.hornisse?.alle || 22; } }
  }
  siegpruefung(dt) {
    if (this.welle) { this.wellen(dt); return; }
    const Q = this.regeln, N = this.n.filter(n => !n.bau).length, soll = this.soll = this.level.training || Q.sieg !== 'halten' ? 999 : Math.ceil(N * Q.anteil - 1e-9), thron = Q.sieg === 'krone' ? this.n[Q.krone] : null;
    for (let o = 1; o < this.volk.length; o++) {
      const v = this.volk[o]; if (!v.lebt) continue; const z = this.n.filter(n => !n.bau && n.o && this.freund(n.o, o)).length, vorne = !this.volk.some((q, i) => q && i < o && q.lebt && q.team === v.team); v.nester = z;
      if (!this.n.some(n => n.o === o) && !this.u.some(u => u.o === o) && !this.spinnen.some(q => q.o === o && q.e)) { v.lebt = false; this.melde('aus', { o }); }
      if (thron ? this.freund(thron.o, o) : z >= soll) { if (!v.krone && vorne) this.melde('krone', { o }); v.krone += dt; } else { if (v.krone > 0.5 && vorne) this.melde('kroneweg', { o }); v.krone = 0; }
      if (v.krone >= Q.halten) this.ende(o, 'krone');
    }
    // Auf Zeit: Es zählen die Nester des ganzen Teams, bei Gleichstand die Käfer
    if (!this.fertig && Q.sieg === 'zeit' && this.t >= Q.minuten * 60) { const w = this.volk.map((v, o) => v && v.lebt ? this.n.reduce((s, n) => s + (n.o && !n.fest && this.freund(n.o, o) ? (n.bau ? 0 : 1000) + n.z * 0.01 : 0), 0) : -1); this.ende(w.indexOf(Math.max(...w)), 'zeit'); }
    const leb = this.volk.filter(v => v && v.lebt);
    if (!this.fertig && new Set(leb.map(v => v.team)).size === 1) this.ende(this.volk.indexOf(leb[0]), 'alle');
    if (!this.fertig && (this.mp ? this.menschen && !leb.some(v => v.stil === 'mensch') : !this.volk[1].lebt)) this.ende(this.volk.findIndex((v, i) => i > 1 && v.lebt), 'alle');
  }
  /* Endlosmodus: Aus den Erdlöchern kommen immer grössere Wellen.
     Jede fünfte bringt eine Spinne, jede zehnte die Hornisse, ab Welle 10 öffnet sich das vierte Loch, dazwischen kommen Sonderwellen */
  wellen(dt) {
    const w = this.welle, V = this.volk[1]; w.t -= dt; for (const k of ['panzer', 'fieber']) if (V[k] > 0) V[k] -= dt;
    if (w.nach) { w.nach.t -= dt; if (w.nach.t <= 0) { const q = w.nach; w.nach = null; this.ausbruch(q.zahl, q.art, q.typ); } }
    // Vor jeder dritten, fünften, siebten … Welle gibt es einen Segen
    if (w.nr && w.nr % 2 === 0 && w.wahlNr !== w.nr && w.t < 9) { w.wahlNr = w.nr; const S = this.volk[1].segen, topf = Object.keys(SEGEN).filter(k => (S[k] || 0) < SEGEN[k].max && (!['takt', 'reich'].includes(k) || this.n.some(n => n.o === 1 && n.turm))); w.wahl = []; while (w.wahl.length < 3) w.wahl.push(topf.splice(Math.floor(this.rnd() * topf.length), 1)[0]); this.melde('segenwahl', {}); }
    // Nach den ungeraden Wellen ist das Labor an der Reihe. So gibt es pro Welle genau eine Wahl
    if (w.nr % 2 === 1 && w.wahlNr !== w.nr && w.t < 9) { w.wahlNr = w.nr; this.laborAngebot(); if (this.labor.karten) return; }
    if (w.mod.meise && !this.vogel && w.t <= REGEL.vogelWarn) this.lockeMeise(Math.max(0.1, w.t - 0.05));
    if (w.t <= 0) {
      if (w.mod.meise) this.lockeMeise(0.1); if (this.vogel?.fuer && !this.vogel.zu) this.vogel.t = Math.min(this.vogel.t, 0.1);
      const extra = w.extra, m = w.mod, zumLabor = w.ziel === 'labor' && this.laborVon(1); w.akt = { ...m, leer: w.leer, labor: zumLabor }; w.mod = {}; w.leer = null; if (m.panzer) V.panzer = REGEL.schubZeit; if (m.fieber) V.fieber = REGEL.schubZeit;
      w.nr++; const n = w.nr, zahl = 8 + n * 14 + n * n * 0.7 + (n > 15 ? (n - 15) ** 2 * 0.9 : 0), typ = w.typ;
      this.volk[2].evo = { tempo: Math.min(6, Math.floor(n / 5)), kraft: Math.min(16, Math.floor(n * 0.6)), brut: Math.min(5, Math.floor(n / 4)) };
      if (n === 10) for (const h of this.n) if (h.zu) { h.zu = false; this.melde('loch', { n: h.i }); }
      this.ausbruch(zahl, w.art, typ); if (typ === 'zwilling') w.nach = { t: 9, zahl, art: w.art, typ };
      const L = this.n.filter(h => h.fest && !h.zu);
      if (n % 5 === 0 && n % 10) { const h = L[Math.floor(this.rnd() * L.length)], hp = 24 + n * 2.5; this.spinnen.push({ id: ++this.spNr, o: 2, hp, max: hp, biss: -9, e: null, ort: h.i }); const q = this.spinnen[this.spinnen.length - 1], z = this.n.filter(m => m.o === 1).map(m => ({ m, r: this.route(h.i, m.i, 2, false) })).filter(x => x.r).sort((a, b) => a.r.d - b.r.d)[0]; if (z) this.schickeSpinne(q, z.m.i, 2); }
      if (typ === 'hornisse') { const h = L[Math.floor(this.rnd() * L.length)], hp = 45 + n * 3.5; this.horn = { o: 2, heim: h.i, x: h.x, y: h.y - 30, hp, max: hp, modus: 'heim', t: 2, ziel: null, w: 0 }; }
      w.jetzt = w.art; w.jetztTyp = typ; w.t = w.dauer = Math.max(17, 27 - n * 0.35) + (typ === 'zwilling' ? 6 : 0); this.neueWelle(); this.melde('welle', { nr: n, labor: zumLabor }); extra.forEach(k => this.wellenEreignis(k));
    }
    if (!this.n.some(n => n.o === 1) && !this.u.some(u => u.o === 1)) { this.volk[1].lebt = false; this.ende(2, 'endlos'); }
  }
  // Was kommt als Nächstes? Steht schon während der laufenden Welle fest, damit du dich darauf einstellen kannst
  neueWelle() { const w = this.welle, n = w.nr + 1, A = ['ameise', 'wanze', 'kaefer', 'hopser']; w.typ = n % 10 === 0 ? 'hornisse' : n < 3 || n % 5 === 0 || this.rnd() < 0.3 ? 'normal' : ['schwarm', 'panzer', 'zwilling', 'misch'][Math.floor(this.rnd() * 4)]; w.art = WELLENART[w.typ].art || A[Math.floor(this.rnd() * A.length)];
    // Jede dritte Welle bringt ein Ereignis mit, ab Welle 12 gleich zwei. Jede vierte will dein Labor. In den Wellen der Hornisse passiert schon genug
    w.extra = []; w.ziel = n % 4 === 0 && n % 10 ? 'labor' : null;
    if (n % 3 === 0 && n % 10) { const topf = ['meise', 'ast', 'regen', 'nebel'].filter(k => !w.vorher?.includes(k)); for (let i = n >= 12 ? 2 : 1; i > 0; i--) w.extra.push(...topf.splice(Math.floor(this.rnd() * topf.length), 1)); w.vorher = w.extra; }
  }
  laborVon(o) { return this.n.some(n => n.bau === 'labor' && n.o === o); }
  // Wohin will ein Loch? Nächstes eigenes Nest, bei einer Laborwelle das Labor. Liegt ein Ast davor, warten die Käfer dahinter
  lochZiel(h, labor) { const wert = q => (q.n.o === 1 ? 0 : 300) + q.r.d - (labor && q.n.bau === 'labor' && q.n.o === 1 ? 5000 : 0), suche = hupf => this.n.filter(n => n.o !== 2).map(n => ({ n, r: this.route(h.i, n.i, 2, hupf) })).filter(q => q.r).sort((a, b) => wert(a) - wert(b))[0]; return suche() || suche(true); }
  // Die gerufene Meise frisst das Loch leer, das dein schwächstes Nest angreift
  lockeMeise(t) { const w = this.welle; w.mod.meise = false; if (this.vogel) { w.leer = this.n.find(n => n.fest && !n.zu).i; return; } const q = this.n.filter(n => n.fest && !n.zu).map(h => ({ h, z: this.lochZiel(h) })).sort((a, b) => (a.z ? a.z.n.z : 1e9) - (b.z ? b.z.n.z : 1e9))[0]; if (!q) return; w.leer = q.h.i; this.vogel = { n: q.h.i, t, fuer: 1 }; this.melde('vogel', { n: q.h.i }); }
  ausbruch(zahl, art, typ) {
    const K = this.welle.akt, L = this.n.filter(n => n.fest && !n.zu), T = WELLENART[typ], A = ['ameise', 'wanze', 'kaefer', 'hopser'], je = Math.max(2, Math.round(zahl * T.mal * (K.irrnebel ? REGEL.irre : 1) * (K.risiko ? REGEL.risiko : 1) * 0.92 ** (this.volk[1].segen.dornen || 0) / L.length));
    L.forEach((h, i) => { h.art = typ === 'misch' ? A[(i + this.welle.nr) % 4] : art; h.hp = T.hp; const alt = h.auftrag.reduce((s, a) => s + a.z, 0), neu = K.leer === h.i ? 0 : je, z = this.lochZiel(h, K.labor); h.z = alt + neu + 1; h.auftrag = z && alt + neu ? [{ z: alt + neu, r: z.r.r, t: 0 }] : []; });
  }
  segne(k, o) {
    const w = this.welle, v = this.volk[o]; if (o !== 1 || !w?.wahl?.includes(k)) return false; w.wahl = null; v.segen[k] = (v.segen[k] || 0) + 1; const mein = this.n.filter(n => n.o === o);
    if (k === 'essenz') this.gib(o, 50); if (k === 'heer') for (const n of mein) n.z += 15; if (k === 'turm') for (const n of mein) if (!n.bau && n.turm < 2) { n.turm++; this.melde('turm', { n: n.i, o }); }
    if (k === 'zucker') for (const n of mein) if (!n.bau) { n.zucker = REGEL.zuckerZeit; n.zz = false; this.melde('zucker', { n: n.i }); }
    if (k === 'spinne' && mein.length) this.spinnen.push({ id: ++this.spNr, o, hp: 34 + w.nr, max: 34 + w.nr, biss: -9, e: null, ort: mein.sort((a, b) => b.z - a.z)[0].i });
    this.melde('segen', { was: k, o }); return true;
  }
  wellenEreignis(k) {
    const w = this.welle, innen = this.w.filter(e => !this.n[e.a].fest && !this.n[e.b].fest && !(e.sperre > 0)), zieh = () => innen.splice(Math.floor(this.rnd() * innen.length), 1)[0];
    if (k === 'meise') { const z = this.n.filter(n => n.o === 1).sort((a, b) => b.z - a.z)[0]; if (z && !this.vogel) { this.vogel = { n: z.i, t: REGEL.vogelWarn }; this.melde('vogel', { n: z.i }); } }
    else if (k === 'ast') { const e = zieh(); if (e) { e.sperre = REGEL.astZeit; const m = this.punkt(e, e.len / 2); this.melde('ast', { x: m.x, y: m.y }); } }
    else if (k === 'regen') { for (let i = 0; i < 3 && innen.length; i++) zieh().nass = REGEL.regenZeit; this.melde('wolkenbruch', {}); }
    else if (k === 'nebel') { this.nebel = REGEL.nebelZeit; this.nebelVon = 0; this.melde('nebel', { o: 0 }); }
  }
  // Labor: Wer es hält, wählt nach jeder ungeraden Welle ein Experiment aus zufälligen Karten
  laborAngebot() {
    const q = this.labor; if (!this.laborVon(1)) { q.karten = null; this.melde('laborleer', {}); return; }
    const pool = Object.keys(EXPERIMENTE).filter(k => !q.zuletzt.includes(k) && !(k === 'hornisse' && this.jaeger) && !(k === 'fieber' && !this.n.some(n => n.o === 1 && n.turm))), K = [];
    while (K.length < REGEL.laborKarten[q.stufe] && pool.length) { const k = pool.splice(Math.floor(this.rnd() * pool.length), 1)[0]; K.push(k); if (EXPERIMENTE[k].z === 'risiko' || EXPERIMENTE[k].z === 'wetter' && EXPERIMENTE[k].ziel) for (let i = pool.length - 1; i >= 0; i--) if (EXPERIMENTE[pool[i]].z === EXPERIMENTE[k].z && !!EXPERIMENTE[pool[i]].ziel === !!EXPERIMENTE[k].ziel) pool.splice(i, 1); }
    q.zuletzt = K; q.karten = [...K]; q.rest = REGEL.laborZahl[q.stufe]; this.melde('labor', {});
  }
  laborAusbau(o) { const q = this.labor, v = this.volk[1], p = q && REGEL.laborPreis[q.stufe]; if (o !== 1 || !p || v.essenz < p || !this.laborVon(1)) return false; v.essenz -= p; q.stufe++; if (q.karten) { q.rest = Math.max(q.rest, REGEL.laborZahl[q.stufe] - (REGEL.laborZahl[q.stufe - 1] - q.rest)); const mehr = Object.keys(EXPERIMENTE).filter(k => !q.zuletzt.includes(k) && !['hornisse', 'fieber'].includes(k)); while (q.zuletzt.length < REGEL.laborKarten[q.stufe] && mehr.length) { const k = mehr.splice(Math.floor(this.rnd() * mehr.length), 1)[0]; q.karten.push(k); q.zuletzt.push(k); } } this.melde('laborplus', {}); return true; }
  // Karten mit Ziel brauchen zwei Schritte: zuerst die Karte, später den Weg (weg = Nummer). Bis dahin liegen sie in ziele bereit
  experiment(k, o, weg) {
    const q = this.labor, V = this.volk[1], w = this.welle; if (!q || o !== 1) return false;
    if (weg != null) { const e = Number.isInteger(weg) ? this.w[weg] : null, zi = q.ziele.indexOf(k); if (zi < 0 || !e || e.sperre > 0 || e.spinne) return false; if (k === 'ast') { e.sperre = REGEL.laborAst; const m = this.punkt(e, e.len / 2); for (const u of this.u) if (u.e === e && !this.freund(u.o, 1)) { this.sterbe(u, 'ast'); this.kill(1); } this.melde('ast', { x: m.x, y: m.y, von: 1, zeit: REGEL.laborAst }); } else { let z = 0; for (const u of this.u) if (u.e === e && !this.freund(u.o, 1) && z++ % 2 === 0) { this.sterbe(u, 'regen'); this.kill(1); } e.nass = REGEL.laborRegen; this.melde('guss', { o: 1, w: e.i, zeit: REGEL.laborRegen }); } q.ziele.splice(zi, 1); return true; }
    if (!q.karten?.includes(k) || q.rest < 1) return false; q.karten = q.karten.filter(x => x !== k); q.rest--; q.zahl++; if (!q.rest) q.karten = null;
    const lab = this.n.find(n => n.bau === 'labor' && n.o === 1), mein = this.n.filter(n => n.o === 1 && !n.bau);
    if (EXPERIMENTE[k].ziel) q.ziele.push(k);
    else if (k === 'hornisse') { const p = lab || mein[0]; if (p) this.jaeger = { o: 1, x: p.x, y: p.y - 30, w: 0, hp: 1, max: 1, t: REGEL.jagdZeit, biss: 0, modus: 'hin' }; }
    else if (k === 'riesen') V.riesen = (V.riesen || 0) + REGEL.riesen; else if (k === 'vorrat') mein.forEach(n => { n.z += REGEL.vorratPlus; this.melde('eilbrut', { o: 1, n: n.i }); });
    else if (k === 'schlaf') { w.t += REGEL.schlaf; w.dauer = Math.max(w.dauer, w.t); } else if (k === 'lockruf') { this.gib(1, REGEL.lockLohn); w.t = Math.min(w.t, 1); }
    else { if (k === 'risiko') this.gib(1, REGEL.risikoLohn); if (k === 'irrnebel') { this.nebel = REGEL.nebelZeit; this.nebelVon = 1; } w.mod[k] = true; }
    this.melde('experiment', { was: k }); return true;
  }
  // Die zahme Hornisse schnappt sich den nächsten fremden Käfer
  jagd(dt) {
    const h = this.jaeger; h.t -= dt; h.biss -= dt; if (h.t <= 0) { this.jaeger = null; this.melde('jagdende', { x: h.x, y: h.y }); return; }
    let z = null, m = 1e9, p = null; for (const u of this.u) if (!u.tot && !this.freund(u.o, 1)) { const x = this.punkt(u.e, u.s), d = Math.hypot(x.x - h.x, x.y - h.y); if (d < m) { m = d; z = u; p = x; } }
    if (!z) { const n = this.n.find(n => n.bau === 'labor') || this.n[0]; p = { x: n.x, y: n.y - 40 }; m = Math.hypot(p.x - h.x, p.y - h.y); }
    if (m > 6) { const s = Math.min(m, 190 * dt); h.w = Math.atan2(p.y - h.y, p.x - h.x); h.x += (p.x - h.x) / m * s; h.y += (p.y - h.y) / m * s; }
    if (z && m < 22 && h.biss <= 0) { h.biss = 0.55; this.sterbe(z, 'hornisse'); this.kill(1); }
  }
  // Die nächste Welle früher holen: Jede gesparte Sekunde gibt 5 Punkte
  rufe(o) { const w = this.welle; if (o !== 1 || !w || w.wahl || this.labor.karten || w.t < 3 || w.nach) return false; w.bonus += Math.floor(w.t) * 5; w.t = Math.min(w.t, w.nr && w.wahlNr !== w.nr ? 0.5 : 0.01); return true; }
  loeseStrasse(i, o) { const n = this.n[i]; if (n.o !== o || n.vorrat == null) return false; n.vorrat = null; n.stau = false; return true; }
  // Einziger Eingang für Befehle von Menschen. Prüft alles, weil Befehle auch übers Netz kommen.
  befehl(o, was, a) {
    if (!Array.isArray(a) || !this.volk[o]?.lebt || this.fertig) return false;
    const nest = i => Number.isInteger(i) && i >= 0 && i < this.n.length, art = x => Object.hasOwn(ARTEN, x), [x, y, z] = a;
    switch (was) {
      case 'los': return nest(x) && nest(y) && x !== y && z > 0 && z <= 1 && this.anteil(x, y, z, o);
      case 'strasse': return nest(x) && nest(y) && this.strasse(x, y, o);
      case 'loese': return nest(x) && this.loeseStrasse(x, o);
      case 'turm': return nest(x) && this.baueTurm(x, o);
      case 'art': return nest(x) && art(y) && this.umbrueten(x, y, o);
      case 'opfer': return nest(x) && this.opfere(x, o);
      case 'gold': return nest(x) && this.goldopfer(x, o);
      case 'boost': return ['raserei', 'eilbrut', 'gift'].includes(x) && (x === 'raserei' || nest(y)) && this.zauber(x, o, x === 'raserei' ? undefined : y);
      case 'lerne': return Object.hasOwn(BAUM, x) && this.lerne(o, x);
      case 'segen': return this.segne(x, o);
      case 'labor': return typeof x === 'string' && this.experiment(x, o, y);
      case 'laborweg': return !!this.labor?.karten && o === 1 && (this.labor.karten = null, this.labor.rest = 0, true);
      case 'laborplus': return this.laborAusbau(o);
      case 'ruf': return this.rufe(o);
      case 'spinne': { const q = this.spinnen.find(q => q.id === x); return !!q && nest(y) && y !== q.ort && this.schickeSpinne(q, y, o); }
      case 'wetter': return nest(x) && ['regen', 'nebel', 'ast'].includes(y) && (y === 'nebel' || Number.isInteger(z) && !!this.w[z]) && this.wetter(x, y, o, z);
    }
    return false;
  }
  ende(o, art) { if (this.fertig) return; this.fertig = { o, art, t: this.t }; this.melde('ende', { o }); }
}

/* ===== Gegner-KI: gleiche Regeln wie für dich. Auf «Hart» starten sie ab Level 4 mit 10 % mehr Käfern, auf «Albtraum» immer mit 40 % mehr ===== */
const STUFEN = {
  leicht: { takt: 3.6, reserve: 9, mut: 1.45, fehler: 0.5, verteidigt: 0.35, turm: 0.15, strasse: false, wellen: 1, klug: 0.1 },
  normal: { takt: 1.7, reserve: 5, mut: 1.25, fehler: 0.18, verteidigt: 0.85, turm: 0.4, strasse: true, wellen: 1, klug: 0.45 },
  schwer: { takt: 0.6, reserve: 2, mut: 1.3, fehler: 0.04, verteidigt: 1, turm: 0.4, strasse: true, wellen: 3, klug: 1, p: [90, 25, 3, 0.05] },
  hart: { takt: 0.5, reserve: 2, mut: 1.28, fehler: 0.03, verteidigt: 1, turm: 0.5, strasse: true, wellen: 3, klug: 1, p: [90, 25, 3, 0.05] },
  albtraum: { takt: 0.4, reserve: 2, mut: 1.27, fehler: 0.02, verteidigt: 1, turm: 0.5, strasse: true, wellen: 4, klug: 1, p: [90, 25, 3, 0.05] }
};
const STILE = { normal: { gier: 1, turm: 1, rache: 1, baum: 'bac' }, stuermer: { gier: 1.25, turm: 0.35, rache: 1.4, baum: 'abc' }, baumeister: { gier: 0.9, turm: 2.4, rache: 0.8, baum: 'cba' }, sammler: { gier: 1.4, turm: 0.8, rache: 0.6, baum: 'bca' } };

function lage(g) {
  // Wer ist wohin unterwegs? Verstärkung zählt in Käfern, Angriffe zählen in Kampfkraft
  const k = g.n.map(() => g.volk.map(() => 0)), eta = g.n.map(() => 1e9), w = (o, art, z) => g.n[z].o === o ? 1 : g.kraft(o, art) * g.konter(art, g.n[z].art);
  for (const u of g.u) { const z = u.r[u.r.length - 1]; k[z][u.o] += u.hp * w(u.o, u.art, z); if (g.n[z].o !== u.o) { let d = u.d > 0 ? u.e.len - u.s : u.s; for (let i = u.k; i < u.r.length - 1; i++) d += g.kante(u.r[i], u.r[i + 1]).len; eta[z] = Math.min(eta[z], d / g.tempo(u.o, u.art)); } }
  for (const n of g.n) for (const a of n.auftrag) { const z = a.r[a.r.length - 1]; k[z][n.o] += a.z * w(n.o, n.art, z); }
  for (const q of g.spinnen) if (q.e) { const z = q.r[q.r.length - 1]; if (g.n[z].o !== q.o) k[z][q.o] += q.hp * 1.5; }
  return { k, eta };
}
function denke(g, ich) {
  const V = g.volk[ich], st = STUFEN[g.stufe], stil = STILE[V.stil] || STILE.normal, R = g.rnd;
  const mein = g.n.filter(n => n.o === ich && !n.fest); if (!mein.length) return; const { k, eta } = lage(g), klug = () => R() < st.klug;
  const sicht = g.n.map(n => n.z * (g.nebel > 0 && n.o !== ich && g.nebelVon !== ich ? 0.65 + R() * 0.7 : 1)), wehr = n => g.zaeh(n.o, n.art) * (n.mut > 0 ? g.mutf(n.o) : 1);
  const feind = i => { let s = 0; for (let o = 1; o < g.volk.length; o++) if (!g.freund(o, ich)) s += k[i][o]; return s / wehr(g.n[i]); };
  const fremd = o => !g.freund(o, ich), front = n => g.nb[n.i].some(([j]) => fremd(g.n[j].o)), feindnah = n => g.nb[n.i].some(([j]) => g.n[j].o && fremd(g.n[j].o));
  const gebunden = n => n.auftrag.reduce((s, a) => s + a.z, 0);
  const frei = n => Math.max(0, Math.floor(n.z - gebunden(n) - feind(n.i) * 1.05 - (feindnah(n) ? st.reserve : front(n) ? 2 : 1) - (g.unruhe?.n === n.i && st.klug > 0.4 ? SONDER.unruheHalt + 2 : 0)));
  // 0. Vogel im Anflug: Nest leeren
  if (g.vogel && !g.vogel.zu && g.n[g.vogel.n].o === ich && klug()) { const n = g.n[g.vogel.n], z = g.nb[n.i].map(([j]) => g.n[j]).find(m => m.o === ich); if (z && !n.auftrag.length) g.schicke(n.i, z.i, n.z * 0.7, ich); }
  // Aufstand im eigenen Volk: Nest auffüllen, bevor es abfällt
  if (g.unruhe && g.unruhe.o === ich && klug()) { const n = g.n[g.unruhe.n]; let fehlt = SONDER.unruheHalt + 2 - n.z - k[n.i][ich]; if (fehlt > 0) for (const q of mein.filter(m => m !== n).map(m => ({ m, r: g.route(m.i, n.i, ich) })).filter(q => q.r && q.r.d / g.tempo(ich, q.m.art) < g.unruhe.t - 1).sort((a, b) => a.r.d - b.r.d)) { if (fehlt <= 0) break; const z = Math.min(frei(q.m), Math.ceil(fehlt)); if (z > 0) fehlt -= g.schicke(q.m.i, n.i, z, ich); } }
  // 1. Bedrohte Nester verstärken
  for (const n of mein) {
    const not = feind(n.i) - (n.z + k[n.i][ich] + g.rate(n) * Math.min(eta[n.i], 8)); if (not < -1 || R() > st.verteidigt) continue;
    let brauch = not + 4;
    if (not > 2 && not < 16 && eta[n.i] < 4 && V.essenz >= REGEL.eilbrut && klug()) { g.zauber('eilbrut', ich, n.i); continue; }
    for (const h of mein.filter(m => m !== n).map(m => ({ m, r: g.route(m.i, n.i, ich) })).filter(q => q.r).sort((a, b) => a.r.d - b.r.d).slice(0, 3)) {
      if (brauch <= 0) break; if (h.r.d / g.tempo(ich, h.m.art) > eta[n.i] + 5) continue; const z = Math.min(frei(h.m), Math.ceil(brauch)); if (z >= 3) brauch -= g.schicke(h.m.i, n.i, z, ich);
    }
  }
  // 2. Bestes Ziel suchen und genug Truppen bündeln
  const N = g.n.filter(n => !n.bau).length, spitze = g.volk.map((q, o) => q ? g.n.filter(n => n.o === o && !n.bau).length / N : 0);
  for (let welle = 0; welle < st.wellen; welle++) {
    let best = null;
    for (const z of g.n) {
      if (!fremd(z.o) || z.fest) continue;
      const quellen = mein.map(m => ({ m, r: g.route(m.i, z.i, ich), f: frei(m), w: g.kraft(ich, m.art) * g.konter(m.art, z.art) * (m.mut > 0 ? g.mutf(ich) : 1) })).filter(q => q.r && q.f >= 2).sort((a, b) => a.r.d / a.w - b.r.d / b.w); if (!quellen.length) continue;
      let summe = 0, weit = 0, bedarf = 0; const nimm = [], zaeh = wehr(z), unterwegs = k[z.i][ich]; let dritte = 0; for (let o = 1; o < g.volk.length; o++) if (fremd(o) && o !== z.o) dritte += k[z.i][o] * 0.4;
      const wache = g.spinnen.some(q => q.o === z.o && !q.e && q.ort === z.i) ? 24 : 0;
      for (const q of quellen) {
        weit = Math.max(weit, q.r.d); const v = g.tempo(ich, q.m.art), reise = weit / v; let sp = 0; q.r.r.forEach((a, i) => { if (i) sp = Math.max(sp, g.kante(q.r.r[i - 1], a).spinne?.hp || 0); });
        const turm = z.turm && z.o ? Math.min(26, (g.reich(z) / v + 1.6) / REGEL.turmTakt[z.turm] * ARTEN[q.m.art].turm) * q.w : 0;
        bedarf = ((sicht[z.i] + (z.o ? k[z.i][z.o] + g.rate(z) * reise : 0)) * zaeh + dritte + 1) * st.mut + turm + sp + wache - unterwegs;
        nimm.push(q); summe += q.f * q.w; if (summe >= bedarf) break;
      }
      if (bedarf <= 0) continue;
      const P = st.p || [60, 12, 7, 0.028]; let wert = z.rate * P[0] + (z.zucker > 0 ? 26 : 0) + (z.o ? P[1] : 0) * stil.rache + g.nb[z.i].length * 3 + (z.gift > 0 ? 20 : 0) + ({ labor: 48, tempel: 34, wacht: 34 }[z.bau] || 0);
      if (z.i === g.regeln.krone && g.regeln.sieg === 'krone') wert += 90; if (g.regeln.sieg === 'halten' && z.o && spitze[z.o] >= g.regeln.anteil - 0.13) wert += 70;
      if (z.o && spitze[z.o] > 0.45) wert += 14 * st.klug;
      if (g.regeln.sieg === 'halten' && spitze[ich] + 1 / N >= g.regeln.anteil) wert += 25;
      if (z.mut > 0) wert -= 18;
      let punkte = wert * stil.gier / (Math.max(1, bedarf) + P[2] + weit * P[3]); punkte *= 1 + (R() - 0.5) * 2 * st.fehler;
      if (!best || punkte > best.punkte) best = { z, nimm, bedarf, summe, punkte };
    }
    if (!best) break;
    const voll = mein.some(n => n.z >= n.cap * 0.92);
    if (best.summe >= best.bedarf) { if (best.bedarf > 34 && V.essenz >= REGEL.raserei + 12 && klug()) g.zauber('raserei', ich); let r = best.bedarf; for (const q of best.nimm) { const x = Math.min(q.f, Math.ceil(r / q.w + 1)); if (x > 0) r -= g.schicke(q.m.i, best.z.i, x, ich) * q.w; if (r <= 0) break; } }
    else if (best.z.o && best.z.z > 24 && best.summe > best.bedarf * 0.55 && V.essenz >= REGEL.gift && klug()) { g.zauber('gift', ich, best.z.i); break; }
    else if (voll && best.summe >= best.bedarf * 0.8 && R() < 0.5) { for (const q of best.nimm) g.schicke(q.m.i, best.z.i, q.f, ich); break; }
    else break;
  }
  // 3. Pilztürme an der Front
  for (const n of mein) { const p = g.turmPreis(n); if (p == null || !feindnah(n) || n.auftrag.length) continue; if (n.z - feind(n.i) > p + (n.turm ? 12 : 5) && R() < st.turm * stil.turm * (n.turm ? 0.3 : 0.7)) { g.baueTurm(n.i, ich); break; } }
  // 4. Nachschub vom Hinterland an die Front
  if (st.strasse) for (const n of mein) {
    if (front(n)) { if (n.vorrat != null) n.vorrat = null; continue; }
    const ziele = mein.filter(m => front(m)).map(m => ({ m, r: g.route(n.i, m.i, ich) })).filter(q => q.r).sort((a, b) => (a.r.d - (feindnah(a.m) ? 260 : 0)) - (b.r.d - (feindnah(b.m) ? 260 : 0)));
    if (ziele[0] && n.vorrat !== ziele[0].m.i) { n.vorrat = null; g.strasse(n.i, ziele[0].m.i, ich); }
  } else if (R() < 0.3) for (const n of mein) if (!front(n) && n.z > n.cap * 0.7) { const f = mein.find(m => front(m) && g.route(n.i, m.i, ich)); if (f) g.schicke(n.i, f.i, n.z * 0.6, ich); }
  // 5. Skilltree: je nach Stil andere Reihenfolge
  if (klug()) { const plan = [...stil.baum].flatMap(z => [z + '1', z + (V.stil === 'baumeister' || V.stil === 'normal' ? '2a' : '2b'), z + '3']), stufe1 = [stil.baum[0] + '1', stil.baum[1] + '1', ...plan], q = stufe1.find(x => g.kannLernen(ich, x)); if (q) g.lerne(ich, q); }
  // 6. Volle Nester im Hinterland opfern, Art an den Nachbarn anpassen
  if (klug() && R() < 0.3) { const n = mein.find(n => !feindnah(n) && n.z > n.cap * 0.95 && n.z > 22); if (n) g.opfere(n.i, ich); }
  if (R() < 0.25 && klug()) { const n = mein.find(n => feindnah(n) && n.z > 15 && !n.auftrag.length && feind(n.i) < 3 && g.t - n.artT > 28); if (n) { const zahl = {}; g.nb[n.i].forEach(([j]) => { const m = g.n[j]; if (m.o && fremd(m.o)) zahl[m.art] = (zahl[m.art] || 0) + m.z + 5; }); const meist = Object.keys(zahl).sort((a, b) => zahl[b] - zahl[a])[0], gut = meist && Object.keys(ARTEN).find(a => ARTEN[a].gut === meist); if (gut && gut !== n.art && ARTEN[n.art].gut !== meist) g.umbrueten(n.i, gut, ich); n.artT = g.t; } }
  // Tempel: Angriffe auf mich aufhalten, sonst Nebel
  for (const n of mein) if (n.bau === 'tempel' && n.lad >= REGEL.tempelZeit && klug()) {
    const druck = g.w.map(e => { let s = 0; for (const u of g.u) if (u.e === e && u.o !== ich && g.n[u.r[u.r.length - 1]].o === ich && fremd(u.o)) s++; return s; }), m = druck.indexOf(Math.max(...druck));
    if (druck[m] > 5) g.wetter(n.i, 'regen', ich, m); else if (R() < 0.12) { const e = g.w.filter(e => !(e.sperre > 0) && !e.spinne && (g.n[e.a].o === ich) !== (g.n[e.b].o === ich) && g.n[e.a].o && g.n[e.b].o).sort((a, b) => Math.max(g.n[b.a].z, g.n[b.b].z) - Math.max(g.n[a.a].z, g.n[a.b].z))[0]; if (e && R() < 0.6) g.wetter(n.i, 'ast', ich, e.i); else g.wetter(n.i, 'nebel', ich); }
  }
  // 7. Verbündete Spinne einsetzen
  for (const q of g.spinnen) if (q.o === ich && !q.e && q.hp > q.max * 0.8 && klug()) { const z = g.n.filter(n => fremd(n.o) && n.z < 26 && !n.turm && !n.fest).map(n => ({ n, r: g.route(q.ort, n.i, ich) })).filter(x => x.r).sort((a, b) => a.r.d + a.n.z * 12 - b.r.d - b.n.z * 12)[0]; if (z) g.schickeSpinne(q, z.n.i, ich); }
}
