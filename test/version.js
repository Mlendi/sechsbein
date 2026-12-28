// node test/version.js      prüft, ob index.html und sw.js dieselbe Version haben
// node test/version.js neu  erhöht sie an beiden Orten um 1 (vor jedem Push auf main)
const fs = require('fs'), d = __dirname + '/../', h = fs.readFileSync(d + 'index.html', 'utf8'), s = fs.readFileSync(d + 'sw.js', 'utf8'), a = [...new Set([...h.matchAll(/\?v=(\d+)"><\/script>/g)].map(m => +m[1]))], b = +s.match(/VERSION = (\d+)/)[1];
if (process.argv[2] === 'neu') { const n = Math.max(...a, b) + 1; fs.writeFileSync(d + 'index.html', h.replace(/\?v=\d+"><\/script>/g, `?v=${n}"></script>`)); fs.writeFileSync(d + 'sw.js', s.replace(/VERSION = \d+/, 'VERSION = ' + n)); console.log('Neue Version', n); }
else { const ok = a.length === 1 && a[0] === b; console.log(ok ? `ok  Version ${b}` : `FEHLER index.html ${a}, sw.js ${b}`); process.exit(ok ? 0 : 1); }
