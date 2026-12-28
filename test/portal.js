// Baut die Portalversion in einen Wegwerfordner und prüft, ob sie den Regeln von CrazyGames entspricht (Grösse, Pfade, keine Aussenlinks)
const fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process');
const Z = fs.mkdtempSync(path.join(os.tmpdir(), 'wwb-portal-')); let gut = true; const pruefe = (n, ok, z = '') => { console.log((ok ? 'ok  ' : 'FEHLER ') + n + (z ? ': ' + z : '')); gut &&= !!ok; };
try {
  console.log(execFileSync('node', [path.join(__dirname, '../portal/bauen.js'), Z]).toString().trim());
  const alle = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? alle(path.join(d, e.name)) : [path.join(d, e.name)]), L = alle(Z), mb = L.reduce((a, f) => a + fs.statSync(f).size, 0) / 1048576, h = fs.readFileSync(path.join(Z, 'index.html'), 'utf8');
  pruefe('unter 20 MB', mb < 20, mb.toFixed(2) + ' MB'); pruefe('höchstens 1500 Dateien', L.length <= 1500, String(L.length));
  const ziele = [...h.matchAll(/(?:src|href)="([^"]+)"/g)].map(m => m[1]).filter(u => !u.startsWith('#')); pruefe('nur relative Pfade', ziele.every(u => !/^(https?:|\/)/.test(u)), ziele.filter(u => /^(https?:|\/)/.test(u)).join(' '));
  pruefe('alle Dateien vorhanden', ziele.every(u => fs.existsSync(path.join(Z, u))), ziele.filter(u => !fs.existsSync(path.join(Z, u))).join(' '));
  pruefe('kein Link zur eigenen Seite', !/mlendi\.github\.io/.test(h)); pruefe('kein PeerJS, kein Service Worker, kein Manifest', !L.some(f => /peerjs|sw\.js|manifest/.test(path.basename(f)))); pruefe('App-Einbau ist aus', /const alsWebseite = false;/.test(fs.readFileSync(path.join(Z, 'ui.js'), 'utf8')));
} finally { fs.rmSync(Z, { recursive: true, force: true }); }
process.exit(gut ? 0 : 1);
