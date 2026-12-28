# Hinweise für Agents

- Kein Build, keine Bibliotheken. Die vier Skripte teilen sich den globalen Bereich, Reihenfolge: engine, levels, render, ui.
- `engine.js` und `levels.js` dürfen nichts vom Browser verwenden (kein DOM, kein `window`), sonst laufen die Tests unter Node nicht.
- Regeln gehören in die Engine. Sie meldet Ereignisse über `melde(...)`, Grafik und Ton reagieren darauf in `Buehne.ereignis` und `ereignisse()`.
- Die Gegner spielen nach denselben Regeln wie der Mensch. Ausnahmen müssen im Spiel sichtbar erklärt sein: Evolutionspunkte pro Level (`L.evo`), «Hart» startet ab Level 4 mit 10 % und «Albtraum» immer mit 40 % mehr Käfern.
- Nach jeder Änderung an Werten `node test/sim.js` laufen lassen. Ziel ab Level 5: Die schwere Test-KI gewinnt etwa die Hälfte bis vier Fünftel der Partien.
- Nach Änderungen an Wegen oder Strassen `node test/strassen.js` laufen lassen, nach Änderungen an Arten `node test/balance.js` (Konter 55 bis 75 %, sonst nahe 50 %).
- Speicherstand: localStorage-Schlüssel `sechsbein1`. Bestehende Felder nicht umbenennen, `sterne`, `ziele` und `meister` sind nach Levelnummer geordnet. `ziele` und `meister` sind Bitmasken der drei Sternziele.
- Texte: Schweizer Schreibweise (ss statt ß), Du-Form, keine Gedankenstriche.
- Sechsbein ist ein eigenständiges Spiel. Keine Namen, Figuren, Grafiken oder Levels aus anderen Spielen übernehmen.
