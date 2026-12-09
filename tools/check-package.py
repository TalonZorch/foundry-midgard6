#!/usr/bin/env python3
"""Abhängigkeitenfreie Prüfung für CI und lokale Entwicklung; kein Foundry-Ersatz."""
from pathlib import Path
import json
import re
import subprocess

ROOT = Path(__file__).resolve().parents[1]

def check():
    manifest = json.loads((ROOT / 'system.json').read_text())
    version = manifest['version']
    if not re.fullmatch(r'\d+\.\d+\.\d+', version):
        raise ValueError('Version muss das Format 0.21.0 haben.')
    base = 'https://github.com/TalonZorch/foundry-midgard6'
    expected = {
        'id': 'midgard6', 'url': base,
        'manifest': base + '/releases/latest/download/system.json',
        'download': f'{base}/releases/download/v{version}/midgard6-{version}.zip'
    }
    for key, value in expected.items():
        if manifest.get(key) != value:
            raise ValueError(f'Falscher Manifest-Eintrag {key}: erwartet {value}')
    for filename in ['package.json', 'package-lock.json']:
        data = json.loads((ROOT / filename).read_text())
        if data['version'] != version:
            raise ValueError(f'Version in {filename} weicht ab.')
        if filename == 'package-lock.json' and data['packages']['']['version'] != version:
            raise ValueError('Wurzelversion im Lockfile weicht ab.')
    files = manifest['esmodules'] + manifest['styles'] + [p['path'] for p in manifest['languages']]
    for name in files:
        path = (ROOT / name).resolve()
        if not path.is_relative_to(ROOT) or not path.is_file():
            raise ValueError(f'Manifestdatei fehlt oder liegt außerhalb des Systems: {name}')
    for path in ROOT.rglob('*.json'):
        if not set(path.relative_to(ROOT).parts) & {'node_modules', 'build', '.git'}:
            json.loads(path.read_text())
    modules = sorted((ROOT / 'scripts').glob('*.mjs'))
    for path in modules:
        subprocess.run(['node', '--check', str(path)], check=True)
        for link in re.findall(r"from\s+['\"](\.[^'\"]+)['\"]", path.read_text()):
            if not (path.parent / link).is_file():
                raise ValueError(f'Import fehlt: {path.name} → {link}')
    print(f'Manifest {version}, JSON und {len(modules)} Module geprüft.')

if __name__ == '__main__':
    check()
