(function () {
  'use strict';

  var LOGOS = window.RINJANI_LOGOS || {};
  var I18N = window.QRI18n;
  var PAYLOADS = window.QRPayloads;
  var RENDERER = window.QRRenderer;
  var PRESETS = window.QRPresets;
  var ZIP = window.QRZip;
  var DRAFT_KEY = 'rinjani_qr_draft_v1';
  var MAX_HISTORY = 40;

  var MODULE_SHAPES = [
    { id: 'square', i18n: 'shapeSquare', svg: '<rect x="4" y="4" width="12" height="12"/><rect x="20" y="4" width="12" height="12"/><rect x="4" y="20" width="12" height="12"/><rect x="20" y="20" width="12" height="12"/>' },
    { id: 'rounded', i18n: 'shapeRounded', svg: '<rect x="4" y="4" width="12" height="12" rx="3.5"/><rect x="20" y="4" width="12" height="12" rx="3.5"/><rect x="4" y="20" width="12" height="12" rx="3.5"/><rect x="20" y="20" width="12" height="12" rx="3.5"/>' },
    { id: 'dots', i18n: 'shapeDots', svg: '<circle cx="10" cy="10" r="5.5"/><circle cx="26" cy="10" r="5.5"/><circle cx="10" cy="26" r="5.5"/><circle cx="26" cy="26" r="5.5"/>' },
    { id: 'classy', i18n: 'shapeClassy', svg: '<path d="M9,4H16V11A5,5 0 0 1 11,16H4V9A5,5 0 0 1 9,4Z"/><path d="M25,4H32V11A5,5 0 0 1 27,16H20V9A5,5 0 0 1 25,4Z"/><path d="M9,20H16V27A5,5 0 0 1 11,32H4V25A5,5 0 0 1 9,20Z"/>' },
    { id: 'classy-rounded', i18n: 'shapeClassyRounded', svg: '<path d="M10,4H14A2,2 0 0 1 16,6V10A6,6 0 0 1 10,16H6A2,2 0 0 1 4,14V10A6,6 0 0 1 10,4Z"/><path d="M26,4H30A2,2 0 0 1 32,6V10A6,6 0 0 1 26,16H22A2,2 0 0 1 20,14V10A6,6 0 0 1 26,4Z"/>' },
    { id: 'extra-rounded', i18n: 'shapeExtraRounded', svg: '<rect x="4" y="4" width="28" height="12" rx="6"/><rect x="4" y="20" width="12" height="12" rx="6"/><rect x="20" y="20" width="12" height="12" rx="6"/>' },
    { id: 'diamond', i18n: 'shapeDiamond', svg: '<polygon points="10,3 17,10 10,17 3,10"/><polygon points="26,3 33,10 26,17 19,10"/><polygon points="10,19 17,26 10,33 3,26"/><polygon points="26,19 33,26 26,33 19,26"/>' },
    { id: 'star', i18n: 'shapeStar', svg: '<polygon points="10,2 12.5,7.5 18,10 12.5,12.5 10,18 7.5,12.5 2,10 7.5,7.5"/><polygon points="26,2 28.5,7.5 34,10 28.5,12.5 26,18 23.5,12.5 18,10 23.5,7.5"/><polygon points="10,18 12.5,23.5 18,26 12.5,28.5 10,34 7.5,28.5 2,26 7.5,23.5"/>' },
    { id: 'connected', i18n: 'shapeConnected', svg: '<rect x="4" y="6" width="28" height="8" rx="4"/><rect x="6" y="4" width="8" height="28" rx="4"/><rect x="20" y="20" width="12" height="10" rx="5"/>' }
  ];

  var CORNER_SQUARE_SHAPES = [
    { id: 'square', i18n: 'shapeSquare', svg: '<path fill-rule="evenodd" d="M4,4H32V32H4ZM9,9V27H27V9Z"/>' },
    { id: 'rounded', i18n: 'shapeRounded', svg: '<path fill-rule="evenodd" d="M10,4H26A6,6 0 0 1 32,10V26A6,6 0 0 1 26,32H10A6,6 0 0 1 4,26V10A6,6 0 0 1 10,4ZM12,9A3,3 0 0 0 9,12V24A3,3 0 0 0 12,27H24A3,3 0 0 0 27,24V12A3,3 0 0 0 24,9Z"/>' },
    { id: 'extra-rounded', i18n: 'shapeExtraRounded', svg: '<path fill-rule="evenodd" d="M14,4H22A10,10 0 0 1 32,14V22A10,10 0 0 1 22,32H14A10,10 0 0 1 4,22V14A10,10 0 0 1 14,4ZM15,9A6,6 0 0 0 9,15V21A6,6 0 0 0 15,27H21A6,6 0 0 0 27,21V15A6,6 0 0 0 21,9Z"/>' },
    { id: 'dot', i18n: 'shapeDot', svg: '<path fill-rule="evenodd" d="M18,4A14,14 0 1 1 17.99,4ZM18,9A9,9 0 1 0 18.01,9Z"/>' },
    { id: 'leaf', i18n: 'shapeLeaf', svg: '<path fill-rule="evenodd" d="M6,4H20A12,12 0 0 1 32,16V30A2,2 0 0 1 30,32H16A12,12 0 0 1 4,20V6A2,2 0 0 1 6,4ZM9,9V19A8,8 0 0 0 17,27H27V17A8,8 0 0 0 19,9Z"/>' },
    { id: 'inward', i18n: 'shapeInward', svg: '<path fill-rule="evenodd" d="M10,4H26L32,10V26L26,32H10L4,26V10ZM12,9L9,12V24L12,27H24L27,24V12L24,9Z"/>' }
  ];

  var CORNER_DOT_SHAPES = [
    { id: 'square', i18n: 'shapeSquare', svg: '<rect x="8" y="8" width="20" height="20"/>' },
    { id: 'dot', i18n: 'shapeDot', svg: '<circle cx="18" cy="18" r="10"/>' },
    { id: 'rounded', i18n: 'shapeRounded', svg: '<rect x="8" y="8" width="20" height="20" rx="5.5"/>' },
    { id: 'diamond', i18n: 'shapeDiamond', svg: '<polygon points="18,6 30,18 18,30 6,18"/>' },
    { id: 'star', i18n: 'shapeStar', svg: '<polygon points="18,5 22,14 31,18 22,22 18,31 14,22 5,18 14,14"/>' }
  ];

  var FRAME_STYLES = [
    { id: 'none', i18n: 'frameNone', svg: '<rect x="8" y="8" width="20" height="20" rx="2" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="3 2"/><rect x="13" y="13" width="10" height="10" fill="currentColor" opacity="0.35"/>' },
    { id: 'simple', i18n: 'frameSimple', svg: '<rect x="5" y="5" width="26" height="26" rx="3" fill="none" stroke="currentColor" stroke-width="2.6"/><rect x="11" y="11" width="14" height="14" fill="currentColor" opacity="0.3"/>' },
    { id: 'double-border', i18n: 'frameDouble', svg: '<rect x="4" y="4" width="28" height="28" rx="4" fill="none" stroke="currentColor" stroke-width="2.2"/><rect x="8" y="8" width="20" height="20" rx="2" fill="none" stroke="#F28C18" stroke-width="1.8"/><rect x="12" y="12" width="12" height="12" fill="currentColor" opacity="0.28"/>' },
    { id: 'dashed-border', i18n: 'frameDashed', svg: '<rect x="5" y="5" width="26" height="26" rx="4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-dasharray="4 3"/><rect x="11" y="11" width="14" height="14" fill="currentColor" opacity="0.3"/>' },
    { id: 'card', i18n: 'frameCard', svg: '<rect x="5" y="5" width="26" height="26" rx="7" fill="none" stroke="currentColor" stroke-width="2"/><rect x="11" y="11" width="14" height="14" rx="2" fill="currentColor" opacity="0.3"/>' },
    { id: 'badge-bottom', i18n: 'frameBadgeBottom', svg: '<rect x="6" y="3" width="24" height="30" rx="4" fill="none" stroke="currentColor" stroke-width="2"/><rect x="11" y="7" width="14" height="13" fill="currentColor" opacity="0.3"/><rect x="9" y="24" width="18" height="6" rx="3" fill="currentColor"/>' },
    { id: 'badge-top', i18n: 'frameBadgeTop', svg: '<rect x="6" y="3" width="24" height="30" rx="4" fill="none" stroke="currentColor" stroke-width="2"/><rect x="9" y="6" width="18" height="6" rx="3" fill="currentColor"/><rect x="11" y="15" width="14" height="14" fill="currentColor" opacity="0.3"/>' },
    { id: 'banner-top', i18n: 'frameBannerTop', svg: '<rect x="6" y="3" width="24" height="30" rx="4" fill="none" stroke="currentColor" stroke-width="2"/><rect x="8" y="5" width="20" height="7" rx="2" fill="currentColor"/><rect x="11" y="15" width="14" height="14" fill="currentColor" opacity="0.3"/>' },
    { id: 'banner-bottom', i18n: 'frameBannerBottom', svg: '<rect x="6" y="3" width="24" height="30" rx="4" fill="none" stroke="currentColor" stroke-width="2"/><rect x="11" y="7" width="14" height="14" fill="currentColor" opacity="0.3"/><rect x="8" y="24" width="20" height="7" rx="2" fill="currentColor"/>' },
    { id: 'banner-dual', i18n: 'frameBannerDual', svg: '<rect x="6" y="3" width="24" height="30" rx="4" fill="none" stroke="currentColor" stroke-width="2"/><rect x="8" y="5" width="20" height="6" rx="2" fill="currentColor"/><rect x="11" y="13" width="14" height="12" fill="currentColor" opacity="0.3"/><rect x="8" y="27" width="20" height="3.5" rx="1.5" fill="#F28C18"/>' },
    { id: 'polaroid', i18n: 'framePolaroid', svg: '<rect x="6" y="3" width="24" height="30" rx="3" fill="none" stroke="currentColor" stroke-width="2"/><rect x="10" y="7" width="16" height="16" fill="currentColor" opacity="0.3"/><line x1="12" y1="28" x2="24" y2="28" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>' },
    { id: 'speech-bubble', i18n: 'frameBubble', svg: '<rect x="6" y="3" width="24" height="25" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><polygon points="14,28 22,28 18,34" fill="currentColor"/><rect x="11" y="7" width="14" height="12" fill="currentColor" opacity="0.3"/><rect x="10" y="21" width="16" height="4.5" rx="2" fill="currentColor"/>' },
    { id: 'ticket', i18n: 'frameTicket', svg: '<rect x="6" y="3" width="24" height="30" rx="4" fill="none" stroke="currentColor" stroke-width="2"/><rect x="11" y="7" width="14" height="12" fill="currentColor" opacity="0.3"/><line x1="8" y1="23" x2="28" y2="23" stroke="currentColor" stroke-width="1.6" stroke-dasharray="3 2"/><circle cx="6" cy="23" r="2.2" fill="currentColor"/><circle cx="30" cy="23" r="2.2" fill="currentColor"/>' },
    { id: 'neon-glow', i18n: 'frameNeonGlow', svg: '<rect x="4" y="3" width="28" height="30" rx="5" fill="none" stroke="currentColor" stroke-width="2.2"/><rect x="7" y="6" width="22" height="24" rx="3" fill="none" stroke="#F28C18" stroke-width="1.8"/><rect x="11" y="9" width="14" height="12" fill="currentColor" opacity="0.3"/><rect x="10" y="23" width="16" height="5" rx="2.5" fill="currentColor"/>' },
    { id: 'rinjani-frame', i18n: 'frameRinjani', svg: '<rect x="4" y="3" width="28" height="30" rx="5" fill="none" stroke="currentColor" stroke-width="2.2"/><rect x="7.5" y="6" width="21" height="24" rx="3" fill="none" stroke="#F28C18" stroke-width="1.5"/><rect x="11" y="9" width="14" height="12" fill="currentColor" opacity="0.3"/><rect x="10" y="23" width="16" height="5" rx="2.5" fill="currentColor"/>' }
  ];

  function createDefaultState() {
    return {
      lang: (function () {
        try { return localStorage.getItem('rinjani_qr_lang') || 'id'; } catch (e) { return 'id'; }
      })(),
      contentType: 'url',
      fields: {
        url: 'https://rinjanischolars.or.id',
        text: '',
        ssid: '',
        password: '',
        encryption: 'WPA',
        hidden: false,
        firstName: '',
        lastName: '',
        org: '',
        title: '',
        phone: '',
        email: '',
        website: '',
        address: '',
        waPhone: '',
        waMessage: '',
        emailTo: '',
        emailSubject: '',
        emailBody: '',
        phoneNumber: '',
        smsPhone: '',
        smsMessage: '',
        lat: '',
        lng: '',
        eventTitle: '',
        eventLocation: '',
        eventStart: '',
        eventEnd: '',
        eventDesc: ''
      },
      shapes: {
        module: 'classy',
        cornerSquare: 'extra-rounded',
        cornerDot: 'dot'
      },
      colors: {
        fg: { mode: 'linear', color1: '#081C4C', color2: '#133A7C', angle: 135 },
        bg: { mode: 'solid', color1: '#FFFFFF', color2: '#F8FAFC', angle: 135 },
        customCorner: true,
        cornerSquareColor: '#081C4C',
        cornerDotColor: '#92400E'
      },
      logo: {
        source: 'scholars',
        imageUrl: LOGOS.scholars ? LOGOS.scholars.dataUrl : '',
        uploadedDataUrl: '',
        uploadedName: '',
        shape: 'rounded',
        fit: 'cover',
        sizePct: 23,
        padding: 6,
        opacity: 1,
        hideDots: true,
        bgEnabled: true,
        bgColor: '#FFFFFF',
        borderWidth: 2,
        borderColor: '#081C4C'
      },
      quietZone: 2,
      frame: {
        style: 'rinjani-frame',
        borderWidth: 4,
        radius: 24,
        color: '#081C4C',
        bgColor: '#FFFFFF',
        shadow: true,
        text: 'SCAN ME',
        textColor: '#FFFFFF',
        accentColor: '#F28C18',
        fontSize: 22,
        fontFamily: 'sans',
        icon: 'none',
        ctaOffset: 0,
        ctaSpace: 100
      },
      eccLevel: 'H',
      typeNumber: 0,
      exportSize: 1024,
      backdrop: 'light'
    };
  }

  function mergeWithDefaults(partial) {
    var base = createDefaultState();
    if (!partial || typeof partial !== 'object') return base;
    var merged = Object.assign({}, base, partial);
    merged.fields = Object.assign({}, base.fields, partial.fields || {});
    merged.shapes = Object.assign({}, base.shapes, partial.shapes || {});
    merged.colors = Object.assign({}, base.colors, partial.colors || {});
    merged.logo = Object.assign({}, base.logo, partial.logo || {});
    merged.frame = Object.assign({}, base.frame, partial.frame || {});
    return merged;
  }

  function loadDraftState() {
    try {
      var raw = localStorage.getItem(DRAFT_KEY);
      if (!raw) return createDefaultState();
      return mergeWithDefaults(JSON.parse(raw));
    } catch (e) {
      return createDefaultState();
    }
  }

  var state = loadDraftState();
  var imageCache = {};
  var renderTimer = null;
  var draftTimer = null;
  var lastMatrix = null;
  var lastPayload = '';
  var undoStack = [];
  var redoStack = [];
  var lastSnapshot = JSON.stringify(state);
  var activeModalTrigger = null;

  function $(id) {
    return document.getElementById(id);
  }

  function loadImageCached(dataUrl, callback) {
    if (!dataUrl) {
      callback(null);
      return;
    }
    if (imageCache[dataUrl] && imageCache[dataUrl].complete) {
      callback(imageCache[dataUrl]);
      return;
    }
    var img = new Image();
    img.onload = function () {
      imageCache[dataUrl] = img;
      callback(img);
    };
    img.onerror = function () {
      callback(null);
    };
    img.src = dataUrl;
  }

  function showToast(msg) {
    var el = $('toast');
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(el._timer);
    el._timer = setTimeout(function () {
      el.classList.add('hidden');
    }, 2600);
  }

  function applyTranslations() {
    var lang = state.lang;
    document.documentElement.lang = lang;

    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var key = el.getAttribute('data-i18n');
      el.textContent = I18N.t(key, lang);
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach(function (el) {
      var key = el.getAttribute('data-i18n-placeholder');
      el.setAttribute('placeholder', I18N.t(key, lang));
    });

    document.querySelectorAll('.theme-btn').forEach(function (btn) {
      var id = btn.getAttribute('data-theme');
      var theme = PRESETS.DEFAULT_THEMES.find(function (x) { return x.id === id; });
      if (theme) {
        btn.querySelector('.theme-name').textContent = lang === 'en' ? theme.nameEn : theme.nameId;
      }
    });

    if (state.logo.uploadedName && state.logo.source === 'upload') {
      $('upload-status-text').textContent = I18N.t('uploadActive', lang) + ': ' + state.logo.uploadedName;
    }
  }

  function renderShapeGrids() {
    function buildGrid(containerId, items, groupKey) {
      var container = $(containerId);
      container.innerHTML = items.map(function (item) {
        var active = state.shapes[groupKey] === item.id ? ' active' : '';
        return (
          '<button type="button" class="shape-btn' + active + '" data-shape-group="' + groupKey + '" data-shape-id="' + item.id + '">' +
          '<svg viewBox="0 0 36 36">' + item.svg + '</svg>' +
          '<span data-i18n="' + item.i18n + '">' + I18N.t(item.i18n, state.lang) + '</span>' +
          '</button>'
        );
      }).join('');
    }

    buildGrid('module-shape-grid', MODULE_SHAPES, 'module');
    buildGrid('corner-square-grid', CORNER_SQUARE_SHAPES, 'cornerSquare');
    buildGrid('corner-dot-grid', CORNER_DOT_SHAPES, 'cornerDot');
  }

  function renderFrameGrid() {
    var container = $('frame-style-grid');
    container.innerHTML = FRAME_STYLES.map(function (f) {
      var active = state.frame.style === f.id ? ' active' : '';
      return (
        '<button type="button" class="frame-btn' + active + '" data-frame-id="' + f.id + '">' +
        '<svg viewBox="0 0 36 36">' + f.svg + '</svg>' +
        '<span data-i18n="' + f.i18n + '">' + I18N.t(f.i18n, state.lang) + '</span>' +
        '</button>'
      );
    }).join('');
  }

  function renderThemeGrid() {
    var container = $('theme-grid');
    container.innerHTML = PRESETS.DEFAULT_THEMES.map(function (th) {
      var swatchFg = th.fg.mode !== 'solid'
        ? 'linear-gradient(135deg,' + th.fg.color1 + ',' + th.fg.color2 + ')'
        : th.fg.color1;
      var label = state.lang === 'en' ? th.nameEn : th.nameId;
      return (
        '<button type="button" class="theme-btn" data-theme="' + th.id + '">' +
        '<span class="theme-swatch" style="background:' + swatchFg + '; box-shadow: inset 0 0 0 2px ' + th.bg.color1 + '"></span>' +
        '<span class="theme-name">' + label + '</span>' +
        '</button>'
      );
    }).join('');
  }

  function syncUiFromState() {
    // Content type chips & forms
    document.querySelectorAll('#content-type-grid .type-chip').forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-type') === state.contentType);
    });
    document.querySelectorAll('.payload-form').forEach(function (form) {
      form.classList.toggle('active', form.getAttribute('data-form') === state.contentType);
    });

    // Fields
    $('f-url').value = state.fields.url || '';
    $('f-text').value = state.fields.text || '';
    $('f-wifi-ssid').value = state.fields.ssid || '';
    $('f-wifi-pass').value = state.fields.password || '';
    $('f-wifi-enc').value = state.fields.encryption || 'WPA';
    $('f-wifi-hidden').checked = Boolean(state.fields.hidden);
    $('f-vc-first').value = state.fields.firstName || '';
    $('f-vc-last').value = state.fields.lastName || '';
    $('f-vc-org').value = state.fields.org || '';
    $('f-vc-title').value = state.fields.title || '';
    $('f-vc-phone').value = state.fields.phone || '';
    $('f-vc-email').value = state.fields.email || '';
    $('f-vc-url').value = state.fields.website || '';
    $('f-vc-addr').value = state.fields.address || '';
    $('f-wa-phone').value = state.fields.waPhone || '';
    $('f-wa-msg').value = state.fields.waMessage || '';
    $('f-email-to').value = state.fields.emailTo || '';
    $('f-email-subj').value = state.fields.emailSubject || '';
    $('f-email-body').value = state.fields.emailBody || '';
    $('f-phone').value = state.fields.phoneNumber || '';
    $('f-sms-phone').value = state.fields.smsPhone || '';
    $('f-sms-msg').value = state.fields.smsMessage || '';
    $('f-geo-lat').value = state.fields.lat || '';
    $('f-geo-lng').value = state.fields.lng || '';
    $('f-ev-title').value = state.fields.eventTitle || '';
    $('f-ev-loc').value = state.fields.eventLocation || '';
    $('f-ev-start').value = state.fields.eventStart || '';
    $('f-ev-end').value = state.fields.eventEnd || '';
    $('f-ev-desc').value = state.fields.eventDesc || '';

    // Shapes
    document.querySelectorAll('.shape-btn').forEach(function (btn) {
      var g = btn.getAttribute('data-shape-group');
      var id = btn.getAttribute('data-shape-id');
      btn.classList.toggle('active', state.shapes[g] === id);
    });

    // Colors
    document.querySelectorAll('#fg-mode-seg button').forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-mode') === state.colors.fg.mode);
    });
    $('fg-color1').value = state.colors.fg.color1;
    $('fg-hex1').textContent = state.colors.fg.color1.toUpperCase();
    $('fg-color2').value = state.colors.fg.color2;
    $('fg-hex2').textContent = state.colors.fg.color2.toUpperCase();
    $('fg-angle').value = state.colors.fg.angle;
    $('fg-angle-val').textContent = state.colors.fg.angle + '°';
    $('fg-color2-wrap').classList.toggle('hidden', state.colors.fg.mode === 'solid');
    $('fg-angle-wrap').classList.toggle('hidden', state.colors.fg.mode !== 'linear');

    $('custom-corner-toggle').checked = Boolean(state.colors.customCorner);
    $('corner-colors-wrap').classList.toggle('hidden', !state.colors.customCorner);
    $('cs-color').value = state.colors.cornerSquareColor;
    $('cs-hex').textContent = state.colors.cornerSquareColor.toUpperCase();
    $('cd-color').value = state.colors.cornerDotColor;
    $('cd-hex').textContent = state.colors.cornerDotColor.toUpperCase();

    document.querySelectorAll('#bg-mode-seg button').forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-mode') === state.colors.bg.mode);
    });
    $('bg-color1').value = state.colors.bg.color1;
    $('bg-hex1').textContent = state.colors.bg.color1.toUpperCase();
    $('bg-color2').value = state.colors.bg.color2;
    $('bg-hex2').textContent = state.colors.bg.color2.toUpperCase();
    $('bg-angle').value = state.colors.bg.angle;
    $('bg-angle-val').textContent = state.colors.bg.angle + '°';
    $('bg-colors-wrap').classList.toggle('hidden', state.colors.bg.mode === 'transparent');
    $('bg-color2-wrap').classList.toggle('hidden', state.colors.bg.mode === 'solid' || state.colors.bg.mode === 'transparent');
    $('bg-angle-wrap').classList.toggle('hidden', state.colors.bg.mode !== 'linear');

    // Logo
    document.querySelectorAll('#logo-source-grid .logo-card').forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-logo') === state.logo.source);
    });
    $('logo-options-card').classList.toggle('hidden', state.logo.source === 'none');
    document.querySelectorAll('#logo-shape-seg button').forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-lshape') === state.logo.shape);
    });
    document.querySelectorAll('#logo-fit-seg button').forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-lfit') === (state.logo.fit || 'cover'));
    });
    $('logo-size').value = state.logo.sizePct;
    $('logo-size-val').textContent = state.logo.sizePct + '%';
    $('logo-padding').value = state.logo.padding;
    $('logo-pad-val').textContent = state.logo.padding + 'px';
    $('logo-opacity').value = Math.round((state.logo.opacity != null ? state.logo.opacity : 1) * 100);
    $('logo-opacity-val').textContent = $('logo-opacity').value + '%';
    $('logo-hide-dots').checked = Boolean(state.logo.hideDots);
    $('logo-bg-enabled').checked = Boolean(state.logo.bgEnabled);
    $('logo-bg-color').value = state.logo.bgColor;
    $('logo-bg-hex').textContent = state.logo.bgColor.toUpperCase();
    $('logo-border-color').value = state.logo.borderColor;
    $('logo-border-hex').textContent = state.logo.borderColor.toUpperCase();
    $('logo-border-w').value = state.logo.borderWidth;
    $('logo-border-w-val').textContent = state.logo.borderWidth + 'px';

    // Frame & Border
    $('quiet-zone').value = state.quietZone;
    $('quiet-zone-val').textContent = state.quietZone;
    document.querySelectorAll('#frame-style-grid .frame-btn').forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-frame-id') === state.frame.style);
    });
    var hasFrame = state.frame.style !== 'none';
    var hasTextFrame = ['badge-bottom', 'badge-top', 'banner-top', 'banner-bottom', 'banner-dual', 'polaroid', 'speech-bubble', 'ticket', 'neon-glow', 'rinjani-frame'].indexOf(state.frame.style) !== -1;
    var hasAccentFrame = ['double-border', 'banner-dual', 'neon-glow', 'rinjani-frame'].indexOf(state.frame.style) !== -1;
    $('frame-settings-wrap').classList.toggle('hidden', !hasFrame);
    $('frame-text-card').classList.toggle('hidden', !hasTextFrame);
    $('frame-accent-wrap').classList.toggle('hidden', !hasAccentFrame);
    $('frame-border-w').value = state.frame.borderWidth;
    $('frame-bw-val').textContent = state.frame.borderWidth + 'px';
    $('frame-radius').value = state.frame.radius;
    $('frame-rad-val').textContent = state.frame.radius + 'px';
    $('frame-color').value = state.frame.color;
    $('frame-color-hex').textContent = state.frame.color.toUpperCase();
    $('frame-bg-color').value = state.frame.bgColor;
    $('frame-bg-hex').textContent = state.frame.bgColor.toUpperCase();
    $('frame-accent-color').value = state.frame.accentColor || '#F28C18';
    $('frame-accent-hex').textContent = (state.frame.accentColor || '#F28C18').toUpperCase();
    $('frame-shadow').checked = Boolean(state.frame.shadow);
    $('frame-text').value = state.frame.text;
    $('frame-text-color').value = state.frame.textColor;
    $('frame-text-hex').textContent = state.frame.textColor.toUpperCase();
    $('frame-font-size').value = state.frame.fontSize;
    $('frame-fs-val').textContent = state.frame.fontSize + 'px';
    $('frame-font-family').value = state.frame.fontFamily || 'sans';
    $('frame-icon').value = state.frame.icon || 'none';
    $('frame-cta-offset').value = state.frame.ctaOffset != null ? state.frame.ctaOffset : 0;
    $('frame-cta-off-val').textContent = $('frame-cta-offset').value + 'px';
    $('frame-cta-space').value = state.frame.ctaSpace != null ? state.frame.ctaSpace : 100;
    $('frame-cta-space-val').textContent = $('frame-cta-space').value + '%';

    // Advanced
    document.querySelectorAll('#ecc-seg button').forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-ecc') === state.eccLevel);
    });
    $('qr-version').value = String(state.typeNumber);
    document.querySelectorAll('#export-size-seg button').forEach(function (btn) {
      btn.classList.toggle('active', Number(btn.getAttribute('data-esize')) === state.exportSize);
    });

    // Backdrop
    var stage = $('preview-stage');
    stage.className = 'preview-stage backdrop-' + state.backdrop;
    document.querySelectorAll('#backdrop-switch button').forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-backdrop') === state.backdrop);
    });

    updateContrastBadge();
  }

  function updateContrastBadge() {
    var bgHex = state.colors.bg.mode === 'transparent' ? '#FFFFFF' : state.colors.bg.color1;
    var fgRatio = RENDERER.getContrastRatio(state.colors.fg.color1, bgHex);
    var csRatio = state.colors.customCorner ? RENDERER.getContrastRatio(state.colors.cornerSquareColor, bgHex) : fgRatio;
    var cdRatio = state.colors.customCorner ? RENDERER.getContrastRatio(state.colors.cornerDotColor, bgHex) : fgRatio;
    var minEyeRatio = Math.min(csRatio, cdRatio);

    var box = $('contrast-box');
    $('contrast-ratio').textContent = fgRatio.toFixed(1) + ':1';
    if (fgRatio < 3.0) {
      box.classList.add('warn');
      $('contrast-msg').textContent = I18N.t('contrastWarn', state.lang);
    } else if (state.colors.customCorner && minEyeRatio < 3.5) {
      box.classList.add('warn');
      $('contrast-msg').textContent = I18N.t('contrastEyeWarn', state.lang);
    } else {
      box.classList.remove('warn');
      $('contrast-msg').textContent = I18N.t('contrastGood', state.lang);
    }
  }

  function verifyCanvasScan(sourceCanvas, expectedPayload, scene) {
    var statusEl = $('scan-status');
    var textEl = $('scan-status-text');
    var fixBtn = $('btn-autofix-scan');
    if (typeof window.jsQR !== 'function') {
      statusEl.classList.remove('warn');
      if (fixBtn) fixBtn.classList.add('hidden');
      textEl.textContent = I18N.t('scanOk', state.lang);
      return;
    }

    function tryDecode(sx, sy, sw, sh) {
      var pad = 28;
      var tmp = document.createElement('canvas');
      tmp.width = Math.round(sw) + pad * 2;
      tmp.height = Math.round(sh) + pad * 2;
      var tctx = tmp.getContext('2d');
      tctx.fillStyle = '#FFFFFF';
      tctx.fillRect(0, 0, tmp.width, tmp.height);
      tctx.drawImage(sourceCanvas, sx, sy, sw, sh, pad, pad, sw, sh);
      var imgData = tctx.getImageData(0, 0, tmp.width, tmp.height);
      return window.jsQR(imgData.data, tmp.width, tmp.height, { inversionAttempts: 'attemptBoth' });
    }

    try {
      var decoded = tryDecode(0, 0, sourceCanvas.width, sourceCanvas.height);
      if ((!decoded || decoded.data !== expectedPayload) && scene && scene.layout && scene.layout.frameStyle !== 'none') {
        var qa = scene.layout.qrArea;
        decoded = tryDecode(qa.x, qa.y, qa.size, qa.size);
      }

      if (decoded && decoded.data === expectedPayload) {
        statusEl.classList.remove('warn');
        if (fixBtn) fixBtn.classList.add('hidden');
        textEl.textContent = I18N.t('scanOk', state.lang) + ' (' + state.eccLevel + ')';
      } else {
        statusEl.classList.add('warn');
        if (fixBtn) fixBtn.classList.remove('hidden');
        textEl.textContent = I18N.t('scanFail', state.lang);
      }
    } catch (e) {
      statusEl.classList.add('warn');
      if (fixBtn) fixBtn.classList.remove('hidden');
      textEl.textContent = I18N.t('scanFail', state.lang);
    }
  }

  function renderQR() {
    var payload = PAYLOADS.buildPayload(state.contentType, state.fields);
    lastPayload = payload;
    $('payload-readout').textContent = payload || '—';

    var canvas = $('qr-canvas');
    var emptyEl = $('empty-state');
    var fixBtn = $('btn-autofix-scan');

    if (!payload) {
      lastMatrix = null;
      canvas.classList.add('hidden');
      emptyEl.textContent = I18N.t(emptyEl.getAttribute('data-i18n') || 'emptyState', state.lang);
      emptyEl.classList.remove('hidden');
      $('scan-status').classList.add('warn');
      if (fixBtn) fixBtn.classList.add('hidden');
      $('scan-status-text').textContent = I18N.t('invalidPayload', state.lang);
      return;
    }

    var matrix;
    try {
      matrix = RENDERER.createMatrix(payload, state.eccLevel, state.typeNumber);
    } catch (err) {
      lastMatrix = null;
      canvas.classList.add('hidden');
      emptyEl.textContent = I18N.t('payloadTooLong', state.lang);
      emptyEl.classList.remove('hidden');
      $('scan-status').classList.add('warn');
      if (fixBtn) fixBtn.classList.add('hidden');
      $('scan-status-text').textContent = I18N.t('payloadTooLong', state.lang);
      return;
    }

    canvas.classList.remove('hidden');
    emptyEl.classList.add('hidden');
    lastMatrix = matrix;

    var hasLogo = state.logo.source !== 'none' && state.logo.imageUrl;
    if (hasLogo) {
      loadImageCached(state.logo.imageUrl, function (img) {
        var scene = RENDERER.renderToCanvas(canvas, matrix, state, 520, img);
        verifyCanvasScan(canvas, payload, scene);
      });
    } else {
      var scene = RENDERER.renderToCanvas(canvas, matrix, state, 520, null);
      verifyCanvasScan(canvas, payload, scene);
    }
  }

  function autoFixScannability() {
    var changed = false;
    if (state.eccLevel !== 'H') {
      state.eccLevel = 'H';
      changed = true;
    }
    if (state.quietZone < 2) {
      state.quietZone = 2;
      changed = true;
    }
    if (state.logo.source !== 'none' && state.logo.imageUrl) {
      if (state.logo.sizePct > 22) {
        state.logo.sizePct = 20;
        changed = true;
      }
      if (!state.logo.hideDots) {
        state.logo.hideDots = true;
        changed = true;
      }
    }
    if (state.shapes.cornerSquare === 'square' || state.shapes.cornerSquare === 'leaf') {
      state.shapes.cornerSquare = 'rounded';
      changed = true;
    }
    if (state.shapes.cornerDot === 'diamond' || state.shapes.cornerDot === 'star') {
      state.shapes.cornerDot = 'dot';
      changed = true;
    }
    var bgHex = state.colors.bg.color1 || '#FFFFFF';
    if (RENDERER.getContrastRatio(state.colors.fg.color1, bgHex) < 3.5) {
      state.colors.fg.color1 = '#081C4C';
      state.colors.fg.color2 = '#133A7C';
      changed = true;
    }
    if (state.colors.customCorner) {
      if (RENDERER.getContrastRatio(state.colors.cornerSquareColor, bgHex) < 3.5) {
        state.colors.cornerSquareColor = state.colors.fg.color1;
        changed = true;
      }
      if (RENDERER.getContrastRatio(state.colors.cornerDotColor, bgHex) < 3.5) {
        state.colors.cornerDotColor = state.colors.fg.color1;
        changed = true;
      }
    }
    if (!changed && state.logo.source !== 'none' && state.logo.imageUrl && state.logo.sizePct > 16) {
      state.logo.sizePct = 16;
    }
    syncUiFromState();
    scheduleRender();
    showToast(I18N.t('autoFixApplied', state.lang));
  }

  function updateHistoryButtons() {
    if ($('btn-undo')) $('btn-undo').disabled = undoStack.length === 0;
    if ($('btn-redo')) $('btn-redo').disabled = redoStack.length === 0;
  }

  function commitHistorySnapshot() {
    var snap = JSON.stringify(state);
    if (snap === lastSnapshot) return;
    undoStack.push(lastSnapshot);
    if (undoStack.length > MAX_HISTORY) undoStack.shift();
    redoStack = [];
    lastSnapshot = snap;
    updateHistoryButtons();
  }

  function applySnapshot(snapJson) {
    var keepLang = state.lang;
    state = mergeWithDefaults(JSON.parse(snapJson));
    state.lang = keepLang;
    lastSnapshot = JSON.stringify(state);
    saveDraftNow();
    syncUiFromState();
    renderQR();
    updateHistoryButtons();
  }

  function performUndo() {
    if (!undoStack.length) return;
    redoStack.push(JSON.stringify(state));
    applySnapshot(undoStack.pop());
  }

  function performRedo() {
    if (!redoStack.length) return;
    undoStack.push(JSON.stringify(state));
    applySnapshot(redoStack.pop());
  }

  function saveDraftNow() {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(state));
    } catch (e) {}
  }

  function scheduleRender(skipHistory) {
    if (!skipHistory) commitHistorySnapshot();
    clearTimeout(renderTimer);
    renderTimer = setTimeout(renderQR, 20);
    clearTimeout(draftTimer);
    draftTimer = setTimeout(saveDraftNow, 250);
  }

  function triggerDownload(blob, filename) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  function exportRaster(format) {
    if (!lastMatrix) return showToast(I18N.t('invalidPayload', state.lang));
    var size = state.exportSize || 1024;
    var offscreen = document.createElement('canvas');

    var doExport = function (img) {
      RENDERER.renderToCanvas(offscreen, lastMatrix, state, size, img);

      if (format === 'jpeg') {
        var jpgCanvas = document.createElement('canvas');
        jpgCanvas.width = offscreen.width;
        jpgCanvas.height = offscreen.height;
        var jctx = jpgCanvas.getContext('2d');
        jctx.fillStyle = '#FFFFFF';
        jctx.fillRect(0, 0, jpgCanvas.width, jpgCanvas.height);
        jctx.drawImage(offscreen, 0, 0);
        jpgCanvas.toBlob(function (blob) {
          if (blob) triggerDownload(blob, 'rinjani-qr-' + size + '.jpg');
        }, 'image/jpeg', 0.96);
      } else {
        var mime = format === 'webp' ? 'image/webp' : 'image/png';
        var ext = format === 'webp' ? 'webp' : 'png';
        offscreen.toBlob(function (blob) {
          if (blob) triggerDownload(blob, 'rinjani-qr-' + size + '.' + ext);
        }, mime, 0.96);
      }
    };

    if (state.logo.source !== 'none' && state.logo.imageUrl) {
      loadImageCached(state.logo.imageUrl, doExport);
    } else {
      doExport(null);
    }
  }

  function exportSvg() {
    if (!lastMatrix) return showToast(I18N.t('invalidPayload', state.lang));
    var svgStr = RENDERER.buildSvgString(lastMatrix, state, state.exportSize || 1024);
    var blob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
    triggerDownload(blob, 'rinjani-qr-' + (state.exportSize || 1024) + '.svg');
  }

  function copyPngToClipboard() {
    if (!lastMatrix) return showToast(I18N.t('invalidPayload', state.lang));
    var offscreen = document.createElement('canvas');
    var doCopy = function (img) {
      RENDERER.renderToCanvas(offscreen, lastMatrix, state, state.exportSize || 1024, img);
      offscreen.toBlob(function (blob) {
        if (!blob || !navigator.clipboard || typeof ClipboardItem === 'undefined') {
          showToast(I18N.t('copyFailedToast', state.lang));
          return;
        }
        navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]).then(function () {
          showToast(I18N.t('copiedToast', state.lang));
        }).catch(function () {
          showToast(I18N.t('copyFailedToast', state.lang));
        });
      }, 'image/png');
    };
    if (state.logo.source !== 'none' && state.logo.imageUrl) {
      loadImageCached(state.logo.imageUrl, doCopy);
    } else {
      doCopy(null);
    }
  }

  function renderSavedPresetsList() {
    var listEl = $('saved-presets-list');
    var list = PRESETS.loadSavedPresets();
    if (!list.length) {
      listEl.innerHTML = '<p class="hint">' + I18N.t('noSavedPresets', state.lang) + '</p>';
      return;
    }
    listEl.innerHTML = list.map(function (p) {
      return (
        '<div class="preset-item" data-preset-id="' + p.id + '">' +
        '<div><strong>' + p.name.replace(/</g, '&lt;') + '</strong><div class="hint">' + p.createdAt.slice(0, 10) + '</div></div>' +
        '<div class="preset-item-actions">' +
        '<button type="button" class="btn btn-primary btn-apply-preset">' + I18N.t('btnApply', state.lang) + '</button>' +
        '<button type="button" class="btn btn-secondary btn-del-preset">' + I18N.t('btnDelete', state.lang) + '</button>' +
        '</div>' +
        '</div>'
      );
    }).join('');
  }

  function compressImageDataUrl(rawDataUrl, mimeType, callback) {
    if (mimeType === 'image/svg+xml' && rawDataUrl.length < 180000) {
      callback(rawDataUrl);
      return;
    }
    var img = new Image();
    img.onload = function () {
      var maxDim = 512;
      var iw = img.naturalWidth || img.width || maxDim;
      var ih = img.naturalHeight || img.height || maxDim;
      if (iw <= maxDim && ih <= maxDim && rawDataUrl.length < 320000) {
        callback(rawDataUrl);
        return;
      }
      var ratio = Math.min(1, maxDim / Math.max(iw, ih));
      var cw = Math.max(1, Math.round(iw * ratio));
      var ch = Math.max(1, Math.round(ih * ratio));
      var c = document.createElement('canvas');
      c.width = cw;
      c.height = ch;
      c.getContext('2d').drawImage(img, 0, 0, cw, ch);
      callback(c.toDataURL('image/png'));
    };
    img.onerror = function () {
      callback(rawDataUrl);
    };
    img.src = rawDataUrl;
  }

  function handleUploadFile(file) {
    if (!file || !file.type.startsWith('image/')) return;
    var reader = new FileReader();
    reader.onload = function (ev) {
      compressImageDataUrl(ev.target.result, file.type, function (optimizedUrl) {
        state.logo.source = 'upload';
        state.logo.uploadedDataUrl = optimizedUrl;
        state.logo.imageUrl = optimizedUrl;
        state.logo.uploadedName = file.name;
        $('upload-status-text').textContent = I18N.t('uploadActive', state.lang) + ': ' + file.name;
        syncUiFromState();
        scheduleRender();
      });
    };
    reader.readAsDataURL(file);
  }

  function openModal(modalEl, triggerEl) {
    activeModalTrigger = triggerEl || document.activeElement;
    modalEl.classList.remove('hidden');
    var firstFocus = modalEl.querySelector('input, textarea, select, button:not([disabled])');
    if (firstFocus) firstFocus.focus();
  }

  function closeModal(modalEl) {
    modalEl.classList.add('hidden');
    if (activeModalTrigger && typeof activeModalTrigger.focus === 'function') {
      activeModalTrigger.focus();
    }
    activeModalTrigger = null;
  }

  function renderMultiUpPrintSheet(items, cols) {
    var sheet = $('print-sheet');
    sheet.innerHTML = '';
    sheet.className = 'print-sheet cols-' + cols;
    items.forEach(function (it) {
      var cell = document.createElement('div');
      cell.className = 'print-cell';
      var img = document.createElement('img');
      img.src = it.dataUrl;
      img.alt = it.label || 'QR Code';
      cell.appendChild(img);
      if (it.label) {
        var lbl = document.createElement('div');
        lbl.className = 'print-cell-label';
        lbl.textContent = it.label;
        cell.appendChild(lbl);
      }
      sheet.appendChild(cell);
    });
    document.body.classList.add('print-sheet-mode');
    window.print();
  }

  function parseCsvRow(line) {
    var fields = [];
    var cur = '';
    var inQuotes = false;
    for (var i = 0; i < line.length; i++) {
      var ch = line.charAt(i);
      if (inQuotes) {
        if (ch === '"') {
          if (i + 1 < line.length && line.charAt(i + 1) === '"') {
            cur += '"';
            i++;
          } else {
            inQuotes = false;
          }
        } else {
          cur += ch;
        }
      } else {
        if (ch === '"') {
          inQuotes = true;
        } else if (ch === ',') {
          fields.push(cur.trim());
          cur = '';
        } else {
          cur += ch;
        }
      }
    }
    fields.push(cur.trim());
    return fields;
  }

  function parseBatchLines(text) {
    var lines = String(text || '').split(/\r?\n/);
    var items = [];
    var checkedHeader = false;
    for (var i = 0; i < lines.length; i++) {
      var line = lines[i].trim();
      if (!line) continue;
      var cols = parseCsvRow(line);
      if (!checkedHeader) {
        checkedHeader = true;
        if (cols.length >= 2) {
          var h1 = cols[0].toLowerCase();
          var h2 = cols[1].toLowerCase();
          if (
            /^(label|nama|name|title|judul|id|no)$/.test(h1) &&
            /^(url|link|data|payload|target|tujuan|teks|text|isi)$/.test(h2)
          ) {
            continue;
          }
        }
      }
      var label = '';
      var payload = line;
      if (cols.length >= 2 && cols[0] && cols[1]) {
        label = cols[0];
        payload = cols.slice(1).join(',');
      } else if (cols.length === 1 && cols[0]) {
        payload = cols[0];
      }
      if (!label) label = 'qr-' + (items.length + 1);
      items.push({ label: label, payload: payload });
    }
    return items;
  }

  function renderBatchPreview() {
    var items = parseBatchLines($('batch-textarea').value);
    $('batch-count-text').textContent = I18N.t('batchCountPrefix', state.lang) + ' ' + items.length;
    var grid = $('batch-preview-grid');
    grid.innerHTML = '';
    if (!items.length) return;

    var previewSlice = items.slice(0, 12);
    var hasLogo = state.logo.source !== 'none' && state.logo.imageUrl;
    var renderPreviewItems = function (img) {
      previewSlice.forEach(function (it) {
        try {
          var matrix = RENDERER.createMatrix(it.payload, state.eccLevel, state.typeNumber);
          var c = document.createElement('canvas');
          RENDERER.renderToCanvas(c, matrix, state, 240, img);
          var card = document.createElement('div');
          card.className = 'batch-thumb';
          var im = document.createElement('img');
          im.src = c.toDataURL('image/png');
          im.alt = it.label;
          var sp = document.createElement('span');
          sp.textContent = it.label;
          card.appendChild(im);
          card.appendChild(sp);
          grid.appendChild(card);
        } catch (e) {}
      });
    };

    if (hasLogo) loadImageCached(state.logo.imageUrl, renderPreviewItems);
    else renderPreviewItems(null);
  }

  function sanitizeFilename(name, idx) {
    var clean = String(name || '').replace(/[^a-zA-Z0-9_-]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 40);
    var prefix = String(idx + 1).padStart(2, '0');
    return prefix + '_' + (clean || 'qr');
  }

  function dataUrlToUint8Array(dataUrl) {
    var base64 = dataUrl.split(',')[1] || '';
    var bin = atob(base64);
    var arr = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return arr;
  }

  function exportBatchZip() {
    var items = parseBatchLines($('batch-textarea').value);
    if (!items.length) return showToast(I18N.t('batchEmptyWarn', state.lang));
    if (!ZIP) return;

    var fmt = $('batch-format').value || 'png';
    var size = state.exportSize || 1024;
    var hasLogo = state.logo.source !== 'none' && state.logo.imageUrl;

    var runBuild = function (img) {
      var entries = [];
      var skipped = 0;
      var encoder = typeof TextEncoder !== 'undefined' ? new TextEncoder() : null;
      var offscreen = document.createElement('canvas');

      items.forEach(function (it, idx) {
        try {
          var matrix = RENDERER.createMatrix(it.payload, state.eccLevel, state.typeNumber);
          var fname = sanitizeFilename(it.label, idx) + '.' + fmt;
          if (fmt === 'svg') {
            var svgStr = RENDERER.buildSvgString(matrix, state, size);
            var svgBytes = encoder ? encoder.encode(svgStr) : new Uint8Array([]);
            entries.push({ name: fname, data: svgBytes });
          } else {
            RENDERER.renderToCanvas(offscreen, matrix, state, size, img);
            var pngBytes = dataUrlToUint8Array(offscreen.toDataURL('image/png'));
            entries.push({ name: fname, data: pngBytes });
          }
        } catch (err) {
          skipped++;
        }
      });

      if (skipped > 0) {
        showToast(I18N.t('batchSkippedWarn', state.lang) + ' ' + skipped);
      }
      if (!entries.length) return;

      var zipBytes = ZIP.buildZip(entries);
      triggerDownload(new Blob([zipBytes], { type: 'application/zip' }), 'rinjani-qr-batch.zip');
    };

    if (hasLogo) loadImageCached(state.logo.imageUrl, runBuild);
    else runBuild(null);
  }

  function printBatchSheet() {
    var items = parseBatchLines($('batch-textarea').value);
    if (!items.length) return showToast(I18N.t('batchEmptyWarn', state.lang));
    var hasLogo = state.logo.source !== 'none' && state.logo.imageUrl;
    var runPrint = function (img) {
      var offscreen = document.createElement('canvas');
      var cells = [];
      var skipped = 0;
      items.forEach(function (it) {
        try {
          var matrix = RENDERER.createMatrix(it.payload, state.eccLevel, state.typeNumber);
          RENDERER.renderToCanvas(offscreen, matrix, state, 520, img);
          cells.push({ label: it.label, dataUrl: offscreen.toDataURL('image/png') });
        } catch (err) {
          skipped++;
        }
      });
      if (skipped > 0) {
        showToast(I18N.t('batchSkippedWarn', state.lang) + ' ' + skipped);
      }
      if (!cells.length) return;
      renderMultiUpPrintSheet(cells, 3);
    };
    if (hasLogo) loadImageCached(state.logo.imageUrl, runPrint);
    else runPrint(null);
  }

  function bindEvents() {
    // Tabs + ArrowLeft/ArrowRight keyboard navigation
    var tabButtons = Array.prototype.slice.call(document.querySelectorAll('.tab-btn'));
    function activateTab(btn) {
      var tab = btn.getAttribute('data-tab');
      tabButtons.forEach(function (b) {
        var active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      document.querySelectorAll('.tab-pane').forEach(function (p) {
        p.classList.toggle('active', p.id === 'tab-' + tab);
      });
    }

    tabButtons.forEach(function (btn, idx) {
      btn.addEventListener('click', function () { activateTab(btn); });
      btn.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault();
          var nextIdx = e.key === 'ArrowRight'
            ? (idx + 1) % tabButtons.length
            : (idx - 1 + tabButtons.length) % tabButtons.length;
          tabButtons[nextIdx].focus();
          activateTab(tabButtons[nextIdx]);
        }
      });
    });

    // Undo / Redo
    $('btn-undo').addEventListener('click', performUndo);
    $('btn-redo').addEventListener('click', performRedo);

    // Global keyboard shortcuts: Escape modal close, Focus Trap, Ctrl+Z / Ctrl+Y
    document.addEventListener('keydown', function (e) {
      var openModalEl = document.querySelector('.modal-backdrop:not(.hidden)');
      if (openModalEl) {
        if (e.key === 'Escape') {
          e.preventDefault();
          closeModal(openModalEl);
          return;
        }
        if (e.key === 'Tab') {
          var focusables = openModalEl.querySelectorAll('button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])');
          if (focusables.length) {
            var first = focusables[0];
            var last = focusables[focusables.length - 1];
            if (e.shiftKey && document.activeElement === first) {
              e.preventDefault();
              last.focus();
            } else if (!e.shiftKey && document.activeElement === last) {
              e.preventDefault();
              first.focus();
            }
          }
        }
        return;
      }

      var tag = (document.activeElement && document.activeElement.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) performRedo();
        else performUndo();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        performRedo();
      }
    });

    window.addEventListener('afterprint', function () {
      document.body.classList.remove('print-sheet-mode');
      $('print-sheet').innerHTML = '';
    });

    // Language switch
    $('btn-lang-toggle').addEventListener('click', function () {
      state.lang = state.lang === 'id' ? 'en' : 'id';
      try { localStorage.setItem('rinjani_qr_lang', state.lang); } catch (e) {}
      applyTranslations();
      renderSavedPresetsList();
      scheduleRender();
    });

    // Content type switch
    $('content-type-grid').addEventListener('click', function (e) {
      var btn = e.target.closest('.type-chip');
      if (!btn) return;
      state.contentType = btn.getAttribute('data-type');
      syncUiFromState();
      scheduleRender();
    });

    // Content field bindings
    var fieldMap = {
      'f-url': 'url',
      'f-text': 'text',
      'f-wifi-ssid': 'ssid',
      'f-wifi-pass': 'password',
      'f-wifi-enc': 'encryption',
      'f-vc-first': 'firstName',
      'f-vc-last': 'lastName',
      'f-vc-org': 'org',
      'f-vc-title': 'title',
      'f-vc-phone': 'phone',
      'f-vc-email': 'email',
      'f-vc-url': 'website',
      'f-vc-addr': 'address',
      'f-wa-phone': 'waPhone',
      'f-wa-msg': 'waMessage',
      'f-email-to': 'emailTo',
      'f-email-subj': 'emailSubject',
      'f-email-body': 'emailBody',
      'f-phone': 'phoneNumber',
      'f-sms-phone': 'smsPhone',
      'f-sms-msg': 'smsMessage',
      'f-geo-lat': 'lat',
      'f-geo-lng': 'lng',
      'f-ev-title': 'eventTitle',
      'f-ev-loc': 'eventLocation',
      'f-ev-start': 'eventStart',
      'f-ev-end': 'eventEnd',
      'f-ev-desc': 'eventDesc'
    };

    Object.keys(fieldMap).forEach(function (id) {
      var el = $(id);
      if (!el) return;
      el.addEventListener('input', function () {
        state.fields[fieldMap[id]] = el.value;
        scheduleRender();
      });
    });

    $('f-wifi-hidden').addEventListener('change', function (e) {
      state.fields.hidden = e.target.checked;
      scheduleRender();
    });

    // Shapes
    document.getElementById('tab-shapes').addEventListener('click', function (e) {
      var btn = e.target.closest('.shape-btn');
      if (!btn) return;
      state.shapes[btn.getAttribute('data-shape-group')] = btn.getAttribute('data-shape-id');
      syncUiFromState();
      scheduleRender();
    });

    // Quick themes
    $('theme-grid').addEventListener('click', function (e) {
      var btn = e.target.closest('.theme-btn');
      if (!btn) return;
      var th = PRESETS.DEFAULT_THEMES.find(function (t) { return t.id === btn.getAttribute('data-theme'); });
      if (!th) return;
      state.colors.fg = JSON.parse(JSON.stringify(th.fg));
      state.colors.bg = JSON.parse(JSON.stringify(th.bg));
      state.colors.customCorner = th.customCorner;
      state.colors.cornerSquareColor = th.cornerSquareColor;
      state.colors.cornerDotColor = th.cornerDotColor;
      state.logo.bgColor = th.logoBgColor || th.bg.color1 || '#FFFFFF';
      state.logo.borderColor = th.logoBorderColor || th.frameColor || th.fg.color1;
      state.frame.color = th.frameColor;
      state.frame.bgColor = th.frameBgColor;
      state.frame.textColor = th.frameTextColor;
      state.frame.accentColor = th.frameAccentColor || th.fg.color2 || th.frameColor;
      document.querySelectorAll('#theme-grid .theme-btn').forEach(function (b) {
        b.classList.toggle('active', b === btn);
      });
      syncUiFromState();
      scheduleRender();
    });

    // Color modes & pickers
    $('fg-mode-seg').addEventListener('click', function (e) {
      var btn = e.target.closest('button[data-mode]');
      if (!btn) return;
      state.colors.fg.mode = btn.getAttribute('data-mode');
      syncUiFromState();
      scheduleRender();
    });

    $('bg-mode-seg').addEventListener('click', function (e) {
      var btn = e.target.closest('button[data-mode]');
      if (!btn) return;
      state.colors.bg.mode = btn.getAttribute('data-mode');
      syncUiFromState();
      scheduleRender();
    });

    [
      ['fg-color1', function (v) { state.colors.fg.color1 = v; }],
      ['fg-color2', function (v) { state.colors.fg.color2 = v; }],
      ['fg-angle', function (v) { state.colors.fg.angle = Number(v); }],
      ['cs-color', function (v) { state.colors.cornerSquareColor = v; }],
      ['cd-color', function (v) { state.colors.cornerDotColor = v; }],
      ['bg-color1', function (v) { state.colors.bg.color1 = v; }],
      ['bg-color2', function (v) { state.colors.bg.color2 = v; }],
      ['bg-angle', function (v) { state.colors.bg.angle = Number(v); }],
      ['logo-size', function (v) { state.logo.sizePct = Number(v); }],
      ['logo-padding', function (v) { state.logo.padding = Number(v); }],
      ['logo-opacity', function (v) { state.logo.opacity = Number(v) / 100; }],
      ['logo-bg-color', function (v) { state.logo.bgColor = v; }],
      ['logo-border-color', function (v) { state.logo.borderColor = v; }],
      ['logo-border-w', function (v) { state.logo.borderWidth = Number(v); }],
      ['quiet-zone', function (v) { state.quietZone = Number(v); }],
      ['frame-border-w', function (v) { state.frame.borderWidth = Number(v); }],
      ['frame-radius', function (v) { state.frame.radius = Number(v); }],
      ['frame-color', function (v) { state.frame.color = v; }],
      ['frame-bg-color', function (v) { state.frame.bgColor = v; }],
      ['frame-accent-color', function (v) { state.frame.accentColor = v; }],
      ['frame-text', function (v) { state.frame.text = v; }],
      ['frame-text-color', function (v) { state.frame.textColor = v; }],
      ['frame-font-size', function (v) { state.frame.fontSize = Number(v); }],
      ['frame-cta-offset', function (v) { state.frame.ctaOffset = Number(v); }],
      ['frame-cta-space', function (v) { state.frame.ctaSpace = Number(v); }]
    ].forEach(function (pair) {
      $(pair[0]).addEventListener('input', function (e) {
        pair[1](e.target.value);
        syncUiFromState();
        scheduleRender();
      });
    });

    $('custom-corner-toggle').addEventListener('change', function (e) {
      state.colors.customCorner = e.target.checked;
      syncUiFromState();
      scheduleRender();
    });

    // Logo source selection
    $('logo-source-grid').addEventListener('click', function (e) {
      var btn = e.target.closest('.logo-card');
      if (!btn) return;
      var src = btn.getAttribute('data-logo');
      if (src === 'academy') {
        state.logo.source = 'academy';
        state.logo.imageUrl = LOGOS.academy ? LOGOS.academy.dataUrl : '';
      } else if (src === 'scholars') {
        state.logo.source = 'scholars';
        state.logo.imageUrl = LOGOS.scholars ? LOGOS.scholars.dataUrl : '';
      } else if (src === 'upload') {
        if (state.logo.uploadedDataUrl) {
          state.logo.source = 'upload';
          state.logo.imageUrl = state.logo.uploadedDataUrl;
        } else {
          $('logo-file-input').click();
          return;
        }
      } else {
        state.logo.source = 'none';
      }
      syncUiFromState();
      scheduleRender();
    });

    // Upload dropzone
    var dropzone = $('upload-dropzone');
    dropzone.addEventListener('click', function () { $('logo-file-input').click(); });
    dropzone.addEventListener('dragover', function (e) { e.preventDefault(); dropzone.classList.add('dragover'); });
    dropzone.addEventListener('dragleave', function () { dropzone.classList.remove('dragover'); });
    dropzone.addEventListener('drop', function (e) {
      e.preventDefault();
      dropzone.classList.remove('dragover');
      if (e.dataTransfer && e.dataTransfer.files[0]) {
        handleUploadFile(e.dataTransfer.files[0]);
      }
    });
    $('logo-file-input').addEventListener('change', function (e) {
      if (e.target.files && e.target.files[0]) {
        handleUploadFile(e.target.files[0]);
      }
    });

    // Logo shape segmented control (Original / No Frame vs framed crops)
    $('logo-shape-seg').addEventListener('click', function (e) {
      var btn = e.target.closest('button[data-lshape]');
      if (!btn) return;
      var lshape = btn.getAttribute('data-lshape');
      state.logo.shape = lshape;
      if (lshape === 'original') {
        state.logo.bgEnabled = false;
        state.logo.borderWidth = 0;
      } else if (!state.logo.bgEnabled && state.logo.borderWidth === 0) {
        state.logo.bgEnabled = true;
        state.logo.borderWidth = 2;
      }
      syncUiFromState();
      scheduleRender();
    });

    $('logo-fit-seg').addEventListener('click', function (e) {
      var btn = e.target.closest('button[data-lfit]');
      if (!btn) return;
      state.logo.fit = btn.getAttribute('data-lfit');
      syncUiFromState();
      scheduleRender();
    });

    $('logo-hide-dots').addEventListener('change', function (e) {
      state.logo.hideDots = e.target.checked;
      scheduleRender();
    });
    $('logo-bg-enabled').addEventListener('change', function (e) {
      state.logo.bgEnabled = e.target.checked;
      scheduleRender();
    });

    // Frame style grid, font, icon & shadow
    $('frame-style-grid').addEventListener('click', function (e) {
      var btn = e.target.closest('.frame-btn');
      if (!btn) return;
      state.frame.style = btn.getAttribute('data-frame-id');
      syncUiFromState();
      scheduleRender();
    });
    $('frame-font-family').addEventListener('change', function (e) {
      state.frame.fontFamily = e.target.value;
      scheduleRender();
    });
    $('frame-icon').addEventListener('change', function (e) {
      state.frame.icon = e.target.value;
      scheduleRender();
    });
    $('frame-shadow').addEventListener('change', function (e) {
      state.frame.shadow = e.target.checked;
      scheduleRender();
    });

    // Advanced ECC, Version, Export Size
    $('ecc-seg').addEventListener('click', function (e) {
      var btn = e.target.closest('button[data-ecc]');
      if (!btn) return;
      state.eccLevel = btn.getAttribute('data-ecc');
      syncUiFromState();
      scheduleRender();
    });
    $('qr-version').addEventListener('change', function (e) {
      state.typeNumber = Number(e.target.value) || 0;
      scheduleRender();
    });
    $('export-size-seg').addEventListener('click', function (e) {
      var btn = e.target.closest('button[data-esize]');
      if (!btn) return;
      state.exportSize = Number(btn.getAttribute('data-esize')) || 1024;
      syncUiFromState();
    });

    // Preview backdrop
    $('backdrop-switch').addEventListener('click', function (e) {
      var btn = e.target.closest('button[data-backdrop]');
      if (!btn) return;
      state.backdrop = btn.getAttribute('data-backdrop');
      syncUiFromState();
    });

    // Export actions
    $('btn-dl-png').addEventListener('click', function () { exportRaster('png'); });
    $('btn-dl-svg').addEventListener('click', exportSvg);
    $('btn-dl-jpg').addEventListener('click', function () { exportRaster('jpeg'); });
    $('btn-dl-webp').addEventListener('click', function () { exportRaster('webp'); });
    $('btn-copy-png').addEventListener('click', copyPngToClipboard);
    $('btn-print').addEventListener('click', function () {
      var count = Number($('print-layout-select').value) || 1;
      if (count <= 1 || !lastMatrix) {
        document.body.classList.remove('print-sheet-mode');
        window.print();
        return;
      }
      var hasLogo = state.logo.source !== 'none' && state.logo.imageUrl;
      var runMulti = function (img) {
        var off = document.createElement('canvas');
        RENDERER.renderToCanvas(off, lastMatrix, state, 600, img);
        var url = off.toDataURL('image/png');
        var list = [];
        for (var i = 0; i < count; i++) list.push({ label: state.frame.style !== 'none' ? '' : lastPayload, dataUrl: url });
        renderMultiUpPrintSheet(list, count === 4 ? 2 : 3);
      };
      if (hasLogo) loadImageCached(state.logo.imageUrl, runMulti);
      else runMulti(null);
    });

    // Reset (clears draft too)
    $('btn-reset').addEventListener('click', function () {
      var keepLang = state.lang;
      state = createDefaultState();
      state.lang = keepLang;
      try { localStorage.removeItem(DRAFT_KEY); } catch (e) {}
      syncUiFromState();
      scheduleRender();
    });

    // JSON Export / Import
    $('btn-export-json').addEventListener('click', function () {
      var blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      triggerDownload(blob, 'rinjani-qr-config.json');
    });
    $('input-import-json').addEventListener('change', function (e) {
      var file = e.target.files && e.target.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function (ev) {
        try {
          var imported = JSON.parse(ev.target.result);
          state = mergeWithDefaults(imported);
          syncUiFromState();
          scheduleRender();
        } catch (err) {
          showToast('JSON invalid');
        }
      };
      reader.readAsText(file);
      e.target.value = '';
    });

    // Presets modal
    $('btn-open-presets').addEventListener('click', function () {
      renderSavedPresetsList();
      openModal($('presets-modal'), $('btn-open-presets'));
    });
    $('btn-close-presets').addEventListener('click', function () {
      closeModal($('presets-modal'));
    });
    $('presets-modal').addEventListener('click', function (e) {
      if (e.target === $('presets-modal')) closeModal($('presets-modal'));
    });
    $('btn-save-preset').addEventListener('click', function () {
      var name = $('input-preset-name').value.trim() || ('Preset ' + new Date().toLocaleTimeString());
      PRESETS.addSavedPreset(name, state);
      $('input-preset-name').value = '';
      renderSavedPresetsList();
    });
    $('saved-presets-list').addEventListener('click', function (e) {
      var item = e.target.closest('.preset-item');
      if (!item) return;
      var id = item.getAttribute('data-preset-id');
      if (e.target.closest('.btn-apply-preset')) {
        var found = PRESETS.loadSavedPresets().find(function (p) { return p.id === id; });
        if (found) {
          var keepLang = state.lang;
          state = mergeWithDefaults(found.config);
          state.lang = keepLang;
          syncUiFromState();
          scheduleRender();
          closeModal($('presets-modal'));
        }
      } else if (e.target.closest('.btn-del-preset')) {
        PRESETS.deleteSavedPreset(id);
        renderSavedPresetsList();
      }
    });

    // Batch QR modal
    $('btn-open-batch').addEventListener('click', function () {
      if (!$('batch-textarea').value.trim()) {
        $('batch-textarea').value = 'Rinjani Scholars, https://rinjanischolars.or.id\nPendaftaran, https://rinjanischolars.or.id/daftar\nKontak, mailto:contact@rinjanischolars.or.id';
      }
      renderBatchPreview();
      openModal($('batch-modal'), $('btn-open-batch'));
    });
    $('btn-close-batch').addEventListener('click', function () {
      closeModal($('batch-modal'));
    });
    $('batch-modal').addEventListener('click', function (e) {
      if (e.target === $('batch-modal')) closeModal($('batch-modal'));
    });
    $('batch-textarea').addEventListener('input', renderBatchPreview);
    $('batch-file-input').addEventListener('change', function (e) {
      var file = e.target.files && e.target.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function (ev) {
        $('batch-textarea').value = ev.target.result || '';
        renderBatchPreview();
      };
      reader.readAsText(file);
      e.target.value = '';
    });
    $('btn-autofix-scan').addEventListener('click', autoFixScannability);
    $('btn-batch-zip').addEventListener('click', exportBatchZip);
    $('btn-batch-print').addEventListener('click', printBatchSheet);
  }

  function init() {
    if (LOGOS.scholars) $('brand-icon').src = LOGOS.scholars.dataUrl;
    if (LOGOS.academy) $('thumb-logo-academy').src = LOGOS.academy.dataUrl;
    if (LOGOS.scholars) $('thumb-logo-scholars').src = LOGOS.scholars.dataUrl;

    var verSelect = $('qr-version');
    for (var v = 1; v <= 40; v++) {
      var opt = document.createElement('option');
      opt.value = String(v);
      opt.textContent = 'Version ' + v + ' (' + (v * 4 + 17) + '×' + (v * 4 + 17) + ')';
      verSelect.appendChild(opt);
    }

    renderShapeGrids();
    renderFrameGrid();
    renderThemeGrid();
    bindEvents();
    applyTranslations();
    syncUiFromState();
    updateHistoryButtons();
    renderQR();

    if (
      'serviceWorker' in navigator &&
      (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')
    ) {
      navigator.serviceWorker.register('./sw.js').catch(function () {});
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
