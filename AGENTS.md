# Hinweise für Agents

- Kein Build. Einzige Bibliothek ist PeerJS für den Mehrspieler. Die Skripte teilen sich den globalen Bereich, Reihenfolge: engine, levels, render, netz, musik, ui.
- `engine.js` und `levels.js` dürfen nichts vom Browser verwenden (kein DOM, kein `window`), sonst laufen die Tests unter Node nicht.
- Alles, was ein Mensch im Spiel tut, läuft über `tu(...)` in `ui.js` und `Spiel.befehl(...)` in `engine.js`. Neue Aktionen dort ergänzen und Eingaben prüfen, sonst gehen sie im Mehrspieler nicht.
- Mehrspieler: Auf jedem Gerät ist das eigene Volk die Nummer 1. Neue Zustände in Nestern, Wegen oder Völkern müssen in `schnapp` und `uebernimm` (`netz.js`), sonst sehen Gäste sie nicht. Ändert sich das Format, `NETZ_VERSION` erhöhen. Danach `node test/netz.js`.
- Im Mehrspieler sieht jede Person dieselben Farben (`farbenFuer`), dieselbe Kartenlage (`festHoch`) und dieselbe Reihenfolge in den Leisten (`platz`). Farben nie fest verdrahten, immer `FARBE[o]` lesen.
- Neue Leute müssen das Spiel ohne Hilfe verstehen: Training auf dem Titelbild (`S.geuebt`), drei Bilder im Mehrspieler (`kurzregeln`), Hinweise in der ersten Partie (`NEU`).
- Freund oder Feind immer mit `g.freund(a, b)` prüfen, nicht mit `===`. Namen anderer Personen nur mit `esc(...)` in HTML setzen.
- Die Anleitung (`hilfe()`) liest Zahlen aus `REGEL`, `ARTEN` und `BAUTEN`. Neue Regeln dort erklären.
- Regeln gehören in die Engine. Sie meldet Ereignisse über `melde(...)`, Grafik und Ton reagieren darauf in `Buehne.ereignis` und `ereignisse()`.
- Die Gegner spielen nach denselben Regeln wie der Mensch. Ausnahmen müssen im Spiel sichtbar erklärt sein: Evolutionspunkte pro Level (`L.evo`), «Hart» startet ab Level 4 mit 10 % und «Albtraum» immer mit 40 % mehr Käfern.
- Nach jeder Änderung an Werten `node test/sim.js` laufen lassen. Ziel ab Level 5: Die schwere Test-KI gewinnt etwa die Hälfte bis vier Fünftel der Partien.
- Nach Änderungen an Wegen oder Strassen `node test/strassen.js` laufen lassen, nach Änderungen an Arten `node test/balance.js` (Konter 55 bis 75 %, sonst nahe 50 %). Nach Änderungen an Skills oder Boosts `node test/staerke.js`: Kein einzelnes Element soll mehr als etwa 15 Punkte ausmachen, wenn es fehlt.
- Profil: kein Server, kein Passwort. Der Spielstand-Link (`standLink`, `standLesen`, `standNehmen`) enthält den Fortschritt. Eingelesenes immer prüfen und zusammenführen, nie überschreiben.
- `#endlos` am Ende der Adresse startet den Endlosmodus direkt, zum Testen ohne 36 Sterne.
- Speicherstand: localStorage-Schlüssel `sechsbein1`. Bestehende Felder nicht umbenennen, `sterne`, `ziele` und `meister` sind nach Levelnummer geordnet. `ziele` und `meister` sind Bitmasken der drei Sternziele.
- Musik (`musik.js`): eigenes Thema, keine fremden Melodien. Lautstärken stehen in `MISCHUNG`. Nach Änderungen mit einem `OfflineAudioContext` rendern und prüfen, dass der Bass unter 80 Hz höchstens etwa 45 % der Energie hat, sonst fehlt auf Handys die Melodie.
- Texte: Schweizer Schreibweise (ss statt ß), Du-Form, keine Gedankenstriche.
- World War Bug (früher Sechsbein, darum heissen Speicherstand und Raumkennung noch so) ist ein eigenständiges Spiel. Keine Namen, Figuren, Grafiken oder Levels aus anderen Spielen übernehmen.
