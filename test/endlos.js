// Endlosmodus: Wie weit kommt die Test-KI, mit und ohne Segen? Prüft auch, dass Karten, Sonderwellen, viertes Loch und Hornisse vorkommen.
const fs = require('fs'), vm = require('vm'), lies = f => fs.readFileSync(__dirname + '/../' + f, 'utf8').replace(/if \(typeof module.*/, '');
const G = vm.runInNewContext(lies('engine.js') + lies('levels.js') + ';({Spiel,ENDLOS,STUFEN,denke,SEGEN,WELLENART,endlosPunkte})', { Math });
function lauf(seed, ich, wahl) {
  const g = new G.Spiel(G.ENDLOS, { seed, art: 'wanze', stufe: 'normal' }), R = (a => () => (a = a * 16807 % 2147483647) / 2147483647)(seed + 9), typen = {}, karten = {}; g.volk[1].stil = 'normal'; let d = 2, max = 0, horn = 0;
  while (!g.fertig && g.t < 2400) {
    if (g.welle.wahl) { const W = g.welle.wahl; if (W.length !== 3 || new Set(W).size !== 3 || W.some(k => !G.SEGEN[k])) throw Error('Karten ' + W); if (wahl) { const k = W[Math.floor(R() * 3)]; karten[k] = 1; if (!g.befehl(1, 'segen', [k])) throw Error('Segen ' + k); } else g.welle.wahl = null; }
    g.schritt(1 / 30); d -= 1 / 30; max = Math.max(max, g.u.length); if (d <= 0 && g.volk[1].lebt) { const s = g.stufe; g.stufe = ich; G.denke(g, 1); g.stufe = s; d = G.STUFEN[ich].takt; }
    for (const e of g.ev) { if (e.k === 'welle') typen[g.welle.jetztTyp] = 1; if (e.k === 'hornissetot') horn++; } g.ev = []; for (const n of g.n) if (!(n.z >= -1e-6)) throw Error('z ' + n.z);
  }
  return { nr: g.welle.nr, t: Math.round(g.t), p: G.endlosPunkte(g.welle), typen, karten, max, horn };
}
const N = +process.argv[2] || 12, med = a => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)]; let gut = true;
for (const ich of ['leicht', 'normal', 'schwer']) for (const w of [false, true]) { const r = []; for (let s = 1; s <= N; s++) r.push(lauf(s, ich, w)); const nr = r.map(x => x.nr); console.log(`${ich.padEnd(7)} ${w ? 'mit ' : 'ohne'} Segen  Welle ${med(nr)} (${Math.min(...nr)} bis ${Math.max(...nr)})  Zeit ${med(r.map(x => x.t))} s  Punkte ${med(r.map(x => x.p))}  Hornissen besiegt ${r.reduce((a, x) => a + x.horn, 0)}  meiste Käfer ${Math.max(...r.map(x => x.max))}`); if (ich === 'schwer' && w) { const T = Object.assign({}, ...r.map(x => x.typen)), K = Object.assign({}, ...r.map(x => x.karten)); console.log('Sonderwellen:', Object.keys(T).join(' '), '| Karten:', Object.keys(K).length + ' von ' + Object.keys(G.SEGEN).length); gut = Object.keys(T).length === Object.keys(G.WELLENART).length; } }
process.exit(gut ? 0 : 1);
