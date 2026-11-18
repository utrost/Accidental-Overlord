#!/usr/bin/env python3
"""Prepare, activate, serve, and verify local static release artifacts.

No remote writes are implemented. The artifact can later be uploaded to the existing
FTPS /overlord/ target after hosting access and cache configuration are available.
"""
import argparse
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import tempfile
from urllib.parse import quote, unquote, urlsplit
from urllib.request import Request, urlopen

MANIFEST = 'release-manifest.json'
IMMUTABLE_ASSET = re.compile(r'assets/[^/]+-[\w-]+\.(js|css)')


def digest(data):
    return hashlib.sha256(data).hexdigest()


def read_artifact(directory):
    directory = Path(directory).resolve()
    manifest = json.loads((directory / MANIFEST).read_text())
    if manifest.get('schema') != 1 or not re.fullmatch(r'[0-9a-f]{40}', manifest.get('build', {}).get('revision', '')):
        raise ValueError('Invalid release identity')
    if not {'index.html', 'version.json'}.issubset(manifest.get('files', {})):
        raise ValueError('Incomplete release artifact')
    entries = list(directory.rglob('*'))
    if any(path.is_symlink() for path in entries):
        raise ValueError('Release artifacts must not contain symlinks')
    actual_files = {path.relative_to(directory).as_posix() for path in entries if path.is_file()}
    if actual_files != set(manifest['files']) | {MANIFEST}:
        raise ValueError('Artifact contains missing or unlisted files')
    for name, expected in manifest['files'].items():
        path = directory / name
        if Path(name).is_absolute() or '..' in Path(name).parts or not path.resolve().is_relative_to(directory) or not path.is_file():
            raise ValueError(f'Invalid release path: {name}')
        if digest(path.read_bytes()) != expected:
            raise ValueError(f'Artifact checksum mismatch: {name}')
    identity = digest(json.dumps({'build': manifest['build'], 'files': manifest['files']}, sort_keys=True).encode())
    if manifest.get('artifactId') != identity:
        raise ValueError('Artifact manifest identity mismatch')
    return manifest


def prepare(dist, output, allow_dirty=False):
    dist, output = Path(dist).resolve(), Path(output).resolve()
    if dist == output or dist in output.parents:
        raise ValueError('Release output must be outside dist')
    info = json.loads((dist / 'version.json').read_text())
    if not re.fullmatch(r'[0-9a-f]{40}', info.get('revision', '')) or not isinstance(info.get('dirty'), bool):
        raise ValueError('Missing or invalid build revision')
    if info['dirty'] and not allow_dirty:
        raise ValueError('Build contains local changes; use --allow-dirty only for local testing')
    paths = sorted(path for path in dist.rglob('*') if path.is_file())
    if any(path.is_symlink() for path in dist.rglob('*')):
        raise ValueError('Release artifacts must not contain symlinks')
    files = {path.relative_to(dist).as_posix(): digest(path.read_bytes()) for path in paths if path.name != MANIFEST}
    if not {'index.html', 'version.json'}.issubset(files):
        raise ValueError('Incomplete production build')
    identity = digest(json.dumps({'build': info, 'files': files}, sort_keys=True).encode())
    manifest = {'schema': 1, 'artifactId': identity, 'build': info, 'files': files}
    if output.exists():
        if read_artifact(output) == manifest:
            return manifest
        raise ValueError('Release output already contains a different artifact')
    output.parent.mkdir(parents=True, exist_ok=True)
    temporary = Path(tempfile.mkdtemp(prefix='.release-', dir=output.parent))
    try:
        shutil.copytree(dist, temporary, dirs_exist_ok=True)
        (temporary / MANIFEST).write_text(json.dumps(manifest, indent=2, sort_keys=True) + '\n')
        read_artifact(temporary)
        os.replace(temporary, output)
    finally:
        if temporary.exists():
            shutil.rmtree(temporary)
    return manifest


def activate(artifact, root):
    artifact, root = Path(artifact).resolve(), Path(root).resolve()
    if root == artifact or artifact in root.parents:
        raise ValueError('Local site root must be outside the artifact')
    root.mkdir(parents=True, exist_ok=True)
    lock = root / '.activation-lock'
    try:
        with lock.open('x'):
            pass
    except FileExistsError as error:
        raise ValueError('Another activation is in progress') from error
    try:
        return activate_locked(artifact, root)
    finally:
        lock.unlink()


def activate_locked(artifact, root):
    manifest = read_artifact(artifact)
    current = root / 'overlord'
    if current.exists() and not current.is_symlink():
        raise ValueError('Refusing to replace an unmanaged overlord directory')
    if current.is_symlink() and current.resolve().parent != root / '.releases':
        raise ValueError('Refusing to replace an unmanaged overlord link')
    releases = root / '.releases'
    shared = root / '.assets'
    if releases.is_symlink() or shared.is_symlink():
        raise ValueError('Refusing unmanaged release storage links')
    releases.mkdir(exist_ok=True)
    shared.mkdir(exist_ok=True)
    destination = releases / manifest['artifactId']
    if not destination.exists():
        temporary = Path(tempfile.mkdtemp(prefix='.stage-', dir=releases))
        try:
            shutil.copytree(artifact, temporary, dirs_exist_ok=True)
            read_artifact(temporary)
            os.replace(temporary, destination)
        finally:
            if temporary.exists():
                shutil.rmtree(temporary)
    if read_artifact(destination) != manifest:
        raise ValueError('Existing release differs from the artifact')
    # Keep immutable URLs available to a cached entrypoint after a switch or rollback.
    for name, expected in manifest['files'].items():
        if not IMMUTABLE_ASSET.fullmatch(name):
            continue
        cached = shared / Path(name).name
        if cached.exists():
            if cached.is_symlink() or digest(cached.read_bytes()) != expected:
                raise ValueError(f'Immutable asset collision: {name}')
            continue
        descriptor, temporary_name = tempfile.mkstemp(prefix='.asset-', dir=shared)
        try:
            with os.fdopen(descriptor, 'wb') as target:
                target.write((artifact / name).read_bytes())
            os.replace(temporary_name, cached)
        finally:
            if os.path.exists(temporary_name):
                os.unlink(temporary_name)
    previous = str(current.resolve()) if current.is_symlink() else None
    temporary_link = root / '.overlord-next'
    if temporary_link.exists() or temporary_link.is_symlink():
        raise ValueError('Another activation is in progress')
    try:
        temporary_link.symlink_to(destination.relative_to(root), target_is_directory=True)
        os.replace(temporary_link, current)
    finally:
        if temporary_link.is_symlink():
            temporary_link.unlink()
    return {'artifactId': manifest['artifactId'], 'revision': manifest['build']['revision'], 'current': str(destination), 'previous': previous}


def handler_for(root):
    root = Path(root)

    class ReleaseHandler(SimpleHTTPRequestHandler):
        def __init__(self, *args, **kwargs):
            super().__init__(*args, directory=str(root), **kwargs)

        def send_head(self):
            path = unquote(urlsplit(self.path).path)
            if not path.startswith('/overlord/') or '..' in path.split('/'):
                self.send_error(404)
                return None
            return super().send_head()

        def translate_path(self, path):
            requested = unquote(urlsplit(path).path).removeprefix('/overlord/')
            if IMMUTABLE_ASSET.fullmatch(requested):
                return str(root / '.assets' / Path(requested).name)
            return super().translate_path(path)

        def list_directory(self, path):
            self.send_error(404)
            return None

        def end_headers(self):
            path = urlsplit(self.path).path
            if IMMUTABLE_ASSET.fullmatch(path.removeprefix('/overlord/')):
                policy = 'public, max-age=31536000, immutable'
            else:
                policy = 'no-store'
            self.send_header('Cache-Control', policy)
            self.send_header('X-Content-Type-Options', 'nosniff')
            super().end_headers()

        def log_message(self, format, *args):
            pass

    return ReleaseHandler


def verify(artifact, base_url, require_cache_policy=False):
    artifact = Path(artifact)
    manifest = read_artifact(artifact)
    base_url = base_url.rstrip('/') + '/'
    if not urlsplit(base_url).path.endswith('/overlord/'):
        raise ValueError('Expected a URL ending in /overlord/')
    files = {name: manifest['files'][name] for name in ['version.json', 'index.html']}
    files.update(manifest['files'])
    files[MANIFEST] = digest((artifact / MANIFEST).read_bytes())
    observations = []
    for suffix in ['', '?release=' + manifest['artifactId']]:
        for name, expected in files.items():
            with urlopen(Request(base_url + quote(name, safe='/') + suffix), timeout=30) as response:
                actual = digest(response.read())
                cache = response.headers.get('Cache-Control', '')
                if actual != expected:
                    raise ValueError(f'Served checksum mismatch: {name} ({"fresh URL" if suffix else "normal URL"})')
                if require_cache_policy and name in ['index.html', 'version.json', MANIFEST] and not any(rule in cache for rule in ['no-store', 'no-cache', 'max-age=0']):
                    raise ValueError(f'Stale-cache risk: {name} has {cache!r}')
                observations.append({'path': name, 'cacheBusted': bool(suffix), 'sha256': actual, 'cacheControl': cache})
    return {'revision': manifest['build']['revision'], 'dirty': manifest['build']['dirty'], 'artifactId': manifest['artifactId'], 'verified': observations}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    sub = parser.add_subparsers(dest='command', required=True)
    pack = sub.add_parser('prepare')
    pack.add_argument('--dist', default='dist')
    pack.add_argument('--output', required=True)
    pack.add_argument('--allow-dirty', action='store_true')
    local = sub.add_parser('activate')
    local.add_argument('--artifact', required=True)
    local.add_argument('--root', default='.tmp/local-site')
    serve = sub.add_parser('serve')
    serve.add_argument('--root', default='.tmp/local-site')
    serve.add_argument('--host', default='127.0.0.1')
    serve.add_argument('--port', default=5174, type=int)
    check = sub.add_parser('verify')
    check.add_argument('--artifact', required=True)
    check.add_argument('--url', required=True)
    check.add_argument('--require-cache-policy', action='store_true')
    args = parser.parse_args()
    if args.command == 'prepare':
        result = prepare(args.dist, args.output, args.allow_dirty)
    elif args.command == 'activate':
        result = activate(args.artifact, args.root)
    elif args.command == 'verify':
        result = verify(args.artifact, args.url, args.require_cache_policy)
    else:
        print(f'Local release: http://{args.host}:{args.port}/overlord/', flush=True)
        ThreadingHTTPServer((args.host, args.port), handler_for(args.root)).serve_forever()
        return
    print(json.dumps(result, indent=2))


if __name__ == '__main__':
    main()
