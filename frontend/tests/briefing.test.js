import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const script = fs.readFileSync(new URL('../../watchfloor/web/briefing.js', import.meta.url), 'utf8');
const sample = JSON.parse(fs.readFileSync(new URL('../../watchfloor/web/samples/briefing.json', import.meta.url), 'utf8'));

// This small DOM shim tests state and host-message behavior only. Layout and
// graphics require the separate browser smoke test.
function harness() {
  class Element {
    constructor(tag) { this.tagName = tag.toUpperCase(); this.children = []; this.attributes = {}; this.clientWidth = this.offsetWidth = 1000; this.style = {}; this.classList = { toggle() {} }; this.isConnected = true; }
    appendChild(child) { this.children.push(child); child.parentNode = this; return child; }
    replaceChildren(...children) { this.children.forEach(child => { child.parentNode = null; }); this.children = []; children.forEach(child => this.appendChild(child)); }
    remove() { if (this.parentNode) this.parentNode.children = this.parentNode.children.filter(child => child !== this); this.parentNode = null; this.isConnected = false; }
    setAttribute(name, value) { this.attributes[name] = value; }
    addEventListener() {}
    insertAdjacentHTML() {}
  }
  const handlers = new Map(), elements = [], messages = [], heights = [];
  const document = {
    createElement(tag) { const el = new Element(tag); elements.push(el); return el; },
    getElementById(id) { return elements.find(el => el.id === id); },
    addEventListener(type, callback) { handlers.set(type, callback); },
    removeEventListener(type) { handlers.delete(type); },
    head: new Element('head'),
  };
  let nonce = 0;
  const window = { CA: {}, matchMedia: () => ({ matches: true }), crypto: { randomUUID: () => `nonce-${++nonce}` } };
  vm.runInNewContext(script, { window, document, ResizeObserver: class { observe() {} disconnect() {} } });
  const root = new Element('div');
  const api = { setValue: value => messages.push(value), setHeight: value => heights.push(value) };
  return { window, root, api, messages, heights, handlers, newRoot: () => new Element('div'), render: payload => window.CA.views.briefing.render(root, payload, api) };
}

test('briefing keeps chapter position through identical payload rerenders and remounts', () => {
  const h = harness(); h.render(sample); h.window.CA.test.next(); h.window.CA.test.next();
  assert.equal(h.window.CA.test.state().index, 2);
  h.render(JSON.parse(JSON.stringify(sample)));
  assert.equal(h.window.CA.test.state().index, 2);
  assert.equal(h.window.CA.test.state().typing, false);
  h.window.CA.views.briefing.render(h.newRoot(), sample, h.api);
  assert.equal(h.window.CA.test.state().index, 2);
  assert.ok(h.heights.every(height => height >= 700 && height <= 800));
  assert.equal(h.messages.length, 0);
});

test('completing all chapters sends one and only one host command', () => {
  const h = harness(); h.render(sample);
  for (let i = 0; i < sample.lines.length + 3; i++) h.window.CA.test.next();
  h.window.CA.test.skip(); h.render(sample); h.window.CA.test.next();
  assert.equal(h.window.CA.test.state().done, true);
  assert.equal(h.messages.length, 1);
  assert.equal(h.messages[0].type, 'briefing_done');
  assert.equal(h.messages[0].skipped, false);
  assert.equal(h.messages[0].nonce, 'nonce-1');
});

test('skip is idempotent and a genuinely different briefing starts a fresh handoff', () => {
  const h = harness(); h.render(sample); h.window.CA.test.skip(); h.window.CA.test.skip(); h.render(sample);
  assert.equal(h.messages.length, 1); assert.equal(h.messages[0].skipped, true);
  h.render({ ...sample, title: 'A DIFFERENT EXERCISE' });
  assert.equal(h.window.CA.test.state().done, false); assert.equal(h.window.CA.test.state().index, 0);
  h.window.CA.test.skip(); assert.equal(h.messages.length, 2); assert.equal(h.messages[1].nonce, 'nonce-2');
});

test('keyboard navigation preserves native button activation and removes listeners on destroy', () => {
  const h = harness(); h.render(sample);
  const press = (key, tagName = 'DIV') => h.handlers.get('keydown')({ key, target: { tagName }, preventDefault() { this.defaultPrevented = true; } });
  press('ArrowRight'); assert.equal(h.window.CA.test.state().index, 1);
  press('Enter', 'BUTTON'); assert.equal(h.window.CA.test.state().index, 1);
  press('ArrowLeft'); assert.equal(h.window.CA.test.state().index, 0);
  press('Escape'); assert.equal(h.messages.length, 1); assert.equal(h.messages[0].skipped, true);
  h.window.CA.views.briefing.destroy(); assert.equal(h.handlers.has('keydown'), false);
});
