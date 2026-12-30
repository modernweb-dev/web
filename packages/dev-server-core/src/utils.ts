import getStream from 'get-stream';
import isStream from 'is-stream';
import { isBinaryFile } from 'isbinaryfile';
import { Context } from 'koa';
import { isUtf8 } from 'node:buffer';
import { spawn } from 'node:child_process';
import path from 'path';

const OUTSIDE_ROOT_KEY = '/__wds-outside-root__/';

/**
 * Turns a file path into a path suitable for browsers, with a / as seperator.
 * @param {string} filePath
 * @returns {string}
 */
export function toBrowserPath(filePath: string) {
  return filePath.split(path.sep).join('/');
}

/**
 * Transforms a file system path to a browser URL. For example windows uses `\` on the file system,
 * but it should use `/` in the browser.
 */
export function toFilePath(browserPath: string) {
  return browserPath.split('/').join(path.sep);
}

export function getHtmlPath(path: string) {
  return path.endsWith('/') ? `${path}index.html` : path;
}

export class RequestCancelledError extends Error {}

/**
 * Returns the context body as string or buffer, depending on the content type.
 * Response streams can only be read once, the response body is replaced with
 * the stream result.
 */
export async function getResponseBody(ctx: Context): Promise<string | Buffer> {
  let requestCanceled = false;
  ctx.req.on('close', () => {
    requestCanceled = true;
  });

  if (Buffer.isBuffer(ctx.body)) {
    const contentLength = Number(ctx.response.get('content-length'));
    const canStringify = !(await isBinaryFile(ctx.body, contentLength));

    if (requestCanceled) {
      throw new RequestCancelledError();
    }

    // isBinaryFile only samples the start of the file. For non-text types, make
    // sure decoding the entire buffer as UTF-8 won't replace bytes.
    if (canStringify && (ctx.response.is('text/*', 'js', 'json') || isUtf8(ctx.body))) {
      ctx.body = ctx.body.toString();
    }

    return ctx.body as string | Buffer;
  }

  if (typeof ctx.body === 'string') {
    return ctx.body;
  }

  if (isStream(ctx.body)) {
    // a stream can only be read once, so after reading it assign
    // the string response to the body so that it can be accessed
    // again later
    try {
      const bodyBuffer = await getStream.buffer(ctx.body);
      ctx.body = bodyBuffer;
      // recursive call will stringify the buffer
      return getResponseBody(ctx);
    } catch (error) {
      if (error instanceof RequestCancelledError) {
        throw error;
      }

      if (requestCanceled) {
        throw new RequestCancelledError();
      }
      throw error;
    }
  }

  return ctx.body as string;
}

export function isInlineScriptRequest(contextOrUrl: Context | string) {
  const url = typeof contextOrUrl === 'string' ? contextOrUrl : contextOrUrl.url;
  return url.includes(`inline-script-`) && url.includes('source');
}

export function getRequestBrowserPath(url: string) {
  const urlObj = new URL(url, 'http://localhost:8000/');

  let requestPath;
  // inline module requests have the source in a query string
  if (isInlineScriptRequest(url)) {
    requestPath = urlObj.searchParams.get('source')!;
  } else {
    requestPath = urlObj.pathname;
  }

  if (requestPath.endsWith('/')) {
    return `${requestPath}index.html`;
  }
  return requestPath;
}

export function getRequestFilePath(contextOrString: Context | string, rootDir: string): string {
  const url = typeof contextOrString === 'string' ? contextOrString : contextOrString.url;
  const requestPath = getRequestBrowserPath(url);

  if (isOutsideRootDir(requestPath)) {
    const { normalizedPath, newRootDir } = resolvePathOutsideRootDir(requestPath, rootDir);
    const filePath = toFilePath(normalizedPath);
    return path.join(newRootDir, filePath);
  } else {
    const filePath = toFilePath(requestPath);
    return path.join(rootDir, filePath);
  }
}

export function isOutsideRootDir(browserPath: string) {
  return browserPath.startsWith(OUTSIDE_ROOT_KEY);
}

export function resolvePathOutsideRootDir(browserPath: string, rootDir: string) {
  const [, , depthString] = browserPath.split('/');
  const depth = Number(depthString);
  if (depth == null || Number.isNaN(depth)) {
    throw new Error(`Invalid wds-root-dir path: ${path}`);
  }

  const normalizedPath = browserPath.replace(`${OUTSIDE_ROOT_KEY}${depth}`, '');
  const newRootDir = path.resolve(rootDir, `..${path.sep}`.repeat(depth));

  return { normalizedPath, newRootDir };
}

export function openBrowser(target: string) {
  return new Promise((resolve, reject) => {
    const cmd =
      process.platform === 'win32'
        ? 'cmd.exe'
        : process.platform === 'darwin'
          ? 'open'
          : 'xdg-open';
    const args = process.platform === 'win32' ? ['/c', 'start', '""', target] : [target];
    const child = spawn(cmd, args);
    child.once('error', reject);
    child.once('close', code =>
      code === 0
        ? resolve(undefined)
        : reject(new Error(`"${cmd} ${args.join(' ')}" exited with code ${code}`)),
    );
  });
}
