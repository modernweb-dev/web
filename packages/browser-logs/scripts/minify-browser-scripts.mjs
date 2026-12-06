import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { minify } from 'terser';

// browserScript.ts assembles the script that is injected into every page
// served by the test runner from these two compiled files. Minify them at
// build time so each page carries the smallest possible script.
//
// Top-level names must survive minification (terser's mangle leaves them
// alone by default): the assembled wrapper reads the top-level `serialize`
// binding by name after concatenating the files.
const distDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist');

for (const fileName of ['serialize.js', 'logUncaughtErrors.js']) {
  const filePath = path.join(distDir, fileName);
  const code = await readFile(filePath, 'utf-8');
  const result = await minify(code, { format: { comments: false } });
  if (!result.code) {
    throw new Error(`Failed to minify ${fileName}`);
  }
  await writeFile(filePath, result.code);
}
