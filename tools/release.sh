#!/usr/bin/env bash
# Nur nach erfolgreicher CI ausführen. Veröffentlichte Versionen niemals überschreiben.
set -euo pipefail
cd "$(dirname "$0")/.."
version=$(python3 -c 'import json; print(json.load(open("system.json"))["version"])')
tag="v$version"
release_dir="build/releases"

# Eine bereits veröffentlichte Version bleibt unverändert. Entwicklungsänderungen
# auf main werden erst mit einer neuen Versionsnummer als Update ausgeliefert.
if gh release view "$tag" --json isDraft --jq '.isDraft' > build/release-state.txt 2>/dev/null; then
  if [ "$(cat build/release-state.txt)" = false ]; then
    echo "Release $tag existiert bereits; keine Dateien überschrieben."
    exit 0
  fi
  echo "Release $tag ist ein Entwurf. Bitte prüfen und veröffentlichen oder vor erneutem Start entfernen." >&2
  exit 1
fi

# Ein vorhandener Tag darf nicht stillschweigend einen anderen Stand ausliefern.
if git rev-parse --verify "$tag^{commit}" > build/tag-commit.txt 2>/dev/null; then
  if [ "$(cat build/tag-commit.txt)" != "$RELEASE_COMMIT" ]; then
    echo "Tag $tag gehört zu einem anderen Commit. Neue Versionsnummer verwenden." >&2
    exit 1
  fi
fi
cp system.json "$release_dir/system.json"
python3 - <<'PY'
from pathlib import Path
import hashlib, json
version=json.loads(Path('system.json').read_text())['version']
folder=Path('build/releases')
files=[folder/f'midgard6-{version}.zip',folder/f'midgard6-{version}-source.zip',folder/'system.json']
(folder/'SHA256SUMS.txt').write_text(''.join(f'{hashlib.sha256(p.read_bytes()).hexdigest()}  {p.name}\n' for p in files))
changelog=Path('docs/CHANGELOG.md').read_text()
heading=f'## {version} '
start=changelog.find(heading)
if start<0:raise ValueError('Changelog für diese Version fehlt.')
end=changelog.find('\n## ',start+1)
Path('build/release-notes.md').write_text(changelog[start:end if end>=0 else None].strip()+'\n')
PY

# Zuerst unsichtbar anlegen und alle Downloads prüfen, dann gemeinsam freigeben.
gh release create "$tag" \
  "$release_dir/midgard6-$version.zip" \
  "$release_dir/midgard6-$version-source.zip" \
  "$release_dir/system.json" "$release_dir/SHA256SUMS.txt" \
  --target "$RELEASE_COMMIT" --draft \
  --title "Midgard 6 · Alpha $version" --notes-file build/release-notes.md

gh release view "$tag" --json assets > build/release-assets.json
python3 - <<'PY'
from pathlib import Path
import json
assets={a['name']:a['size'] for a in json.loads(Path('build/release-assets.json').read_text())['assets']}
for path in Path('build/releases').iterdir():
    if path.name not in assets or assets[path.name] != path.stat().st_size:
        raise ValueError(f'Release-Download fehlt oder hat falsche Größe: {path.name}')
PY
gh release edit "$tag" --draft=false --latest
