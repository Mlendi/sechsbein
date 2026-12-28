// Baut die Portalversion (CrazyGames) aus dem normalen Spiel. Kein zweiter Code: Alles wird aus den Dateien im Hauptordner erzeugt.
//   node portal/bauen.js          schreibt nach portal/dist/
//   node portal/bauen.js <Ordner>  schreibt an einen anderen Ort
// Unterschiede zur eigenen Webseite: kein Mehrspieler, keine Links nach aussen, keine installierbare App. Das macht portal.css und portal.js.
// Fehlt eine erwartete Stelle, bricht der Bau ab. Dann hat sich das Spiel geändert, und die Regel unten muss angepasst werden.
const fs = require('fs'), path = require('path'), W = path.join(__dirname, '..'), Z = path.resolve(process.argv[2] || path.join(__dirname, 'dist'));
const lies = f => fs.readFileSync(path.join(W, f), 'utf8'), schreib = (f, t) => { fs.mkdirSync(path.dirname(path.join(Z, f)), { recursive: true }); fs.writeFileSync(path.join(Z, f), t); };
const ersetze = (t, was, durch, name) => { const n = typeof was === 'string' ? t.split(was).length - 1 : (t.match(was) || []).length; if (n < 1) throw Error('Portalbau: Stelle nicht gefunden: ' + name); return typeof was === 'string' ? t.split(was).join(durch) : t.replace(was, durch); };
if (fs.existsSync(Z)) { if (!fs.existsSync(path.join(Z, '.portalbau'))) { if (fs.readdirSync(Z).length) throw Error(`${Z} ist nicht leer und stammt nicht von diesem Skript`); } else fs.rmSync(Z, { recursive: true }); }
fs.mkdirSync(Z, { recursive: true });

let h = lies('index.html');
h = ersetze(h, /<meta (?:name="claude:search"|property="og:[^"]*"|name="twitter:card"|name="apple-mobile-web-app-title"|name="mobile-web-app-capable"|name="theme-color")[^>]*>\n?/g, '', 'Meta-Angaben');
h = ersetze(h, /<link rel="(?:manifest|apple-touch-icon)"[^>]*>/g, '', 'App-Verweise');
h = ersetze(h, /<a [^>]*href="https:\/\/mlendi\.github\.io[^>]*>[^<]*<\/a>/g, '', 'Link zur eigenen Seite');
h = ersetze(h, /\?v=\d+(?="><\/script>)/g, '', 'Versionsnummern');
h = ersetze(h, '</head>', '<link rel="stylesheet" href="portal.css"><script src="portal.js"></script>\n</head>', 'Kopfende');
const SKRIPTE = [...h.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]).filter(f => f !== 'portal.js'), STILE = [...h.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)].map(m => m[1]).filter(f => f !== 'portal.css');
if (!SKRIPTE.includes('ui.js')) throw Error('Portalbau: ui.js fehlt in index.html');
schreib('index.html', h);
for (const f of [...SKRIPTE, ...STILE]) {
  let t = lies(f);
  if (f === 'ui.js') t = ersetze(t, /const alsWebseite = [^;]+;/, 'const alsWebseite = false;', 'installierbare App');
  schreib(f, t);
}
for (const f of ['portal.css', 'portal.js']) fs.copyFileSync(path.join(__dirname, f), path.join(Z, f));
for (const f of ['app/grandstander.woff2', 'app/nunito.woff2', 'app/favicon.png']) { fs.mkdirSync(path.join(Z, 'app'), { recursive: true }); fs.copyFileSync(path.join(W, f), path.join(Z, f)); }
// Schriften stehen unter der SIL Open Font License, der Lizenztext muss mitreisen
schreib('LICENSES.txt', lies('LIZENZEN.md'));
schreib('.portalbau', 'Erzeugt von portal/bauen.js. Nicht von Hand ändern.\n');

const alle = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? alle(path.join(d, e.name)) : [path.join(d, e.name)]), L = alle(Z).filter(f => !f.endsWith('.portalbau'));
console.log(`Portalversion: ${L.length} Dateien, ${(L.reduce((a, f) => a + fs.statSync(f).size, 0) / 1024).toFixed(0)} KB in ${Z}`);
