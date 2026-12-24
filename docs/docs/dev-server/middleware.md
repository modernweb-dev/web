---
title: 'Dev Server: Middleware'
sidebar:
  order: 480
  label: 'Middleware'
---

You can add your own middleware to the dev server using the `middleware` property. The middleware should be a standard koa middleware. [Read more about koa here.](https://koajs.com/)

You can use middleware to modify responses to any request from the browser, for example, to rewrite a URL or proxy to another server. For serving or manipulating files it's recommended to use plugins.

## Proxying requests

<details>
  <summary>Read more</summary>

```javascript
import proxy from 'koa-proxies';

export default {
  port: 9000,
  middleware: [
    proxy('/api', {
      target: 'http://localhost:9001',
    }),
  ],
};
```

</details>

## Compressing responses

You can use [koa-compress](https://github.com/koajs/compress) to test compressed HTTP responses from the dev server.

<details>
  <summary>Read more</summary>

Install with `npm install --save-dev koa-compress`.

```javascript
import compress from 'koa-compress';

export default {
  middleware: [compress()],
};
```

The middleware negotiates compression using the client's `Accept-Encoding` request header. Eligible responses may be compressed based on their content type and size. Responses with a known size below the default compression threshold and requests accepting only `identity` are not compressed.

To see compression in action, request a sufficiently large JavaScript or CSS file and inspect the `Content-Encoding` response header in your browser's Network panel.

</details>

## Enabling range requests

You can add the capability to handle range request using [koa-range](https://github.com/koajs/koa-range). This is often needed to seek audio or video media.

<details>
  <summary>Read more</summary>

Install with `npm install --save-dev koa-range`.

```javascript
import range from 'koa-range';

export default {
...
  middleware: [
    range
  ]
};
```

</details>

## Rewriting request urls

You can rewrite certain file requests using a middleware. This can be useful for example to serve your `index.html` from a different file location or to alias a module.

<details>
  <summary>Read more</summary>

Serve `/index.html` from `/src/index.html`:

```javascript
export default {
  middleware: [
    function rewriteIndex(context, next) {
      if (context.url === '/' || context.url === '/index.html') {
        context.url = '/src/index.html';
      }

      return next();
    },
  ],
};
```

</details>

## Reusing express middleware

It's possible to reuse middleware written in express using an adapter such as [express-to-koa](https://www.npmjs.com/package/express-to-koa).
