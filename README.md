# Midgard 6 – Community-System · Alpha 0.21.0

Inoffizielles Community-System für **Midgard – Legenden von Damatu**, Zielplattform **Foundry VTT 14.369**. Version 0.21.0 führt die Überarbeitung von **MrTheBino (0.15.0–0.20.0)** mit dem anschließenden Testerfeedback zusammen. Seine Beiträge zu Code, Regelabgleich, Gestaltung und Tests sind Bestandteil dieser Version.

Die Kompatibilitätsangabe ist kein Testnachweis. Die vorhandenen Foundry-Testberichte der Ausgangsversion beziehen sich auf 14.368; für die neuen Änderungen wurden lokale Tests ausgeführt. Die Prüfschritte für Foundry stehen in `docs/TESTPLAN-0.21.0.md`. Vor einem Update die Welt sichern und die neue Version zunächst mit einer Kopie testen.

## Installation

1. Foundry beenden.
2. Die ZIP-Datei in das **Benutzerdatenverzeichnis** unter `Data/systems/` entpacken. Das Ergebnis muss `Data/systems/midgard6/system.json` sein. Nicht in das Programmverzeichnis entpacken und keinen zusätzlichen Unterordner anlegen.
3. Foundry starten. Bei den Spielsystemen muss **Midgard 6 – Community-System (Alpha)** erscheinen.
4. Eine neue Testwelt mit diesem System erstellen und starten.
5. Unter Figuren eine **Spielfigur** oder **Nebenfigur** erstellen.

Alternativ nach Veröffentlichung des ersten GitHub-Releases in Foundry unter **Spielsysteme → System installieren → Manifest-URL** diese Adresse eintragen:

`https://github.com/TalonZorch/foundry-midgard6/releases/latest/download/system.json`

Die Adresse ermöglicht Installation und Updates aus freigegebenen GitHub-Releases. Der Entwicklungsstand auf `main` wird dabei nicht unmittelbar verteilt. Der Quellcode ist vollständig im Paket enthalten. GitHub-Quellarchive über „Code → Download ZIP“ sind keine fertig gepackten Foundry-Installationsarchive.

Fehler und Wünsche bitte als [Issue](https://github.com/TalonZorch/foundry-midgard6/issues) melden. Hinweise zur Mitarbeit und zu Releases: [CONTRIBUTING.md](CONTRIBUTING.md).

## Enthalten

- Figurenbogen mit 23 Fertigkeiten in fünf visuell getrennten Gruppen mit Überschriften und eigenen SVG-Symbolen, drei Resistenzen, LP/AP, Grad, Erfahrung, Schicksalsmünzen, Durchatmen, Hintergrund und Geld.
- Separater Nebenfigurenbogen mit einem festen Bonus, LP/AP, Rüstungsschutz und Notizen. Ab 0.19.0 mit **Besonderheiten** (eigener Gegenstandstyp, beliebig viele Einträge aus Titel und Text, S. 268, 270) und einem Feld **Moral** unter Spielwerte. Ab 0.20.0 nach GRW S. 267 ohne Spezialisierungen, Gunst, Makel und Schicksalsgaben; Kompetenz zieht Baukastenwerte mit; Häkchen für „Keine LP“ und „Unendliche AP“ (S. 270).
- Gegenstandsbögen für Waffen, Rüstung, Ausrüstung, Zauber, Spezialisierungen, Gunst, Makel, Schicksalsgaben und verlinkbare Merkmalsdefinitionen.
- Einträge direkt auf der Figur anlegen, öffnen und löschen; Foundry-Standardablauf für das Ablegen von Gegenständen auf Figuren vorbereitet, noch im echten Client zu prüfen.
- EW mit W20, Spezialisierungsbonus Stufe + 1 und verrechneten Vor-/Nachteilen. Natürliche 1/20 haben Vorrang vor dem Gesamtergebnis.
- Waffen-Schadenswürfe mit Quellen- und Zielzuordnung sowie bestätigter Anwendung aus dem Chat. Durchdringend reduziert bei schwerem Schaden den wirksamen LP-Schutz. Zusätzlich bleibt die manuelle Schadensanwendung verfügbar.
- Durchatmen mit W6, AP-Obergrenze und verbleibenden Anwendungen.
- Schicksalsmünzen im Bogen verwalten und ab 0.8.0 an neuen öffentlichen EW-/Waffen-Schadenskarten einsetzen; Sitzungsbeginn setzt nach Bestätigung auf 3. Mehr als 3 Münzen während der Sitzung sind möglich.
- Zauberbutton mit gemeinsamem Würfeldialog und AP-Zahlung einschließlich angelegter Rüstung. Abbruch oder zu wenig AP erzeugen keinen Verbrauch.

## Bedienung

Werte speichern beim Ändern. Vor einer Bogenaktion werden die aktuellen Felder zusätzlich gespeichert. Fertigkeits- und Resistenznamen anklicken, um den Würfeldialog zu öffnen. Spezialisierungen zuerst unter **Besitz & Fähigkeiten** anlegen, einer Fertigkeit zuweisen und ihre Stufe setzen. Im Dialog wird nur eine passende Spezialisierung angewendet.

Vor- und Nachteile werden als Anzahl eingegeben. Zwei Vorteile und ein Nachteil ergeben einen Vorteil; es werden trotzdem höchstens zwei W20 gewürfelt. Erschöpfung und Verwundung werden ab 0.6.0 automatisch eingerechnet. Weitere Zustände und Ausrüstung berücksichtigt die SL manuell durch diese Eingaben.

Für Waffen-Schaden Foundry-Notation verwenden: `1d6+2`, nicht `1W6+2`. Der Waffenbutton **Angriff** eröffnet ab 0.5.0 einen verknüpften Schlagabtausch mit anschließender Abwehr. Der separate Schadenbutton bleibt für manuell entschiedene Treffer verfügbar.

Bei **Schaden anwenden** den wirksamen Schutz für den konkreten Treffer selbst eintragen. Leichter Schaden kostet AP; wenn bereits vor dem Treffer 0 AP vorhanden sind, stattdessen 1 LP. Schwerer Schaden kostet AP in voller Höhe und LP abzüglich Schutz. Dieser Dialog ersetzt die Entscheidung der SL über die Schadensart nicht.

Durchatmen kostet im Spiel einen Zug; die Zeit wird nicht automatisch weitergeschaltet. Verbleibende Anwendungen nach ausreichendem Schlaf selbst zurücksetzen. Die Grundwerte einer neuen Spielfigur sind Startwerte vor Verteilung der Erschaffungspunkte, kein fertiger Charakter.

## Grenzen dieser Alpha

- Keine automatische Charaktererschaffung, Punkteprüfung, Steigerung oder Ableitung der Ressourcen-Maxima. Nebenfiguren erhalten ab 0.15.0 einen Baukasten-Vorschlag aus der Kompetenz.
- Verwundung und Erschöpfung werden ab 0.6.0 automatisch berücksichtigt; Gunst/Makel und sonstige Zustände bleiben manuell. Rüstungsnachteile sind ab 0.3.0 automatisiert.
- Natürliche 1 bieten ab 0.8.0 an neuen öffentlichen EW-Karten eine einmalig verbuchbare Münzgutschrift. Alte/geheime Würfe werden weiter manuell abgewickelt.
- Münzgeschenke, Geistesblitze, Gunst-Einsatz und Wiederholungen anderer Würfeltypen (z. B. Durchatmen) bleiben manuell. Makel-Münzen (je Makel einmal pro Sitzung), Startwert je Sitzung und Fluch der Verderbnis sind ab 0.15.0 eingebunden.
- Initiative und Aktionsverwaltung sind ab 0.7.0 an Foundrys Kampftracker angebunden. Keine automatische Zonenbewegung, frei wählbaren kritischen Kampfeffekte oder automatische Zaubereffekte. Verknüpfte Angriffs-/Abwehrwürfe sind ab 0.5.0 vorhanden.
- VEW: Waffenangriffe und Zauber sind verknüpft; allgemeine VEW gibt es ab 0.18.0 über den Knopf „VEW“. EEW gibt es ab 0.15.0 als Chatkarte.
- Tragkraft und Last werden ab 0.15.0 abgeleitet (Anzeige, keine automatischen AP-Kosten bei Bewegung). Legenden und Schicksalsgaben haben ab 0.18.0 einen eigenen Reiter; Erfahrung ist ein Eingabefeld, Steigerungen werden nicht berechnet. Gewicht hat nur ganze Zahlen; winzige Gegenstände werden als Stückzahl erfasst. Ab 0.21.0 mit Rucksackverwaltung, Kleidung und Andenken.
- Von den Waffenmerkmalen wirken Durchdringend, Schaden +X (Scharf, Präzise, Verheerend) und Schwer (nur beim Angriff). Lang, Parierwaffe, Deckung, Schild umgehen usw. bleiben manuell.
- Merkmalskompendien enthalten Namen und Seitenverweise, keine Originalgrafiken oder übernommenen Regelbeschreibungen. Öffentliches Hosting und Aufnahme ins Foundry-Verzeichnis stehen noch aus.
- Die Sperre der Schadensanwendung ist weiterhin clientbezogen. Zwei gleichzeitig bestätigende Clients sind nicht zentral serialisiert. Bis zur Behebung soll je Treffer nur eine Person Schaden anwenden. Aktionen derselben Bogeninstanz werden gegen Doppelklicks gesperrt.
- Datenmigrationen zwischen künftigen Systemversionen sind noch nicht implementiert. Testwelt vor jedem Update sichern.

## Prüfung

`npm test` im Systemordner benötigt Node.js ab Version 20 und keine zusätzlichen Pakete. `npm run e2e` startet eine lokale Foundry-Installation headless und prüft die Regeln über die echte Oberfläche (Entwicklungsabhängigkeit `playwright-core`, siehe `tools/e2e/run.mjs`). Die Tests prüfen Regelgrenzen und ausgewählte Aktionen mit einer nachgebildeten Foundry-Umgebung. Sie ersetzen keine Prüfung des tatsächlichen Foundry-Clients.

Die erste lokale Abnahme ist in `docs/TESTPLAN.md` beschrieben. Bekannte technische Annahmen und Quellen stehen in `docs/ENTWICKLUNG.md`.

## Darstellung

Rechts oben in jedem Bogen: **Hell**, **Nacht** oder **Auto** (folgt Foundrys Farbschema für Anwendungen). Die Wahl gilt je Spieler und ist auch unter Systemeinstellungen → „Darstellung der Bögen“ zu finden.

## Regelmodul Schwere Verletzungen

Unter Systemeinstellungen „Regelmodul: Schwere Verletzungen (S. 195)“ einschalten. Danach erscheint im Spielfigurenbogen unter den Zuständen die Karte „Verletzungen & Heilung“. Eine Verletzung ist ein Makel mit Häkchen „Schwere Verletzung“; ihre Nachteile wirken als Active Effect. Eigene Effekte können Würfe ebenso beeinflussen: Änderung `add` mit Wert 1 auf z. B. `system.rollMods.disadvantage.skill.melee` oder `system.rollMods.advantage.all`.

## Veröffentlichung und Lizenz

Inoffizielles Community-Projekt, keine Verbindung oder Freigabe durch Pegasus Spiele behauptet. Eigenständig erstellter Programmcode steht unter MIT-Lizenz, siehe `LICENSE`. Die Schriften Lora und Source Sans 3 stehen unter der SIL Open Font License (`assets/fonts/OFL-*.txt`). Diese Lizenz umfasst keine Rechte an Midgard, Damatu, Verlagsmarken oder fremden Inhalten. 


## Merkmalskataloge ab 0.2.0

Beim ersten Weltstart als aktiver GM legt das System zwei **Weltkompendien** an:

- **M6 · Waffenmerkmale**: 20 Einträge, einschließlich besonderer Waffenmerkmale.
- **M6 · Rüstungsmerkmale**: Beweglichkeit, Heimlichkeit, Wahrnehmung und Zaubern als vier auswählbare Nachteile.

Die Einträge enthalten Namen, Seitenverweise und technische Angaben, keine übernommenen Regelbeschreibungen. Eigene Erläuterungen können direkt im Eintrag ergänzt werden. Die Kompendien liegen in der Welt und werden bei einem Systemupdate nicht überschrieben.

Waffen und Rüstungen zeigen die passenden Merkmale als Checkboxen. **Eintrag öffnen** führt zur Quelle. Bei Merkmalen mit Zahlenwert steht ein zusätzliches Feld zur Verfügung, zum Beispiel **Durchdringend: 2**. Rüstungen haben außerdem **Zusätzliche AP beim Zaubern** als eigenes Zahlenfeld; dies ist unabhängig vom Nachteil auf Zaubern.

### Ohne Code erweitern

1. Eines der Merkmalskompendien öffnen und gegebenenfalls entsperren.
2. Einen neuen Eintrag vom Typ **Merkmal** erstellen, entweder über die Kompendiumoberfläche oder in der Gegenstandsübersicht und anschließend ins Kompendium ziehen.
3. **Verwendbar für** auf Waffe, Rüstung oder beides setzen. Optional **Merkmal hat einen Zahlenwert** aktivieren und diesen Wert benennen.
4. Für einen Rüstungsnachteil optional die betroffene Fertigkeit zuweisen. Diese Angabe ist Metadatum für spätere Automatisierung.
5. Im Waffen-/Rüstungsbogen **Liste aktualisieren** anklicken oder den Bogen neu öffnen.

Die Abfrage berücksichtigt alle für den Nutzer lesbaren Gegenstandskompendien mit passenden Einträgen vom Typ Merkmal, auch eigene Kompendien. Bei gleichnamigen Einträgen zeigt die Herkunftszeile die Quelle. Spielende brauchen Leserechte am Kompendium; beim Anlegen der Grundkataloge werden Beobachterrechte eingerichtet.

Die Zuordnung wird über die UUID gespeichert. Eine Umbenennung der Quelle hebt die Zuordnung nicht auf. Wird die Quelle gelöscht oder unzugänglich, bleibt die bisherige Zuordnung sichtbar und kann ausdrücklich entfernt werden. Bereits zugeordnete Quellen werden nicht durch neue gleichnamige Einträge ersetzt.

Die Grundkataloge werden nur einmal automatisch gefüllt. Änderungen und bewusst entfernte Einträge bleiben beim nächsten Start bestehen. **Grundkataloge anlegen / ergänzen** ergänzt nach Bestätigung fehlende Grundeinträge, ohne vorhandene Einträge zu überschreiben; dafür muss der aktive GM angemeldet sein. Eigene Ergänzungen sollten neue IDs verwenden und keine Grundeinträge durch Löschen/Neuanlegen mit derselben ID ersetzen.

Alte Waffenmerkmale und Rüstungsnachteile aus Version 0.1.x bleiben als Freitext unter einem aufklappbaren Abschnitt erhalten. Eindeutig erkannte Namen werden für die neue Auswahl vorgeschlagen und beim nächsten Speichern übernommen. Nicht erkannte Angaben können manuell zugeordnet werden. Durchdringend wird ab 0.4.0 im Waffen-Schadensablauf berücksichtigt; weitere Waffenmerkmale bleiben manuell. Die zugeordneten Rüstungsnachteile und zusätzlichen Zauber-AP werden ab 0.3.0 automatisch berücksichtigt.


### Korrektur 0.2.1

Der Fehler `penaltySkill: may not be a blank string` ist im Datenmodell korrigiert. Beim ersten aktiven GM-Start mit dieser Version werden die Grundkataloge einmal nachgeprüft und gegebenenfalls vervollständigt. Bestehende Einträge und Änderungen bleiben erhalten. Die Kompendien müssen nicht gelöscht werden. Wenn ein bestehendes Kompendium gesperrt ist und Einträge fehlen, meldet das System dies; dann das betroffene Kompendium entsperren und im Gegenstandsbogen die Einrichtung erneut auslösen.


## Rüstungsautomatisierung und Zaubern ab 0.3.0

Nur Rüstungsgegenstände **auf der Figur**, bei denen **Angelegt / bereit** aktiviert ist und die Menge nicht 0 beträgt, beeinflussen Würfe. Ein Gegenstand in der globalen Gegenstandsübersicht ist noch nicht von einer Figur angelegt.

- Die Merkmalsdefinition legt über **Zugeordneter Rüstungsnachteil** fest, ob Beweglichkeit, Heimlichkeit, Wahrnehmung oder Zaubern betroffen ist. Der Name allein bewirkt nichts. Umbenannte oder neu angelegte Definitionen funktionieren über diese Zuordnung.
- Eine betroffene Fertigkeit erhält einen Rüstungsnachteil. Mehrfache Markierungen desselben Nachteils erzeugen keinen weiteren Rüstungsnachteil. Der Dialog nennt die verursachenden Rüstungsgegenstände.
- Weitere Vor-/Nachteile werden in den Feldern **Zusätzliche Vorteile / Nachteile** eingegeben und zusammen mit dem Rüstungsnachteil verrechnet. Für eine Regelausnahme lässt sich der Rüstungsnachteil für diesen einzelnen Wurf aussetzen; das wird im Chat kenntlich gemacht.
- Der eingetragene Wert **Zusätzliche AP beim Zaubern** wirkt unabhängig von den Nachteilscheckboxen. Damit lässt sich etwa eine Sternensilberrüstung ohne Zaubern-Nachteil, aber mit zusätzlichen AP-Kosten abbilden. Die eingetragenen Zuschläge aller angelegten Rüstungsgegenstände werden addiert; nur tatsächlich getragene Gegenstände als angelegt markieren.

**Zaubern (X AP)** ersetzt die bisher getrennten Schaltflächen für Zauber-EW und AP-Zahlung. Im Dialog stehen die Basiskosten, der Rüstungszuschlag und die Gesamtkosten. Bestätigen bezahlt die AP und führt einen Zaubern-EW aus. Abbrechen oder fehlende AP ändern keine Ressourcen. Auch wenn die Zahlung die AP genau auf 0 bringt, wird der bereits bezahlte Wurf ausgeführt. Bei einem technischen Fehler vor der Wurfauswertung werden die abgezogenen AP wiederhergestellt, sofern zwischenzeitlich keine andere AP-Änderung erfolgte.

Ab 0.12.0 ergeben sich die Standardkosten automatisch aus dem Grad: Grad 0 kostet 1 AP, Grad 1–3 kosten 3 AP pro Grad. Vergünstigungen oder Mehrkosten über AP-Kosten-Modifikator; zusammen mit Rüstungszuschlägen mindestens 1 AP. Gunst und Umstände werden nicht aus Itemnamen erkannt. Der allgemeine Fertigkeitsbutton **Zaubern** hat keinen konkreten Zauber zugeordnet und zieht deshalb keine AP ab. Ab 0.9.0 führt die Chatkarte zur Wirkungsbestätigung und kann bei kritischem Erfolg einmalig die Hälfte der bezahlten AP erstatten. Frei bestimmte Wirkungen bleiben bei der SL.

Verlinkte Definitionen werden beim Wurf neu gelesen. Bestehende Zuordnungen aus 0.2.1 funktionieren damit ohne erneute Auswahl. Neu gespeicherte Zuordnungen behalten zusätzlich die betroffene Fertigkeit als Rückfallwert. Ist eine Quelle nicht verfügbar, zeigt der Dialog an, ob dieser Rückfallwert verwendet wird oder die Wirkung manuell geprüft werden muss.

Beispielprüfung: Kettenrüstung anlegen, Beweglichkeit und Zaubern markieren, zusätzliche AP auf 1 setzen. Ein EW Beweglichkeit verwendet ohne weitere Umstände zwei W20 und den niedrigeren. Mit einem zusätzlichen Vorteil wird ein W20 verwendet. Ein Zauber mit 3 Basis-AP kostet 4 AP.


## Waffen-Schadensanwendung ab 0.4.0

### Ablauf

1. Waffe auf der Figur anlegen und **Durchdringend** als Merkmal auswählen; den Wert an der Waffe setzen, beispielsweise 2.
2. Optional einen oder mehrere Tokens anvisieren. Den **Schaden**-Button der Waffe betätigen. Die neue Chatkarte speichert Waffe, gewürfelten Schaden, Durchdringend und die zu diesem Zeitpunkt anvisierten Tokens.
3. In der Chatkarte **Schaden anwenden** anklicken. Bei genau einem ursprünglich anvisierten Token ist dieser vorausgewählt. Bei mehreren muss ein Ziel ausdrücklich gewählt werden. Ohne ursprüngliches Ziel werden aktuelle anvisierte Tokens und bearbeitbare Weltfiguren angeboten.
4. **Schwer** oder **Leicht** bewusst wählen. Rüstungsschutz und Durchdringend lassen sich für Sonderfälle korrigieren. Ein leeres Schutzfeld bedeutet automatische Ermittlung; die Zahl 0 ist eine ausdrückliche Korrektur.
5. **Ergebnis prüfen** zeigt Ziel, Waffe, Schutzrechnung sowie LP/AP vor und nach der Anwendung. Erst **Schaden anwenden** in dieser Vorschau ändert Ressourcen.

Beispiel: 5 schwerer Schaden, Schutz 4, Durchdringend 2. Der wirksame Schutz beträgt 2; das Ziel verliert 3 LP und 5 AP. Bei leichtem Schaden verändert Durchdringend nichts. Bei bereits 0 AP kostet leichter Schaden stattdessen 1 LP.

### Ziel und Rechte

Nur SL oder Besitzer einer Zielfigur können deren Ressourcen ändern. Ein Spieler kann einen Schadenswurf gegen einen gegnerischen Token erstellen; dessen Anwendung übernimmt die SL über dieselbe Chatkarte. Es gibt keine automatische Rechteerweiterung und keinen Socket, der Spieleränderungen an fremden Figuren ausführt.

Bei Spielfiguren wird der Schutz der angelegten Rüstungsgegenstände einschließlich Helm addiert. Nur tatsächlich getragene Rüstung als angelegt markieren. Bei Nebenfiguren wird ab 0.6.1 getragene Rüstung einschließlich Modifikator verwendet. Ohne getragene Rüstung gilt der editierbare manuelle Schutz. Der manuelle Schutz wird nicht zusätzlich zur Rüstung addiert.

Für Tokens wird die konkrete Token-UUID gespeichert und aufgelöst. Nicht verknüpfte Tokens verändern damit ihren eigenen synthetischen Actor, nicht die gemeinsame Basisfigur. Gelöschte Ziele werden nicht stillschweigend durch eine Basisfigur ersetzt. Andere Ziele lassen sich weiterhin ausdrücklich auswählen.

Jede Anwendung speichert mit den Ressourcen einen Beleg auf der Zielfigur. Derselbe Schadenswurf kann auf dieselbe Figur nur einmal über diesen Ablauf angewendet werden; verschiedene nicht verknüpfte Tokens gelten als verschiedene Ziele. Veränderte LP/AP oder Schutzwerte während der Vorschau führen zum Abbruch statt zur Anwendung eines veralteten Ergebnisses. Vollständig gleichzeitige Schreibvorgänge mehrerer Clients sind damit keine serverseitige Transaktion und müssen noch im Mehrspielerbetrieb geprüft werden. Die Belege werden derzeit nicht automatisch gelöscht.

### Erweiterbare Waffenwirkungen

Die Merkmalsdefinition besitzt neu **Automatische Waffenwirkung**. Für Durchdringend ist dort **Durchdringend (Rüstungsschutz reduzieren)** hinterlegt. Eigene Definitionen können dieselbe Automatik nutzen; Zahlenwert und Bezug werden beim Speichern bereitgestellt. Namen und Beschreibungen sind frei änderbar, ohne die Wirkung zu verlieren. Bei mehreren zugeordneten Durchdringend-Einträgen zählt der höchste Wert statt einer Addition.

Beim ersten aktiven GM-Start ergänzt die Version nur den neuen Automatikschlüssel am bekannten Standard-Durchdringend-Eintrag. Namen, Beschreibungen und andere Inhalte werden nicht überschrieben. In bereits erfolgreich eingerichteten Welten werden dabei auch keine absichtlich entfernten Grundeinträge wiederhergestellt. Kopien des Merkmals in eigenen Kompendien erhalten den Schlüssel über ihre Merkmalsmaske.

Die Schadenskarte bewahrt die beim Wurf ermittelte Wirkung. Spätere Änderungen oder das Löschen der Waffe verändern alte Schadenswürfe nicht. Nicht verfügbare Merkmalsquellen verwenden soweit vorhanden die gespeicherte Wirkung; andernfalls erscheint ein Hinweis zur manuellen Prüfung. Alte Schadensnachrichten aus Versionen vor 0.4.0 besitzen diese Daten und die Anwendungsschaltfläche nicht.

**Noch manuell:** besondere Angriffe und kritische Bonuseffekte, Sonderumstände und andere Waffenmerkmale. Normale einzelne Waffenangriffe verwenden ab 0.5.0 den verknüpften Ablauf; direkter Waffenschaden bleibt daneben verfügbar. Der allgemeine Bogenbutton heißt jetzt **Schaden manuell anwenden**; er hat keine Waffenquelle und wertet Durchdringend deshalb nicht aus.


## Angriff und Abwehr ab 0.5.0

1. Auf der Figur unter Besitz & Fähigkeiten bei einer Nah- oder Fernkampfwaffe **Angriff** wählen. Einen Zieltoken oder eine Figur eindeutig auswählen und den Angriffswurf bestätigen. Vor-/Nachteile und passende Spezialisierung werden wie gewohnt im Würfeldialog gewählt.
2. Unter der Angriffskarte klickt der Besitzer des Ziels oder die SL auf **Abwehr würfeln**. Passive Abwehr nutzt Reflexe; Nebenfiguren ihren Bonus.
3. Für aktive Abwehr passende Fertigkeit und Kosten wählen: **2 AP** oder **Verzicht auf die noch unverbrauchte Aktion**. Anschließend den Abwehrwurf bestätigen. Beim Abbruch wird nichts bezahlt. In einem eingerichteten M6-Kampf wird der Aktionsverzicht ab 0.7.0 geprüft und als Verteidigungshaltung verbucht. Ohne eingerichteten Kampf bleibt er eine manuelle Erklärung. Ausrüstung und situationsabhängige Vor-/Nachteile sind selbst zu prüfen.
4. Die neue Abwehrkarte zeigt das gemeinsame Ergebnis. Der Besitzer des Angreifers oder die SL klickt dort auf **Schaden vorbereiten** oder **AP-Verlust verbuchen**. So kann ein Zielbesitzer verteidigen, ohne fremde Angreiferwerte ändern zu dürfen.
5. Bei einem Treffer entsteht eine mit dem Angriff verknüpfte Schadenskarte. Danach wie bisher Zielschutz prüfen und die Schadensanwendung bestätigen. Der aus dem Angriff übernommene Zieltoken bleibt vorausgewählt.

### Ergebnisregeln

| Ergebnis des Angriffs im Vergleich | Folge |
| --- | --- |
| Kritischer Misserfolg | Kein Schaden, 4 AP Verlust |
| Misserfolg oder Patt | Kein Schaden, 2 AP Verlust |
| Geringer Erfolg | Nur leichter Schaden |
| Erfolg | Schwerer oder leichter Schaden wählbar |
| Kritischer Erfolg | Schwerer oder leichter Schaden und Hinweis auf frei wählbaren Bonuseffekt |

Eine natürlich gewürfelte 20 hat wie im VEW Vorrang vor der Summe, eine natürliche 1 verliert. Zwei natürliche 20 beziehungsweise zwei natürliche 1 zählen als Patt. Natürliche 1 bieten ab 0.8.0 an neuen öffentlichen Chatkarten die einmalig verbuchbare Münzgutschrift.

Ein kritischer Misserfolg der Abwehr gibt bei einem Treffer automatisch **+2 Schaden**. Gewinnt die Abwehr oder steht es unentschieden, gibt es keinen Schaden. Eine kritische erfolgreiche Abwehr weist auf den Bonuseffekt hin. Der reine AP-Verlust eines misslungenen Angriffs verursacht bei bereits 0 AP keinen LP-Verlust.

Aktive Abwehr kostet 2 AP auch beim Scheitern. Stattdessen kann auf eine noch unverbrauchte Aktion verzichtet werden; dies ist auch bei Erschöpfung möglich. Schilde sind bei 0 AP nicht verwendbar. Gegen Fernkampfangriffe stehen passive Abwehr, Ausweichen und Schild zur Wahl; Abwehr mit Faust oder Nahkampfwaffe wird dafür nicht angeboten. Schildbesitz und sonstige Ausrüstungsbedingungen werden nicht automatisch ermittelt.

### Grenzen und Wiederholschutz

- Dieser Ablauf behandelt normale Waffenangriffe gegen genau ein Ziel. Doppelangriffe, soziale Angriffe, überraschte oder wehrlose Ziele und andere besondere Angriffe werden noch manuell abgewickelt.
- Rüstungsnachteile bei Ausweichen werden wie andere Rüstungsnachteile übernommen. Erschöpfung, Verwundung, Schild-/Parierwaffenvorteile und weitere situationsabhängige Umstände sind weiterhin als zusätzliche Vor-/Nachteile einzutragen.
- Der AP-Verlust des Angreifers erfolgt erst mit der beschrifteten Aktion auf der Abwehrkarte. Es gibt keine verdeckten Änderungen fremder Figuren.
- Frei wählbare kritische Bonuseffekte werden nicht automatisch ausgewählt. Effekte wie zusätzlicher Schadenswürfel, Gegenangriff oder Rüstung ignorieren erfordern zunächst eine manuelle Abwicklung. Wer eine vom Standard abweichende Schadensformel braucht, verwendet dafür den separaten Schadenbutton statt des vorbereiteten Standard-Schadenswurfs.
- Die Waffenwerte werden beim Angriff gespeichert. Änderungen an der Originalwaffe verändern diesen bereits eröffneten Angriff nicht. Ein neuer Angriff verwendet neue Werte.
- Eine Abwehr pro Angriff und ein Abschluss pro Angriff werden über Nachrichtenbezüge und Figurenbelege abgesichert. Der Schadensbeleg auf dem Ziel schützt zusätzlich vor erneuter Anwendung. Keine serverseitige Transaktion bei vollständig gleichzeitigen Aktionen verschiedener Clients.
- Private Angriffswürfe behalten ihren Empfängerkreis bei den verknüpften Antworten und Schadenswürfen. Der Mehrspielerablauf und private Würfe sind noch in Foundry 14.369 zu prüfen.

## Ergänzungen in 0.5.2

Waffen und Rüstungen haben Felder für Verfügbarkeit und Kosten. Kosten werden mit Währung als Text eingetragen. Beide Felder sind bei bestehenden Gegenständen zunächst leer. Angelegte Waffen zeigen im Figurenbogen „angelegt“. Die Merkmalsauswahl bei Rüstungen heißt „Einschränkungen“.

## Zustände ab 0.6.0

Der Abschnitt **Zustände** steht auf dem Spielwerte-Tab für Spiel- und Nebenfiguren. Die Voreinstellung leitet Erschöpfung aus 0 AP und Verwundung aus höchstens 4 LP ab. Nach Ressourcenänderungen entfällt oder entsteht der Nachteil beim nächsten Wurf ohne zusätzlichen Schalter. Beide Nachteile zählen einzeln und zusätzlich zu Rüstung; Vorteile werden gegen die gesamte Zahl verrechnet.

- Erschöpfung wirkt auf alle Erfolgswürfe einschließlich Resistenzen. AP-pflichtige Zauber und aktive Abwehr mit AP-Zahlung sind gesperrt. Aktive Abwehr durch Aktionsverzicht bleibt mit Nachteil möglich; erschöpfte Figuren können keine Schildabwehr wählen.
- Verwundung wirkt auf körperlich eingesetzte Fertigkeiten sowie Reflexe und Zähigkeit, entsprechend GRW Seite 76. Die Kurzfassung auf Seite 197 nennt die beiden Resistenzen nicht. Für Fertigkeiten gibt es im Dialog die Auswahl **Körperliche Probe**: Nah-/Fernkampf, Athletik, Beweglichkeit, Fingerfertigkeit, Heimlichkeit und Wahrnehmung sind zunächst vorausgewählt. Diese Liste ist eine korrigierbare Voreinstellung; die konkrete Aktion entscheidet. Bei anderen Fertigkeiten kann die Auswahl aktiviert werden. Keine zusätzliche feste Regelkategorie wird eingeführt.
- Bei 0 LP ist die Figur handlungsunfähig; Erfolgswürfe werden blockiert. Stabilisierung und die Frist von 1W6+2 Runden bleiben manuell. Für ausdrücklich erlaubte letzte Aktionen kann die Sperre im Bogen ausgesetzt werden.
- Über die Auswahllisten können Erschöpfung und Verwundung zusätzlich aktiviert oder für Ausnahmen ausgesetzt werden. Eine ausgesetzte Wirkung bleibt bis zur manuellen Rückstellung ausgesetzt. Die Verwundungsschwelle kann für **Verwundbar** auf 6 geändert werden. Ausnahmen wie Abgehärtet oder Kampfrausch werden selbst eingestellt; Namen von Gunst und Makeln lösen keine versteckte Automatik aus. Andere Wirkungen solcher Fähigkeiten bleiben manuell.

Würfeldialog und Chat nennen die Zustandsquellen; die Nachricht speichert die tatsächlich angewendeten Nachteile. Werden Zustände während des geöffneten Würfeldialogs geändert, muss dieser neu geöffnet werden. Ein Wurf mit den letzten nötigen AP bleibt möglich; Erschöpfung wird für folgende Würfe wirksam. Schilde sind im Abwehrablauf geprüft; die Nutzung konkreter Parierwaffen und andere Ausrüstungsverbote bleiben manuell zu prüfen.

102 lokale Tests bestanden; 15 Vorlagenvarianten technisch geprüft. Die neue Zustandsoberfläche und ihr Ablauf sind noch im tatsächlichen Foundry-Client zu bestätigen.

## Rüstung von Nebenfiguren ab 0.6.1

Sobald mindestens ein Rüstungsgegenstand mit vorhandener Menge angelegt ist, zeigt **Rüstungsschutz (gesamt)** die Summe der getragenen Rüstung einschließlich Helm plus **Modifikator Rüstungsschutz**. Das Gesamtfeld ist dann schreibgeschützt. Der Modifikator erlaubt positive und negative ganze Zahlen; der Gesamtwert fällt nicht unter 0.

Ohne getragene Rüstung ist **Rüstungsschutz** direkt editierbar. Der zuvor manuell eingetragene Wert bleibt beim Anlegen gespeichert und wird beim Ablegen wieder verwendet. Der Modifikator gilt ausschließlich mit getragener Rüstung; ohne Rüstung den gewünschten Gesamtwert einschließlich eigener Rüstung direkt eintragen.

Chat-Schadensanwendung und die Vorgabe des manuellen Schadendialogs verwenden denselben berechneten Schutz. Bestehende Nebenfiguren erhalten Modifikator 0. 108 lokale Tests bestanden; Foundry-Client-Prüfung dieser Erweiterung steht aus. Der Nutzer hat die Zustandsnachteile aus 0.6.0 bestätigt.

## Kampftracker ab 0.7.0

1. Tokens über Foundrys normalen Token-Dialog zum Kampf hinzufügen.
2. Im Kampftracker **Reihenfolge festlegen** wählen. Die beginnende Figur und das Initiativverfahren auswählen. Erst danach den Kampf starten und die erste Aktion würfeln.
3. Bei der Grundregel entspricht die erste Zahl der Position am Tisch beziehungsweise in der Liste. Nebenfiguren der SL bekommen standardmäßig eine gemeinsame Position. Die zweite Zahl legt die interne Reihenfolge einer gemeinsamen Position fest. Verbündete können eine andere Position erhalten. Eine bereits ermittelte Richtung auswählen oder den W6 vormerken. Nach der ersten Aktion würfelt die SL über **Nach erster Aktion: Richtung würfeln** einmal den W6. Erst danach kann der nächste Zug beginnen. Bei erneutem Öffnen ist die vorhandene Richtung vorausgewählt.
4. Optional statische Initiative: Nach der ersten Aktion wird nach Beweglichkeit beziehungsweise Nebenfigurenbonus sortiert. Die beginnende Figur wird in Runde 1 kein zweites Mal eingereiht; ab Runde 2 gilt die vollständige Sortierung. Bei gleichem Wert kommen Spielfiguren vor Nebenfiguren; innerhalb derselben Art entscheiden Position und interne Reihenfolge. Die gespeicherte Reihenfolge gilt für den Kampf, nicht ein W20-Initiativewurf.
5. Native Weiter-/Zurück-Schaltflächen bedienen die Züge und Runden. Eine Kampfrunde entspricht 10 Sekunden Foundry-Spielzeit. Die ergänzte M6-Anzeige zeigt pro sichtbarem Kampfteilnehmer Aktion, verbleibende Bewegungen und Verteidigungshaltung.

Waffenangriffe und konkrete Zaubergegenstände verbrauchen ihre reguläre Aktion beim bestätigten Wurf. Andere Aktionen und Bewegungen werden über die Tracker-Schaltflächen verbucht. **Rennen** tauscht die Aktion gegen eine zusätzliche Bewegung. Freie Aktionen oder ausdrücklich erlaubte Ausnahmen lassen sich im Würfeldialog kennzeichnen; dadurch entfällt nur der reguläre Aktionsverbrauch, nicht etwaige AP-Kosten. Normale Aktionen und Bewegungen sind auf den aktuellen Zug beschränkt. Aktionsverzicht für aktive Abwehr ist auch außerhalb des eigenen Zuges möglich, solange die Aktion noch frei ist. Die Verteidigungshaltung gilt bis Rundenende und erlaubt weitere aktive Abwehr ohne erneuten Aktionsverbrauch.

Bei einem Rundenwechsel sind Aktion und eine Bewegung wieder frei; Verteidigungshaltung und zusätzliche Laufbewegungen enden. Das gilt auch beim Zurückschalten in eine frühere Runde: Die Historie wird nicht automatisch rekonstruiert. Die SL kann über **Verbrauch korrigieren** die Zähler einer Figur ausdrücklich zurücksetzen.

Bei Abbruch vor dem Wurf wird nichts verbraucht. Ein technischer Fehler beim Würfeln vor Ermittlung eines Ergebnisses gibt reservierte Aktion und bezahlte AP zurück. Eine normale misslungene Probe verbraucht die Aktion. Eine verspätete Abwehr auf eine Angriffskarte aus einer früheren Runde wird blockiert, damit sie nicht die neue Aktion verbraucht. Erst den Schlagabtausch abschließen, dann die Runde weiterschalten.

Rechte und Zuordnung: Verbraucht werden Zähler des konkreten Kampfteilnehmers, nicht pauschal aller Tokens derselben Figur. Bei mehreren passenden Tokens ist der konkrete Tokenbogen zu öffnen. Spieler benötigen Eigentum an der Figur und Schreibrechte am Kampfteilnehmer; es gibt keine stellvertretenden Socket-Schreibzugriffe. Versteckte Gegner erscheinen für Spieler nicht in der zusätzlichen Anzeige. Gleichzeitige Eingaben mehrerer Clients sind noch im Mehrspielertest zu prüfen; eine serverseitige atomare Sperre wird nicht ergänzt.

Grenzen: Überraschung und andere alternative Initiativeverfahren werden noch nicht automatisch abgewickelt. Es gibt keine automatische Messung oder Verbuchung von Tokenbewegungen, Zonen, Überlastung oder Zeiteffekten. Nach Kampfbeginn hinzugefügte Teilnehmer stehen zunächst hinten; eine neue Reihenfolge wird vor einem neuen Kampf eingerichtet. Außerhalb eines gestarteten, eingerichteten M6-Kampfes laufen Würfe weiterhin ohne Aktionsautomatik. Bereits vor dem Trackerstart ausgeführte erste Aktionen sind von der SL über den Verbrauch zu markieren.

134 lokale Tests bestanden. Die native Trackeranzeige, Dokumentregistrierung und der Mehrspielerablauf müssen im tatsächlichen Foundry 14.369 geprüft werden.

## Darstellungskorrektur 0.7.1

Der neue M6-Trackerbereich verwendet einen eigenen hellen Hintergrund und dunkle Schrift statt geerbter Themefarben. Aktionen stehen in zwei Spalten; auch deaktivierte Schaltflächen behalten lesbare Beschriftungen. Der Nutzer hat das Laden des Trackers bestätigt; die Korrektur ist noch im Foundry-Client zu prüfen.

## Richtungswurf und Startfigur 0.7.2

Richtungswurf, Aktionsbuchung und Rückgabe lesen die aktuellen Dokumente statt alter Referenzen aus der Trackeransicht. Die native Zugreihenfolge wird beim Einrichten, Starten, Richtungswurf und relevanten Combat-Updates ausdrücklich neu aufgebaut. Beim Start wird der Zug auf die ausgewählte beginnende Figur ausgerichtet.

Für bereits laufende Kämpfe: Falls eine andere aktuelle Figur ihre reguläre Aktion bereits verbraucht hat, während die gespeicherte Startfigur noch keine Aktion verbraucht hat, bietet der Richtungsbutton einen ausdrücklich bestätigten Abgleich an. Dabei wird die tatsächliche beginnende Figur übernommen und die Reihenfolge angepasst. Verbrauch und AP bleiben erhalten. Bei fehlender erster Aktion nennt die Meldung nun die erwartete Startfigur.

140 lokale Tests bestanden, einschließlich veralteter Dokumentreferenzen, gecachter Zugreihenfolge und Abgleich eines bestehenden Kampfes. Die Korrektur ist noch in Foundry zu bestätigen.

## Zugmarker und Richtungsanzeige 0.7.3

Nach Zug-/Rundenwechseln und Änderungen der M6-Reihenfolge wird die native Aktualisierung der Token-Zugmarker nach Abschluss der Combat-Aktualisierung ausdrücklich aufgerufen. Das gilt auch für Zugindex 0 sowie beim erneuten Canvas-Aufbau, damit ein bestehender Kampf ohne Neustart weiter geprüft werden kann.

Der Tracker zeigt die für den jeweiligen Nutzer sichtbare Reihenfolge und **Am Zug: Name**. Bei der Listeninitiative werden W6-Ergebnis und Laufrichtung erklärt. Bei zwei Teilnehmern verändert die Richtung den abwechselnden Ablauf nicht.

145 lokale Tests bestanden, einschließlich Rundenwechsel vom letzten Gegner auf den ersten Teilnehmer, Zugindex 0, statischer Neuordnung bei gleichbleibendem Zugindex und Wiederherstellung des Markers beim Canvas-Aufbau. Visuelle Prüfung in Foundry steht aus.

## Schicksalsmünzen an Chatkarten ab 0.8.0

Neue öffentliche Erfolgswürfe und Waffen-Schadenswürfe bieten passende Schicksalsmünzen-Aktionen. Regelgrundlage: GRW Seite 174.

- **1 SchiM: ganzen Wurf wiederholen** wiederholt den gesamten Wurf mit den ursprünglichen Boni und Vor-/Nachteilen; bei zwei W20 werden beide wiederholt. Das neue Ergebnis gilt auch dann, wenn es schlechter ist. Schaden verwendet die ursprüngliche Formel und gespeicherten Eingabedaten. Keine erneuten AP- oder Aktionskosten.
- **1 SchiM: geringer Erfolg** ist nur bei einem normalen Misserfolg eines nicht vergleichenden EW verfügbar. Es ändert den Ergebnisgrad, nicht nachträglich das Würfelergebnis. Bei Angriff und Abwehr sowie bei einer natürlichen 1 ist es ausgeschlossen.
- **+1 SchiM: kritischer Misserfolg** schreibt die Münze auf Bestätigung genau einmal für die aktuelle natürliche 1 gut. Sie ist frühestens für eine folgende Aktion verfügbar. Ein kritischer Misserfolg darf nicht wiederholt werden.

Originalwürfe bleiben im Protokoll. Die ursprüngliche Karte zeigt das gültige geänderte Ergebnis und verwendet es für Trefferentscheidung und Schadensanwendung. Eine zusätzliche Chatmeldung dokumentiert die Ausgabe und den neuen Wurf. Wiederholungen sind bewusst erneut bestätigbare Ausgaben; ein schneller Doppelklick bucht nicht zweimal.

Das System speichert beim Originalwurf den damaligen Münzvorrat und die bereits erfolgten Ausgaben. Später hinzugekommene Münzen werden nicht für diesen Wurf freigegeben. Als konservatives Bedienfenster werden alte Würfe nach Beginn einer späteren Originalprobe derselben Figur nicht mehr geändert. Diese Begrenzung der Oberfläche ist keine zusätzliche Regeldefinition. Eine direkte Korrektur des Münzfelds oder Sitzungsbeginn schließen alte Änderungsfenster ebenfalls.

Beim Angriff dürfen beide Würfe vor Abschluss des Schlagabtauschs wiederholt werden; die Vergleichsentscheidung wird neu berechnet. Nach verbuchtem Fehlschlag oder Beginn der Schadensvorbereitung sind Angriff und Abwehr gesperrt. Schadenswürfe können vor Freigabe wiederholt werden. Bei Anwendung durch Quelleigentümer/SL wird die Freigabe nach Bestätigung automatisch gespeichert. Soll jemand ohne Eigentum an der angreifenden Figur den Schaden anwenden, gibt die angreifende Person oder SL den Wurf vorher über **Schaden freigeben** frei. Danach ist der Betrag für alle Ziele fest; die bisherigen Zielbelege verhindern mehrfache Anwendung.

Wird ein Vorgang nach der Abbuchung durch einen Chat-/Netzfehler unterbrochen, bleibt die Buchung gespeichert. **Buchung abschließen (bereits bezahlt)** veröffentlicht dasselbe gespeicherte Ergebnis ohne weiteren Münzabzug oder Neuwurf. Bis dahin können zugehörige Kampf-/Schadensfolgen nicht abgeschlossen werden. Technische Fehler vor der Abbuchung verändern den Münzstand nicht.

Grenzen: Ältere Karten ohne gespeichertes Budget, Blind-/Flüsterwürfe und andere Würfeltypen werden weiter manuell abgewickelt. Geheime Ergebnisse werden nicht in die für Spieler zugänglichen Actor-Buchungen geschrieben. Es werden nur normale Spielfiguren unterstützt; das optionale Nebenfigurenmodul mit Schicksalsmünzen bleibt offen. Makel, Gunst, Geschenke und Geistesblitze sind nicht automatisiert. Lokale Sperren schützen gegen parallele Klicks; gleichzeitige Buchungen derselben Figur durch mehrere Clients müssen noch praktisch geprüft werden und haben keine serverseitige atomare Transaktion.

175 lokale Tests bestanden. Die neuen Chataktionen, Speicherung nach Neuladen und Mehrspielerabläufe müssen in Foundry 14.369 bestätigt werden.


## Verknüpfter Magieablauf ab 0.9.0

Im Zauberbogen **Wirkungsweise** einstellen: normaler Zauber (EW), Einflusszauber (VEW gegen Willenskraft oder Zähigkeit) oder Angriffszauber (VEW gegen Abwehr). Bestehende Zauber erhalten als Standard den normalen EW; ihre bisherigen AP-Kosten bleiben erhalten. Ursprung, Zauberdauer, Wirkungsdauer und optional eine Schadensformel selbst eintragen. Die passende Ursprungsspezialisierung im Würfeldialog wählen; es gibt noch keine Prüfung erlernter Zauber oder Ursprungsvoraussetzungen.

Einfluss- und Angriffszauber bieten eine Zielauswahl; anvisierte Tokens sind vorausgewählt. Mehrere Ziele teilen sich einen Zauberwurf und eine AP-/Aktionszahlung, erhalten aber eigene Gegenwürfe und Wirkungsentscheidungen. Resistenz ist kostenlos. Angriffszauber bieten passive Reflexabwehr sowie aktive Abwehr mit Ausweichen oder Schild (2 AP oder Aktionsverzicht/Verteidigungshaltung). Zulässige Abwehrarten gemäß Beschreibung und Situation prüfen. Gegenzauber und spezielle Ausnahmen werden noch manuell abgewickelt.

**Wirkung bestätigen** schreibt das Ergebnis für ein Ziel fest. Beim ersten Ziel wird zugleich der gemeinsame Zauberwurf gegen spätere Schicksalsmünzen-Änderungen gesperrt; die noch nicht abgewickelten Gegenwürfe bleiben änderbar. Für vergleichende Zauber gibt es keine Münzoption zum Umwandeln eines Misserfolgs, wohl aber den erlaubten Neuwurf. Normale EW-Zauber behalten die Umwandlung. Ein Misserfolg/Patt kostet keine zusätzlichen Waffen-Misserfolgs-AP. Natürliche 1 beim Zaubern beendet den gesamten Zauber ohne Zielgegenwürfe; die zusätzliche Folge (1W6 leicht oder nächste Aktion verlieren) wird als Hinweis angezeigt und manuell abgewickelt.

Bei kritischem Zaubererfolg zwischen stärkerer Wirkung und AP-Erstattung wählen. Die Erstattung beträgt die abgerundete Hälfte der tatsächlich bezahlten AP einschließlich Rüstung, gedeckelt am AP-Maximum, und wird pro Zauber höchstens einmal gewährt. Die Wahl gilt für die kritischen Wirkungen dieses Zaubers. Bei unterbrochener Chatveröffentlichung lässt sich die Wirkungsmeldung erneut erstellen, ohne eine zweite Erstattung.

Die Wirkungskarte enthält das Ergebnis, die Wirkungsdauer und eigene Notizen. Für Schaden **Zauberschaden vorbereiten** verwenden: Formel und Schadensart anhand der Beschreibung festlegen; geringer Erfolg schlägt leicht vor. Andere Abschwächungen oder kritische Verstärkungen mit der SL vereinbaren. Pro Wirkungskarte ein Schadenswurf; Anwendung und doppelte Anwendung werden über den bestehenden Schadenablauf geprüft. Es entstehen keine weiteren Zauber-AP oder Aktionen. Der Schadenswurf erbt das Münzbudget des Zauberwurfs.

Zauberdauer wird nicht automatisch heruntergezählt. Den Wurf erst am Ende der Zauberdauer auslösen; Aktionsverbrauch bei mehrteiligen Handlungen selbst korrigieren. Konzentration, Immunitäten, Reichweiten/Zonen, Heilung, Statuswirkungen, überlappende Effekte und kritische Fehlschlagsfolgen bleiben manuell. Es werden keine offiziellen Zaubertexte mitgeliefert. Alte Chatkarten erhalten keinen nachträglichen Magieablauf. Private Gegenwürfe und Wirkungskarten behalten die Empfänger des Zauberwurfs; Schicksalsmünzen bleiben dort wie bisher manuell.

Validierung 0.9.0: 206 lokale Tests; tatsächlicher Foundry-14.369-Clienttest steht aus. Gleichzeitige Eingaben mehrerer Clients müssen weiterhin praktisch geprüft werden; keine serverseitige Transaktionssperre.


## Zielangaben und manuelle Würfe ab 0.9.1

Der Zauberbogen zeigt das Feld **Resistenz bei Einflusszaubern** nur bei Wirkungsweise Einflusszauber. Eine ausgeblendete Zuordnung bleibt gespeichert. Das neue Textfeld **Ziel** beschreibt die zulässigen Ziele, etwa `1 Wesen`; die Entfernung gehört separat in **Reichweite**.

Bei der Zielauswahl von Einfluss-/Angriffszaubern und Waffenangriffen lässt sich **Keiner · nur würfeln, ohne Zielautomation** wählen. Ohne markierten Token ist dies vorausgewählt, auch ohne verfügbare Figuren. Bei Zaubern hat Keiner Vorrang vor eventuell noch markierten Zielcheckboxen. Es entsteht nur der Wurf: keine automatischen Gegenwürfe, Wirkungsbestätigungen oder daraus abgeleiteten Schadenskarten. AP-Kosten, Zustands-/Rüstungseinflüsse und regulärer Aktionsverbrauch bleiben bestehen; freie Aktionen weiterhin ausdrücklich wählen. Die Vergleichsentscheidung erfolgt manuell. Schicksals-Neuwurf bleibt möglich, Misserfolg-Umwandlung bei diesen Vergleichswürfen nicht. Normale EW-Zauber funktionieren weiterhin ohne Tokenziel.

Validierung 0.9.1: 211 lokale Tests bestanden; Praxisprüfung in Foundry ausstehend.


## Quellen und Zauberausführungen ab 0.10.0

Bis 0.11.0 war **Ursprung** eine einzelne Auswahl; ab 0.12.0 sind es mehrere Häkchen für: Chaotisch, Elementar, Harmonisch, Palganisch, Spirituell oder Verdorben. Bekannte alte Schreibweisen werden wiedererkannt. Unbekannter Alttext wird als nicht neu auswählbarer bisheriger Wert angezeigt und bleibt erhalten, bis ein regulärer Ursprung gewählt wird.

**Regelwerk / Quelle** und **Seite** ersetzen das bisherige gemeinsame Feld Regelwerk-Seite. Die vorhandene Seite wird unverändert weiterverwendet. Bei alten Gegenständen zunächst das richtige Regelwerk auswählen; es wird keine Quelle automatisch unterstellt. Die Quellenwahl gilt auch für Waffen, Rüstungen, Merkmale, Fähigkeiten und andere Gegenstandstypen.

Beim ersten Start als aktive SL werden zwei lesbare, entsperrte Weltkompendien angelegt:

- **M6 · Verfügbare Quellen**, zunächst mit Grundregelwerk.
- **M6 · Zauberausführungen**, zunächst mit Gedanke, Geste und Wort.

Zum Erweitern im passenden Item-Kompendium einen **Katalogeintrag** anlegen oder einen bestehenden Eintrag duplizieren. Namen vergeben und die **Katalogart** Quelle oder Zauberausführung wählen. Beispiel: einen Abenteuerband als Quelle oder eine neue Ausführungsart. Danach im Gegenstand **Listen aktualisieren** drücken. Auch passende Einträge in anderen lesbaren Item-Kompendien werden erkannt; der Name des Kompendiums ist nicht technisch vorgeschrieben. Nicht direkt aus dem Figurenbesitz heraus pflegen; Katalogeinträge sind globale Auswahldefinitionen.

Die ausgewählte Quelle und Zauberausführung sind über **Quellen & Kataloge** verlinkt. Dort kann die SL bei Bedarf die Grundeinrichtung erneut ausführen; bestehende Einträge und Änderungen bleiben erhalten. Bewusst gelöschte Startwerte werden nicht bei jedem Start wieder angelegt, wohl aber beim ausdrücklichen Ergänzen. Gesperrte unvollständige Kataloge müssen zum Ergänzen entsperrt werden.

Zuordnungen speichern UUID und Namen als Rückfallwert. Ein nicht lesbares/gelöschtes Kompendium löscht keine Zuordnung. Der bisherige Eintrag erscheint entsprechend markiert und kann ausdrücklich abgewählt oder ersetzt werden. Das normale Speichern anderer Felder entfernt ihn nicht. Fehlende Quellen beim Öffnen werden verständlich gemeldet. Die Ausführung ist eine beschreibende Angabe; Sprechen, Gestikulieren, Sichtbarkeit und entsprechende Einschränkungen werden weiterhin von der Gruppe geprüft.

225 lokale Tests bestanden. Änderungen der Datenfelder, neue Kompendien, Leserechte und Auswahlspeicherung müssen in Foundry 14.369 praktisch geprüft werden.


## Laufende Zauber und Konzentration ab 0.11.0

Nach **Wirkung bestätigen** kann auf einer wirksamen Zauberkarte **Wirkung nachhalten** gewählt werden. Der Dialog schlägt Rundendauer und Konzentration vor. Im Zaubergegenstand stehen dafür **Rundendauer** und **Konzentration während der Wirkung** bereit; alternativ werden eindeutige Angaben wie `6 Runden` und der Textzusatz `Konzentration` als Vorschlag erkannt. Bei geringem/kritischem Erfolg die tatsächliche Dauer selbst anpassen. Sofortige Wirkungen wie Frostball brauchen üblicherweise keinen laufenden Eintrag.

Der Figurenbogen zeigt unter Spielwerte **Laufende Zauber & Konzentration** mit Ziel, verbleibender Dauer, **Dauer ändern** und **Beenden**. Für mehrere Ziele wird jede bestätigte Zielwirkung separat erfasst. Ein beendeter Eintrag wird nicht aus derselben Chatkarte neu aktiviert. Andere Regeleffekte wie Schutz, Boni, Heilung oder Statusmodifikatoren werden dadurch noch nicht automatisch angewendet.

**Zeitkonvention:** Ein eingetragener Wert von 3 bedeutet drei kommende Rundenwechsel; beim Wechsel auf die dritte Folgerunde endet die Wirkung. Gezählt wird ab Aktivierung des Eintrags, nicht rückwirkend seit dem Zauberwurf. Dies ist eine transparente technische Konvention, keine zusätzliche Regel zur Initiativposition eines Zaubers. Genauere Sonderfälle über Dauer ändern/manuelles Ende abwickeln. Rundenübersprünge zählen die entsprechende Differenz, Rückwärtsnavigation verbraucht keine weitere Zeit und stellt keine Dauer wieder her. Außerhalb eines laufenden Kampfes bleibt eine Dauer ungebunden; über Dauer ändern kann sie später ab der aktuellen Runde angebunden werden. Ende eines Kampfes/Wechsel in einen anderen Kampf überträgt keine Uhr automatisch. 0 bedeutet Dauer manuell. Die aktive SL muss für automatische Rundenuhren verbunden sein.

Während Konzentration ist in den verknüpften Abwehrabläufen nur passive Reflexabwehr möglich. Reflexproben erhalten einen zusätzlichen Konzentrationsnachteil. Verwundung und Erschöpfung zählen weiterhin zusätzlich. Ändert sich Konzentration während eines offenen Reflexdialogs, muss dieser neu geöffnet werden.

Verliert die konzentrierende Figur LP oder tritt Erschöpfung neu ein, wird eine offene Prüfung angelegt. LP-Verlust und neue Erschöpfung im selben Ressourcenupdate zählen als ein Ereignis mit beiden Gründen; getrennte Ressourcenupdates bleiben getrennte Ereignisse. Sturz und andere Störungen über **Zu Fall gebracht / Konzentration gestört** erfassen. Dann **Willenskraft würfeln**; Probe kostet keine zusätzliche Aktion oder AP. Bei 0 LP greifen weiter die Handlungsunfähigkeitsregeln: Wirkungen gegebenenfalls manuell beenden oder eine ausdrücklich erlaubte Ausnahme im Zustandsbereich setzen.

Vor **Konzentration auswerten** können Schicksalsmünzen eingesetzt werden. Erfolg erhält Konzentration, Misserfolg beendet nur die im ursprünglichen Störungsereignis erfassten, noch konzentrierten Wirkungen. Später neu angelegte oder nicht konzentrationspflichtige Wirkungen bleiben unberührt. Ein geringer Erfolg verlangt eine ausdrückliche Entscheidung mit der SL; Einschränkung manuell umsetzen. Die bestätigte Probe ist gegen weitere Neuwürfe gesperrt. Besondere Ersatzproben, etwa Darbietung bei harmonischer Magie, bleiben manuell.

**Konzentration beginnen** legt einen manuellen Eintrag für eine längere Zauberhandlung an. Zauberdauer, AP-Zahlungszeitpunkt und mehrteilige Aktionskosten bleiben manuell; das System blockiert hier keine anderen Aktionen automatisch. Beim Abschluss den vorbereitenden Konzentrationseintrag bewusst beenden und gegebenenfalls die tatsächliche Wirkung separat nachhalten. Das Beenden eines einzelnen Zielwirkungseintrags beendet nur diesen Eintrag; weitere Konzentrationseinträge bei Bedarf ebenfalls beenden.

Private Zauberkarten erhalten im Figurenbeleg nur den neutralen Namen `Verdeckte Zauberwirkung`, keine geheimen Zauber-/Zielnamen oder Regelbeschreibungen. Chatberechtigungen bleiben bestehen. Die Konzentrationsprobe selbst verwendet wie andere direkte Proben den eingestellten Foundry-Würfelmodus.

250 lokale Tests bestanden. Automatische Hooks, mehrere Clients, Tokenfiguren und Rundenuhren praktisch in Foundry 14.369 prüfen. Lokale Sperren und Einträge ersetzen keine serverseitigen Transaktionen.


## Zaubereingabe 0.12.0

Die Felder folgen der Reihenfolge Grad, Ursprung, Ausführung, Wirkungsweise, gegebenenfalls Resistenz, Schadensformel, Zauberdauer, Ziel, Reichweite, Wirkungsdauer (Zahl und Einheit), Konzentration, Quelle und Seite. Der AP-Kosten-Modifikator steht mit einer Kostenübersicht in einem eigenen Abschnitt. Grad entspricht hier der Zauberstufe im GRW (0 = kleiner Zauber / Zaubersalz).

Ursprünge stehen als eine Zeile der bereitgestellten Originalsymbole mit Tooltips, zugänglichen Namen und Häkchen bereit. Die Drittgrafiken sind nicht von der MIT-Lizenz des Codes erfasst. Mehrere Häkchen zeigen, in welchen Ursprüngen der Zauber verfügbar ist. Beim Wirken wird bei mehreren Ursprüngen eine konkrete Variante gewählt. **Dies schaltet keine zusätzlichen gelernten Varianten frei:** Zauber der Stufen 1–3 werden nach GRW S. 124 pro Ursprung separat erlernt. Kleine Zauber und Zaubersalze benötigen keine Ursprungsspezialisierung. Bekannte alte einzelne Ursprünge werden als Häkchen übernommen; unbekannter Alttext bleibt erhalten, bis er ausdrücklich ersetzt wird.

Drei neue Weltkompendien ergänzen Quellen/Ausführungen: **M6 · Zauberziele**, **M6 · Reichweiten**, **M6 · Wirkungsdauern**. Grundbestand aus den Ziel-, Entfernungs- und Dauerangaben des Arkanums, einschließlich Sonderfällen. Eintragstyp Katalogeintrag, Katalogart entsprechend wählen; Namen ändern oder neue Einträge ergänzen, dann Listen aktualisieren. Bei Dauereinheiten Zeitart und Mehrzahl festlegen. Zeitart Runden erlaubt Rundenzählung; andere Zeitarten werden weiterhin manuell nachgehalten. Besondere Angaben wie sofort/anhaltend brauchen keinen Zahlenwert. Eigene, variable oder zusammengesetzte alte Dauern (z. B. 2W3 Runden oder 12 Runden / 24 Stunden) werden unverändert als bisherige Auswahl erhalten, statt eine falsche Zahl zu erfinden. Solche Angaben bei Bedarf durch einen eigenen Katalogeintrag abbilden.

Ziel und Reichweite speichern Referenz plus bisherigen Text; Wirkungstext und Zauber-Snapshots bleiben kompatibel. Wirkungsdauer speichert Zahl, UUID, Namen, Zeitart und Mehrzahl. Bei Runde/Runden wird das bisherige interne Feld durationRounds automatisch aus der Zahl gesetzt. Es gibt kein zweites sichtbares Rundenfeld mehr. Eine Änderung eines Zaubergegenstands schreibt bereits laufende Wirkungen nicht um; deren Restdauer bleibt separat über Dauer ändern anpassbar.

**AP-Kosten:** Grad 0 = 1, Grad 1–3 = 3 × Grad. Modifikator und angelegte Rüstungszuschläge addieren, Gesamtkosten mindestens 1 AP. Negative Zahlen reduzieren die Kosten, positive erhöhen sie. Beispiele und Voraussetzungen siehe docs/ZAUBERKOSTEN.md. Die im alten Freitext-AP-Feld gespeicherte Zahl bleibt für Rückfragen erhalten, wird aber nicht automatisch als gewollte Vergünstigung übernommen: Ein früher standardmäßig eingetragenes 1 soll einen Grad-1-Zauber nicht weiterhin zu billig machen. Vorhandene Sonderkosten bitte bewusst als Modifikator neu setzen. Der Modifikator gilt pro Zaubergegenstand; vorübergehende Vergünstigungen danach zurücksetzen.

**Konzentration:** Störung, manuelles Ende, Ablauf und bestätigtes Prüfergebnis werden zusätzlich im Chat für Besitzer und SL protokolliert. GRW S. 210 ergänzt die Störungsregel: Nach einer anderen Aktion, die einen Wurf erfordert, endet eine konzentrationspflichtige Wirkung unabhängig von Erfolg oder Misserfolg. Das gilt nun bei konkreten Zaubern, Waffenangriffen und im Tracker als Aktion markierten Würfen. Abbruch oder gescheiterte Vorbereitung ohne tatsächlichen Wurf beendet nichts. Generische Fertigkeitsproben ohne deklarierte Aktionszuordnung und Sonderfälle weiter selbst entscheiden. Kein zusätzlicher Willenskraftwurf zum Retten einer bereits durch andere Aktion beendeten Konzentration. Eine dazugehörige AP-Zahlung erzeugt keine widersprüchliche zusätzliche Störungsprüfung.

Offene Figurenbögen und der Tracker werden bei Rundenuhr-Änderungen ausdrücklich neu gerendert. Anzeige **Verbleibende Runden**; die bestehende Zeitkonvention zählt kommende Rundenwechsel. Verschachtelte und flache Flagupdates sowie V2-Sheetregistrierungen werden berücksichtigt.

270 lokale Tests bestanden. Neue Katalogeinrichtung, Formularspeicherung, Chatbelege und die sichtbare Aktualisierung sind in Foundry 14.369 noch praktisch zu prüfen.


## Zauberdauer ab 0.12.1

**Zauberdauer** ist nun ebenfalls eine Kompendiumsauswahl. Als aktive SL starten: **M6 · Zauberdauern** wird ergänzt. Grundwerte: sofort, 1 Aktion, 1 Runde, 1 Minute, 1 Zug, bis zu 1 Zug, 3 Züge, 1 Stunde, 6 Stunden und 1 Zug / 1 Aktion. Die Kombinationen sind bewusst eigenständige Auswahlwerte und werden nicht als simple Zahl fehlinterpretiert.

Neue Einträge vom Typ Katalogeintrag mit Katalogart Zauberdauer ergänzen, im Zauber Listen aktualisieren und auswählen. Zugeordneten Eintrag im Quellen-/Katalogbereich öffnen. Vorhandene eindeutige Texte werden wiedererkannt; besondere alte Texte und nicht lesbare Referenzen bleiben erhalten. Zauberdauer steuert weiterhin keine automatische mehrteilige Aktions- oder Zeitzählung.

Seit 0.14.1 ersetzen die bereitgestellten Originalsymbole die sechs vorläufigen Ursprungssymbole. 273 lokale Tests bestanden; Dropdown und Katalogeinrichtung noch in Foundry prüfen.


## Automatische Zielwirkungen und Eisenhaut ab 0.13.0

Beim ersten Start als aktive SL wird **M6 · Beispielzauber** angelegt. Darin liegt **Eisenhaut** als technisches Anwendungsbeispiel nach GRW S. 243: Grad 3, Ursprung Elementar, Ausführung Geste, Zauberdauer 1 Aktion, Ziel 1 Wesen in naher Berührungsreichweite, Wirkungsdauer 6 Runden, Schutz 4 ohne Konzentration. Die Kosten sind regulär 9 AP vor Modifikator und Rüstung. Begrenzung einmal pro Stunde auf dasselbe Ziel und tatsächliche Lernvoraussetzungen selbst prüfen. Der Eintrag enthält eigene technische Kurzangaben, keinen kopierten offiziellen Beschreibungstext.

**Testablauf:**

1. Eisenhaut aus dem Kompendium auf eine Figur ziehen, ausreichend AP und eine tatsächlich passende gelernte Spezialisierung bereitstellen.
2. Zieltoken anvisieren, Zauber würfeln, Wirkung bestätigen.
3. Auf der Wirkungskarte **Wirkung nachhalten**: normalerweise 6 Runden, keine Konzentration. Bei schwächerer/stärkerer Wirkung Stärke und Dauer mit der SL festlegen. Bei geringem Erfolg muss die Stärke ausdrücklich angegeben werden, statt still die normale Wirkung zu übernehmen.
4. **Zauberwirkung auf Ziel übernehmen** wählen und Ziel bestätigen. Dies benötigt Bearbeitungsrechte am Ziel. Zaubernde ohne Zielrechte können die Wirkung vorbereiten; danach übernimmt Zielbesitzer oder SL sie über dieselbe öffentliche Wirkungskarte.
5. Im Zielbogen erscheint Schutz sowie die übernommene Wirkung. Schweren Schaden anwenden: bei 6 Schaden und Schutz 4 gehen 6 AP und 2 LP verloren, sofern keine stärkere Rüstung gilt. Nach 6 kommenden Rundenwechseln entfällt die Wirkung wieder.

Ohne bei der Probe festgelegte Ziele bietet die spätere Übernahme eine ausdrückliche Zielauswahl. Mit festgelegten Zielen bleibt die Übernahme auf diese beschränkt. Zielart, Reichweite und zauberspezifische Bedingungen werden nicht automatisch räumlich geprüft. Verknüpfte Zieltoken eines Actors teilen sich dessen Werte; unverknüpfte Tokenfiguren werden über ihre tatsächliche Actor-UUID unterschieden.

Im Zaubergegenstand **Automatische Wirkungen** verwenden: + Wirkung, Art, gegebenenfalls Fertigkeit/Resistenz, Stärke. Rüstungsschutz ist ein Mindestschutz und wird mit bisherigem Schutz verglichen. Vor-/Nachteil ist eine Anzahl für die normale Verrechnung im Würfeldialog. Mehrere Wirkungszeilen sind möglich. Bei einer expliziten Stärkeanpassung im Nachhalten-Dialog gilt der eingegebene Wert für alle Zeilen; komplexe Zauber mit unterschiedlichen Sonderstärken bewusst prüfen oder manuell abwickeln.

**Wirkungskennung:** explizite gemeinsame Kennung für denselben Zauber setzen (Beispiel eisenhaut). Leer bedeutet normalisierter Zaubername. Kopien/Varianten desselben Zaubers müssen dieselbe Kennung verwenden, damit erneutes Wirken ihn gemäß GRW S. 204 nicht verstärkt oder verlängert. Bei bereits laufendem gleichem Zauber wird die Übernahme abgewiesen, ohne AP zu erstatten oder die bestehende Dauer zu ändern. Unterschiedliche Zauber mit gleichartiger Wirkung verwenden jeweils den höchsten Wert, statt ihn zu addieren. Gegensätzliche Vor-/Nachteile verrechnen sich anschließend wie üblich. Frei bestimmte kritische Effekte und weitere Sonderregeln bleiben bei der SL.

Der Figurenbogen zeigt **Wirksamer Rüstungsschutz** als Maximum aus bisheriger Rüstung/manuellem Schutz und stärkster Magie. Eingehende Wirkungen können einzeln aufgehoben werden. Dies entfernt keine anderen Effekte und überschreibt keine Grundwerte. Derselbe Wirkungskarten-Effekt kann nach dem Aufheben nicht erneut auf dieses Ziel übernommen werden. Eine neue zulässige Zauberanwendung braucht einen neuen Wurf.

Die Quelle der Wirkung bleibt maßgeblich. Sobald die laufende Quelle endet, zählt ihr Zielbonus nicht mehr. Die Synchronisierung bereinigt erreichbare Zielbelege, soweit Schreibrechte bestehen; die Ableitung prüft den Quellenstatus unabhängig davon. Stärkere Wirkungen unterdrücken schwächere, ohne deren Uhren anzuhalten. Bei Ablauf der stärkeren zählt gegebenenfalls die noch aktive schwächere Quelle. Bei fehlender/verwaister Quelle wird kein unbestätigter Bonus geraten; der Bogen zeigt den Fall an. Die SL sollte für zuverlässige weltübergreifende Bereinigung und Rundenuhren verbunden sein. Nicht geladene oder nicht bearbeitbare Ziele können einen alten, aber unwirksamen Beleg behalten, bis er durch Berechtigte bereinigt wird.

Private/Blinde Zauber behalten den bisherigen manuellen Ablauf. Die neue automatische Zielübernahme ist zunächst auf öffentliche Wirkungskarten beschränkt, damit keine geheimen Zauber-/Zielinformationen in fremde Actor-Flags geschrieben werden. Alte Chatkarten ohne gespeicherte Wirkungszeilen erhalten keine nachträglich aus einem geänderten Item gelesene Automation.

**Noch manuell:** Stundenbegrenzung von Eisenhaut, allgemeine Lernvoraussetzungen, besondere Aufhebungsregeln, räumliche Prüfung, Heilung, additive Schutzvarianten, Immunitäten und weitere nicht konfigurierte Zauberbestandteile. Es werden keine Regeln aus Gunst-/Zaubernamen geraten. Nachgetragene Itemänderungen beeinflussen bereits gewürfelte oder aktive Wirkungen nicht.

298 lokale Tests bestanden. Ersteinrichtung, Zielfiguren mit getrennten Besitzern, synthetische Actors, Mehrclientkonflikte und Ende im echten Foundry 14.369 müssen praktisch geprüft werden.


## Figurenbogen ab 0.14.0

Der Hauptbogen orientiert sich an Struktur und Farben des gedruckten Figurenbogens: orange Überschriften, graue Spielwerte und ockerfarbene Ausrüstungsbereiche. Fertigkeiten und passende Spezialisierungen stehen links, Kampfwerte und angelegte Waffen rechts. Gunst und Makel stehen oben. Zustände und laufende Zauber folgen darunter. In schmalen Fenstern ordnen sich die Hauptspalten untereinander an. Seit 0.14.1 werden für die sechs magischen Ursprünge die bereitgestellten Originalsymbole verwendet. Diese Drittgrafiken sind nicht von der MIT-Lizenz des Codes erfasst.

Nur Wirkungsdauern in Kampfrunden werden automatisch nachgehalten. Züge, Minuten, Stunden und andere Angaben bleiben bei Spielern/SL.


## Bedienung ab 0.14.2

Alle Gegenstandslisten im Figurenbogen sind alphabetisch sortiert, einschließlich der Zauber. Fertigkeiten bleiben in den Gruppen des Druckbogens. Neue Spezialisierungen können direkt über „+ Spezialisierung“ neben einer Fertigkeit angelegt werden. Der Itembogen öffnet sich mit vorbelegter Fertigkeit; dort Name und Stufe eintragen. Bestehende Spezialisierungen durch Anklicken bearbeiten. Die angezeigten Kästchen sind Item-Verknüpfungen, keine Freitextfelder.

Nach Installation die Welt neu starten und den Browser mit Strg+F5 vollständig neu laden, damit alte Vorlagen und Symbole nicht aus dem Cache kommen.


## Chatmeldungen ab 0.14.3

Während eines laufenden Kampfes werden direkte Änderungen aktueller LP/AP auf dem Bogen oder im Token-HUD im Chat dokumentiert. Systemeigene Kosten, Schaden, Erstattung und Durchatmen sind davon ausgenommen. Nicht spielereigene Figuren werden nur gegenüber SL/Besitzern protokolliert. Unmarkierte Änderungen durch Makros oder andere Erweiterungen gelten ebenfalls als direkte Änderungen; systemeigene Automationen setzen die Updateoption m6ResourceAutomation.

Nach SchiM-Buchungen wird das gültige Ergebnis auf der ursprünglichen Wurfkarte mit „SchiM genutzt“ dargestellt. Abhängige Zauberkarten werden ebenfalls aktualisiert. Der ursprüngliche Würfelwurf und der getrennte Buchungsbeleg bleiben für die Nachvollziehbarkeit erhalten.

## Mitwirkende

- **Christian** – Projektleitung, Anforderungen, Regelprüfung und Praxistests.
- **MrTheBino** – Überarbeitung 0.15.0–0.20.0: Regelabgleich, Gestaltung mit Nachtmodus, Nebenfiguren, Active Effects und Verletzungen, Legenden/Schicksalsgaben, VEW, ProseMirror und Tests.
- **Testerinnen und Tester** – Rückmeldungen zu Bedienung, Darstellung und Regelabläufen.

Details zur Konsolidierung: `docs/CHANGELOG.md`. Ein sauber gepacktes Installationsarchiv enthält keine Abhängigkeiten, Testwelt-Sicherungen oder erzeugten Testberichte. Das separate Quellpaket enthält zusätzlich Tests und Entwicklungswerkzeuge.
