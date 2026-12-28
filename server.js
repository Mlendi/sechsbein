/* ===== Server =====
   Adresse und öffentlicher Schlüssel des Supabase-Projekts. Beide dürfen öffentlich sein, die Rechte regelt server/einrichten.sql.
   Sind sie leer, bleiben Konten und Messung ausgeschaltet, und das Spiel läuft wie bisher.
   Auf Spieleportalen und eingebettet ist beides ebenfalls aus, dort gelten die Regeln und Zahlen des Portals.
   Beim Entwickeln (localhost, Vorschau) ist beides auch aus, damit Tests nicht in die echten Zahlen kommen. Zum Testen vor dem Laden window.WWB_SERVER setzen, {} nimmt die echte Datenbank.
   Niemals den «secret» oder «service_role»-Schlüssel hier eintragen. */
const SERVER = { url: 'https://rgtuyvivktptqvqmiudl.supabase.co', key: 'sb_publishable_UqxKO6ff3Pn5RqKjxzsN_g_kRo7gYu4', ...window.WWB_SERVER };
SERVER.da = !!(SERVER.url && SERVER.key && (location.hostname === 'mlendi.github.io' || location.protocol === 'capacitor:' || window.WWB_SERVER) && !window.claude && !window.PORTAL && window.top === window && /^(https?:|capacitor:)$/.test(location.protocol));
// Ruft eine Datenbank-Funktion auf. Antwort ist immer ein Objekt, bei Problemen mit «fehler»
SERVER.ruf = async (was, daten, bleib = false) => {
  if (!SERVER.da) return { fehler: 'aus' }; const ab = new AbortController(), uhr = setTimeout(() => ab.abort(), 12000);
  try { const a = await fetch(`${SERVER.url}/rest/v1/rpc/${was}`, { method: 'POST', headers: { apikey: SERVER.key, 'Content-Type': 'application/json' }, body: JSON.stringify(daten), keepalive: bleib, signal: ab.signal }); return a.ok ? await a.json() : { fehler: 'server', nr: a.status }; }
  catch (e) { return { fehler: 'netz' }; } finally { clearTimeout(uhr); }
};
const WEBSEITE = 'https://mlendi.github.io/world-war-bug/', IN_APP = location.protocol === 'capacitor:';
// Adresse für Links, die man verschickt. In der App gibt es keine eigene, dort gilt die Webseite
const SEITE = IN_APP ? WEBSEITE : location.origin + location.pathname;
