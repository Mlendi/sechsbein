// Prüft: Ist jedes dritte Sternziel erreichbar? Die Test-KI spielt ohne es zu kennen.
const { G, match } = require('./sim.js');
G.LEVEL.forEach((L, i) => { let ok = 0, sieg = 0; for (let s = 0; s < 8; s++) { const e = Math.min(5, Math.floor(i / 3)), m = match(L, { seed: s + 1, art: 'wanze', stufe: L.stufe, evo: { tempo: e, kraft: e, brut: e } }, 'schwer'); sieg += m.o === 1; ok += m.o === 1 && G.zielErfuellt(m.g, L.ziel3); } console.log(String(i + 1).padStart(2), L.ziel3.text.padEnd(42), `Siege ${sieg}/8, mit Ziel ${ok}`); });
const r = []; for (let s = 0; s < 8; s++) { const m = match(G.ENDLOS, { seed: s + 1, art: 'wanze', stufe: 'normal' }, 'schwer'); r.push(m.g.welle.nr); } console.log('Endlos, überstandene Wellen:', r.join(' '));
