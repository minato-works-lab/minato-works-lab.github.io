'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..');

function createPortalSandbox() {
  const listeners = new Map();

  class ElementMock {
    constructor(tagName, id = null) {
      this.tagName = tagName.toUpperCase();
      this.id = id;
      this.children = [];
      this.attrs = {};
      this.hidden = false;
      this.className = '';
      this._textContent = '';
    }
    set textContent(v) {
      this._textContent = String(v);
    }
    get textContent() {
      if (this.children.length === 0) return this._textContent;
      return this._textContent + this.children.map((c) => c.textContent).join('');
    }
    setAttribute(k, v) {
      this.attrs[k] = String(v);
    }
    getAttribute(k) {
      return Object.prototype.hasOwnProperty.call(this.attrs, k) ? this.attrs[k] : null;
    }
    appendChild(child) {
      this.children.push(child);
      return child;
    }
    removeChild(child) {
      const idx = this.children.indexOf(child);
      if (idx >= 0) this.children.splice(idx, 1);
      return child;
    }
    get firstChild() {
      return this.children[0] || null;
    }
  }

  const byId = new Map([
    ['tools-grid', new ElementMock('div', 'tools-grid')],
    ['coming-soon-list', new ElementMock('div', 'coming-soon-list')],
    ['upcoming-section', new ElementMock('section', 'upcoming-section')]
  ]);

  const documentMock = {
    readyState: 'loading',
    getElementById: (id) => byId.get(id) || null,
    createElement: (tag) => new ElementMock(tag),
    addEventListener: (type, fn) => {
      if (!listeners.has(type)) listeners.set(type, []);
      listeners.get(type).push(fn);
    }
  };

  const windowMock = {
    document: documentMock,
    URL
  };
  windowMock.window = windowMock;
  windowMock.globalThis = windowMock;

  const toolsCode = fs.readFileSync(path.join(ROOT, 'data', 'tools.js'), 'utf8');
  const appCode = fs.readFileSync(path.join(ROOT, 'assets', 'js', 'app.js'), 'utf8');
  vm.runInNewContext(toolsCode, windowMock);
  vm.runInNewContext(appCode, windowMock);

  for (const fn of listeners.get('DOMContentLoaded') || []) fn();

  return {
    app: windowMock.MINATO_PORTAL_APP,
    byId
  };
}

test('portal app.js: renders 3 active tools dynamically and hides empty upcoming section', () => {
  const sb = createPortalSandbox();
  const grid = sb.byId.get('tools-grid');
  const coming = sb.byId.get('coming-soon-list');
  const upcomingSection = sb.byId.get('upcoming-section');

  assert.equal(grid.children.length, 3);
  assert.equal(coming.children.length, 0);
  assert.equal(coming.hidden, true);
  assert.equal(upcomingSection.hidden, true);
  assert.ok(grid.textContent.includes('フリマ送料 最安シミュレーター'));
  assert.ok(grid.textContent.includes('フリマ利益シミュレーター'));
  assert.ok(grid.textContent.includes('手取りと、必要な売価を計算'));
  assert.ok(grid.textContent.includes('フリマ出品文・取引メッセージ作成'));

  const firstCard = grid.children[0];
  assert.equal(firstCard.tagName, 'A');
  assert.equal(firstCard.className, 'tool-card');
  assert.equal(firstCard.getAttribute('href'), 'https://minato-works-lab.github.io/furima-shipping-calc/');
  assert.equal(firstCard.children[0].className, 'tool-card-body');
  assert.equal(firstCard.children[0].children[0].className, 'tool-title');
  assert.equal(firstCard.children[0].children[1].className, 'tool-desc');
  assert.equal(firstCard.children[0].children[2].className, 'tool-meta');
  assert.equal(firstCard.children[1].className, 'tool-card-arrow');

  const firstMeta = firstCard.children[0].children[2];
  assert.equal(firstMeta.textContent, '送料 2026/12/28 確認');

  const secondMeta = grid.children[1].children[0].children[2];
  assert.equal(secondMeta.children.length, 2);
  assert.equal(secondMeta.children[0].className, 'tool-meta-chunk');
  assert.equal(secondMeta.children[0].textContent, '手数料 2026/12/06');
  assert.equal(secondMeta.children[1].className, 'tool-meta-chunk');
  assert.equal(secondMeta.children[1].textContent, '送料 12/28 確認');
});

test('portal app.js: rejects unsafe URLs (javascript:, http:, invalid schema)', () => {
  const sb = createPortalSandbox();

  assert.equal(sb.app.isSafeHttpsUrl('https://minato-works-lab.github.io/'), true);
  assert.equal(sb.app.isSafeHttpsUrl('javascript:alert(1)'), false);
  assert.equal(sb.app.isSafeHttpsUrl('http://example.com/'), false);
  assert.equal(sb.app.isSafeHttpsUrl('data:text/html,<script>'), false);

  assert.equal(
    sb.app.validateToolsData({
      TOOLS: [
        {
          id: 'evil',
          status: 'active',
          title: 'Evil',
          url: 'javascript:alert(1)',
          tags: [],
          description: 'desc'
        }
      ]
    }),
    false
  );
});
