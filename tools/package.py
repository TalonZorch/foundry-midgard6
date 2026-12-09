#!/usr/bin/env python3
"""Reproduzierbare Release-Archive ohne lokale Abhängigkeiten oder Testwelten.

Aufruf: python3 tools/package.py [Ausgabeordner]
Installation und Quellpaket enthalten jeweils genau den Systemordner midgard6/.
"""
from pathlib import Path
import hashlib
import json
import sys
import zipfile

ROOT = Path(__file__).resolve().parents[1]
VERSION = json.loads((ROOT / 'system.json').read_text())['version']
OUT = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else ROOT / 'build' / 'releases'
RUNTIME_DIRS = {'scripts', 'styles', 'templates', 'lang', 'assets', 'data', 'docs'}
RUNTIME_FILES = {'system.json', 'README.md', 'LICENSE', 'CONTRIBUTING.md'}
SOURCE_DIRS = RUNTIME_DIRS | {'tests', 'tools', '.github'}
SOURCE_FILES = RUNTIME_FILES | {'package.json', 'package-lock.json', '.gitignore'}
FORBIDDEN = {'node_modules', 'build', '.git', '__pycache__', 'backup', 'backups'}


def package(source=False):
    dirs = SOURCE_DIRS if source else RUNTIME_DIRS
    files = SOURCE_FILES if source else RUNTIME_FILES
    dest = OUT / f'midgard6-{VERSION}{"-source" if source else ""}.zip'
    with zipfile.ZipFile(dest, 'w', compression=zipfile.ZIP_DEFLATED, compresslevel=9) as archive:
        for path in sorted(ROOT.rglob('*')):
            rel = path.relative_to(ROOT)
            if not path.is_file() or path.is_symlink() or any(p in FORBIDDEN or (p.startswith('.') and p not in {'.github', '.gitignore'}) for p in rel.parts):
                continue
            if rel.parts[0] not in dirs and str(rel) not in files:
                continue
            if path.suffix.lower() in {'.zip', '.gz', '.pdf', '.log', '.pyc'}:
                raise ValueError(f'Unerwartete Datei im Paket: {rel}')
            info = zipfile.ZipInfo('midgard6/' + rel.as_posix(), date_time=(2026, 1, 1, 0, 0, 0))
            info.compress_type = zipfile.ZIP_DEFLATED
            info.external_attr = 0o100644 << 16
            archive.writestr(info, path.read_bytes(), compresslevel=9)
    with zipfile.ZipFile(dest) as archive:
        if archive.testzip() is not None:
            raise ValueError('Beschädigtes Archiv')
        manifest = json.loads(archive.read('midgard6/system.json'))
        assert manifest['version'] == VERSION
        assert any(a['name'] == 'MrTheBino' for a in manifest['authors'])
        for path in manifest['esmodules'] + manifest['styles'] + [p['path'] for p in manifest['languages']]:
            assert 'midgard6/' + path in archive.namelist(), path
    print(json.dumps({'file': str(dest), 'bytes': dest.stat().st_size, 'sha256': hashlib.sha256(dest.read_bytes()).hexdigest()}, ensure_ascii=False))


if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True)
    package()
    package(source=True)
