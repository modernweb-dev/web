import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

const source = await readFile(new URL('../public/sw.js', import.meta.url), 'utf8');

function worker() {
  const handlers = new Map();
  const entries = new Map();
  const cache = {
    put: async (request, response) => entries.set(request.url, response),
    match: async request => entries.get(request.url),
  };
  let online = true;
  const response = {
    ok: true,
    type: 'basic',
    clone() {
      return this;
    },
  };
  const self = {
    location: { origin: 'https://modern-web.dev' },
    addEventListener: (type, handler) => handlers.set(type, handler),
  };
  runInNewContext(source, {
    self,
    URL,
    console,
    caches: { open: async () => cache },
    fetch: async () => {
      if (!online) throw new Error('offline');
      return response;
    },
  });
  return {
    offline: () => {
      online = false;
    },
    request(request) {
      let result;
      handlers.get('fetch')({
        request,
        respondWith: promise => {
          result = promise;
        },
      });
      return result;
    },
    response,
  };
}

test('caches a successful response and serves it offline', async () => {
  const sw = worker();
  const request = { method: 'GET', url: 'https://modern-web.dev/guides/' };
  assert.equal(await sw.request(request), sw.response);
  sw.offline();
  assert.equal(await sw.request(request), sw.response);
});

test('reports offline misses and ignores requests outside its cache scope', async () => {
  const sw = worker();
  sw.offline();
  await assert.rejects(
    sw.request({ method: 'GET', url: 'https://modern-web.dev/missing/' }),
    /offline/,
  );
  assert.equal(sw.request({ method: 'POST', url: 'https://modern-web.dev/guides/' }), undefined);
  assert.equal(sw.request({ method: 'GET', url: 'https://example.com/' }), undefined);
});
