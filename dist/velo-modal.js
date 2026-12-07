/**
 * VeloModal - Lightweight, customizable, zero-dependency JavaScript modal plugin.
 * Supports Esc key closing, backdrop click-outside closing (drag-safe),
 * stacked modals, focus trapping, scroll locking, draggable header,
 * maximize toggle, auto-close progress bar, and dynamic updates.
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
    maximizable: false,
    maximizeButtonAriaLabel: 'Toggle fullscreen',
    draggable: false,
    autoClose: 0, // ms (0 = disabled)
    showProgress: true,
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
      this.isMaximized = false;
      this.isDestroyed = false;
      this._previousActiveElement = null;
      this._pointerDownOnBackdrop = false;
      this._closeTimer = null;
      this._templateRestore = null;

      // Auto-close timer state
      this._autoCloseTimer = null;
      this._autoCloseRemaining = 0;
      this._autoCloseStartedAt = 0;

      // Drag state
      this._dragState = null;

      this.el = null;
      this.dialogEl = null;
      this.progressEl = null;
      this.headerEl = null;
      this.titleEl = null;
      this.maxBtnEl = null;
      this.closeBtnEl = null;
      this.bodyEl = null;
      this.footerEl = null;

      this._onPointerDown = this._onPointerDown.bind(this);
      this._onClick = this._onClick.bind(this);
      this._onCloseBtnClick = this._onCloseBtnClick.bind(this);
      this._onMaxBtnClick = this._onMaxBtnClick.bind(this);
      this._onHeaderPointerDown = this._onHeaderPointerDown.bind(this);
      this._onDocumentPointerMove = this._onDocumentPointerMove.bind(this);
      this._onDocumentPointerUp = this._onDocumentPointerUp.bind(this);
      this._pauseAutoClose = this._pauseAutoClose.bind(this);
      this._resumeAutoClose = this._resumeAutoClose.bind(this);
    }

    _buildDOM() {
      if (this.el) return;

      const root = document.createElement('div');
      root.id = this.id;
      root.className = 'velo-modal';
      root.setAttribute('aria-hidden', 'true');

      const dialog = document.createElement('div');
      dialog.className = 'velo-modal__dialog';
      dialog.setAttribute('role', this.options.role || 'dialog');
      dialog.setAttribute('aria-modal', 'true');
      dialog.setAttribute('tabindex', '-1');

      // Progress bar (for autoClose)
      const progress = document.createElement('div');
      progress.className = 'velo-modal__progress';
      progress.style.display = 'none';

      // Header
      const header = document.createElement('div');
      header.className = 'velo-modal__header';

      const title = document.createElement('h2');
      title.className = 'velo-modal__title';
      title.id = this.id + '-title';

      const headerActions = document.createElement('div');
      headerActions.className = 'velo-modal__header-actions';

      const maxBtn = document.createElement('button');
      maxBtn.type = 'button';
      maxBtn.className = 'velo-modal__icon-btn velo-modal__maximize';
      maxBtn.setAttribute('aria-label', this.options.maximizeButtonAriaLabel);
      maxBtn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 3 21 3 21 9"></polyline><polyline points="9 21 3 21 3 15"></polyline><line x1="21" y1="3" x2="14" y2="10"></line><line x1="3" y1="21" x2="10" y2="14"></line></svg>';
      maxBtn.addEventListener('click', this._onMaxBtnClick);

      const closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.className = 'velo-modal__icon-btn velo-modal__close';
      closeBtn.setAttribute('aria-label', this.options.closeButtonAriaLabel);
      closeBtn.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>';
      closeBtn.addEventListener('click', this._onCloseBtnClick);

      headerActions.appendChild(maxBtn);
      headerActions.appendChild(closeBtn);
      header.appendChild(title);
      header.appendChild(headerActions);

      // Body
      const body = document.createElement('div');
      body.className = 'velo-modal__body';
      body.id = this.id + '-body';

      // Footer
      const footer = document.createElement('div');
      footer.className = 'velo-modal__footer';

      dialog.appendChild(progress);
      dialog.appendChild(header);
      dialog.appendChild(body);
      dialog.appendChild(footer);
      root.appendChild(dialog);

      root.addEventListener('pointerdown', this._onPointerDown);
      root.addEventListener('click', this._onClick);
      header.addEventListener('pointerdown', this._onHeaderPointerDown);
      dialog.addEventListener('mouseenter', this._pauseAutoClose);
      dialog.addEventListener('mouseleave', this._resumeAutoClose);
      dialog.addEventListener('focusin', this._pauseAutoClose);
      dialog.addEventListener('focusout', this._resumeAutoClose);

      this.el = root;
      this.dialogEl = dialog;
      this.progressEl = progress;
      this.headerEl = header;
      this.titleEl = title;
      this.maxBtnEl = maxBtn;
      this.closeBtnEl = closeBtn;
      this.bodyEl = body;
      this.footerEl = footer;

      this._applyContainerClasses(root);
      this._applyDialogSize();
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

      if (this.options.backdropBlur) classes.push('velo-modal--blur');
      if (this.options.draggable) classes.push('velo-modal--draggable');
      if (this.isMaximized) classes.push('velo-modal--maximized');
      if (this.isOpen) classes.push('is-open');
      if (this.options.className) classes.push(this.options.className);
      root.className = classes.join(' ');
    }

    _applyDialogSize() {
      if (!this.dialogEl) return;
      const knownSizes = ['sm', 'md', 'lg', 'xl', 'full'];
      if (this.options.size && knownSizes.indexOf(this.options.size) === -1) {
        this.dialogEl.style.maxWidth = this.options.size;
      } else {
        this.dialogEl.style.maxWidth = '';
      }
    }

    _syncHeaderVisibility() {
      if (!this.headerEl) return;
      const hasTitle = Boolean(this.options.title);
      const showClose = Boolean(this.options.showCloseButton);
      const showMax = Boolean(this.options.maximizable);
      this.titleEl.style.display = hasTitle ? '' : 'none';
      this.maxBtnEl.style.display = showMax ? '' : 'none';
      this.closeBtnEl.style.display = showClose ? '' : 'none';
      this.headerEl.style.display = (hasTitle || showClose || showMax) ? '' : 'none';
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
      this._pointerDownOnBackdrop = (e.target === this.el);
    }

    _onClick(e) {
      if (!this.isOpen) return;

      // Declarative [data-velo-close] inside modal
      const closeTrigger = e.target && e.target.closest ? e.target.closest('[data-velo-close]') : null;
      if (closeTrigger && this.dialogEl && this.dialogEl.contains(closeTrigger)) {
        e.preventDefault();
        this.close('attribute');
        return;
      }

      if (!this.options.closeOnBackdrop) return;
      if (e.target === this.el && this._pointerDownOnBackdrop) {
        this.close('backdrop');
      }
      this._pointerDownOnBackdrop = false;
    }

    _onCloseBtnClick() {
      this.close('button');
    }

    _onMaxBtnClick() {
      this.toggleMaximize();
    }

    toggleMaximize() {
      if (!this.el || !this.dialogEl) return this;
      this.isMaximized = !this.isMaximized;
      if (this.isMaximized) {
        this.dialogEl.style.transform = '';
      }
      this._applyContainerClasses(this.el);
      this._dispatchEvent('maximize', { maximized: this.isMaximized });
      return this;
    }

    _onHeaderPointerDown(e) {
      if (!this.options.draggable || this.isMaximized || e.button !== 0) return;
      if (e.target && e.target.closest && e.target.closest('button, a, input, select')) return;

      const style = window.getComputedStyle ? window.getComputedStyle(this.dialogEl) : null;
      let startX = 0;
      let startY = 0;
      if (style && style.transform && style.transform !== 'none') {
        const match = style.transform.match(/matrix\(([^)]+)\)/);
        if (match) {
          const parts = match[1].split(',').map(Number);
          startX = parts[4] || 0;
          startY = parts[5] || 0;
        }
      }

      this._dragState = {
        pointerX: e.clientX,
        pointerY: e.clientY,
        offsetX: startX,
        offsetY: startY
      };
      this.el.classList.add('velo-modal--dragging');
      document.addEventListener('pointermove', this._onDocumentPointerMove);
      document.addEventListener('pointerup', this._onDocumentPointerUp);
    }

    _onDocumentPointerMove(e) {
      if (!this._dragState || !this.dialogEl) return;
      const dx = e.clientX - this._dragState.pointerX;
      const dy = e.clientY - this._dragState.pointerY;
      const nx = this._dragState.offsetX + dx;
      const ny = this._dragState.offsetY + dy;
      this.dialogEl.style.transform = 'translate3d(' + nx + 'px, ' + ny + 'px, 0)';
    }

    _onDocumentPointerUp() {
      if (!this._dragState) return;
      this._dragState = null;
      if (this.el) this.el.classList.remove('velo-modal--dragging');
      document.removeEventListener('pointermove', this._onDocumentPointerMove);
      document.removeEventListener('pointerup', this._onDocumentPointerUp);
    }

    _startAutoClose() {
      this._clearAutoClose();
      const ms = Number(this.options.autoClose) || 0;
      if (ms <= 0 || !this.isOpen) return;

      this._autoCloseRemaining = ms;
      this._autoCloseStartedAt = Date.now();

      if (this.progressEl && this.options.showProgress) {
        this.progressEl.style.display = 'block';
        this.progressEl.style.transition = 'none';
        this.progressEl.style.transform = 'scaleX(1)';
        void this.progressEl.offsetWidth;
        this.progressEl.style.transition = 'transform ' + ms + 'ms linear';
        this.progressEl.style.transform = 'scaleX(0)';
      }

      this._autoCloseTimer = setTimeout(() => {
        this.close('timeout');
      }, ms);
    }

    _pauseAutoClose() {
      if (!this._autoCloseTimer) return;
      clearTimeout(this._autoCloseTimer);
      this._autoCloseTimer = null;
      const elapsed = Date.now() - this._autoCloseStartedAt;
      this._autoCloseRemaining = Math.max(0, this._autoCloseRemaining - elapsed);

      if (this.progressEl && this.options.showProgress && this.options.autoClose > 0) {
        const ratio = this._autoCloseRemaining / this.options.autoClose;
        this.progressEl.style.transition = 'none';
        this.progressEl.style.transform = 'scaleX(' + ratio + ')';
      }
    }

    _resumeAutoClose() {
      if (this._autoCloseTimer || this._autoCloseRemaining <= 0 || !this.isOpen) return;
      this._autoCloseStartedAt = Date.now();

      if (this.progressEl && this.options.showProgress) {
        void this.progressEl.offsetWidth;
        this.progressEl.style.transition = 'transform ' + this._autoCloseRemaining + 'ms linear';
        this.progressEl.style.transform = 'scaleX(0)';
      }

      this._autoCloseTimer = setTimeout(() => {
        this.close('timeout');
      }, this._autoCloseRemaining);
    }

    _clearAutoClose() {
      if (this._autoCloseTimer) {
        clearTimeout(this._autoCloseTimer);
        this._autoCloseTimer = null;
      }
      this._autoCloseRemaining = 0;
      if (this.progressEl) {
        this.progressEl.style.display = 'none';
        this.progressEl.style.transition = 'none';
      }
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

    update(partialOptions) {
      if (!partialOptions || typeof partialOptions !== 'object') return this;
      Object.assign(this.options, partialOptions);
      if (!this.el) return this;

      if ('title' in partialOptions) this.setTitle(this.options.title);
      if ('content' in partialOptions) this.setContent(this.options.content);
      if ('footer' in partialOptions) this.setFooter(this.options.footer);
      this._applyContainerClasses(this.el);
      this._applyDialogSize();
      this._syncHeaderVisibility();
      this._syncAriaLabels();
      return this;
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

      if (this.dialogEl) {
        this.dialogEl.style.transform = '';
      }
      this.isMaximized = false;
      this._applyContainerClasses(this.el);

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

      void this.el.offsetWidth;
      this.el.classList.add('is-open');

      if (this.options.trapFocus) {
        const focusables = this.dialogEl.querySelectorAll(FOCUSABLE_SELECTOR);
        const firstFocusable = Array.prototype.find.call(focusables, function (el) {
          return el.offsetParent !== null && !el.classList.contains('velo-modal__icon-btn');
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

      if (this.options.autoClose > 0) {
        this._startAutoClose();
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

      this._clearAutoClose();
      this._onDocumentPointerUp();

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
      this._clearAutoClose();
      this._onDocumentPointerUp();
      this._restoreTemplateIfAny();

      if (this.el) {
        this.el.removeEventListener('pointerdown', this._onPointerDown);
        this.el.removeEventListener('click', this._onClick);
        if (this.headerEl) {
          this.headerEl.removeEventListener('pointerdown', this._onHeaderPointerDown);
        }
        if (this.dialogEl) {
          this.dialogEl.removeEventListener('mouseenter', this._pauseAutoClose);
          this.dialogEl.removeEventListener('mouseleave', this._resumeAutoClose);
          this.dialogEl.removeEventListener('focusin', this._pauseAutoClose);
          this.dialogEl.removeEventListener('focusout', this._resumeAutoClose);
        }
        if (this.closeBtnEl) {
          this.closeBtnEl.removeEventListener('click', this._onCloseBtnClick);
        }
        if (this.maxBtnEl) {
          this.maxBtnEl.removeEventListener('click', this._onMaxBtnClick);
        }
        if (this.el.parentNode) {
          this.el.parentNode.removeChild(this.el);
        }
      }

      this.el = null;
      this.dialogEl = null;
      this.progressEl = null;
      this.headerEl = null;
      this.titleEl = null;
      this.maxBtnEl = null;
      this.closeBtnEl = null;
      this.bodyEl = null;
      this.footerEl = null;
      this.isDestroyed = true;
    }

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
            draggable: trigger.getAttribute('data-velo-draggable') === 'true',
            maximizable: trigger.getAttribute('data-velo-maximizable') === 'true',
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
