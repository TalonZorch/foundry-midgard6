# Mitarbeit an Midgard 6 für Foundry

Projekt: https://github.com/TalonZorch/foundry-midgard6

## Änderungen beitragen

1. Fehler oder Vorschlag als Issue mit konkretem Beispiel beschreiben.
2. Eigenen Branch verwenden; ohne Schreibrechte das Repository forken.
3. Änderungen klein und nachvollziehbar halten. Regeländerungen mit Buch und Seite begründen.
4. `npm test` und `python3 tools/check-package.py` ausführen.
5. Pull Request nach `main` öffnen. Auswirkungen und tatsächlich durchgeführte Tests nennen.

Die lokalen Node-Tests brauchen keine npm-Installation und keine Foundry-Lizenz. Für Oberflächentests wird eine eigene Foundry-Installation mit separater Testwelt benötigt. Die E2E-Konfiguration erfolgt über die in `tools/e2e/run.mjs` dokumentierten Umgebungsvariablen. Keine produktive Welt dafür verwenden.

Beiträge anderer erhalten ihre Credits. Mit einer Einreichung bestätigt der Beitragende, dass sein Code unter der vorhandenen MIT-Lizenz beigetragen werden darf. Drittmaterial muss getrennt gekennzeichnet sein und eine passende Erlaubnis zur Weiterverbreitung haben. Keine PDFs, Weltensicherungen oder Zugangsdaten einchecken.

## Automatische Prüfungen

GitHub Actions prüft Pushes und Pull Requests: Node-Tests, Modulsyntax, Manifest, Versionsgleichheit und Installationsarchive. Diese Prüfungen ersetzen keine Abnahme im Foundry-Client. Der Prüfjob hat nur Leserechte; fremde Pull Requests können keine Releases veröffentlichen.

## Releases

Ein Push nach `main` veröffentlicht nach erfolgreichen Prüfungen automatisch die in `system.json` angegebene Version, wenn dazu noch kein veröffentlichter GitHub-Release existiert. Das gilt auch für die erstmalige Einrichtung von 0.21.0. Der Release wird zunächst als Entwurf mit allen Downloads angelegt, geprüft und danach freigegeben. Er bleibt ausdrücklich als Alpha bezeichnet.

Für die nächste Veröffentlichung:

1. Änderungen auf einem Branch fertigstellen und in Foundry prüfen.
2. Versionsnummer in `system.json`, `package.json` und beiden Wurzelangaben der `package-lock.json` erhöhen.
3. Den `download`-Link in `system.json` auf dieselbe neue Version ändern. `manifest` bleibt unverändert.
4. Changelog unter `docs/CHANGELOG.md` ergänzen, etwa mit `## 0.21.1 – Fehlerbehebungen`.
5. Änderungen prüfen und nach `main` übernehmen. Der Workflow erstellt Tag und Release für genau diesen Commit.

Bereits veröffentlichte Archive werden nicht überschrieben. Ein fehlgeschlagener Upload bleibt als Entwurf sichtbar und muss vor einem erneuten Lauf geprüft werden. Der Workflow lässt sich unter Actions → Tests und Release → Run workflow auf `main` erneut starten.

Die dauerhafte Installationsadresse lautet:

https://github.com/TalonZorch/foundry-midgard6/releases/latest/download/system.json

Bei der späteren Einreichung im Foundry-Verzeichnis wird für jede Version deren feste Manifest-Adresse angegeben, beispielsweise:

https://github.com/TalonZorch/foundry-midgard6/releases/download/v0.21.0/system.json

Die Anmeldung im Foundry-Paketverzeichnis erfolgt gesondert durch die Projektleitung.
