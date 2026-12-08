# Abnahme 0.21.0

Ziel: Foundry 14.369, zuerst mit einer gesicherten Kopie der bisherigen Testwelt. Danach neue leere Welt prüfen. Diese Liste enthält noch durchzuführende Clienttests; sie ist kein Testprotokoll.

## Neues Testerfeedback

1. Waffe öffnen, Reichweite eintragen; nach Schließen, erneutem Öffnen und Neuladen erhalten. Reichweite in der Übersicht sichtbar.
2. In „Besitz & Fähigkeiten“ Waffe und Rüstung an-/ablegen. Rüstungsschutz und Rüstungsnachteile reagieren; Status bleibt nach Neuladen erhalten.
3. Gegenstand in den Rucksack legen. Anlegen nimmt ihn heraus; Verstauen legt ihn ab. Zurückwechseln ohne Öffnen des Items möglich.
4. Rucksack als Ausrüstung anlegen und „Ist ein Rucksack“ markieren. Eigengewicht wie gewünscht eintragen. Zwei Gegenstände mit je Gewicht 1 darin verstauen: Inhalt entlastet um 2. Dritter Gegenstand: Überschuss Gewicht 1 zählt und Hinweis erscheint. Rucksack löschen: gesamter Inhalt zählt wieder. Ein Rucksack kann nicht selbst als Rucksackinhalt markiert werden.
5. Winzig markieren, Menge 99 und Gewicht 9: Eigengewicht wird ignoriert, Last 0. Eine Münze ergänzen: gemeinsame Last 1. Menge 250 und Münzen 150: Last 4. Für diesen Vergleich alle anderen Lasten entfernen.
6. Ausrüstung als Kleidung und als Andenken kategorisieren. Beide erscheinen separat; neue Einträge aus diesen Gruppen erhalten die richtige Kategorie. Getragene Kleidung belastet nicht; abgelegte Kleidung zählt mit ihrem Gewicht. Andenken sind weiterhin gewöhnliche Ausrüstung und können winzig sein.
7. Passende Spezialisierung auf der Figur anlegen. Im Waffen-Item zuordnen. Angriff auf Token und „Keiner – nur würfeln“ öffnen: Vorauswahl stimmt. Im Dialog abwählen: kein Spezialisierungsbonus. Andere Spezialisierung auswählen: deren Bonus. Spezialisierung löschen oder Waffenfertigkeit ändern: alte Zuordnung gibt keinen Bonus.
8. Auf Spezialisierungsmarke unter „Spielwerte“ klicken: Würfeldialog mit Vorauswahl. Unter „Besitz & Fähigkeiten“ Name öffnet weiterhin Bearbeitung; „Würfeln“ öffnet den Dialog.
9. Bögen in Hell/Nacht und schmalem Fenster prüfen: Namen und neue Aktionsknöpfe lesbar und erreichbar.

## Schicksalsgaben

- Mit gültiger Quelle tauschen: alte Gabe weg, eine neue vorhanden, genau 3 Münzen bezahlt; zweiter Tausch in derselben Sitzung blockiert.
- Ohne passende Quelle tauschen: Hinweis; bisherige Gabe und Münzen unverändert; Tauschrecht erhalten.
- Gradwechsel mit mindestens zwei Kategorien und fehlender Quelle für eine davon: kein halber Wechsel, alter Grad und Gaben erhalten.
- Danach vollständige Quellen herstellen: Gradwechsel erzeugt alle erwarteten Gaben.
- Diese Versuche auch nach Neuladen wiederholen.

## Regression der übernommenen Beiträge

- Nebenfigur: Kompetenz folgt Baukastenwerten; individuell geänderte Werte bleiben. Keine LP/unendliche AP bei Schaden, Zauber und Abwehr testen.
- Nebenfigur: Besonderheit/Moral, Zauber und laufende Wirkungen; alte ausgeblendete Einträge bleiben vorhanden.
- Spielfigur: EW/VEW/EEW, SchiM, Rüstung, Zauber/Konzentration, Wirkungsende und Schwere Verletzungen wie bisher gegenprüfen.
- Einmal als SL, einmal mit getrenntem Spielerzugang prüfen.

## Rückmeldung

Build 0.21.0, Foundry-Version, Rolle (SL/Spieler), aktive Module, betroffene Figur/Item, genaue Klickfolge, Erwartung, tatsächliches Ergebnis und gegebenenfalls Screenshot/Konsolenfehler. Ein Problem je Meldung.

Bekannt: Schadensbuchungen sind noch nicht zentral zwischen Clients serialisiert. Bis zur gesonderten Behebung pro Treffer eine Person mit dem Anwenden beauftragen.
