# Erste Abnahme in Foundry 14.369

Status: noch nicht im echten Foundry-Client ausgeführt.

1. Paket installieren, neue Welt starten: System erscheint, keine roten Startfehler. Bei Problemen Browserkonsole mit F12 öffnen; erste rote Meldung vollständig kopieren.
2. Spielfigur erstellen, Namen und Werte ändern, Bogen schließen und öffnen, Welt neu laden. Werte bleiben erhalten. Jede der drei Bogenansichten öffnen.
3. Nebenfigur erstellen: Bonus statt Fertigkeitsliste. Ein EW verwendet diesen Bonus. LP/AP und Notizen bleiben nach Neuladen erhalten.
4. Alle acht Gegenstandstypen erstellen und bearbeiten. Eine Waffe aus der Gegenstandsübersicht auf den Figurenbogen ziehen. Eintrag öffnen und nach Bestätigung löschen. Von einer zweiten Figur aus wiederholen.
5. Nahkampf auf +5 setzen. Passende Spezialisierung Stufe 2 anlegen. Würfeldialog muss diese mit +3 anbieten; fremde Spezialisierungen dürfen dort nicht erscheinen.
6. EW normal, mit 2 Vorteilen/1 Nachteil und mit 2 Vorteilen/3 Nachteilen auslösen. Chat muss 1d20, 2d20kh1 bzw. 2d20kl1 und den richtigen Bonus zeigen. Auch GM-/Blind-/Selbstwurfmodus prüfen.
7. Schicksalsmünzen über 3 erhöhen und bis 0 reduzieren. Sitzungsbeginn setzt nach Bestätigung auf 3. Abbrechen ändert nichts.
8. AP 2/4, Durchatmen 3/3: Durchatmen erhöht AP höchstens auf 4 und reduziert verbleibende Anwendungen auf 2. Bei vollen AP oder 0 Anwendungen darf nichts verbraucht werden.
9. Waffe mit `1d6+2`: Schadenswurf im Chat. Ungültige Formel ergibt eine verständliche Meldung. Keine automatische Änderung am Ziel.
10. LP 8, AP 4, schwerer Schaden 4, Schutz 3: LP 7, AP 0. Dann leichter Schaden bei AP 0: LP 6. Bei AP 2 und leichtem Schaden 4 bleiben LP unverändert. Ressourcen fallen nicht unter 0.
11. Zauber mit AP-Kosten 3: bei AP 2 darf der Zauberbutton keinen Wurf und keine Zahlung auslösen. Bei AP 4 bleiben ohne Rüstung 1 AP; mit +1 Rüstungs-AP bleiben 0 AP und der bezahlte Wurf wird ausgeführt. Abbrechen ändert keine AP.
12. Einer Testspielerin Eigentum nur an ihrer Figur geben. Sie darf ihre Figur bearbeiten und würfeln. Einen fremden Bogen mit Beobachterrechten öffnen: keine Ressourcenänderung möglich.
13. LP/AP im Token als Balken zuweisen und mit dem Bogen vergleichen. Änderungen am Token und am Bogen prüfen, einschließlich verknüpfter und nicht verknüpfter Tokens.

Für Rückmeldungen: Foundry-Version, ausgeführter Schritt, erwartetes und tatsächliches Ergebnis sowie gegebenenfalls die erste rote Konsolenmeldung angeben. Mitspielernamen oder Serveradressen sind dafür nicht nötig.

## Oberflächenprüfung ab 0.1.2

- Spielfigur: fünf Fertigkeitsblöcke mit Symbolen und Überschriften; alle 23 Fertigkeiten jeweils genau einmal. Innerhalb der Blöcke von oben nach unten lesen.
- Spiel- und Gegenstandsbogen: Foundrys Fenstersymbole oben rechts werden dargestellt und behalten ihre bisherigen Funktionen.
- Bogen schmal und breit ziehen: Gruppen dürfen keine Felder verdecken.


## Merkmalskompendien ab 0.2.0

1. Welt als aktiver GM starten: zwei Kompendien M6 · Waffenmerkmale und M6 · Rüstungsmerkmale entstehen. Bei erneutem Laden dürfen keine Duplikate entstehen.
2. Waffenbogen öffnen: 20 Checkboxen mit Herkunft und Links. Durchdringend aktivieren und Wert 2 setzen. Bogen schließen/öffnen und Welt neu laden: Auswahl und Wert bleiben erhalten.
3. Rüstungsbogen öffnen: genau vier Grundnachteile. Zaubern und Heimlichkeit markieren, zusätzliche AP auf 1 setzen. Speichern und erneut öffnen.
4. Eintrag öffnen: das zugehörige Kompendiumdokument öffnet sich. Eigenen Text ergänzen und Quelle umbenennen; Waffenzuordnung muss erhalten bleiben.
5. Eigenes Merkmal im Kompendium erstellen, Ziel Waffe setzen, Liste aktualisieren: neuer Eintrag erscheint. Ziel auf Rüstung ändern: verschwindet aus der Waffenauswahl und erscheint bei Rüstungen. Bestehende Zuordnungen bleiben als nicht verfügbare Quelle sichtbar.
6. Ein ausgewähltes Merkmal löschen oder Leserechte entziehen: Zuordnung wird nicht stillschweigend entfernt. Entfernen nur über die ausdrückliche Schaltfläche.
7. Altes Item aus 0.1.x öffnen: Freitext bleibt erhalten. Erkannte Merkmale werden vorausgewählt. Nach Speichern bewusst abwählen: sie dürfen nach erneutem Öffnen nicht wieder erscheinen.
8. Grundkatalog ändern, einen Grundeintrag entfernen, Welt neu starten: Änderungen bleiben. Erst die bestätigte Schaltfläche zum Ergänzen darf fehlende Grundeinträge wiederherstellen.
9. Spieleransicht prüfen: Kataloge sind lesbar, eigene Waffen sind editierbar, Quellen ohne Bearbeitungsrechte bleiben schreibgeschützt.
10. Update des Systemordners: selbst angelegte Weltkompendien und deren Inhalte bleiben erhalten.


## Fehlerkorrektur 0.2.1

- Welt mit vorhandenen Kompendien aus 0.2.0 starten: kein `penaltySkill`-Validierungsfehler; vorhandene eigene Änderungen bleiben erhalten.
- Neue Waffe und Rüstung sowohl auf dem Figurenbogen als auch in der Gegenstandsübersicht erstellen.
- Waffenmerkmal öffnen: leere Auswahl beim zugeordneten Rüstungsnachteil darf gespeichert werden.
- Prüfen, dass nach der erneuten Einrichtung 20 Waffen- und vier Rüstungsgrundeinträge vorhanden sind.


## Rüstungsautomatisierung ab 0.3.0

1. Kettenrüstung auf der Figur mit Beweglichkeit, Heimlichkeit und Zaubern als Nachteil sowie +1 AP anlegen. Menge 1, Angelegt aktivieren.
2. EW Beweglichkeit: Rüstungsquelle im Dialog, ohne weitere Umstände 2d20kl1. Mit einem zusätzlichen Vorteil 1d20; mit zwei Vorteilen 2d20kh1. Nicht nochmals einen manuellen Nachteil für die Rüstung eintragen.
3. EW Wahrnehmung: kein Nachteil durch die Kette. Helm mit Wahrnehmungsnachteil anlegen: nun Nachteil, ohne Änderung der anderen Rüstungsmarkierungen.
4. Rüstung ablegen: zugehörige Nachteile und AP-Zuschläge verschwinden. Quelle umbenennen: Zuordnung bleibt wirksam. Neue Merkmalsdefinition mit zugeordnetem Nachteil testen.
5. Sternensilbervariante ohne Zaubern-Nachteil, aber mit +1 oder +2 AP: normaler Zauber-EW bei erhöhten Kosten.
6. Zauber mit 3 Basis-AP: bei Kettenrüstung 4 AP Gesamtkosten. Bei 4 verfügbaren AP bezahlen und würfeln; bei 3 verfügbaren AP kein Verbrauch und kein Wurf. Dialog abbrechen: kein Verbrauch.
7. Regelausnahme im Dialog aktivieren: Rüstungsnachteil entfällt nur für diesen Wurf; Chat nennt die Ausnahme. Rüstungsdaten selbst bleiben unverändert.
8. Bei einer lesbaren Merkmalsquelle deren Nachteilsschlüssel ändern: neuer Schlüssel wirkt beim nächsten Wurf. Bei gelöschter Quelle wird entweder der gespeicherte Schlüssel genutzt oder ein Hinweis zur manuellen Prüfung angezeigt.


## Waffen-Schadensanwendung ab 0.4.0

1. Welt als aktiver GM starten. Standard-Durchdringend besitzt die neue automatische Waffenwirkung; eigene Namen und Beschreibungen bleiben erhalten.
2. Waffe mit Durchdringend 2 auf einer Figur anlegen. Zieltoken anvisieren und Waffenschaden würfeln: neue Chatkarte nennt Waffe, Ziel und Durchdringend.
3. Schaden anwenden anklicken: Ziel ist bei genau einem anvisierten Token vorausgewählt. Schwer wählen. Vorschau muss Rüstung minus Durchdringend und LP/AP vorher/nachher zeigen. Erst Bestätigen ändert Ressourcen.
4. Zahlenbeispiel: Schaden 5, Schutz 4, Durchdringend 2: 3 LP und 5 AP verlieren. Leicht: nur AP; bei bereits 0 AP stattdessen 1 LP. Schutz kann nie unter 0 sinken.
5. Abbruch in Auswahl und Vorschau: keine Änderung. Erneute Anwendung derselben Karte auf dasselbe Ziel: keine zweite Änderung.
6. Zwei nicht verknüpfte Tokens derselben Basisfigur getrennt treffen. Jeweils nur der konkrete Token ändert sich; Basisfigur und der andere Token bleiben unverändert.
7. Mehrere anvisierte Tokens: kein stillschweigendes erstes Ziel. Gelöschten ursprünglichen Token nicht durch eine Basisfigur ersetzen.
8. Spieler würfelt gegen fremden Gegner: Spieler kann dessen Ressourcen nicht ändern; SL kann dieselbe Karte anwenden. Besitzer kann Schaden auf eigener Figur anwenden.
9. Selbst-/GM-/Blindwürfe prüfen: ohne sichtbaren Nachrichteninhalt keine Schadenaktion. Keine öffentliche Nachricht mit geheimen aktuellen Zielressourcen.
10. Während geöffneter Vorschau LP/AP oder angelegte Rüstung ändern: Anwendung bricht ab und verlangt neue Prüfung.
11. Nach Wurf Durchdringend-Wert der Waffe ändern: alte Karte verwendet ihren gespeicherten Wert, neuer Wurf den neuen Wert.
12. Eigenes Merkmal mit Automatik Durchdringend anlegen: auswählbar, Wert an Waffe einstellbar, beim Schaden berücksichtigt. Gleichnamige Merkmale ohne Automatik wirken nicht.
13. Allgemeiner Bogenbutton Schaden manuell anwenden bleibt funktionsfähig und hat keine automatische Waffenquelle.


## Angriff und Abwehr ab 0.5.0

1. Nahkampfwaffe mit Angriff auswählen, eindeutiges Ziel wählen. Angriffskarte zeigt Ziel und Wurfsumme; noch keine isolierte Trefferentscheidung.
2. Zielbesitzer/SL führt passive Abwehr aus: Reflexe bei Spielfigur, Bonus bei Nebenfigur. Abwehrkarte zeigt Vergleichsergebnis.
3. Aktive Abwehr mit 2 AP: Kosten erst bei Bestätigung des Würfeldialogs, auch bei Scheitern. Abbruch in einem der beiden Dialoge verbraucht nichts.
4. Auf unverbrauchte Aktion verzichten: keine AP-Kosten, auch bei 0 AP möglich. Schild bleibt bei 0 AP gesperrt. Fernkampf bietet keine Faust-/Nahkampfwaffenabwehr an.
5. Geringer Angriffserfolg: vorbereitete Schadenskarte erlaubt nur leicht. Erfolg: schwer oder leicht. Natürliche 20 schlägt höhere Summe; doppelte 20 und doppelte 1 ergeben Patt.
6. Misslungener Angriff/Patt: genau einmal 2 AP verbuchen; kritischer Misserfolg: 4 AP. Bei 0 AP keine LP verlieren.
7. Kritischer Abwehr-Misserfolg: bei einem Treffer +2 auf den Schadenswurf. Kritischer Erfolg nennt separat zu entscheidenden Bonuseffekt.
8. Angriff mit zwei echten Spielerclients durchführen: Angreifer eröffnet; Zielbesitzer verteidigt; Angreifer/SL schließt ab; Zielbesitzer/SL wendet Schaden an. Fremde Ressourcen dürfen nicht ohne passende Rechte verändert werden.
9. Wiederholte Abwehr und wiederholter Abschluss dürfen keine weiteren AP-Zahlungen oder Schadenswürfe erzeugen.
10. Private/Blindwürfe: Antwort und Schaden erreichen nur den ursprünglichen Empfängerkreis; fehlender Einblick darf nicht über eine Ergebnisaktion umgangen werden.
11. Direkter Schadenbutton und Zauberbutton funktionieren wie zuvor. Neue allgemeine Fertigkeitswürfe bleiben unverändert.


## Zustände (0.6.0) im Foundry-Client

1. Bestehende Figur öffnen: Automatik in beiden Auswahllisten, Schwelle 4; ohne Verletzung oder Erschöpfung keine Zustandsnachteile.
2. LP auf 4, AP mindestens 1: Nahkampf zeigt Verwundung und „Körperliche Probe“ vorausgewählt; ohne weitere Umstände 2d20kl1. Bildung ohne Nachteil; dort körperlichen Einsatz aktivieren und erneut prüfen.
3. Bei verwundeter Figur Reflexe und Zähigkeit mit Nachteil, Willenskraft ohne Nachteil. Passive Abwehr eines Waffenangriffs muss Verwundung ebenfalls berücksichtigen.
4. AP auf 0: alle Würfe einschließlich Willenskraft mit Erschöpfungsnachteil. Verwundeter Nahkampf zusammen 2 Nachteile. Mit 2 Vorteilen 1d20. Angelegte passende Rüstung ergibt zusätzlich einen dritten Nachteil.
5. LP auf 5 und AP auf 1: beide Zustände entfallen automatisch. Durchatmen und Schadensanwendung müssen beim folgenden Wurf ebenso wirken.
6. Verwundungsschwelle auf 6: bei 6 verwundet, bei 7 nicht. Nach Schließen/Öffnen bleibt die Schwelle erhalten.
7. Verwundung/Erschöpfung zusätzlich aktivieren; dann Wirkung aussetzen. Zustand und Würfel sollen der Auswahl folgen. Auswahl nach Neuladen erhalten; abschließend auf Automatik zurückstellen.
8. Bei 0 LP keine Erfolgswürfe; unter Sonderregeln Würfe erlauben, dann weiterhin mit den passenden Zustandsnachteilen. Stabilisierung/Frist nicht automatisch würfeln.
9. Aktive Abwehr mit 2 AP auf 0 bezahlen: aktueller Wurf ohne neu erzeugten Erschöpfungsnachteil, nächster Wurf mit Nachteil. Bei bereits 0 AP nur Aktionsverzicht, keine Schildabwehr.
10. Während geöffnetem Würfeldialog LP über die Verwundungsschwelle oder AP auf 0 ändern: Abbruch mit Aufforderung zum Neuöffnen; kein Wurf und keine AP-Zahlung.
11. Nebenfigur: Zustandsauswahl speichern, Bonusprobe mit Körperlich-Auswahl sowie Waffenangriff/passive Abwehr prüfen.


## Nebenfiguren-Rüstung (0.6.1)

1. Bestehende Nebenfigur ohne getragene Rüstung: manuellen Schutz 2 eintragen und Bogen schließen/öffnen. Wert bleibt erhalten und editierbar.
2. Rüstung mit Schutz 3 anlegen: Gesamtfeld zeigt 3 und ist schreibgeschützt. Helm mit Schutz 1 anlegen: Gesamt 4.
3. Modifikator +2: Gesamt 6. Modifikator -9: Gesamt 0. Modifikator bleibt nach Schließen/Öffnen erhalten.
4. Alles ablegen: ursprünglicher manueller Wert 2 erscheint wieder, editierbar. Der gespeicherte Modifikator wird ohne Rüstung nicht eingerechnet.
5. Angelegte Rüstung mit Menge 0 zählt nicht; ein vorhandener Gegenstand mit Schutz 0 schaltet dagegen auf die automatische Berechnung.
6. Mit Rüstungsschutz 3 und Modifikator +1: schwerer Schaden 5 ohne Durchdringend kostet 1 LP und 5 AP. Chat-Vorschau und manueller Schadendialog müssen denselben Schutz 4 verwenden.


## Kampftracker 0.7.0 – Client-Abnahme

1. Drei Spielfiguren und zwei Nebenfiguren als Tokens hinzufügen. Native Seitenleiste und abgetrennten Kampftracker öffnen: M6-Bereich muss erscheinen. Als SL Reihenfolge einrichten, dann starten.
2. Tischpositionen 1/2/3 für SC, gemeinsame 4 für NSC. Einen SC als Beginn wählen, nach dessen erster Aktion einmal W6-Richtung bestimmen lassen. Ab dieser Figur muss die Reihenfolge zur Richtung passen; die SL-Gruppe bleibt zusammen.
3. Neuen Kampf mit beginnendem NSC einrichten: zunächst dieser NSC, dann Spielende, dann restliche SL-Gruppe. Ab Runde 2 wieder derselbe Beginn.
4. Statische Initiative: langsame Figur beginnt Runde 1, danach sortierte übrige Figuren; Runde 2 beginnt mit dem höchsten Wert. Gleicher Wert: SC vor NSC, Gleichstände derselben Art nach frei gewählten Positionen/interner Reihenfolge.
5. Waffenangriff mit konkretem Ziel würfeln: Aktion als verbraucht. Zweiter regulärer Angriff blockiert. Freie Aktionsausnahme muss einen erlaubten zusätzlichen Angriff ermöglichen, ohne die Anzeige zurückzusetzen.
6. Aktive Abwehr auf Aktionsverzicht: Aktion des Ziels verbraucht und Haltung angezeigt, auch vor seinem Zug. Weitere aktive Abwehr in derselben Haltung ohne neue Zahlung. Bereits durch andere Aktion verbrauchtes Ziel darf Haltung nicht neu beginnen.
7. Aktive Abwehr für 2 AP: reguläre Aktion bleibt frei. Konkreter Zauber bezahlt AP und verbraucht Aktion; Abbruch beider Würfeldialoge verbraucht nichts.
8. Bewegung einmal markieren. Rennen tauscht Aktion gegen weitere Bewegung; zweite Bewegung möglich, dritte blockiert. Andere Aktionen manuell markieren.
9. Rundenwechsel: Aktion/Bewegung neu frei, Haltung/Laufbewegung weg. Zurück in frühere Runde setzt ebenfalls neu auf; GM-Korrektur bewusst bestätigen.
10. Dialog offen lassen, Runde wechseln: alter Dialog darf keine Aktion der neuen Runde verbrauchen. Alte Angriffskarte nach Rundenwechsel darf keine Abwehrbuchung in neuer Runde erzeugen.
11. Spieler besitzt nur eigenen Token: nur dessen Verbrauch bedienen, keine verborgenen Gegner sehen, keine fremden Aktionen verbuchen. Bei fehlenden Combatant-Rechten muss eine verständliche Meldung erscheinen.
12. Zwei Tokens desselben verknüpften Actors: konkreten Tokenbogen verwenden, Aktionen getrennt verbuchen. Unverknüpfte Token ebenso prüfen. Mehrere Clients mit derselben Figur ausdrücklich auf doppelte Eingaben testen.
13. Foundry neu laden: Reihenfolge und aktueller Verbrauch bleiben erhalten. Alter nicht eingerichteter Kampf und Würfe außerhalb eines Kampfes müssen weiter ohne Trackerautomatik funktionieren.


## Richtungswurf 0.7.2

1. Frischen Kampf einrichten und bewusst eine Figur mit niedrigerem Beweglichkeits-/Bonuswert als Beginn wählen. Nach Start muss diese Figur tatsächlich an der Reihe sein.
2. Waffenangriff dieser Figur würfeln, gesamte Abwehr abwickeln. Aktion muss verbraucht angezeigt werden; Richtungswurf muss anschließend möglich sein.
3. Nach Richtungswurf die native Reihenfolge mit der konfigurierten Liste und Würfelparität vergleichen.
4. Einen aus 0.7.0/0.7.1 gespeicherten Kampf mit widersprüchlicher Startfigur öffnen. Wenn die aktuelle Figur ihre Aktion verbraucht hat, Abgleich bestätigen: tatsächlicher Beginn wird übernommen, bestehender Verbrauch bleibt erhalten. Bei Abbruch keine Änderung und kein W6.
5. Ohne erste Aktion Richtungswurf versuchen: Warnung muss die erwartete Figur nennen. Nicht durch bloße Bewegung oder Verteidigungshaltung einer anderen Figur freischalten.


## Token-Zugmarker 0.7.3

1. Kampf Reinhold gegen Ork öffnen. Tracker muss den aktuellen Teilnehmer als „Am Zug“ benennen; Canvas-Zugmarker muss zur nativen Hervorhebung passen.
2. Von Reinhold auf Ork, anschließend auf Reinhold in Runde 2 weiterschalten. Marker muss auf Reinhold zurückkehren. Dies auch über den Zugwechsel auf Index 0 ohne Rundenwechsel prüfen.
3. Statische Initiative mit anderer beginnender Figur in Runde 1: in Runde 2 bei Zugindex 0 muss der Marker zum dann höchsten Teilnehmer wechseln.
4. Szene/Canvas neu laden: Marker muss zum aktuellen Teilnehmer zurückkehren, ohne den Kampf neu anzulegen oder Aktionen zurückzusetzen.
5. W6 und Laufrichtung, Reihenfolge und aktueller Teilnehmer müssen lesbar angezeigt werden. Versteckte Gegner dürfen für Spieler in diesen Zusatzangaben nicht auftauchen.


## Schicksalsmünzen 0.8.0

1. Spielfigur mit 3 SchiM, neuer öffentlicher EW. Ganzen Wurf wiederholen: Vorrat 2, neues Ergebnis gilt, alte Anzeige bleibt als Protokoll erhalten. Mit Vor-/Nachteil müssen beide W20 erneut gewürfelt werden. Keine erneuten AP-/Aktionskosten.
2. Normalen Misserfolg außerhalb eines VEW in geringen Erfolg umwandeln. Eine Münze abziehen; die Kartenanzeige muss den geringen Erfolg zeigen. Im Angriff-/Abwehrablauf darf die Option nicht erscheinen.
3. Natürliche 1: keine Ausgabeoptionen. Gutschrift bestätigen: +1 genau einmal; danach sichtbarer Gutschriftbeleg. Münze erst in folgender Originalaktion nutzbar.
4. Null Münzen, fremde Figur und abgebrochene Bestätigung: keine Ausgabe. Schneller Doppelklick nur eine Buchung. Bewusst erneutes Bestätigen eines weiteren Neuwurfs darf eine weitere Münze kosten.
5. Angriff/Abwehr vor Abschluss wiederholen; Trefferentscheidung neu vergleichen. Nach Schaden vorbereiten oder AP-Verlust verbuchen müssen Änderungen an beiden Würfen gesperrt sein.
6. Waffen-Schaden wiederholen: neuer Betrag muss in Vorschau und LP/AP-Verlust gelten. Mit Sourceigentum wird der Schaden beim bestätigten Anwenden automatisch freigegeben. Spieler ohne Sourceigentum benötigt vorab Freigabe durch Angreifer/SL.
7. Nach Freigabe/Anwendung keinen Neuwurf mehr anbieten. Zweite Anwendung auf dasselbe Ziel weiterhin blockieren. Ein Neuwurf während einer offenen Schadensvorschau muss deren alte Zahlen ungültig machen.
8. Nach Originalwurf Münzen dazubuchen: sie dürfen nicht im alten Wurf nutzbar werden. Eine folgende Originalaktion muss den neuen Vorrat verwenden. Münzen im Bogen direkt korrigieren/Sitzungsbeginn: alte Änderungsfenster schließen.
9. Browser nach Ausgabe neu laden: gültiges Ergebnis und Münzstand müssen erhalten sein. Unterbrochene Buchung über „Buchung abschließen“ fortsetzen, ohne neuen Wurf/zweite Ausgabe.
10. Blind-/Flüsterwürfe und Karten aus früheren Versionen ohne Budget erhalten keine Münzaktionen. Keine geheimen Ergebnisse in Actor-Buchungen ablegen.
11. Zwei Clients derselben Figur gleichzeitig testen. Rechte und Münzstand prüfen; keine serverseitige atomare Sperre vorhanden.


## Magieablauf 0.9.0 – Foundry-Clientabnahme

1. Vorhandenen Zauber öffnen: bisherige AP-Kosten und Notizen erhalten, Wirkungsweise normaler EW. Neue Felder speichern, schließen und wieder öffnen.
2. Normalen Zauber ohne Tokenziel wirken: ein EW, eine AP-Zahlung einschließlich angelegter Rüstung, eine Trackeraktion. Abbruch und zu wenig AP verbrauchen nichts. Bei Zahlung auf 0 AP gilt der aktuelle Wurf noch ohne neu entstandenen Erschöpfungsnachteil.
3. Einflusszauber mit Willenskraft, dann Zähigkeit konfigurieren. Ork anvisieren, Zauber würfeln, auf Ursprungskarte Resistenz würfeln. Zielbesitzer/SL darf antworten, anderer Spieler nicht; Resistenz kostet keine AP oder Aktion. Nebenfiguren verwenden ihren allgemeinen Bonus.
4. Zwei Ziele anvisieren: ein Zauberwurf, zwei getrennte Gegenwürfe und Wirkungskarten. Einmal AP bezahlen. Gegenwurf nicht doppelt zulassen. Niedrigere Gesamtsumme unter 20 kann trotzdem als höherer Vergleichswurf einen geringen Erfolg erzielen; Patt wirkt nicht.
5. Angriffszauber: passive Reflexabwehr kostenlos; Ausweichen/Schild mit 2 AP oder Verzicht auf freie Aktion. Haltung im Tracker gilt für weitere aktive Abwehr. Erschöpfte Schildabwehr sperren. Nach Rundenwechsel keine alte Abwehr buchen.
6. Vor Wirkungsbestätigung Zauberwurf und Gegenwurf per Schicksalsmünze wiederholen. Vergleich muss neue Werte verwenden; keine zweite AP-/Aktionszahlung. VEW darf keine Misserfolg-Umwandlung anbieten. Normaler EW darf sie anbieten.
7. Erste Zielwirkung bestätigen: gemeinsamer Zauberwurf und dieser Gegenwurf gegen Neuwurf sperren; anderer Gegenwurf noch frei. Bestätigungsdialog offen lassen und Schicksalswurf ändern: veraltete Bestätigung muss abbrechen.
8. Kritischer Erfolg: stärkere Wirkung wählen, keine AP zurück. Anderer Zauber: AP-Erstattung wählen; halbe Gesamtkosten abgerundet bis Maximum. Zwei kritisch betroffene Ziele und mehrfaches Bestätigen dürfen keine doppelte Erstattung erzeugen. Browser neu laden und Belege prüfen.
9. Natürliche 1 des Zaubernden: keine Gegenwürfe erforderlich, nur ein Fehlschlagsabschluss für alle Ziele; Hinweis auf 1W6 leicht oder nächste Aktion. Diese Folge selbst anwenden. Münzgutschrift weiterhin einmalig.
10. Wirkender Zauber: optionale Schadensformel übernehmen, Art wählen, würfeln und über vorhandene Vorschau anwenden. Keine erneute Aktion/AP-Zahlung. Nur ein Schaden pro Wirkungskarte; doppelte Anwendung aufs gleiche Ziel sperren. Bei geringem Erfolg Vorschlag leicht; alternative Abschwächung mit SL vereinbaren.
11. Blind-/Flüsterzauber: Antwort, Wirkung und Schaden müssen dieselben Empfänger behalten. Für Außenstehende keine Ergebnisanzeige. Schicksalsmünzen dort weiterhin manuell. Eigene Notizen mit Sonderzeichen müssen als Text erscheinen.
12. Technisch unterbrochene Wirkungsmeldung nach erfolgreichem Abschluss über erneutes Erstellen fortsetzen: keine doppelte Erstattung oder Wirkungskarte. Zwei Clients gleichzeitig auf derselben Figur prüfen.
13. Waffenangriffe und bisherige Schaden-/Tracker-/Münzabläufe auf unverändertes Verhalten prüfen. Längere Zauberdauer, Konzentration und Sonderzauber bleiben bewusst manuell; Zeitangaben müssen sichtbar sein.


## Korrekturen 0.9.1

1. Zauberbogen: zwischen normal, Angriff und Einfluss wechseln. Nur bei Einfluss ist Resistenz sichtbar. Willenskraft/Zähigkeit zuordnen, ausblenden, wieder einblenden: gespeicherte Auswahl erhalten.
2. Ziel `1 Wesen` eintragen und Bogen erneut öffnen. Ziel und Reichweite bleiben getrennt gespeichert; Zieltext erscheint im Zauberdialog und auf der Wirkungskarte.
3. Alle Tokenziele abwählen, Einfluss-/Angriffszauber starten. Keiner ist vorausgewählt, Probe lässt sich durchführen. AP und Aktion werden wie üblich verbraucht; keine Gegenwurf-/Wirkungs-/Schadensautomatik. Auch in einer Welt ohne andere Figuren prüfen.
4. Dasselbe mit einer Waffe prüfen: Keiner im Zielmenü, keine Abwehrschaltfläche und kein automatisch vorbereiteter Schaden.
5. Vorhandenes Ziel ausdrücklich auswählen und normalen Ablauf erneut prüfen. Bei Zaubern Zielabwicklung auf Gewählte Ziele umstellen und gewünschte Ziele markieren. Keiner muss eventuell markierte Checkboxen vollständig übergehen.
6. Abbruch sowie zu wenige AP dürfen weiterhin nichts verbrauchen. Manuelle Angriffe/Zauber im Chat gekennzeichnet, Schicksals-Neuwurf zulässig, Misserfolg-Umwandlung bei Vergleichswürfen gesperrt.


## Quellen / Ausführungen 0.10.0

1. Als aktive SL Welt starten: zwei neue Kompendien vorhanden, Grundregelwerk und drei Ausführungen angelegt. Keine Validierungsfehler. Erneuter Start darf keine Duplikate erzeugen.
2. Neuen Zauber öffnen: sechs auswählbare Ursprünge, Ausführung Gedanke/Geste/Wort. Elementar und Geste wählen, schließen/öffnen: gespeichert. Bei älteren Zaubern bekannte Kleinschreibweise und einen unbekannten Alttext prüfen; keine Datenlöschung oder Validierungsfehler.
3. Vorhandene Waffen/Rüstungen/Merkmale mit Seitenzahl öffnen: Seitenzahl unverändert, Quelle zunächst nicht unterstellt. Grundregelwerk wählen, speichern; Quelle öffnen führt zum korrekten Katalogeintrag.
4. In Quellenkompendium neuen Katalogeintrag Abenteuerband anlegen, Katalogart Quelle. Im Zauber Listen aktualisieren: neuer Band auswählbar. Namen ändern, nochmals aktualisieren: gleicher UUID-Eintrag, aktueller Name in Auswahl.
5. Neue Ausführungsart im Ausführungskompendium mit Katalogart Zauberausführung anlegen. Sie muss in allen Zauber-Auswahllisten erscheinen, aber nicht in Quellenlisten. Auch Einträge in einem eigenen lesbaren Kompendium prüfen.
6. Quelle und Ausführung zuordnen, dann deren Kompendium vorübergehend für Spieler sperren: gespeicherte Zuordnung bleibt sichtbar mit Fehlhinweis und bleibt bei Änderung anderer Felder erhalten. Explizite Abwahl oder Ersatz muss funktionieren. Quelle öffnen ohne Rechte darf nichts preisgeben.
7. Spieler können Kataloge lesen und Einträge öffnen, aber keine Grundeinrichtung auslösen. SL kann Grundeinrichtung wiederholen; bestehende Änderungen bleiben erhalten. Unvollständig gesperrte Kataloge müssen eine verständliche Meldung auslösen.
8. Zauber mit Quelle/Seite/Ausführung würfeln und Wirkung bestätigen. Wirkungskarte zeigt Angaben aus dem ursprünglichen Wurf, auch wenn der Zaubergegenstand zwischenzeitlich geändert wurde. Alte Chatkarten ohne diese Daten weiterhin abschließbar.
9. Waffen-/Rüstungsmerkmale, Würfe, Keine-Zielautomation und Figurenbesitz auf unverändertes Verhalten prüfen. Katalogeinträge gehören nicht in den Figurenbesitz und erscheinen dort nicht als neue Gruppe.


## Laufende Wirkungen / Konzentration 0.11.0

1. Zauber mit `6 Runden`, Konzentration aktivieren, Wirkung bestätigen und nachhalten. Dialogvorschlag prüfen, Ziel/Dauer/Konzentration müssen im Figurenbogen erhalten bleiben, auch nach Neuladen. Sofortzauber nicht nachhalten.
2. Zwei Zielwirkungen separat anlegen. Zweite Aktivierung derselben Wirkungskarte blockieren. Nicht konzentrierte und konzentrierte Wirkungen parallel erfassen.
3. Während Konzentration mit Waffe und Angriffszauber angegriffen werden: nur passive Abwehr, zusätzlicher Reflex-Nachteil. Verwundung + Erschöpfung + Konzentration ergeben drei Nachteile vor Verrechnung von Vorteilen. Aktive Abwehr außerhalb der Konzentration unverändert prüfen.
4. Reflexdialog offen lassen, Konzentration beenden: alter Dialog muss abbrechen statt mit falscher Nachteilszahl zu würfeln. Dasselbe mit neu beginnender Konzentration und offener aktiver Abwehr prüfen.
5. Mit konzentrierter Figur LP durch bestehenden Schadenablauf verlieren: eine offene Prüfung. AP-Verlust ohne neue Erschöpfung keine neue Prüfung. LP-Verlust und Erschöpfung in einem Update ein Ereignis mit beiden Gründen. Separaten zweiten Treffer als eigene Prüfung erfassen.
6. Bei Sturz manuell Konzentration gestört markieren. Willenskraft ohne zusätzliche AP/Aktion würfeln; Abbruch bucht keine Probe. Erfolg erhält Wirkung nach ausdrücklicher Auswertung; Misserfolg beendet betroffene Konzentrationen. Andere Wirkungen bleiben erhalten.
7. Fehlgeschlagene Konzentrationsprobe per Schicksalsmünze wiederholen oder in geringen Erfolg umwandeln. Neues Ergebnis muss vor Auswertung gelten; geringer Erfolg fordert SL-Entscheidung. Nach Auswertung kein weiterer Neuwurf. Bei Änderung während Bestätigung veraltetes Ergebnis abweisen.
8. Einen Runde-1-Eintrag mit Restdauer 2 anlegen: Runde 2 zeigt 1, Runde 3 beendet und meldet Ende. Vor-/Zurückklicken auf denselben Zug darf nicht mehrfach zählen. Sprung über mehrere Runden, Rücksprung und statische Initiative prüfen. Keine wiederbelebten Wirkungen.
9. Uhr ohne SL-Client, mit zwei SL-Clients und mit unverknüpften Tokenfiguren prüfen. Nur aktive SL darf automatisch zählen. Private Namen und verborgene Gegner dürfen im Spielertracker nicht erscheinen.
10. Wirkung außerhalb Kampf anlegen: manuell/ungebunden. Über Dauer ändern an aktuellen Kampf binden. Nach Kampfende/in anderem Kampf nicht still übertragen. Abgelaufene Wirkung darf sich durch einen alten offenen Änderungsdialog nicht wieder aktivieren.
11. Manuellen Konzentrationseintrag für lange Zauberhandlung beginnen und beenden. Noch keine automatische Zeitzählung, AP-Zeitpunktsteuerung oder Aktionssperre erwarten. Vorbereitenden Eintrag am Ende selbst beenden.
12. Private Zauberwirkung nachhalten: Actor-Flags nur neutraler Wirkungsname, keine geheimen Zauber-/Zielnamen. Konzentrationsprobe verwendet den aktuellen Core-Würfelmodus. Bei 0 LP Handlungsunfähigkeit und manuelles Beenden prüfen.
13. Bestehende Waffen-, Zauber-, Schaden-, Quellen- und Trackerabläufe vollständig gegenprüfen. Erst nach Clienttest Laufzeitkompatibilität bestätigen.


## Zaubereingabe 0.12.0

1. Bogen nach Feldreihenfolge prüfen. Resistenz nur bei Einflusszaubern; Quelle/Seite am Ende der Werte, AP-Modifikator im Kostenabschnitt. Keine zweite sichtbare Rundendauer.
2. Einzelnen alten Ursprung und mehrere neue Häkchen speichern, schließen/öffnen. Tooltip/zugänglicher Name der sechs Symbole. Bei mehreren Ursprüngen muss vor dem Würfeln eine konkrete Variante gewählt werden. Abbruch darf keine AP/Aktion verbrauchen. Auswahl ersetzt keinen Lernnachweis.
3. Als SL upgraden: neue Ziel-, Reichweiten- und Dauerkataloge angelegt; bisherige Quellen/Ausführungen einschließlich Änderungen bleiben erhalten. Eigene Ziele und Reichweiten hinzufügen, Listen aktualisieren, wählen und verlinkten Eintrag öffnen. Fehlende Leserechte/gelöschte Referenzen dürfen Auswahl nicht still löschen.
4. Alte 5 Runden (Konzentration) öffnen: Zahl 5, Einheit Runde, Konzentration angehakt. 1 Zug und sofort ebenso prüfen. Variable Dauer wie 2W3 Runden und besondere Altziele bei anderen Feldänderungen unverändert erhalten.
5. Grad 0/1/2/3 bei Modifikator 0 kostet 1/3/6/9 AP. Minus/Plus und Rüstung prüfen, Gesamtkosten mindestens 1. Alte manuelle AP-Felder dürfen native Dokumente nicht weiter auf 1 AP bei Grad 1 festlegen. Vorhandene individuelle Vergünstigungen bewusst neu eintragen.
6. Bei mehreren Ursprüngen den richtigen Modifikator zur tatsächlich gelernten Variante prüfen; Bonus/Gunst/Metallfreiheit/Kraftlinie werden nicht aus Namen erkannt. Regelübersicht ZAUBERKOSTEN.md lesen.
7. Wirkung für 5 Runden aktivieren, Figurenbogen offen lassen, 3 Runden weiterschalten: Verbleibende Runden muss sichtbar 2 anzeigen. Weiter bis Ende: Entfernung und persistenter Chatbeleg, keine Duplikate nach erneutem Rendern/Zurückspringen.
8. Konzentration aktiv, anderen Zauber mit Misserfolg wirken: alte Konzentrationswirkung endet und Chat erklärt Andere Aktion mit Wurf. Kein zusätzlicher Willenskraftwurf zum Erhalten. Abbruch und zu wenig AP vor einem Wurf lassen sie bestehen. Bei normalen Schäden/Sturz bleiben die Störungsprüfung und ihr Schicksalsfenster verfügbar.
9. Konzentrationsstörung sowie Erfolg/Misserfolg auswerten: Chatbelege für Besitzer und SL nachlesbar, fremde Spieler bekommen keine geheimen Effekt-/Zielnamen. Handlungsunfähigkeit und besondere Ersatzproben bleiben gesondert zu behandeln.


## Zauberdauer 0.12.1

1. Als SL Welt starten: nur neues Kompendium Zauberdauern ergänzen; geänderte/gelöschte Einträge anderer Kataloge bleiben unverändert.
2. Zauber mit bisher 1 Aktion öffnen, andere Zauberdauer auswählen, schließen/öffnen: Auswahl gespeichert und verlinkter Eintrag erreichbar. Zauberwurf zeigt den kompatiblen Text.
3. Eigenen Katalogeintrag mit Katalogart Zauberdauer ergänzen, Listen aktualisieren: neuer Wert auswählbar. Besondere alte Zauberdauer und nicht lesbare Zuordnung bei Änderung anderer Felder nicht löschen.


## Zielwirkungen und Eisenhaut 0.13.0

1. Als SL Welt starten: M6 · Beispielzauber mit Eisenhaut. Metadaten Grad 3/Elementar/Geste/1 Aktion/1 Wesen/nah (Berührung)/6 Runden/Schutz 4/9 Basis-AP prüfen. Stundenbegrenzung steht als manueller Hinweis. Keine Duplikate oder überschriebenen eigenen Änderungen nach erneutem Start.
2. Eisenhaut auf Zaubernde ziehen, AP mindestens 9, tatsächlich gelernte Variante/Spezialisierung bereitstellen. Ziel anvisieren, wirken, Wirkung bestätigen, nachhalten und auf Ziel übernehmen. Schutz und Zielwirkung nach Schließen/Öffnen/Neuladen erhalten.
3. Ziel ohne Rüstung Schutz 4; Rüstung 3 plus Magie weiterhin 4, Rüstung 5 bleibt 5. Nebenfiguren mit manuellem Schutz und Rüstungsmodifikator prüfen. Schwerer Schaden 6 bei Schutz 4 kostet 2 LP und 6 AP.
4. Zweimal denselben Zauber auf dasselbe Ziel übernehmen: zweites Mal abweisen, keine Verlängerung/Verstärkung und keine Kostenerstattung. Dasselbe aus einer anderen Zauberndenfigur/Kopie mit gemeinsamer Wirkungskennung prüfen. Ziel kann bereits vorhandenen Effekt einzeln aufheben, aber dieselbe Wirkungskarte nicht erneut aktivieren.
5. Schwächeren anderen Schutzzauber 3 zusätzlich konfigurieren. Schutz 4 dominiert; nach Ende der stärkeren Wirkung verbleibt 3, solange deren eigene Dauer noch läuft. Kein Addieren zu 7. Nach allen Enden ursprünglicher Rüstungswert unverändert.
6. Geringer Erfolg: keine normale Stärke still übernehmen. Stärke und Dauer ausdrücklich mit SL bestimmen. Kritischen Erfolg ohne automatische pauschale Verstärkung prüfen; Erstattung bleibt eigene kritische Auswahl.
7. Eigener technischer Testzauber mit Vorteil Athletik und Nachteil Reflexe. Nach Übernahme müssen die passenden Würfe automatisch verrechnen und Quellen nennen; andere Fertigkeiten unverändert. Nach Ende normale Formeln. Zwei gleichartige Quellen nur stärkste Ausprägung; entgegengesetzte Effekte über Nettoregel.
8. Konzentrationspflichtige eigene Wirkung konfigurieren. Quellenende, anderer Aktionswurf, fehlgeschlagene Konzentrationsprobe und Rundenuhr-Ende müssen zugehörige Zielwerte entfernen, ohne fremde Wirkungen/Grundwerte zu ändern.
9. Offenen Würfel-/Schadensdialog während Ende einer Wirkung bestätigen: veraltete Werte abweisen. Synchrone Ableitung darf nicht auf eine spät bereinigte Zielbuchung warten.
10. Caster besitzt Ziel nicht: keine fremden Daten schreiben; Zielbesitzer/SL übernimmt öffentliche Wirkung über dieselbe Karte. Private/Blinde Wirkungen bleiben manuell. Synthetische und verknüpfte Zieltoken prüfen; kein doppelter Schutz für denselben verknüpften Actor.
11. Quelle löschen, einzelnen synthetischen Quelltoken löschen und lediglich einen verknüpften Token löschen: nur tatsächlich gelöschte Quelle endet. Fehlende Quelle darf keinen dauerhaften automatischen Bonus hinterlassen. Bei verlorenen Rechten Hinweis/Bereinigung prüfen.
12. Stundenbegrenzung/Lernregeln, andere Sonderbestandteile und Fälle ohne verfügbare SL bewusst manuell prüfen. Mehrere Clients derselben Figur gleichzeitig testen; keine Servertransaktionsgarantie.


## Figurenbogen 0.14.0

- Hauptbogen: Name/Identität ändern und neu öffnen. Hintergrundwechsel darf die Identität nicht überschreiben.
- Gunst/Makel oben anlegen und öffnen; Einträge auch im Besitzbereich sichtbar.
- Spezialisierung anlegen und Fertigkeit zuordnen: passende Zeile zeigt Name und Bonus Stufe + 1; anklicken öffnet das Original.
- Waffe ausrüsten: erscheint rechts im Hauptbogen; Angriff/Schaden öffnen die bestehenden Abläufe. Nicht ausgerüstete Waffen bleiben im Besitzbereich.
- Rüstung und Zauberschutz wie zuvor testen, inklusive Schutzanzeige und NPC-Modifikator.
- Fenster schmal ziehen: Hauptspalten untereinander, keine horizontal abgeschnittenen Eingaben.
- Zustände, Konzentrationsprüfungen, Daueränderung und laufende Wirkungen unterhalb der Spielwerte weiter bedienbar.
- Runden laufen im Kampf herunter; Züge und andere Zeitangaben bleiben manuell.
- Native Fensterknöpfe und Itembögen weiterhin korrekt.


## Listen und Spezialisierungen 0.14.2

- Zauber in umgekehrter Reihenfolge auf die Figur ziehen: Liste sortiert sich alphabetisch. Nach Umbenennung neue Position prüfen.
- Dasselbe mit Ausrüstung, Waffen, Gunst/Makel und Spezialisierungen; feste Fertigkeitsgruppen bleiben unverändert.
- + Spezialisierung neben Nahkampf: Itembogen mit Fertigkeit Nahkampf; Name und Stufe speichern, schließen, erneut öffnen.
- Weitere Spezialisierung derselben Fertigkeit ergänzen: beide alphabetisch sichtbar, einzeln bearbeitbar.
- Neuen Zauber erstellen: sechs Originalsymbole anzeigen, Mehrfachauswahl speichern. Nach Update Welt und Browser vollständig neu laden.


## Chat und Dialoge 0.14.3

- Laufender Kampf, LP und AP direkt auf dem Bogen ändern: je Änderung genau eine Nachricht mit richtigen alten/neuen Werten. Token-HUD ebenfalls prüfen.
- Ohne Kampf sowie bei Änderung nur der Maximalwerte: keine Meldung.
- Zaubern, Schaden, Angriffsmisserfolg, AP-Erstattung und Durchatmen: keine zusätzliche manuelle Ressourcenmeldung.
- Getrennte SL-/Spielerclients: Nachricht nur einmal erzeugt; NPC-Werte nicht öffentlich.
- Eisenhaut-Würfeldialog: Absätze kompakt, Felder lesbar und Bestätigung erreichbar, auch bei wenig vertikalem Platz.
- Normalen Misserfolg durch SchiM umwandeln: Originalkarte zeigt Geringer Erfolg · SchiM genutzt; Zauberwirkung ebenfalls geringer Erfolg. Neu laden und erneut prüfen.
- SchiM-Neuwurf: Ergebnisanzeige aktualisiert; ursprünglicher Würfel bleibt im Protokoll, gültiger Wurf im SchiM-Bereich.
- Private Nachrichten bleiben nur für berechtigte Personen sichtbar.
