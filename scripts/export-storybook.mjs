#!/usr/bin/env node
// Deterministic game-size exports, never retouching the generated originals.
// Requires ImageMagick 6 `convert`; normal builds use the checked-in exports.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';

const manifest = JSON.parse(await readFile('src/phaser/storybookAssets.json', 'utf8'));
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const check = process.argv.includes('--check');
const version = execFileSync('convert', ['-version'], { encoding: 'utf8' }).split('\n')[0];
const exports = [];
for (const [kind, asset] of Object.entries(manifest)) {
  const sourcePath = `docs/art-sources/originals/${asset.source}`;
  const path = `public/${asset.path}`;
  const width = Math.round(asset.width * 3), height = Math.round(asset.height * 3);
  // Resampling/encoding only: no crop, palette conversion, painting or flattening.
  const bytes = execFileSync('convert', [sourcePath, '-filter', 'Lanczos', '-resize', `${width}x${height}!`,
    '-strip', '-define', 'png:exclude-chunks=date,time', '-define', 'png:compression-level=9', 'PNG32:-'],
  { maxBuffer: 16 * 1024 * 1024 });
  const sourceBytes = await readFile(sourcePath);
  if (check) {
    const saved = await readFile(path);
    if (!bytes.equals(saved)) throw new Error(`Stale export: ${path}. Run npm run art:export with the recorded ImageMagick version.`);
  } else {
    await mkdir(dirname(path), { recursive: true });
    await writeFile(path, bytes);
  }
  exports.push({ kind, sourcePath, sourceSha256: hash(sourceBytes), sourceBytes: sourceBytes.length,
    path, dimensions: [width, height], bytes: bytes.length, sha256: hash(bytes),
    worldFrame: [asset.width, asset.height], anchor: [asset.originX, asset.originY] });
}
const report = { tool: version, operation: 'Lanczos resample, RGBA PNG32, metadata stripped; source files untouched',
  pixelsPerWorldPixel: 3, sourcesIncludedInPublicBuild: false, exports,
  sourceBytes: exports.reduce((sum, asset) => sum + asset.sourceBytes, 0),
  gameBytes: exports.reduce((sum, asset) => sum + asset.bytes, 0),
  decodedRgbaBytes: exports.reduce((sum, asset) => sum + asset.dimensions[0] * asset.dimensions[1] * 4, 0) };
for (const [path, value] of [['docs/art-sources/game-exports.json', report], ['public/art/character-frames.json', manifest]]) {
  const expected = JSON.stringify(value, null, 2) + '\n';
  if (check) {
    if (await readFile(path, 'utf8') !== expected) throw new Error(`Stale export record: ${path}. Run npm run art:export.`);
  } else await writeFile(path, expected);
}
console.log(`${check ? 'Verified' : 'Exported'} ${exports.length} textures: ${report.gameBytes} bytes; originals ${report.sourceBytes} bytes.`);
