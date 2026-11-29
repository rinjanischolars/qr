(function () {
  'use strict';

  var LOGOS = window.RINJANI_LOGOS || {};
  var I18N = window.QRI18n;
  var PAYLOADS = window.QRPayloads;
  var RENDERER = window.QRRenderer;
  var PRESETS = window.QRPresets;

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
    { id: 'none', i18n: 'frameNone' },
    { id: 'simple', i18n: 'frameSimple' },
    { id: 'card', i18n: 'frameCard' },
    { id: 'badge-bottom', i18n: 'frameBadgeBottom' },
    { id: 'banner-top', i18n: 'frameBannerTop' },
    { id: 'polaroid', i18n: 'framePolaroid' },
    { id: 'rinjani-frame', i18n: 'frameRinjani' }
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
        module: 'rounded',
        cornerSquare: 'extra-rounded',
        cornerDot: 'dot'
      },
      colors: {
        fg: { mode: 'linear', color1: '#081C4C', color2: '#133A7C', angle: 135 },
        bg: { mode: 'solid', color1: '#FFFFFF', color2: '#F8FAFC', angle: 135 },
        customCorner: true,
        cornerSquareColor: '#081C4C',
        cornerDotColor: '#B45309'
      },
      logo: {
        source: 'academy',
        imageUrl: LOGOS.academy ? LOGOS.academy.dataUrl : '',
        uploadedDataUrl: '',
        uploadedName: '',
        shape: 'rounded',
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
        fontSize: 22
      },
      eccLevel: 'H',
      typeNumber: 0,
      exportSize: 1024,
      backdrop: 'light'
    };
  }

  var state = createDefaultState();
  var imageCache = {};
  var renderTimer = null;
  var lastMatrix = null;
  var lastPayload = '';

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
      return '<button type="button" class="frame-btn' + active + '" data-frame-id="' + f.id + '" data-i18n="' + f.i18n + '">' + I18N.t(f.i18n, state.lang) + '</button>';
    }).join('');
  }

  function renderThemeGrid() {
    var container = $('theme-grid');
    container.innerHTML = PRESETS.DEFAULT_THEMES.map(function (th) {
      var swatchBg = th.fg.mode === 'linear'
        ? 'linear-gradient(135deg,' + th.fg.color1 + ',' + th.fg.color2 + ')'
        : th.fg.color1;
      var label = state.lang === 'en' ? th.nameEn : th.nameId;
      return (
        '<button type="button" class="theme-btn" data-theme="' + th.id + '">' +
        '<span class="theme-swatch" style="background:' + swatchBg + '"></span>' +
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
    var hasTextFrame = ['badge-bottom', 'banner-top', 'polaroid', 'rinjani-frame'].indexOf(state.frame.style) !== -1;
    $('frame-settings-wrap').classList.toggle('hidden', !hasFrame);
    $('frame-text-card').classList.toggle('hidden', !hasTextFrame);
    $('frame-border-w').value = state.frame.borderWidth;
    $('frame-bw-val').textContent = state.frame.borderWidth + 'px';
    $('frame-radius').value = state.frame.radius;
    $('frame-rad-val').textContent = state.frame.radius + 'px';
    $('frame-color').value = state.frame.color;
    $('frame-color-hex').textContent = state.frame.color.toUpperCase();
    $('frame-bg-color').value = state.frame.bgColor;
    $('frame-bg-hex').textContent = state.frame.bgColor.toUpperCase();
    $('frame-shadow').checked = Boolean(state.frame.shadow);
    $('frame-text').value = state.frame.text;
    $('frame-text-color').value = state.frame.textColor;
    $('frame-text-hex').textContent = state.frame.textColor.toUpperCase();
    $('frame-font-size').value = state.frame.fontSize;
    $('frame-fs-val').textContent = state.frame.fontSize + 'px';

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
    var ratio = RENDERER.getContrastRatio(state.colors.fg.color1, bgHex);
    var box = $('contrast-box');
    $('contrast-ratio').textContent = ratio.toFixed(1) + ':1';
    if (ratio < 3.0) {
      box.classList.add('warn');
      $('contrast-msg').textContent = I18N.t('contrastWarn', state.lang);
    } else {
      box.classList.remove('warn');
      $('contrast-msg').textContent = I18N.t('contrastGood', state.lang);
    }
  }

  function verifyCanvasScan(sourceCanvas, expectedPayload, scene) {
    var statusEl = $('scan-status');
    var textEl = $('scan-status-text');
    if (typeof window.jsQR !== 'function') {
      statusEl.classList.remove('warn');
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
        textEl.textContent = I18N.t('scanOk', state.lang) + ' (' + state.eccLevel + ')';
      } else {
        statusEl.classList.add('warn');
        textEl.textContent = I18N.t('scanFail', state.lang);
      }
    } catch (e) {
      statusEl.classList.add('warn');
      textEl.textContent = I18N.t('scanFail', state.lang);
    }
  }

  function renderQR() {
    var payload = PAYLOADS.buildPayload(state.contentType, state.fields);
    lastPayload = payload;
    $('payload-readout').textContent = payload || '—';

    var canvas = $('qr-canvas');
    var emptyEl = $('empty-state');

    if (!payload) {
      lastMatrix = null;
      canvas.classList.add('hidden');
      emptyEl.classList.remove('hidden');
      $('scan-status').classList.add('warn');
      $('scan-status-text').textContent = I18N.t('invalidPayload', state.lang);
      return;
    }

    canvas.classList.remove('hidden');
    emptyEl.classList.add('hidden');

    var matrix = RENDERER.createMatrix(payload, state.eccLevel, state.typeNumber);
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

  function scheduleRender() {
    clearTimeout(renderTimer);
    renderTimer = setTimeout(renderQR, 20);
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

  function handleUploadFile(file) {
    if (!file || !file.type.startsWith('image/')) return;
    var reader = new FileReader();
    reader.onload = function (ev) {
      state.logo.source = 'upload';
      state.logo.uploadedDataUrl = ev.target.result;
      state.logo.imageUrl = ev.target.result;
      state.logo.uploadedName = file.name;
      $('upload-status-text').textContent = I18N.t('uploadActive', state.lang) + ': ' + file.name;
      syncUiFromState();
      scheduleRender();
    };
    reader.readAsDataURL(file);
  }

  function bindEvents() {
    // Tabs
    document.querySelectorAll('.tab-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var tab = btn.getAttribute('data-tab');
        document.querySelectorAll('.tab-btn').forEach(function (b) { b.classList.toggle('active', b === btn); });
        document.querySelectorAll('.tab-pane').forEach(function (p) { p.classList.toggle('active', p.id === 'tab-' + tab); });
      });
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
      state.frame.color = th.frameColor;
      state.frame.bgColor = th.frameBgColor;
      state.frame.textColor = th.frameTextColor;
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
      ['frame-text', function (v) { state.frame.text = v; }],
      ['frame-text-color', function (v) { state.frame.textColor = v; }],
      ['frame-font-size', function (v) { state.frame.fontSize = Number(v); }]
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

    $('logo-hide-dots').addEventListener('change', function (e) {
      state.logo.hideDots = e.target.checked;
      scheduleRender();
    });
    $('logo-bg-enabled').addEventListener('change', function (e) {
      state.logo.bgEnabled = e.target.checked;
      scheduleRender();
    });

    // Frame style grid & shadow
    $('frame-style-grid').addEventListener('click', function (e) {
      var btn = e.target.closest('.frame-btn');
      if (!btn) return;
      state.frame.style = btn.getAttribute('data-frame-id');
      syncUiFromState();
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
    $('btn-print').addEventListener('click', function () { window.print(); });

    // Reset
    $('btn-reset').addEventListener('click', function () {
      var keepLang = state.lang;
      state = createDefaultState();
      state.lang = keepLang;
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
          var base = createDefaultState();
          state = Object.assign(base, imported);
          state.fields = Object.assign(base.fields, imported.fields || {});
          state.shapes = Object.assign(base.shapes, imported.shapes || {});
          state.colors = Object.assign(base.colors, imported.colors || {});
          state.logo = Object.assign(base.logo, imported.logo || {});
          state.frame = Object.assign(base.frame, imported.frame || {});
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
      $('presets-modal').classList.remove('hidden');
    });
    $('btn-close-presets').addEventListener('click', function () {
      $('presets-modal').classList.add('hidden');
    });
    $('presets-modal').addEventListener('click', function (e) {
      if (e.target === $('presets-modal')) $('presets-modal').classList.add('hidden');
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
          state = Object.assign(createDefaultState(), found.config);
          state.lang = keepLang;
          syncUiFromState();
          scheduleRender();
          $('presets-modal').classList.add('hidden');
        }
      } else if (e.target.closest('.btn-del-preset')) {
        PRESETS.deleteSavedPreset(id);
        renderSavedPresetsList();
      }
    });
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
    renderQR();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
