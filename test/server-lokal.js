// Kleiner Ersatz für Supabase zum Testen: node test/server-lokal.js [Port], braucht psql und eine Datenbank mit server/einrichten.sql, wertung.sql und rangliste.sql (PGHOST, PGPORT, PGUSER).
// Liefert auch das Spiel aus. Ruft die Funktionen wie Supabase mit der Rolle «anon» auf.
const http = require('http'), fs = require('fs'), path = require('path'), { execFile } = require('child_process'), wurzel = path.join(__dirname, '..'), port = +process.argv[2] || 8124;
const ART = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const TYP = { p_kopf: 'jsonb', p_liste: 'jsonb', p_paket: 'uuid', p_tage: 'int', p_level: 'int', p_an: 'boolean', p: 'jsonb' }, zitat = s => "'" + String(s).replace(/'/g, "''") + "'";
http.createServer((q, a) => {
  const u = new URL(q.url, 'http://x'), m = u.pathname.match(/^\/rest\/v1\/rpc\/([a-z_]+)$/); a.setHeader('Access-Control-Allow-Origin', '*'); a.setHeader('Access-Control-Allow-Headers', '*');
  if (m) { if (q.method === 'OPTIONS') { a.end(); return; } let t = ''; q.on('data', d => t += d).on('end', () => { const d = JSON.parse(t), w = Object.entries(d).filter(([k]) => /^p(_[a-z]+)?$/.test(k)).map(([k, v]) => `${k} => ${v === null ? 'null' : zitat(typeof v === 'object' ? JSON.stringify(v) : v)}::${TYP[k] || 'text'}`).join(', ');
    execFile('psql', ['-XAtq', '-v', 'ON_ERROR_STOP=1', '-c', 'set standard_conforming_strings = on', '-c', 'set role anon', '-c', `select public.${m[1]}(${w})`], (e, aus, err) => { a.statusCode = e ? 400 : 200; a.setHeader('Content-Type', 'application/json'); if (e) console.log('FEHLER', m[1], err.trim()); a.end(e ? '{"message":"fehler"}' : aus.trim()); }); }); return; }
  const f = path.join(wurzel, u.pathname === '/' ? 'index.html' : decodeURIComponent(u.pathname)); if (!f.startsWith(wurzel) || !fs.existsSync(f)) { a.statusCode = 404; a.end(); return; } a.setHeader('Content-Type', ART[path.extname(f)] || 'text/plain'); fs.createReadStream(f).pipe(a);
}).listen(port, '127.0.0.1', () => console.log('bereit', port));
