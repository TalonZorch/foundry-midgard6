# Regelabgleich Grundregelwerk V1.01 ↔ System 0.14.4

Arbeitsplan, um Kapitel für Kapitel zu prüfen, ob das System die Regeln des Grundregelwerks (GRW) **unterstützt** und **korrekt umsetzt**.

- Quelle: `M6_Grundregelwerk_V1_01.pdf` (347 S.) und `M6_GRW_Changelog_V1_01.pdf` (Errata 1.1 vom 10.10.2026).
- Seitenangaben sind **gedruckte** Seiten. PDF-Seite = gedruckte Seite + 2.
- In dieses Repo kommen keine Buchtexte, nur Seitenverweise und eigene Kurzbeschreibungen (wie bisher, siehe README „Grenzen“).
- Inhalte wie Zauber, Waffen und Kreaturen liegen im privaten Modul `binos-midgard6`. Das System muss sie nur **abbilden können**. Die Moduldaten dienen hier als Prüfmaterial.

## 1. Bewertungsschema

Jeder Prüfpunkt bekommt eine **Soll-Einstufung** (was das System leisten soll) und einen **Ist-Befund**.

| Soll | Bedeutung |
| --- | --- |
| **A** – automatisieren | Würfe, Ressourcen und Abläufe rechnet das System selbst. |
| **E** – eingeben | Das System braucht Felder oder Datentypen, damit die Regel manuell anwendbar ist. |
| **N** – narrativ | Kein Systembedarf, höchstens ein Journal- oder Seitenverweis. |

| Ist | Bedeutung |
| --- | --- |
| ✅ | vorhanden und regelkonform |
| ⚠️ | vorhanden, aber abweichend oder unvollständig, mit Befund-Nr. |
| ❌ | fehlt |
| ➖ | bewusst nicht umgesetzt (Begründung angeben) |
| ☐ | noch nicht geprüft |

## 2. Vorgehen je Prüfpunkt

1. **Regel lesen**: GRW-Seite und, falls vorhanden, Schnellreferenz S. 338–339.
2. **Tests prüfen** (AP T): zugehörige vorhandene Tests gegen das Buch lesen und einstufen.
3. **Code finden**: Rein rechnende Regeln stehen in `scripts/*-rules.mjs` und `rules.mjs`, die Abläufe in den gleichnamigen Modulen ohne `-rules`.
4. **Abgleichen**: Grenzwerte (20/30, nat. 1/20), Rundung (GRW S. 72: abrunden), Reihenfolgen und Ausnahmen.
5. **Testvektor anlegen**: Die **Beispiele im Buch** dienen als Unit-Tests in `tests/` (z. B. das EW-Beispiel S. 165). Erwartete Werte kommen als Zahlen in den Test, nicht als Buchzitat.
6. **Oberflächentest** (AP O): Szenario im echten Foundry headless, wenn die Regel Bogen, Dialog, Chatkarte oder Kampftracker betrifft.
7. **Befund** in Abschnitt 5 eintragen. Jeder Fix bekommt einen Test, einen CHANGELOG-Eintrag und einen eigenen Commit.

## 3. Arbeitspakete

### AP O – Oberflächentests im echten Foundry (headless)

Unit-Tests prüfen die Regelfunktionen mit einem nachgebildeten Foundry. AP O prüft dieselben Regeln **durch die Oberfläche**: Bogen anklicken, Dialog ausfüllen, Chatkarte auswerten, Werte am Actor nachlesen. Das schließt die Lücke aus `docs/ENTWICKLUNG.md` („Noch zu prüfen“).

**Werkzeug:** Es übernimmt das erprobte Muster aus `binos-midgard6/tools/verify.mjs`.
- Abbruch, wenn Foundry schon läuft (Desktop-App oder Port 30000/30001).
- Die Welt `midgard-6` wird als tar.gz gesichert.
- Foundry startet headless: `FoundryVTT-Linux-14.368/resources/app/main.js`, `--dataPath=…/data_v14`, Port 30001.
- `playwright-core` mit dem Chromium aus `~/.cache/ms-playwright` meldet sich als Gamemaster an (ohne Passwort).
- Pro Szenario werden Testdokumente mit Präfix `[E2E]` angelegt und danach wieder gelöscht. Danach Foundry beenden und die Welt gegen die Sicherung prüfen.
- Bericht mit Screenshots nach `build/e2e/<stamp>.{json,md}`. Konsolenfehler im Browser gelten als Fehlschlag.
- Ablage im System-Repo: `tools/e2e/`, Aufruf `npm run e2e [-- --ap=1,7]`. `playwright-core` wird nur Entwicklungsabhängigkeit. Zur Laufzeit braucht das System weiterhin nichts. `build/` und `node_modules/` kommen in `.gitignore`.

**Würfel:** Damit ein Szenario reproduzierbar ist, werden die W20-Ergebnisse vorgegeben, z. B. über `CONFIG.Dice.randomUniform`, das Augenzahlen aus einer Liste liefert. So lassen sich Grenzfälle wie nat. 1, 19/20 und 29/30 gezielt auslösen, auch über die Oberfläche.

**Szenarien je AP** (Erwartungswerte aus dem GRW, nicht aus dem Code):

| AP | Szenario |
| --- | --- |
| 1 | Klick auf eine Fertigkeit, dann Dialog mit Vor- und Nachteilen. Die Karte zeigt die richtige Erfolgsstufe. Bei einem Misserfolg die Münze einsetzen: Ergebnis ist ein geringer Erfolg, der Kontostand sinkt um 1. Bei nat. 1 die Münzgutschrift verbuchen. |
| 2 | Werte eingeben und speichern. Nach dem Neuladen sind sie noch da. Verwundung und Erschöpfung wirken auf den nächsten Wurf. |
| 7 | Kampf anlegen, Initiativreihenfolge prüfen, Aktionsbudget je Zug. Angriff mit passiver und aktiver Abwehr. Schaden anwenden, dann LP und AP am Ziel nachrechnen (leicht, schwer, Durchdringend, 0 AP). Kein doppeltes Anwenden möglich. Durchatmen und Rast. |
| 8 | Zauber wirken: AP-Kosten inkl. Rüstung, bei zu wenig AP kein Verbrauch, Einfluss- und Angriffszauber mit Resistenz. Konzentration bricht bei Schaden ab. Laufende Wirkung endet nach der richtigen Rundenzahl. |
| 9 / 11 / 13 | Stichproben aus dem Modul: Zauber, Kreatur und Waffe auf eine Figur ziehen und benutzen. |
| übergreifend | **Zwei Clients** (Gamemaster und Spieler in getrennten Browserkontexten): Rechte, Zielauswahl, Münzeinsatz des Spielers, Synchronisation. Voraussetzung ist ein Spielerkonto in der Testwelt, sonst eines anlegen und danach wieder entfernen. |

**Hinweis:** Installiert ist Foundry **14.368**, das Manifest nennt `verified: 14.369`. Getestet wird mit der installierten Version, der Unterschied kommt als Befund in die Liste.

### Vorhandene Tests je Arbeitspaket

| Testdatei | Arbeitspaket |
| --- | --- |
| `rules.test.mjs` | AP 1 (EW, Vor-/Nachteile, VEW-Vergleich), AP 7 (Schaden) |
| `fate.test.mjs` | AP 1 (Schicksalsmünzen) |
| `models.test.mjs` | AP 2 (Spielwerte, Datenmodell) |
| `conditions.test.mjs` | AP 2 / AP 7 (Verwundung, Erschöpfung) |
| `combat.test.mjs`, `turns.test.mjs` | AP 7 (Angriff/Abwehr, Initiative, Aktionen) |
| `damage.test.mjs`, `armor.test.mjs` | AP 7 (Schaden, Rüstung), AP 13 (Rüstungsnachteile) |
| `properties.test.mjs` | AP 13 (Waffen- und Rüstungsmerkmale) |
| `spells.test.mjs`, `spell-fields.test.mjs`, `ongoing.test.mjs`, `granted.test.mjs`, `references.test.mjs` | AP 8 / AP 9 (Zaubern, Kosten, Dauer, Konzentration, Wirkungen, Kataloge) |
| `resource-audit.test.mjs` | AP 7 (Rast), AP 1 (Münzprotokoll) |
| `workflows.test.mjs` | AP-übergreifend (Abläufe mit nachgebildetem Foundry) |

Für AP 3–6 und AP 10–12 gibt es noch keine Tests. Neue Tests mit Buchbeispielen kommen in die passende vorhandene Datei oder in eine neue Datei je AP.

### AP T – Prüfung der vorhandenen Tests (läuft in jedem AP mit)

Ein grüner Test zeigt nur, dass der Code seine eigene Erwartung erfüllt. Ob diese Erwartung der Regel entspricht, prüft AP T. Die Tests wurden zusammen mit dem Code geschrieben. Ein Regelirrtum steckt dann meist in beiden.

Für jede Testdatei und jeden einzelnen Test:

1. **Zuordnen**: Welche GRW-Regel (Seite) prüft der Test? Tests ohne Regelbezug, etwa reine UI- oder Speicherlogik, werden als „technisch“ markiert und nur auf Sinn geprüft.
2. **Erwartung gegen das Buch prüfen**: Stimmt der erwartete Wert mit der Regel überein? Die Gegenrechnung erfolgt von Hand aus dem GRW, nicht aus dem Code.
3. **Prüft er echten Code?** Ruft der Test die produktive Funktion auf? Oder prüft er nur eine Attrappe, eine Konstante oder eine Tautologie, bei der der erwartete Wert mit derselben Funktion berechnet wird?
4. **Grenzfälle**: Sind die regelrelevanten Kanten abgedeckt? Beispiele: 19/20/29/30, nat. 1 gegen hohen Wert, nat. 20 gegen niedrigen Wert, 0 AP vor dem Treffer, Schutz größer als Schaden, Vor- und Nachteile, die sich aufheben.
5. **Gegenprobe (Mutation)**: Die Regel im Code absichtlich brechen, z. B. `>= 20` zu `> 20` oder Abrunden zu Aufrunden. Mindestens ein Test muss dann fehlschlagen. Bleibt alles grün, fehlt ein Test. Der Code wird danach zurückgesetzt, nichts davon wird committet.
6. **Einstufen**:

| Einstufung | Bedeutung | Folge |
| --- | --- | --- |
| T✅ | richtige Regel, richtige Erwartung, echter Code | bleibt |
| T⚠️ | falsche Erwartung (Regelirrtum) | Befund; Test **und** Code korrigieren |
| T🟡 | richtig, aber schwach (fehlende Grenzfälle, Mutation überlebt) | ergänzen |
| T❌ | prüft nichts Relevantes oder nur sich selbst | umschreiben oder entfernen |

Fortschritt je Datei:

| Testdatei | Tests | geprüft | T✅ | T⚠️ | T🟡 | T❌ |
| --- | --- | --- | --- | --- | --- | --- |
| `rules.test.mjs` | 8 | 8 | 7 | 0 | 1 | 0 |
| `fate.test.mjs` | 31 | 31 | 29 | 0 | 2 | 0 |
| `models.test.mjs` | 6 | 6 | 5 | 0 | 1 | 0 |
| `conditions.test.mjs` | 6 | 6 | 6 | 0 | 0 | 0 |
| `combat.test.mjs` | 25 | 25 | 22 | 0 | 3 | 0 |
| `turns.test.mjs` | 38 | 38 | 35 | 0 | 3 | 0 |
| `damage.test.mjs` | 17 | 17 | 14 | 0 | 3 | 0 |
| `armor.test.mjs` | 10 | 10 | 9 | 0 | 1 | 0 |
| `properties.test.mjs` | 13 | 13 | 12 | 0 | 1 | 0 |
| `spells.test.mjs` | 37 | 37 | 34 | 0 | 3 | 0 |
| `spell-fields.test.mjs` | 7 | 7 | 6 | 0 | 1 | 0 |
| `ongoing.test.mjs` | 28 | 28 | 25 | 1 | 2 | 0 |
| `granted.test.mjs` | 23 | 23 | 20 | 0 | 3 | 0 |
| `references.test.mjs` | 13 | 13 | 13 | 0 | 0 | 0 |
| `resource-audit.test.mjs` | 7 | 7 | 7 | 0 | 0 | 0 |
| `workflows.test.mjs` | 37 | 37 | 33 | 0 | 4 | 0 |

**Ergebnis 28.11.2026:** 306 von 306 vorhandenen Tests eingestuft: 277 T✅, 28 T🟡, 1 T⚠️ (`ongoing.test.mjs`, geringer Erfolg bei Konzentration – Test und Code korrigiert), 0 T❌. Kein Test prüft eine Attrappe statt des echten Codes. Die Schwäche liegt in fehlender Abdeckung, nicht in falschen Erwartungen. Neu hinzugekommen: `tests/grw-*.test.mjs` mit Prüfvektoren aus Buchbeispielen (25 Tests).

Reihenfolge: Ein Regel-AP beginnt mit AP T für seine Testdateien. So ist vor jeder Codeänderung klar, welchen Tests man trauen kann.

Die Reihenfolge folgt den Abhängigkeiten. Würfelkern und Ressourcen tragen alles andere. EEW ist Voraussetzung für AP 10.

### AP 0 – Vorbereitung
- [x] `npm test` als Basislinie: 306 Tests in 16 Dateien, alle bestanden (28.11.2026).
- [ ] Die vorhandenen Tests sind **ungeprüft**. Ihre Prüfung ist das eigene Arbeitspaket AP T (unten) und läuft in jedem Regel-AP mit.
- [ ] `docs/ENTWICKLUNG.md` nennt noch 87 Tests: veraltet, beim nächsten Doku-Update korrigieren.
- [x] Welt `midgard-6` gesichert (bei jedem `npm run e2e` automatisch nach `build/backup/`). Welt und System stehen auf 0.14.4, Foundry auf 14.368 (→ B-001).
- [x] Errata: Das PDF V1.01 enthält alle vier Korrekturen bereits im Text. S. 170: `compareChecks` folgt dem korrigierten Ablauf (höheres Ergebnis gewinnt, dann Stufe nach 19/20/30; nat. 20 schlägt alles, nur 20 gegen 20 ist Patt; nat. 1 verliert, 1 gegen 1 ist Patt). Die Detailprüfung samt Test folgt in AP 1. S. 182: Entfernungen in Metern kommen im Code nicht vor. S. 76 und S. 278 sind reine Textstellen ohne Code.
- [x] Gerüst der Oberflächentests (AP O) gebaut und erprobt: `npm run e2e`. Erster Lauf am 28.11.2026: 18/18 Szenarien grün (4× Grundprüfung, 14× EW nach S. 165/168 über echte Klicks).
- [x] Gegenprobe Oberflächentest: Eingebaute Mutation `>= 20` → `> 20` in `rules.mjs` lässt `ew-grenze-20` fehlschlagen, die Unit-Tests zeigen 3 Fehlschläge. Code danach zurückgesetzt.

### AP 1 – Grundlagen (S. 72–73, 164–175) · Soll A
- [ ] Würfelnotation, Abrunden, Zeiteinheiten (Runde/Zug usw.)
- [ ] EW: Wert + W20, Schwellen < 20 / ≥ 20 / ≥ 30, nat. 1 und nat. 20 mit Vorrang (`rules.mjs evaluateCheck`)
- [ ] Spezialisierung: Bonus 1 + Stufe, nur eine passende (S. 165)
- [ ] Geringer Erfolg per Schicksalsmünze (S. 165, 167)
- [ ] Kritischer Erfolg und Bonuseffekte (S. 166), „Nur einmal würfeln“ (S. 167)
- [ ] Vor- und Nachteile: Verrechnung, höchstens zwei W20 (S. 168)
- [ ] Hilfe von anderen (S. 169): Wie bildet das System sie ab?
- [ ] VEW inkl. nat. 20 und nat. 1 im VEW, Fertigkeit oder Resistenz (S. 170–171): auch **außerhalb** des Waffenangriffs. Laut README fehlt das bisher.
- [ ] **EEW** (S. 172–173, 310–311): Vorhaben, Komplexität, Phasen, Fortschritt, Ausgang. Laut README fehlt es noch.
- [ ] Zufallswürfe (S. 174)
- [ ] Schicksalsmünzen: erhalten, ausgeben, weitergeben, Sitzungsbeginn (S. 117, 174–175), Regelmodul „Münzen für Nebenfiguren“

### AP 2 – Spielwerte der Spielfigur (S. 76–77, 106–108) · Soll A/E
- [ ] 23 Fertigkeiten: Namen, Gruppen, Startwert, Spanne
- [ ] Resistenzen: Herleitung und Startwerte
- [ ] LP/AP: Maxima, Herleitung (S. 108), Verwundung und Erschöpfung (S. 77)
- [ ] Tragkraft und Last (S. 77, 108, 320), Überlastet bewegen (S. 182). Laut README ist das bisher nur ein Eingabefeld.
- [ ] Figurenbogen mit dem Druckbogen abgleichen: Felder vollständig?

### AP 3 – Figurenerstellung (S. 78–119) · Soll E, später A
- [ ] Spielfokus, Kultur, Spezies, Abenteurertyp: Was muss der Bogen speichern? Brauchen Spezies und Abenteurertyp eigene Item-Typen mit Boni?
- [ ] Fertigkeitspunkte und Verteilung (S. 106–107), Spezialisierung bei Erstellung
- [ ] Weitere Spielwerte (S. 108), Feinschliff: Sprachen, Händigkeit, Marotten, Andenken, Motivation, Glaube und Mondgestalt, Ausrüstung (S. 109–116)
- [ ] Entscheidung festhalten: Erstellungsassistent oder nur Prüfung der Punktesummen?

### AP 4 – Steigerung (S. 120–124) · Soll E/A
- [ ] Grad, EP und Erfahrungsschatz, EP erhalten, Regelmodul Meilensteine
- [ ] Kosten für Fertigkeiten, Sprachen, Zauber (inkl. mehrere Ursprünge); Regelmodul abgestufte Sprachkenntnisse
- [ ] Prüfen, ob das Datenmodell (`experience.free/spent`, `grade`) dafür reicht

### AP 5 – Gunst, Makel, Spezialisierungen (S. 104–105, 125–151) · Soll E/A
- [ ] Kategorien körperlich, geistig, magisch, Hintergrund: Felder je Item-Typ
- [ ] Gunst und Makel mit Mechanik (Bonus, Vorteil, Nachteil, Ressource): Brauchen sie Wirkungen wie `spellEffects`?
- [ ] Spezialisierungen: Liste je Fertigkeit, Spezialisierung als Voraussetzung, Regelmodul eigene Spezialisierungen
- [ ] Anwendungsgebiete der Fertigkeiten: nur Verweise (N)

### AP 6 – Legende und Schicksalsgaben (S. 152–163, 300–303) · Soll E, teils A
- [ ] Legenden speichern: Kategorien, Formulierung
- [ ] Über 60 Gaben in fünf Gruppen (Kampf, Körper, Geist, Ausdruck, Magie) einstufen: Welche greifen in Systemabläufe ein? Etwa „Zweiter Zug“, „Angriff umlenken“, „Zweite Chance“, „Freies Zaubern“, „Zauberspiegel“. Jede Gabe bekommt die Einstufung A, E oder N.
- [ ] Bedingungen zum Einsatz und Verbrauch: Muss das System mitzählen?

### AP 7 – Kampf (S. 176–199) · Soll A
- [ ] Zonen und Positionierung (S. 176–177), Regelmodule „Kampf ohne Zonen“ und „Genaue Bewegung“ (S. 183)
- [ ] Initiative, Überraschung, Seiten (S. 178–179) und die **vier alternativen Initiativen** (S. 180–181) gegen `turn-rules.mjs`
- [ ] Bewegung, Reichweiten und Entfernungen (Errata S. 182), Geschwindigkeit
- [ ] Freie, normale und fortlaufende Aktionen (S. 184–187), jede einzeln: Improvisieren, Inspirieren, Lösen, Nachladen, Angriff, Fliehen, Gegenstand benutzen, Helfen, Verzögern, Zaubern/Angriffszauber, Zielen, Rennen, sozialer Angriff, Stabilisieren, Verstecken
- [ ] Passive und aktive Abwehr, Womit verteidigen, Schilde, Parierwaffen (S. 188), Ergebnis der Abwehr, Bonuseffekte, Schlagabtausch (S. 189) gegen `combat-rules.mjs`
- [ ] Nahkampf: Vor- und Nachteile, improvisierte Waffen, zwei Waffen, besondere Angriffe (S. 190–191)
- [ ] Fernkampf: Entfernungen, besondere Angriffe (S. 192–193)
- [ ] Regelmodule (S. 194–195): glorreicher Abgang, gegnerische und verbündete Gefolgsleute, schwere Verletzungen
- [ ] Rüstung, Schadensarten, leichter und schwerer Schaden, Durchdringend (S. 196) gegen `rules.mjs damageResources` und `weapons.mjs`
- [ ] Fallschaden, massiver Schaden, Folgen von Schaden, Angst, Vergiftung, Umgebungsschaden (S. 197–198)
- [ ] Heilung: LP, AP, Durchatmen, Schlaf und gestörte Nachtruhe (S. 199, Errata S. 76) gegen `rest.mjs`

### AP 8 – Zauberregeln (S. 200–209) · Soll A
- [ ] Sechs Ursprünge, Arten des Zaubervorgangs, besondere Wirkungsweisen (S. 200–201)
- [ ] Zaubern: EW, geringe und kritische Erfolge, Einschränkungen (S. 202), AP-Kosten inkl. Rüstung (vgl. `docs/ZAUBERKOSTEN.md`)
- [ ] Zaubern im Kampf, Ziel, mehrere Ziele, bewegliche Zonen, mehrfache Effekte, konkurrierende Zauber (S. 203–204)
- [ ] Kleine Zauber, Zaubersalze (S. 205)
- [ ] Besonderheiten der Ursprünge, z. B. Bündniswesen und Mal der Verderbnis (S. 206–207)
- [ ] Regelmodule „Zauber modifizieren“ und „Gefährliche Magie“ (S. 208)
- [ ] Zauberwerk, Zauberspeicher, Zauberwerk anwenden (S. 209)
- [ ] Konzentration und laufende Wirkungen gegen `ongoing-rules.mjs`

### AP 9 – Arkanum (S. 210–251) · Soll E, Wirkungen teils A
Über 300 Zauber werden halbautomatisch gegen die Daten aus `binos-midgard6/packs/m6-zauber` geprüft:
- [ ] Skript in `tools/` (nicht im System), das je Zauber Kosten, Modus (normal, Einfluss, Angriff), Resistenz, Reichweite, Dauer, Konzentration und Schaden gegen die Systemfelder und Kataloge prüft
- [ ] Liste der **Wirkungsmuster, die das System nicht abbilden kann**, z. B. Bonus auf Werte, Heilung, Beschwörung, Zustände. Sie gehen als Kandidaten für neue `spellEffects`-Arten in die Befunde.
- [ ] Stichprobe von 10 Zaubern je Ursprung im Client wirken

### AP 10 – Weitere Regeln (S. 252–263) · Soll A über EEW · hängt von AP 1 (EEW) ab
- [ ] Verhandlungen inkl. Regelmodul Schlichten (S. 252–254)
- [ ] Verfolgungen (S. 255)
- [ ] Herstellung und Reparatur (S. 256–257)
- [ ] Reisen: Geländetypen, erzählerische und erkundende Reise, Rollen, Reiseereignisse (S. 258–263). Prüfen, ob Rolltables nötig sind.

### AP 11 – Nebenfiguren und Bestiarium (S. 267–299) · Soll A/E
- [ ] Kompetenz, Bonus, Besonderheiten, magische Wesen (S. 267–270), Regelmodul Moralwurf (S. 268)
- [ ] Baukasten: Bonus, AP- und LP-Maximum, Schaden nach Angriffsart (S. 271–273). Wäre das als Rechenhilfe sinnvoll?
- [ ] Regelmodul „Nebenfiguren als temporäre Spielfiguren“ (S. 275)
- [ ] Alle 40 Kreaturen aus `m6-bestiarium`: Lassen sich alle Werte und Besonderheiten im NSC-Modell (`NPCData`) unterbringen? Fehlende Felder sammeln.

### AP 12 – Spielleitung (S. 264–266, 304–317) · überwiegend N
- [ ] Nur mechanische Stellen prüfen: Vor- und Nachteile aus SL-Sicht (S. 307), EEW-Komplexität (S. 310–311), Zonen (S. 312–313), wandelbare Zonen

### AP 13 – Ausrüstung (S. 320–337) · Soll E/A
- [ ] Gewicht und Größe, Körpergröße (S. 320)
- [ ] Waffenmerkmale und besondere Merkmale, besondere Metalle (S. 320–321) gegen `data/property-catalogs.json`. Alle Merkmale mit Mechanik abgedeckt? Bisher wirkt nur „Durchdringend“.
- [ ] Nahkampfwaffen, Schilde, Fernkampfwaffen, Zubehör (S. 322–327) gegen `m6-waffen`
- [ ] Rüstungen inkl. besondere Metalle (S. 328) gegen `m6-ruestungen` und `armor.mjs`
- [ ] Kleidung, Behälter, Allerlei, Unterkunft, Tiere, Transport (S. 329–333): Felder reichen?
- [ ] Zaubermittel, exemplarisches Zauberwerk, Artefakte (S. 334–337): Wirkungen abbildbar?

### AP 14 – Schlussprüfung
- [ ] Schnellreferenz S. 338–339 Zeile für Zeile als Gesamtcheckliste
- [ ] Spielrunde mit einer vorgefertigten Figur (`m6-vorgefertigte-figuren`) gegen eine Kreatur: Kampf, Zauber, Münzen, Rast

## 4. Meilensteine

| # | Inhalt | Ergebnis |
| --- | --- | --- |
| M1 | AP 0–2, 7, 8 | Kernregeln geprüft, Befundliste für Würfel, Kampf und Magie |
| M2 | AP 9, 11, 13 | Inhalte aus dem Modul abbildbar oder Lücken benannt |
| M3 | AP 3–6 | Entscheidungen zu Erstellung, Steigerung und Gaben |
| M4 | AP 1 (EEW), 10, 12 | EEW-Ablauf samt Verhandlung, Verfolgung, Herstellung und Reisen |
| M5 | AP 14 | Abnahme, README „Grenzen“ aktualisiert |

Nach jedem Meilenstein werden die Befunde priorisiert: zuerst **falsch umgesetzt**, dann **fehlt, aber Soll A**, dann Komfort.

## 5. Befunde

| Nr. | AP | GRW-Seite | Ist | Befund (eigene Worte) | Code | Prio | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| B-001 | 0 | – | ⚠️ | Manifest `compatibility.verified` = 14.369, installiert und getestet ist 14.368. | `system.json` | niedrig | offen |
| B-002 | 0 | – | ⚠️ | Nur `lang/de.json`. Bei englischer Foundry-Oberfläche erscheinen rohe Schlüssel (Fenstertitel „TYPES.Actor.character“). | `system.json`, `lang/` | niedrig | offen |
| B-003 | 0 | – | ⚠️ | `docs/ENTWICKLUNG.md` nannte 87 Tests. | `docs/ENTWICKLUNG.md` | niedrig | behoben |
| B-004 | 1 | 137 | ❌ | Makel Verflucht (1 oder 2 = kritischer Misserfolg) fehlte. | `rules.mjs` u. a. | hoch | behoben |
| B-005 | 13 | 321 | ⚠️ | Waffenmerkmale außer Durchdringend ohne Wirkung. Scharf/Präzise/Verheerend (+1) und Schwer (Angriff) umgesetzt. | `weapons.mjs`, `combat.mjs` | hoch | behoben (Teil) |
| B-006 | 11 | 267, 271–272 | ⚠️ | Nebenfiguren würfelten immer mit vollem Bonus; keine Kompetenz; Standardwerte passten zu keiner Kompetenz. | `rolls.mjs`, `models.mjs` | hoch | behoben |
| B-007 | 8 | 202 | ⚠️ | Geringer Erfolg bei Konzentrationsprobe konnte abbrechen; laut Buch bricht nur Misserfolg ab (Test T⚠️). | `ongoing.mjs` | mittel | behoben |
| B-008 | 8 | 205 | ⚠️ | Zaubersalze wurden mit Zaubern statt Thaumaturgie gewürfelt und erhielten Rüstungsnachteil. | `spells.mjs` | mittel | behoben |
| B-009 | 1 | 175 | ❌ | Sitzungsbeginn setzte fest auf 3; „Preis der Gabe“ nicht abbildbar. | `sheets.mjs` | mittel | behoben |
| B-010 | 1 | 174 | ❌ | Münze durch Makel (je Makel einmal pro Sitzung) fehlte. | `sheets.mjs` | mittel | behoben |
| B-011 | 8 | 207 | ⚠️ | Fluch der Verderbnis: Code bot +1 SchiM statt −1. | `fate.mjs` | mittel | behoben |
| B-012 | 8 | 207 | ❌ | Spirituelle Kraft (volle AP zurück) fehlte. | `spells.mjs` | niedrig | behoben |
| B-013 | 2 | 77, 108 | ⚠️ | Tragkraft war Eingabe 8 statt Athletik (mind. 10); Last nicht berechnet. | `models.mjs` | mittel | behoben (Anzeige) |
| B-014 | 1 | 172–173 | ❌ | EEW fehlte (Grundlage für Verhandlung, Verfolgung, Herstellung, Reisen). | `extended.mjs` | hoch | behoben |
| B-015 | 1 | 170–171 | ❌ | Allgemeiner VEW außerhalb von Waffenangriff und Zauber fehlt. | – | hoch | behoben (0.18.0) |
| B-016 | 7 | 180–181 | ❌ | Initiative-Alternativen I, II, IV fehlen (nur Tisch und Alternative III). | `turn-rules.mjs` | mittel | offen |
| B-017 | 4 | 120–124 | ❌ | Steigerung: Grad aus Erfahrungsschatz, EP-Kosten, AP/LP/Durchatmen je Grad, Lernvoraussetzung für Zauber. | – | mittel | offen |
| B-018 | 8 | 124, 202 | ⚠️ | Spezialisierung beim Zaubern nicht an den Ursprung gebunden; keine Lernprüfung. | `rolls.mjs` | mittel | offen |
| B-019 | 6 | 152–153 | ❌ | Legenden nur als Text; Schicksalsgaben ohne Kategorie, Verbrauch, Verfall und Tausch. | `models.mjs` | mittel | behoben (0.18.0) |
| B-020 | 8 | 202 | ❌ | Konzentration während der Zauberdauer startet nicht automatisch; AP-Verlust bei Abbruch fehlt. | `spells.mjs` | mittel | offen |
| B-021 | 8 | 209 | ❌ | Zauberwerk und Zauberspeicher (Verstehen, Einstimmen, Ausbrennen) fehlen. | – | mittel | offen |
| B-022 | 7 | 188, 321, 325 | ❌ | Schild beim Ziel (Nachteil für Angreifer), Parierwaffe, Lang, Deckung, Schild umgehen; Schwer bei Abwehr. | `combat.mjs` | mittel | offen |
| B-023 | 7 | 189–193 | ❌ | Bonuseffekt „höherer Schaden“ und besondere Nah-/Fernkampfangriffe. | `combat.mjs` | mittel | offen |
| B-024 | 8 | 206–208 | ❌ | Ursprungs-Sonderregeln (Lebenskraft konsumieren, Mal der Verderbnis, Ausgleich, elementare Komponente) und Regelmodule Zauber modifizieren / Gefährliche Magie. | – | niedrig | offen |
| B-025 | 11 | 270–272 | ❌ | Nebenfiguren: Größen-LP-Basis, Untote mit unendlich AP (Modul nutzt 999), Moralwurf. | `models.mjs` | niedrig | offen |
| B-026 | 5 | 125–137 | ❌ | Gunst/Makel ohne Mechanikfelder (Gebrechlich, Eisenfluch, Bund, Tödlich …); Tragkraft über Modifikator möglich. | – | niedrig | offen |
| B-027 | 2 | 106–108, 120–123 | ❌ | Keine Grenzwerte (Fertigkeit ≤ 15, Resistenz ≤ 14, Startpunkte). | `models.mjs` | niedrig | offen |
| B-028 | 7 | 77, 182 | ❌ | Überlastet: 1 AP je Bewegung im Kampf nicht automatisch. | `turns.mjs` | niedrig | offen |
| B-029 | 7 | 189 | ❌ | Ziel, das sich nicht verteidigen kann: nur Umweg über „Keiner“. | `combat.mjs` | niedrig | offen |
| B-030 | 1 | 174 | ⚠️ | Münze bei kritischem Misserfolg nur per Klick (Designentscheidung); Wiederholen nicht für Durchatmen/Rast-Würfe. | `fate.mjs` | niedrig | offen |
| B-031 | 9 | 210–251 | ℹ️ | Nur 12 von 294 Zaubern haben automatische Wirkung; Heilung, Zustände, Dauerschaden, Beschwörung nicht abbildbar. | `granted-rules.mjs` | Info | offen |
| B-032 | 7/8 | 171, 187, 196 | ❓ | Unsicher: Rüstungen stapeln; Doppel-1 im Zauber-VEW; Abwehrarten gegen Berührungszauber. | – | klären | offen |
| B-033 | 8 | 207 | ⚠️ | Palganischer −1-Modifikator bleibt bei angelegter Metallrüstung bestehen (Eingabefalle). | `armor.mjs` | niedrig | offen |
| B-034 | 9 | 205 | ℹ️ | Modul `binos-midgard6`: Zaubersalze erhalten `spellSkill: thaumaturgy` (Parser angepasst, 25 Salze, Foundry-Prüfung Stufe A ohne Fehler). | Modul | niedrig | behoben |
| B-035 | 2/7 | 76, 197, 339 | ℹ️ | Verwundet → Reflexe/Zähigkeit: S. 76/339 ja, S. 197 nennt nur Fertigkeiten. Code folgt S. 76/339. | `conditions.mjs` | Info | belassen |
| B-036 | 7 | 195, 197 | ❌ | Regelmodul „Schwere Verletzungen“ und einschränkende Sturzverletzung fehlten (zunächst als „erzählerisch“ eingestuft). | `injuries.mjs`, Active Effects | mittel | behoben (0.17.0) |
