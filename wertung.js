/* ===== Rangliste der Konten =====
   Gesamt, Pro Level und Stufe für alle, die ein Konto haben. Die Werte liest die Datenbank selbst aus dem gesicherten Spielstand (server/wertung.sql).
   Der Endlosmodus hat seine eigene Liste (rang.js). Ohne Server oder in der Portalversion bleibt es bei der Liste unter Freunden, die zeichnet ui.js */
const Wertung = (() => {
  const $ = i => document.getElementById(i), sch = n => String(n).replace(/\B(?=(\d{3})+$)/g, ENGLISCH ? ',' : '’'), text = (el, s) => { const x = document.createElement(el); x.textContent = s; return x; };
  let ort = 'alle', lauf = 0;
  function seite(art, level, neu) {
    const nr = ++lauf, W = $('rwelt'); if (!SERVER.da || !['gesamt', 'level', 'stufe'].includes(art)) return;
    W.hidden = false; W.innerHTML = [['alle', spr('Alle')], ['freunde', spr('Freunde')]].map(([v, n]) => `<button data-v="${v}" aria-pressed="${ort === v}">${n}</button>`).join(''); W.querySelectorAll('button').forEach(b => b.onclick = () => { ort = b.dataset.v; neu(); }); if (ort === 'freunde') return;
    const L = $('rliste'), I = $('rwinfo'), U = window.sechsbein.konto, info = (s, knopf, tun) => { I.hidden = false; I.replaceChildren(text('span', s)); if (knopf) { const b = text('button', knopf); b.onclick = () => { U.klick(); b.disabled = true; tun(); }; I.append(b); } };
    $('rleer').hidden = true; L.replaceChildren(); info(spr('Rangliste wird geladen …'));
    (async () => {
      if (U.token?.()) await U.sichern?.(); if (nr !== lauf) return; // zuerst den neusten Stand hinauf, dann die Liste holen
      const a = await SERVER.ruf('wwb_wertung', { p_art: art, p_level: level, p_token: U.token?.() ?? null }); if (nr !== lauf) return;
      if (a.fehler || !Array.isArray(a.liste)) { info(spr('Keine Verbindung zur Rangliste. Versuch es später nochmals.')); return; }
      const li = (platz, r, du) => { const x = document.createElement('li'); if (du) x.className = 'ich'; x.append(text('b', sch(platz)), text('span', r.n)); if (du) x.append(text('i', spr('Das bist du'))); x.append(text('strong', art === 'stufe' ? spr`Stufe ${stufeVon(r.x).n}` : sch(r.w))); return x; }, ich = a.ich;
      L.replaceChildren(...a.liste.map(r => li(r.platz, r, r.ich))); if (ich?.platz > a.liste.length) L.append(li(ich.platz, ich, true));
      const zeigen = an => async () => { await SERVER.ruf('wwb_wertung_zeigen', { p_token: U.token?.() ?? null, p_an: an }); if (nr === lauf) neu(); };
      if (!U.token?.()) info(spr('Mit einem Konto stehst du auch in dieser Rangliste.'), spr('Konto erstellen'), () => U.neu());
      else if (ich && !ich.sichtbar) info(spr('Du bist ausgeblendet, andere sehen dich hier nicht.'), spr('Mich anzeigen'), zeigen(true));
      else if (ich?.platz) info(spr`Du bist auf Platz ${sch(ich.platz)} von ${sch(a.anzahl)}.`, spr('Mich ausblenden'), zeigen(false));
      else info(spr('Gewinne eine Partie, dann stehst du auch hier.'));
    })();
  }
  return { seite };
})();
