# Änderungen

## 0.21.0 – Beiträge und Testerfeedback zusammengeführt

- Basis: vollständige Überarbeitung von **MrTheBino (0.15.0–0.20.0)** übernommen. Enthält unter anderem NSC-Baukasten und Besonderheiten, Nachtmodus, ProseMirror, VEW/EEW, Legenden/Schicksalsgaben sowie Active Effects und das optionale Verletzungsmodul. Die ursprünglichen Einträge folgen unten unverändert.
- MrTheBino im Systemmanifest und in den Mitwirkenden genannt.
- Waffen: Reichweite im Item bearbeiten; Anzeige in der Waffenübersicht.
- Waffen: bevorzugte Spezialisierung aus passenden Einträgen der besitzenden Spielfigur wählen. Beim Angriff vorausgewählt, weiterhin manuell änderbar. Fehlende oder unpassende Zuordnung gewährt keinen Bonus.
- Spezialisierung auf der Spielwerte-Seite anklicken, um den Würfeldialog mit dieser Vorauswahl zu öffnen. Bearbeiten weiter über „Besitz & Fähigkeiten“; dort zusätzlich „Würfeln“.
- Waffen, Rüstungen und Ausrüstung direkt in der Besitzübersicht an-/ablegen oder in den Rucksack legen/herausnehmen. „Bereit“ und „im Rucksack“ schließen sich aus.
- Ausrüstung: Kategorien „Ausrüstung“, „Kleidung“, „Andenken“ mit getrennten alphabetischen Listen. Bestehende Gegenstände bleiben unter Ausrüstung; keine automatische Umdeutung anhand des Namens.
- Winzige Gegenstände ausdrücklich markieren. Ihr einzelnes Gewicht entfällt; gemeinsam mit Münzen zählen je volle 100 Stück als Gewicht 1 (GRW S. 77).
- Rucksack ausdrücklich als solchen markieren. Je Rucksack Gewicht 2 Kapazität; verstauter Inhalt entlastet nur bis zur vorhandenen Kapazität. Fehlender Rucksack/Überfüllung wird angezeigt und der Überschuss mitgezählt (GRW S. 108). Getragene Kleidung zählt nicht zur Last.
- Schicksalsgaben-Tausch und Gradwechsel: Quellen und sämtliche Ersatzgaben vor Änderungen prüfen, neue Gaben zuerst anlegen, Ressourcenbuchung und Entfernen alter Gaben bei Schreibfehlern zurückrollen. Fehler beim Erstellen der Chatmeldung löst keine erneute Buchung aus.
- Installationspaket ohne node_modules, erzeugte Testberichte oder Testwelt-Sicherungen. Separates Quellpaket mit Tests und Entwicklungswerkzeugen.
- Prüfung: **379 lokale Tests bestanden**, Syntax aller Module geprüft. Keine neue Foundry-Oberflächenprüfung; alte 0.20.0-Berichte sind kein Nachweis für 0.21.0.
- Weiter offen: zentrale Serialisierung gleichzeitiger Schadensbuchungen mehrerer Clients. Je Treffer bis dahin eine Person für die Anwendung bestimmen.

## 0.20.0 – NSC-Bogen nach GRW S. 267–272 gestrafft

- Nebenfiguren nehmen keine Spezialisierungen, Gunst, Makel oder Schicksalsgaben mehr an (S. 267: keine Fertigkeiten, keine Gunst/Makel, keine Schicksalsmünzen). Die Gruppen fehlen unter „Besitz & Fähigkeiten“; vorhandene Einträge werden nicht gelöscht, sondern unter „Ausgeblendet“ gezeigt.
- Kompetenz zieht Bonus, LP- und AP-Maximum mit, solange diese noch den Baukastenwerten entsprechen (S. 271–272); angepasste Werte bleiben. Der Knopf „Werte aus Kompetenz übernehmen“ liegt im einklappbaren Baukasten.
- Neue Häkchen „Keine LP (Geisterwesen)“ und „Unendliche AP (Untote, Kunstwesen)“ (S. 270): LP bzw. AP bleiben bei Schaden unverändert, Anzeige „—“ bzw. „∞“; ohne LP nie verwundet und bei 0 AP „Gebannt“; mit unendlichen AP nie erschöpft und keine AP-Kosten für Zauber und aktive Abwehr.
- Gestrafft: Bonus nicht mehr in Kopfzeile und Seitenleiste doppelt; Schutz-Eingabe in „Rüstung & Zauberschutz“ statt in der Seitenleiste; Erläuterung der Zustände einklappbar; „Laufende Zauber & Konzentration“ nur bei Nebenfiguren mit Zaubern oder laufender Wirkung.
- Tests: Unit-Tests `npc-sheet.test.mjs` und Bogentest; Oberflächenszenarien `npc-kompetenz-zieht-mit`, `npc-angepasst-bleibt`, `npc-unendliche-ap`, `npc-geist-gebannt`, `npc-keine-gunst`.

## 0.19.1 – Vor- und Nachteile per Knopf

- Würfeldialog (Fertigkeiten, Resistenzen, Angriff, Abwehr, Zauber): „Zusätzliche Vorteile“ und „Zusätzliche Nachteile“ haben Knöpfe „−“ links und „+“ rechts neben dem Feld. Die Werte bleiben bei mindestens 0; Eintippen geht weiterhin.
- Tests: Unit-Test für das Zahlenfeld, Oberflächenszenario `ew-plus-minus-knoepfe`.

## 0.19.0 – Besonderheiten von Nebenfiguren

- Neuer Gegenstandstyp „Besonderheit“ (S. 268, 270): Titel + Text, beliebig viele je Nebenfigur, aus Kompendien ziehbar. Nur für Nebenfiguren; auf Spielfiguren wird das Anlegen mit Hinweis verhindert.
- NSC-Reiter „Spielwerte“: neue Box „Besonderheiten“ unter „Angriffe“ mit angereichertem Text (Würfelformeln, Verknüpfungen), Knopf „Chat“ (beachtet den Würfelmodus) und Löschen.
- Neues Feld „Moral“ an Nebenfiguren (S. 268), in derselben Box.
- Tests: Unit-Tests für Typ, Sperre und Chatkarte; Oberflächenszenarien `npc-besonderheiten` und `npc-besonderheit-nicht-fuer-spielfigur`.

## 0.18.1 – NSC-Angriffe

- Fehlerbehebung: Im NSC-Reiter „Spielwerte“ listet „Angriffe“ jetzt alle Waffen und Angriffsformen (Menge ungleich 0), nicht nur angelegte. Bisher erschienen neu angelegte Angriffe nur unter „Besitz & Fähigkeiten“.

## 0.18.0 – Allgemeiner VEW, Legenden und Schicksalsgaben

- Allgemeiner VEW (S. 170–171): Knopf „VEW“ im Figurenbogen, Gegenwurf über die Chatkarte durch Besitzer oder SL, Auswertung mit Sieger und Stufe oder Patt; Münz-Neuwurf zählt, Umwandlung gesperrt.
- Neuer Reiter „Legenden“: fünf Legenden mit Kategorie (S. 152). Schicksalsgaben mit Kategorie, W20-Nummer und Status „eingesetzt“.
- „Neuer Grad erreicht“: bisherige Gaben verfallen, je Legende eine Gabe ihrer Kategorie per 1W20, Grad +1, SchiM-Startwert wieder 3 (S. 153, 175). Einsetzen mit Chatkarte; Tausch einmal pro Sitzung für 3 SchiM; einzelne Gabe von Hand ziehen.
- Weltoption „Schicksalsgaben: Kompendium“ (leer = erstes Kompendium mit Gaben).

## 0.17.2 – ProseMirror in Gegenstandsbögen

- „Beschreibung & Notizen“ aller Gegenstandsarten als `<prose-mirror>`-Editor (`HTMLField`, Klartext-Migration wie im Hintergrund).
- Zauber-Chatkarte zeigt die Beschreibung angereichert als HTML; bisher erschienen HTML-Beschreibungen (z. B. aus Kompendien) als rohe Tags.

## 0.17.1 – ProseMirror im Hintergrund

- Hintergrund der Spielfigur (Erscheinung, Marotte, Motivation, Geschichte, Beziehungen, Sprachen, Legenden, Magische Ursprünge, Notizen) und Notizen der Nebenfigur nutzen Foundrys `<prose-mirror>`-Editor statt Textfeldern: angereicherte Anzeige (Verweise, Würfe, Geheimnisse), Bearbeiten-Knopf, Speichern über die Toolbar.
- Datenfelder sind jetzt `HTMLField`. Klartext älterer Versionen wird beim Laden in Absätze umgewandelt (`migrateData`); vorhandenes HTML bleibt unverändert.
- Der Hell/Nacht-Umschalter zeichnet die Bögen nicht mehr neu, damit offene Editoren offen bleiben.

## 0.17.0 – Regelmodul Schwere Verletzungen und Active Effects

- Würfelmodifikatoren aus Active Effects: Effekte erhöhen per Änderung `add` die Zähler `system.rollMods.(advantage|disadvantage).(skill.<Fertigkeit>|resistance.<Resistenz>|physical|all)`. Der Würfeldialog nennt jede beitragende Quelle und lässt sie für einen Wurf aussetzen. Funktioniert auch mit selbst angelegten Effekten.
- Regelmodul „Schwere Verletzungen“ (S. 195) als Weltoption, standardmäßig aus: Verletzung = Makel mit Häkchen „temporär“ und Einschränkungen (je 1 Nachteil), umgesetzt als übertragener Active Effect mit Token-Status „Schwer verletzt“. Karte „Verletzungen & Heilung“ unter den Zuständen mit Heilkunst-Tag (2W6+4 nach erstem Erfolg, Auswertung nach Schicksalsmünzen), Tag ohne Behandlung und magischer Heilung; Siegel am Porträt.
- Einschränkende Verletzung aus Stürzen (S. 197) als Status-Effekt (auch am Token-HUD), endet automatisch beim ersten LP-Gewinn.
- Ausgeschaltetes Modul unterdrückt alle Verletzungseffekte ohne Neuladen; Einträge bleiben gespeichert.

## 0.16.0 – Neue Gestaltung mit Nachtmodus

- Bögen nach dem Vorbild von Regelwerk und Druckbogen: Kupferlinien mit Raute, Porträt im Doppelring, Grad als Raute, Resistenzen als Medaillons, LP/AP mit Füllbalken, Schicksalsmünzen als Münzen, Spezialisierungen als Marken.
- Nebenfiguren als Bestiarium-Karte: Kompetenz als 10 Rauten, direkte Würfelknöpfe voller Bonus / halber Bonus / 1W3, LP/AP/Schutz, bereite Angriffe.
- Umschalter Hell / Nacht / Auto im Kopf jedes Bogens (Client-Einstellung je Spieler, auch in den Systemeinstellungen). „Auto“ folgt Foundrys Farbschema für Anwendungen. Chatkarten, Würfeldialog-Ergebnisse und Kampftracker-Panel wechseln mit.
- Schriften Lora und Source Sans 3 lokal eingebunden (SIL Open Font License, `assets/fonts/`). Alle Icons und Ornamente sind eigene SVG-Zeichnungen.

## 0.15.0 – Regelabgleich mit dem Grundregelwerk V1.01

Systematischer Abgleich gegen das GRW (Plan und Befunde: `docs/REGELABGLEICH.md`, Bericht: `docs/REGELABGLEICH-BERICHT.md`).

- Makel Verflucht (S. 137): kritischer Misserfolg ab einstellbarer Augenzahl (1 oder 2). Gilt für EW, VEW, Angriff, Abwehr, Zauber und Münzen.
- Waffenmerkmale mit Wirkung (S. 321): Scharf, Präzise, Verheerend +1 Schaden; Schwer gibt einen Nachteil auf Waffenangriffe (per Kraftakt aussetzbar). Bestehende Welten erhalten die Wirkungen über Merkmalskatalog-Schema 3.
- Nebenfiguren (S. 267, 271–272): Kompetenz 1–10 mit Baukasten-Vorschlag (Bonus 8+K, LP 10+K, AP 5×K) und Würfelstufen voller Bonus / halber Bonus / 1W3. Neue Nebenfiguren starten mit Werten von Kompetenz 1.
- Konzentration (S. 202): Ein geringer Erfolg hält die Konzentration; nur ein Misserfolg bricht ab.
- Zaubersalze (S. 205): Zauber können mit Thaumaturgie gewürfelt werden; dann kein Nachteil durch Metallrüstung.
- Schicksalsmünzen: Startwert je Sitzung (S. 175 Preis der Gabe), Makel-Münze je Makel einmal pro Sitzung (S. 174), Fluch der Verderbnis (S. 207), Spirituelle Kraft (S. 207).
- Tragkraft = Athletik, mindestens 10, plus Modifikator; Last aus Gegenständen und Münzen mit Anzeige Überlastet/Höchstlast (S. 77, 108).
- Erweiterte Erfolgswürfe (S. 172–173) als Chatkarte mit bis zu drei Phasen, Zusammenarbeit, Münzumwandlung und optionalem Ende bei Erreichen der Komplexität (Verhandlung, S. 254).
- Tests: Prüfvektoren aus Buchbeispielen (`tests/grw-*.test.mjs`) und Oberflächentests im echten Foundry (`npm run e2e`).

## 0.14.4 – Rast und SchiM-Protokoll

- Abgeschlossene Rast unter Durchatmen verbuchen. Nachtruhe, unterbrochene Nachtruhe und ganztägige Rast nach GRW S. 199. Die SL hält Spielzeit und Tagesgrenzen nach.
- Manuelle SchiM-Änderungen und Sitzungsreset mit Vorher-/Nachher-Wert im Chat. Buchungen über Wurfkarten behalten ihre bisherigen Meldungen.
- Wirkungsstärke beim Nachhalten ohne vorgetäuschten Eingabewert. Bei geringem Erfolg Stärke ausdrücklich festlegen.
- Konzentrationsabwehr, Störung, Probe, Neuladen und Abbruch im Foundry-Praxistest bestätigt.

## 0.14.3 – Ressourcenprotokoll, kompakte Dialoge und SchiM-Anzeige

- Direkte Änderungen aktueller LP/AP während eines laufenden Kampfes werden einmal im Chat protokolliert, mit Figur und Vorher-/Nachher-Werten. Gleichzeitige Änderungen stehen gemeinsam in einer Nachricht. Maximalwerte und unveränderte Werte bleiben still.
- Systemeigene Kosten, Schaden, Erstattungen und Durchatmen erzeugen keine zusätzlichen manuellen Änderungsmeldungen. Ressourcen nicht spielereigener Figuren werden nur SL/Besitzern mitgeteilt.
- Würfeldialog mit eigenem Inhaltsblock, kompakten Absatzabständen, breiterem Eingabebereich und begrenzter Scrollhöhe; Bestätigung bleibt außerhalb des scrollenden Inhalts.
- Nach Schicksalsmünzenbuchungen werden bestehende Original- und abhängige Chatkarten gezielt neu aufgebaut. Gültiges Ergebnis auf der Originalkarte mit „SchiM genutzt“; Zauberwirkung aktualisiert sich ebenfalls. Ursprüngliche Würfeldaten und separater Buchungsbeleg bleiben erhalten.
- 306 lokale Tests bestanden. Dialogdarstellung und reale Renderfunktionen für SchiM/Zauberwirkung lokal im Browser geprüft; Foundry-Clientabnahme ausstehend.

## 0.14.2 – Alphabetische Listen und Spezialisierungen

- Zauber, Waffen, Rüstungen, Ausrüstung, Gunst/Makel, Schicksalsgaben und Spezialisierungen werden innerhalb ihrer Listen deutsch alphabetisch sortiert. Die gespeicherte Item-Reihenfolge und die feste Fertigkeitsgruppierung bleiben erhalten.
- Spezialisierungen direkt im Hauptbogen über + im Titel oder + Spezialisierung bei der passenden Fertigkeit anlegen. Die Fertigkeit wird bei der zeilenweisen Anlage vorbelegt; bestehende Einträge öffnen ihren Itembogen.
- Originale Ursprungssymbole als eigenständige SVG-Bilddateien mit eingebetteten Original-PNGs und neuer URL-Kennung. Auch die bisherigen Platzhalterdateien enthalten jetzt die korrekten Symbole.
- Nutzerprüfung: Waffenwerte bearbeiten, Eisenhaut und Wirkungsende funktionieren; neues Layout positiv bestätigt.
- 298 lokale Tests bestanden. Zusätzlich Sortierung einschließlich Umlauten, unveränderte Originalreihenfolge, Fertigkeitsvorbelegung und Vorlagen geprüft; sechs Originalsymbole im Browser geladen und visuell geprüft.

## 0.14.1 – Korrekte Ursprungssymbole

- Die sechs Ursprungssymbole durch die bereitgestellten Originalgrafiken ersetzt: Chaotisch, Elementar, Harmonisch, Palganisch, Spirituell und Verdorben.
- Einheitliche 48-Pixel-Darstellung, ursprüngliche Bilddaten unverändert; Beschriftungen und Trennlinien außerhalb der sichtbaren Symbolfenster.
- Auswahlhäkchen, Mehrfachauswahl und zugängliche Namen bleiben erhalten; ausgewählte Symbole erhalten einen sichtbaren Rahmen.
- Drittgrafiken ausdrücklich von der MIT-Lizenz des Codes ausgenommen.
- 298 lokale Tests bestanden; alle sechs Symbolfenster im Browser visuell geprüft. Foundry-Clientprüfung ausstehend.

## 0.14.0 – Figurenbogen nach dem PDF-Vorbild

- Weißer Bogen mit orangefarbenen Serifentiteln, grauen Spielwerteflächen und ockerfarbenen Rüstungs-/Waffenbereichen. Eigene CSS-Gestaltung; keine eingebetteten PDF-Grafiken.
- Stets sichtbare Identitätsfelder, Gunst und Makel oben; Fertigkeiten mit zugeordneten Spezialisierungen links, Resistenzen, LP/AP, Durchatmen, Schicksalsmünzen, Rüstung und angelegte Waffen rechts.
- Angriffe, Schaden und das Öffnen angelegter Waffen direkt aus dem Spielwertebereich möglich.
- Zustände und laufende Zauber darunter; schmale Fenster ordnen die Hauptspalten untereinander an. Nebenfiguren erhalten dasselbe Farbkonzept.
- Wirkungsdauer: nur Kampfrunden automatisch; Züge, Minuten und andere Angaben bleiben manuell. Hinweis im Zauberbogen ergänzt; bestehende Berechnung unverändert.
- Vorläufige Symbole bleiben erhalten, bis die korrekten bereitgestellt werden.
- 298 lokale Tests bestanden; Handlebars mit realem Sheet-Kontext für alle drei Bereiche und Nebenfiguren gerendert. Lokale Chromium-Prüfung für breite/schmale Fenster; Foundry-Clientprüfung ausstehend.

## 0.13.0 – Konfigurierbare Zauberwirkungen und Eisenhaut

- Zaubergegenstände konfigurieren Rüstungsschutz, Vorteile und Nachteile für Fertigkeiten/Resistenzen über Wirkungszeilen.
- Neue bestätigte Zauberwirkungen lassen sich mit Dauer und Stärke nachhalten und durch SL/Zielbesitzer auf ein Ziel übernehmen.
- Schutz = Maximum aus bisherigem Rüstungsschutz und stärkstem Zauberschutz; gleichartige Vor-/Nachteile verwenden jeweils die stärkste Ausprägung.
- Derselbe Zauber auf demselben Ziel verlängert/verstärkt einen laufenden Effekt nicht. Gemeinsame Wirkungskennung über verschiedene Kopien/Zaubernde.
- Aktive Effekte bleiben an die ursprüngliche laufende Wirkung gebunden; Ende, Konzentrationsverlust und Quellenlöschung machen nur zugehörige Effekte unwirksam. Grundwerte bleiben unverändert.
- Schutzanzeige und eingehende Zauberwirkungen im Figurenbogen; automatische Berücksichtigung in Schaden und Würfeldialog, Schutzänderungen machen alte Schadensvorschauen ungültig.
- M6 · Beispielzauber mit Eisenhaut nach GRW S. 243 (Grad 3, Elementar, Geste, Schutz 4, 6 Runden). Stundenbegrenzung und Lernvoraussetzungen ausdrücklich manuell.
- 298 lokale Tests bestanden. Foundry-Clientabnahme ausstehend.


## 0.12.1 – Zauberdauer als Katalogauswahl

- Zauberdauer als Auswahl aus M6 · Zauberdauern, mit zehn im Arkanum gefundenen Zeitangaben einschließlich besonderer Kombinationen.
- Katalogeinträge lassen sich erweitern und direkt öffnen; bisheriger Text bleibt als kompatibler Wert/Sonderauswahl erhalten.
- Katalogupgrade von Version 2 ergänzt nur Zauberdauern, ohne andere Katalogeinträge neu anzulegen oder zu ändern.
- Vorläufige Ursprungssymbole bleiben bis zur Bereitstellung der korrekten Symbole unverändert.
- 273 lokale Tests bestanden; Foundry-Clientprüfung ausstehend.


## 0.12.0 – Zaubereingabe, automatische AP-Kosten und Konzentrationsfeedback

- Zauberfelder in gewünschter Reihenfolge; Quelle vereinheitlicht, Kosten in eigenem Abschnitt.
- Mehrere Ursprungshäkchen mit eigenen Vektorsymbolen; konkrete gelernte Variante vor dem Wurf wählen.
- Erweiterbare Kompendien für Ziele, Reichweiten und Dauereinheiten, mit GRW-basiertem Grundbestand. Bestehende Quellen-/Ausführungskataloge werden beim Upgrade nicht überschrieben.
- Wirkungsdauer aus Zahl und Deskriptor; einfache Altwerte erkannt, variable Sonderangaben und fehlende Referenzen erhalten.
- AP-Standard aus Grad 0–3 plus signiertem Modifikator/Rüstung, mindestens 1 AP. Regelübersicht zu Vergünstigungen und Ausnahmen in ZAUBERKOSTEN.md.
- Konzentrationsmeldungen zusätzlich als Chatbelege an Besitzer/SL. Andere konkrete Aktion mit Wurf beendet Konzentration auch bei Misserfolg (GRW S. 210).
- Offene V2-Figurenbögen bei Zeitänderungen ausdrücklich aktualisiert; verbleibende Runden sichtbar.
- 270 lokale Tests bestanden; Foundry-Clientabnahme steht aus.


## 0.11.0 – Laufende Wirkungen und Konzentration

- Bestätigte Zauberwirkungen aus dem Chat im Figurenbogen nachhalten: Ziel, Rundendauer, Konzentration, manuelles Ende und Daueränderung.
- Eigene Konzentrationseinträge für längere Zauberhandlungen oder manuell abgewickelte Wirkungen.
- Konzentration beschränkt Waffen- und Angriffszauber-Abwehr auf passive Reflexe; zusätzlicher Reflex-Nachteil, kumulativ zu vorhandenen Zuständen.
- LP-Verlust und neu eintretende Erschöpfung legen eine offene Konzentrationsprüfung an. Sturz/sonstige Störung über Bogenknopf.
- Kostenlose Willenskraftprobe, Schicksalsmünzen vor bestätigter Auswertung; Misserfolg beendet die bei der Störung konzentrierten Wirkungen.
- Rundenuhr mit SL-Autorität, Unterstützung synthetischer Tokenfiguren und Sprüngen; Rückwärtsnavigation stellt verbrauchte Dauer nicht wieder her. Ende wird gemeldet.
- Verbleibende Dauer im Figurenbogen und für Berechtigte im M6-Kampftracker. Private Wirkungen nur mit neutralem Namen im Figurenbeleg.
- 250 lokale Tests bestanden. Foundry-14.369-Abnahme ausstehend.


## 0.10.0 – Quellen und Zauberausführungen

- Ursprungsauswahl mit Chaotisch, Elementar, Harmonisch, Palganisch, Spirituell und Verdorben. Bekannte alte Schreibweisen werden erkannt; unbekannter Alttext wird erhalten.
- Regelwerk / Quelle als Auswahl plus separates Seitenfeld an allen bisherigen Gegenstandsbögen mit Seitenangabe. Bestehende Seitenzahlen bleiben erhalten; Quellen werden nicht geraten.
- Erweiterbare Item-Kompendien Verfügbare Quellen und Zauberausführungen, mit Grundregelwerk sowie Gedanke/Geste/Wort als Startbestand.
- Neuer Itemtyp Katalogeintrag mit Katalogart Quelle oder Zauberausführung. Auswahlen aus allen lesbaren passenden Kompendien; verlinkte Einträge lassen sich öffnen.
- Fehlende oder nicht lesbare Referenzen bleiben als gespeicherte Zuordnung erhalten. Einrichtung wiederholbar, ohne bestehende Einträge zu überschreiben.
- Zauber-Snapshots enthalten Quelle, Seite und Ausführung; Wirkungskarten zeigen diese Angaben.
- 225 lokale Tests bestanden; Foundry-Clientprüfung ausstehend.


## 0.9.1 – Zauberbogen und Würfe ohne Zielautomation

- Resistenz-Auswahl im Zauberbogen nur bei Einflusszaubern sichtbar; bisherige Zuordnung bleibt beim Wechsel erhalten.
- Eigenes Textfeld Ziel, unabhängig von Reichweite; Snapshot und Wirkungskarte übernehmen die Angabe.
- Einfluss-/Angriffszauber und Waffenangriffe: Keiner als Zielabwicklung, ohne markierten Token vorausgewählt. Wurf ohne Gegenwurf-/Wirkungs-/Schadensautomation; AP und Aktion bleiben regulär.
- Manuelle Vergleichswürfe erlauben Schicksals-Neuwurf, aber keine Misserfolgs-Umwandlung. Chat kennzeichnet manuelle Abwicklung.
- 211 lokale Tests bestanden; Foundry-Abnahme ausstehend.


## 0.9.0 – Verknüpfter Magieablauf

- Zauberbogen: normale, Einfluss- und Angriffszauber; Resistenz, Zauberdauer und optionale Schadensformel.
- Gemeinsamer Zauberwurf für mehrere Ziele; eigene Resistenz-/Abwehrwürfe mit Besitzerprüfung, AP-/Aktionskosten und Rundenschutz.
- Zielbezogene Wirkungsentscheidung mit farbigem Ergebnis und regelbezogenen Hinweisen; keine zusätzlichen Waffen-Fehlschlagskosten.
- Einmalige, gedeckelte AP-Erstattung bei kritischem Erfolg oder dokumentierte Wahl einer stärkeren Wirkung.
- Zauberschaden aus der Wirkungskarte mit anpassbarer Formel/Art, Zielbindung, Münzbudget und bestehendem Anwendungsablauf.
- Schicksalsmünzen berücksichtigen Zauber-VEW und abgeschlossene Wirkungen; unterbrochene Wirkungsmeldungen ohne doppelte Erstattung fortsetzen.
- Private Chatempfänger bleiben erhalten; keine geheimen Würfelergebnisse in neuen Actor-Belegen.
- 206 lokale Tests bestanden. Foundry-Clientabnahme ausstehend.


## 0.8.0

- Schicksalsmünzen-Aktionen an neuen öffentlichen EW- und Waffen-Schadenskarten.
- Vollständiger Neuwurf mit alten Boni/Vor-/Nachteilen und verbindlichem zweiten Ergebnis; Umwandlung normaler nicht vergleichender Misserfolge in geringe Erfolge.
- Natürliche 1: einmalige Gutschrift über die Chatkarte, kein Neuwurf; spätere Münzen werden nicht für den ursprünglichen Wurf freigegeben.
- Ergebnisänderungen werden für Kampfvergleich und Schadensanwendung verwendet. Abgeschlossene Folgen/Freigabe schließen das Änderungsfenster.
- Persistente Buchungen und Wiederaufnahme nach Chatfehler ohne erneute Ausgabe oder erneutes Würfeln.
- Konservative Begrenzung auf die aktuelle Originalprobe; alte und geheime Chatkarten sowie Sonderausgaben bleiben manuell.
- 175 lokale Tests bestanden. Foundry-/Mehrspieler-Abnahme steht aus.

## 0.7.3

- Native Token-Zugmarker nach Combat-Aktualisierungen ausdrücklich erneuern, einschließlich Rundenwechsel und Zugindex 0.
- Bestehenden aktuellen Zugmarker bei Canvas-Aufbau wiederherstellen.
- Tracker zeigt den aktuellen Teilnehmer, die sichtbare Reihenfolge und die Bedeutung des Richtungswurfs; Hinweis zum identischen Wechsel bei nur zwei Teilnehmern.
- 145 lokale Tests bestanden; Prüfung des tatsächlichen Tokenmarkers in Foundry steht aus.

## 0.7.2

- Richtungswurf und Aktionsbuchung verwenden aktuelle Combat-/Combatant-Dokumente statt möglicherweise veralteter Trackerreferenzen.
- Native Reihenfolge wird ausdrücklich synchronisiert; Kampfbeginn richtet den Zug auf die gewählte beginnende Figur aus.
- Bestehende Kämpfe können einen abweichenden tatsächlichen Beginn nach Bestätigung übernehmen, ohne verbrauchte Aktion oder AP zurückzusetzen.
- Fehlende erste Aktion wird mit dem Namen der erwarteten Figur gemeldet.
- 140 lokale Tests bestanden. Foundry-Abnahme steht aus.

## 0.7.1

- Kontrastfehler im M6-Trackerbereich behoben: eigene Hintergrund-, Text- und Schaltflächenfarben statt kaum lesbarer geerbter orangefarbener Schrift.
- Tracker-Schaltflächen in zwei Spalten mit lesbaren deaktivierten Zuständen und sichtbarem Tastaturfokus.
- 134 lokale Tests bestanden; visueller Foundry-Test der Korrektur steht aus.

## 0.7.0

- Native Kampftracker-Erweiterung mit Listen-/Tischreihenfolge einschließlich einmaligem W6 nach der ersten Aktion und optionaler statischer Initiative; 10 Sekunden pro Runde.
- Erste Aktion in Runde 1, Reihenfolge bei Gleichstand und gemeinsame SL-Gruppe werden berücksichtigt.
- Aktion und Bewegung pro konkretem Kampfteilnehmer; Rennen gewährt gegen Aktionsverbrauch eine weitere Bewegung.
- Verknüpfte Waffenangriffe und konkrete Zauber verbrauchen beim Wurf ihre Aktion; freie Aktionen bleiben ausdrücklich wählbar.
- Aktionsverzicht bei aktiver Abwehr setzt Verteidigungshaltung bis Rundenende. Bereits verbrauchte Aktion verhindert den erstmaligen Wechsel in die Haltung.
- Automatischer Zählerneustart je Rundenwechsel, GM-Korrektur, Schutz vor alten Dialogen und Rückgabe bei technischen Würfelfehlern.
- 134 lokale Tests bestanden; echter Foundry- und Mehrspieler-Test des Trackers steht aus.

## 0.6.1

- Nebenfiguren übernehmen getragenen Rüstungsschutz einschließlich Helm automatisch und zeigen den Gesamtwert schreibgeschützt an.
- Separater, vorzeichenbehafteter Modifikator für getragenen Schutz; Untergrenze 0.
- Ohne getragene Rüstung bleibt der manuelle Schutz editierbar. Der Wert bleibt beim Anlegen erhalten und wird nach dem Ablegen wieder verwendet.
- Chat-Schadensanwendung und manuelle Schadensvorgabe nutzen denselben Gesamtwert.
- 108 lokale Tests bestanden. Nutzerprüfung in Foundry steht aus; Zustandsautomatik aus 0.6.0 bestätigt.

## 0.6.0

- Zustandsbereich für Spiel- und Nebenfiguren mit Automatik aus LP/AP, zusätzlicher Aktivierung und ausgesetzten Wirkungen für Regelausnahmen.
- Erschöpfung und Verwundung werden als separate Nachteile zusätzlich zur Rüstung verrechnet; Quellen stehen im Dialog und Chat.
- Verwundung bei körperlicher Probe und bei Reflexen/Zähigkeit (GRW Seite 76); körperlicher Einsatz ist im Dialog korrigierbar.
- Einstellbare Verwundungsschwelle für Verwundbar und Würfelsperre bei 0 LP mit ausdrücklicher Ausnahme.
- Passive Reflexabwehr berücksichtigt Zustände; Aktionsverzicht bleibt bei Erschöpfung mit Nachteil möglich. Letzte AP wirken sich erst auf folgende Würfe aus.
- Schutz vor geänderten Zuständen während eines geöffneten Dialogs.
- 102 lokale Tests bestanden; 15 Vorlagenvarianten mit Modellvorgaben technisch geprüft. Foundry-Client-Prüfung der neuen Oberfläche und Abläufe steht aus.

## 0.5.2

- Waffen und Rüstungen: Verfügbarkeit und Kosten als speicherbare Textfelder; Kosten einschließlich Währungsangabe. Bestehende Gegenstände erhalten leere Vorgaben.
- Rüstungsauswahl heißt entsprechend der Tabelle „Einschränkungen“.
- Angelegte Waffen zeigen „angelegt“ in der Gegenstandsliste des Figurenbogens.

## 0.5.1

- Angriff und Abwehr stehen im Chat und in der Schadensbestätigung jeweils auf einer eigenen, fett gedruckten Ergebniszeile.
- Erfolge sind grün, Misserfolge rot, Patt neutral; kritische Ergebnisse erscheinen zusätzlich in Großbuchstaben.
- Einzelne Fertigkeits-, Resistenz- und Zauberwürfe verwenden dieselbe Ergebnisdarstellung. Vergleichende Würfe bleiben bis zum Gegenwurf ohne vorzeitige Erfolgsentscheidung.
- Nutzerprüfung von 0.5.0: Schwertangriff mit passiver Abwehr, korrekter LP-Abzug und Schutz vor doppelter Schadensanwendung bestätigt.

## 0.5.0

- Waffenbutton Angriff mit Zielwahl und verknüpfter Abwehr über Chatkarten.
- Passive und aktive Abwehr, 2 AP oder protokollierter Aktionsverzicht; Bonuswerte für Nebenfiguren.
- Vergleichende Trefferentscheidung einschließlich natürlichen 1/20 und Patt.
- AP-Verluste bei misslungenen Angriffen; kein LP-Verlust durch diese reinen AP-Kosten.
- Schadensvorbereitung mit zulässiger Schadensart und +2 bei kritischem Abwehr-Misserfolg.
- Wiederholschutz und Rechteprüfung für Abwehr und Abschluss; kritische Bonuseffekte bleiben wählbar und manuell.
- 87 lokale Tests bestanden; 15 Vorlagenvarianten technisch geprüft. Client-/Mehrspielertest des neuen Ablaufs steht aus.

## 0.4.0

- Waffen-Schadenswürfe speichern Quelle, Wert von Durchdringend und anvisierte Token-UUIDs in der Chatkarte.
- Neue Chataktion zur Schadensanwendung mit ausdrücklicher Ziel-/Schadensartwahl und LP/AP-Vorschau.
- Durchdringend reduziert ausschließlich den wirksamen LP-Schutz bei schwerem Schaden.
- Zielrechte, konkrete nicht verknüpfte Tokens und sichtbare Würfelinhalte werden berücksichtigt. Anwendungsbelege verhindern eine erneute Anwendung derselben Nachricht auf dieselbe Figur.
- Merkmalsdefinitionen besitzen einen editierbaren Waffen-Automatikschlüssel. Standard-Durchdringend wird schonend ergänzt; vorhandene Inhalte bleiben erhalten.
- Manueller Schaden bleibt als separater Ablauf verfügbar.
- 65 lokale Tests und 15 Vorlagenvarianten geprüft. Chataktion und Mehrspielerablauf noch im tatsächlichen Foundry-Client zu bestätigen.

## 0.3.0

- Angelegte Rüstung ergänzt passende Fertigkeitswürfe um einen Nachteil; Quellen stehen im Dialog und Chat.
- Zusätzliche Vor- und Nachteile werden mit dem Rüstungsnachteil verrechnet. Einzelausnahmen lassen sich im Dialog kennzeichnen.
- Zusätzliche Zauber-AP angelegter Rüstung werden beim Zaubern berücksichtigt.
- Gemeinsamer Zauberbutton ersetzt getrennte AP-Zahlung und EW. Abbruch und fehlende AP verbrauchen nichts; der Wurf mit den letzten AP ist möglich.
- Merkmalswirkungen werden anhand der verlinkten Definitionen ermittelt. Neue Zuordnungen speichern zusätzlich den Nachteilsschlüssel für nicht verfügbare Quellen.
- 49 lokale Tests und 15 Vorlagenvarianten geprüft. Rüstungsautomatisierung noch im tatsächlichen Foundry-Client zu bestätigen.

## 0.2.1

- `penaltySkill` erlaubt jetzt ausdrücklich den leeren Wert für Gegenstände ohne zugeordneten Rüstungsnachteil. Damit wird die gemeldete Validierungsursache für Waffen und Kompendium-Einträge beseitigt.
- Optionale Freitexte erlauben leere Werte ebenfalls ausdrücklich.
- Fehlgeschlagene Gegenstandsanlage wird abgefangen; kein Zugriff mehr auf einen nicht vorhandenen Bogen.
- Kompendium-Ersteinrichtung prüft die tatsächlich zurückgegebenen Dokumente. Eine leere Rückgabe zählt nicht als Erfolg.
- Die Einrichtung aus 0.2.0 wird einmal erneut geprüft. Fehlende Grunddaten werden ergänzt; vorhandene Einträge werden nicht überschrieben.
- 35 lokale Tests bestanden, einschließlich Schema-Verträgen für Standardwerte und alle Grundeinträge. Noch keine eigene Foundry-Laufzeitprüfung.

## 0.2.0

- Erweiterbare Merkmalsdefinitionen als neuer Gegenstandstyp.
- Zwei Weltkompendien mit 20 Waffenmerkmalen und vier Rüstungsnachteilen werden beim ersten GM-Start eingerichtet.
- Dynamische Merkmalsauswahl mit Checkboxen, Zahlenwerten und Links zur Quelle.
- Zusätzliche Zauber-AP bei Rüstungen als separates Zahlenfeld.
- UUID-Zuordnungen, Erhalt fehlender Quellen und schonende Übernahme alter Freitexte.
- 29 automatisierte Tests; 15 Vorlagenvarianten kompiliert.
- Darstellung und Fensterbuttons von 0.1.2 durch den Nutzer bestätigt. Neue Kompendiumabläufe noch im tatsächlichen Foundry-Client zu prüfen.

## 0.1.2

- Fertigkeiten in die fünf Blöcke des Druckbogens gegliedert. Jeder Block hat eine beschreibende Überschrift und ein eigenes SVG-Symbol.
- Fertigkeiten innerhalb eines Blocks werden durchgehend von oben nach unten gelesen.
- Allgemeine Buttonformatierung auf den Bogeninhalt begrenzt. Die Fensterschaltflächen behalten dadurch Foundrys Symbolschrift für Schließen, Minimieren und weitere Fensteraktionen.
- Keine Änderung an gespeicherten Figurenwerten.

## 0.1.1

- Fehlendes Feld `compatibility.verified` im Systemmanifest ergänzt: Entwicklungsziel Foundry 14.369. In 0.1.0 wurde das System erkannt, jedoch bei der Welterstellung nicht angeboten.
- Kompatibilitätsbereich bleibt auf Generation 14 begrenzt; `maximum: 14` bezeichnet die gesamte Generation, nicht nur Build 0.
- Paketversion und Versionsanzeige aktualisiert.
- Dokumentation korrigiert: Die Kompatibilitätsdeklaration ist kein Nachweis einer vollständigen Client-Abnahme.

Keine Änderung an Spielfiguren- oder Gegenstandsdaten. Kein Zugriff auf bestehende Welten erforderlich.
