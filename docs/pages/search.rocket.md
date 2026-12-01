```js server
export const config = {
  path: '/search/',
  metadata: { title: 'Search' },
  menu: false,
};
export { searchLayout as layout, components } from './layout.mjs';
```

```js client
const input = document.querySelector('#site-search');
const results = document.querySelector('#search-results');
const status = document.querySelector('#search-status');
const index = JSON.parse(document.querySelector('meta[name="site-search-index"]').content);

input.addEventListener('input', () => {
  const query = input.value.trim().toLowerCase();
  results.replaceChildren();
  if (!query) {
    status.textContent = '';
    return;
  }
  const terms = query.split(/\s+/);
  const matches = index.filter(page => {
    const text = `${page.title} ${page.text}`.toLowerCase();
    return terms.every(term => text.includes(term));
  });
  status.textContent = `${matches.length} results`;
  for (const page of matches) {
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.href = page.path;
    link.textContent = page.title;
    item.append(link);
    results.append(item);
  }
});
```

# Search

<label for="site-search">Search the Modern Web site</label>
<input id="site-search" type="search" autocomplete="off" />
<p id="search-status" role="status"></p>
<ul id="search-results"></ul>
