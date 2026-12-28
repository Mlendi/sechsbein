/* ===== Ton: alles im Browser erzeugt ===== */
class Ton {
  constructor() { this.an = true; this.musik = true; this.letzt = {}; }
  start() { if (this.ac) { this.ac.resume?.(); return; } try { const A = window.AudioContext || window.webkitAudioContext; this.ac = new A(); const k = this.ac.createDynamicsCompressor(); k.connect(this.ac.destination); this.laut = this.ac.createGain(); this.laut.gain.value = 0.55; this.laut.connect(k); this.mus = this.ac.createGain(); this.mus.gain.value = this.musik ? 0.3 : 0; this.mus.connect(k); const n = this.ac.sampleRate; this.rausch = this.ac.createBuffer(1, n, n); const d = this.rausch.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; this.schritt = 0; this.naechst = this.ac.currentTime + 0.1; setInterval(() => this.takt(), 90); } catch (e) { this.ac = null; } }
  ton(f, l, v = 0.2, typ = 'sine', t = 0, zu = null, ziel) { if (!this.ac) return; const a = this.ac, o = a.createOscillator(), g = a.createGain(), s = Math.max(a.currentTime, t || a.currentTime); o.type = typ; o.frequency.setValueAtTime(f, s); if (zu) o.frequency.exponentialRampToValueAtTime(zu, s + l); g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(v, s + 0.006); g.gain.exponentialRampToValueAtTime(0.0008, s + l); o.connect(g); g.connect(ziel || this.laut); o.start(s); o.stop(s + l + 0.03); }
  zisch(l, v, f, t = 0, ziel) { if (!this.ac) return; const a = this.ac, b = a.createBufferSource(), g = a.createGain(), q = a.createBiquadFilter(), s = Math.max(a.currentTime, t); b.buffer = this.rausch; q.type = 'bandpass'; q.frequency.value = f; q.Q.value = 1.1; g.gain.setValueAtTime(v, s); g.gain.exponentialRampToValueAtTime(0.0008, s + l); b.connect(q); q.connect(g); g.connect(ziel || this.laut); b.start(s, Math.random() * 0.5, l + 0.05); }
  spiel(k, pause = 0.05) {
    if (!this.an || !this.ac) return; const t = this.ac.currentTime; if (t - (this.letzt[k] || -9) < pause) return; this.letzt[k] = t; const T = (...a) => this.ton(...a);
    if (k === 'los') { T(300, 0.12, 0.13, 'triangle', 0, 520); this.zisch(0.16, 0.07, 1900); }
    if (k === 'treffer') { T(150 + Math.random() * 50, 0.07, 0.1, 'square', 0, 85); }
    if (k === 'schuss') { T(520, 0.09, 0.07, 'sine', 0, 190); this.zisch(0.05, 0.04, 2600); }
    if (k === 'gewonnen') [523, 659, 784].forEach((f, i) => T(f, 0.28, 0.16, 'triangle', t + i * 0.07));
    if (k === 'verloren') [392, 311, 233].forEach((f, i) => T(f, 0.3, 0.15, 'triangle', t + i * 0.09));
    if (k === 'turm') { T(180, 0.2, 0.2, 'sine', 0, 420); T(620, 0.15, 0.08, 'triangle', t + 0.1); }
    if (k === 'mut') [659, 880, 1175].forEach((f, i) => T(f, 0.24, 0.11, 'sine', t + i * 0.06));
    if (k === 'zucker') [1319, 1568, 2093].forEach((f, i) => T(f, 0.3, 0.07, 'sine', t + i * 0.08));
    if (k === 'strasse') { T(440, 0.1, 0.12, 'triangle'); T(660, 0.16, 0.12, 'triangle', t + 0.09); }
    if (k === 'nein') T(170, 0.16, 0.13, 'square', 0, 120); if (k === 'klick') T(720, 0.05, 0.09, 'triangle', 0, 540);
    if (k === 'krone') [392, 523, 659, 784].forEach((f, i) => T(f, 0.4, 0.12, 'triangle', t + i * 0.1));
    if (k === 'hornisse') { T(118, 1.1, 0.13, 'sawtooth', 0, 172); T(121, 1.1, 0.1, 'sawtooth', 0, 178); } if (k === 'donner') { this.zisch(1.3, 0.4, 130); }
    if (k === 'sieg') [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => { T(f, 0.5, 0.15, 'triangle', t + i * 0.13); T(f / 2, 0.5, 0.08, 'sine', t + i * 0.13); }); if (k === 'aus') [392, 349, 311, 262].forEach((f, i) => T(f, 0.6, 0.14, 'triangle', t + i * 0.22));
  }
  // Eigene kleine Wiesenmusik: Kalimba-Muster über wandernden Grundtönen, jedes Mal etwas anders
  takt() { if (!this.ac || !this.musik || document.hidden) { if (this.ac) this.naechst = this.ac.currentTime + 0.1; return; } const S = 0.205, sk = [0, 2, 4, 7, 9, 12, 14, 16], gr = [0, -3, 5, -5]; while (this.naechst < this.ac.currentTime + 0.3) { const i = this.schritt++, t = this.naechst, b = i % 16, teil = Math.floor(i / 32) % 4, g = 196 * 2 ** (gr[teil] / 12), h = n => 392 * 2 ** (n / 12); if (b % 8 === 0) this.ton(g / 2, 0.9, 0.34, 'sine', t, null, this.mus); if (b === 6 || b === 11) this.ton(g / 2 * 1.498, 0.4, 0.17, 'sine', t, null, this.mus); if ([0, 3, 6, 8, 11, 14].includes(b) && Math.random() < 0.82) { const n = sk[(b * 3 + teil * 2 + Math.floor(Math.random() * 3)) % 8]; this.ton(h(n), 0.55, 0.17, 'triangle', t, null, this.mus); this.ton(h(n) * 3, 0.12, 0.035, 'sine', t, null, this.mus); } if (b % 4 === 2) this.zisch(0.05, 0.07, 5200, t, this.mus); if (b % 8 === 4) this.zisch(0.09, 0.09, 900, t, this.mus); this.naechst += S * (b % 2 ? 0.94 : 1.06); } }
  setMusik(a) { this.musik = a; if (this.mus) this.mus.gain.value = a ? 0.3 : 0; }
}

/* ===== Oberfläche ===== */
{
  const $ = i => document.getElementById(i), ton = new Ton(), buehne = new Buehne($('feld')), KEY = 'sechsbein1';
  const esc = s => String(s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  const std = { sterne: [], art: 'ameise', evo: { tempo: 0, kraft: 0, brut: 0 }, ton: true, musik: true, stufe: 'normal', frei: { gegner: 2, seed: 1, gross: 'mittel', wild: true } };
  let S = { ...std }; try { S = { ...std, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch (e) { }
  { const d = window.claude?.hot?.data; if (d?.sterne) S = { ...S, ...d }; } window.claude?.hot?.snapshot?.(() => S);
  const sichern = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } };
  S.frei = { ...std.frei, ...S.frei }; ton.an = S.ton; ton.musik = S.musik;

  let g = null, modus = 'titel', idx = 0, pause = false, tempo = 1, anteil = 0.5, wahl = new Set(), zug = null, kasten = null, ueber = null, zeiger = null, tippI = 0, tippT = 0, geschickt = false, letzt = 0, rest = 0, endeT = 0, zielen = false, baumAuf = false;
  const punkteGesamt = () => S.sterne.filter(x => x > 0).length, punkteFrei = () => punkteGesamt() - S.evo.tempo - S.evo.kraft - S.evo.brut;
  const STERN = (an, gr = 22) => `<svg width="${gr}" height="${gr}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.8l3 6.6 7.2.8-5.4 4.8 1.5 7.1L12 17.500l-6.300 3.600 1.500-7.100L1.800 9.200l7.200-.8z" fill="${an ? '#ffd23f' : 'rgba(255,255,255,.18)'}" stroke="${an ? '#a86f00' : 'rgba(255,255,255,.35)'}" stroke-width="1.400" stroke-linejoin="round"/></svg>`;
  const uhr = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const zeige = id => { document.querySelectorAll('.blatt').forEach(e => e.hidden = e.id !== id); $('hud').hidden = id !== null; document.body.dataset.ort = id || 'spiel'; if (id) $(id).scrollTop = 0; };

  function portrait(cv, art, o = 1) { const d = Math.min(2, devicePixelRatio || 1), w = cv.clientWidth || 120, h = cv.clientHeight || 76; cv.width = w * d; cv.height = h * d; const c = cv.getContext('2d'); c.scale(d, d); c.translate(w / 2 - (art === 'kaefer' ? 4 : 0), h / 2); const k = Math.min(w / 46, h / 31); c.scale(k, k); c.fillStyle = 'rgba(0,0,0,.25)'; ell(c, 1.5, 3, 15, 8); c.fill(); malKrabbler(c, art, o, 1); }
  function kartenbild(cv, L) { const d = Math.min(2, devicePixelRatio || 1), w = cv.clientWidth || 200, h = cv.clientHeight || 104; cv.width = w * d; cv.height = h * d; const c = cv.getContext('2d'), P = LAND[L.land]; c.scale(d, d); const gr = c.createLinearGradient(0, 0, w, h); gr.addColorStop(0, P.g1); gr.addColorStop(1, P.g3); c.fillStyle = gr; c.fillRect(0, 0, w, h); const R = rng(L.nester.length * 7); c.strokeStyle = P.halm[3]; c.globalAlpha = 0.5; for (let i = 0; i < 130; i++) { const x = R() * w, y = R() * h; linie(c, x, y, x + 1.5, y - 4); } c.globalAlpha = 1; const X = L.nester.map(n => n[0]), Y = L.nester.map(n => n[1]), x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y), k = Math.min(w / (x1 - x0 + 190), h / (y1 - y0 + 170)); c.translate(w / 2 - (x0 + x1) / 2 * k, h / 2 - (y0 + y1) / 2 * k); c.scale(k, k); for (const [b, f] of [[52, P.wegd], [36, P.weg]]) { c.strokeStyle = f; c.lineWidth = b; c.lineCap = 'round'; L.wege.forEach(([a, z, bo]) => { const A = L.nester[a], B = L.nester[z], dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy); c.beginPath(); c.moveTo(A[0], A[1]); c.quadraticCurveTo((A[0] + B[0]) / 2 - dy / l * bo, (A[1] + B[1]) / 2 + dx / l * bo, B[0], B[1]); c.stroke(); }); } L.nester.forEach(n => { const r = GROESSE[n[2]].r * 1.15; c.fillStyle = 'rgba(0,0,0,.3)'; ell(c, n[0] + 8, n[1] + 14, r, r * 0.9); c.fill(); c.fillStyle = FARBE[n[3]].d; ell(c, n[0], n[1], r, r); c.fill(); c.fillStyle = FARBE[n[3]].a; ell(c, n[0] - 5, n[1] - 7, r * 0.8, r * 0.76); c.fill(); }); }

  /* ----- Seiten ----- */
  function titel() {
    modus = 'titel'; pause = false; tempo = 1; g = new Spiel({ ...zufallskarte(Math.floor(Math.random() * 999), 3), land: 'wiese', regen: null }, { seed: 5, art: 'wanze', stufe: 'normal' }); g.volk[1].stil = 'stuermer'; g.demoT = 1; buehne.demo = true; buehne.setze(g); const n = S.sterne.findIndex(x => !x), w = n < 0 ? S.sterne.length : n;
    $('los').textContent = punkteGesamt() === 0 ? 'Spiel starten' : w >= LEVEL.length ? 'Nochmals spielen' : `Weiter mit Level ${w + 1}`; $('los').onclick = () => { klick(); vorbereitung(w >= LEVEL.length ? 0 : w); }; zeige('titel');
  }
  function levels() {
    zeige('levels'); const offen = Math.max(punkteGesamt(), 0); $('gesamt').innerHTML = `${STERN(true, 26)} ${S.sterne.reduce((a, b) => a + (b || 0), 0)} von ${LEVEL.length * 3}`;
    $('liste').innerHTML = LEVEL.map((L, i) => { const zu = i > offen, s = S.sterne[i] || 0; return `<button class="karte" data-i="${i}" ${zu ? 'disabled' : ''}><canvas></canvas><span class="nr">${i + 1}</span><span class="inh"><b>${esc(L.name)}</b><small>${zu ? 'Gewinne zuerst das Level davor' : 'Neu: ' + esc(L.neu)}</small><span class="st">${[1, 2, 3].map(k => STERN(s >= k)).join('')}</span></span></button>`; }).join('');
    $('liste').querySelectorAll('.karte').forEach(b => { kartenbild(b.querySelector('canvas'), LEVEL[+b.dataset.i]); b.onclick = () => { klick(); vorbereitung(+b.dataset.i); }; });
  }
  function artwahl(el, L) {
    const W = [['tempo', 'Tempo', a => a.tempo / 86], ['kraft', 'Kraft', a => a.kraft / 1.5], ['brut', 'Nachwuchs', a => (a.brut - 0.55) / 0.55], ['turm', 'Gegen Türme', a => (a.turm < 1 ? 0.95 : 0.4)]];
    el.innerHTML = Object.entries(ARTEN).map(([k, a]) => `<button class="art" data-a="${k}" aria-pressed="${S.art === k}"><canvas></canvas><b>${a.name}</b>${L?.rat === k ? '<i>Tipp für dieses Level</i>' : `<em>${a.kurz}</em>`}<span class="werte">${W.map(([, n, f]) => `<span>${n}</span><u><s style="width:${Math.round(100 * f(a))}%"></s></u>`).join('')}</span></button>`).join('');
    el.querySelectorAll('.art').forEach(b => { portrait(b.querySelector('canvas'), b.dataset.a); b.onclick = () => { klick(); S.art = b.dataset.a; sichern(); el.querySelectorAll('.art').forEach(x => x.setAttribute('aria-pressed', x === b)); }; });
  }
  function stufenwahl(el) { const n = { leicht: 'Gemütlich', normal: 'Normal', schwer: 'Hart', albtraum: 'Albtraum' }; el.innerHTML = Object.keys(n).map(k => `<button data-s="${k}" aria-pressed="${S.stufe === k}">${n[k]}</button>`).join(''); el.querySelectorAll('button').forEach(b => b.onclick = () => { klick(); S.stufe = b.dataset.s; sichern(); stufenwahl(el); }); }
  function evowahl(el) {
    const n = { tempo: 'Tempo', kraft: 'Kraft', brut: 'Nachwuchs' }, f = punkteFrei(); el.innerHTML = `<p>${punkteGesamt() ? `Jedes gewonnene Level gibt einen Punkt, jeder Punkt bringt 5 %. <b>${f} frei</b>` : 'Gewinne ein Level, dann bekommst du hier deinen ersten Punkt.'}</p>` + Object.keys(n).map(k => `<div class="evo"><span>${n[k]}</span><button data-k="${k}" data-d="-1" aria-label="${n[k]} weniger" ${S.evo[k] < 1 ? 'disabled' : ''}>−</button><span class="perlen" aria-label="${S.evo[k]} von 5">${[1, 2, 3, 4, 5].map(i => `<i class="${S.evo[k] >= i ? 'an' : ''}"></i>`).join('')}</span><button data-k="${k}" data-d="1" aria-label="${n[k]} mehr" ${f < 1 || S.evo[k] > 4 ? 'disabled' : ''}>+</button></div>`).join('');
    el.querySelectorAll('button').forEach(b => b.onclick = () => { klick(); S.evo = { ...S.evo, [b.dataset.k]: S.evo[b.dataset.k] + +b.dataset.d }; sichern(); evowahl(el); });
  }
  const ziele = L => ['Gewinnen', `In unter ${uhr(L.zeit)} gewinnen`, 'Gewinnen, ohne ein Nest zu verlieren'];
  function vorbereitung(i) { idx = i; const L = LEVEL[i]; zeige('bereit'); $('bname').textContent = `Level ${i + 1}: ${L.name}`; $('btext').textContent = L.tipps[0]; kartenbild($('bkarte'), L); $('bziele').innerHTML = ziele(L).map(z => `<li>${STERN(true, 24)}<span>${z}</span></li>`).join(''); artwahl($('barten'), L); stufenwahl($('bstufe')); evowahl($('bevo')); $('bstart').onclick = () => { klick(); starte(L, 'level'); }; }
  function freiseite() { zeige('frei'); const karte = () => zufallskarte(S.frei.seed, S.frei.gegner, S.frei.gross, S.frei.wild), wahlreihe = (id, k, W) => { $(id).innerHTML = W.map(([v, n]) => `<button data-v="${v}" aria-pressed="${String(S.frei[k]) === String(v)}">${n}</button>`).join(''); $(id).querySelectorAll('button').forEach(b => b.onclick = () => { klick(); S.frei = { ...S.frei, [k]: k === 'wild' ? b.dataset.v === 'true' : b.dataset.v }; sichern(); z(); }); }, z = () => { wahlreihe('fgross', 'gross', [['klein', 'Klein'], ['mittel', 'Mittel'], ['riesig', 'Riesig']]); wahlreihe('fwild', 'wild', [[false, 'Wenige'], [true, 'Viele']]); $('fgegner').innerHTML = [1, 2, 3, 4, 5].map(k => `<button data-g="${k}" aria-pressed="${S.frei.gegner === k}">${k}</button>`).join(''); $('fgegner').querySelectorAll('button').forEach(b => b.onclick = () => { klick(); S.frei = { ...S.frei, gegner: +b.dataset.g }; sichern(); z(); }); kartenbild($('fkarte'), karte()); }; z(); $('fneu').onclick = () => { klick(); S.frei = { ...S.frei, seed: 1 + Math.floor(Math.random() * 99999) }; sichern(); z(); }; $('ftag').onclick = () => { klick(); const d = new Date(); S.frei = { ...S.frei, seed: d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate() }; sichern(); z(); }; artwahl($('farten')); stufenwahl($('fstufe')); $('fstart').onclick = () => { klick(); starte(karte(), 'frei'); }; }

  function starte(L, m) {
    ton.start(); modus = m; const hoch = { leicht: L.stufe === 'schwer' ? 'normal' : 'leicht', normal: L.stufe || 'normal', schwer: 'schwer', albtraum: 'albtraum' }; zielen = baumAuf = false; $('baum').hidden = true; g = new Spiel(L, { art: S.art, evo: S.evo, stufe: m === 'frei' ? S.stufe : hoch[S.stufe], seed: Math.floor(Math.random() * 1e6) });
    wahl.clear(); zug = kasten = ueber = null; pause = false; tempo = 1; tippI = 0; tippT = 0; geschickt = false; endeT = 0; rest = 0; buehne.demo = false; zeige(null); $('pause').hidden = $('ende').hidden = true; buehne.setze(g); $('tempo').textContent = '1×'; hudBau(); tipp(); $('ansage').className = '';
    if (m === 'level') ansage(L.name, 'Neu: ' + L.neu); else ansage('Freies Spiel', `${g.volk.length - 2} Gegner`);
  }
  const klick = () => { ton.start(); ton.spiel('klick'); };
  function tipp() { const t = g.level.tipps?.[tippI]; $('tipp').hidden = !t; if (t) $('tipptext').textContent = t; tippT = 0; }
  let ansT; function ansage(a, b, art = '') { const e = $('ansage'); e.innerHTML = `<b>${esc(a)}</b>${b ? `<span>${esc(b)}</span>` : ''}`; e.className = 'da ' + art; clearTimeout(ansT); ansT = setTimeout(() => e.className = art, 2300); }
  let meldT; function meldung(t) { const e = $('meldung'); e.textContent = t; e.className = 'da'; clearTimeout(meldT); meldT = setTimeout(() => e.className = '', 2600); }

  function hudBau() { $('macht').innerHTML = g.volk.map((v, o) => v ? `<i id="m${o}" style="background:${FARBE[o].a}"><b></b></i>` : '').join('') + `<i id="m0" style="background:rgba(255,255,255,.22)"></i>`; $('krone').hidden = true; }
  function hud() {
    if (!g) return; const N = g.n.length; for (let o = 0; o < g.volk.length; o++) { const z = g.n.filter(n => n.o === o).length, e = $('m' + o); if (!e) continue; e.style.flexGrow = z; e.style.display = z ? '' : 'none'; const b = e.firstChild; if (b) b.textContent = z; }
    $('uhr').textContent = uhr(g.t); { const v = g.volk[1]; $('essenz').textContent = Math.floor(v.essenz); $('besiegt').textContent = g.stat.besiegt; const kauf = Object.keys(BAUM).filter(q => g.kannLernen(1, q) && v.essenz >= BAUM[q].preis).length; $('baumknopf').classList.toggle('neu', kauf > 0); $('raserei').disabled = v.essenz < REGEL.raserei || v.rasend > 0; $('gift').disabled = v.essenz < REGEL.gift; $('gift').setAttribute('aria-pressed', zielen); } const k = g.fertig ? -1 : g.volk.findIndex(v => v && v.krone > 0), K = $('krone'); K.hidden = k < 0; if (k > 0) { const r = Math.ceil(REGEL.siegZeit - g.volk[k].krone); $('kronetext').textContent = k === 1 ? `Noch ${r} s halten, dann gewinnst du` : `${FARBE[k].name} gewinnt in ${r} s. Nimm ein Nest weg!`; $('kronebalken').style.width = 100 * g.volk[k].krone / REGEL.siegZeit + '%'; K.style.setProperty('--f', FARBE[k].a); }
    // Aktionen am gewählten Nest
    const ak = $('aktion'), w = [...wahl]; if (w.length && !zug && !g.fertig) { const n = g.n[w[0]], p = g.turmPreis(n), q = buehne.zuSchirm(n.x, n.y + n.r * 1.25); ak.hidden = false; const br = ak.offsetWidth, ho = ak.offsetHeight; let x = Math.max(8, Math.min(buehne.w - br - 8, q.x - br / 2)), y = q.y + 6; if (y + ho > buehne.h - 86) y = buehne.zuSchirm(0, n.y - n.r * 1.9).y - ho; ak.style.transform = `translate(${x}px,${y}px)`; const T = $('bauturm'); T.hidden = p == null; if (p != null) { T.disabled = n.z < p + 1; const s = n.turm ? 'Turm +1' : 'Pilzturm'; if (T.dataset.s !== s + p) { T.dataset.s = s + p; T.innerHTML = `${s} <b>${p}</b>`; } } $('kappen').hidden = !w.some(i => g.n[i].vorrat != null); $('opfern').disabled = !w.some(i => g.n[i].z >= REGEL.opfer + 1); $('eilbrut').disabled = g.volk[1].essenz < REGEL.eilbrut; ak.querySelectorAll('[data-art]').forEach(b => { const alle = w.every(i => g.n[i].art === b.dataset.art); b.setAttribute('aria-pressed', alle); b.disabled = !alle && !w.some(i => g.n[i].z >= REGEL.umbrut + 1); }); } else ak.hidden = true;
  }

  function ereignisse() {
    const demo = modus === 'titel'; for (const e of g.ev) {
      buehne.ereignis(e); if (demo) continue; const n = e.n != null ? g.n[e.n] : null;
      if (e.k === 'los' && e.o === 1) ton.spiel('los'); if (e.k === 'treffer') ton.spiel('treffer', 0.06); if (e.k === 'schuss') ton.spiel('schuss', 0.09); if (e.k === 'turm' && e.o === 1) ton.spiel('turm');
      if (e.k === 'erobert') { if (e.o === 1) ton.spiel('gewonnen'); else if (e.alt === 1) { ton.spiel('verloren'); wahl.delete(e.n); if (zug) zug.von = zug.von.filter(i => i !== e.n); } }
      if (e.k === 'mut' && e.o === 1) { ton.spiel('mut'); meldung('Angriff abgewehrt! Dieses Nest kämpft 10 Sekunden lang 25 % stärker.'); }
      if (e.k === 'zucker') { ton.spiel('zucker'); meldung('Ein Zuckerwürfel ist gelandet.'); } if (e.k === 'strasse' && e.o === 1) ton.spiel('strasse'); if (e.k === 'gekappt') meldung('Eine Nachschubstrasse pausiert, weil der Weg versperrt ist. Sie läuft von selbst weiter.');
      if (e.k === 'umbrut' && e.o === 1) ton.spiel('strasse'); if (e.k === 'opfer' && e.o === 1) ton.spiel('mut'); if (e.k === 'eilbrut' && e.o === 1) ton.spiel('gewonnen');
      if (e.k === 'raserei') { if (e.o === 1) { ton.spiel('krone'); ansage('Raserei!', '12 Sekunden schneller und stärker'); } else meldung(`${FARBE[e.o].name} ist in Raserei!`); }
      if (e.k === 'gift') { ton.spiel('turm'); if (n.o === 1) meldung(`${FARBE[e.o].name} vergiftet eines deiner Nester!`); }
      if (e.k === 'gelernt' && e.o > 1) meldung(`${FARBE[e.o].name} lernt: ${BAUM[e.was].name}.`);
      if (e.k === 'vogel') { ton.spiel('nein'); meldung(n.o === 1 ? 'Die Meise hat dein vollstes Nest im Blick! Schick die Käfer weg.' : `Die Meise hat es auf ${FARBE[n.o].name} abgesehen.`); } if (e.k === 'pick') { ton.spiel('donner'); if (e.o === 1 && e.z > 3) meldung(`Die Meise hat ${e.z} deiner Käfer gefressen.`); }
      if (e.k === 'ast') { ton.spiel('donner'); meldung('Ein Ast versperrt für 20 Sekunden einen Weg.'); } if (e.k === 'nebel') { ton.spiel('mut'); meldung('Nebel zieht auf. Fremde Nester zeigen keine Zahlen mehr.'); }
      if (e.k === 'wolken') { ton.spiel('donner'); meldung('Regen zieht auf. Die blauen Wege werden gleich überflutet.'); } if (e.k === 'spinnetot') { ton.spiel('krone'); meldung(e.o === 1 ? 'Die Spinne kämpft jetzt für dich! Zieh sie auf ein Ziel.' : `Die Spinne kämpft jetzt für ${FARBE[e.o].name}.`); }
      if (e.k === 'krone') { ton.spiel(e.o === 1 ? 'krone' : 'verloren'); ansage(e.o === 1 ? 'Du führst!' : `${FARBE[e.o].name} führt!`, e.o === 1 ? '20 Sekunden halten' : 'Hol dir ein Nest zurück', e.o === 1 ? '' : 'schlecht'); }
      if (e.k === 'hornisse') { ton.spiel('hornisse'); meldung(n.o === 1 ? 'Die Hornisse greift dein vollstes Nest an!' : 'Die Hornisse ist unterwegs.'); } if (e.k === 'hornissetot') { ton.spiel('sieg'); ansage('Hornisse besiegt!', 'Jetzt fehlt nur noch das Nest'); }
      if (e.k === 'aus' && e.o > 1) meldung(`${FARBE[e.o].name} ist ausgeschieden.`);
    } g.ev.length = 0;
  }
  function schluss() {
    const s = g.fertig.o === 1; ton.spiel(s ? 'sieg' : 'aus'); wahl.clear(); zug = null; let st = 0, neuP = false; if (s && modus === 'level') { st = 1 + (g.t <= g.level.zeit) + (g.stat.verloren === 0); neuP = !S.sterne[idx]; S.sterne = [...S.sterne]; S.sterne[idx] = Math.max(S.sterne[idx] || 0, st); for (let i = 0; i < idx; i++) S.sterne[i] ??= 0; sichern(); }
    $('etitel').textContent = s ? (modus === 'level' && idx === LEVEL.length - 1 ? 'Die Wiese gehört dir!' : 'Gewonnen!') : 'Diesmal nicht';
    $('etext').textContent = s ? (g.fertig.art === 'krone' ? 'Du hast 75 % der Nester 20 Sekunden lang gehalten.' : 'Du hast alle Gegner von der Karte gedrängt.') : g.volk[1].lebt ? `${FARBE[g.fertig.o].name} hat 75 % der Nester 20 Sekunden lang gehalten.` : 'Du hast kein Nest mehr. Versuch es mit einem Turm an der Front oder einer anderen Art.';
    const Z = modus === 'level' ? ziele(g.level) : [], ok = [s, s && g.t <= g.level.zeit, s && g.stat.verloren === 0]; $('esterne').innerHTML = modus === 'level' ? Z.map((z, i) => `<li class="${ok[i] ? 'ok' : ''}">${STERN(ok[i], 40)}<span>${z}</span></li>`).join('') : ''; $('esterne').hidden = modus !== 'level';
    $('ewerte').innerHTML = [['Zeit', uhr(g.t)], ['Erobert', g.stat.erobert], ['Verloren', g.stat.verloren], ['Besiegt', g.stat.besiegt]].map(([a, b]) => `<div><b>${b}</b><span>${a}</span></div>`).join('');
    $('epunkt').hidden = !neuP; const w = $('eweiter'); w.hidden = !(s && modus === 'level' && idx < LEVEL.length - 1); w.onclick = () => { klick(); vorbereitung(idx + 1); $('ende').hidden = true; }; $('enochmal').onclick = () => { klick(); starte(g.level, modus); }; $('emenu').onclick = () => { klick(); $('ende').hidden = true; if (modus === 'frei') freiseite(); else levels(); }; $('ende').hidden = false; ($('eweiter').hidden ? $('enochmal') : w).focus({ preventScroll: true });
  }

  /* ----- Steuerung ----- */
  const cv = $('feld'), nahe = p => { let b = null, m = 1e9; for (const n of g.n) { const d = Math.hypot(n.x - p.x, n.y - p.y) - n.r; if (d < Math.max(26, 20 / buehne.s) && d < m) { m = d; b = n; } } return b; };
  const aktiv = () => g && (modus === 'level' || modus === 'frei') && !pause && !baumAuf && !g.fertig;
  const spinneBei = p => g.spinnen.find(q => { const o = g.spinneOrt(q); return q.o === 1 && !q.e && Math.hypot(o.x - p.x, o.y - p.y) < Math.max(30, 22 / buehne.s); });
  function sende(von, nach, strasse) {
    let ok = 0, art = null; for (const i of von) { if (i === nach) continue; if (strasse) { const r = g.strasse(i, nach, 1); if (r) { ok++; if (art !== true) art = r; } } else ok += g.anteil(i, nach, anteil, 1); }
    if (!ok) { ton.spiel('nein'); const kein = von.every(i => i !== nach && !g.route(i, nach, 1)); meldung(kein ? 'Kein freier Weg. Erobere zuerst das Nest dazwischen.' : 'Hier sind gerade zu wenig Käfer.'); } else { geschickt = true; if (strasse) { if (art === 'schon') { ton.spiel('klick'); meldung('Diese Strasse steht schon. Auflösen: Nest antippen.'); } else meldung('Nachschubstrasse steht. Neue Käfer laufen ab jetzt von selbst.'); } }
    return ok;
  }
  cv.addEventListener('contextmenu', e => e.preventDefault());
  cv.addEventListener('pointerdown', e => { ton.start(); if (!aktiv() || zeiger != null) return; const p = buehne.zuWelt(e.offsetX, e.offsetY), sp = spinneBei(p), n = sp ? g.n[sp.ort] : nahe(p); if (zielen) { const z = nahe(p); zielen = false; if (z && z.o !== 1) { if (!g.zauber('gift', 1, z.i)) ton.spiel('nein'); } return; } zeiger = e.pointerId; try { cv.setPointerCapture(e.pointerId); } catch (x) { } const re = e.button === 2; zug = null; kasten = null; cv.start = { p, n, sp, x: e.offsetX, y: e.offsetY, re, um: e.shiftKey }; });
  cv.addEventListener('pointermove', e => {
    if (!aktiv()) return; const p = buehne.zuWelt(e.offsetX, e.offsetY), n = nahe(p); ueber = n ? n.i : null; cv.style.cursor = n ? 'pointer' : 'default'; const s = cv.start; if (e.pointerId !== zeiger || !s) return;
    if (!zug && !kasten && Math.hypot(e.offsetX - s.x, e.offsetY - s.y) > 9) { if (s.n && s.n.o === 1) { const v = wahl.has(s.n.i) ? [...wahl].filter(i => g.n[i].o === 1) : [s.n.i]; if (!wahl.has(s.n.i)) wahl.clear(); zug = { von: s.sp ? [s.n.i] : v, sp: s.sp, x: p.x, y: p.y, nach: null, halt: 0, re: s.re }; } else if (!s.n) kasten = { x: p.x, y: p.y, w: 0, h: 0 }; }
    if (zug) { zug.x = p.x; zug.y = p.y; const z = n ? n.i : null; if (z !== zug.nach) { zug.nach = z; zug.halt = 0; zug.fest = false; } }
    if (kasten) { kasten = { x: Math.min(p.x, s.p.x), y: Math.min(p.y, s.p.y), w: Math.abs(p.x - s.p.x), h: Math.abs(p.y - s.p.y) }; }
  });
  const hoch = e => {
    if (e.pointerId !== zeiger) return; zeiger = null; const s = cv.start; cv.start = null; if (!aktiv() || !s) { zug = kasten = null; return; }
    if (zug) { if (zug.sp) { if (zug.nach != null && zug.nach !== zug.sp.ort) { if (g.schickeSpinne(zug.sp, zug.nach, 1)) meldung('Die Spinne ist unterwegs.'); else { ton.spiel('nein'); meldung('Kein freier Weg für die Spinne.'); } } } else if (zug.nach != null && !zug.fest && !(zug.von.length === 1 && zug.von[0] === zug.nach)) { sende(zug.von, zug.nach, zug.re || s.um); } zug = null; return; }
    if (kasten) { wahl.clear(); for (const n of g.n) if (n.o === 1 && n.x > kasten.x - n.r * 0.5 && n.x < kasten.x + kasten.w + n.r * 0.5 && n.y > kasten.y - n.r * 0.5 && n.y < kasten.y + kasten.h + n.r * 0.5) wahl.add(n.i); kasten = null; if (wahl.size) ton.spiel('klick'); return; }
    const n = s.n; if (!n) { wahl.clear(); return; } const jetzt = performance.now();
    if (n.o === 1) { if (cv.dop && cv.dop.i === n.i && jetzt - cv.dop.t < 330) { alleWaehlen(); cv.dop = null; return; } cv.dop = { i: n.i, t: jetzt }; ton.spiel('klick'); if (s.um) { wahl.has(n.i) ? wahl.delete(n.i) : wahl.add(n.i); } else { const nur = wahl.size === 1 && wahl.has(n.i); wahl.clear(); if (!nur) wahl.add(n.i); } }
    else if (wahl.size) { sende([...wahl], n.i, false); }
  };
  cv.addEventListener('pointerup', hoch); cv.addEventListener('pointercancel', e => { if (e.pointerId === zeiger) { zeiger = null; zug = kasten = null; cv.start = null; } }); cv.addEventListener('pointerleave', () => { if (zeiger == null) ueber = null; });
  const alleWaehlen = () => { wahl.clear(); g.n.forEach(n => n.o === 1 && wahl.add(n.i)); ton.spiel('klick'); };
  const setAnteil = f => { anteil = f; document.querySelectorAll('#anteil button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.f === f)); };
  cv.addEventListener('wheel', e => { if (!aktiv()) return; e.preventDefault(); const l = [0.25, 0.5, 0.75, 1], i = l.indexOf(anteil) + (e.deltaY < 0 ? 1 : -1); if (l[i]) setAnteil(l[i]); }, { passive: false });
  document.querySelectorAll('#anteil button').forEach(b => b.onclick = () => { klick(); setAnteil(+b.dataset.f); });
  $('alle').onclick = () => aktiv() && alleWaehlen(); $('bauturm').onclick = () => { const i = [...wahl][0]; if (i != null && !g.baueTurm(i, 1)) ton.spiel('nein'); }; $('kappen').onclick = () => { for (const i of wahl) g.n[i].vorrat = null; ton.spiel('klick'); };
  $('opfern').onclick = () => { let z = 0; for (const i of wahl) if (g.opfere(i, 1)) z++; if (z) meldung(`${z * REGEL.opfer} Käfer geopfert, ${z * REGEL.opfer} Essenz erhalten.`); else ton.spiel('nein'); };
  $('eilbrut').onclick = () => { const i = [...wahl][0]; if (i == null || !g.zauber('eilbrut', 1, i)) ton.spiel('nein'); };
  document.querySelectorAll('#aktion [data-art]').forEach(b => { b.onclick = () => { let z = 0; for (const i of wahl) if (g.umbrueten(i, b.dataset.art, 1)) z++; if (z) meldung(`${ARTEN[b.dataset.art].name}: stark gegen ${ARTEN[ARTEN[b.dataset.art].gut].name}.`); else ton.spiel('klick'); }; });
  $('raserei').onclick = () => { if (aktiv() && !g.zauber('raserei', 1)) ton.spiel('nein'); };
  $('gift').onclick = () => { if (!aktiv()) return; zielen = !zielen; ton.spiel('klick'); if (zielen) meldung('Tippe ein fremdes Nest an. Es verliert 40 % seiner Käfer.'); };
  const baumBau = () => { const v = g.volk[1]; $('bessenz').textContent = Math.floor(v.essenz); const knopf = k => { const q = BAUM[k], hat = v.baum[k], zu = q.oder && v.baum[q.oder], kann = g.kannLernen(1, k); return `<button data-k="${k}" class="ast ${hat ? 'hat' : zu ? 'zu' : ''}" ${hat || !kann || v.essenz < q.preis ? 'disabled' : ''}><b>${q.name}</b><span>${q.text}</span><i>${hat ? 'Gelernt' : zu ? 'Andere Wahl getroffen' : kann ? q.preis + ' Essenz' : 'Zuerst die Stufe davor'}</i></button>`; }; $('baumfeld').innerHTML = ['a', 'b', 'c'].map(z => `<div><h3>${BAUM[z + 1].z}</h3>${knopf(z + 1)}<div class="oder">${knopf(z + '2a')}${knopf(z + '2b')}</div>${knopf(z + 3)}</div>`).join(''); $('baumfeld').querySelectorAll('button').forEach(b => b.onclick = () => { if (g.lerne(1, b.dataset.k)) { ton.spiel('gewonnen'); baumBau(); } else ton.spiel('nein'); }); };
  const setBaum = a => { if (a && !aktiv()) return; baumAuf = a; if (!g || g.fertig) baumAuf = false; $('baum').hidden = !baumAuf; if (baumAuf) { baumBau(); $('baumzu').focus({ preventScroll: true }); } }; $('baumknopf').onclick = () => { klick(); setBaum(true); }; $('baumzu').onclick = () => { klick(); setBaum(false); };
  const setPause = a => { if (!g || g.fertig || (modus !== 'level' && modus !== 'frei')) return; pause = a; $('pause').hidden = !a; if (a) $('pweiter').focus({ preventScroll: true }); };
  const setTempo = () => { tempo = tempo === 1 ? 2 : 1; $('tempo').textContent = tempo + '×'; $('tempo').setAttribute('aria-pressed', tempo === 2); };
  $('tempo').onclick = () => { klick(); setTempo(); }; $('pauseknopf').onclick = () => { klick(); setPause(true); }; $('pweiter').onclick = () => { klick(); setPause(false); }; $('pneu').onclick = () => { klick(); starte(g.level, modus); }; $('pmenu').onclick = () => { klick(); $('pause').hidden = true; const m = modus; baumAuf = false; titel(); if (m === 'frei') freiseite(); else levels(); };
  const tonKnoepfe = () => { document.querySelectorAll('[data-ton]').forEach(b => { b.textContent = S.ton ? 'Geräusche an' : 'Geräusche aus'; b.setAttribute('aria-pressed', S.ton); }); document.querySelectorAll('[data-musik]').forEach(b => { b.textContent = S.musik ? 'Musik an' : 'Musik aus'; b.setAttribute('aria-pressed', S.musik); }); };
  document.querySelectorAll('[data-ton]').forEach(b => b.onclick = () => { S.ton = ton.an = !S.ton; sichern(); tonKnoepfe(); klick(); }); document.querySelectorAll('[data-musik]').forEach(b => b.onclick = () => { ton.start(); S.musik = !S.musik; ton.setMusik(S.musik); sichern(); tonKnoepfe(); klick(); }); tonKnoepfe();
  $('tippok').onclick = () => { klick(); tippI++; tipp(); };
  $('zulevels').onclick = () => { klick(); levels(); }; $('zufrei').onclick = () => { klick(); freiseite(); }; $('zuhilfe').onclick = () => { klick(); zeige('hilfe'); }; document.querySelectorAll('[data-heim]').forEach(b => b.onclick = () => { klick(); titel(); }); $('bzurueck').onclick = () => { klick(); if (!buehne.demo) titel(); levels(); };
  addEventListener('keydown', e => { if (e.target.matches?.('input')) return; const k = e.key.toLowerCase(); if (modus !== 'level' && modus !== 'frei' || !g || g.fertig || document.body.dataset.ort !== 'spiel') return; if (baumAuf) { if (k === 'escape' || k === 'e') setBaum(false); return; } if (k === 'e') { setBaum(true); return; } if (k === ' ' || k === 'escape' || k === 'p') { e.preventDefault(); setPause(!pause); return; } if (pause) return; if ('1234'.includes(k)) setAnteil([0.25, 0.5, 0.75, 1][+k - 1]); if (k === 'a' && !e.ctrlKey && !e.metaKey) alleWaehlen(); if (k === 'f') setTempo(); if (k === 'r') $('raserei').onclick(); if (k === 'g') $('gift').onclick(); if (k === 'o') $('opfern').onclick(); if (k === 't') wahl.forEach(i => g.baueTurm(i, 1)); });
  addEventListener('blur', () => { if (aktiv()) setPause(true); }); document.addEventListener('visibilitychange', () => { if (document.hidden && aktiv()) setPause(true); });
  let rT; new ResizeObserver(() => { clearTimeout(rT); rT = setTimeout(() => buehne.passe(), 60); }).observe(cv);

  /* ----- Takt ----- */
  function bild(t) {
    requestAnimationFrame(bild); const dt = Math.min(0.05, (t - letzt) / 1000 || 0); letzt = t; if (!g || (modus !== 'titel' && !$('ende').hidden && pause)) return;
    const laeuft = !pause && !baumAuf; if (laeuft) { rest += dt * tempo; let k = 0; while (rest > 1 / 60 && k++ < 8) { g.schritt(1 / 60); rest -= 1 / 60; if (modus === 'titel') { g.demoT -= 1 / 60; if (g.demoT < 0 && g.volk[1].lebt) { denke(g, 1); g.demoT = 1.6; } } } if (k > 8) rest = 0; }
    ereignisse(); if (zug) { zug.von = zug.von.filter(i => g.n[i].o === 1); if (!zug.von.length) zug = null; else if (laeuft && !zug.sp && zug.nach != null && !zug.fest && !(zug.von.length === 1 && zug.von[0] === zug.nach)) { zug.halt += dt / 0.75; if (zug.halt >= 1) { zug.fest = true; zug.halt = 0; sende(zug.von, zug.nach, true); } } } for (const i of wahl) if (g.n[i].o !== 1) wahl.delete(i);
    const f = modus === 'level' && idx === 0 && !geschickt && g.t > 1 ? { von: 0, nach: 1 } : null; buehne.zeichne(laeuft ? dt : 0, { wahl, ueber, zug: zug && !zug.fest ? zug : null, kasten, finger: f });
    if (modus !== 'titel') { if (Math.floor(t / 100) !== Math.floor((t - dt * 1000) / 100) || wahl.size) hud(); if (laeuft && !$('tipp').hidden) { tippT += dt; if (tippT > (tippI === 0 && idx === 0 && modus === 'level' ? (geschickt ? 2 : 90) : 11)) { tippI++; tipp(); } } if (g.fertig && $('ende').hidden) { endeT += dt; if (endeT > 1.3) { endeT = -1e9; schluss(); } } } else if (g.fertig) { titelNeu(); }
  }
  function titelNeu() { if (document.body.dataset.ort === 'titel') titel(); else { g = new Spiel(zufallskarte(Math.floor(Math.random() * 999), 3), { art: 'wanze' }); g.demoT = 1; buehne.setze(g); } }
  document.querySelectorAll('#aktion canvas').forEach(c => portrait(c, c.dataset.bild)); titel(); requestAnimationFrame(bild); document.fonts?.ready.then(() => buehne.passe());
  window.sechsbein = { get g() { return g; }, get b() { return buehne; }, starte: (i, art) => { idx = i; if (art) S.art = art; starte(LEVEL[i], 'level'); }, S };
}
