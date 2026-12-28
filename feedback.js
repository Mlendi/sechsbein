/* ===== Feedback ===== */
// Mit url (https://<projekt>.supabase.co) und key (öffentlicher Schlüssel, sb_publishable_…) geht der Text an public.wwb_feedback aus server/feedback.sql und von dort per Mail weiter.
// Hier nie eine Mailadresse oder einen geheimen Schlüssel eintragen. Ohne url gibt die Person ihren Text selbst weiter (Teilen, WhatsApp, Kopieren)
const FEEDBACK_ZIEL = window.WWB_FEEDBACK || { url: 'https://rgtuyvivktptqvqmiudl.supabase.co', key: 'sb_publishable_UqxKO6ff3Pn5RqKjxzsN_g_kRo7gYu4' };
{
  const $ = i => document.getElementById(i), KEY = 'wwb-feedback', MAX = 1000, WB = () => window.sechsbein, klick = () => WB()?.klick?.();
  const NOTEN = [spr('Sehr schlecht'), spr('Nicht so gut'), spr('Geht so'), spr('Gut'), spr('Super')];
  const ARTEN_F = { idee: [spr('Idee'), spr('Was würde das Spiel besser machen?')], fehler: [spr('Fehler'), spr('Was ist passiert, und was hast du gerade gemacht?')], schwer: [spr('Zu schwer'), spr('Wo bist du hängen geblieben?')], leicht: [spr('Zu leicht'), spr('Welches Level war zu einfach?')], sonst: [spr('Etwas anderes'), spr('Schreib einfach drauflos.')] };
  let F = { note: null, art: null, text: '', name: null, warten: [] }; try { F = { ...F, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch (e) { } if (!Array.isArray(F.warten)) F.warten = [];
  const sichern = () => { try { localStorage.setItem(KEY, JSON.stringify(F)); } catch (e) { } };
  let auf = false, zurueck = null, weg = false, letzt = 0, absturz = '';
  addEventListener('error', e => { if (e.message) absturz = `${e.message} (${String(e.filename || '').split('/').pop().split('?')[0]}:${e.lineno || 0})`.slice(0, 200); });
  addEventListener('unhandledrejection', e => { absturz = String(e.reason?.message || e.reason || '').slice(0, 200); });

  // Kleine Käfergesichter von traurig bis begeistert
  const gesicht = i => { const m = [-7, -3.5, 0, 4, 8][i], y = 28 - m * 0.35, f = ['#e8604c', '#f0924a', '#ffd23f', '#a5d05a', '#3fc58f'][i]; return `<svg viewBox="0 0 44 44" aria-hidden="true"><path d="M15 9Q12 3 7 4M29 9Q32 3 37 4" fill="none" stroke="${f}" stroke-width="2.500" stroke-linecap="round"/><circle cx="7" cy="4" r="2.600" fill="${f}"/><circle cx="37" cy="4" r="2.600" fill="${f}"/><circle cx="22" cy="24" r="17" fill="${f}" stroke="#0b2115" stroke-width="2.500"/><circle cx="16" cy="20" r="2.600" fill="#0b2115"/><circle cx="28" cy="20" r="2.600" fill="#0b2115"/><path d="M14 ${y}Q22 ${y + m * 1.5} 30 ${y}${i === 4 ? 'Z' : ''}" fill="${i === 4 ? '#0b2115' : 'none'}" stroke="#0b2115" stroke-width="2.500" stroke-linecap="round" stroke-linejoin="round"/></svg>`; };

  // Was automatisch mitgeht. Die Person sieht genau diesen Text, bevor sie etwas abschickt
  function technik() {
    const w = WB(), g = w?.g, S = w?.S || {}, T = [], u = navigator.userAgent, spielt = document.body.dataset.ort === 'spiel';
    if (g && spielt) { const L = g.level, i = LEVEL.indexOf(L); T.push(g.mp ? spr('Mehrspieler') : L.training ? spr('Training') : g.welle ? spr`Welle ${g.welle.nr}` : i >= 0 ? spr`Level ${i + 1}: ${L.name}` : spr('Freies Spiel')); if (!g.mp && !L.training) T.push({ leicht: spr('Gemütlich'), normal: spr('Normal'), schwer: spr('Hart'), albtraum: spr('Albtraum') }[S.stufe] || ''); T.push(`${Math.floor(g.t / 60)}:${String(Math.floor(g.t % 60)).padStart(2, '0')}`); if (g.fertig && !g.welle) T.push(g.freund(g.fertig.o, 1) ? spr('gewonnen') : spr('verloren')); }
    const geraet = /iPhone/.test(u) ? 'iPhone' : /iPad/.test(u) || /Macintosh/.test(u) && navigator.maxTouchPoints > 1 ? 'iPad' : /Android/.test(u) ? 'Android' : /Windows/.test(u) ? 'Windows' : /Mac/.test(u) ? 'Mac' : /Linux|CrOS/.test(u) ? 'Linux' : '?', br = /Edg/.test(u) ? 'Edge' : /SamsungBrowser/.test(u) ? 'Samsung' : /Firefox|FxiOS/.test(u) ? 'Firefox' : /Chrome|CriOS/.test(u) ? 'Chrome' : /Safari/.test(u) ? 'Safari' : '?';
    T.push(`${geraet}, ${br}, ${innerWidth} × ${innerHeight}`, 'Version ' + (document.querySelector('script[src*="?v="]')?.src.match(/v=(\d+)/)?.[1] || '?')); if (absturz) T.push(spr('Fehlermeldung: ') + absturz); return T.filter(Boolean).join(' · ');
  }
  const inhalt = () => ({ note: F.note == null ? '' : `${F.note + 1}/5 ${NOTEN[F.note]}`, art: F.art ? ARTEN_F[F.art][0] : '', text: F.text.trim().slice(0, MAX), name: (F.name ?? '').trim().slice(0, 14), technik: technik() });
  const alsText = d => [spr('Feedback zu World War Bug'), [d.note, d.art].filter(Boolean).join(' · '), d.text, d.name && spr`Von ${d.name}`, `(${d.technik})`].filter(Boolean).join('\n');
  const direkt = () => !!FEEDBACK_ZIEL.url, etwas = () => F.note != null || !!F.text.trim();

  function male() {
    $('fbnoten').querySelectorAll('button').forEach((b, i) => { b.setAttribute('aria-checked', F.note === i); b.tabIndex = F.note === i || F.note == null && !i ? 0 : -1; }); $('fbnote').textContent = F.note == null ? spr('Tippe ein Gesicht an.') : NOTEN[F.note];
    $('fbart').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', F.art === b.dataset.a)); $('fbtext').placeholder = ARTEN_F[F.art || 'sonst'][1]; $('fbzahl').textContent = F.text.length > MAX - 200 ? `${F.text.length} / ${MAX}` : '';
    $('fbtechnik').textContent = technik(); document.querySelectorAll('#fbwege button').forEach(b => b.disabled = !etwas());
  }
  const status = t => { $('fbstatus').textContent = t; if (t) $('fbstatus').scrollIntoView({ block: 'nearest' }); };
  function oeffne() {
    klick(); zurueck = document.activeElement; auf = true; weg = false; F.name ??= WB()?.S?.name || ''; $('fbtext').value = F.text; $('fbname').value = F.name; $('fbkopie').hidden = true; status('');
    $('fbdirekt').hidden = !direkt(); $('fbselbst').hidden = direkt(); $('fbwohin').textContent = direkt() ? spr('Dein Feedback geht direkt an die Person, die das Spiel macht.') : spr('Schick dein Feedback der Person, von der du das Spiel hast.'); $('fbteilen').hidden = !navigator.share; male(); $('feedback').hidden = false; $('feedback').scrollTop = 0; $('fbzu').focus({ preventScroll: true });
  }
  // Der Entwurf bleibt erhalten, bis er weitergegeben wurde
  const leeren = () => { F.note = F.art = null; F.text = ''; sichern(); };
  function schliesse() { if (weg) leeren(); auf = false; $('feedback').hidden = true; zurueck?.focus?.({ preventScroll: true }); }
  const fertig = t => { weg = true; status(t); };

  // Direkter Weg. Nur die Antwort «ok» heisst, dass es gespeichert ist. Die id verhindert doppelte Einträge, falls die Antwort verloren geht
  const poste = async d => { const r = await fetch(FEEDBACK_ZIEL.url + '/rest/v1/rpc/wwb_feedback', { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: FEEDBACK_ZIEL.key }, body: JSON.stringify({ p: d }) }), t = r.ok ? await r.json() : r.status; if (t !== 'ok' && t !== 'leer') throw Error(String(t).slice(0, 60)); };
  let laeuft = false; async function nachholen() { if (!direkt() || laeuft) return; laeuft = true; try { while (F.warten.length) { const d = F.warten[0]; d.mal = (d.mal || 0) + 1; sichern(); if (d.mal <= 8) { const { mal, ...rest } = d; await poste(rest); } F.warten.shift(); sichern(); } } catch (e) { } laeuft = false; }
  $('fbdirekt').onclick = async () => {
    klick(); if (!etwas()) return; if (Date.now() - letzt < 15000) { status(spr('Einen Moment noch, dein letztes Feedback ist gerade erst raus.')); return; } letzt = Date.now(); const d = { ...inhalt(), id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8) }; $('fbdirekt').disabled = true; status(spr('Wird geschickt …'));
    let ok = true; try { await poste(d); } catch (e) { ok = false; F.warten = [...F.warten, d].slice(-10); } leeren(); $('fbtext').value = ''; male(); status(ok ? spr('Danke! Dein Feedback ist angekommen.') : spr('Danke! Das Senden klappt gerade nicht. Dein Feedback ist gespeichert und geht beim nächsten Öffnen von selbst raus.'));
  };
  // Weg über die Person selbst
  $('fbteilen').onclick = async () => { klick(); try { await navigator.share({ text: alsText(inhalt()) }); fertig(spr('Danke für dein Feedback!')); } catch (e) { if (e.name !== 'AbortError') status(spr('Teilen geht hier nicht. Kopiere den Text.')); } };
  $('fbwhats').onclick = () => { klick(); open('https://wa.me/?text=' + encodeURIComponent(alsText(inhalt())), '_blank', 'noopener'); fertig(spr('Danke! Wähle in WhatsApp die Person aus, die dir das Spiel geschickt hat.')); };
  $('fbkopieren').onclick = async () => { klick(); const t = alsText(inhalt()); try { await navigator.clipboard.writeText(t); fertig(spr('Kopiert! Füge den Text in eine Nachricht ein.')); } catch (e) { const a = $('fbkopie'); a.hidden = false; a.value = t; a.focus(); a.select(); status(spr('Markiert, jetzt kopieren')); } };

  $('fbnoten').innerHTML = NOTEN.map((n, i) => `<button role="radio" aria-label="${n}" title="${n}">${gesicht(i)}</button>`).join('');
  const note = i => { weg = false; F.note = i; sichern(); male(); };
  $('fbnoten').querySelectorAll('button').forEach((b, i) => { b.onclick = () => { klick(); note(i); }; b.onkeydown = e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); const z = (i + d + 5) % 5; note(z); $('fbnoten').children[z].focus(); } }; });
  $('fbart').innerHTML = Object.keys(ARTEN_F).map(k => `<button data-a="${k}">${ARTEN_F[k][0]}</button>`).join(''); $('fbart').querySelectorAll('button').forEach(b => b.onclick = () => { klick(); F.art = F.art === b.dataset.a ? null : b.dataset.a; sichern(); male(); });
  $('fbtext').maxLength = MAX; $('fbtext').oninput = e => { weg = false; F.text = e.target.value; sichern(); male(); }; $('fbname').oninput = e => { F.name = e.target.value; sichern(); };
  $('fbzu').onclick = () => { klick(); schliesse(); }; document.querySelectorAll('[data-feedback]').forEach(b => b.onclick = oeffne);
  // Solange das Fenster offen ist, dürfen Buchstaben und Leertaste nicht im Spiel landen
  addEventListener('keydown', e => {
    if (!auf) return; if (!e.target.closest?.('#fbnoten')) e.stopPropagation(); if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); schliesse(); }
    if (e.key === 'Tab') { const T = [...$('feedback').querySelectorAll('button,input,textarea,summary')].filter(x => x.offsetParent && !x.disabled && x.tabIndex >= 0), a = T[0], z = T[T.length - 1], f = document.activeElement; if (!$('feedback').contains(f) || (e.shiftKey ? f === a : f === z)) { e.preventDefault(); (e.shiftKey ? z : a).focus(); } }
  }, true);
  $('fbnoten').addEventListener('keydown', e => e.stopPropagation());
  addEventListener('online', nachholen); nachholen();
}
