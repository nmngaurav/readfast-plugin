#!/usr/bin/env node

/**
 * Generate extension icons from res/read_fast_logo.jpg.
 * Requires macOS `sips`.
 */

import { existsSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { execSync } from 'child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const projectRoot = join(__dirname, '..');
const sourceLogo = join(projectRoot, 'res', 'read_fast_logo.jpg');
const iconsDir = join(projectRoot, 'public', 'icons');
const sizes = [16, 48, 128];

if (!existsSync(sourceLogo)) {
  console.error(`Source logo not found: ${sourceLogo}`);
  process.exit(1);
}

if (process.platform !== 'darwin') {
  console.error('This script currently supports macOS only (uses sips).');
  process.exit(1);
}

mkdirSync(iconsDir, { recursive: true });

console.log('Generating extension icons from read_fast_logo.jpg...');

for (const size of sizes) {
  const target = join(iconsDir, `icon${size}.png`);
  execSync(`sips -z ${size} ${size} "${sourceLogo}" --out "${target}" >/dev/null`);
  execSync(`sips -s format png "${target}" --out "${target}" >/dev/null`);
  console.log(`✓ ${target}`);
}

console.log('\n✅ Icons generated successfully.');

