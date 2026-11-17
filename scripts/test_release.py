import json
from pathlib import Path
import tempfile
import threading
import unittest
from http.server import ThreadingHTTPServer
from urllib.error import HTTPError
from urllib.request import urlopen

import release


class ReleaseTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.path = Path(self.temp.name)
        self.root = self.path / 'site'
        self.server = ThreadingHTTPServer(('127.0.0.1', 0), release.handler_for(self.root))
        self.thread = threading.Thread(target=self.server.serve_forever, daemon=True)
        self.thread.start()
        self.url = f'http://127.0.0.1:{self.server.server_port}/overlord/'

    def tearDown(self):
        self.server.shutdown()
        self.server.server_close()
        self.thread.join()
        self.temp.cleanup()

    def artifact(self, revision='a', dirty=False):
        dist = self.path / ('dist-' + revision)
        dist.mkdir()
        (dist / 'assets').mkdir()
        (dist / 'assets' / f'index-{revision * 8}.js').write_text(f'console.log("{revision}")')
        (dist / 'index.html').write_text(f'<script src="/overlord/assets/index-{revision * 8}.js"></script>')
        (dist / 'version.json').write_text(json.dumps({'revision': revision * 40, 'dirty': dirty, 'sourceDate': '2026-11-17T00:00:00Z'}))
        artifact = self.path / ('artifact-' + revision)
        release.prepare(dist, artifact, allow_dirty=dirty)
        return artifact

    def test_verifies_normal_and_cache_busted_files_and_cache_policy(self):
        artifact = self.artifact()
        release.activate(artifact, self.root)
        result = release.verify(artifact, self.url, require_cache_policy=True)
        self.assertEqual(len(result['verified']), 8)
        self.assertEqual(result['revision'], 'a' * 40)
        self.assertTrue(any('immutable' in entry['cacheControl'] for entry in result['verified']))

    def test_switch_and_rollback_preserve_unrelated_site_root(self):
        first, second = self.artifact('a'), self.artifact('b')
        self.root.mkdir()
        homepage = self.root / 'index.html'
        homepage.write_text('Unrelated homepage')
        release.activate(first, self.root)
        update = release.activate(second, self.root)
        release.verify(second, self.url)
        self.assertTrue(update['previous'])
        release.activate(update['previous'], self.root)
        release.verify(first, self.url)
        self.assertEqual(homepage.read_text(), 'Unrelated homepage')

    def fetch_bytes(self, url):
        with urlopen(url) as response:
            return response.read()

    def test_cached_entrypoint_asset_urls_survive_activation_and_rollback(self):
        first, second = self.artifact('a'), self.artifact('b')
        release.activate(first, self.root)
        first_url = self.url + 'assets/index-aaaaaaaa.js'
        first_bytes = self.fetch_bytes(first_url)
        update = release.activate(second, self.root)
        self.assertEqual(self.fetch_bytes(first_url), first_bytes)
        second_url = self.url + 'assets/index-bbbbbbbb.js'
        second_bytes = self.fetch_bytes(second_url)
        release.activate(update['previous'], self.root)
        self.assertEqual(self.fetch_bytes(second_url), second_bytes)

    def test_immutable_asset_collision_does_not_change_current_release(self):
        first = self.artifact('a')
        self.artifact('b')
        dist = self.path / 'dist-b'
        (dist / 'assets' / 'index-bbbbbbbb.js').rename(dist / 'assets' / 'index-aaaaaaaa.js')
        (dist / 'index.html').write_text('<script src="/overlord/assets/index-aaaaaaaa.js"></script>')
        conflicting = self.path / 'conflicting'
        release.prepare(dist, conflicting)
        release.activate(first, self.root)
        with self.assertRaisesRegex(ValueError, 'Immutable asset collision'):
            release.activate(conflicting, self.root)
        release.verify(first, self.url)

    def test_detects_stale_or_corrupted_served_files(self):
        first, second = self.artifact('a'), self.artifact('b')
        release.activate(first, self.root)
        with self.assertRaisesRegex(ValueError, 'Served checksum mismatch'):
            release.verify(second, self.url)
        (self.root / 'overlord' / 'index.html').write_text('Stale HTML')
        with self.assertRaisesRegex(ValueError, 'Served checksum mismatch'):
            release.verify(first, self.url)

    def test_rejects_tampered_artifact_before_changing_current_release(self):
        first, second = self.artifact('a'), self.artifact('b')
        release.activate(first, self.root)
        (second / 'index.html').write_text('Corrupted')
        with self.assertRaisesRegex(ValueError, 'checksum mismatch'):
            release.activate(second, self.root)
        release.verify(first, self.url)

    def test_refuses_dirty_builds_for_release_and_unmanaged_directories(self):
        artifact = self.artifact(dirty=True)
        with self.assertRaisesRegex(ValueError, 'local changes'):
            release.prepare(self.path / 'dist-a', self.path / 'production')
        (self.root / 'overlord').mkdir(parents=True)
        with self.assertRaisesRegex(ValueError, 'unmanaged'):
            release.activate(artifact, self.root)

    def test_server_does_not_expose_release_storage_or_traverse_paths(self):
        artifact = self.artifact()
        release.activate(artifact, self.root)
        for path in ['/overlord/../index.html', '/.releases/', '/overlord/%2e%2e/index.html']:
            with self.assertRaises(HTTPError) as error:
                urlopen(self.url.replace('/overlord/', path))
            error.exception.close()


if __name__ == '__main__':
    unittest.main()
