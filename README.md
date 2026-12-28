# Sechsbein

Echtzeit-Strategiespiel mit Käfervölkern. Läuft ohne Build und ohne Abhängigkeiten direkt im Browser.

## Starten

`index.html` im Browser öffnen. Alternativ `python3 -m http.server` im Ordner starten und `http://localhost:8000` aufrufen.

## Aufbau

| Datei | Inhalt |
|---|---|
| `engine.js` | Spielregeln, Skilltree (`BAUM`), Gebäude (`BAUTEN`), Werte (`ARTEN`, `REGEL`), Gegner-KI (`denke`, `STUFEN`) |
| `levels.js` | 16 Level, Sternziele (`ZIEL`), Endloskarte, Generator für Zufallskarten |
| `render.js` | Gesamte Grafik auf Canvas, per Code gezeichnet |
| `ui.js` | Ton, Menüs, Steuerung, Speicherstand |
| `index.html` | Seite, Menüs, CSS |

## Testen

```
node test/sim.js      # spielt alle Level mit einer Test-KI durch
node test/balance.js  # vergleicht die Käferarten und misst Türme
node test/stufen.js   # prüft, ob jede Schwierigkeitsstufe schwerer ist
node test/strassen.js # Nachschubstrassen in allen Störfällen
node test/ziele.js    # drittes Sternziel pro Level und Endlosmodus
```
