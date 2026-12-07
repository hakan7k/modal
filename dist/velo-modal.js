/**
 * VeloModal - Lightweight, customizable, zero-dependency JavaScript modal plugin.
 * Supports Esc key closing, backdrop click-outside closing (drag-safe),
 * stacked modals, focus trapping, scroll locking, and dynamic content.
 *
 * @license MIT
 */
(function (root, factory) {
  if (typeof define === 'function' && define.amd) {
    define([], factory);
  } else if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.VeloModal = factory();
  }
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const FOCUSABLE_SELECTOR = [
    'a[href]',
    'area[href]',
    'button:not([disabled])',
    'input:not([disabled]):not([type="hidden"])',
    'select:not([disabled])',
    'textarea:not([disabled])',
    'iframe',
    '[tabindex]:not([tabindex="-1"])',
    '[contenteditable="true"]'
  ].join(', ');

  const openStack = [];
  let instanceCounter = 0;
  let globalListenersAttached = false;
  let savedBodyOverflow = '';
  let savedBodyPaddingRight = '';
  let scrollLocked = false;

  const DEFAULTS = {
    id: null,
    title: '',
    content: '',
    footer: '',
    size: 'md', // 'sm' | 'md' | 'lg' | 'xl' | 'full' | custom CSS width
    position: 'center', // 'center' | 'top' | 'bottom' | 'left' | 'right'
    animation: 'zoom', // 'zoom' | 'fade' | 'slide-up' | 'slide-down' | 'slide-left' | 'slide-right' | 'none'
    theme: 'light', // 'light' | 'dark' | 'glass' | 'auto'
    role: 'dialog', // 'dialog' | 'alertdialog'
    className: '',
    closeOnEscape: true,
    closeOnBackdrop: true,
    showCloseButton: true,
    closeButtonAriaLabel: 'Close modal',
    trapFocus: true,
    restoreFocus: true,
    lockScroll: true,
    backdropBlur: false,
    destroyOnClose: false,
    zIndexBase: 1050,
    onBeforeOpen: null,
    onOpen: null,
    onBeforeClose: null,
    onClose: null
  };

  function isElement(val) {
    return typeof Element !== 'undefined' && val instanceof Element;
  }

  function lockBodyScroll() {
    if (scrollLocked || typeof document === 'undefined') return;
    const docEl = document.documentElement;
    const body = document.body;
    const scrollbarWidth = window.innerWidth - docEl.clientWidth;

    savedBodyOverflow = body.style.overflow;
    savedBodyPaddingRight = body.style.paddingRight;

    if (scrollbarWidth > 0) {
      const computedPad = parseFloat(window.getComputedStyle(body).paddingRight) || 0;
      body.style.paddingRight = (computedPad + scrollbarWidth) + 'px';
    }
    body.style.overflow = 'hidden';
    body.classList.add('velo-modal-open');
    scrollLocked = true;
  }

  function unlockBodyScroll() {
    if (!scrollLocked || typeof document === 'undefined') return;
    const hasScrollLockingModal = openStack.some(function (m) {
      return m.options.lockScroll;
    });
    if (hasScrollLockingModal) return;

    const body = document.body;
    body.style.overflow = savedBodyOverflow;
    body.style.paddingRight = savedBodyPaddingRight;
    body.classList.remove('velo-modal-open');
    scrollLocked = false;
  }

  function handleGlobalKeydown(e) {
    if (openStack.length === 0) return;
    const topModal = openStack[openStack.length - 1];

    if (e.key === 'Escape' || e.key === 'Esc') {
      if (topModal.options.closeOnEscape) {
        e.preventDefault();
        e.stopPropagation();
        topModal.close('escape');
      }
      return;
    }

    if (e.key === 'Tab' && topModal.options.trapFocus) {
      topModal._handleFocusTrap(e);
    }
  }

  function attachGlobalListeners() {
    if (globalListenersAttached || typeof document === 'undefined') return;
    document.addEventListener('keydown', handleGlobalKeydown, true);
    globalListenersAttached = true;
  }

  function detachGlobalListenersIfEmpty() {
    if (!globalListenersAttached || openStack.length > 0 || typeof document === 'undefined') return;
    document.removeEventListener('keydown', handleGlobalKeydown, true);
    globalListenersAttached = false;
  }

  class VeloModal {
    constructor(options) {
      if (typeof options === 'string') {
        options = { content: options };
      }
      this.options = Object.assign({}, DEFAULTS, options || {});
      this.uid = ++instanceCounter;
      this.id = this.options.id || ('velo-modal-' + this.uid);
      this.isOpen = false;
      this.isDestroyed = false;
      this._previousActiveElement = null;
      this._pointerDownOnBackdrop = false;
      this._closeTimer = null;
      this._templateRestore = null;

      this.el = null;
      this.dialogEl = null;
      this.headerEl = null;
      this.titleEl = null;
      this.closeBtnEl = null;
      this.bodyEl = null;
      this.footerEl = null;

      this._onPointerDown = this._onPointerDown.bind(this);
      this._onClick = this._onClick.bind(this);
      this._onCloseBtnClick = this._onCloseBtnClick.bind(this);
    }

    _buildDOM() {
      if (this.el) return;

      const root = document.createElement('div');
      root.id = this.id;
      root.className = 'velo-modal';
      root.setAttribute('aria-hidden', 'true');

      this._applyContainerClasses(root);

      const dialog = document.createElement('div');
      dialog.className = 'velo-modal__dialog';
      dialog.setAttribute('role', this.options.role || 'dialog');
      dialog.setAttribute('aria-modal', 'true');
      dialog.setAttribute('tabindex', '-1');

      const knownSizes = ['sm', 'md', 'lg', 'xl', 'full'];
      if (this.options.size && knownSizes.indexOf(this.options.size) === -1) {
        dialog.style.maxWidth = this.options.size;
      }

      // Header
      const header = document.createElement('div');
      header.className = 'velo-modal__header';

      const title = document.createElement('h2');
      title.className = 'velo-modal__title';
      title.id = this.id + '-title';

      const closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.className = 'velo-modal__close';
      closeBtn.setAttribute('aria-label', this.options.closeButtonAriaLabel);
      closeBtn.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>';
      closeBtn.addEventListener('click', this._onCloseBtnClick);

      header.appendChild(title);
      header.appendChild(closeBtn);

      // Body
      const body = document.createElement('div');
      body.className = 'velo-modal__body';
      body.id = this.id + '-body';

      // Footer
      const footer = document.createElement('div');
      footer.className = 'velo-modal__footer';

      dialog.appendChild(header);
      dialog.appendChild(body);
      dialog.appendChild(footer);
      root.appendChild(dialog);

      root.addEventListener('pointerdown', this._onPointerDown);
      root.addEventListener('click', this._onClick);

      this.el = root;
      this.dialogEl = dialog;
      this.headerEl = header;
      this.titleEl = title;
      this.closeBtnEl = closeBtn;
      this.bodyEl = body;
      this.footerEl = footer;

      this.setTitle(this.options.title);
      this.setContent(this.options.content);
      this.setFooter(this.options.footer);
      this._syncHeaderVisibility();
      this._syncAriaLabels();
    }

    _applyContainerClasses(root) {
      const classes = ['velo-modal'];
      const knownSizes = ['sm', 'md', 'lg', 'xl', 'full'];
      const sizeClass = knownSizes.indexOf(this.options.size) !== -1 ? this.options.size : 'custom';

      classes.push('velo-modal--size-' + sizeClass);
      classes.push('velo-modal--pos-' + (this.options.position || 'center'));
      classes.push('velo-modal--anim-' + (this.options.animation || 'zoom'));
      classes.push('velo-modal--theme-' + (this.options.theme || 'light'));

      if (this.options.backdropBlur) {
        classes.push('velo-modal--blur');
      }
      if (this.options.className) {
        classes.push(this.options.className);
      }
      root.className = classes.join(' ');
    }

    _syncHeaderVisibility() {
      if (!this.headerEl) return;
      const hasTitle = Boolean(this.options.title);
      const showClose = Boolean(this.options.showCloseButton);
      this.titleEl.style.display = hasTitle ? '' : 'none';
      this.closeBtnEl.style.display = showClose ? '' : 'none';
      this.headerEl.style.display = (hasTitle || showClose) ? '' : 'none';
    }

    _syncAriaLabels() {
      if (!this.dialogEl) return;
      if (this.options.title) {
        this.dialogEl.setAttribute('aria-labelledby', this.titleEl.id);
      } else {
        this.dialogEl.removeAttribute('aria-labelledby');
      }
      this.dialogEl.setAttribute('aria-describedby', this.bodyEl.id);
    }

    _onPointerDown(e) {
      // Track if pointer down started directly on the backdrop (not inside dialog)
      this._pointerDownOnBackdrop = (e.target === this.el);
    }

    _onClick(e) {
      if (!this.isOpen || !this.options.closeOnBackdrop) return;
      if (e.target === this.el && this._pointerDownOnBackdrop) {
        this.close('backdrop');
      }
      this._pointerDownOnBackdrop = false;
    }

    _onCloseBtnClick() {
      this.close('button');
    }

    _handleFocusTrap(e) {
      if (!this.dialogEl) return;
      const focusables = Array.prototype.slice.call(
        this.dialogEl.querySelectorAll(FOCUSABLE_SELECTOR)
      ).filter(function (el) {
        return el.offsetParent !== null || el === document.activeElement;
      });

      if (focusables.length === 0) {
        e.preventDefault();
        this.dialogEl.focus();
        return;
      }

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement;

      if (e.shiftKey) {
        if (active === first || !this.dialogEl.contains(active)) {
          e.preventDefault();
          last.focus();
        }
      } else {
        if (active === last || !this.dialogEl.contains(active)) {
          e.preventDefault();
          first.focus();
        }
      }
    }

    _dispatchEvent(name, detail) {
      if (!this.el || typeof CustomEvent === 'undefined') return;
      this.el.dispatchEvent(new CustomEvent('velo:' + name, {
        bubbles: true,
        detail: Object.assign({ modal: this }, detail || {})
      }));
    }

    setTitle(title) {
      this.options.title = title || '';
      if (!this.titleEl) return this;
      this.titleEl.textContent = this.options.title;
      this._syncHeaderVisibility();
      this._syncAriaLabels();
      return this;
    }

    setContent(content) {
      this.options.content = content;
      if (!this.bodyEl) return this;

      this._restoreTemplateIfAny();
      this.bodyEl.innerHTML = '';

      if (typeof content === 'function') {
        const result = content(this);
        if (result && typeof result.then === 'function') {
          this.setLoading(true);
          result.then((resolved) => {
            this.setLoading(false);
            this.setContent(resolved);
          }).catch((err) => {
            this.setLoading(false);
            this.bodyEl.innerHTML = '<p class="velo-modal__error"></p>';
            this.bodyEl.querySelector('.velo-modal__error').textContent = err && err.message ? err.message : 'Failed to load content.';
          });
          return this;
        }
        content = result;
      }

      if (isElement(content)) {
        if (content.tagName === 'TEMPLATE') {
          this.bodyEl.appendChild(content.content.cloneNode(true));
        } else {
          this._templateRestore = {
            node: content,
            parent: content.parentNode,
            nextSibling: content.nextSibling,
            wasHidden: content.hidden,
            display: content.style.display
          };
          content.hidden = false;
          if (content.style.display === 'none') {
            content.style.display = '';
          }
          this.bodyEl.appendChild(content);
        }
      } else if (typeof content === 'string') {
        const trimmed = content.trim();
        if (trimmed.startsWith('#') && !trimmed.includes(' ') && typeof document !== 'undefined') {
          const target = document.querySelector(trimmed);
          if (target) {
            return this.setContent(target);
          }
        }
        this.bodyEl.innerHTML = content;
      } else if (content !== null && content !== undefined) {
        this.bodyEl.textContent = String(content);
      }

      return this;
    }

    _restoreTemplateIfAny() {
      if (!this._templateRestore) return;
      const r = this._templateRestore;
      r.node.hidden = r.wasHidden;
      r.node.style.display = r.display;
      if (r.parent) {
        r.parent.insertBefore(r.node, r.nextSibling);
      }
      this._templateRestore = null;
    }

    setFooter(footer) {
      this.options.footer = footer;
      if (!this.footerEl) return this;
      this.footerEl.innerHTML = '';

      if (!footer) {
        this.footerEl.style.display = 'none';
        return this;
      }

      this.footerEl.style.display = '';
      if (isElement(footer)) {
        this.footerEl.appendChild(footer);
      } else if (typeof footer === 'string') {
        this.footerEl.innerHTML = footer;
      }
      return this;
    }

    setLoading(isLoading) {
      if (!this.bodyEl) return this;
      if (isLoading) {
        this.el.classList.add('velo-modal--loading');
        this.bodyEl.innerHTML = '<div class="velo-modal__spinner" role="status" aria-label="Loading"></div>';
      } else {
        this.el.classList.remove('velo-modal--loading');
      }
      return this;
    }

    open() {
      if (this.isDestroyed || this.isOpen) return this;

      if (typeof this.options.onBeforeOpen === 'function') {
        const shouldOpen = this.options.onBeforeOpen(this);
        if (shouldOpen === false) return this;
      }

      if (this._closeTimer) {
        clearTimeout(this._closeTimer);
        this._closeTimer = null;
      }

      this._buildDOM();

      if (!this.el.parentNode) {
        document.body.appendChild(this.el);
      }

      this._previousActiveElement = document.activeElement;

      const stackIndex = openStack.length;
      this.el.style.zIndex = String((this.options.zIndexBase || 1050) + (stackIndex * 10));
      openStack.push(this);

      if (this.options.lockScroll) {
        lockBodyScroll();
      }
      attachGlobalListeners();

      this.isOpen = true;
      this.el.setAttribute('aria-hidden', 'false');

      // Force reflow for CSS transition
      void this.el.offsetWidth;
      this.el.classList.add('is-open');

      // Move focus into dialog
      if (this.options.trapFocus) {
        const focusables = this.dialogEl.querySelectorAll(FOCUSABLE_SELECTOR);
        const firstFocusable = Array.prototype.find.call(focusables, function (el) {
          return el.offsetParent !== null && !el.classList.contains('velo-modal__close');
        });
        const target = firstFocusable || this.closeBtnEl || this.dialogEl;
        if (target && typeof target.focus === 'function') {
          try {
            target.focus({ preventScroll: true });
          } catch (_) {
            target.focus();
          }
        }
      }

      this._dispatchEvent('open');
      if (typeof this.options.onOpen === 'function') {
        this.options.onOpen(this);
      }

      return this;
    }

    close(reason) {
      if (!this.isOpen) return this;
      const closeReason = reason || 'api';

      if (typeof this.options.onBeforeClose === 'function') {
        const shouldClose = this.options.onBeforeClose(this, closeReason);
        if (shouldClose === false) return this;
      }

      this.isOpen = false;
      this.el.classList.remove('is-open');
      this.el.setAttribute('aria-hidden', 'true');

      const idx = openStack.indexOf(this);
      if (idx !== -1) {
        openStack.splice(idx, 1);
      }

      unlockBodyScroll();
      detachGlobalListenersIfEmpty();

      if (this.options.restoreFocus && this._previousActiveElement && typeof this._previousActiveElement.focus === 'function') {
        try {
          this._previousActiveElement.focus({ preventScroll: true });
        } catch (_) {
          this._previousActiveElement.focus();
        }
      }
      this._previousActiveElement = null;

      this._dispatchEvent('close', { reason: closeReason });
      if (typeof this.options.onClose === 'function') {
        this.options.onClose(this, closeReason);
      }

      if (this.options.destroyOnClose) {
        const delay = this.options.animation === 'none' ? 0 : 280;
        this._closeTimer = setTimeout(() => {
          this.destroy();
        }, delay);
      }

      return this;
    }

    toggle() {
      return this.isOpen ? this.close('toggle') : this.open();
    }

    destroy() {
      if (this.isDestroyed) return;
      if (this.isOpen) {
        this.options.destroyOnClose = false;
        this.close('destroy');
      }
      if (this._closeTimer) {
        clearTimeout(this._closeTimer);
        this._closeTimer = null;
      }
      this._restoreTemplateIfAny();

      if (this.el) {
        this.el.removeEventListener('pointerdown', this._onPointerDown);
        this.el.removeEventListener('click', this._onClick);
        if (this.closeBtnEl) {
          this.closeBtnEl.removeEventListener('click', this._onCloseBtnClick);
        }
        if (this.el.parentNode) {
          this.el.parentNode.removeChild(this.el);
        }
      }

      this.el = null;
      this.dialogEl = null;
      this.headerEl = null;
      this.titleEl = null;
      this.closeBtnEl = null;
      this.bodyEl = null;
      this.footerEl = null;
      this.isDestroyed = true;
    }

    // Static helpers
    static open(options) {
      const merged = Object.assign({ destroyOnClose: true }, typeof options === 'string' ? { content: options } : options);
      const modal = new VeloModal(merged);
      return modal.open();
    }

    static closeAll(reason) {
      const copy = openStack.slice().reverse();
      copy.forEach(function (modal) {
        modal.close(reason || 'closeAll');
      });
    }

    static getOpenModals() {
      return openStack.slice();
    }

    static alert(message, options) {
      return new Promise(function (resolve) {
        const opts = Object.assign({
          title: 'Notice',
          size: 'sm',
          role: 'alertdialog',
          confirmText: 'OK',
          destroyOnClose: true
        }, options || {});

        const footer = document.createElement('div');
        footer.className = 'velo-modal__actions';
        const okBtn = document.createElement('button');
        okBtn.type = 'button';
        okBtn.className = 'velo-btn velo-btn--primary';
        okBtn.textContent = opts.confirmText;
        footer.appendChild(okBtn);

        let settled = false;
        const modal = new VeloModal(Object.assign({}, opts, {
          content: message,
          footer: footer,
          onClose: function (_, reason) {
            if (!settled) {
              settled = true;
              resolve(reason === 'confirm');
            }
            if (typeof opts.onClose === 'function') opts.onClose(modal, reason);
          }
        }));

        okBtn.addEventListener('click', function () {
          settled = true;
          modal.close('confirm');
          resolve(true);
        });

        modal.open();
      });
    }

    static confirm(message, options) {
      return new Promise(function (resolve) {
        const opts = Object.assign({
          title: 'Confirm',
          size: 'sm',
          role: 'alertdialog',
          confirmText: 'Confirm',
          cancelText: 'Cancel',
          danger: false,
          destroyOnClose: true
        }, options || {});

        const footer = document.createElement('div');
        footer.className = 'velo-modal__actions';

        const cancelBtn = document.createElement('button');
        cancelBtn.type = 'button';
        cancelBtn.className = 'velo-btn velo-btn--ghost';
        cancelBtn.textContent = opts.cancelText;

        const confirmBtn = document.createElement('button');
        confirmBtn.type = 'button';
        confirmBtn.className = 'velo-btn ' + (opts.danger ? 'velo-btn--danger' : 'velo-btn--primary');
        confirmBtn.textContent = opts.confirmText;

        footer.appendChild(cancelBtn);
        footer.appendChild(confirmBtn);

        let settled = false;
        const modal = new VeloModal(Object.assign({}, opts, {
          content: message,
          footer: footer,
          onClose: function (_, reason) {
            if (!settled) {
              settled = true;
              resolve(false);
            }
            if (typeof opts.onClose === 'function') opts.onClose(modal, reason);
          }
        }));

        cancelBtn.addEventListener('click', function () {
          settled = true;
          modal.close('cancel');
          resolve(false);
        });

        confirmBtn.addEventListener('click', function () {
          settled = true;
          modal.close('confirm');
          resolve(true);
        });

        modal.open();
      });
    }

    static prompt(message, options) {
      return new Promise(function (resolve) {
        const opts = Object.assign({
          title: 'Input',
          size: 'sm',
          defaultValue: '',
          placeholder: '',
          confirmText: 'Submit',
          cancelText: 'Cancel',
          destroyOnClose: true
        }, options || {});

        const wrap = document.createElement('div');
        if (message) {
          const p = document.createElement('p');
          p.className = 'velo-modal__prompt-msg';
          p.textContent = message;
          wrap.appendChild(p);
        }

        const input = document.createElement('input');
        input.type = 'text';
        input.className = 'velo-input';
        input.value = opts.defaultValue || '';
        input.placeholder = opts.placeholder || '';
        wrap.appendChild(input);

        const footer = document.createElement('div');
        footer.className = 'velo-modal__actions';

        const cancelBtn = document.createElement('button');
        cancelBtn.type = 'button';
        cancelBtn.className = 'velo-btn velo-btn--ghost';
        cancelBtn.textContent = opts.cancelText;

        const submitBtn = document.createElement('button');
        submitBtn.type = 'button';
        submitBtn.className = 'velo-btn velo-btn--primary';
        submitBtn.textContent = opts.confirmText;

        footer.appendChild(cancelBtn);
        footer.appendChild(submitBtn);

        let settled = false;
        const modal = new VeloModal(Object.assign({}, opts, {
          content: wrap,
          footer: footer,
          onClose: function (_, reason) {
            if (!settled) {
              settled = true;
              resolve(null);
            }
            if (typeof opts.onClose === 'function') opts.onClose(modal, reason);
          }
        }));

        function submit() {
          settled = true;
          const val = input.value;
          modal.close('confirm');
          resolve(val);
        }

        submitBtn.addEventListener('click', submit);
        cancelBtn.addEventListener('click', function () {
          settled = true;
          modal.close('cancel');
          resolve(null);
        });
        input.addEventListener('keydown', function (e) {
          if (e.key === 'Enter') {
            e.preventDefault();
            submit();
          }
        });

        modal.open();
      });
    }

    static init(selector) {
      if (typeof document === 'undefined') return [];
      const triggers = document.querySelectorAll(selector || '[data-velo-open]');
      const instances = [];

      triggers.forEach(function (trigger) {
        if (trigger._veloBound) return;
        trigger._veloBound = true;

        trigger.addEventListener('click', function (e) {
          e.preventDefault();
          const targetSelector = trigger.getAttribute('data-velo-open');
          const opts = {
            title: trigger.getAttribute('data-velo-title') || '',
            content: targetSelector || '',
            size: trigger.getAttribute('data-velo-size') || 'md',
            position: trigger.getAttribute('data-velo-position') || 'center',
            animation: trigger.getAttribute('data-velo-animation') || 'zoom',
            theme: trigger.getAttribute('data-velo-theme') || 'light',
            closeOnEscape: trigger.getAttribute('data-velo-esc') !== 'false',
            closeOnBackdrop: trigger.getAttribute('data-velo-backdrop') !== 'false',
            destroyOnClose: true
          };
          const instance = new VeloModal(opts);
          instances.push(instance);
          instance.open();
        });
      });

      return instances;
    }
  }

  return VeloModal;
}));
