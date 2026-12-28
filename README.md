# World War Bug

Echtzeit-Strategiespiel mit Käfervölkern. Läuft ohne Build direkt im Browser, allein oder mit bis zu 4 Personen.

Spielen: https://mlendi.github.io/world-war-bug/

Direkt zum Mehrspieler: https://mlendi.github.io/world-war-bug/#mehrspieler

## Starten

`index.html` im Browser öffnen. Alternativ `python3 -m http.server` im Ordner starten und `http://localhost:8000` aufrufen.

## Aufbau

| Datei | Inhalt |
|---|---|
| `engine.js` | Spielregeln, Skilltree (`BAUM`), Gebäude (`BAUTEN`), Endlosmodus (`SEGEN`, `EXPERIMENTE`, `WELLENART`), Werte (`ARTEN`, `REGEL`), Gegner-KI (`denke`, `STUFEN`) |
| `levels.js` | 16 Level, Training (`TRAINING`), Sternziele (`ZIEL`), Endloskarte, Generator für Zufallskarten |
| `fortschritt.js` | Gold, Stufen, Login-Bonus, Tagesaufgaben, Skin-Liste: alle Zahlen und Rechnungen |
| `render.js` | Gesamte Grafik auf Canvas, per Code gezeichnet |
| `effekte.js` | Federnde Nester, Staub, Serien, Siegkamera und Konfetti |
| `ton.js` | Alle Geräusche, im Browser erzeugt |
| `gefuehl.css` | Bewegung der Menüs, Schlussbild, Querformat am Handy |
| `feedback.js` | Feedback-Fenster |
| `portal/` | Version für CrazyGames, Einreichtexte in `portal/EINREICHEN.md` |
| `skins.js` | Zeichnet die Skins über die Käfer und Nester |
| `netz.js` | Mehrspieler: Verbindung, Warteraum, Abgleich zwischen Gastgeber und Gästen |
| `peerjs.min.js` | Fremde Bibliothek für die Direktverbindung (MIT, siehe `LIZENZEN.md`), wird erst im Mehrspieler geladen |
| `musik.js` | Orchestermusik, im Browser erzeugt, passt sich dem Gefecht an (`stufe` 0 bis 3) |
| `sprache.js` | Englische Fassung (`EN`) und Übersetzungsfunktion `spr` |
| `sw.js`, `manifest.webmanifest`, `app/` | Installierbare App, Spielen ohne Internet, Icons, Schriften |
| `ui.js` | Menüs, Steuerung, Speicherstand |
| `index.html` | Seite, Menüs, CSS |

## Mehrspieler

Wer eröffnet, ist Gastgeber und schickt den Link weiter. Beim Gastgeber läuft das echte Spiel, Gäste schicken nur Befehle und bekommen fünfmal pro Sekunde den Stand. Die Browser verbinden sich direkt über WebRTC. Der öffentliche Vermittlungsdienst von PeerJS bringt sie nur zusammen, einen eigenen Server braucht es nicht.

Grenzen: Die Geräte sehen gegenseitig ihre IP-Adresse. Manche Firmen-, Schul- oder Handynetze blockieren Direktverbindungen, dann hilft ein anderes WLAN oder ein Hotspot. Schliesst der Gastgeber die Seite, ist die Partie vorbei. Wer während einer Partie dazukommt, übernimmt ein KI-Volk oder ist bei der nächsten dabei.

Lokal testen: `npx peer --port 9000` starten und vor den Skripten `window.SECHSBEIN_PEER = { host: 'localhost', port: 9000, path: '/', secure: false }` setzen.

## Testen

```
node test/sim.js      # spielt alle Level mit einer Test-KI durch
node test/balance.js  # vergleicht die Käferarten und misst Türme
node test/stufen.js   # prüft, ob jede Schwierigkeitsstufe schwerer ist
node test/strassen.js # Nachschubstrassen in allen Störfällen
node test/ziele.js    # drittes Sternziel pro Level
node test/endlos.js   # Endlosmodus mit und ohne Segen und Labor, Sonderwellen, Ereignisse
node test/staerke.js  # wie viel jeder Skill und Boost wert ist
node test/mehrspieler.js # faire Startplätze und Teams
node test/sprache.js  # fehlt eine Übersetzung?
node test/fortschritt.js # Gold, Stufen, Aufgaben, Login-Bonus und wie lange man für Skins spielt
node test/version.js neu # vor jedem Push: Versionsnummer erhöhen
node test/klang.js    # misst jedes Geräusch (braucht Playwright)
node test/netz.js     # Abgleich Gastgeber und Gast, Befehle, Training
```
