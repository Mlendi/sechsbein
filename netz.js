/* ===== Mehrspieler =====
   Direktverbindung zwischen den Browsern (WebRTC über PeerJS). Wer eröffnet, ist Gastgeber: Dort läuft das echte Spiel.
   Gäste schicken nur Befehle und bekommen fünfmal pro Sekunde den Stand. Dazwischen rechnen sie selbst weiter, damit alles flüssig bleibt.
   Auf jedem Gerät ist das eigene Volk die Nummer 1. dreher() tauscht dafür die Nummern 1 und «ich», farbenFuer() in render.js tauscht die Farben zurück:
   So hat jede Person bei allen dieselbe Farbe. Auch die Lage der Karte ist bei allen gleich (festHoch). */
const NETZ_VERSION = 5, MAX_MENSCHEN = 4, ARTL = Object.keys(ARTEN);
const dreher = ich => o => o === 1 ? ich : o === ich ? 1 : o;
const r2 = x => Math.round(x * 100) / 100, r1 = x => Math.round(x * 10) / 10;

function schnapp(g, ev) {
  return {
    k: 'stand', t: r2(g.t), hoch: !!g.hoch, ev,
    v: g.volk.map(v => v && [v.lebt ? 1 : 0, r1(v.essenz), r1(v.rasend), r1(v.krone), v.besiegt, Object.keys(v.baum), v.stil === 'mensch' ? 1 : 0, v.beutel]),
    n: g.n.map(n => [n.o, ARTL.indexOf(n.art), r2(n.z), n.turm, n.vorrat, n.stau ? 1 : 0, n.vr || null, r1(n.mut), r1(n.gift), r2(n.giftMenge || 0), r1(n.zucker), r1(n.lad), n.auftrag.map(a => [a.z, a.r])]),
    w: g.w.filter(e => e.sperre > 0 || e.nass > 0 || e.flut || e.spinne).map(e => [e.i, r1(e.sperre), r1(e.nass), e.flut ? 1 : 0, e.spinne ? [r1(e.spinne.s), r1(e.spinne.hp), e.spinne.max] : null]),
    sp: g.spinnen.map(q => [q.id, q.o, r1(q.hp), q.max, q.e ? q.e.i : -1, r1(q.s || 0), q.d || 1, q.r || null, q.k || 0, q.ort]),
    u: g.u.map(u => [u.o, ARTL.indexOf(u.art), u.e.i, u.d, r1(u.s), u.r, u.k, r2(u.hp), u.mut ? 1 : 0, r1(u.q), r1(u.f)]),
    x: { vogel: g.vogel, nebel: r1(g.nebel), nebelVon: g.nebelVon, regen: g.regen, fertig: g.fertig }
  };
}
function uebernimm(g, s, ich) {
  const D = dreher(ich); g.t = s.t;
  s.v.forEach((q, o) => { if (!q) return; const v = g.volk[D(o)]; [, v.essenz, v.rasend, v.krone, v.besiegt] = q; v.lebt = !!q[0]; v.baum = Object.fromEntries(q[5].filter(k => BAUM[k]).map(k => [k, true])); v.ki = !q[6]; v.beutel = q[7] || 0; });
  s.n.forEach((q, i) => { const n = g.n[i]; n.o = D(q[0]); n.art = ARTL[q[1]] || null; n.z = q[2]; n.turm = q[3]; n.vorrat = q[4]; n.stau = !!q[5]; n.vr = q[6]; n.mut = q[7]; n.gift = q[8]; n.giftMenge = q[9]; n.zucker = q[10]; n.lad = q[11]; const t = n.auftrag[0]?.t || 0; n.auftrag = q[12].map(([z, r], k) => ({ z, r, t: k ? 0 : t })); });
  g.w.forEach(e => { e.sperre = e.nass = 0; e.flut = false; e.alt = e.spinne; e.spinne = null; });
  s.w.forEach(([i, sp, na, fl, q]) => { const e = g.w[i]; e.sperre = sp; e.nass = na; e.flut = !!fl; if (q) e.spinne = { s: q[0], hp: q[1], max: q[2], biss: e.alt && e.alt.hp > q[1] ? g.t : e.alt?.biss ?? -9 }; });
  const alt = new Map(g.spinnen.map(q => [q.id, q])); g.spinnen = s.sp.map(q => Object.assign(alt.get(q[0]) || { id: q[0], biss: -9 }, { o: D(q[1]), hp: q[2], max: q[3], e: q[4] < 0 ? null : g.w[q[4]], s: q[5], d: q[6], r: q[7], k: q[8], ort: q[9] }));
  g.u = s.u.map(q => ({ o: D(q[0]), art: ARTL[q[1]], e: g.w[q[2]], d: q[3], s: q[4], r: q[5], k: q[6], hp: q[7], mut: !!q[8], q: q[9], f: q[10], tot: false }));
  g.vogel = s.x.vogel; g.nebel = s.x.nebel; g.nebelVon = D(s.x.nebelVon); g.regen = s.x.regen;
  if (g.ev.length > 200) g.ev.length = 0;
  for (const e of s.ev) { for (const f of ['o', 'alt', 'von']) if (e[f] != null) e[f] = D(e[f]); if (e.x != null && s.hoch !== !!g.hoch) { const x = e.x; e.x = e.y; e.y = x; } g.ev.push(e); }
  if (s.x.fertig) g.fertig = { ...s.x.fertig, o: D(s.x.fertig.o) };
}
// Das Spiel auf dem Gerät eines Gastes: rechnet zwischen zwei Ständen weiter, entscheidet aber nichts selbst
function gastSpiel(st) {
  const D = dreher(st.du), L = { ...st.level, nester: st.level.nester.map(n => { const q = [...n]; q[3] = D(q[3]); return q; }) }, volk = []; st.volk.forEach((v, i) => { volk[D(i + 1) - 1] = v; });
  const g = new Spiel(L, { volk, seed: st.seed, stufe: 'normal' }); g.volk.forEach(v => { if (v) v.stil = 'mensch'; });
  g.festHoch = !!st.hoch; g.zuckerT = g.vogelT = g.astT = g.nebelT = g.regenT = 1e9; g.melde = () => { }; g.siegpruefung = dt => { g.volk.forEach(v => { if (v?.krone > 0) v.krone += dt; }); };
  return g;
}

class Netz {
  // melde(was, daten): 'raum', 'start', 'stand', 'weg', 'fehler', 'info'
  constructor(melde) { this.melde = melde; this.gaeste = new Map(); this.host = false; this.gast = false; this.ms = 0; this.raum = []; }
  static geht() { return typeof RTCPeerConnection !== 'undefined' && !/claude/.test(location.hostname) && !window.claude; }
  static laden() { return window.Peer ? Promise.resolve() : new Promise((ja, nein) => { const s = document.createElement('script'); s.src = 'peerjs.min.js'; s.onload = ja; s.onerror = nein; document.head.append(s); }); }
  static code() { const A = 'abcdefghjkmnpqrstuvwxyz23456789', z = crypto.getRandomValues(new Uint8Array(6)); return [...z].map(x => A[x % A.length]).join(''); }
  static name(x) { return String(x ?? '').replace(/\s+/g, ' ').trim().slice(0, 14) || spr('Gast'); }
  peer(id) { const o = window.SECHSBEIN_PEER || {}; return id ? new Peer(id, o) : new Peer(o); }
  fehler(e) {
    const T = { 'peer-unavailable': spr('Gerade ist niemand da. Bitte die Person, die dir den Link geschickt hat, ihr Spiel zu öffnen, und versuch es dann nochmals.'), 'browser-incompatible': spr('Dieser Browser kann keine Direktverbindung aufbauen. Versuch es mit Chrome, Safari oder Firefox.'), network: spr('Keine Verbindung zum Vermittlungsdienst. Prüfe dein Internet und versuch es nochmals.'), 'server-error': spr('Der Vermittlungsdienst antwortet gerade nicht. Versuch es in ein paar Minuten nochmals.'), webrtc: spr('Die Direktverbindung hat nicht geklappt. Oft hilft ein anderes WLAN oder der Handy-Hotspot.') };
    this.melde('fehler', T[e?.type] || spr('Die Verbindung hat nicht geklappt. Versuch es nochmals.'));
  }
  /* ----- Gastgeber ----- */
  async eroeffne(ich) {
    this.host = true; this.ich = ich; try { await Netz.laden(); } catch (e) { return this.fehler(e); }
    let erster = this.wunsch; const neu = () => { this.codeText = erster || Netz.code(); erster = null; const p = this.p = this.peer('sechsbein-' + this.codeText); p.on('open', () => { this.bereit = true; this.raumSenden(); }); p.on('connection', c => this.neuerGast(c)); p.on('disconnected', () => { if (!this.zu) setTimeout(() => { try { p.reconnect(); } catch (e) { } }, 1500); }); p.on('error', e => { if (e.type === 'unavailable-id') { p.destroy(); neu(); } else if (!this.bereit) this.fehler(e); }); }; neu();
    this.wache = setInterval(() => { const t = Date.now(); for (const q of this.gaeste.values()) if (t - q.zuletzt > 15000) this.gastWeg(q); }, 3000);
  }
  neuerGast(c) {
    const q = { c, zuletzt: Date.now(), zahl: 0, takt: 0 };
    c.on('data', m => {
      if (!m || typeof m !== 'object') return; q.zuletzt = Date.now();
      if (m.k === 'hallo' && !this.gaeste.has(c.peer)) {
        const nein = m.v !== NETZ_VERSION ? 'Ihr habt verschiedene Versionen. Ladet beide die Seite neu.' : this.gaeste.size >= MAX_MENSCHEN - 1 ? 'Dieses Spiel ist schon voll.' : null;
        if (nein) { c.send({ k: 'nein', text: nein }); setTimeout(() => c.close(), 600); return; }
        q.name = Netz.name(m.name); q.hoch = !!m.hoch; q.pt = m.pt; q.art = Object.hasOwn(ARTEN, m.art) ? m.art : 'ameise'; q.skin = skinOk(m.skin); this.gaeste.set(c.peer, q); this.raumSenden(); this.melde('info', this.nachruecken(q) ? spr`${q.name} spielt jetzt mit!` : this.laeuft ? spr`${q.name} wartet auf die nächste Partie.` : spr`${q.name} ist da.`);
      } else if (!this.gaeste.has(c.peer)) return;
      else if (m.k === 'ich') { q.name = Netz.name(m.name); q.hoch = !!m.hoch; q.skin = skinOk(m.skin); if (Object.hasOwn(ARTEN, m.art)) q.art = m.art; this.raumSenden(); }
      else if (m.k === 'ping') c.send({ k: 'pong', t: m.t });
      else if (m.k === 'b' && this.g && q.o) { const t = Date.now(); if (t - q.takt > 1000) { q.takt = t; q.zahl = 0; } if (++q.zahl <= 60) try { this.g.befehl(q.o, String(m.w), m.a); } catch (e) { } }
    });
    c.on('close', () => this.gastWeg(q)); c.on('error', () => this.gastWeg(q));
  }
  // Kommt jemand während der Partie dazu, übernimmt die Person ein KI-Volk, am liebsten das eigene von vorher. Sonst ist sie in der nächsten Partie dabei
  nachruecken(q) {
    if (!this.laeuft || !this.g || this.g.fertig) return false; const g = this.g, frei = g.volk.map((v, o) => o).filter(o => o > 1 && g.volk[o].lebt && g.volk[o].stil !== 'mensch' && (this.start.art !== 'team' || g.volk[o].team === 1)), o = frei.find(x => g.volk[x].name === q.name) ?? frei[0]; if (!o) return false;
    q.o = o; g.volk[o].stil = 'mensch'; g.volk[o].name = q.name; g.volk[o].skin = q.skin; const volk = this.start.volk.map((v, i) => ({ ...v, name: g.volk[i + 1].name, skin: g.volk[i + 1].skin })); q.c.send({ k: 'start', du: o, level: this.start.level, volk, seed: this.start.seed, hoch: this.start.hoch }); this.alle({ k: 'name', o, name: q.name, skin: q.skin }); return true;
  }
  gastWeg(q) {
    if (q.weg || !this.gaeste.has(q.c.peer)) return; q.weg = true; this.gaeste.delete(q.c.peer); try { q.c.close(); } catch (e) { }
    if (this.g && q.o && !this.g.fertig) { const v = this.g.volk[q.o]; v.stil = 'normal'; v.denk = 0.5; this.melde('info', spr`${q.name} ist weg. Die KI spielt weiter.`); } else this.melde('info', spr`${q.name} ist weg.`); this.raumSenden();
  }
  leute() { return [{ name: this.ich.name, art: this.ich.art, skin: this.ich.skin, pt: this.ich.pt }, ...[...this.gaeste.values()].map(q => ({ name: q.name, art: q.art, skin: q.skin, pt: q.pt }))]; }
  // Spielt jemand am hochkant gehaltenen Handy, bekommen alle die Karte hochkant
  hochkant() { return !!this.ich.hoch || [...this.gaeste.values()].some(q => q.hoch); }
  raumSenden() { this.raum = this.leute(); this.hoch = this.hochkant(); this.platz = 1; let i = 2; for (const q of this.gaeste.values()) { const du = i++; if (q.c.open) try { q.c.send({ k: 'raum', leute: this.raum, hoch: this.hoch, du, laeuft: !!this.laeuft && !q.o }); } catch (e) { } } this.melde('raum', this.raum); }
  alle(m) { for (const q of this.gaeste.values()) if (q.c.open) try { q.c.send(m); } catch (e) { } }
  // regeln: {art:'gegen'|'team', ki, stufe, gross, wild}
  starte(regeln) {
    const M = this.leute(), ki = Math.min(6 - M.length, regeln.ki), k = M.length + ki, seed = 1 + Math.floor(Math.random() * 99999), team = regeln.art === 'team', st = ['normal', 'stuermer', 'baumeister', 'sammler'];
    const volk = M.map((m, i) => ({ art: m.art, stil: 'mensch', name: m.name, skin: m.skin, team: team ? 1 : i + 1 })); for (let i = 0; i < ki; i++) volk.push({ art: ARTL[Math.floor(Math.random() * 3)], stil: st[(i + seed) % 4], name: ki > 1 ? spr`KI ${i + 1}` : spr('KI'), team: team ? 2 : M.length + i + 1 });
    const level = zufallskarte(seed, k - 1, regeln.gross, regeln.wild); level.tipps = []; level.name = team ? spr('Zusammen gegen die KI') : spr('Gegeneinander');
    const hoch = this.hochkant(); let o = 2; for (const q of this.gaeste.values()) { q.o = o++; if (q.c.open) q.c.send({ k: 'start', du: q.o, level, volk, seed, hoch }); }
    this.start = { level: JSON.parse(JSON.stringify(level)), volk, seed, hoch, art: regeln.art };
    this.g = new Spiel(level, { volk, seed, stufe: regeln.stufe }); this.g.festHoch = hoch; this.laeuft = true; this.ev = []; this.sendT = 0; this.melde('start', { g: this.g, level });
  }
  // Jeder Schritt beim Gastgeber: Ereignisse sammeln, alle 200 ms den Stand verschicken
  sammle(e) { if (this.host && this.g && this.ev.length < 400) { const q = { ...e }; if (q.x != null) { q.x = Math.round(q.x); q.y = Math.round(q.y); } this.ev.push(q); } }
  takt(dt) { if (!this.host || !this.g || !this.laeuft) return; this.sendT -= dt; if (this.sendT > 0 && !this.g.fertig) return; this.sendT = 0.2; this.alle(schnapp(this.g, this.ev)); this.ev = []; if (this.g.fertig) { this.laeuft = false; for (const q of this.gaeste.values()) q.o = 0; this.raumSenden(); } }
  /* ----- Gast ----- */
  async tritt(code, ich) {
    this.gast = true; this.ich = ich; this.codeText = code; try { await Netz.laden(); } catch (e) { return this.fehler(e); }
    const p = this.p = this.peer(); p.on('error', e => { if (!this.offen) this.fehler(e); });
    p.on('open', () => {
      const c = this.c = p.connect('sechsbein-' + code, { reliable: true }), zuSpaet = setTimeout(() => { if (!this.offen && !this.zu) this.fehler({ type: 'webrtc' }); }, 20000);
      c.on('open', () => { clearTimeout(zuSpaet); this.offen = true; this.zuletzt = Date.now(); c.send({ k: 'hallo', v: NETZ_VERSION, ...this.ich }); this.wache = setInterval(() => { this.sende({ k: 'ping', t: Date.now() }); const s = Date.now() - this.zuletzt; if (s > 15000) this.hostWeg(); }, 2000); });
      c.on('data', m => {
        if (!m || typeof m !== 'object') return; this.zuletzt = Date.now();
        if (m.k === 'raum') { this.wartet = !!m.laeuft; this.hoch = !!m.hoch; this.platz = m.du | 0; this.raum = m.leute.slice(0, 6).map(q => ({ name: Netz.name(q.name), art: Object.hasOwn(ARTEN, q.art) ? q.art : 'ameise', skin: skinOk(q.skin), pt: q.pt })); this.melde('raum', this.raum); }
        else if (m.k === 'nein') { this.zu = true; this.melde('fehler', spr(String(m.text).slice(0, 200))); }
        else if (m.k === 'name' && this.g) { const v = this.g.volk[dreher(this.du)(m.o | 0)]; if (v) { v.name = Netz.name(m.name); v.skin = skinOk(m.skin); } }
        else if (m.k === 'pong') this.ms = Math.round(this.ms ? this.ms * 0.6 + (Date.now() - m.t) * 0.4 : Date.now() - m.t);
        else if (m.k === 'start') { m.volk.forEach(v => { v.name = Netz.name(v.name); v.skin = skinOk(v.skin); }); this.du = m.du; this.g = gastSpiel(m); this.melde('start', { g: this.g, level: this.g.level }); }
        else if (m.k === 'stand' && this.g && !this.g.fertig) { uebernimm(this.g, m, this.du); const vor = Math.min(12, Math.round(this.ms / 2 / 1000 * 60)); for (let i = 0; i < vor && !this.g.fertig; i++) this.g.schritt(1 / 60); }
      });
      c.on('close', () => this.hostWeg()); c.on('error', () => this.hostWeg());
    });
  }
  hostWeg() { if (this.zu) return; this.schliesse(); this.melde('weg', spr('Die Verbindung zum Gastgeber ist weg.')); }
  sende(m) { if (this.c?.open) try { this.c.send(m); } catch (e) { } }
  aendere(ich) { this.ich = ich; if (this.host) this.raumSenden(); else this.sende({ k: 'ich', ...ich }); }
  schliesse() { this.zu = true; clearInterval(this.wache); try { this.p?.destroy(); } catch (e) { } this.g = null; }
}
if (typeof module !== 'undefined') module.exports = { schnapp, uebernimm, gastSpiel, dreher };
