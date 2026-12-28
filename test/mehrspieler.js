// Faire Startplätze (alle KIs gleich stark) und Teamspiel. Ziel: jeder Platz etwa gleich viele Siege.
const { G } = require('./sim.js'); const N = +process.argv[2] || 60;
function lauf(k, gross, teams) {
  const sieg = Array(k + 1).fill(0); let zeit = 0, off = 0;
  for (let s = 0; s < N; s++) {
    const g = new G.Spiel(G.zufallskarte(700 + s, k - 1, gross, s % 2 === 0), { seed: s, stufe: 'schwer', volk: Array.from({ length: k }, (_, i) => ({ art: 'wanze', stil: 'normal', name: 'KI', team: teams ? teams[i] : i + 1 })) });
    while (!g.fertig && g.t < 900) { g.schritt(1 / 30); g.ev = []; }
    if (g.fertig) { sieg[teams ? teams[g.fertig.o - 1] : g.fertig.o]++; zeit += g.t; } else off++;
  }
  console.log(`${k} Völker, ${gross}${teams ? ', Teams ' + teams.join('') : ''}: Siege pro ${teams ? 'Team' : 'Platz'} ${sieg.slice(1, teams ? 3 : k + 1).join(' ')}, offen ${off}, im Schnitt ${Math.round(zeit / Math.max(1, N - off))} s`);
}
lauf(2, 'klein'); lauf(2, 'mittel'); lauf(3, 'klein'); lauf(3, 'mittel'); lauf(4, 'klein'); lauf(4, 'mittel'); lauf(4, 'riesig'); lauf(4, 'mittel', [1, 1, 2, 2]); lauf(5, 'mittel'); lauf(6, 'riesig'); lauf(6, 'riesig', [1, 1, 1, 2, 2, 2]);
