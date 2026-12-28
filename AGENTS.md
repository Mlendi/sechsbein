# Hinweise für Agents

- Kein Build, keine Bibliotheken. Die vier Skripte teilen sich den globalen Bereich, Reihenfolge: engine, levels, render, ui.
- `engine.js` und `levels.js` dürfen nichts vom Browser verwenden (kein DOM, kein `window`), sonst laufen die Tests unter Node nicht.
- Regeln gehören in die Engine. Sie meldet Ereignisse über `melde(...)`, Grafik und Ton reagieren darauf in `Buehne.ereignis` und `ereignisse()`.
- Die Gegner spielen nach denselben Regeln wie der Mensch. Ausnahmen müssen im Spiel sichtbar erklärt sein: Evolutionspunkte pro Level (`L.evo`), «Albtraum» startet mit 40 % mehr Käfern.
- Nach jeder Änderung an Werten `node test/sim.js` laufen lassen. Ziel ab Level 5: Die schwere Test-KI gewinnt etwa die Hälfte bis vier Fünftel der Partien.
- Speicherstand: localStorage-Schlüssel `sechsbein1`. Bestehende Felder nicht umbenennen, `sterne` ist nach Levelnummer geordnet.
- Texte: Schweizer Schreibweise (ss statt ß), Du-Form, keine Gedankenstriche.
- Sechsbein ist ein eigenständiges Spiel. Keine Namen, Figuren, Grafiken oder Levels aus anderen Spielen übernehmen.
