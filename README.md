# VeloModal

Lightweight, customizable, zero-dependency JavaScript modal plugin.

- **Esc & Backdrop Close**: Closes on `Escape` key press and outside backdrop clicks (drag-safe: selecting text inside the modal and releasing outside won't accidentally close it).
- **Stacked Modals**: Open multiple modals at once; `Escape` closes only the topmost modal.
- **Accessible (A11y)**: Full `role="dialog"` / `alertdialog`, `aria-modal="true"`, `Tab` focus trapping, and focus restoration on close.
- **Scroll Lock**: Prevents background scrolling with automatic scrollbar-width compensation (zero layout shift).
- **Dynamic Content**: Supports HTML strings, DOM elements, `<template>` / `#selector`, and async functions with built-in loading spinner.
- **Positions & Themes**: Center, Top, Bottom Sheet, Left/Right Drawers, plus Light, Dark, Glass, and Auto themes.
- **Built-in Dialogs**: `VeloModal.alert()`, `VeloModal.confirm()`, and `VeloModal.prompt()` returning Promises.

## Quick Start

### Browser (`<script>`)

```html
<link rel="stylesheet" href="dist/velo-modal.css" />
<script src="dist/velo-modal.js"></script>
<script>
  const modal = new VeloModal({
    title: 'Hello VeloModal',
    content: '<p>Press <strong>Esc</strong> or click outside to close.</p>',
    closeOnEscape: true,
    closeOnBackdrop: true
  });
  modal.open();
</script>
```

### ES Module

```js
import VeloModal from './dist/velo-modal.esm.js';

VeloModal.confirm('Are you sure you want to continue?', {
  title: 'Confirmation',
  danger: true
}).then((confirmed) => {
  console.log('Confirmed:', confirmed);
});
```

## Build & Test

```bash
npm run build
npm test
```

## License

MIT © 2026 VeloModal Contributors
