/* ===== Karten ===== */
// Nest: [x, y, Grösse, Besitzer (0 frei, 1 du, 2+ Gegner), Käfer, Turmstufe]   Weg: [a, b, Bogen]
const LEVEL = [
  { name: 'Erste Schritte', land: 'wiese', neu: 'Nester erobern', zeit: 150, stufe: 'leicht',
    tipps: ['Zieh von deinem türkisen Nest zu einem leeren Schneckenhaus und lass los.', 'Jedes Nest brütet laufend neue Käfer. Je mehr Nester, desto mehr Nachwuchs.', 'Halte 4 von 5 Nestern 20 Sekunden lang, dann gewinnst du sofort.'],
    nester: [[330, 560, 'l', 1, 18], [620, 300, 'm', 0, 7], [800, 640, 'm', 0, 9], [1000, 280, 's', 0, 7], [1280, 480, 'm', 2, 10]],
    wege: [[0, 1, -40], [0, 2, 50], [1, 2, 20], [1, 3, -30], [2, 4, 50], [3, 4, -30]], gegner: [{ art: 'ameise', stil: 'normal' }] },
  { name: 'Lange Wege', land: 'wiese', neu: 'Nachschubstrassen', zeit: 180, stufe: 'normal',
    tipps: ['Zieh von einem Nest zum anderen und halte kurz still: Daraus wird eine Nachschubstrasse.', 'Neue Käfer laufen dann von selbst nach vorne, auch zu einem Gegner.', 'Ist der Weg unterbrochen, pausiert sie nur. Auflösen: Nest antippen.'],
    nester: [[210, 300, 'm', 1, 16], [240, 640, 'm', 1, 12], [500, 470, 's', 0, 8], [760, 260, 'm', 0, 10], [790, 650, 'm', 0, 10], [1070, 460, 's', 0, 9], [1370, 300, 'm', 2, 14], [1360, 640, 's', 2, 10]],
    wege: [[0, 1, 30], [0, 2, -20], [1, 2, 20], [2, 3, -30], [2, 4, 30], [3, 5, -20], [4, 5, 20], [3, 6, -70], [5, 6, -20], [5, 7, 20], [6, 7, 30]], gegner: [{ art: 'wanze', stil: 'normal' }] },
  { name: 'Sporenregen', land: 'wald', neu: 'Pilztürme', zeit: 210, stufe: 'normal',
    tipps: ['Tippe auf ein eigenes Nest und baue einen Pilzturm. Er kostet 20 Käfer.', 'Türme schiessen auf alles Fremde in ihrem Kreis. An Engpässen sind sie am stärksten.', 'Besiegte Käfer geben Essenz. Damit lernst du im Skilltree unten links mitten in der Partie dazu.', 'Wehrst du einen Angriff ab, kämpft das Nest 10 Sekunden lang 25 % stärker.'],
    nester: [[230, 460, 'l', 1, 22], [480, 240, 's', 0, 7], [500, 690, 's', 0, 7], [790, 460, 'l', 0, 16], [1090, 240, 's', 0, 9], [1090, 690, 's', 0, 9], [1370, 460, 'l', 2, 20]],
    wege: [[0, 1, -40], [0, 2, 40], [0, 3, 0], [1, 3, -20], [2, 3, 20], [3, 4, -20], [3, 5, 20], [3, 6, 0], [4, 6, -40], [5, 6, 40]], gegner: [{ art: 'ameise', stil: 'stuermer' }] },
  { name: 'Das Nadelöhr', land: 'wald', neu: 'Nashornkäfer gegen Türme', zeit: 300, stufe: 'schwer', rat: 'kaefer',
    tipps: ['Der Gegner hat den Engpass mit Türmen befestigt.', 'Nashornkäfer nehmen von Türmen nur halben Schaden. Hier lohnen sie sich.'],
    nester: [[210, 260, 'm', 1, 20], [210, 640, 'm', 1, 20], [470, 450, 'l', 0, 10], [800, 450, 'm', 2, 14, 1], [1120, 450, 'm', 2, 10], [1370, 260, 's', 0, 10], [1370, 650, 'm', 2, 12]],
    wege: [[0, 1, 40], [0, 2, -30], [1, 2, 30], [2, 3, 0], [3, 4, 0], [4, 5, -30], [4, 6, 30], [5, 6, -40]], gegner: [{ art: 'wanze', stil: 'baumeister' }] },
  { name: 'Süsse Beute', land: 'wiese', neu: 'Zuckerwürfel', zeit: 270, stufe: 'schwer', zucker: { erst: 9, alle: 27 },
    tipps: ['Zuckerwürfel fallen auf umkämpfte Nester. Wer das Nest hat, brütet dort 30 Sekunden doppelt so schnell.', 'Schau, wo der Zucker liegt, bevor du losschickst.'],
    nester: [[230, 640, 'm', 1, 21], [300, 280, 's', 0, 7], [560, 480, 'm', 0, 10], [800, 220, 's', 0, 8], [800, 690, 's', 0, 8], [1040, 440, 'm', 0, 10], [1300, 660, 's', 0, 8], [1370, 280, 'm', 2, 18]],
    wege: [[0, 1, -30], [0, 2, 20], [0, 4, 60], [1, 2, -20], [1, 3, -50], [2, 3, -20], [2, 4, 20], [2, 5, 0], [3, 5, -20], [3, 7, -60], [4, 5, 20], [4, 6, 40], [5, 6, 20], [5, 7, -20], [6, 7, 30]], gegner: [{ art: 'ameise', stil: 'sammler' }] },
  { name: 'Achtbein', land: 'daemmer', neu: 'Die Spinne', zeit: 300, stufe: 'schwer', spinnen: [[5, 0.5]],
    tipps: ['Auf dem kurzen Weg sitzt eine Spinne. Sie frisst alles, bis etwa 40 Käfer sie besiegt haben.', 'Aussen herum ist es länger, aber sicher. Wer sie besiegt, bekommt sie als Verbündete. Zieh sie danach auf ein Ziel.'],
    nester: [[220, 460, 'l', 1, 22], [470, 220, 's', 0, 8], [470, 700, 's', 0, 8], [600, 460, 'm', 0, 10], [800, 200, 'm', 0, 11], [800, 720, 'm', 0, 11], [1000, 460, 'm', 0, 10], [1140, 220, 's', 0, 8], [1140, 700, 's', 0, 8], [1380, 460, 'l', 2, 22]],
    wege: [[0, 1, -30], [0, 2, 30], [0, 3, 0], [1, 4, -20], [2, 5, 20], [3, 6, 0], [4, 7, -20], [5, 8, 20], [6, 9, 0], [7, 9, -30], [8, 9, 30], [1, 3, -10], [2, 3, 10], [6, 7, 10], [6, 8, -10]], gegner: [{ art: 'wanze', stil: 'normal' }] },
  { name: 'Wolkenbruch', land: 'regen', neu: 'Überflutete Wege', zeit: 300, stufe: 'schwer', regen: { erst: 24, alle: 26, wege: [4, 5, 6] },
    tipps: ['Zieht Regen auf, stehen die blau markierten Wege 15 Sekunden unter Wasser.', 'Im Wasser kommen alle kaum vorwärts. Greif davor an, oder lass den Gegner darin stecken.'],
    nester: [[230, 270, 'm', 1, 18], [230, 650, 'm', 1, 12], [530, 220, 's', 0, 8], [560, 460, 'm', 0, 10], [530, 710, 's', 0, 8], [1050, 220, 's', 0, 8], [1030, 460, 'm', 0, 10], [1050, 710, 's', 0, 8], [1370, 270, 'm', 2, 14], [1370, 650, 'm', 2, 16]],
    wege: [[0, 2, -20], [0, 3, 10], [1, 3, -10], [1, 4, 20], [2, 5, -50], [3, 6, 0], [4, 7, 50], [5, 8, -20], [6, 8, 10], [6, 9, -10], [7, 9, 20], [0, 1, 30], [8, 9, -30]], gegner: [{ art: 'kaefer', stil: 'normal' }] },
  { name: 'Zwei Fronten', land: 'wald', neu: 'Zwei Gegner', zeit: 360, stufe: 'schwer', zucker: { erst: 20, alle: 34 },
    tipps: ['Zwei Völker, und sie bekämpfen sich auch gegenseitig.', 'Lass sie sich abnutzen und schlag zu, wenn ein Nest fast leer ist.'],
    nester: [[800, 700, 'l', 1, 30], [540, 560, 's', 0, 8], [1060, 560, 's', 0, 8], [800, 420, 'l', 0, 18], [260, 660, 'm', 0, 10], [1340, 660, 'm', 0, 10], [270, 270, 'l', 2, 17], [1330, 270, 'l', 3, 17], [580, 210, 's', 0, 9], [1020, 210, 's', 0, 9]],
    wege: [[0, 1, 10], [0, 2, -10], [0, 3, 0], [1, 3, -10], [2, 3, 10], [1, 4, 20], [2, 5, -20], [4, 6, 30], [5, 7, -30], [6, 8, -20], [7, 9, 20], [8, 9, -30], [8, 3, 10], [9, 3, -10], [1, 6, 10], [2, 7, -10]], gegner: [{ art: 'ameise', stil: 'stuermer' }, { art: 'wanze', stil: 'baumeister' }] },
  { name: 'Alle gegen alle', land: 'daemmer', neu: 'Drei Gegner', zeit: 360, stufe: 'schwer', zucker: { erst: 15, alle: 30 }, spinnen: [[12, 0.5], [15, 0.5]],
    tipps: ['Drei Völker, eine Wiese. Die zwei alten Wachtürme in der Mitte schiessen weit, brüten aber keine Käfer.', 'Sobald jemand 75 % der Nester hat, läuft die Krone. Dann musst du dort angreifen.'],
    nester: [[230, 690, 'l', 1, 24], [230, 230, 'l', 2, 20], [1370, 230, 'l', 3, 20], [1370, 690, 'l', 4, 20], [230, 460, 's', 0, 8], [1370, 460, 's', 0, 8], [560, 200, 'm', 0, 10], [1040, 200, 'm', 0, 10], [560, 710, 'm', 0, 10], [1040, 710, 'm', 0, 10], [580, 450, 'm', 0, 13, 0, 'wacht'], [1020, 450, 'm', 0, 13, 0, 'wacht']],
    wege: [[0, 4, -20], [4, 1, -20], [1, 6, -20], [2, 7, 20], [2, 5, 20], [5, 3, 20], [3, 9, 20], [0, 8, 20], [4, 10, 10], [5, 11, -10], [6, 10, 10], [8, 10, -10], [6, 7, -30], [7, 11, -10], [9, 11, 10], [8, 9, 30], [10, 11, 0]], gegner: [{ art: 'ameise', stil: 'sammler' }, { art: 'kaefer', stil: 'baumeister' }, { art: 'wanze', stil: 'stuermer' }] },
  { name: 'Die Hornisse', land: 'glut', neu: 'Endgegnerin', zeit: 360, stufe: 'schwer', zucker: { erst: 14, alle: 32 }, regen: { erst: 55, alle: 45, wege: [6, 7] }, hornisse: { nest: 9, erst: 30, alle: 24 },
    tipps: ['Die Hornisse fliegt immer dein vollstes Nest an und frisst dort Käfer.', 'Pilztürme treffen sie besonders hart. Volle Nester stechen zurück. Ist sie einmal besiegt, kommt sie nicht wieder.'],
    nester: [[210, 300, 'm', 1, 18], [210, 640, 'l', 1, 20], [480, 460, 'm', 0, 9], [560, 210, 's', 0, 8], [570, 710, 's', 0, 8], [800, 460, 'l', 0, 16], [1030, 210, 's', 0, 9], [1040, 710, 's', 0, 9], [1120, 460, 'm', 2, 18, 1], [1390, 450, 'l', 2, 30, 1], [1330, 720, 's', 2, 11]],
    wege: [[0, 1, 30], [0, 2, -10], [1, 2, 10], [0, 3, -20], [1, 4, 20], [2, 5, 0], [3, 6, -40], [4, 7, 40], [5, 8, 0], [6, 8, -10], [7, 8, 10], [8, 9, 0], [6, 9, -40], [7, 10, 20], [9, 10, -20], [3, 5, 10], [4, 5, -10]], gegner: [{ art: 'ameise', stil: 'normal' }] }
];
// Level 11 bis 16: grosse Karten, werden unten aus festen Startwerten gebaut

/* Wege: kurze Verbindungen, keine Kreuzungen, nicht durch fremde Nester */
function verbinde(nester, max = 470) {
  const kand = []; for (let i = 0; i < nester.length; i++) for (let j = i + 1; j < nester.length; j++) kand.push([i, j, Math.hypot(nester[i][0] - nester[j][0], nester[i][1] - nester[j][1])]);
  kand.sort((a, b) => a[2] - b[2]); const wege = [], kreuz = (a, b, c, d) => { const o = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); return o(a, b, c) * o(a, b, d) < -1 && o(c, d, a) * o(c, d, b) < -1; };
  const nah = (a, b, p) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy))); return Math.hypot(a[0] + dx * t - p[0], a[1] + dy * t - p[1]); };
  const grp = nester.map((_, i) => i), find = i => grp[i] === i ? i : (grp[i] = find(grp[i]));
  for (const [i, j, d] of kand) {
    if (wege.some(([a, b]) => a !== i && a !== j && b !== i && b !== j && kreuz(nester[i], nester[j], nester[a], nester[b]))) continue;
    if (nester.some((p, k) => k !== i && k !== j && nah(nester[i], nester[j], p) < 82)) continue;
    if (find(i) === find(j) && d > max) continue; grp[find(i)] = find(j); wege.push([i, j, 0]);
  }
  return wege;
}
/* Ringkarte: jedes Volk bekommt den gleichen Abschnitt, gedreht um die Mitte */
// fair: jeder Startplatz ist genau gleich gut. 4 Völker werden gespiegelt, 3, 5 und 6 sitzen auf einem echten Kreis.
function ringkarte(seed, voelker, ziel, bau = null, labore = false, fair = false) {
  if (fair && voelker === 4) return spiegelkarte(seed, ziel, bau, labore);
  const R = rng(seed), m = Math.max(3, Math.round((ziel - 1) / voelker)), gr = Math.sqrt(ziel / 18), rund = fair && voelker > 2, rx = (rund ? 640 : 860) * gr, ry = (rund ? 640 : 455) * gr, cx = rx + 140, cy = ry + 130, st = Math.PI * 2 / voelker, ort = (r, w, s) => { const a = Math.PI + w + s * st; return [cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r]; };
  let bestes = null;
  for (let v = 0; v < 260; v++) {
    const basis = [[0.98, 0, 'l'], [0.94 + R() * 0.06, st * (0.42 + R() * 0.16), 's']]; for (let i = 2; i < m; i++) basis.push([0.4 + R() * 0.42, st * R(), 'mms'[i % 3]]);
    const p = []; for (let s = 0; s < voelker; s++) basis.forEach(b => p.push(ort(b[0], b[1], s))); p.push([cx, cy]);
    let eng = 1e9; for (let i = 0; i < p.length; i++) for (let j = i + 1; j < p.length; j++) eng = Math.min(eng, Math.hypot(p[i][0] - p[j][0], p[i][1] - p[j][1])); if (!bestes || eng > bestes.eng) bestes = { eng, basis };
  }
  const nester = []; for (let s = 0; s < voelker; s++) bestes.basis.forEach((b, i) => { const [x, y] = ort(b[0], b[1], s); nester.push([Math.round(x), Math.round(y), b[2], i ? 0 : s + 1, i ? (b[2] === 'm' ? 11 : 8) : 22]); }); nester.push([Math.round(cx), Math.round(cy), 'l', 0, bau ? 16 : 24, 0, bau]);
  // Zwei Labore auf gegenüberliegenden Seiten, nur wenn das für alle aufgeht
  if (labore && voelker % 2 === 0) for (const s of [0, voelker / 2]) { const q = nester[s * m + 2]; q[6] = 'labor'; q[4] = 12; }
  return { nester, wege: verbinde(nester, 520) };
}
function spiegelkarte(seed, ziel, bau, labore) {
  const R = rng(seed), m = Math.max(3, Math.round((ziel - 1) / 4)), gr = Math.sqrt(ziel / 18), hx = 880 * gr, hy = 480 * gr, cx = hx + 140, cy = hy + 130, Q = [[-1, -1], [-1, 1], [1, 1], [1, -1]]; let bestes = null;
  for (let v = 0; v < 400; v++) {
    const basis = [[0.93, 0.86, 'l']]; for (let i = 1; i < m; i++) basis.push([0.14 + R() * 0.82, 0.2 + R() * 0.78, 'mms'[i % 3]]);
    const p = [[cx, cy]]; for (const [a, b] of Q) basis.forEach(q => p.push([cx + a * q[0] * hx, cy + b * q[1] * hy])); let eng = 1e9;
    for (let i = 0; i < p.length; i++) for (let j = i + 1; j < p.length; j++) eng = Math.min(eng, Math.hypot(p[i][0] - p[j][0], p[i][1] - p[j][1])); if (!bestes || eng > bestes.eng) bestes = { eng, basis };
  }
  const nester = []; Q.forEach(([a, b], s) => bestes.basis.forEach((q, i) => nester.push([Math.round(cx + a * q[0] * hx), Math.round(cy + b * q[1] * hy), q[2], i ? 0 : s + 1, i ? (q[2] === 'm' ? 11 : 8) : 22]))); nester.push([Math.round(cx), Math.round(cy), 'l', 0, bau ? 16 : 24, 0, bau]);
  if (labore) for (const s of [0, 2]) { const q = nester[s * m + 1]; q[6] = 'labor'; q[4] = 12; }
  return { nester, wege: verbinde(nester, 620) };
}
const mitteWege = (K, n) => { const m = K.nester.length - 1; return K.wege.map((w, i) => i).filter(i => K.wege[i][0] === m || K.wege[i][1] === m).slice(0, n).map(i => [i, 0.5]); };
{
  const gross = (seed, voelker, ziel, rest) => { const K = ringkarte(seed, voelker, ziel, rest.mitte, rest.labore); return { ...K, stufe: 'schwer', ...rest, ...(rest.spinnenZahl ? { spinnen: mitteWege(K, rest.spinnenZahl) } : {}) }; };
  LEVEL.push(
    gross(11, 3, 13, { mitte: 'labor', name: 'Gemischtes Volk', land: 'wiese', neu: 'Arten kontern sich', zeit: 300, zucker: { erst: 14, alle: 28 }, gegner: [{ art: 'kaefer', stil: 'normal' }, { art: 'wanze', stil: 'stuermer' }], tipps: ['Ameisen schlagen Nashornkäfer, Nashornkäfer schlagen Wanzen, Wanzen schlagen Ameisen: je 12 % mehr Kraft.', 'Tippe ein Nest an und wechsle dort die Art. Das kostet 6 Käfer, und jedes Nest kann eine andere haben.', 'In der Mitte steht ein Labor. Es brütet nicht, gibt aber laufend Essenz für den Skilltree.'] }),
    gross(22, 3, 16, { mitte: 'wacht', name: 'Hungrige Meise', land: 'glut', neu: 'Der Vogel', zeit: 330, vogel: { erst: 26, alle: 26 }, zucker: { erst: 16, alle: 30 }, gegner: [{ art: 'ameise', stil: 'sammler' }, { art: 'kaefer', stil: 'baumeister' }], tipps: ['Eine Meise kreist über der Wiese. Sie pickt 60 % aus dem vollsten Nest, egal wem es gehört.', 'Du hast 6 Sekunden Vorwarnung. Schick die Käfer weg, oder sorge dafür, dass ein Gegner das vollste Nest hat.', 'Der alte Wachturm in der Mitte schiesst weiter als jeder Pilzturm.'] }),
    gross(5, 4, 17, { mitte: 'tempel', name: 'Sturmholz', land: 'wald', neu: 'Umgestürzte Äste', zeit: 390, ast: { erst: 18, alle: 17 }, zucker: { erst: 20, alle: 32 }, spinnenZahl: 1, gegner: [{ art: 'wanze', stil: 'stuermer' }, { art: 'ameise', stil: 'baumeister' }, { art: 'kaefer', stil: 'normal' }], tipps: ['Der Sturm wirft Äste auf die Wege. Ein gesperrter Weg bleibt 20 Sekunden zu.', 'Deine Käfer nehmen dann von selbst den Umweg, falls es einen gibt. Der Gegner auch.', 'Wer den Tempel hält, macht nach 40 Sekunden selbst Wetter: Regen, Nebel oder einen Ast.'] }),
    gross(31, 4, 21, { mitte: 'tempel', labore: true, name: 'Nebelmoor', land: 'daemmer', neu: 'Dichter Nebel', zeit: 420, nebel: { erst: 22, alle: 22 }, zucker: { erst: 14, alle: 30 }, spinnenZahl: 2, gegner: [{ art: 'kaefer', stil: 'stuermer' }, { art: 'wanze', stil: 'sammler' }, { art: 'ameise', stil: 'normal' }], tipps: ['Im Nebel siehst du nicht mehr, wie viele Käfer in fremden Nestern sitzen. Merk dir die Zahlen vorher.', 'In der Mitte warten zwei Spinnen. Wer sie besiegt, führt sie in den Kampf.'] }),
    gross(8, 5, 21, { mitte: 'labor', name: 'Fünf Völker', land: 'regen', neu: 'Vier Gegner', zeit: 480, vogel: { erst: 40, alle: 38 }, ast: { erst: 30, alle: 28 }, zucker: { erst: 12, alle: 22 }, gegner: [{ art: 'ameise', stil: 'stuermer' }, { art: 'kaefer', stil: 'baumeister' }, { art: 'wanze', stil: 'sammler' }, { art: 'ameise', stil: 'normal' }], tipps: ['Vier Gegner. Wer früh gross wird, zieht alle auf sich.', 'Opfere volle Nester im Hinterland. Mit der Essenz lernst du mitten in der Partie dazu.'] }),
    gross(14, 6, 25, { mitte: 'tempel', labore: true, name: 'Krone der Wiese', land: 'glut', neu: 'Fünf Gegner, alles auf einmal', zeit: 540, vogel: { erst: 35, alle: 34 }, ast: { erst: 26, alle: 26 }, nebel: { erst: 60, alle: 55 }, zucker: { erst: 12, alle: 20 }, spinnenZahl: 2, gegner: [{ art: 'wanze', stil: 'stuermer' }, { art: 'ameise', stil: 'sammler' }, { art: 'kaefer', stil: 'baumeister' }, { art: 'wanze', stil: 'normal' }, { art: 'ameise', stil: 'stuermer' }], tipps: ['Fünf Gegner und jedes Ereignis, das die Wiese kennt.', 'Such dir einen schwachen Nachbarn und lass die anderen einander bekämpfen.'] })
  );
}

/* Drittes Sternziel: auf jedes Level zugeschnitten. ist(g) liefert den Stand, ziel den Wert, der reicht */
const artenVon = g => new Set(g.n.filter(n => n.o === 1).map(n => n.art)).size, hat = (g, b) => g.n.some(n => n.o === 1 && n.bau === b) ? 1 : 0;
const ZIEL = [
  { text: 'Kein Nest verlieren', nie: g => g.stat.verloren },
  { text: '3 Nachschubstrassen gleichzeitig', ist: g => g.stat.strassen, ziel: 3 },
  { text: 'Einen Pilzturm auf Stufe 2 ausbauen', ist: g => Math.max(0, ...g.n.filter(n => n.o === 1 && !n.bau).map(n => n.turm)), ziel: 2 },
  { text: 'Nur mit Nashornkäfern gewinnen', ist: g => g.n.every(n => n.o !== 1 || n.art === 'kaefer') ? 1 : 0, ziel: 1, ende: true },
  { text: '2 Zuckerwürfel sichern', ist: g => g.stat.zucker, ziel: 2 },
  { text: 'Mit der Spinne auf deiner Seite gewinnen', ist: g => g.spinnen.some(q => q.o === 1) ? 1 : 0, ziel: 1, ende: true },
  { text: '2 Nester bei Regen erobern', ist: g => g.stat.regenErob, ziel: 2 },
  { text: '3 Angriffe abwehren', ist: g => g.stat.abgewehrt, ziel: 3 },
  { text: 'Mit 2 Käferarten gewinnen', ist: artenVon, ziel: 2, ende: true },
  { text: 'Die Hornisse besiegen', ist: g => g.horn?.modus === 'tot' ? 1 : 0, ziel: 1 },
  { text: 'Mit 3 Käferarten gewinnen', ist: artenVon, ziel: 3, ende: true },
  { text: 'Die Meise frisst nie bei dir', nie: g => g.stat.pick },
  { text: '3 Skills lernen', ist: g => Object.keys(g.volk[1].baum).length, ziel: 3 },
  { text: 'Mit dem Tempel gewinnen', ist: g => hat(g, 'tempel'), ziel: 1, ende: true },
  { text: 'Mit dem Labor gewinnen', ist: g => hat(g, 'labor'), ziel: 1, ende: true },
  { text: 'Ohne Raserei und Gift gewinnen', nie: g => g.stat.zauber }
];
LEVEL.forEach((L, i) => { L.ziel3 = ZIEL[i]; });
const zielErfuellt = (g, z) => z.nie ? !z.nie(g) : z.ist(g) >= z.ziel;
/* Endlosmodus: Erdlöcher am Rand, aus denen die Wellen kommen. Eine 1 am Schluss heisst: noch verschlossen */
const ENDLOS = { name: 'Endlos', land: 'daemmer', endlos: true, stufe: 'normal', evo: 0, zeit: 0, gegner: [{ art: 'ameise', stil: 'stuermer' }], zucker: { erst: 16, alle: 30 },
  tipps: ['Aus den Erdlöchern kommen immer grössere Wellen. Die Löcher kannst du nicht erobern.', 'Das Labor oben gehört schon dir. Es brütet nicht, und jede vierte Welle greift es an.', 'Pro Welle wählst du einmal: ein Experiment für die nächste Welle oder einen Segen, der bleibt.', 'Oben steht, was als Nächstes kommt. Stell deine Nester rechtzeitig darauf ein.', 'Ab Welle 10 öffnet sich ein viertes Loch.'],
  nester: [[800, 470, 'l', 1, 26], [520, 380, 'm', 1, 14], [1080, 380, 'm', 1, 14], [800, 730, 'm', 0, 8], [500, 640, 's', 0, 8], [1100, 640, 's', 0, 8], [800, 230, 's', 1, 12, 0, 'labor'], [300, 200, 's', 2, 1, 0, 'loch'], [1300, 200, 's', 2, 1, 0, 'loch'], [280, 780, 's', 2, 1, 0, 'loch'], [1320, 780, 'm', 0, 12, 0, 'tempel'], [1350, 490, 's', 2, 1, 0, 'loch', 1]],
  wege: [[0, 1, 20], [0, 2, -20], [0, 3, 0], [1, 4, 20], [2, 5, -20], [3, 4, -20], [3, 5, 20], [1, 6, -30], [2, 6, 30], [7, 1, 20], [8, 2, -20], [9, 4, 20], [10, 5, -20], [0, 6, 0], [11, 2, -20], [7, 6, -60], [8, 6, 60]] };
/* Punkte für die Rangliste: Genau in der Zielzeit gibt es 1000, doppelt so schnell 1333, mehr als 2000 geht nicht. Das dritte Ziel bringt 250 dazu, dann zählt die Schwierigkeit als Faktor */
const PUNKTFAKTOR = { leicht: 0.6, normal: 1, schwer: 1.5, albtraum: 2.5 }, PUNKTMAX = 5625;
function punkte(t, soll, stufe, ziel3) { const zeit = Math.round(2000 * soll / (soll + Math.max(1, t))), extra = ziel3 ? 250 : 0, mal = PUNKTFAKTOR[stufe] || 1; return { zeit, extra, mal, summe: Math.min(PUNKTMAX, Math.round((zeit + extra) * mal)) }; }
// Karte des Tages: für alle am selben Tag gleich, ohne Evolution und Startessenz
function tageskarte(d) { const L = zufallskarte(d, 2, 'mittel', true); L.tag = d; L.name = 'Karte des Tages'; L.sollzeit = 200; return L; }
/* Training: Schritt für Schritt. fertig(g) sagt, wann es weitergeht, vor(g) bereitet den Schritt vor */
const TRAINING = { name: 'Training', land: 'wiese', training: true, stufe: 'leicht', zeit: 0, gegner: [{ art: 'kaefer', stil: 'mensch' }], tipps: [],
  nester: [[300, 470, 'l', 1, 26], [660, 300, 'm', 0, 6], [680, 660, 's', 0, 7], [1050, 470, 'm', 0, 9], [1370, 470, 'm', 2, 16]], wege: [[0, 1, -40], [0, 2, 40], [1, 3, -30], [2, 3, 30], [3, 4, 0]],
  schritte: [
    { text: 'Zieh von deinem türkisen Nest zum Schneckenhaus, wie es der Finger zeigt, und lass los. Die Hälfte deiner Käfer läuft hin und erobert es.', finger: [0, 1], fertig: g => g.n[1].o === 1 },
    { text: 'Geschafft! Unten stellst du ein, wie viele mitgehen. Wähle «Alle» und erobere das zweite Schneckenhaus.', finger: [0, 2], vor: g => { g.n[0].z = Math.max(g.n[0].z, 20); }, fertig: g => g.n[2].o === 1 },
    { text: 'Jetzt eine Nachschubstrasse: Zieh nochmals denselben Weg wie der Finger und halte am Ziel still, bis der gelbe Ring voll ist. Neue Käfer laufen ab dann von selbst.', finger: [0, 1], halt: true, fertig: g => g.n.some(n => n.o === 1 && n.vorrat != null) },
    { text: 'Tippe das Nest am Ende der Strasse an und baue einen Pilzturm. Er kostet 20 Käfer und schiesst auf alles Fremde in seinem Kreis.', vor: g => { g.n[1].z = Math.max(g.n[1].z, 34); }, fertig: g => g.n.some(n => n.o === 1 && n.turm) },
    { text: 'Das rote Volk sind Nashornkäfer. Ameisen schlagen sie. Tippe ein Nest an und wechsle dort zu Ameisen, falls es noch keine hat.', vor: g => { g.n[1].z = Math.max(g.n[1].z, 20); }, fertig: g => g.n.some(n => n.o === 1 && n.art === 'ameise') },
    { text: 'Besiegte Käfer geben Essenz. Ich schenke dir 20. Öffne unten den Skilltree und lerne etwas.', vor: g => { g.volk[1].essenz = Math.max(g.volk[1].essenz, 20); }, fertig: g => Object.keys(g.volk[1].baum).length > 0 },
    { text: 'Zum Schluss der Angriff: Erobere zuerst das Nest in der Mitte und dann das rote. Tipp: Rahmen ziehen wählt mehrere Nester aus.', vor: g => { for (const n of g.n) if (n.o === 1) n.z = Math.max(n.z, 24); }, fertig: g => g.n[4].o === 1 }
  ] };
LEVEL.forEach((L, i) => { L.evo = [0, 0, 1, 1, 1, 1, 0, 1, 1, 1, 3, 3, 3, 3, 4, 4][i]; });

/* Zufallskarte: fair, weil sie in der Mitte gespiegelt bzw. gedreht ist */
function zufallskarte(seed, gegner, gross = 'klein', wild = false) {
  if (gross !== 'klein' || gegner > 3 || gegner === 2) {
    const Q = rng(seed * 7 + 1), K = ringkarte(seed, gegner + 1, gross === 'riesig' ? 26 : gross === 'klein' ? (gegner > 3 ? 16 : 13) : gegner > 3 ? 19 : 17, ['tempel', 'labor', 'wacht'][seed % 3], false, true), st = ['stuermer', 'baumeister', 'sammler', 'normal'], ar = Object.keys(ARTEN), karte = { ...K, name: 'Freies Spiel', land: ['wiese', 'wald', 'daemmer', 'regen', 'glut'][Math.floor(Q() * 5)], gegner: Array.from({ length: gegner }, () => ({ art: ar[Math.floor(Q() * 3)], stil: st[Math.floor(Q() * 4)] })), zeit: 400, tipps: [], zucker: { erst: 14, alle: 26 }, spinnen: mitteWege(K, wild ? 2 : 1) };
    return wild ? wildes(karte, Q, wild === 'chaos') : karte;
  }
  const R = rng(seed), land = ['wiese', 'wald', 'daemmer', 'regen', 'glut'][Math.floor(R() * 5)];
  const vier = gegner > 1, cx = 800, cy = 455, basis = [];
  const spiegel = vier ? [[1, 1], [-1, -1], [-1, 1], [1, -1]] : [[1, 1], [-1, -1]];
  const passt = (x, y) => spiegel.every(([a, b]) => { const px = cx + x * a, py = cy + y * b; return basis.every(q => spiegel.every(([c, d]) => Math.hypot(px - cx - q.x * c, py - cy - q.y * d) > 205)) && ((a === 1 && b === 1) || Math.hypot(x - x * a, y - y * b) > 215); });
  const zahl = vier ? 3 : 4 + Math.floor(R() * 2);
  basis.push({ x: -560 - R() * 50, y: vier ? 200 + R() * 60 : (R() - 0.5) * 420, g: 'l', start: true });
  for (let v = 0; v < 900 && basis.length < zahl; v++) { const x = vier ? -110 - R() * 460 : (R() * 2 - 1) * 600, y = vier ? R() * 270 + 100 : (R() * 2 - 1) * 280; if (passt(x, y)) basis.push({ x, y, g: 'sms'[Math.floor(R() * 3)] }); }
  const nester = []; const start = [];
  basis.forEach(q => spiegel.forEach(([a, b], s) => { if (q.start) start.push([nester.length, s]); nester.push([Math.round(cx + q.x * a), Math.round(cy + q.y * b), q.g, 0, q.start ? 20 : 8 + (q.g === 'm' ? 3 : 0)]); }));
  if (!nester.some(n => Math.hypot(n[0] - cx, n[1] - cy) < 205)) nester.push([cx, cy, 'l', 0, 17]);
  start.forEach(([i, s]) => { if (s <= gegner) nester[i][3] = s + 1; else nester[i][4] = 14; });
  const wege = verbinde(nester);
  const stile = ['stuermer', 'baumeister', 'sammler', 'normal'], arten = Object.keys(ARTEN), geg = [];
  for (let k = 0; k < gegner; k++) geg.push({ art: arten[Math.floor(R() * 3)], stil: stile[Math.floor(R() * 4)] });
  const karte = { name: 'Freies Spiel', land, nester, wege, gegner: geg, zeit: 300 + gegner * 40, tipps: [] };
  if (R() < 0.7) karte.zucker = { erst: 14, alle: 30 };
  if (land === 'regen') karte.regen = { erst: 25, alle: 30, wege: wege.map((_, i) => i).filter(i => { const [a, b] = wege[i]; return Math.abs((nester[a][0] + nester[b][0]) / 2 - cx) < 130; }) };
  return wild ? wildes(karte, R, wild === 'chaos') : karte;
}
// Chaos: alle normalen Ereignisse und dazu die sieben Sonderereignisse, gestaffelt, damit sie nicht gleichzeitig kommen
function wildes(k, R, chaos) { if (chaos) SONDERLISTE.forEach((s, i) => { k[s] = { erst: 16 + i * 9 + R() * 12, alle: 62 + R() * 26 }; }); k.vogel = { erst: 30 + R() * 12, alle: 32 }; k.ast = { erst: 20 + R() * 12, alle: 24 }; k.nebel = { erst: 48 + R() * 20, alle: 45 }; k.zucker = { erst: 12, alle: 20 }; return k; }
if (typeof module !== 'undefined') module.exports = { LEVEL, zufallskarte };
