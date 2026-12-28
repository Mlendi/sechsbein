/* Portalversion: läuft vor allen anderen Skripten. Das Spiel selbst weiss davon nichts, ausser es fragt window.PORTAL */
window.PORTAL = 'crazygames';
// Einladungs-, Duell- und Spielstand-Links gibt es hier nicht
if (location.hash) history.replaceState(null, '', location.pathname + location.search);
// Auf iOS stoppt der Ton, wenn die App in den Hintergrund geht. Die nächste Berührung holt ihn zurück, auch mitten in der Schlacht
{
  const alle = []; for (const n of ['AudioContext', 'webkitAudioContext']) { const A = window[n]; if (A) window[n] = class extends A { constructor(...a) { super(...a); alle.push(this); } }; }
  const wach = () => alle.forEach(a => { if (a.state !== 'running' && a.state !== 'closed') a.resume().catch(() => { }); }); for (const e of ['touchend', 'click']) addEventListener(e, wach, { capture: true, passive: true });
}
addEventListener('DOMContentLoaded', () => {
  const $ = i => document.getElementById(i), DE = document.documentElement.lang !== 'en', t = (d, e) => DE ? d : e;
  // Knöpfe, die aus dem Spiel hinausführen, zum Beispiel im Feedback-Fenster
  document.querySelectorAll('button,a').forEach(b => { if (/whatsapp/i.test(b.textContent)) b.style.setProperty('display', 'none', 'important'); });
  // Ohne Freunde ist die Rangliste leer. Der Knopf führt darum direkt zur Karte des Tages, die Seite zeigt die eigenen Bestwerte
  const r = $('zurang'), k = $('rheute'); if (r && k) { if ($('zuheute')) r.textContent = t('Bestwerte', 'Best scores'); else { r.textContent = t('Karte des Tages', 'Map of the day'); r.onclick = () => k.click(); } }
  const h2 = document.querySelector('#rang h2'); if (h2) h2.textContent = t('Deine Bestwerte', 'Your best scores');
  // Sätze über Mehrspieler und Links verschwinden aus Anleitung, Profil und Laden
  const WEG = /Mehrspieler|Multiplayer|Rangliste|leaderboard|Link getauscht|swapped a link|auf ein anderes|another (one|device)|sehen dich alle|everyone sees/i;
  const putze = () => document.querySelectorAll('#hinhalt p,#profil p,#laden .innen>p').forEach(p => {
    if (p.dataset.sauber || p.querySelector('canvas') || !WEG.test(p.textContent)) return; p.dataset.sauber = 1;
    if (/^(Mehrspieler|Multiplayer)/.test(p.textContent)) { p.remove(); return; }
    // nur den betroffenen Satz entfernen, Auszeichnungen bleiben stehen
    for (const n of [...p.childNodes]) { const s = n.textContent; if (!WEG.test(s)) continue; const rest = s.split(/(?<=[.!?])\s+/).filter(x => !WEG.test(x)).join(' '); n.textContent = rest && (/^\s/.test(s) ? ' ' : '') + rest; }
    if (!p.textContent.trim()) p.remove();
  });
  putze(); const h = $('hinhalt'); if (h) new MutationObserver(putze).observe(h, { childList: true, subtree: true });
  document.querySelectorAll('#hinhalt h3').forEach(e => { if (WEG.test(e.textContent)) e.textContent = t('Punkte', 'Points'); });
});
