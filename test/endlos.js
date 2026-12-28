// Endlosmodus: prüft alle Experimente und misst, wie weit die Test-KI kommt. Ziel: ohne Labor Welle 13 bis 17, mit Labor 2 bis 5 Wellen mehr.
const fs = require('fs'), vm = require('vm'), lies = f => fs.readFileSync(__dirname + '/../' + f, 'utf8').replace(/if \(typeof module.*/, '');
const G = vm.runInNewContext(lies('engine.js') + lies('levels.js') + ';({Spiel,ENDLOS,STUFEN,denke,REGEL,EXPERIMENTE})', { Math, console }), mitte = a => [...a].sort((x, y) => x - y)[a.length >> 1];
let fehler = 0; const ok = (b, t) => { console.log(b ? 'ok ' : 'FEHLER', t); if (!b) fehler++; }, neu = seed => new G.Spiel(G.ENDLOS, { seed, art: ['ameise', 'wanze', 'kaefer'][seed % 3], evo: { tempo: 3, kraft: 4, brut: 4 }, startEssenz: 15 });
const voll = (g, e) => g.u.filter(u => u.e === e && u.o === 2).length;
function partie(seed, labor) {
  const g = neu(seed); g.volk[1].stil = 'normal'; let d = 2;
  while (!g.fertig && g.t < 1500) {
    g.schritt(1 / 30); g.ev = []; d -= 1 / 30; if (d <= 0) { G.denke(g, 1); d = G.STUFEN.normal.takt; } for (const n of g.n) if (!(n.z >= -1e-6)) throw Error('Ungültige Zahl im Nest ' + n.i);
    if (g.labor.karten && !labor) g.befehl(1, 'laborweg', []); if (g.labor.karten && Object.keys(g.volk[1].baum).length > 3) g.befehl(1, 'laborplus', []);
    while (g.labor.karten) if (!g.befehl(1, 'labor', [g.labor.karten[Math.floor(g.rnd() * g.labor.karten.length)]])) throw Error('Experiment abgelehnt');
    if (g.labor.ziele[0]) { const e = g.w.filter(e => !(e.sperre > 0)).sort((a, b) => voll(g, b) - voll(g, a))[0]; if (voll(g, e) > 14) g.befehl(1, 'labor', [g.labor.ziele[0], e.i]); }
  } return g;
}
{ // Jede Karte einzeln
  for (const k in G.EXPERIMENTE) { const g = neu(3), lab = g.n.find(n => n.bau === 'labor'); while (!g.labor.karten) g.schritt(1 / 30); const vor = JSON.stringify([g.volk[1].riesen, g.volk[1].essenz, g.welle.t, g.welle.mod, g.spinnen.length, !!g.jaeger, g.n.map(n => [n.z, n.zucker]), g.labor.ziele]); g.labor.karten = [k]; const a = g.befehl(1, 'labor', [k]), nach = JSON.stringify([g.volk[1].riesen, g.volk[1].essenz, g.welle.t, g.welle.mod, g.spinnen.length, !!g.jaeger, g.n.map(n => [n.z, n.zucker]), g.labor.ziele]); if (!a || vor === nach || lab.o !== 1) ok(false, 'Experiment ' + k); }
  ok(true, Object.keys(G.EXPERIMENTE).length + ' Experimente geprüft');
  const g = neu(4); while (!g.labor.karten) g.schritt(1 / 30); const K = g.labor.karten[0], fremd = Object.keys(G.EXPERIMENTE).find(k => !g.labor.karten.includes(k)); ok(!g.befehl(1, 'labor', [fremd]) && !g.befehl(2, 'labor', [K]) && !g.befehl(1, 'labor', ['ast', 2]) && !g.befehl(1, 'laborplus', [1]) === g.volk[1].essenz < 60, 'Unerlaubte Karten werden abgelehnt');
  g.befehl(1, 'laborweg', []); g.n.find(n => n.bau === 'labor').o = 2; g.welle.angebot = false; g.schritt(1 / 30); ok(!g.labor.karten, 'Ohne Labor keine Auswahl');
}
const ohne = [], mit = [], zeit = []; for (let s = 1; s <= 16; s++) { ohne.push(partie(s, false).welle.nr); const g = partie(s, true); mit.push(g.welle.nr); zeit.push(Math.round(g.t)); }
console.log('Ende ohne Labor', ohne.join(' '), '\nEnde mit Labor ', mit.join(' '), '\nZeit mit Labor im Mittel', mitte(zeit), 's');
ok(mitte(ohne) >= 13 && mitte(ohne) <= 17, 'Ohne Labor im Mittel Welle ' + mitte(ohne)); ok(mitte(mit) - mitte(ohne) >= 2 && mitte(mit) - mitte(ohne) <= 5, 'Mit Labor im Mittel Welle ' + mitte(mit)); process.exit(fehler ? 1 : 0);
