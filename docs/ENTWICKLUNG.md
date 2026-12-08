# Technischer Stand · 0.21.0

Konsolidierung mit MrTheBinos Überarbeitung 0.15.0–0.20.0. Neue Prüfungen: 379 lokale Tests bestanden; kein erneuter Foundry-Lauf. Die unten aufgeführten Oberflächenergebnisse stammen aus der Ausgangsversion 0.20.0 und gelten nicht als Abnahme der neuen Inventar- und Gabenabläufe. Details: `TESTPLAN-0.21.0.md`.

## Grundlage

Vom Nutzer bereitgestelltes Grundregelwerk V1.01 und Druck-Figurenbogen, keine Volltexte im Paket. Seitenangaben beziehen sich auf die gedruckten Seitenzahlen.

| Regel | Grundlage | Stand |
| --- | --- | --- |
| Spielfigurenwerte | S. 76–77, 108 | Eingabe; Ausgangswerte vor Punkteverteilung |
| Nebenfigurenbonus | S. 140, 265 | Separates Datenmodell; Bonus manuell |
| EW und kritische Würfelergebnisse | S. 165–167 | Oberfläche und reiner Kern |
| Spezialisierungsbonus | S. 165 | Auswahl genau einer passenden Spezialisierung |
| Verrechnung Vor-/Nachteile | S. 168 | Anzahl verrechnen, dann Vorzeichen für Würfelwahl |
| VEW | S. 170–171, 188–189 | Verknüpfter Waffenangriff und Abwehr |
| Schicksalsmünzen | S. 174 | Manuelle Verwaltung und Sitzungsbeginn |
| Leichter/schwerer Schaden und Rüstung | S. 196 | Manueller Anwendungsdialog |
| Durchatmen | S. 199 | W6, Anwendungszähler, AP-Begrenzung; keine Zeitsimulation |

## Foundry-Architektur

- Native TypeDataModels für Spielfiguren, Nebenfiguren und Gegenstände.
- ActorSheetV2 und ItemSheetV2 mit HandlebarsApplicationMixin, keine Legacy-Sheet-Basis.
- Formularänderungen über DocumentSheetV2; DialogV2 für Eingaben und Bestätigungen.
- Standard-Roll und Chatnachrichten mit Rücksicht auf den eingestellten Würfelmodus.
- Reine Regelfunktionen sind ohne Foundry ausführbar. Nachgebildete APIs in Workflowtests prüfen Ablaufentscheidungen, nicht API-Kompatibilität.
- Ressourcen-Maxima und Merkmale werden bewusst eingegeben, nicht aus unvollständig modellierten Gaben abgeleitet.
- `compatibility.verified` ist auf das Entwicklungsziel 14.369 gesetzt. Das fehlende Feld in 0.1.0 wurde nach einem Nutzerbericht zur blockierten Welterstellung ergänzt. Die tatsächliche Client-Abnahme bleibt ausstehend.
- Keine Laufzeitabhängigkeiten, kein Build nötig. `system.json` zeigt direkt auf ES-Module und Templates.

## Durchgeführte Prüfungen

- 379 lokale Tests bestanden (Stand 0.21.0), davon Prüfvektoren aus dem GRW in `tests/grw-*.test.mjs`.
- 57 Oberflächenszenarien im echten Foundry 14.368 bestanden (`npm run e2e`, headless).
- Alle ES-Module mit `node --check` syntaktisch geprüft.
- 15 Varianten der Handlebars-Vorlagen im Strict-Modus kompiliert: drei Ansichten je Figurentyp und neun Gegenstandstypen. Sämtliche gerenderten Formulareingaben gegen die Modellpfade geprüft.
- Manifest, Sprachdatei, Modulimporte und Templatepfade geprüft.
- Keine visuelle Browserprüfung: In der Entwicklungsumgebung war kein nutzbarer Browser vorhanden; dessen Download schlug fehl. Die tatsächliche Darstellung und die Foundry-Integration bleiben offen.

## Noch zu prüfen

Insbesondere Sheet-Registrierung, Form-Submit, Drag-and-drop, eingeschränkte Eigentumsrechte, Token-Synchronisierung, Theme-Darstellung und Würfelintegration im tatsächlichen Foundry 14.369. Kein Zugriff auf eine Foundry-Installation lag bei Erstellung vor.

## Offizielle technische Referenzen

- https://foundryvtt.com/article/system-development/
- https://foundryvtt.com/api/v14/classes/foundry.applications.sheets.ActorSheetV2.html
- https://foundryvtt.com/api/v14/classes/foundry.applications.sheets.ItemSheetV2.html
- https://foundryvtt.com/api/v14/classes/foundry.applications.api.DocumentSheetV2.html
- https://foundryvtt.com/api/v14/classes/foundry.applications.api.DialogV2.html
- https://foundryvtt.com/api/v14/classes/foundry.applications.apps.DocumentSheetConfig.html
- https://foundryvtt.com/api/v14/classes/foundry.dice.Roll.html

## Nächste Ausbauschritte

1. Client-Abnahme und Fehlerkorrekturen auf 14.369.
2. VEW mit sicherer Zuordnung beider Würfe und anschließender Kampfauflösung; EEW mit Phasen und Fortschritt.
3. Zustandsnachteile, Schicksalsmünzen-Chataktionen, Zauber-Sonderregeln und kritische Effekte.
4. Erschaffung, Steigerung und Datenmigrationen.
5. Öffentliche Distribution mit stabiler Manifest-URL, Releasearchiven und geklärten Inhaltsrechten.


## Merkmalsarchitektur

`data/property-catalogs.json` dient nur der einmaligen Ersteinrichtung. Laufende Auswahllisten lesen **keine fest im Code eingebauten Waffenmerkmalsnamen**, sondern die Indizes lesbarer Item-Kompendien. `properties.mjs` filtert den Typ `property` und die Zielart (`weapon`, `armor`, `both`). Die Indizes werden um die dafür erforderlichen Systemfelder erweitert. Definitionen lassen sich vollständig über Foundry bearbeiten.

Die technische Zuordnung je Gegenstand besteht aus UUID, Namenssnapshot, Parameterflag und Parameterwert. Der Snapshot macht unzugängliche Quellen sichtbar. Temporäre Checkbox-Formfelder werden serverseitig nicht gespeichert; `_processFormData` wandelt sie in `system.propertyRefs` um. Die Quelle der Auswahl wird nicht kopiert oder verändert.

Das Weltsetting `propertyCatalogsInitialized` wird erst nach erfolgreicher Einrichtung beider Kompendien gesetzt. Erneute Anläufe ergänzen fehlende feste IDs. Nur der aktive GM schreibt. Nach erfolgreicher Ersteinrichtung werden Quellen nur auf ausdrücklichen Knopfdruck ergänzt. Die Kompendien und spätere Nutzeränderungen befinden sich außerhalb des Systemordners.

Die neue Version liest weiterhin die bisherigen Felder `traits` und `penalties`. Diese werden nicht gelöscht. Eine Auswahlmigration wird erst beim Speichern des Gegenstands festgeschrieben. Neue Schemafelder initialisiert Foundrys TypeDataModel mit ihren Standardwerten.

Zusätzlich geprüft: 20 Waffen- und vier Rüstungscheckboxen aus nachgebildeten Kompendiumdaten gerendert; Zuordnungen, Zahlenwerte, alte Freitexte, Leserechte, fehlende Quellen, Erstinstallation und Wiederaufnahme einer unterbrochenen Initialisierung getestet. Echtes CompendiumCollection/CreateDocuments-Verhalten und Formularspeicherung in Foundry 14.369 bleiben als Integrationsprüfung offen.


## Schema-Korrektur 0.2.1

`penaltySkill` setzt `blank: true`; die leere Auswahl ist ein gültiger Zustand. Ein Schema-Vertragstest prüft die tatsächlichen exportierten Feldoptionen und Standard-/Startdaten mit einem lokalen Prüfmodell, nicht Foundrys vollständiger Laufzeit. Die Rückgabe von `createEmbeddedDocuments` und `createDocuments` wird auf erfolgreiche Anlage geprüft. Das neue Weltsetting `propertyCatalogSchemaVersion` erzwingt für 0.2.0-Welten einmal eine erneute Vollständigkeitsprüfung und wird erst bei Erfolg auf 1 gesetzt.


## Rüstungsautomatisierung 0.3.0

`armor.mjs` liest ausschließlich angelegte Rüstungsgegenstände auf der handelnden Figur. Die Metaangabe `penaltySkill` der verlinkten Definition wird über `fromUuid` gelesen; gleiche UUIDs werden pro Aufruf nur einmal aufgelöst. Nicht verfügbare Definitionen verwenden einen gespeicherten Nachteilsschlüssel oder werden im Dialog als ungeklärt ausgewiesen. Eine vorhandene, lesbare Definition hat Vorrang vor dem Rückfallwert; eine geänderte Zielart oder leere Zuordnung löst keinen alten Nachteil aus.

Pro betroffener Fertigkeit entsteht ein Rüstungsnachteil. Die Kostenfunktion addiert die numerischen Zuschläge angelegter Rüstungsgegenstände und setzt die Zauberbasis mindestens auf 1 AP. Bei Bestätigung werden verfügbare AP und Kosten erneut geprüft. Der Zauber-EW erfolgt nach der Zahlung, auch wenn dadurch 0 AP erreicht werden. Technische Fehler vor der Wurfauswertung lösen eine bedingte Erstattung aus; bereits anderweitig geänderte AP werden dabei nicht überschrieben.

Neue Snapshot-Felder sind rückwärtskompatible Schemaergänzungen. Alte UUID-Zuordnungen werden weiterhin über die Quelle ausgewertet. Es findet keine automatische Änderung bestehender Figuren oder Kompendiumdefinitionen statt. Waffenmerkmale und Zustandsnachteile bleiben unverändert manuell.


## Waffen-Schadensablauf 0.4.0

`weapons.mjs` löst den neuen Schlüssel `weaponEffect: penetration` aus den referenzierten Definitionen auf. Zahlenwerte kommen von der konkreten Waffe. Der größte Wert zählt. `html.mjs` enthält gemeinsame HTML-Escapefunktionen und vermeidet zyklische Abhängigkeiten zwischen Würfen und Schadensanwendung.

`damage.mjs` erstellt Roll-Nachrichten mit Flags unter `midgard6.damage`. Die gespeicherten Quellen und Effektwerte sind Snapshots des Wurfzeitpunkts. `renderChatMessageHTML` hängt nur bei sichtbarem Nachrichteninhalt eine native DOM-Aktion an. Es werden keine versteckten Würfelergebnisse oder aktuellen Ziel-LP/AP in eine öffentliche Ergebnisnachricht kopiert.

Die Anwendung löst eine Actor- oder Token-UUID auf, prüft Eigentumsrechte, berechnet einen Vorschlag und liest das Ziel vor der Änderung erneut. Quellen-Tokens nutzen ihre tatsächlichen synthetischen Actors. Das Update schreibt Ressourcen und `flags.midgard6.damageApplications.<messageId>` zusammen. Sperre pro Nachricht innerhalb des Clients und vorhandene Zielbelege schützen gegen Doppelklicks und Wiederanwendung. Dies ist keine serverseitige Compare-and-swap-Transaktion für unterschiedliche gleichzeitige Clientaktionen.

Die Katalogschema-Version steigt auf 2. Bei bereits eingerichteten Welten ab Version 1 wird nur die bekannte Standarddefinition gelesen und gegebenenfalls um den Automatikschlüssel ergänzt; bewusst entfernte andere Einträge werden nicht neu angelegt. Ein gesperrtes Standardkompendium wird für diese einzelne Änderung kurz entsperrt und anschließend wieder gesperrt. Die Änderung betrifft keine Namen, Beschreibungen oder Zielressourcen.

Referenz: https://foundryvtt.com/api/functions/hookEvents.renderChatMessageHTML.html sowie ChatMessage.isContentVisible und bestehende Dokument-UUID-/Update-APIs.


## Verknüpfter Schlagabtausch 0.5.0

`combat-rules.mjs` trennt die vergleichende Ergebnisauswertung von der Foundry-Oberfläche. `combat.mjs` verknüpft Angriff und Abwehr über ChatMessage-IDs. Die Abwehr erzeugt eine eigene Nachricht; sie benötigt keine Bearbeitungsrechte an der Angriffsnachricht. Abschließen darf nur der Besitzer des Angreifers oder die SL. Belege für Abwehr und Abschluss liegen unter `flags.midgard6.combatDefenses` beziehungsweise `combatResolutions`.

`rollCheck` unterstützt interne Kontextflags, gleichbleibenden Empfängerkreis und die feste aktive Abwehrzahlung. Der einzelne vergleichende Wurf zeigt seine Summe statt einer voreiligen isolierten EW-Trefferwertung. Rüstungsnachteile bei Beweglichkeit bleiben über den gemeinsamen Würfeldialog wirksam.

Der Schadensablauf erhält `attackId`, `allowedKinds`, `defaultKind` und einen festen Schadenbonus. Ein geringer Treffer kann auch über eine manipulierte Formulareingabe nicht als schwerer Schaden angewendet werden. Frei wählbare kritische Bonuseffekte und besondere Angriffe sind noch nicht automatisiert.

Regelentscheidungen: Zwei natürliche 1 werden nach der expliziten VEW-Regel als Patt ausgewertet, daher 2 AP Angriffsverlust; Schicksalsmünzenhinweise bleiben erhalten. AP-Verlust wird ohne `damageResources` verbucht, um bei Erschöpfung keinen falschen LP-Schaden zu erzeugen. Ab 0.7.0 wird der Aktionsverzicht im eingerichteten Kampftracker als Verteidigungshaltung geprüft; ohne Kampf bleibt er eine Erklärung der spielenden Person.

Neue Tests prüfen passive/aktive Abwehr, erschöpfte Verteidigungshaltung, Abbruch, Rechte, Empfängerkreise, natürliche kritische Würfe, Schadenarten, kritischen Abwehrzuschlag und Wiederholschutz. Alle Foundry-APIs sind lokal nachgebildet; echte Chat-/Mehrspielerinteraktion bleibt zu bestätigen.


## Kampftracker 0.7.0

`turn-rules.mjs` enthält die reinen Initiativ- und Budgetregeln. `turns.mjs` registriert eine Combat-Unterklasse über `CONFIG.Combat.documentClass` und ergänzt den nativen Tracker über `renderCombatTracker`. Combat-Flags speichern die Reihenfolge und eine je Rundenwechsel erhöhte Epoche. Combatant-Flags speichern die Aktion, Bewegung, Laufbewegungen und Haltung für diese Runde/Epoche. Das Budget wird beim Lesen erneuert; dadurch ist kein nachträglicher GM-Reset über viele Netzwerkupdates nötig. Frühere Runden werden beim Zurückschalten neu eröffnet, nicht historisch wiederhergestellt.

`rollCheck` reserviert die Aktion erst nach dem Dialog und vor AP-Zahlung/Würfeln. Bei technischem Scheitern vor einem Ergebnis werden AP und eigene Reservierung zurückgegeben; fremde Folgebuchungen und neue Runden werden dabei bewahrt. Waffenangriffe speichern zusätzlich Kampf, Runde und Epoche, damit alte Abwehrkarten keine neue Aktion verbrauchen. Konkrete Zauber und normale Angriffe verbrauchen eine Aktion, generische Fertigkeitsproben und sonstige Aktionen müssen manuell markiert werden.

134 lokale Tests einschließlich Listenrichtung, NPC-Eröffnung, statischer Folge ab Runde 2, Haltung, Rennen, Tokenzuordnung, Rechte, Dialogabbruch, Reservierungsrückgabe und vollständiger Angriff-/Abwehranbindung. Kein tatsächlicher Foundry-Client oder Mehrspieler-Server vorhanden.

Offizielle API-Grundlagen:
- https://foundryvtt.com/api/v14/classes/foundry.documents.Combat.html
- https://foundryvtt.com/api/v14/classes/foundry.documents.Combatant.html
- https://foundryvtt.com/api/v14/classes/foundry.applications.sidebar.tabs.CombatTracker.html
- https://foundryvtt.com/api/variables/CONFIG.time.html

Regelgrundlage: GRW S. 178–181 (Initiative), S. 182 und 185 (Bewegung/Aktion/Rennen), S. 188 (Verteidigungshaltung).


## Schicksalsmünzen 0.8.0

`fate-state.mjs` speichert Originalbudgets, monotone Ausgabenzähler, Ergebnisrevisionen und Freigaben in Actor-Flags. `fate.mjs` übernimmt bestätigte Ausgaben und Auditnachrichten. Originalnachrichten werden nicht umgeschrieben; dafür wären bei fremden Autoren zusätzliche Schreibrechte nötig. Kampf und Schaden lesen die gültigen Ergebnisrevisionen aus der jeweils aktuellen Quellfigur. `foundry.utils.fromUuidSync` löst dabei auch synthetische Tokenfiguren auf.

Ausgabe und vollständiges neues Ergebnis werden gemeinsam im Actor-Update als offene Buchung gespeichert; die folgende Chatveröffentlichung wird mit derselben Vorgangs-ID wiederaufgenommen. `Roll.toJSON`/`Roll.fromData` bewahren den ausgewürfelten Neuwurf bei Wiederaufnahme. Blind-/Flüsterwürfe sind ausgeschlossen, damit Actor-Flags keine geheimen Ergebnisse offenlegen. Neue öffentliche Audits erhalten ausdrücklich die öffentliche Empfängerliste, unabhängig von Core-Voreinstellungen.

Nicht vergleichende Umwandlungen ändern nur den Ergebnisgrad. Vergleiche behalten die W20-/Total-Regeln; Angriffs-/Abwehrkarten dürfen keine isolierte Trefferentscheidung aus einem einzelnen Würfelwurf anzeigen. Vor Abschluss der Folgen wird auf offene Buchungen und geänderte Revisionen geprüft. Die Schadensfreigabe bleibt auf Sourceigentümer/GM beschränkt und wird ohne Sourceigentum vor Anwendung benötigt.

175 lokale Tests einschließlich Münzbudget, Rechte, Doppelclick, VEW, Schaden, verbotener kritischer Neuwürfe, Gutschriften, Abbruch, technische Fehler, Fortsetzung bezahlter Vorgänge und geheimer Quellen. Tatsächliche Foundry- und Mehrspielerprüfung offen.

API: https://foundryvtt.com/api/v14/functions/foundry.utils.fromUuidSync.html und https://foundryvtt.com/api/classes/foundry.dice.Roll.html


## Magie 0.9.0

`spell-rules.mjs` wertet EW/VEW gemäß GRW S. 201–204 aus. Eine natürliche 1 des Zaubernden beendet den ganzen Zauber (S. 204). Waffen-Misserfolgs-AP und +2-Waffenschaden aus kritischer Abwehr werden nicht ungeprüft auf Zauber übertragen. Sonderwirkungen bleiben kontextabhängig.

`spells.mjs` speichert einen Zaubersnapshot mit Ziel-UUIDs und Rundenschnappschuss in der Ursprungskarte, Antworten als `spellResponse`, bestätigte Wirkungen als separate `spellResolution`-Chatkarten. Actor-Belege `spellResolutions` speichern nur Abschlussmetadaten, Antwort-ID, Schicksalsrevisionen, kritische Wahl, tatsächlich erstattete AP und Summary-ID. Keine Würfelergebnisse, Notizen oder Wirkungsbeschreibungen aus privaten Würfen in diesen Belegen. Schicksals-Sperren werden im gemeinsamen `checkClosed` berücksichtigt; Vergleichskennzeichnung auch in Münz-Audits und ursprünglichem EW-Text.

Die erste bestätigte Zielwirkung friert den gemeinsamen Zauberwurf ein; jeweils nur der zugehörige Gegenwurf ist abgeschlossen. Die kritische Auswahl gilt für die kritischen Erfolge dieses Zaubers und erlaubt höchstens eine AP-Erstattung. Abschlussbeleg und Erstattung erfolgen in einem Actor-Update. Fehlende Chatmeldung lässt sich aus den gesperrten Würfen rekonstruieren; ein vorhandener Summary-Beleg wird vor erneutem Erstellen gesucht. Client-Sperren verhindern lokale Doppelklicks, ersetzen aber keine serverseitige Atomizität.

Schaden nutzt die vorhandene Engine mit `spellResolutionId` für Duplikatprüfung und Quelle-Ziel-Verknüpfung, sowie `attackId` als technische Eltern-ID für das ursprüngliche Münzbudget. Die Schadenkarte benennt den Zauber als Quelle. Abgeschlossene Schadensanwendung bleibt pro Ziel geschützt. Zauberspezifische Schadensart und Verstärkung werden ausdrücklich beim Vorbereiten festgelegt, nicht aus Freitext erraten.

206 lokale Tests (darunter 31 neue Magieprüfungen einschließlich Aktionsverzicht im Tracker); API-Mocks ersetzen keine Foundry-Abnahme. Alle bisherigen Tests unverändert grün. Noch offen: Lernvoraussetzungen, Ursprungseigenheiten, Gegenzauber, Konzentrationsverwaltung, länger dauerndes Zaubern, Effekte/Heilung/Zonen und kritische Fehlschlagsfolgen.


## Referenzkataloge 0.10.0

`references.mjs` kapselt Ursprungsoptionen, Referenzabfragen, UUID-basierte Formularauswahl und idempotente Kataloginitialisierung. Neuer Itemtyp `catalog`, semantisch getrennt über `system.catalogKind` (`source`/`execution`). Eigene Typen vermeiden eine Vermischung mit Waffen-/Rüstungsmerkmalen. Alle lesbaren Item-Kompendien werden nach Typ und Katalogart indiziert; packweise Fehler werden isoliert.

Die Dokumentfelder `sourceRef` und `executionRef` sind Schemas mit blank-toleranten Strings `uuid`/`name`. Der bestehende String `page` bleibt unverändert. Kein heuristisches Ableiten einer Quelle aus alten Seitenangaben. Formularfelder `m6Source`/`m6Execution` werden vor dem Dokumentupdate in Referenzen übersetzt und entfernt. Nur tatsächlich übermittelte Felder werden verändert; aktuell nicht verfügbare Zuordnungen werden als eigene Auswahloption behalten. Verlinkte Definitionen nutzen denselben Berechtigungscheck beim Öffnen wie Merkmale.

Die sechs Ursprünge sind UI-Auswahlwerte; das bestehende Textfeld bleibt im Schema bewusst unverengt, damit unbekannte Alttexte keine Validierungsfehler erzeugen. Bekannte Werte werden case-insensitiv erkannt. Unbekannte Werte bleiben als deaktivierte bisherige Option sichtbar, bis der Nutzer eine reguläre Auswahl trifft.

Die aktive SL legt fehlende Kompendien und Einträge mit stabilen 16-stelligen IDs an. Ein eigenes Setting wird erst nach vollständiger Einrichtung gesetzt. Laufende Einrichtung ist innerhalb eines Clients gesperrt, Wiederholung ergänzt fehlende IDs und überschreibt keine Namen. Referenzinitialisierung folgt der Merkmalsinitialisierung, sodass die Weltmutationen nicht gleichzeitig anlaufen. Nach erfolgter Einrichtung werden absichtlich gelöschte Seeds nur auf ausdrücklichen Ergänzungsaufruf neu angelegt.

Snapshot der Quelle/Ausführung am Zauberwurf; spätere Gegenstandsänderungen schreiben die ursprüngliche Chatentscheidung nicht um. Quellen und Ausführungen erzeugen keine zusätzlichen Regeleffekte. 225 lokale Tests, darunter Abfrage-/Rechte-/Migrations-/Wiederholungsprüfungen und Formularverträge; keine echte Foundry-Laufzeitprüfung.


## Laufende Wirkungen 0.11.0

`ongoing-rules.mjs` stellt pure Zustands-/Rundenuhr-Funktionen bereit; `ongoing.mjs` kapselt Workflows, Hooks und persistente Buchungen. Effekte liegen am zaubernden Actor unter `flags.midgard6.ongoingSpells`, normalerweise mit Summary-Message-ID als Schlüssel. Status ist active/ended; beendete Einträge bleiben als Duplikatschutz erhalten. Zielmetadaten sind rein beschreibend. Manuelle vorbereitende Konzentrationseinträge verwenden eigene IDs. Keine Abhängigkeit von Foundrys ActiveEffect-Änderungsschlüsseln; konkrete magische Modifikatoren sind ein späterer Ausbauschritt.

Das Pre-Update-Actor-Hook hält LP/Erschöpfung im Updateoptionsobjekt fest. Das Post-Hook verarbeitet die Verschlechterung nur auf dem auslösenden, berechtigten Client. Die eigene Flagbuchung ändert keine Ressourcen und erzeugt keine weitere Störung. Separate Ereignisse haben getrennte IDs und Effektsnapshots. Pending -> rolled -> resolved; Original-Chatkarte und effektives Schicksalsergebnis werden vor Auswertung geprüft. Ende betroffener Effekte und resolved-Beleg in demselben Actor-Update; erneute Auswertung wird zurückgewiesen. Konzentrationszustand und Schicksalsrevision werden nach Bestätigung erneut geprüft.

Automatische Rundenuhren nur durch aktive SL, serialisiert pro Combat und unabhängig von Benutzer-Dialoglocks. Actors aus Combatants und Welt werden UUID-basiert dedupliziert, einschließlich synthetischer Figuren. Updates schreiben nur Uhr-/Endfelder, niemals einen veralteten vollständigen Actorzustand. Beim Ablauf endet auch Konzentration; keine Wiederbelebung durch Rückwärtsnavigation. Zeitkonvention ist ausdrücklich Rundenwechsel, nicht volle initiativepositionsabhängige Runden. Rebinding erfolgt nur im Änderungsdialog.

`conditions.mjs` addiert Konzentration bei Reflexen; beide Abwehrworkflows filtern aktive Optionen und prüfen nach offenen Dialogen erneut. `rollCheck` prüft zusätzlich den Konzentrationsstempel vor Reflexwürfen. Die gemeinsame Schicksals-Abschlusserkennung kennt erledigte/gegenstandslos gewordene Konzentrationsprüfungen. Regelausnahmen und Harmonie-Ersatzproben werden nicht aus Namen erraten.

250 lokale Tests; tatsächliche Foundry-Hook-Ausführung und Mehrclientkonflikte bleiben Client-Abnahmepunkte. Noch keine allgemeine Aktionssperre für manuelle vorbereitende Konzentration, keine automatisch gewirkten Boni/Heilungen, keine Konvertierung anderer Zeitangaben oder kampfübergreifende automatische Uhrübertragung.


## Zauberformular 0.12.0

spell-fields.mjs kapselt Altwertauflösung, Ursprungsauswahl, skalare Textreferenzen und Dauerkonvertierung. Neue Felder origins/originsConfigured, apCostModifier, targetRef/rangeRef sowie durationValue/durationRef. Das alte origin sowie target/range/duration-Text bleiben als kompatible Snapshots/Altwerte erhalten. Kein destruktiver Bulk-Migrationslauf. Neue native Foundry-Dokumente erhalten apCostModifier=0 durch das Schema und nutzen die Stufenkosten. Aufrufe der bisherigen JavaScript-Hilfsfunktion mit schlichten Datenobjekten ohne das neue Feld behalten als API-Rückfall ihren alten expliziten apCost-Wert; vollständige Dokumente nutzen immer die neue Berechnung.

Katalogversion 2 fügt target/range/duration hinzu. Ein Upgrade mit bereits eingerichtetem Quellenkatalog ergänzt nur die neuen Katalogarten, ohne alte Seeds wiederherzustellen. Explizites Ergänzen per Schaltfläche bleibt möglich. Dauereinträge tragen catalogUnit und catalogPlural; Kopien mit eigenen Namen müssen keine Funktionsnamen imitieren. Nur unit=round erzeugt eine automatisch zählbare durationRounds-Zahl. Andere, zufällige oder zusammengesetzte Dauern werden nicht blind in Runden umgerechnet.

Ursprungshäkchen sind Verfügbarkeitsmetadaten, kein Lernnachweis. Bei mehreren Optionen wählt startSpell eine konkrete Variante und speichert sie im Wurfsnapshot. Voraussetzungen und passender Spezialisierungsbonus bleiben bewusst zu prüfen. Vergünstigungen werden als signierte Eingabe verrechnet, nicht aus Namen heuristisch abgeleitet. Standard plus Modifikator plus Rüstung, dann Mindestkosten 1.

refreshOngoingDisplays berücksichtigt expandierte und flache Änderungsobjekte, Objekt- und Map-Appregister sowie das offene Standardsheet; jede Instanz höchstens einmal rendern. Dadurch wird die bereits funktionierende Uhr im offenen V2-Bogen sichtbar. Konzentrationsbelege sind echte ChatMessage-Dokumente mit Empfängerprüfung über GM/Actor-OWNER, standardmäßig keine öffentlichen Geheimnisdetails.

Regelkorrektur S. 210: Konkrete Zauber, Waffenangriffe und explizit deklarierte Trackeraktionen mit Wurf beenden zuvor konzentrierte Wirkungen nach Auswertung des Würfels unabhängig vom Ergebnis. Abbruch/fehlende Ressourcen vor dem Wurf verändern keine Konzentration. Die Kostenbuchung erhält ein Hookoptionsmerkmal, damit sie nicht zusätzlich eine unnötige Erschöpfungsprüfung für eine ohnehin endende Konzentration erzeugt. Generische freie Proben erhalten nicht pauschal den Status einer Aktion.

270 lokale Tests. Keine tatsächliche Foundry-Oberflächenabnahme; insbesondere Katalogupgrade, Modellstandards und V2-Aktualisierung praktisch prüfen.


## Zielwirkungen 0.13.0

`granted-rules.mjs` enthält Konfiguration/Normalisierung und synchrone Ableitung. ItemData.spellEffects trägt kind/target/value; spellEffectKey steuert Identität gleicher Zauber. Einzelne Formularentwürfe dürfen eine Zielauswahl noch offen lassen; Anwendung verlangt vollständige Werte. `startSpell` speichert die Konfiguration im Chat-Snapshot, `trackSpellEffect` speichert eine explizit bestätigte Stärke im laufenden Quellenbeleg. Keine spätere Live-Auswertung eines geänderten Zaubergegenstands.

`granted.mjs` übernimmt Effekte mit Zielrechteprüfung nach flags.midgard6.grantedSpells. Jede Zielbuchung verweist auf sourceActorUuid und ongoingId; das Dokumentstatusfeld des laufenden Zaubers ist maßgeblich. Zielbuchung und Wirkungsdaten verändern keine system-Grundwerte. Der sourceActor wird über fromUuidSync beziehungsweise lokal bekanntes Dokument aufgelöst; Löschungen markieren die Quelle ausdrücklich als nicht mehr gültig. Die Synchronisierung auf source-Updates bereinigt erreichbare Zielbelege und rendert eingehende Effekte neu. Löschung eines verknüpften Tokens beendet keinen weiterhin existierenden Welt-Actor; nur synthetische gelöschte Tokenquellen werden als gelöscht behandelt.

Gleichartige Schutzwirkungen werden maximiert. armorProtection stellt mundane/magic/total bereit und wird von Schaden-/Nebenfiguren-/Bogenfunktionen gemeinsam verwendet. Rollwirkungen maximieren Vorteil und Nachteil pro Fertigkeit/Resistenz getrennt; die bestehende Nettoregel entscheidet über W20-Formel. Ein Stempel aktiver Zielwirkungsdaten schützt offene Würfeldialoge vor veralteten Zahlen. Der bestehende Schutzvergleich nach einer Schadensvorschau schützt auch vor inzwischen abgelaufener Magie.

Gleiche Zauberkennung auf demselben Actor blockiert eine zweite laufende Übernahme, auch über mehrere Zaubernde/Kopien. Unklare Quellen blockieren vorsichtshalber eine scheinbar doppelte Übernahme und sind durch SL/Zielbesitzer aufhebbar. Eine einmal verwendete Wirkungskarte wird auf demselben Ziel nicht erneut freigegeben. Verschiedene Zieltoken desselben verknüpften Actors teilen denselben Beleg; synthetische Actors bleiben getrennt. Lokale Anwendungssperren und erneute Prüfung mildern parallele Klicks, sind keine serverseitigen Transaktionen.

`spell-examples.mjs` legt ein lesbares Weltkompendium mit Eisenhaut an. Quellen-/Zeit-/Ausführungsreferenzen werden aus den bereits eingerichteten Katalogen aufgelöst. Eigene Änderungen vorhandener Seeds bleiben erhalten. Erfolgreiche Einrichtung setzt ein eigenes Setting; ausdrückliches Ergänzen stellt nur fehlende IDs wieder her. Defaultwerte der Beispieldefinition erfüllen das gemeinsame Item-Schema.

Private Zielübernahme ist bewusst nicht implementiert; keine geheimen Inhalte über fremde Actorflags veröffentlichen. Stundenbegrenzung ist Hinweis statt behaupteter Vollautomation. 298 lokale Tests; Foundry-Runtimeabnahme und Mehrclientverhalten ausstehend.

## ProseMirror (Foundry 14) – verbindliches Muster

Gilt für alle Rich-Text-Felder (geprüft am Quelltext `client/applications/elements/prosemirror-editor.mjs` und `public/css/foundry2.css` von 14.368):

- Datenfeld `HTMLField`. In `_prepareContext` angereichert: `TextEditor.implementation.enrichHTML(value, {secrets: doc.isOwner, rollData: doc.getRollData(), relativeTo: doc})`.
- Template: `<prose-mirror name="system.feld" value="{{ROHWERT}}" toggled data-document-uuid="{{doc.uuid}}">{{{ANGEREICHERT}}}</prose-mirror>`, nicht editierbar nur das angereicherte HTML.
  - `value` = Rohwert, Inhalt = angereichertes HTML. Nie vertauschen.
  - `toggled` wird per `hasAttribute` gelesen: Schon `toggled="false"` aktiviert den Umschaltmodus. `button` und `editable` liest das Element nicht.
  - Speichern löst `change` aus; `submitOnChange` speichert ohne Sonderweg.
- CSS: Am `prose-mirror` niemals `display` setzen (Foundry: Flex-Spalte mit absolutem `.editor-content`). Höhe nur über `--min-height`; Klasse `content-sized` lässt Anzeige und Editor mitwachsen. Eigene Knopf-/Feld-/Überschriftenregeln innerhalb des Editors mit `all: revert-layer` zurücknehmen bzw. per `:not()` ausnehmen.
- Bögen nicht ohne Not neu zeichnen, solange ein Editor offen sein kann (ein Neuzeichnen schließt ihn).
- Oberflächentest `02-hintergrund-editor.mjs` prüft Anzeige, Bearbeiten-Knopf, Treffertest der Schreibfläche, Tippen und Speichern.
