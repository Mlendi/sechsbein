/* ===== Eigene Karten: Datenformat, Prüfung und Umbau in ein Level. Ohne Browser, läuft auch in den Tests =====
   Gespeichert und verschickt wird eine kleine Karte:
   { id, name, land, n: [[x, y, 's|m|l', Volk (0 frei, 1 du, 2 bis 6 andere), Käfer, Turm, Gebäude]], w: [[a, b, Bogen]], sp: [Weg mit Spinne], krone: Nest oder -1,
     geg: [{ art, stil, freund }], r: Regeln (Werte aus EIGENWAHL), e: { Ereignis: 0 aus, 1 selten, 2 normal, 3 oft } }
   Alles, was von aussen kommt (Link, Speicher), geht durch eigenPruefe. */
const EIGENMAX = { nester: 40, wege: 90, name: 24, karten: 30, w: 2400, h: 1500 };
// takt: erstes Mal und Abstand in Sekunden bei «normal»
const EREIGNISSE = {
  zucker: { name: 'Zuckerwürfel', text: 'Ein Nest brütet 30 Sekunden lang doppelt so schnell', takt: [14, 28] },
  regen: { name: 'Wolkenbruch', text: 'Drei zufällige Wege stehen 15 Sekunden unter Wasser', takt: [24, 34] },
  ast: { name: 'Umgestürzte Äste', text: 'Ein Ast versperrt einen Weg für 20 Sekunden', takt: [20, 24] },
  nebel: { name: 'Nebel', text: 'Versteckt 16 Sekunden lang die Zahlen fremder Nester', takt: [32, 40] },
  vogel: { name: 'Hungrige Meise', text: 'Pickt 60 % aus dem vollsten Nest', takt: [28, 34] },
  hornisse: { name: 'Hornisse', text: 'Wohnt beim Gegner und greift volle Nester an, bis sie besiegt ist', takt: [28, 26] },
  hitze: { name: 'Hitzewelle', text: '14 Sekunden lang brütet kein Nest', takt: [34, 52] },
  mond: { name: 'Vollmond', text: '15 Sekunden lang laufen alle 40 % schneller und greifen 25 % stärker an', takt: [30, 54] },
  beben: { name: 'Erdbeben', text: 'Jeder Pilzturm verliert eine Stufe, jedes Nest 15 % seiner Käfer', takt: [48, 66] },
  aufstand: { name: 'Aufstand', text: 'Ein Nest des grössten Volks wird frei, wenn dort nach 10 Sekunden weniger als 15 Käfer sitzen', takt: [40, 46] },
  schwarm: { name: 'Heuschrecken', text: 'Ein Schwarm zieht über die Karte und frisst in seiner Bahn 35 % aus jedem Nest', takt: [36, 48] },
  zapfen: { name: 'Tannzapfen', text: 'Vier Zapfen fallen vom Baum und treffen alles, was darunter steht', takt: [26, 38] },
  maulwurf: { name: 'Maulwurf', text: 'Gräbt für 40 Sekunden einen Tunnel zwischen zwei entfernten Nestern', takt: [22, 58] }
};
const HAEUFIG = [0, 1.9, 1, 0.5];
// Regeln, die man einstellen kann: [Wert, Beschriftung]. Der erste Eintrag mit * ist der Standard
const EIGENWAHL = {
  sieg: { name: 'So gewinnt man', std: 'halten', w: [['halten', 'Nester halten'], ['alle', 'Alle besiegen'], ['krone', 'Kronennest halten'], ['zeit', 'Auf Zeit']] },
  anteil: { name: 'Wie viele Nester', std: 0.75, w: [[0.5, '50 %'], [0.6, '60 %'], [0.75, '75 %'], [0.9, '90 %']], nur: ['halten'] },
  halten: { name: 'Wie lange halten', std: 20, w: [[10, '10 s'], [20, '20 s'], [40, '40 s'], [60, '60 s']], nur: ['halten', 'krone'] },
  minuten: { name: 'Spielzeit', std: 5, w: [[2, '2 min'], [3, '3 min'], [5, '5 min'], [10, '10 min']], nur: ['zeit'] },
  stufe: { name: 'Stärke der KI', std: 'normal', w: [['leicht', 'Gemütlich'], ['normal', 'Normal'], ['schwer', 'Hart'], ['albtraum', 'Albtraum']] },
  brut: { name: 'Nachwuchs', std: 1, w: [[0.5, 'Langsam'], [1, 'Normal'], [2, 'Doppelt'], [4, 'Vierfach']] },
  lauf: { name: 'Lauftempo', std: 1, w: [[0.6, 'Langsam'], [1, 'Normal'], [1.5, 'Schnell'], [2.2, 'Rasend']] },
  platz: { name: 'Platz im Nest', std: 1, w: [[0.5, 'Klein'], [1, 'Normal'], [2, 'Doppelt'], [5, 'Riesig']] },
  turm: { name: 'Pilztürme', std: 1, w: [[0, 'Keine'], [0.5, 'Schwach'], [1, 'Normal'], [2, 'Stark']] },
  essenz: { name: 'Startessenz', std: 0, w: [[0, 'Keine'], [25, '25'], [75, '75'], [150, '150']] },
  skills: { name: 'Skilltree', std: true, w: [[true, 'An'], [false, 'Aus']] },
  zauber: { name: 'Raserei und Gift', std: true, w: [[true, 'An'], [false, 'Aus']] },
  arten: { name: 'Käferart wechseln', std: true, w: [[true, 'An'], [false, 'Aus']] }
};
const EIGENSTILE = { normal: 'Ausgewogen', stuermer: 'Stürmisch', baumeister: 'Baut Türme', sammler: 'Gierig' };
const eigenStd = () => Object.fromEntries(Object.entries(EIGENWAHL).map(([k, q]) => [k, q.std]));
const eigenGanz = (x, a, b, sonst = a) => { const z = Math.round(+x); return Number.isFinite(z) ? Math.max(a, Math.min(b, z)) : sonst; };

// Macht aus irgendetwas eine gültige Karte oder null. Unbekannte Felder fallen weg, Zahlen werden begrenzt
function eigenPruefe(d) {
  if (!d || typeof d !== 'object' || !Array.isArray(d.n)) return null; const M = EIGENMAX, eigen = (o, k) => typeof k === 'string' && Object.hasOwn(o, k);
  const geg = (Array.isArray(d.geg) ? d.geg : []).slice(0, 5).map(g => ({ art: eigen(ARTEN, g?.art) ? g.art : 'ameise', stil: eigen(EIGENSTILE, g?.stil) ? g.stil : 'normal', freund: !!g?.freund }));
  const n = d.n.slice(0, M.nester).filter(Array.isArray).map(q => { const bau = eigen(BAUTEN, q[6]) ? q[6] : null, o = eigenGanz(q[3], 0, geg.length + 1); return [eigenGanz(q[0], 0, M.w, 800), eigenGanz(q[1], 0, M.h, 450), eigen(GROESSE, q[2]) ? q[2] : 'm', o, eigenGanz(q[4], 0, 300, 10), bau || !o ? 0 : eigenGanz(q[5], 0, 2), bau]; });
  const da = new Set(), w = []; for (const q of (Array.isArray(d.w) ? d.w : []).slice(0, M.wege)) { if (!Array.isArray(q)) continue; const a = eigenGanz(q[0], -1, n.length, -1), b = eigenGanz(q[1], -1, n.length, -1), k = Math.min(a, b) + '-' + Math.max(a, b); if (a < 0 || b < 0 || a >= n.length || b >= n.length || a === b || da.has(k)) continue; da.add(k); w.push([a, b, eigenGanz(q[2], -160, 160, 0)]); }
  const r = {}; for (const k in EIGENWAHL) { const v = d.r?.[k]; r[k] = EIGENWAHL[k].w.some(([x]) => x === v) ? v : EIGENWAHL[k].std; }
  const e = {}; for (const k in EREIGNISSE) { const v = eigenGanz(d.e?.[k], 0, 3, 0); if (v) e[k] = v; }
  const krone = eigenGanz(d.krone, -1, n.length - 1, -1), L = ['wiese', 'wald', 'daemmer', 'regen', 'glut'];
  return { id: /^[a-z0-9]{6,12}$/.test(d.id) ? d.id : '', name: String(d.name ?? '').replace(/\s+/g, ' ').trim().slice(0, M.name), land: L.includes(d.land) ? d.land : 'wiese', n, w, sp: [...new Set(Array.isArray(d.sp) ? d.sp : [])].filter(i => Number.isInteger(i) && i >= 0 && i < w.length), krone: krone >= 0 && n[krone][6] ? -1 : krone, geg, r, e };
}
// Was fehlt noch, damit man die Karte spielen kann? Liefert Schlüssel, die Texte stehen im Editor
function eigenFehlt(k) {
  const F = [], hat = o => k.n.some(q => q[3] === o); if (!hat(1)) F.push('ich'); const da = k.geg.map((g, i) => ({ g, o: i + 2 })).filter(x => hat(x.o)); if (!da.some(x => !x.g.freund)) F.push('gegner');
  for (let i = 0; i < k.n.length; i++) for (let j = i + 1; j < k.n.length; j++) if (Math.hypot(k.n[i][0] - k.n[j][0], k.n[i][1] - k.n[j][1]) < (GROESSE[k.n[i][2]].r + GROESSE[k.n[j][2]].r) * 1.02) { F.push('eng'); i = j = 99; }
  if (k.n.length > 1) { const nb = k.n.map(() => []); k.w.forEach(([a, b]) => { nb[a].push(b); nb[b].push(a); }); const ges = new Set([0]), los = [0]; while (los.length) for (const j of nb[los.pop()]) if (!ges.has(j)) { ges.add(j); los.push(j); } if (ges.size < k.n.length) F.push('insel'); }
  if (k.r.sieg === 'krone' && k.krone < 0) F.push('krone'); if (k.r.sieg === 'halten' && k.n.filter(q => !q[6]).length < 3) F.push('wenig'); return F;
}
// Baut das Level für die Engine. Völker ohne Nest fallen weg, die Nummern rücken nach
function eigenLevel(k) {
  const lebt = k.geg.map((g, i) => ({ g, alt: i + 2 })).filter(x => k.n.some(q => q[3] === x.alt)), neu = { 0: 0, 1: 1 }; lebt.forEach((x, i) => { neu[x.alt] = i + 2; });
  const nester = k.n.map(q => [q[0], q[1], q[2], neu[q[3]] || 0, q[4], q[5], q[6] || undefined]), takt = {}; for (const e in k.e) { const [a, b] = EREIGNISSE[e].takt, f = HAEUFIG[k.e[e]]; if (f) takt[e] = { erst: Math.round(a * f), alle: Math.round(b * f) }; }
  if (takt.regen) takt.regen = { ...takt.regen, zufall: true, wege: [] };
  if (takt.hornisse) { const feind = lebt.map((x, i) => [x, i + 2]).filter(([x]) => !x.g.freund).map(([, o]) => o), H = nester.map((q, i) => [q, i]).filter(([q]) => feind.includes(q[3])).sort((a, b) => b[0][4] - a[0][4])[0]; if (H) takt.hornisse.nest = H[1]; else delete takt.hornisse; }
  const { stufe, ...regeln } = k.r; return { name: k.name || 'Eigene Karte', land: k.land, eigen: k.id || true, nester, wege: k.w.map(q => [...q]), spinnen: k.sp.map(i => [i, 0.5]), gegner: lebt.map(x => ({ ...x.g })), regeln: { ...regeln, krone: k.krone }, kiStufe: stufe, zeit: 0, tipps: [], ...takt };
}
/* ----- Link: Zahlen statt Namen, damit er kurz bleibt ----- */
const EIGENORDNUNG = { art: ['ameise', 'wanze', 'kaefer', 'hopser'], stil: ['normal', 'stuermer', 'baumeister', 'sammler'], bau: [null, 'tempel', 'labor', 'wacht'], land: ['wiese', 'wald', 'daemmer', 'regen', 'glut'], gross: ['s', 'm', 'l'] };
function eigenPacke(k) { const O = EIGENORDNUNG; return JSON.stringify([1, k.name, O.land.indexOf(k.land), k.n.map(q => [q[0], q[1], O.gross.indexOf(q[2]), q[3], q[4], q[5], O.bau.indexOf(q[6] || null)].join()).join(';'), k.w.map(q => q.join()).join(';'), k.sp, k.krone, k.geg.map(g => [O.art.indexOf(g.art), O.stil.indexOf(g.stil), g.freund ? 1 : 0].join()).join(';'), Object.keys(EIGENWAHL).map(r => EIGENWAHL[r].w.findIndex(([x]) => x === k.r[r])).join(''), Object.keys(EREIGNISSE).map(e => k.e[e] || 0).join('')]); }
function eigenEntpacke(t) {
  try {
    const O = EIGENORDNUNG, d = JSON.parse(t); if (!Array.isArray(d) || d[0] !== 1) return null; const reihe = s => String(s || '').split(';').filter(Boolean).slice(0, 200).map(z => z.split(',').map(Number)), R = Object.keys(EIGENWAHL), E = Object.keys(EREIGNISSE);
    return eigenPruefe({ name: d[1], land: O.land[d[2]], n: reihe(d[3]).map(q => [q[0], q[1], O.gross[q[2]], q[3], q[4], q[5], O.bau[q[6]]]), w: reihe(d[4]), sp: d[5], krone: d[6], geg: reihe(d[7]).map(q => ({ art: O.art[q[0]], stil: O.stil[q[1]], freund: q[2] })), r: Object.fromEntries(R.map((r, i) => [r, EIGENWAHL[r].w[+String(d[8])[i]]?.[0]])), e: Object.fromEntries(E.map((e, i) => [e, +String(d[9])[i] || 0])) });
  } catch (e) { return null; }
}
// Umgekehrt: ein normales Level oder eine Zufallskarte als Vorlage
function eigenAus(L, name) {
  const hoch = Math.max(...L.nester.map(n => n[0])), x0 = Math.min(...L.nester.map(n => n[0])), y0 = Math.min(...L.nester.map(n => n[1])), y1 = Math.max(...L.nester.map(n => n[1])), dx = Math.min(0, EIGENMAX.w - 60 - hoch) - Math.min(0, x0 - 60), dy = Math.min(0, EIGENMAX.h - 60 - y1) - Math.min(0, y0 - 60);
  const e = {}; for (const k in EREIGNISSE) if (L[k]) { const v = L[k].alle / EREIGNISSE[k].takt[1]; e[k] = v > 1.45 ? 1 : v < 0.75 ? 3 : 2; }
  return eigenPruefe({ name, land: L.land, n: L.nester.map(q => [q[0] + dx, q[1] + dy, q[2], q[3], q[4], q[5] || 0, q[6]]), w: L.wege, sp: (L.spinnen || []).map(s => s[0]), krone: -1, geg: L.gegner.map(g => ({ art: g.art, stil: g.stil })), e });
}
if (typeof module !== 'undefined') module.exports = { eigenPruefe, eigenLevel };
