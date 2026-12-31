/* ===== Regeln und KI für Bluff =====
   Würfel: 1 bis 5 und Stern (0). Der Stern zählt bei jeder Zahl mit, man kann aber auch auf Sterne bieten.
   Reihenfolge der Gebote wie auf dem Spielplan: 1, 1 Stern, 2, 3, 2 Sterne, 4, 5, 3 Sterne, 6, 7, 4 Sterne …
   Diese Datei kennt weder Bildschirm noch Netz, damit sie sich unter Node testen lässt. */
const Regeln = (() => {
  const rang = g => g.f === 0 ? 2 * g.q - .5 : g.q;
  const hoeher = (g, alt) => !alt || rang(g) > rang(alt) || (g.q === alt.q && g.f && alt.f && g.f > alt.f);
  const summe = S => S.sp.reduce((a, p) => a + p.w, 0);
  const lebt = S => S.sp.map((p, i) => i).filter(i => S.sp[i].w > 0);
  // Kleinste erlaubte Anzahl für eine Seite, null wenn es keine mehr gibt
  const mindest = (S, f) => { for (let q = 1, N = summe(S); q <= N; q++) if (hoeher({ q, f }, S.gebot)) return q; return null; };
  const treffer = (hand, f) => hand.filter(x => x === f || x === 0).length;
  const gueltig = (S, g) => g && Number.isInteger(g.q) && Number.isInteger(g.f) && g.f >= 0 && g.f <= 5 && g.q >= 1 && g.q <= summe(S) && hoeher(g, S.gebot);
  const weiter = (S, i) => { for (let k = 1; k <= S.sp.length; k++) { const j = (i + k) % S.sp.length; if (S.sp[j].w > 0) return j; } return i; };

  // Alle neu würfeln. Gibt die verdeckten Würfel zurück, im öffentlichen Stand S stehen sie nie
  function runde(S, dran, zufall = Math.random) {
    S.ph = 'bieten'; S.runde++; S.dran = dran; S.gebot = null; S.verlauf = []; S.auf = null; S.fertig = S.sp.map(p => p.ki || !p.w ? 1 : 0);
    return S.sp.map(p => Array.from({ length: p.w }, () => Math.floor(zufall() * 6)).sort((a, b) => (a || 9) - (b || 9)));
  }
  function spiel(S, n, zufall = Math.random) { S.sp.forEach(p => { p.w = n; }); S.sieger = null; return runde(S, Math.floor(zufall() * S.sp.length), zufall); }
  function biete(S, i, g) { if (S.ph !== 'bieten' || S.dran !== i || !gueltig(S, g)) return false; S.gebot = { q: g.q, f: g.f, von: i }; S.verlauf.push([i, g.q, g.f]); S.dran = weiter(S, i); return true; }
  function zweifle(S, i, H) {
    if (S.ph !== 'bieten' || S.dran !== i || !S.gebot) return false;
    const { q, f, von } = S.gebot, da = H.reduce((a, h) => a + treffer(h, f), 0), vor = S.sp.map(p => p.w), minus = S.sp.map(() => 0);
    if (da < q) minus[von] = q - da; else if (da > q) minus[i] = da - q; else S.sp.forEach((p, j) => { if (j !== von) minus[j] = 1; });
    S.sp.forEach((p, j) => { minus[j] = Math.min(p.w, minus[j]); p.w -= minus[j]; });
    S.ph = 'auf'; S.auf = { wer: i, von, q, f, da, minus, vor, H: H.map(h => [...h]), start: da < q ? i : von };
    const L = lebt(S); if (L.length === 1) { S.sieger = L[0]; S.sp[L[0]].siege++; S.spiele = (S.spiele || 0) + 1; }
    return true;
  }

  /* ----- Wahrscheinlichkeit ----- */
  // Verteilung der Treffer unter n unbekannten Würfeln
  const vert = (n, p) => { const a = []; let c = (1 - p) ** n; for (let i = 0; i <= n; i++) { a.push(c); c *= (n - i) / (i + 1) * p / (1 - p); } return a; };
  // Chance, dass ein Gebot stimmt, aus Sicht einer Hand. Dieselbe Rechnung wie im Bluff Rechner
  function chance(S, hand, g) { const h = treffer(hand, g.f); return vert(summe(S) - hand.length, g.f ? 1 / 3 : 1 / 6).reduce((a, x, k) => a + (k + h >= g.q ? x : 0), 0); }

  /* ----- KI -----
     Sie sieht nur ihre eigenen Würfel und die Gebote. lesen: wie stark sie aus Geboten der anderen auf deren Würfel schliesst.
     hitze: wie oft sie vom besten Zug abweicht. Das macht sie unberechenbar und lässt sie bluffen. */
  const STUFEN = { 1: { lesen: 0, hitze: .22, grenze: .3 }, 2: { lesen: .3, hitze: .09, grenze: 0 }, 3: { lesen: .6, hitze: .025, grenze: 0 } };
  function denke(S, hand, i, stufe = 2, zufall = Math.random) {
    const K = typeof stufe === 'object' ? stufe : STUFEN[stufe], N = summe(S), n = N - hand.length, m = lebt(S).length, p = f => f ? 1 / 3 : 1 / 6;
    const zeichen = f => { const wer = new Set(); for (const [v, , x] of S.verlauf) if (v !== i && x === f && S.sp[v].w) wer.add(v); return wer.size * K.lesen; };
    const V = [0, 1, 2, 3, 4, 5].map(f => { // Verteilung aller Treffer aus Sicht der KI
      const h = treffer(hand, f), a = Math.min(zeichen(f), n * .5), u = Math.floor(a), r = a - u, v = Array(N + 1).fill(0);
      vert(n, p(f)).forEach((x, k) => { v[h + Math.min(n, k + u)] += x * (1 - r); v[h + Math.min(n, k + u + 1)] += x * r; }); return v;
    });
    const erw = (g, w) => V[g.f].reduce((a, x, k) => a + x * w(k - g.q), 0);
    // Nutzen in Würfeln: eigener Verlust gegen den Schnitt der anderen
    const wennZweifel = g => erw(g, d => d > 0 ? -d : d < 0 ? Math.min(-d, S.sp[g.von].w) / (m - 1) : -1 / (m - 1)), wennErwischt = g => erw(g, d => d < 0 ? Math.max(d, -hand.length) : d > 0 ? d / (m - 1) : 1);
    const sicht = [vert(N, 1 / 6), vert(N, 1 / 3)], wirdBezweifelt = g => { const c = sicht[g.f ? 1 : 0].reduce((a, x, k) => a + (k + .7 >= g.q ? x : 0), 0); return 1 / (1 + Math.exp((c - .36) / .07)); };
    const zuege = [];
    for (let f = 0; f < 6; f++) { const u = mindest(S, f); if (u === null) continue; for (let q = u; q <= Math.min(N, u + (S.gebot ? 3 : Math.ceil(N / 2))); q++) { const g = { q, f }, z = wirdBezweifelt(g); zuege.push([z * wennErwischt(g) + (1 - z) * -(K.rest ?? .06), g]); } }
    if (S.gebot) zuege.push([wennZweifel(S.gebot) - K.grenze, 'zweifel']);
    let best = null, top = -1e9; for (const [w, z] of zuege) { const x = w - K.hitze * Math.log(-Math.log(zufall() || 1e-12)); if (x > top) { top = x; best = z; } }
    return best;
  }
  return { rang, hoeher, summe, lebt, mindest, treffer, gueltig, weiter, runde, spiel, biete, zweifle, chance, denke, STUFEN };
})();
if (typeof module !== 'undefined') module.exports = Regeln;
