import fs from 'fs';
import path from 'path';
import { promisify } from 'util';

export interface ParsedTsconfigPaths {
  baseDir: string;
  entries: PathMappingEntry[];
}

export interface PathMappingEntry {
  pattern: string;
  prefix: string;
  suffix: string;
  hasWildcard: boolean;
  targets: string[];
}

async function isFile(filePath: string): Promise<boolean> {
  try {
    const stat = await promisify(fs.stat)(filePath);
    return stat.isFile();
  } catch {
    return false;
  }
}

/**
 * Strips // and /* *\/ comments and trailing commas from JSONC while
 * preserving string literals verbatim.
 */
function stripJsonc(raw: string): string {
  let out = '';
  let inString = false;
  let escaped = false;
  let i = 0;

  while (i < raw.length) {
    const ch = raw[i];
    const next = raw[i + 1];

    if (inString) {
      out += ch;
      if (escaped) {
        escaped = false;
      } else if (ch === '\\') {
        escaped = true;
      } else if (ch === '"') {
        inString = false;
      }
      i += 1;
      continue;
    }

    if (ch === '"') {
      inString = true;
      out += ch;
      i += 1;
      continue;
    }

    if (ch === '/' && next === '/') {
      i += 2;
      while (i < raw.length && raw[i] !== '\n') {
        i += 1;
      }
      continue;
    }

    if (ch === '/' && next === '*') {
      i += 2;
      while (i < raw.length && !(raw[i] === '*' && raw[i + 1] === '/')) {
        i += 1;
      }
      i += 2;
      continue;
    }

    out += ch;
    i += 1;
  }

  // Remove trailing commas outside string literals.
  let cleaned = '';
  inString = false;
  escaped = false;
  for (let j = 0; j < out.length; j += 1) {
    const ch = out[j];
    if (inString) {
      cleaned += ch;
      if (escaped) {
        escaped = false;
      } else if (ch === '\\') {
        escaped = true;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }
    if (ch === '"') {
      inString = true;
      cleaned += ch;
      continue;
    }
    if (ch === ',') {
      let k = j + 1;
      while (k < out.length && /\s/.test(out[k])) {
        k += 1;
      }
      if (out[k] === '}' || out[k] === ']') {
        continue;
      }
    }
    cleaned += ch;
  }

  return cleaned;
}

export function parseTsconfigPaths(
  tsconfigPath: string,
  tsconfigRaw: string,
): ParsedTsconfigPaths | undefined {
  let parsed: { compilerOptions?: { baseUrl?: unknown; paths?: unknown } };
  try {
    parsed = JSON.parse(stripJsonc(tsconfigRaw));
  } catch {
    return undefined;
  }

  const compilerOptions = parsed?.compilerOptions;
  if (
    !compilerOptions ||
    typeof compilerOptions.paths !== 'object' ||
    compilerOptions.paths === null
  ) {
    return undefined;
  }

  const tsconfigDir = path.dirname(path.resolve(tsconfigPath));
  const baseDir =
    typeof compilerOptions.baseUrl === 'string'
      ? path.resolve(tsconfigDir, compilerOptions.baseUrl)
      : tsconfigDir;

  const entries: PathMappingEntry[] = [];
  for (const [pattern, rawTargets] of Object.entries(
    compilerOptions.paths as Record<string, unknown>,
  )) {
    if (!Array.isArray(rawTargets)) {
      continue;
    }
    const targets = rawTargets.filter((t): t is string => typeof t === 'string');
    if (targets.length === 0) {
      continue;
    }
    const starIndex = pattern.indexOf('*');
    if (starIndex === -1) {
      entries.push({
        pattern,
        prefix: pattern,
        suffix: '',
        hasWildcard: false,
        targets,
      });
    } else if (pattern.indexOf('*', starIndex + 1) === -1) {
      entries.push({
        pattern,
        prefix: pattern.slice(0, starIndex),
        suffix: pattern.slice(starIndex + 1),
        hasWildcard: true,
        targets,
      });
    }
  }

  if (entries.length === 0) {
    return undefined;
  }

  // Exact matches first, then longest prefix per TypeScript module resolution rules.
  entries.sort((a, b) => {
    if (a.hasWildcard !== b.hasWildcard) {
      return a.hasWildcard ? 1 : -1;
    }
    return b.prefix.length - a.prefix.length;
  });

  return { baseDir, entries };
}

async function resolveCandidateFile(
  candidateBase: string,
  tsFileExtensions: string[],
): Promise<string | undefined> {
  const extensions = [...tsFileExtensions, '.js', '.mjs'];

  // If the target ends with .js, prefer an existing TypeScript counterpart first.
  if (candidateBase.endsWith('.js')) {
    const stem = candidateBase.slice(0, -3);
    for (const ext of tsFileExtensions) {
      const tsPath = `${stem}${ext}`;
      if (await isFile(tsPath)) {
        return tsPath;
      }
    }
  }

  if (await isFile(candidateBase)) {
    return candidateBase;
  }

  for (const ext of extensions) {
    const withExt = `${candidateBase}${ext}`;
    if (await isFile(withExt)) {
      return withExt;
    }
  }

  for (const ext of extensions) {
    const indexPath = path.join(candidateBase, `index${ext}`);
    if (await isFile(indexPath)) {
      return indexPath;
    }
  }

  return undefined;
}

export async function resolveTsconfigPathImport(
  source: string,
  importerDir: string,
  tsconfigPaths: ParsedTsconfigPaths,
  tsFileExtensions: string[],
): Promise<string | undefined> {
  const queryOrHashIdx = source.search(/[?#]/);
  const specifier = queryOrHashIdx === -1 ? source : source.slice(0, queryOrHashIdx);
  const suffixQuery = queryOrHashIdx === -1 ? '' : source.slice(queryOrHashIdx);

  // Per TypeScript module resolution, tsconfig `paths` apply only to non-relative specifiers.
  if (
    specifier === '.' ||
    specifier === '..' ||
    specifier.startsWith('./') ||
    specifier.startsWith('../') ||
    specifier.startsWith('/')
  ) {
    return undefined;
  }

  for (const entry of tsconfigPaths.entries) {
    let matchedWildcard: string | undefined;
    if (!entry.hasWildcard) {
      if (specifier !== entry.pattern) {
        continue;
      }
    } else {
      if (
        specifier.length < entry.prefix.length + entry.suffix.length ||
        !specifier.startsWith(entry.prefix) ||
        !specifier.endsWith(entry.suffix)
      ) {
        continue;
      }
      matchedWildcard = specifier.slice(
        entry.prefix.length,
        specifier.length - entry.suffix.length,
      );
    }

    for (const target of entry.targets) {
      const substituted =
        matchedWildcard !== undefined ? target.replace('*', () => matchedWildcard) : target;
      const candidatePath = path.resolve(tsconfigPaths.baseDir, substituted);
      const resolvedFile = await resolveCandidateFile(candidatePath, tsFileExtensions);
      if (resolvedFile) {
        let rel = path.relative(importerDir, resolvedFile).split(path.sep).join('/');
        if (!rel.startsWith('./') && !rel.startsWith('../')) {
          rel = `./${rel}`;
        }
        return `${rel}${suffixQuery}`;
      }
    }
  }

  return undefined;
}
