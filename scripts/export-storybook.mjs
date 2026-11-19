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

// Narrative card art is loaded on demand by HTML modals, never by the entity renderer.
const milestoneManifest = JSON.parse(await readFile('src/ui/milestoneArt.json', 'utf8'));
const milestoneExports = [];
for (const [kind, asset] of Object.entries(milestoneManifest)) {
  const sourcePath = `docs/art-sources/originals/${asset.source}`;
  const path = `public/${asset.path}`;
  const sourceBytes = await readFile(sourcePath);
  const bytes = execFileSync('convert', [sourcePath, '-filter', 'Lanczos', '-resize', '864x576', '-strip',
    '-quality', '82', '-define', 'webp:method=6', 'WEBP:-'], { maxBuffer: 4 * 1024 * 1024 });
  if (check) {
    if (!bytes.equals(await readFile(path))) throw new Error(`Stale milestone export: ${path}`);
  } else { await mkdir(dirname(path), { recursive: true }); await writeFile(path, bytes); }
  milestoneExports.push({ kind, sourcePath, sourceSha256: hash(sourceBytes), sourceBytes: sourceBytes.length,
    sourceDimensions: execFileSync('identify', ['-format', '%wx%h', sourcePath], { encoding: 'utf8' }),
    path, dimensions: [864, 576], bytes: bytes.length, sha256: hash(bytes), alt: asset.alt });
}
const milestoneReport = JSON.stringify({ tool: version, mode: 'built-in image_gen',
  operation: 'Uncropped Lanczos resample to 864x576, WebP quality 82 method 6, metadata stripped; generated PNG sources untouched',
  loading: 'on demand, at most one image per modal; no animation', exports: milestoneExports,
  sourceBytes: milestoneExports.reduce((sum, a) => sum + a.sourceBytes, 0),
  gameBytes: milestoneExports.reduce((sum, a) => sum + a.bytes, 0),
}, null, 2) + '\n';
const milestoneRecord = 'docs/art-sources/milestone-exports.json';
if (check) { if (await readFile(milestoneRecord, 'utf8') !== milestoneReport) throw new Error('Stale milestone export record'); }
else await writeFile(milestoneRecord, milestoneReport);
console.log(`${check ? 'Verified' : 'Exported'} ${milestoneExports.length} milestone cards: ${milestoneExports.reduce((sum, a) => sum + a.bytes, 0)} bytes.`);
