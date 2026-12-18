# Tic-Tac-Wars - Aktuelle To-Do-Liste & Roadmap

## Erledigt ✅
- [x] **Modularisierung** – Eigene Module für Spielzustand, Runden, Züge, Wertung, Tausch, Schild und Eckfelder. Die [Modulübersicht](documentation.md#modulare-projektstruktur) beschreibt die Zuständigkeiten.
- [x] **Qualitätsprüfung** – Automatische Prüfung der Skriptreihenfolge, Regressionstests und Chromium-Tests für Desktop- und Mobilansichten.
- [x] **Lernende KI als eigener Gamemode („Lernende KI 🧠“)**: Eigenständiger Auswahl-Button im Menü inklusive Live-Speicheranzeige und Reset-Button (`localStorage`).
- [x] **Hardmode- & Minimax-Optimierung**: Alpha-Beta-Pruning mit Tiefen-Bonus (schnellster Gewinnweg) und Spezialfeld-Erkennung in `ai-engine.js` integriert.
- [x] **Schild neutralisiert den nächsten Effekt (Schild-Konter)**: Aktives Schild fängt den nächsten gegnerischen Spezialeffekt ab und neutralisiert ihn.
- [x] **Spezialfeld „Shift“ (`⏩`)**: Gravity-Rutsch nach rechts (80 % Chance), Schild-Blocker, Verbrauchen überrollter Spezialfelder und Doppel-Sieg-Schutz umgesetzt.
- [x] **Mehr Triggerwahrscheinlichkeiten & Feldergrenzen**: Wahrscheinlichkeiten (Bombe 75 %, Joker 65 %, Kreuz/Diagonal 85 %, Shift 80 %) und Grenzchecks (`isValidCellIndex`) abgesichert.
- [x] **Alle 5 Felder bei 5x5 für Sieg**: Aktueller Regelstand: 5x5 benötigt 5, 7x7 benötigt 7 in einer Reihe.
- [x] **Spielverlauf-Log, Sounds & Dokumentation**: Kampfprotokoll unter dem Brett, Web-Audio-Sounds mit Mute-Button, Legende, Tutorial und `documentation.md` komplett aktualisiert.

## Umgesetzte Erweiterungen ✅
- [x] **Neues Spezialfeld „Spiegel“ (`🪞`)**: Kopiert das gesetzte Symbol mit 70 % Chance zusätzlich auf das gegenüberliegende, punktgespiegelte freie Feld.
- [x] **Turnier-Modus (Best of 3 / Best of 5)**: Optionaler Serien-Modus mit Pokal-Siegerehrung und Konfetti-Finale.
- [x] **Rand-Abpraller (Ricochet) für Kreuz- & Diagonalfelder**: Randtreffer spiegeln die blockierte Achse. Auf einem freien, normalen Ziel zwei Felder vom Start entfernt erscheint ein weiteres Symbol. Keine Kettenreaktion.
- [x] **Eigene Animation je Spezialfeld**: Feldbezogene Rückmeldung und antippbare Abpraller-Beispiele in der Legende; reduzierte Bewegung wird berücksichtigt.
