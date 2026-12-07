import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = join(__dirname, '..');
const srcJsPath = join(rootDir, 'src', 'velo-modal.js');
const srcCssPath = join(rootDir, 'src', 'velo-modal.css');
const distDir = join(rootDir, 'dist');

mkdirSync(distDir, { recursive: true });

const jsSource = readFileSync(srcJsPath, 'utf8');
const cssSource = readFileSync(srcCssPath, 'utf8');

// 1. Copy UMD bundle
writeFileSync(join(distDir, 'velo-modal.js'), jsSource, 'utf8');

// 2. Generate ESM bundle cleanly from the UMD factory body
const factoryStart = jsSource.indexOf('function () {\n  \'use strict\';');
const factoryEnd = jsSource.lastIndexOf('return VeloModal;\n}));');
if (factoryStart === -1 || factoryEnd === -1) {
  throw new Error('Could not locate factory wrapper in src/velo-modal.js');
}
const innerBody = jsSource
  .slice(factoryStart + 'function () {\n  \'use strict\';'.length, factoryEnd)
  .replace(/^  /gm, '');

const esmSource = `/**
 * VeloModal (ESM) - Lightweight, customizable, zero-dependency JavaScript modal plugin.
 * @license MIT
 */
${innerBody.trim()}

export { VeloModal };
export default VeloModal;
`;
writeFileSync(join(distDir, 'velo-modal.esm.js'), esmSource, 'utf8');

// 3. Copy CSS
writeFileSync(join(distDir, 'velo-modal.css'), cssSource, 'utf8');

console.log('Built dist/velo-modal.js, dist/velo-modal.esm.js, and dist/velo-modal.css');
