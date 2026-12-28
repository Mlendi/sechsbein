// Was bringt ein Element? Zwei gleich starke KIs, Volk 1 bekommt eine Einschränkung oder einen anderen Plan.
// Beide Seiten werden getauscht. 50 % heisst: macht keinen Unterschied.
const { G } = require('./sim.js'); const N = +process.argv[2] || 60;
function duell(aendere, stufe = 'schwer') {
  let w = 0, v = 0;
  for (let s = 0; s < N; s++) for (const ich of [1, 2]) {
    const L = G.zufallskarte(3000 + s, 1, s % 2 ? 'klein' : 'mittel'), V = o => ({ art: 'wanze', stil: 'normal', name: 'KI', team: o }), g = new G.Spiel(L, { seed: s, stufe, volk: [V(1), V(2)] });
    aendere(g, ich);
    while (!g.fertig && g.t < 600) { g.schritt(1 / 30); g.ev = []; }
    if (g.fertig) { v++; w += g.fertig.o === ich; }
  }
  return Math.round(100 * w / v);
}
const ohne = (m, f = () => true) => (g, ich) => { const alt = g[m].bind(g); g[m] = (...a) => a.includes(ich) && (m === 'zauber' ? a[1] : m === 'lerne' ? a[0] : a[a.length - 1]) === ich && f(...a) ? false : alt(...a); };
const nur = k => (g, ich) => { for (const x of [].concat(k)) g.volk[ich].baum[x] = true; };
module.exports = { duell, ohne, nur };
if (require.main === module) {
  const T = { 'nichts geändert': () => {}, 'ohne Türme': (g, i) => { const a = g.baueTurm.bind(g); g.baueTurm = (n, o) => o === i ? false : a(n, o); }, 'ohne Strassen': (g, i) => { const a = g.strasse.bind(g); g.strasse = (x, y, o) => o === i ? false : a(x, y, o); }, 'ohne Skilltree': ohne('lerne'), 'ohne Raserei': ohne('zauber', k => k === 'raserei'), 'ohne Gift': ohne('zauber', k => k === 'gift'), 'ohne neue Käfer': ohne('zauber', k => k === 'eilbrut'), 'ohne Opfer': (g, i) => { const a = g.opfere.bind(g); g.opfere = (n, o) => o === i ? false : a(n, o); }, 'ohne Artwechsel': (g, i) => { const a = g.umbrueten.bind(g); g.umbrueten = (n, x, o) => o === i ? false : a(n, x, o); } };
  for (const k in T) console.log(k.padEnd(20), duell(T[k]) + ' %');
  for (const k of Object.keys(G.BAUM)) console.log(('geschenkt: ' + G.BAUM[k].name).padEnd(28), duell(nur(k)) + ' %', G.BAUM[k].preis);
}
