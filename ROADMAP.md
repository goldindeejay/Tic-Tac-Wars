# Tic-Tac-Wars - Aktuelle To-Do-Liste & Roadmap

## Projektphasen

- [x] **Phase 1 – Fehlerbehebung und Spielstabilität** – Extrazüge begrenzt, Comeback von der Menüauswahl getrennt, Spezialfelder fair verteilt, Schildregeln vereinheitlicht, Menü-Reset korrigiert und die Gewinnprüfung der KI zustandsneutral gestaltet. Regressionstests decken diese Fälle ab.
- [x] **Phase 2 – Architektur und Zustandsverwaltung** – Getrennte Partieeinstellungen und Rundendaten, sieben [Spielphasen](documentation.md#spielphasen), zentrale Eingabesteuerung, gemeinsame Spezialfeld-Registry und explizite Abhängigkeiten der Controller.
- [x] **Phase 3 – Projektstruktur und Codequalität** – Spielcode nach Aufgaben unter `src/` gegliedert, CSS in `styles/` mit gemeinsamen Variablen aufgeteilt, ESLint integriert, zentrale Schnittstellen mit JSDoc beschrieben und die [Dokumentation](documentation.md#entwicklung-und-tests) aktualisiert.
- [x] **Phase 4 – Testautomatisierung** – 120 reproduzierbare [Zufallspartien](documentation.md#zufallspartien-reproduzieren), Abdeckung aller Spielskripte im LCOV-Bericht, Playwright-Tests in Chromium, Firefox und WebKit, Laufzeitmessungen für Brett und KI sowie GitHub Actions mit Browser-Matrix und Berichten.
- [x] **Phase 5 – KI und strategische Spieltiefe** – [Zugwahl](documentation.md#zugwahl-der-ki) mit individueller Feldbewertung, Doppelbedrohungen, erweiterten Heuristiken und zeitbasierter Suchtiefe. [Web Worker](documentation.md#web-worker-vergleich) in drei Browsern evaluiert.
- [x] **Phase 6 – Stabilität** – Pausierbare Rundenuhr, lokale Partikeleffekte, geprüfte Speicherformate, Zustandsprüfung in Zufallspartien und englische Live-Meldungen für alle neun Felder in vollständigen Partien.
- [x] **Phase 7 – Spielerlebnis** – Touch-Layout, Kontrast, Auswahlzustände für Screenreader, optionale Spielprofile ohne Namen, drei Musiktitel, Schildanimation und visuelle Regressionstests.
- [x] **Phase 8 – Architektur und Sprache** – Stabile Übersetzungsschlüssel für Deutsch, Englisch, Türkisch und Spanisch, entkoppelte Eingabe und DOM-Auswahl, CI-Mindestabdeckung und [Modulentscheidung](documentation.md#modulentscheidung-und-qualitätssicherung).
- [x] **Phase 9 – KI und Balance** – Spezialeffekte in zwei Halbzügen, strategische Tauschziele, adaptive Erfahrungswerte je Feldtyp und automatischer [KI-Vergleich](documentation.md#ki-vergleich).
- [x] **Phase 10 – Bereitstellung** – Installierbare Web-App, Offline-Cache und Vollbild, Screenshots und Spielvorschau, Pages und automatisierter Release mit eigenständigem ZIP.

## Erledigt ✅

- [x] Deutsche und englische Oberfläche und README, mobiler Dialogfokus, Beispiele für alle neun Felder und zuschaltbare Musik. Tests gleichen die statischen Texte und die Platzhalter ab.

- [x] **Modularisierung** – Eigene Module für Spielzustand, Runden, Züge, Wertung, Tausch, Schild und Eckfelder. Die [Modulübersicht](documentation.md#modulare-projektstruktur) beschreibt die Zuständigkeiten.
- [x] **Qualitätsprüfung** – Automatische Prüfung der Skriptreihenfolge, Regressionstests und Browser-Tests für Desktop- und Mobilansichten.
- [x] **Lernende KI als eigener Gamemode („Lernende KI 🧠“)**: Eigenständiger Auswahl-Button im Menü inklusive Live-Speicheranzeige und Reset-Button (`localStorage`).
- [x] **Hardmode- & Minimax-Optimierung**: Alpha-Beta-Pruning mit Tiefen-Bonus (schnellster Gewinnweg) und Spezialfeld-Erkennung in `src/ai/ai-engine.js` integriert.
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
