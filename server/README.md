# Konten und Messung einschalten

Stand 28.12.2026: Die Schritte 1 bis 3 sind erledigt (Supabase-Projekt `world-war-bug`, Zürich). Nur der Schlüssel für die Auswertung wird erst beim Livegang erzeugt: `select wwb.schluessel_neu();`

Bis Adresse und Schlüssel in `server.js` stehen, ist beides aus, und das Spiel läuft wie vorher.

1. Bei Supabase ein Projekt anlegen, Region Zürich (`eu-central-2`).
2. Im SQL-Editor den ganzen Inhalt von `einrichten.sql` ausführen. Die letzte Zeile zeigt den Schlüssel für die Auswertung, einmal und nie wieder. Ging er verloren: `select wwb.schluessel_neu();`
   Danach `wertung.sql` (Rangliste der Konten) und `rangliste.sql` (Online-Rangliste im Endlosmodus) ausführen.
3. In den API-Einstellungen Projektadresse und **öffentlichen** Schlüssel (`publishable` oder `anon`) kopieren und in `server.js` eintragen. Nie den geheimen (`secret`, `service_role`).
4. In `datenschutz.html` die Stellen in eckigen Klammern ausfüllen.
5. Auswertung öffnen: `statistik.html`. Beispiel mit erfundenen Zahlen: `statistik.html#beispiel`.

Werbelinks mit Herkunft: `https://mlendi.github.io/world-war-bug/?q=tiktok`, pro Video zum Beispiel `?q=tiktok-2` (Kleinbuchstaben, Zahlen, Striche, höchstens 20 Zeichen).

Gratisplan: Ein Projekt schläft nach einer Woche ohne Besuch ein und hat keine Sicherungskopien. Das Spiel läuft dann ohne Konten weiter, Ereignisse warten auf dem Gerät.

Testen ohne Supabase: PostgreSQL starten, `einrichten.sql` laden, dann `node test/server-lokal.js` und im Browser vor dem Laden `window.WWB_SERVER = { url: 'http://127.0.0.1:8124', key: 'x' }` setzen.
