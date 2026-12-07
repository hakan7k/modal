(function () {
  'use strict';

  const TRANSLATIONS = {
    en: {
      'nav.demos': 'Demos',
      'nav.playground': 'Playground',
      'nav.api': 'API',
      'nav.install': 'Install',
      'hero.badge': 'Zero-Dependency • Accessible • MIT Licensed',
      'hero.title': 'Customizable Dynamic Modals for Modern Web',
      'hero.subtitle': 'A lightweight vanilla JavaScript plugin for dialogs, drawers, and bottom sheets. Closes cleanly on Esc or outside clicks, traps focus, locks scroll, and stacks effortlessly.',
      'hero.ctaPrimary': 'Launch Live Modal',
      'hero.ctaSecondary': 'Open Playground',
      'hero.statDeps': 'Dependencies',
      'hero.statA11y': 'ARIA & Focus Trap',
      'hero.statClose': 'Drag-Safe Closing',
      'demos.title': 'Interactive Demo Gallery',
      'demos.subtitle': 'Try different modal behaviors—press Esc or click outside the dialog to close.',
      'demos.basicTitle': 'Basic & Esc / Backdrop',
      'demos.basicDesc': 'Standard centered modal that closes on Escape key, close button, or clicking outside.',
      'demos.stackedTitle': 'Stacked Modals',
      'demos.stackedDesc': 'Open a second modal on top of the first. Pressing Esc closes only the topmost window.',
      'demos.confirmTitle': 'Confirm & Prompt',
      'demos.confirmDesc': 'Promise-based VeloModal.confirm() and VeloModal.prompt() helpers.',
      'demos.asyncTitle': 'Async Dynamic Content',
      'demos.asyncDesc': 'Displays a loading spinner while fetching or generating content dynamically.',
      'demos.guardTitle': 'Close Guard (Unsaved Form)',
      'demos.guardDesc': 'Uses onBeforeClose to prevent accidental closing when input is dirty.',
      'demos.drawerTitle': 'Drawer & Bottom Sheet',
      'demos.drawerDesc': 'Slide-in side panels or mobile-friendly bottom sheets using the same API.',
      'demos.tryBtn': 'Try Demo',
      'demos.confirmBtn': 'Confirm',
      'demos.promptBtn': 'Prompt',
      'demos.drawerBtn': 'Right Drawer',
      'demos.sheetBtn': 'Bottom Sheet',
      'demos.dragTitle': 'Draggable & Maximizable',
      'demos.dragDesc': 'Grab the header to move the dialog freely or toggle fullscreen mode.',
      'demos.timerTitle': 'Auto-Close Timer',
      'demos.timerDesc': 'Closes automatically after 4 seconds with a progress bar that pauses on hover.',
      'demos.declTitle': 'Zero-JS HTML Attributes',
      'demos.declDesc': 'Open a <template> using data-velo-open and close with data-velo-close.',
      'demos.declBody': 'This modal was opened purely with HTML data-velo-open="#tpl-declarative" — no custom JS handler required!',
      'demos.declCloseBtn': 'Close via data-velo-close',
      'pg.title': 'Live Configurator Playground',
      'pg.subtitle': 'Customize options in real time, preview the generated code, and launch the modal.',
      'pg.size': 'Size',
      'pg.position': 'Position',
      'pg.animation': 'Animation',
      'pg.theme': 'Theme',
      'pg.esc': 'Close on Esc',
      'pg.backdrop': 'Close on Outside Click',
      'pg.closeBtn': 'Show Close Button',
      'pg.blur': 'Backdrop Blur',
      'pg.trapFocus': 'Trap Focus',
      'pg.lockScroll': 'Lock Scroll',
      'pg.draggable': 'Draggable Header',
      'pg.maximizable': 'Maximizable',
      'pg.autoClose': 'Auto-Close (4s)',
      'pg.launch': 'Launch Custom Modal',
      'pg.copy': 'Copy',
      'pg.copied': 'Copied!',
      'install.title': 'Quick Installation',
      'install.subtitle': 'Drop into any project as a classic script plugin or an ES module.',
      'api.title': 'Options & API',
      'api.subtitle': 'Every option is configurable per instance.',
      'api.colOption': 'Option',
      'api.colDefault': 'Default',
      'api.colDesc': 'Description',
      'api.optEsc': 'Closes the topmost open modal when Escape is pressed.',
      'api.optBackdrop': 'Closes when clicking outside the dialog (drag-safe).',
      'api.optSize': "'sm', 'md', 'lg', 'xl', 'full', or any CSS width (e.g. '640px').",
      'api.optPos': "'center', 'top', 'bottom', 'left', or 'right'.",
      'api.optAnim': "'zoom', 'fade', 'slide-up', 'slide-down', 'slide-left', 'slide-right', 'none'.",
      'api.optTheme': "'light', 'dark', 'glass', or 'auto' (follows system preference).",
      'api.optTrap': 'Keeps Tab navigation inside the modal and restores focus on close.',
      'api.optLock': 'Locks body scroll with scrollbar-width compensation.',
      'api.optBeforeClose': 'Callback(modal, reason); return false to cancel closing.',
      'api.optDraggable': 'Allows dragging the modal by its header.',
      'api.optMaximizable': 'Adds a fullscreen toggle button to the header.',
      'api.optAutoClose': 'Auto-close delay in ms (0 = disabled); pauses on hover.',
      'footer.license': 'MIT License'
    },
    tr: {
      'nav.demos': 'Demolar',
      'nav.playground': 'Oyun Alanı',
      'nav.api': 'API',
      'nav.install': 'Kurulum',
      'hero.badge': 'Bağımlılıksız • Erişilebilir • MIT Lisanslı',
      'hero.title': 'Modern Web İçin Özelleştirilebilir Dinamik Modallar',
      'hero.subtitle': 'Açılır pencereler, çekmeceler ve alt paneller için hafif bir saf JavaScript eklentisi. Esc tuşuyla veya dışarı tıklayınca kapanır, odağı hapseder, kaydırmayı kilitler ve katmanlı açılır.',
      'hero.ctaPrimary': 'Canlı Modal Aç',
      'hero.ctaSecondary': 'Oyun Alanına Git',
      'hero.statDeps': 'Bağımlılık',
      'hero.statA11y': 'ARIA & Odak Kilidi',
      'hero.statClose': 'Sürükleme Korumalı Kapanış',
      'demos.title': 'Etkileşimli Demo Galerisi',
      'demos.subtitle': 'Farklı modal davranışlarını deneyin — kapatmak için Esc tuşuna basın veya dışarı tıklayın.',
      'demos.basicTitle': 'Temel & Esc / Dışarı Tıklama',
      'demos.basicDesc': 'Esc tuşu, kapatma düğmesi veya pencere dışına tıklama ile kapanan standart modal.',
      'demos.stackedTitle': 'Katmanlı Modallar',
      'demos.stackedDesc': 'İlk modalın üstüne ikinci bir modal açın. Esc tuşu yalnızca en üstteki pencereyi kapatır.',
      'demos.confirmTitle': 'Onay & Girdi (Confirm / Prompt)',
      'demos.confirmDesc': 'Promise tabanlı VeloModal.confirm() ve VeloModal.prompt() yardımcıları.',
      'demos.asyncTitle': 'Asenkron Dinamik İçerik',
      'demos.asyncDesc': 'İçerik dinamik olarak yüklenirken dahili yükleme göstergesi sunar.',
      'demos.guardTitle': 'Kapanış Koruması (Kaydedilmemiş Form)',
      'demos.guardDesc': 'Form değiştiğinde yanlışlıkla kapanmayı önlemek için onBeforeClose kullanır.',
      'demos.drawerTitle': 'Yan Çekmece & Alt Panel',
      'demos.drawerDesc': 'Aynı API ile yandan kayan çekmeceler veya mobil uyumlu alt paneller oluşturun.',
      'demos.tryBtn': 'Demoyu Dene',
      'demos.confirmBtn': 'Onay',
      'demos.promptBtn': 'Girdi',
      'demos.drawerBtn': 'Sağ Çekmece',
      'demos.sheetBtn': 'Alt Panel',
      'demos.dragTitle': 'Sürüklenebilir & Tam Ekran',
      'demos.dragDesc': 'Başlıktan tutup pencereyi serbestçe sürükleyin veya tam ekrana geçin.',
      'demos.timerTitle': 'Otomatik Kapanma Zamanlayıcı',
      'demos.timerDesc': 'Üzerine gelince duraklayan ilerleme çubuğuyla 4 saniye sonra otomatik kapanır.',
      'demos.declTitle': 'JS Yazmadan HTML Nitelikleri',
      'demos.declDesc': 'data-velo-open ile <template> açın ve data-velo-close ile kapatın.',
      'demos.declBody': 'Bu modal yalnızca HTML data-velo-open="#tpl-declarative" niteliğiyle açıldı — ek JS gerekmedi!',
      'demos.declCloseBtn': 'data-velo-close ile Kapat',
      'pg.title': 'Canlı Yapılandırıcı',
      'pg.subtitle': 'Seçenekleri gerçek zamanlı değiştirin, üretilen kodu görün ve modalı başlatın.',
      'pg.size': 'Boyut',
      'pg.position': 'Konum',
      'pg.animation': 'Animasyon',
      'pg.theme': 'Tema',
      'pg.esc': 'Esc ile Kapat',
      'pg.backdrop': 'Dışarı Tıklayınca Kapat',
      'pg.closeBtn': 'Kapatma Düğmesini Göster',
      'pg.blur': 'Arka Plan Bulanıklığı',
      'pg.trapFocus': 'Odağı Hapset',
      'pg.lockScroll': 'Sayfa Kaydırmayı Kilitle',
      'pg.draggable': 'Sürüklenebilir Başlık',
      'pg.maximizable': 'Tam Ekran Düğmesi',
      'pg.autoClose': 'Otomatik Kapat (4sn)',
      'pg.launch': 'Özel Modalı Aç',
      'pg.copy': 'Kopyala',
      'pg.copied': 'Kopyalandı!',
      'install.title': 'Hızlı Kurulum',
      'install.subtitle': 'Herhangi bir projeye klasik script eklentisi veya ES modülü olarak ekleyin.',
      'api.title': 'Seçenekler & API',
      'api.subtitle': 'Her seçenek örnek bazında özelleştirilebilir.',
      'api.colOption': 'Seçenek',
      'api.colDefault': 'Varsayılan',
      'api.colDesc': 'Açıklama',
      'api.optEsc': 'Escape tuşuna basıldığında en üstteki açık modalı kapatır.',
      'api.optBackdrop': 'Pencere dışına tıklandığında kapatır (metin sürükleme korumalı).',
      'api.optSize': "'sm', 'md', 'lg', 'xl', 'full' veya herhangi bir CSS genişliği (örn. '640px').",
      'api.optPos': "'center', 'top', 'bottom', 'left' veya 'right'.",
      'api.optAnim': "'zoom', 'fade', 'slide-up', 'slide-down', 'slide-left', 'slide-right', 'none'.",
      'api.optTheme': "'light', 'dark', 'glass' veya 'auto' (sistem temasını izler).",
      'api.optTrap': 'Tab tuşuyla gezinmeyi modal içinde tutar ve kapanınca odağı geri yükler.',
      'api.optLock': 'Kaydırma çubuğu genişliğini telafi ederek arka plan kaydırmasını kilitler.',
      'api.optBeforeClose': 'Callback(modal, reason); false döndürürse kapanışı iptal eder.',
      'api.optDraggable': 'Modalın başlığından sürüklenerek taşınmasını sağlar.',
      'api.optMaximizable': 'Başlığa tam ekran büyütme/küçültme düğmesi ekler.',
      'api.optAutoClose': 'Milisaniye cinsinden otomatik kapanma süresi (0 = kapalı); üzerine gelince duraklar.',
      'footer.license': 'MIT Lisansı'
    }
  };

  let currentLang = 'en';

  function setStatus(text) {
    const el = document.getElementById('toast-status');
    if (el) el.textContent = text;
  }

  function applyLanguage(lang) {
    currentLang = lang === 'tr' ? 'tr' : 'en';
    document.documentElement.lang = currentLang;

    const dict = TRANSLATIONS[currentLang];
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      const key = el.getAttribute('data-i18n');
      if (dict[key]) {
        el.textContent = dict[key];
      }
    });

    document.querySelectorAll('.lang-btn').forEach(function (btn) {
      btn.classList.toggle('is-active', btn.getAttribute('data-lang') === currentLang);
    });

    try {
      localStorage.setItem('velo-modal-lang', currentLang);
    } catch (_) {}
  }

  // Language switcher buttons
  document.querySelectorAll('.lang-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      applyLanguage(btn.getAttribute('data-lang'));
      updatePlaygroundCode();
    });
  });

  // Always default to English on initial open unless user explicitly passed ?lang=tr
  const urlParams = new URLSearchParams(window.location.search);
  const initialLang = urlParams.get('lang') === 'tr' ? 'tr' : 'en';
  applyLanguage(initialLang);

  // Site Light/Dark Theme Switcher
  const themeBtn = document.getElementById('btn-site-theme');
  function applySiteTheme(mode) {
    if (mode === 'dark') {
      document.documentElement.setAttribute('data-site-theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-site-theme');
    }
    try { localStorage.setItem('velo-site-theme', mode); } catch (_) {}
  }
  try {
    const savedTheme = localStorage.getItem('velo-site-theme');
    if (savedTheme === 'dark') applySiteTheme('dark');
  } catch (_) {}
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      const isDark = document.documentElement.getAttribute('data-site-theme') === 'dark';
      applySiteTheme(isDark ? 'light' : 'dark');
    });
  }

  // Initialize declarative [data-velo-open] triggers
  VeloModal.init();

  // Hero Demo
  document.getElementById('btn-hero-demo').addEventListener('click', function () {
    const isTr = currentLang === 'tr';
    VeloModal.open({
      title: isTr ? 'VeloModal Canlı Demo' : 'VeloModal Live Demo',
      content: isTr
        ? '<p>Merhaba! Bu pencereyi kapatmak için klavyeden <strong>Esc</strong> tuşuna basabilir veya pencerenin <strong>dışına</strong> tıklayabilirsiniz.</p><p>Ayrıca içeride metin seçip dışarıda bıraktığınızda yanlışlıkla kapanmaz.</p>'
        : '<p>Hello! Press the <strong>Esc</strong> key on your keyboard or click <strong>outside</strong> this window to close it.</p><p>Selecting text inside and releasing outside won\'t accidentally close it.</p>',
      backdropBlur: true,
      onClose: function (_, reason) {
        setStatus((isTr ? 'Kapanış nedeni: ' : 'Closed via: ') + reason);
      }
    });
  });

  // Demo Gallery
  document.querySelectorAll('[data-demo]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const type = btn.getAttribute('data-demo');
      const isTr = currentLang === 'tr';

      if (type === 'basic') {
        VeloModal.open({
          title: isTr ? 'Temel Modal' : 'Basic Modal',
          content: isTr
            ? '<p><strong>Esc</strong> tuşuna basın, <strong>×</strong> düğmesine tıklayın veya arka plana tıklayın.</p>'
            : '<p>Press <strong>Esc</strong>, click the <strong>×</strong> button, or click the backdrop.</p>',
          backdropBlur: true
        });
      } else if (type === 'stacked') {
        const wrap = document.createElement('div');
        const p = document.createElement('p');
        p.textContent = isTr
          ? 'Bu birinci modal. Üzerine ikinci bir modal açmayı deneyin!'
          : 'This is the first modal. Try opening a second modal on top of it!';
        const openSecond = document.createElement('button');
        openSecond.type = 'button';
        openSecond.className = 'velo-btn velo-btn--primary';
        openSecond.textContent = isTr ? '2. Modalı Aç' : 'Open 2nd Modal';
        openSecond.addEventListener('click', function () {
          VeloModal.open({
            title: isTr ? 'Üstteki Modal (#2)' : 'Top Modal (#2)',
            size: 'sm',
            theme: 'dark',
            content: isTr
              ? '<p>Şimdi <strong>Esc</strong> tuşuna basın — yalnızca bu üst pencere kapanacaktır.</p>'
              : '<p>Now press <strong>Esc</strong> — only this topmost window will close.</p>'
          });
        });
        wrap.appendChild(p);
        wrap.appendChild(openSecond);
        VeloModal.open({
          title: isTr ? 'Alt Modal (#1)' : 'Base Modal (#1)',
          content: wrap
        });
      } else if (type === 'confirm') {
        VeloModal.confirm(
          isTr ? 'Bu işlemi kalıcı olarak onaylamak istiyor musunuz?' : 'Are you sure you want to proceed with this action?',
          {
            title: isTr ? 'Onay Gerekli' : 'Confirmation Required',
            confirmText: isTr ? 'Evet, Onayla' : 'Yes, Confirm',
            cancelText: isTr ? 'Vazgeç' : 'Cancel',
            danger: true
          }
        ).then(function (ok) {
          setStatus((isTr ? 'Onay sonucu: ' : 'Confirm result: ') + ok);
        });
      } else if (type === 'prompt') {
        VeloModal.prompt(
          isTr ? 'Lütfen adınızı girin:' : 'Please enter your name:',
          {
            title: isTr ? 'Kullanıcı Bilgisi' : 'User Input',
            placeholder: isTr ? 'Adınız...' : 'Your name...',
            confirmText: isTr ? 'Gönder' : 'Submit',
            cancelText: isTr ? 'İptal' : 'Cancel'
          }
        ).then(function (val) {
          setStatus((isTr ? 'Girilen değer: ' : 'Prompt value: ') + (val === null ? 'null' : val));
        });
      } else if (type === 'async') {
        VeloModal.open({
          title: isTr ? 'Asenkron Veri Yükleme' : 'Async Data Loading',
          content: function () {
            return new Promise(function (resolve) {
              setTimeout(function () {
                resolve(
                  isTr
                    ? '<p><strong>Başarılı!</strong> Dinamik içerik 750ms sonra yüklendi.</p>'
                    : '<p><strong>Success!</strong> Dynamic content loaded after 750ms.</p>'
                );
              }, 750);
            });
          }
        });
      } else if (type === 'guard') {
        const input = document.createElement('input');
        input.type = 'text';
        input.className = 'velo-input';
        input.placeholder = isTr ? 'Bir şeyler yazın ve kapatmayı deneyin...' : 'Type something then try closing...';

        const note = document.createElement('p');
        note.style.marginTop = '0';
        note.textContent = isTr
          ? 'Alan doluysa Esc veya dışarı tıklama ile kapatmaya çalıştığınızda onay istenir.'
          : 'If the input has text, trying to close via Esc or backdrop will ask for confirmation.';

        const box = document.createElement('div');
        box.appendChild(note);
        box.appendChild(input);

        let allowClose = false;
        const guardModal = new VeloModal({
          title: isTr ? 'Kaydedilmemiş Form' : 'Unsaved Form',
          content: box,
          destroyOnClose: true,
          onBeforeClose: function (m) {
            if (allowClose || !input.value.trim()) return true;
            VeloModal.confirm(
              isTr ? 'Kaydedilmemiş değişiklikler var. Yine de kapatılsın mı?' : 'You have unsaved changes. Close anyway?',
              {
                title: isTr ? 'Değişiklikleri At?' : 'Discard Changes?',
                confirmText: isTr ? 'Kapat' : 'Discard',
                cancelText: isTr ? 'Düzenlemeye Dön' : 'Keep Editing',
                danger: true
              }
            ).then(function (yes) {
              if (yes) {
                allowClose = true;
                m.close('confirmed-discard');
              }
            });
            return false;
          }
        });
        guardModal.open();
      } else if (type === 'drawer') {
        VeloModal.open({
          title: isTr ? 'Sağ Çekmece Paneli' : 'Right Drawer Panel',
          position: 'right',
          animation: 'slide-right',
          backdropBlur: true,
          content: isTr
            ? '<p>Ayarlar, sepet veya bildirimler için ideal yan çekmece düzeni. Esc veya dışarı tıklayarak kapatabilirsiniz.</p>'
            : '<p>Side drawer layout ideal for settings, carts, or notifications. Close with Esc or by clicking outside.</p>'
        });
      } else if (type === 'sheet') {
        VeloModal.open({
          title: isTr ? 'Alt Panel (Bottom Sheet)' : 'Bottom Sheet',
          position: 'bottom',
          animation: 'slide-up',
          content: isTr
            ? '<p>Mobil ve masaüstü için alt kısımdan kayarak açılan dinamik panel.</p>'
            : '<p>A dynamic bottom sheet sliding up from the bottom edge.</p>'
        });
      } else if (type === 'draggable') {
        VeloModal.open({
          title: isTr ? 'Sürükle & Tam Ekran Yap' : 'Drag & Maximize Me',
          draggable: true,
          maximizable: true,
          backdropBlur: true,
          content: isTr
            ? '<p>Başlık çubuğundan tutup bu pencereyi sürükleyebilirsiniz. Sağ üstteki büyütme simgesiyle tam ekrana geçebilirsiniz.</p>'
            : '<p>Grab the header bar to drag this modal around, or click the expand icon in the top-right to toggle fullscreen.</p>'
        });
      } else if (type === 'timer') {
        VeloModal.open({
          title: isTr ? 'Otomatik Kapanan Modal' : 'Auto-Closing Modal',
          autoClose: 4000,
          showProgress: true,
          content: isTr
            ? '<p>Bu pencere <strong>4 saniye</strong> içinde otomatik olarak kapanacaktır. Fareyi üzerine getirirseniz sayaç duraklar!</p>'
            : '<p>This window will close automatically in <strong>4 seconds</strong>. Hover over it to pause the countdown!</p>',
          onClose: function (_, reason) {
            setStatus((isTr ? 'Kapanış nedeni: ' : 'Closed via: ') + reason);
          }
        });
      }
    });
  });

  // Playground
  const pgForm = document.getElementById('pg-form');
  const pgCodeOutput = document.getElementById('pg-code-output');

  function getPlaygroundOptions() {
    const fd = new FormData(pgForm);
    return {
      size: fd.get('size'),
      position: fd.get('position'),
      animation: fd.get('animation'),
      theme: fd.get('theme'),
      closeOnEscape: pgForm.elements.closeOnEscape.checked,
      closeOnBackdrop: pgForm.elements.closeOnBackdrop.checked,
      showCloseButton: pgForm.elements.showCloseButton.checked,
      backdropBlur: pgForm.elements.backdropBlur.checked,
      trapFocus: pgForm.elements.trapFocus.checked,
      lockScroll: pgForm.elements.lockScroll.checked,
      draggable: pgForm.elements.draggable.checked,
      maximizable: pgForm.elements.maximizable.checked,
      autoClose: pgForm.elements.autoClose.checked ? 4000 : 0
    };
  }

  function updatePlaygroundCode() {
    const o = getPlaygroundOptions();
    const isTr = currentLang === 'tr';
    const code = [
      'const modal = new VeloModal({',
      "  title: '" + (isTr ? 'Özel Modal' : 'Custom Modal') + "',",
      "  content: '<p>" + (isTr ? 'Özelleştirilmiş dinamik pencere.' : 'Customized dynamic window.') + "</p>',",
      "  size: '" + o.size + "',",
      "  position: '" + o.position + "',",
      "  animation: '" + o.animation + "',",
      "  theme: '" + o.theme + "',",
      '  closeOnEscape: ' + o.closeOnEscape + ',',
      '  closeOnBackdrop: ' + o.closeOnBackdrop + ',',
      '  showCloseButton: ' + o.showCloseButton + ',',
      '  backdropBlur: ' + o.backdropBlur + ',',
      '  trapFocus: ' + o.trapFocus + ',',
      '  lockScroll: ' + o.lockScroll + ',',
      '  draggable: ' + o.draggable + ',',
      '  maximizable: ' + o.maximizable + ',',
      '  autoClose: ' + o.autoClose,
      '});',
      'modal.open();'
    ].join('\n');
    pgCodeOutput.textContent = code;
  }

  pgForm.addEventListener('change', updatePlaygroundCode);
  pgForm.addEventListener('submit', function (e) {
    e.preventDefault();
    const o = getPlaygroundOptions();
    const isTr = currentLang === 'tr';
    VeloModal.open(Object.assign({}, o, {
      title: isTr ? 'Özel Yapılandırılmış Modal' : 'Custom Configured Modal',
      content: isTr
        ? '<p>Bu pencere Oyun Alanı ayarlarınızla oluşturuldu.</p><p><strong>Esc:</strong> ' + o.closeOnEscape + ' | <strong>Dışarı Tıkla:</strong> ' + o.closeOnBackdrop + '</p>'
        : '<p>This window was created with your Playground settings.</p><p><strong>Esc:</strong> ' + o.closeOnEscape + ' | <strong>Backdrop:</strong> ' + o.closeOnBackdrop + '</p>'
    }));
  });

  document.getElementById('btn-copy-code').addEventListener('click', function () {
    const btn = this;
    navigator.clipboard.writeText(pgCodeOutput.textContent).then(function () {
      const prev = btn.textContent;
      btn.textContent = TRANSLATIONS[currentLang]['pg.copied'];
      setTimeout(function () {
        btn.textContent = TRANSLATIONS[currentLang]['pg.copy'];
      }, 1400);
    });
  });

  updatePlaygroundCode();
})();
