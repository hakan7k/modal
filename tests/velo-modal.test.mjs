import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import VeloModalESM from '../dist/velo-modal.esm.js';

const require = createRequire(import.meta.url);
const VeloModalUMD = require('../dist/velo-modal.js');

// Lightweight DOM mock for headless Node testing
function setupDOM() {
  const docListeners = new Map();

  class MockClassList {
    constructor(el) {
      this.el = el;
      this.set = new Set();
    }
    _syncFromString(str) {
      this.set = new Set((str || '').split(/\s+/).filter(Boolean));
    }
    add(...tokens) {
      tokens.forEach((t) => this.set.add(t));
    }
    remove(...tokens) {
      tokens.forEach((t) => this.set.delete(t));
    }
    contains(t) {
      return this.set.has(t);
    }
    toString() {
      return Array.from(this.set).join(' ');
    }
  }

  class MockElement {
    constructor(tagName) {
      this.tagName = tagName.toUpperCase();
      this.id = '';
      this.style = { overflow: '', paddingRight: '', display: '', maxWidth: '', zIndex: '' };
      this.attrs = new Map();
      this.children = [];
      this.parentNode = null;
      this.listeners = new Map();
      this.classList = new MockClassList(this);
      this._innerHTML = '';
      this._textContent = '';
      this.hidden = false;
      this.offsetParent = {};
      this.offsetWidth = 100;
      this.value = '';
    }
    closest(sel) {
      if (sel === '[data-velo-close]' && this.attrs.has('data-velo-close')) return this;
      return this.parentNode && this.parentNode.closest ? this.parentNode.closest(sel) : null;
    }
    set className(val) {
      this.classList._syncFromString(val);
    }
    get className() {
      return this.classList.toString();
    }
    set innerHTML(val) {
      this._innerHTML = String(val);
      if (val === '') this.children = [];
    }
    get innerHTML() {
      return this._innerHTML;
    }
    set textContent(val) {
      this._textContent = String(val);
    }
    get textContent() {
      return this._textContent;
    }
    setAttribute(k, v) {
      this.attrs.set(k, String(v));
    }
    getAttribute(k) {
      return this.attrs.has(k) ? this.attrs.get(k) : null;
    }
    removeAttribute(k) {
      this.attrs.delete(k);
    }
    appendChild(child) {
      child.parentNode = this;
      this.children.push(child);
      return child;
    }
    removeChild(child) {
      const idx = this.children.indexOf(child);
      if (idx !== -1) {
        this.children.splice(idx, 1);
        child.parentNode = null;
      }
      return child;
    }
    insertBefore(newNode, refNode) {
      const idx = refNode ? this.children.indexOf(refNode) : -1;
      newNode.parentNode = this;
      if (idx === -1) this.children.push(newNode);
      else this.children.splice(idx, 0, newNode);
      return newNode;
    }
    addEventListener(type, fn) {
      if (!this.listeners.has(type)) this.listeners.set(type, []);
      this.listeners.get(type).push(fn);
    }
    removeEventListener(type, fn) {
      if (!this.listeners.has(type)) return;
      const arr = this.listeners.get(type).filter((f) => f !== fn);
      this.listeners.set(type, arr);
    }
    dispatchEvent(evt) {
      evt.target = evt.target || this;
      evt.preventDefault = evt.preventDefault || (() => {});
      evt.stopPropagation = evt.stopPropagation || (() => {});
      const arr = this.listeners.get(evt.type) || [];
      arr.forEach((fn) => fn(evt));
      return true;
    }
    focus() {
      globalThis.document.activeElement = this;
    }
    contains(other) {
      if (other === this) return true;
      return this.children.some((c) => c.contains && c.contains(other));
    }
    querySelector(sel) {
      const all = this.querySelectorAll(sel);
      return all[0] || null;
    }
    querySelectorAll(sel) {
      const results = [];
      const walk = (node) => {
        for (const child of node.children) {
          if (sel.startsWith('.') && child.classList.contains(sel.slice(1))) {
            results.push(child);
          } else if (sel.includes('button') && child.tagName === 'BUTTON') {
            results.push(child);
          }
          walk(child);
        }
      };
      walk(this);
      return results;
    }
  }

  const body = new MockElement('body');
  const documentElement = { clientWidth: 1000 };
  const triggerBtn = new MockElement('button');

  globalThis.Element = MockElement;
  globalThis.CustomEvent = class CustomEvent {
    constructor(type, init = {}) {
      this.type = type;
      this.detail = init.detail || {};
    }
  };
  globalThis.window = {
    innerWidth: 1016,
    getComputedStyle: () => ({ paddingRight: '0px' })
  };
  globalThis.document = {
    body,
    documentElement,
    activeElement: triggerBtn,
    createElement: (tag) => new MockElement(tag),
    querySelector: () => null,
    querySelectorAll: () => [],
    addEventListener: (type, fn) => {
      if (!docListeners.has(type)) docListeners.set(type, []);
      docListeners.get(type).push(fn);
    },
    removeEventListener: (type, fn) => {
      if (!docListeners.has(type)) return;
      docListeners.set(type, docListeners.get(type).filter((f) => f !== fn));
    },
    dispatchKeydown: (key, extra = {}) => {
      const evt = {
        type: 'keydown',
        key,
        preventDefault: () => {},
        stopPropagation: () => {},
        ...extra
      };
      (docListeners.get('keydown') || []).slice().forEach((fn) => fn(evt));
    }
  };

  return { body, triggerBtn };
}

test('UMD and ESM exports expose VeloModal', () => {
  assert.equal(typeof VeloModalESM, 'function');
  assert.equal(typeof VeloModalUMD, 'function');
  assert.equal(typeof VeloModalESM.confirm, 'function');
});

test('Open, Escape key close, and focus restoration', () => {
  const { body, triggerBtn } = setupDOM();
  const modal = new VeloModalESM({
    title: 'Test Modal',
    content: '<p>Hello</p>'
  });

  modal.open();
  assert.equal(modal.isOpen, true);
  assert.equal(modal.el.getAttribute('aria-hidden'), 'false');
  assert.equal(modal.dialogEl.getAttribute('role'), 'dialog');
  assert.equal(modal.dialogEl.getAttribute('aria-modal'), 'true');
  assert.equal(body.style.overflow, 'hidden');
  assert.equal(body.style.paddingRight, '16px');

  globalThis.document.dispatchKeydown('Escape');
  assert.equal(modal.isOpen, false);
  assert.equal(modal.el.getAttribute('aria-hidden'), 'true');
  assert.equal(body.style.overflow, '');
  assert.equal(globalThis.document.activeElement, triggerBtn);

  modal.destroy();
  assert.equal(modal.isDestroyed, true);
  assert.equal(modal.el, null);
});

test('Stacked modals: Escape closes only the topmost modal', () => {
  setupDOM();
  const m1 = new VeloModalESM({ title: 'First', content: '1' });
  const m2 = new VeloModalESM({ title: 'Second', content: '2' });

  m1.open();
  m2.open();
  assert.equal(VeloModalESM.getOpenModals().length, 2);

  globalThis.document.dispatchKeydown('Escape');
  assert.equal(m2.isOpen, false);
  assert.equal(m1.isOpen, true);
  assert.equal(VeloModalESM.getOpenModals().length, 1);

  globalThis.document.dispatchKeydown('Escape');
  assert.equal(m1.isOpen, false);
  assert.equal(VeloModalESM.getOpenModals().length, 0);

  m1.destroy();
  m2.destroy();
});

test('Backdrop click is drag-safe and respects closeOnBackdrop', () => {
  setupDOM();
  const modal = new VeloModalESM({ title: 'Drag Test', content: 'Body' });
  modal.open();

  // Simulate pointerdown inside dialog, then click on backdrop -> should NOT close
  modal.el.dispatchEvent({ type: 'pointerdown', target: modal.dialogEl });
  modal.el.dispatchEvent({ type: 'click', target: modal.el });
  assert.equal(modal.isOpen, true);

  // Simulate pointerdown on backdrop AND click on backdrop -> SHOULD close
  modal.el.dispatchEvent({ type: 'pointerdown', target: modal.el });
  modal.el.dispatchEvent({ type: 'click', target: modal.el });
  assert.equal(modal.isOpen, false);

  // Respect closeOnBackdrop: false
  const lockedModal = new VeloModalESM({ title: 'Locked', closeOnBackdrop: false, closeOnEscape: false });
  lockedModal.open();
  lockedModal.el.dispatchEvent({ type: 'pointerdown', target: lockedModal.el });
  lockedModal.el.dispatchEvent({ type: 'click', target: lockedModal.el });
  globalThis.document.dispatchKeydown('Escape');
  assert.equal(lockedModal.isOpen, true);

  modal.destroy();
  lockedModal.destroy();
});

test('onBeforeClose returning false prevents closing', () => {
  setupDOM();
  let blocked = true;
  const modal = new VeloModalESM({
    title: 'Guard',
    onBeforeClose: () => !blocked
  });

  modal.open();
  globalThis.document.dispatchKeydown('Escape');
  assert.equal(modal.isOpen, true);

  blocked = false;
  globalThis.document.dispatchKeydown('Escape');
  assert.equal(modal.isOpen, false);
  modal.destroy();
});

test('toggleMaximize, update(), and declarative data-velo-close work', () => {
  setupDOM();
  const closeBtn = globalThis.document.createElement('button');
  closeBtn.setAttribute('data-velo-close', '');

  const modal = new VeloModalESM({
    title: 'Initial',
    content: closeBtn,
    maximizable: true
  });

  modal.open();
  assert.equal(modal.isMaximized, false);
  modal.toggleMaximize();
  assert.equal(modal.isMaximized, true);
  assert.equal(modal.el.classList.contains('velo-modal--maximized'), true);

  modal.update({ title: 'Updated Title', theme: 'dark' });
  assert.equal(modal.titleEl.textContent, 'Updated Title');
  assert.equal(modal.el.classList.contains('velo-modal--theme-dark'), true);

  // Clicking [data-velo-close] inside content closes the modal
  modal.el.dispatchEvent({ type: 'click', target: closeBtn });
  assert.equal(modal.isOpen, false);
  modal.destroy();
});

test('autoClose timer closes modal automatically and cleans up on destroy', async () => {
  setupDOM();
  const modal = new VeloModalESM({
    title: 'Timed',
    content: 'Closes soon',
    autoClose: 40,
    showProgress: true
  });

  modal.open();
  assert.equal(modal.isOpen, true);
  assert.equal(modal.progressEl.style.display, 'block');

  await new Promise((r) => setTimeout(r, 80));
  assert.equal(modal.isOpen, false);
  modal.destroy();
});
