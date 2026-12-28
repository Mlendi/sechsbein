/* ===== Online-Rangliste für den Endlosmodus =====
   Datenbankteil: server/rangliste.sql, erreichbar nur über public.wwb_rang(p). Ohne url oder in der Portalversion ist alles aus, dann gibt es nur die Liste unter Freunden.
   Nichts geht von selbst hinaus: Erst wer sich einmal mit einem Spitznamen einträgt, schickt danach jedes Endlos-Ergebnis mit. Austragen löscht den Eintrag auf dem Server */
const RANG_ZIEL = window.WWB_RANG || { url: 'https://rgtuyvivktptqvqmiudl.supabase.co', key: 'sb_publishable_UqxKO6ff3Pn5RqKjxzsN_g_kRo7gYu4' };
const Rang = (() => {
  const $ = i => document.getElementById(i), KEY = 'wwb-rang', da = !!RANG_ZIEL.url && !window.PORTAL, sch = n => n.toLocaleString(ENGLISCH ? 'en-GB' : 'de-CH').replace(/’/g, "'");
  let Z = { key: '', name: '', an: false, offen: null, nein: '' }, daten = null, art = 'woche', lauf = 0, weg = false; try { Z = { ...Z, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch (e) { }
  const sichern = () => { try { localStorage.setItem(KEY, JSON.stringify(Z)); } catch (e) { } }, schluessel = () => { if (!/^[a-z0-9]{32}$/.test(Z.key)) { Z.key = Array.from(crypto.getRandomValues(new Uint8Array(32)), x => 'abcdefghijklmnopqrstuvwxyz012345'[x & 31]).join(''); sichern(); } return Z.key; };
  async function frage(p) {
    const a = new AbortController(), t = setTimeout(() => a.abort(), 9000);
    try { const r = await fetch(RANG_ZIEL.url + '/rest/v1/rpc/wwb_rang', { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: RANG_ZIEL.key }, body: JSON.stringify({ p }), signal: a.signal }); if (!r.ok) throw Error(r.status); return await r.json(); } catch (e) { return { fehler: 'netz' }; } finally { clearTimeout(t); }
  }
  const FEHLER = { netz: spr('Keine Verbindung zur Rangliste. Dein Ergebnis ist gemerkt und geht beim nächsten Mal mit.'), name: spr('Dieser Name geht nicht. Nimm 2 bis 14 Buchstaben oder Zahlen.'), spaeter: spr('Gerade ist viel los. Versuch es gleich nochmals.') }, fehler = f => FEHLER[f] || spr('Dieses Ergebnis lässt sich nicht eintragen.');
  // Gemerkt wird nur das beste Ergebnis, das noch nicht angekommen ist
  const merke = e => { if (!Z.offen || Z.offen.k * 2 + Z.offen.b + Z.offen.w * 100 < e.k * 2 + e.b + e.w * 100) Z.offen = e; sichern(); };
  async function schicke(name) {
    const e = Z.offen, a = await frage({ tat: 'rein', key: schluessel(), name, w: e.w, k: e.k, b: e.b, s: e.s });
    if (a.ok) { daten = a; Z.an = true; Z.name = name; if (Z.offen === e) Z.offen = null; } else if (a.fehler === 'unmoeglich' || a.fehler === 'form') Z.offen = null; sichern(); return a;
  }
  const text = (el, s, kl) => { const x = document.createElement(el); x.textContent = s; if (kl) x.className = kl; return x; };
  function platzText(ich, a) { return ich?.wplatz ? spr`Platz ${sch(ich.wplatz)} von ${sch(a.wzahl)} in dieser Woche` : ich?.platz ? spr`Platz ${sch(ich.platz)} von ${sch(a.zahl)}` : ''; }

  // Nach der Runde: einmal eintragen, danach geht es von selbst
  function ende(erg, vorschlag, zurListe) {
    const el = $('erang'); el.hidden = !da || !erg; if (el.hidden) return; const nr = ++lauf; merke(erg);
    const fertig = a => { if (nr !== lauf) return; const s = platzText(a.ich, a), b = text('button', spr('Rangliste ansehen')); b.onclick = () => zurListe(); el.replaceChildren(text('strong', s || spr('Eingetragen!')), b); };
    const maske = m => {
      const f = document.createElement('form'), i = document.createElement('input'), b = text('button', spr('Eintragen')), k = text('small', m || spr('Alle sehen deinen Namen und deine Punkte. Nimm einen Spitznamen, nicht deinen vollen Namen.')); i.maxLength = 14; i.value = Z.name || vorschlag || ''; i.placeholder = spr('Dein Spitzname'); i.setAttribute('aria-label', spr('Dein Spitzname')); i.autocomplete = 'off'; if (m) k.className = 'rot';
      f.append(i, b); f.onsubmit = async e => { e.preventDefault(); const n = i.value.trim(); if (n.length < 2) { k.textContent = FEHLER.name; k.className = 'rot'; i.focus(); return; } b.disabled = true; b.textContent = spr('Einen Moment …'); const a = await schicke(n); if (nr !== lauf) return; if (a.ok) fertig(a); else maske(fehler(a.fehler)); };
      el.replaceChildren(text('strong', spr('Auf die Online-Rangliste?')), f, k);
    };
    if (!Z.an) { maske(); return; } el.replaceChildren(text('strong', spr('Rangliste wird geladen …'))); schicke(Z.name).then(a => { if (nr !== lauf) return; if (a.ok) fertig(a); else if (a.fehler === 'name') { Z.an = false; maske(fehler('name')); } else el.replaceChildren(text('small', fehler(a.fehler))); });
  }

  // Ranglistenseite: true heisst, die Online-Liste ist gezeichnet, sonst zeichnet ui.js die Freunde
  function seite(an, neu) {
    const W = $('rwelt'), I = $('rwinfo'); W.hidden = !an || !da; I.hidden = true; if (W.hidden) { lauf++; return false; } weg = false;
    W.innerHTML = [['woche', spr('Diese Woche')], ['gesamt', spr('Alle Zeiten')], ['freunde', spr('Freunde')]].map(([v, n]) => `<button data-v="${v}" aria-pressed="${art === v}">${n}</button>`).join(''); W.querySelectorAll('button').forEach(b => b.onclick = () => { art = b.dataset.v; neu(); }); if (art === 'freunde') return false;
    $('rleer').hidden = true; male(); const nr = ++lauf;
    (async () => { let a = Z.an && Z.offen ? await schicke(Z.name) : null; if (!a?.ok) a = await frage({ tat: 'liste', ...(Z.key ? { key: Z.key } : {}) }); if (nr !== lauf) return; if (a.ok) { daten = a; male(); } else male(a.fehler); })(); return true;
  }
  function male(f) {
    if (art === 'freunde' || $('rwelt').hidden) return; const L = $('rliste'), I = $('rwinfo'), a = daten, w = art === 'woche', reihe = a ? a[w ? 'woche' : 'gesamt'] : [], ich = a?.ich, platz = w ? ich?.wplatz : ich?.platz;
    const li = (nr, n, p, we, du) => { const x = document.createElement('li'), s = text('span', n); if (du) x.className = 'ich'; s.append(text('small', spr`Welle ${we}`)); x.append(text('b', sch(nr)), s); if (du) x.append(text('i', spr('Das bist du'))); x.append(text('strong', sch(p))); return x; };
    L.replaceChildren(...reihe.map((r, i) => li(i + 1, r.n, r.p, r.w, r.ich))); if (platz > reihe.length) L.append(li(platz, ich.n, w ? ich.wp : ich.p, w ? ich.ww : ich.w, true));
    I.hidden = false; I.replaceChildren(text('span', !a ? (f ? spr('Keine Verbindung zur Rangliste. Versuch es später nochmals.') : spr('Rangliste wird geladen …')) : f ? spr('Keine Verbindung, das ist der letzte Stand.') : !reihe.length ? (w ? spr('Diese Woche steht noch niemand hier. Spiel den Endlosmodus und hol dir Platz 1!') : spr('Hier steht noch niemand. Spiel den Endlosmodus und hol dir Platz 1!')) : ich ? spr('Jeden Montag beginnt eine neue Woche.') : spr('Spiel den Endlosmodus und trag dich danach ein. Jeden Montag beginnt eine neue Woche.')));
    if (ich) { const b = text('button', weg ? spr('Wirklich austragen?') : spr('Mich austragen')); b.onclick = async () => { if (!weg) { weg = true; male(); return; } b.disabled = true; const r = await frage({ tat: 'weg', key: Z.key }); weg = false; if (!r.ok) { male('netz'); return; } Z.an = false; Z.offen = null; Z.nein = Z.key; Z.key = ''; sichern(); const n = await frage({ tat: 'liste' }); daten = n.ok ? n : null; male(n.ok ? undefined : 'netz'); }; I.append(b); }
  }
  // Gehört zum Spielstand, damit man mit Konto auf jedem Gerät derselbe Eintrag ist. Wer sich hier ausgetragen hat, bleibt draussen
  function nehmen(r) { if (!r || Z.an || typeof r !== 'object' || !/^[a-z0-9]{32}$/.test(r.k) || typeof r.n !== 'string' || r.k === Z.nein) return; Z.key = r.k; Z.name = r.n.slice(0, 14); Z.an = true; sichern(); }
  return { da, ende, seite, nehmen, get mit() { return Z.an ? { k: Z.key, n: Z.name } : undefined; }, set art(x) { art = x; } };
})();
