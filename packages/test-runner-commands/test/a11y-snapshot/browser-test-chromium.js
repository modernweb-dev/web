import { expect } from '../../../../node_modules/chai/index.js';
import { a11ySnapshot, findAccessibilityNode } from '../../browser/commands.mjs';

customElements.define(
  'x-shadow-host',
  class extends HTMLElement {
    constructor() {
      super();
      this.attachShadow({ mode: 'open' }).innerHTML = '<button>Inner</button><slot></slot>';
    }
  },
);

customElements.define(
  'x-internals-checkbox',
  class extends HTMLElement {
    constructor() {
      super();
      const internals = this.attachInternals();
      internals.role = 'checkbox';
      internals.ariaLabel = 'Internals';
      internals.ariaChecked = 'true';
      this.tabIndex = 0;
    }
  },
);

let container;

beforeEach(() => {
  container = document.createElement('div');
  container.innerHTML = `
    <h2>Heading</h2>
    <button id="bold" aria-pressed="true">Bold</button>
    <input id="mixed" type="checkbox" aria-label="Mixed">
    <div role="slider" aria-label="Volume" aria-valuemin="0" aria-valuemax="10" aria-valuenow="5" tabindex="0"></div>
    <select aria-label="Size"><option>Small</option><option selected>Medium</option></select>
    <x-shadow-host><a href="#slotted">Slotted</a></x-shadow-host>
    <x-internals-checkbox></x-internals-checkbox>
    <nav aria-label="Navigation"><p>Text</p></nav>
    <div id="avatar" role="img" aria-label="Avatar"><span>AB</span></div>
    <meter aria-label="Level" min="0" max="10" value="3"></meter>
    <div role="meter" aria-label="Score" aria-valuemin="0" aria-valuemax="10" aria-valuenow="7"><span>7 of 10</span></div>
  `;
  document.body.append(container);
  container.querySelector('#mixed').indeterminate = true;
});

afterEach(() => {
  container.remove();
});

it('returns the page tree with only interesting nodes', async () => {
  const snapshot = await a11ySnapshot();
  expect(snapshot.role).to.equal('WebArea');
  const find = name => findAccessibilityNode(snapshot, node => node.name === name);
  expect(find('Heading')).to.deep.equal({ role: 'heading', name: 'Heading', level: 2 });
  expect(find('Bold')).to.deep.equal({ role: 'button', name: 'Bold', pressed: true });
  expect(find('Mixed')).to.deep.equal({ role: 'checkbox', name: 'Mixed', checked: 'mixed' });
  expect(find('Volume')).to.deep.equal({
    role: 'slider',
    name: 'Volume',
    valuetext: '',
    valuemin: 0,
    valuemax: 10,
    orientation: 'horizontal',
    value: 5,
  });
  expect(findAccessibilityNode(snapshot, node => node.role === 'generic')).to.equal(null);
});

it('returns landmarks with their child nodes', async () => {
  const snapshot = await a11ySnapshot();
  const find = name => findAccessibilityNode(snapshot, node => node.name === name);
  expect(find('Navigation')).to.deep.equal({
    role: 'navigation',
    name: 'Navigation',
    children: [{ role: 'text', name: 'Text' }],
  });
});

it('returns groups with a name or a description', async () => {
  container.innerHTML = `
    <div id="named" role="group" aria-label="Dates"><input aria-label="Start"></div>
    <div id="described" role="radiogroup" aria-description="Pick one">
      <input type="radio" aria-label="Small">
    </div>
    <div id="unnamed" role="group"><input aria-label="Other"></div>
  `;
  expect(await a11ySnapshot({ selector: '#named' })).to.deep.equal({
    role: 'group',
    name: 'Dates',
    children: [{ role: 'textbox', name: 'Start' }],
  });
  const described = await a11ySnapshot({ selector: '#described' });
  expect(described).to.include({ role: 'radiogroup', name: '', description: 'Pick one' });
  expect(described.children).to.deep.equal([{ role: 'radio', name: 'Small', checked: false }]);

  const snapshot = await a11ySnapshot();
  const isUnnamedGroup = node => node.role === 'group' && !node.name;
  expect(findAccessibilityNode(snapshot, isUnnamedGroup)).to.equal(null);
  expect(findAccessibilityNode(snapshot, node => node.name === 'Other')).to.deep.equal({
    role: 'textbox',
    name: 'Other',
  });
});

it('returns focusable landmarks and groups with their child nodes', async () => {
  container.innerHTML = `
    <main id="main" tabindex="-1" aria-label="Content"><p>Text</p></main>
    <div id="group" role="group" tabindex="0" aria-label="Dates"><p>Text</p></div>
  `;
  expect(await a11ySnapshot({ selector: '#main' })).to.deep.equal({
    role: 'main',
    name: 'Content',
    children: [{ role: 'text', name: 'Text' }],
  });
  expect(await a11ySnapshot({ selector: '#group' })).to.deep.equal({
    role: 'group',
    name: 'Dates',
    children: [{ role: 'text', name: 'Text' }],
  });
});

it('returns nodes from shadow DOM and element internals', async () => {
  const snapshot = await a11ySnapshot();
  const find = name => findAccessibilityNode(snapshot, node => node.name === name);
  expect(find('Inner')).to.deep.equal({ role: 'button', name: 'Inner' });
  expect(find('Slotted')).to.deep.equal({ role: 'link', name: 'Slotted' });
  expect(find('Internals')).to.deep.equal({ role: 'checkbox', name: 'Internals', checked: true });
});

it('returns named images and meters with child nodes as leaf nodes', async () => {
  const snapshot = await a11ySnapshot();
  const find = name => findAccessibilityNode(snapshot, node => node.name === name);
  expect(find('Avatar')).to.deep.equal({ role: 'image', name: 'Avatar' });
  expect(find('AB')).to.equal(null);
  expect(find('Level')).to.deep.equal({
    role: 'meter',
    name: 'Level',
    valuetext: '',
    valuemin: 0,
    valuemax: 10,
    value: 3,
  });
  expect(find('Score')).to.deep.equal({
    role: 'meter',
    name: 'Score',
    valuetext: '',
    valuemin: 0,
    valuemax: 10,
    value: 7,
  });
  expect(await a11ySnapshot({ selector: '#avatar' })).to.deep.equal({
    role: 'image',
    name: 'Avatar',
  });
});

it('returns the tree of the element that matches the selector', async () => {
  expect(await a11ySnapshot({ selector: '#bold' })).to.deep.equal({
    role: 'button',
    name: 'Bold',
    pressed: true,
  });
  expect(await a11ySnapshot({ selector: 'x-shadow-host button' })).to.deep.equal({
    role: 'button',
    name: 'Inner',
  });
  const select = await a11ySnapshot({ selector: 'select' });
  expect(select).to.include({ role: 'combobox', name: 'Size', value: 'Medium' });
});
