// Prüft: Wird es mit jeder Stufe schwerer? Test-KI "schwer" spielt Volk 1.
const { G, match } = require('./sim.js');
for (const st of ['leicht', 'normal', 'schwer', 'hart', 'albtraum']) { let w = 0; const N = 60; for (let s = 0; s < N; s++) w += match(G.zufallskarte(500 + s, 1), { seed: s, art: 'wanze', stufe: st }, 'schwer').o === 1; console.log(st, 'Test-KI gewinnt', Math.round(100 * w / N) + '%'); }
