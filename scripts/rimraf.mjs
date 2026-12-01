import { globSync, rmSync } from 'node:fs';

const patterns = process.argv.slice(2);

if (patterns.length === 0) {
  console.error('Usage: node ./scripts/rimraf.js <glob> [glob...]');
  process.exit(1);
}

const paths = new Set(
  patterns.flatMap(pattern =>
    globSync(pattern, {
      dot: true,
    }),
  ),
);

for (const path of paths) {
  rmSync(path, {
    recursive: true,
    force: true,
  });
  console.log(`Removed: ${path}`);
}
