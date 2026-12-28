/* ===== Fortschritt: Gold, Stufen, Login-Bonus, Tagesaufgaben, Skins =====
   Nur Daten und Rechnungen, kein DOM (läuft auch unter Node, siehe test/fortschritt.js). Anzeige und Speichern stehen in ui.js, das Zeichnen in skins.js.
   Gold wird nie als Kontostand gespeichert. Gespeichert ist nur, was je verdient wurde (S.verdient), davon gehen die Preise der gekauften Skins ab.
   So lässt sich mit einem alten Spielstand-Link kein Gold verdoppeln. Skins sind reine Optik und dürfen nie einen Vorteil geben. */
const LOHNREGEL = {
  sieg: 20, siegMp: 40, tagesMax: 300,           // Gold pro Sieg, höchstens so viel Gold pro Tag aus Partien
  faktor: { leicht: 0.5, normal: 1, schwer: 1.5, albtraum: 2 },
  monat: 10,                                     // so viele Tagesaufgaben im Monat bringen den Skin des Monats gratis
  aufgabe: 40, login: [20, 30, 40, 50, 60, 80, 150], // kommt zusätzlich zum Tagesmaximum
  xpSieg: 60, xpNiederlage: 20, xpAb: 60, xpAufgabe: 40, xpLogin: 20, xpWelle: 5,
  stufenGold: 50, stufenGoldGross: 100            // jede Stufe, jede fünfte Stufe
};
const SELTEN = [{ name: 'Gewöhnlich', f: '#b5d3c2' }, { name: 'Selten', f: '#86c6ff' }, { name: 'Episch', f: '#d8adff' }, { name: 'Legendär', f: '#ffcb45' }];
// monat: Skin des Monats, zum Beispiel 202701. Vorher unsichtbar, im Monat selbst mit Tagesaufgaben zu gewinnen, danach für preis im Laden. Er verschwindet nie.
// preis: Gold. ab: ab dieser Stufe geschenkt statt käuflich. rand: braucht einen Rand in der Volksfarbe, weil der Körper sie verdeckt. spur: Funken beim Laufen
const SKINS = {
  punkte: { name: 'Glückskäfer', art: 0, preis: 300, stein: ['#1d1216', '#fff'] },
  tiger: { name: 'Tiger', art: 0, preis: 300, stein: ['#20130a', '#ffb347'] },
  blatt: { name: 'Blattträger', art: 1, ab: 5, stein: ['#5fa03c', '#c3e57a'] },
  zucker: { name: 'Zuckerguss', art: 1, preis: 700, stein: ['#ff9ecb', '#fff'], spur: ['#ff9ecb', '#fff', '#8fe3ff'] },
  ritter: { name: 'Ritter', art: 1, preis: 700, rand: true, stein: ['#aeb9c4', '#fff'] },
  pirat: { name: 'Pirat', art: 2, ab: 10, stein: ['#23202a', '#f3e9cf'] },
  skelett: { name: 'Skelett', art: 2, preis: 1500, rand: true, stein: ['#f3efe2', '#2a2730'] },
  eis: { name: 'Eiskristall', art: 2, preis: 1500, rand: true, stein: ['#9fe2ff', '#fff'], spur: ['#d9f5ff', '#8fd6ff', '#fff'] },
  neon: { name: 'Neon', art: 2, preis: 1500, rand: true, glut: true, stein: ['#141a2c', '#7dfcff'], spur: ['#7dfcff', '#ff6bf0'] },
  lava: { name: 'Lava', art: 3, preis: 3500, rand: true, glut: true, stein: ['#ff7a1f', '#ffe27a'], spur: ['#ff7a1f', '#ffd23f', '#ff3d1f'] },
  galaxie: { name: 'Galaxie', art: 3, preis: 3500, rand: true, glut: true, stein: ['#5b3fd6', '#ffd9ff'], spur: ['#fff', '#c9a2ff', '#7db8ff'] },
  midas: { name: 'Goldkrone', art: 3, preis: 3500, rand: true, stein: ['#ffc928', '#fff6c9'], spur: ['#ffd23f', '#fff6c9'] },
  feuerwerk: { name: 'Feuerwerk', art: 2, preis: 1500, monat: 202701, rand: true, glut: true, stein: ['#ff4f7a', '#ffe27a'], spur: ['#ffd23f', '#ff4f7a', '#6fd6ff', '#9dff7a'] },
  narr: { name: 'Maskenball', art: 2, preis: 1500, monat: 202702, stein: ['#8a3df0', '#ffd23f'], spur: ['#ff5fa2', '#ffd23f', '#58c94a', '#35b8ff'] },
  bluete: { name: 'Kirschblüte', art: 2, preis: 1500, monat: 202703, rand: true, stein: ['#ffb3d1', '#fff'], spur: ['#ffc4dc', '#fff', '#ff9ec4'] }
};
const MONATE = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
const monatVon = d => Math.floor(d / 100), monatsSkin = m => Object.keys(SKINS).find(k => SKINS[k].monat === m) || '';
// Der nächste Skin des Monats, falls dieser Monat noch keinen hat
const monatsVorschau = m => Object.keys(SKINS).filter(k => SKINS[k].monat > m).sort((a, b) => SKINS[a].monat - SKINS[b].monat)[0] || '';
// alt: { m: Monat, z: erledigte Tagesaufgaben }. gewonnen: Schlüssel des Skins, wenn er mit diesen Aufgaben fertig wurde
function monatWeiter(S, d, neu) { const m = monatVon(d), vor = S.monat?.m === m ? S.monat.z : 0, z = vor + neu, k = monatsSkin(m); return { stand: { m, z }, gewonnen: k && z >= LOHNREGEL.monat && !skinHat(S, k) ? k : '' }; }
const skinOk = x => typeof x === 'string' && Object.hasOwn(SKINS, x) ? x : '';
// Titel ab Stufe
const TITEL = [[1, 'Larve'], [3, 'Puppe'], [5, 'Kundschaft'], [8, 'Nestwache'], [12, 'Leibgarde'], [16, 'Sturmtrupp'], [20, 'Kriegsrat'], [30, 'Krone der Wiese']];
const titelVon = n => TITEL.filter(t => t[0] <= n).pop()[1];
// Von Stufe n zur nächsten: 100, 150, 200 … Erfahrung
function stufeVon(xp) { let n = 1, r = Math.max(0, Math.floor(xp || 0)); while (r >= 50 + 50 * n && n < 999) { r -= 50 + 50 * n; n++; } return { n, hat: r, braucht: 50 + 50 * n }; }
const stufenLohn = (alt, neu) => { let g = 0; for (let n = alt + 1; n <= neu; n++) g += n % 5 ? LOHNREGEL.stufenGold : LOHNREGEL.stufenGoldGross; return g; };

/* ----- Tagesaufgaben: jeden Tag drei, aus jeder Reihe eine, für alle gleich. zaehlt nennt den Zähler aus der Partie ----- */
const AUFGABEN = [
  [{ id: 's2', text: 'Gewinne 2 Partien', zaehlt: 'sieg', ziel: 2 }, { id: 'ta', text: 'Gewinne die Karte des Tages', zaehlt: 'tag', ziel: 1 }, { id: 's3', text: 'Gewinne 3 Partien', zaehlt: 'sieg', ziel: 3 }],
  [{ id: 'er', text: 'Erobere 25 Nester', zaehlt: 'erobert', ziel: 25 }, { id: 'be', text: 'Besiege 300 Käfer', zaehlt: 'besiegt', ziel: 300 }, { id: 'ab', text: 'Wehre 6 Angriffe ab', zaehlt: 'mut', ziel: 6 }],
  [{ id: 'tu', text: 'Baue 4 Pilztürme', zaehlt: 'turm', ziel: 4 }, { id: 'sk', text: 'Lerne 5 Skills', zaehlt: 'gelernt', ziel: 5 }, { id: 'go', text: 'Tausche 3-mal Käfer gegen Gold', zaehlt: 'gold', ziel: 3 }, { id: 'ar', text: 'Gewinne mit 2 Käferarten', zaehlt: 'arten', ziel: 1 }]
];
const aufgabenVon = d => { const R = rng(d * 7 + 3); return AUFGABEN.map(r => r[Math.floor(R() * r.length)]); };
// alt: { d, z: [Stand je Aufgabe] }, plus: Zähler dieser Partie. Gibt den neuen Stand und die frisch erledigten Aufgaben zurück
function aufgabenWeiter(alt, d, plus) {
  const A = aufgabenVon(d), z = alt?.d === d ? A.map((_, i) => alt.z[i] || 0) : [0, 0, 0], fertig = [];
  A.forEach((a, i) => { const vor = z[i]; z[i] = Math.min(a.ziel, vor + (plus[a.zaehlt] || 0)); if (vor < a.ziel && z[i] >= a.ziel) fertig.push(a); });
  return { stand: { d, z }, fertig };
}
/* ----- Login-Bonus: sieben Stationen, danach von vorn. Ein verpasster Tag setzt nichts zurück. Eine zurückgestellte Uhr bringt nichts ----- */
function loginStand(l, d) { const n = l?.n || 0, offen = !l || d > l.d; return { offen, tag: offen ? n % 7 : (n - 1) % 7, gold: LOHNREGEL.login[offen ? n % 7 : (n - 1) % 7] }; }

// Abrechnung einer Partie. beutel: während der Partie eingetauschtes Gold, heuteSchon: Gold aus Partien an diesem Tag
function partieLohn({ sieg, mp, stufe, beutel, t, heuteSchon, endlos, welle }) {
  const f = mp ? 1 : LOHNREGEL.faktor[stufe] || 1, voll = sieg && !endlos ? Math.round(((mp ? LOHNREGEL.siegMp : LOHNREGEL.sieg) + (beutel || 0)) * f) : 0, gold = Math.max(0, Math.min(voll, LOHNREGEL.tagesMax - (heuteSchon || 0)));
  const xp = endlos ? Math.min(150, (welle || 0) * LOHNREGEL.xpWelle) : sieg ? Math.round(LOHNREGEL.xpSieg * f) : t >= LOHNREGEL.xpAb ? LOHNREGEL.xpNiederlage : 0;
  return { gold, voll, xp, f };
}
const ausgegeben = skins => skins.reduce((a, k) => a + (SKINS[k]?.preis || 0), 0), goldVon = S => Math.max(0, (S.verdient || 0) - ausgegeben(S.skins || []));
const skinHat = (S, k) => !!SKINS[k] && (SKINS[k].ab ? stufeVon(S.xp).n >= SKINS[k].ab : (S.skins || []).includes(k) || (S.geschenkt || []).includes(k));
if (typeof module !== 'undefined') module.exports = { LOHNREGEL, SKINS, stufeVon, aufgabenVon, aufgabenWeiter, loginStand, partieLohn, goldVon, skinHat, skinOk, monatWeiter, monatsSkin, ausgegeben, stufenLohn };
