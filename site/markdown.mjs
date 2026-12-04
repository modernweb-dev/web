import { dirname, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { visit } from 'unist-util-visit';

const docs = fileURLToPath(new URL('../docs/', import.meta.url));

export function documentationLinks() {
  return (tree, file) => {
    visit(tree, ['link', 'definition'], node => {
      // Authors can follow these relative Markdown links in the GitHub source as well.
      const match = /^([^:?#]+?\.mdx?)([?#].*)?$/.exec(node.url);
      if (!match || match[1].startsWith('/')) return;
      const path = relative(docs, resolve(dirname(file.path), match[1]))
        .split(sep)
        .join('/');
      const slug = path.replace(/\.mdx?$/, '').replace(/(^|\/)index$/, '');
      node.url = (slug ? `/${slug}/` : '/') + (match[2] || '');
    });
  };
}

export function liveHtmlExamples() {
  return tree => {
    visit(tree, 'code', (node, index, parent) => {
      if (node.lang !== 'html' || node.meta !== 'live') return;
      // The guide demonstrates :host and CSS inheritance inside an actual shadow root.
      const preview = `<div class="live-example"><template shadowrootmode="open">${node.value}</template></div>`;
      node.meta = null;
      parent.children.splice(index, 0, { type: 'html', value: preview });
      return index + 2;
    });
  };
}
