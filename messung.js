/* ===== Messung =====
   Zählt, wie gespielt wird: erster Tag, Rückkehr, Level, Spielzeit, Herkunft. Ohne Kennnummer, ohne fremde Dienste.
   Rückkehr ohne Kennnummer: Das Gerät merkt sich seinen ersten Tag und meldet einmal pro Tag «ich bin am 28.12. gestartet, heute ist Tag 1».
   Wer ein Konto hat und angemeldet ist, dessen Ereignisse gehören zu seinem Konto.
   In der EU, im EWR und in Grossbritannien wird erst nach einem Ja gezählt, sonst nach einem Hinweis mit Ausschalter. */
const Messung = (() => {
  const KEY = 'wwb-messung', EWR = /^(Europe\/(?!Zurich|Istanbul|Moscow|Kiev|Kyiv|Minsk|Belgrade|Sarajevo|Skopje|Podgorica|Tirane|Chisinau|Simferopol|Kaliningrad|Samara|Volgograd|Saratov|Astrakhan|Ulyanovsk|Kirov)|Atlantic\/(Canary|Madeira|Azores|Reykjavik)|Africa\/Ceuta|Asia\/(Nicosia|Famagusta)|Arctic\/Longyearbyen)/;
  const zone = (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { return ''; } })(), fragen = !zone || EWR.test(zone), widerspruch = navigator.globalPrivacyControl === true || navigator.doNotTrack === '1';
  const lies = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } }, schreib = z => { try { localStorage.setItem(KEY, JSON.stringify(z)); } catch (e) { } };
  const alt = (() => { try { const s = JSON.parse(localStorage.getItem('sechsbein1')); return !!(s && (s.geuebt || s.sterne?.length)); } catch (e) { return false; } })();
  const datum = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }, abstand = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
  // Herkunft: ?q=tiktok in der Adresse, sonst Einladung, sonst die Seite davor. Gilt für immer, was beim ersten Besuch stand
  const quelle = (() => {
    const p = new URLSearchParams(location.search), w = (p.get('q') || p.get('utm_source') || '').toLowerCase(); if (/^[a-z0-9_-]{1,20}$/.test(w)) return w; if (IN_APP) return 'ios-app';
    if (location.hash.startsWith('#spiel-')) return 'einladung'; if (location.hash.startsWith('#duell-')) return 'duell'; if (p.has('ttclid')) return 'tiktok';
    try { const h = new URL(document.referrer).hostname; if (h && h !== location.hostname) return (h.match(/(tiktok|instagram|youtube|google|reddit|facebook|whatsapp|discord|bing|github)/) || [, 'webseite'])[1]; } catch (e) { } return 'direkt';
  })();
  const geraet = matchMedia('(pointer:coarse)').matches ? Math.min(screen.width, screen.height) < 600 ? 'handy' : 'tablet' : 'computer', version = +(document.querySelector('script[src*="?v="]')?.src.match(/v=(\d+)/) || [])[1] || 0;
  // Solange nichts entschieden ist, bleibt alles nur im Arbeitsspeicher
  let warte = [], token = null, unterwegs = new Set(), sendeT, aktiv = 0, eingabe = 0, vor = performance.now(), hinweis = null, hinweisDa = false;
  const an = () => SERVER.da && !!lies()?.kohorte, offen = () => SERVER.da && !widerspruch && !lies();
  function tagPruefen() { const z = lies(); if (!z?.kohorte) return; const h = datum(); if (z.letzt === h) return; if (abstand(z.kohorte, h) < 0) return; z.letzt = h; z.heute = 0; schreib(z); rein({ art: 'tag' }); }
  function rein(e, einmal) {
    if (!SERVER.da) return; const z = lies(); if (!z?.kohorte) { if (offen() && warte.length < 40) warte.push([e, einmal]); return; }
    e = { ...e, tagnr: Math.max(0, abstand(z.kohorte, datum())) }; if (einmal && z.quelle !== 'bestand') { z.erst ||= {}; if (!z.erst[einmal]) { z.erst[einmal] = 1; e.erst = 1; } }
    (z.reihe ||= []).push(e); if (z.reihe.length > 400) z.reihe.shift(); schreib(z); clearTimeout(sendeT); sendeT = setTimeout(senden, 2500);
  }
  function senden(schluss = false) {
    clearTimeout(sendeT); const z = lies(); if (!z?.kohorte || !SERVER.da) return; z.pakete ||= [];
    while (z.reihe?.length) z.pakete.push({ id: crypto.randomUUID?.() || '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, c => (+c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> +c / 4).toString(16)), liste: z.reihe.splice(0, 50), token: !!token });
    z.pakete = z.pakete.slice(-20); schreib(z); if (navigator.onLine === false) return;
    for (const p of z.pakete) { if (unterwegs.has(p.id)) continue; unterwegs.add(p.id); SERVER.ruf('messen', { p_paket: p.id, p_kopf: { kohorte: z.kohorte, quelle: z.quelle, geraet, sprache: ENGLISCH ? 'en' : 'de', version }, p_liste: p.liste, p_token: p.token ? token : null }, schluss).then(a => { unterwegs.delete(p.id); if (a.ok || a.fehler === 'form' || a.nr === 400) { const y = lies(); if (y?.pakete) { y.pakete = y.pakete.filter(q => q.id !== p.id); schreib(y); } } }); }
  }
  function erlauben() { if (lies()?.kohorte) return; schreib({ kohorte: datum(), quelle: alt ? 'bestand' : quelle, letzt: '', heute: 0, erst: {}, reihe: [], pakete: [] }); tagPruefen(); const w = warte; warte = []; w.forEach(([e, m]) => rein(e, m)); hinweis?.remove(); hinweis = null; }
  function ausschalten() { warte = []; schreib({ aus: true }); hinweis?.remove(); hinweis = null; }
  // Aktive Zeit: Seite sichtbar und in der letzten Minute etwas getan
  function takt() {
    const j = performance.now(), d = Math.min(10, (j - vor) / 1000); vor = j; if (document.hidden || j - eingabe > 60000 || !eingabe) return; aktiv += d; const z = lies(); if (!z?.kohorte) return; tagPruefen();
    const y = lies(); y.heute = (y.heute || 0) + d; y.erst ||= {}; schreib(y); if (y.quelle !== 'bestand' && abstand(y.kohorte, datum()) === 0) for (const [m, s] of [[1, 60], [10, 600]]) if (y.heute >= s && !y.erst['m' + m]) rein({ art: 'minute', level: m }, 'm' + m);
    if (aktiv >= 300) zeitWeg();
  }
  const zeitWeg = () => { const s = Math.round(aktiv); if (s < 1) return; aktiv = 0; rein({ art: 'zeit', sek: s }); };
  /* Kleine Leiste auf dem Titelbild, auch für das Konto benutzt */
  function leiste(text, knoepfe) {
    const e = document.createElement('div'); e.className = 'leistchen'; e.setAttribute('role', 'region'); e.setAttribute('aria-label', spr('Hinweis')); const p = document.createElement('p'); p.textContent = text; e.append(p); const r = document.createElement('div');
    for (const [t, f] of knoepfe) { const b = document.createElement(typeof f === 'string' ? 'a' : 'button'); b.textContent = t; if (typeof f === 'string') { b.href = f; b.target = '_blank'; b.rel = 'noopener'; } else b.onclick = () => { e.remove(); f(); }; r.append(b); } e.append(r); document.getElementById('titel').append(e); return e;
  }
  const mehr = (IN_APP ? WEBSEITE : '') + 'datenschutz.html';
  function start() {
    if (!SERVER.da) return; const los = () => { eingabe = performance.now(); }; for (const t of ['pointerdown', 'pointermove', 'keydown']) addEventListener(t, los, { passive: true, capture: true });
    setInterval(takt, 5000); tagPruefen(); senden(); addEventListener('online', () => senden());
    const weg = () => { takt(); zeitWeg(); senden(true); }; document.addEventListener('visibilitychange', () => { if (document.hidden) weg(); else { vor = performance.now(); tagPruefen(); } }); addEventListener('pagehide', weg);
    document.addEventListener('click', e => { if (e.target.closest?.('#mkopieren,#mwhats,#mteilen,#pkopieren,#pwhats,#rkopieren,#rwhats')) rein({ art: 'einladen' }); });
    if (offen()) { hinweis = fragen ? leiste(spr('Darf das Spiel anonym mitzählen, zum Beispiel welche Level zu schwer sind? Die Zahlen werden nicht verkauft.'), [[spr('Ja, gern'), erlauben], [spr('Nein'), ausschalten], [spr('Mehr dazu'), mehr]]) : leiste(spr('Das Spiel zählt anonym mit, zum Beispiel welche Level zu schwer sind. Die Zahlen werden nicht verkauft.'), [[spr('Alles klar'), erlauben], [spr('Ausschalten'), ausschalten], [spr('Mehr dazu'), mehr]]); hinweisDa = true; }
  }
  return {
    startet(modus, level, stufe) { if (offen() && !fragen && hinweisDa) erlauben(); rein({ art: 'start', modus, level, stufe }, 's' + modus + (level || '')); },
    endet(modus, level, stufe, sieg, sek) { rein({ art: 'ende', modus, level, stufe, sieg: sieg ? 1 : 0, sek: Math.round(sek) }, sieg ? 'g' + modus + (level || '') : null); },
    los: start, senden, leiste, mehr, erlauben, ausschalten, get an() { return an(); }, get hinweis() { return !!hinweis; }, get quelle() { return lies()?.quelle || quelle; }, set token(t) { if (token !== t) { const z = lies(); if (z?.reihe?.length) senden(); token = t; } }
  };
})();
