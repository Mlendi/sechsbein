// Nimmt Feedback aus dem Spiel an und schickt es per Mail. Läuft als Google Apps Script im Konto der Person, die die Mails bekommt.
// Einrichten: script.google.com, neues Projekt, diesen Code und feedback-mail.json (als appsscript.json) einfügen, AN ausfüllen (nur dort, nie hier im öffentlichen Repo),
// «Bereitstellen» als Web-App: ausführen als «Ich», Zugriff «Jeder». Die Adresse mit /exec am Ende kommt in FEEDBACK_ZIEL in feedback.js.
var AN = 'HIER_DEINE_MAILADRESSE';
var PRO_TAG = 80; // Google erlaubt Gmail-Konten 100 Empfänger pro Tag

function doPost(e) {
  var p = (e && e.parameter) || {}, sauber = function (k, n) { return String(p[k] || '').replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, ' ').trim().slice(0, n); }, zeile = function (k, n) { return sauber(k, n).replace(/\s+/g, ' '); };
  var note = zeile('note', 40), art = zeile('art', 40), text = sauber('text', 1000), name = zeile('name', 14), technik = zeile('technik', 500), id = zeile('id', 40);
  if (!note && !text) return antwort('leer');
  var sperre = LockService.getScriptLock(); if (!sperre.tryLock(10000)) return antwort('spaeter');
  try {
    // Dasselbe Feedback nie zweimal, zum Beispiel wenn die Antwort unterwegs verloren ging
    var lager = CacheService.getScriptCache(); if (id && lager.get('id-' + id)) return antwort('ok');
    var tag = 'tag-' + new Date().toISOString().slice(0, 10), n = Number(lager.get(tag) || 0); if (n >= PRO_TAG) return antwort('spaeter');
    MailApp.sendEmail({ to: AN, name: 'World War Bug', subject: 'World War Bug Feedback: ' + [note, art, name && 'von ' + name].filter(String).join(' · '), body: [text || '(keine Nachricht)', '', 'Bewertung: ' + (note || 'keine'), 'Thema: ' + (art || 'keines'), 'Name: ' + (name || 'nicht angegeben'), technik].join('\n') });
    lager.put(tag, String(n + 1), 21600); if (id) lager.put('id-' + id, '1', 21600); return antwort('ok');
  } catch (x) { console.error(x); return antwort('spaeter'); } finally { sperre.releaseLock(); }
}
function antwort(t) { return ContentService.createTextOutput(t).setMimeType(ContentService.MimeType.TEXT); }
// Einmal von Hand ausführen: holt die Erlaubnis zum Mailen und schickt eine Probe
function probe() { return doPost({ parameter: { note: '5/5 Super', art: 'Probe', text: 'Wenn du das liest, funktioniert der Weg vom Spiel in dein Postfach.', name: 'Test', technik: 'Probe aus dem Skript', id: 'probe-' + Date.now() } }).getContent(); }
