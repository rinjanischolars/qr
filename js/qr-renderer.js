(function (global) {
  'use strict';

  function createMatrix(text, eccLevel, typeNumber) {
    var qrcodeFn = global.qrcode || (typeof require !== 'undefined' ? require('../lib/qrcode-generator.js') : null);
    if (!qrcodeFn) {
      throw new Error('qrcode-generator library is not loaded');
    }
    if (qrcodeFn.stringToBytesFuncs && qrcodeFn.stringToBytesFuncs['UTF-8']) {
      qrcodeFn.stringToBytes = qrcodeFn.stringToBytesFuncs['UTF-8'];
    }

    var ecc = ['L', 'M', 'Q', 'H'].indexOf(eccLevel) !== -1 ? eccLevel : 'H';
    var ver = Number(typeNumber) || 0;
    var versionAdjusted = false;
    var qr;

    try {
      qr = qrcodeFn(ver, ecc);
      qr.addData(text, 'Byte');
      qr.make();
    } catch (err) {
      if (ver !== 0) {
        qr = qrcodeFn(0, ecc);
        qr.addData(text, 'Byte');
        qr.make();
        versionAdjusted = true;
      } else {
        throw err;
      }
    }

    var count = qr.getModuleCount();
    var modules = new Array(count);
    for (var r = 0; r < count; r++) {
      modules[r] = new Array(count);
      for (var c = 0; c < count; c++) {
        modules[r][c] = qr.isDark(r, c);
      }
    }

    return {
      moduleCount: count,
      modules: modules,
      eccLevel: ecc,
      versionAdjusted: versionAdjusted,
      actualVersion: Math.round((count - 17) / 4)
    };
  }

  function isInFinder(r, c, n) {
    var tl = r < 7 && c < 7;
    var tr = r < 7 && c >= n - 7;
    var bl = r >= n - 7 && c < 7;
    return tl || tr || bl;
  }

  function isInFinderZone(r, c, n) {
    // 7x7 finder + 1 module separator
    var tl = r < 8 && c < 8;
    var tr = r < 8 && c >= n - 8;
    var bl = r >= n - 8 && c < 8;
    return tl || tr || bl;
  }

  function roundedRectPath(x, y, w, h, tl, tr, br, bl) {
    var maxR = Math.min(w, h) / 2;
    tl = Math.min(Math.max(0, tl || 0), maxR);
    tr = Math.min(Math.max(0, tr || 0), maxR);
    br = Math.min(Math.max(0, br || 0), maxR);
    bl = Math.min(Math.max(0, bl || 0), maxR);

    return (
      'M' + (x + tl).toFixed(2) + ',' + y.toFixed(2) +
      'H' + (x + w - tr).toFixed(2) +
      (tr ? 'A' + tr.toFixed(2) + ',' + tr.toFixed(2) + ' 0 0 1 ' + (x + w).toFixed(2) + ',' + (y + tr).toFixed(2) : '') +
      'V' + (y + h - br).toFixed(2) +
      (br ? 'A' + br.toFixed(2) + ',' + br.toFixed(2) + ' 0 0 1 ' + (x + w - br).toFixed(2) + ',' + (y + h).toFixed(2) : '') +
      'H' + (x + bl).toFixed(2) +
      (bl ? 'A' + bl.toFixed(2) + ',' + bl.toFixed(2) + ' 0 0 1 ' + x.toFixed(2) + ',' + (y + h - bl).toFixed(2) : '') +
      'V' + (y + tl).toFixed(2) +
      (tl ? 'A' + tl.toFixed(2) + ',' + tl.toFixed(2) + ' 0 0 1 ' + (x + tl).toFixed(2) + ',' + y.toFixed(2) : '') +
      'Z'
    );
  }

  function roundedRectCCW(x, y, w, h, r) {
    var maxR = Math.min(w, h) / 2;
    r = Math.min(Math.max(0, r || 0), maxR);
    return (
      'M' + (x + r).toFixed(2) + ',' + y.toFixed(2) +
      (r ? 'A' + r.toFixed(2) + ',' + r.toFixed(2) + ' 0 0 0 ' + x.toFixed(2) + ',' + (y + r).toFixed(2) : '') +
      'V' + (y + h - r).toFixed(2) +
      (r ? 'A' + r.toFixed(2) + ',' + r.toFixed(2) + ' 0 0 0 ' + (x + r).toFixed(2) + ',' + (y + h).toFixed(2) : '') +
      'H' + (x + w - r).toFixed(2) +
      (r ? 'A' + r.toFixed(2) + ',' + r.toFixed(2) + ' 0 0 0 ' + (x + w).toFixed(2) + ',' + (y + h - r).toFixed(2) : '') +
      'V' + (y + r).toFixed(2) +
      (r ? 'A' + r.toFixed(2) + ',' + r.toFixed(2) + ' 0 0 0 ' + (x + w - r).toFixed(2) + ',' + y.toFixed(2) : '') +
      'Z'
    );
  }

  function circlePath(cx, cy, r, ccw) {
    var sweep = ccw ? 0 : 1;
    return (
      'M' + (cx - r).toFixed(2) + ',' + cy.toFixed(2) +
      'A' + r.toFixed(2) + ',' + r.toFixed(2) + ' 0 1 ' + sweep + ' ' + (cx + r).toFixed(2) + ',' + cy.toFixed(2) +
      'A' + r.toFixed(2) + ',' + r.toFixed(2) + ' 0 1 ' + sweep + ' ' + (cx - r).toFixed(2) + ',' + cy.toFixed(2) +
      'Z'
    );
  }

  function diamondPath(cx, cy, r) {
    return (
      'M' + cx.toFixed(2) + ',' + (cy - r).toFixed(2) +
      'L' + (cx + r).toFixed(2) + ',' + cy.toFixed(2) +
      'L' + cx.toFixed(2) + ',' + (cy + r).toFixed(2) +
      'L' + (cx - r).toFixed(2) + ',' + cy.toFixed(2) +
      'Z'
    );
  }

  function bowedDiamondPath(cx, cy, r, bulge) {
    var b = r * (bulge || 0.28);
    return (
      'M' + cx.toFixed(2) + ',' + (cy - r).toFixed(2) +
      'Q' + (cx + r * 0.5 + b).toFixed(2) + ',' + (cy - r * 0.5 - b).toFixed(2) + ' ' + (cx + r).toFixed(2) + ',' + cy.toFixed(2) +
      'Q' + (cx + r * 0.5 + b).toFixed(2) + ',' + (cy + r * 0.5 + b).toFixed(2) + ' ' + cx.toFixed(2) + ',' + (cy + r).toFixed(2) +
      'Q' + (cx - r * 0.5 - b).toFixed(2) + ',' + (cy + r * 0.5 + b).toFixed(2) + ' ' + (cx - r).toFixed(2) + ',' + cy.toFixed(2) +
      'Q' + (cx - r * 0.5 - b).toFixed(2) + ',' + (cy - r * 0.5 - b).toFixed(2) + ' ' + cx.toFixed(2) + ',' + (cy - r).toFixed(2) +
      'Z'
    );
  }

  function starPath(cx, cy, rOuter, rInner) {
    var pts = [];
    for (var i = 0; i < 8; i++) {
      var angle = (Math.PI / 4) * i - Math.PI / 2;
      var rad = i % 2 === 0 ? rOuter : rInner;
      pts.push((cx + rad * Math.cos(angle)).toFixed(2) + ',' + (cy + rad * Math.sin(angle)).toFixed(2));
    }
    return 'M' + pts.join('L') + 'Z';
  }

  function getModulePath(shape, x, y, s, neighbors) {
    var cx = x + s / 2;
    var cy = y + s / 2;
    var pad = s * 0.04;
    var n = neighbors || {};

    switch (shape) {
      case 'rounded':
        return roundedRectPath(x + pad, y + pad, s - pad * 2, s - pad * 2, s * 0.28, s * 0.28, s * 0.28, s * 0.28);

      case 'dots':
        return circlePath(cx, cy, s * 0.475, false);

      case 'diamond':
        return diamondPath(cx, cy, s * 0.56);

      case 'star':
        return starPath(cx, cy, s * 0.56, s * 0.40);

      case 'classy': {
        var cr = s * 0.45;
        return roundedRectPath(x, y, s, s, n.top || n.left ? 0 : cr, 0, n.bottom || n.right ? 0 : cr, 0);
      }

      case 'classy-rounded': {
        var r2 = s * 0.45;
        var tl = (!n.top && !n.left) ? r2 : 0;
        var tr = (!n.top && !n.right) ? s * 0.16 : 0;
        var br = (!n.bottom && !n.right) ? r2 : 0;
        var bl = (!n.bottom && !n.left) ? s * 0.16 : 0;
        return roundedRectPath(x, y, s, s, tl, tr, br, bl);
      }

      case 'extra-rounded': {
        var er = s * 0.46;
        return roundedRectPath(
          x, y, s, s,
          (!n.top && !n.left) ? er : 0,
          (!n.top && !n.right) ? er : 0,
          (!n.bottom && !n.right) ? er : 0,
          (!n.bottom && !n.left) ? er : 0
        );
      }

      case 'connected': {
        var p = s * 0.12;
        var rx = n.left ? x : x + p;
        var rw = s - (n.left ? 0 : p) - (n.right ? 0 : p);
        var ry = n.top ? y : y + p;
        var rh = s - (n.top ? 0 : p) - (n.bottom ? 0 : p);
        var crConn = s * 0.36;
        return roundedRectPath(
          rx, ry, rw, rh,
          (!n.top && !n.left) ? crConn : 0,
          (!n.top && !n.right) ? crConn : 0,
          (!n.bottom && !n.right) ? crConn : 0,
          (!n.bottom && !n.left) ? crConn : 0
        );
      }

      case 'square':
      default:
        return 'M' + x.toFixed(2) + ',' + y.toFixed(2) + 'h' + s.toFixed(2) + 'v' + s.toFixed(2) + 'h-' + s.toFixed(2) + 'Z';
    }
  }

  function getCornerSquarePath(shape, x, y, s) {
    var outer = 7 * s;
    var inner = 5 * s;
    var ix = x + s;
    var iy = y + s;

    switch (shape) {
      case 'dot':
        return circlePath(x + outer / 2, y + outer / 2, outer / 2, false) +
          circlePath(x + outer / 2, y + outer / 2, inner / 2, true);

      case 'rounded':
        return roundedRectPath(x, y, outer, outer, 1.5 * s, 1.5 * s, 1.5 * s, 1.5 * s) +
          roundedRectCCW(ix, iy, inner, inner, 0.85 * s);

      case 'extra-rounded':
        return roundedRectPath(x, y, outer, outer, 2.35 * s, 2.35 * s, 2.35 * s, 2.35 * s) +
          roundedRectCCW(ix, iy, inner, inner, 1.45 * s);

      case 'leaf':
        return roundedRectPath(x, y, outer, outer, 0.06 * s, 0.65 * s, 0.06 * s, 0.65 * s) +
          (
            'M' + (ix + 0.04 * s).toFixed(2) + ',' + iy.toFixed(2) +
            'V' + (iy + inner - 0.35 * s).toFixed(2) +
            'A' + (0.35 * s).toFixed(2) + ',' + (0.35 * s).toFixed(2) + ' 0 0 0 ' + (ix + 0.35 * s).toFixed(2) + ',' + (iy + inner).toFixed(2) +
            'H' + (ix + inner - 0.04 * s).toFixed(2) +
            'V' + (iy + 0.35 * s).toFixed(2) +
            'A' + (0.35 * s).toFixed(2) + ',' + (0.35 * s).toFixed(2) + ' 0 0 0 ' + (ix + inner - 0.35 * s).toFixed(2) + ',' + iy.toFixed(2) +
            'Z'
          );

      case 'inward': {
        var c = 1.4 * s;
        var ci = 0.7 * s;
        var outerPoly =
          'M' + (x + c).toFixed(2) + ',' + y.toFixed(2) +
          'H' + (x + outer - c).toFixed(2) + 'L' + (x + outer).toFixed(2) + ',' + (y + c).toFixed(2) +
          'V' + (y + outer - c).toFixed(2) + 'L' + (x + outer - c).toFixed(2) + ',' + (y + outer).toFixed(2) +
          'H' + (x + c).toFixed(2) + 'L' + x.toFixed(2) + ',' + (y + outer - c).toFixed(2) +
          'V' + (y + c).toFixed(2) + 'Z';
        var innerPoly =
          'M' + (ix + ci).toFixed(2) + ',' + iy.toFixed(2) +
          'L' + ix.toFixed(2) + ',' + (iy + ci).toFixed(2) +
          'V' + (iy + inner - ci).toFixed(2) + 'L' + (ix + ci).toFixed(2) + ',' + (iy + inner).toFixed(2) +
          'H' + (ix + inner - ci).toFixed(2) + 'L' + (ix + inner).toFixed(2) + ',' + (iy + inner - ci).toFixed(2) +
          'V' + (iy + ci).toFixed(2) + 'L' + (ix + inner - ci).toFixed(2) + ',' + iy.toFixed(2) + 'Z';
        return outerPoly + innerPoly;
      }

      case 'square':
      default:
        return roundedRectPath(x, y, outer, outer, 0, 0, 0, 0) +
          roundedRectCCW(ix, iy, inner, inner, 0);
    }
  }

  function getCornerDotPath(shape, x, y, s) {
    var dx = x + 2 * s;
    var dy = y + 2 * s;
    var size = 3 * s;
    var cx = dx + size / 2;
    var cy = dy + size / 2;

    switch (shape) {
      case 'dot':
        return circlePath(cx, cy, size / 2, false);
      case 'rounded':
        return roundedRectPath(dx, dy, size, size, 0.78 * s, 0.78 * s, 0.78 * s, 0.78 * s);
      case 'diamond':
        return bowedDiamondPath(cx, cy, size * 0.52, 0.32);
      case 'star':
        return starPath(cx, cy, size * 0.56, size * 0.45);
      case 'square':
      default:
        return roundedRectPath(dx, dy, size, size, 0, 0, 0, 0);
    }
  }

  function computeLayout(matrix, state, baseSize) {
    var size = Number(baseSize) || 520;
    var frameStyle = (state.frame && state.frame.style) || 'none';
    var borderW = frameStyle === 'none' ? 0 : Math.round(((state.frame && state.frame.borderWidth) || 0) * (size / 520));
    var quietModules = Math.max(0, Math.min(10, Number(state.quietZone) || 2));

    var extraTop = 0;
    var extraBottom = 0;
    var framePad = 0;

    if (frameStyle === 'simple' || frameStyle === 'dashed-border') {
      framePad = Math.round(size * 0.048) + borderW;
    } else if (frameStyle === 'card' || frameStyle === 'double-border') {
      framePad = Math.round(size * 0.065) + borderW;
    } else if (frameStyle === 'badge-bottom' || frameStyle === 'banner-bottom') {
      framePad = Math.round(size * 0.05) + borderW;
      extraBottom = Math.round(size * 0.16);
    } else if (frameStyle === 'badge-top' || frameStyle === 'banner-top') {
      framePad = Math.round(size * 0.05) + borderW;
      extraTop = Math.round(size * 0.15);
    } else if (frameStyle === 'banner-dual') {
      framePad = Math.round(size * 0.05) + borderW;
      extraTop = Math.round(size * 0.145);
      extraBottom = Math.round(size * 0.065);
    } else if (frameStyle === 'polaroid' || frameStyle === 'ticket') {
      framePad = Math.round(size * 0.055) + borderW;
      extraBottom = Math.round(size * 0.185);
    } else if (frameStyle === 'speech-bubble') {
      framePad = Math.round(size * 0.055) + borderW;
      extraBottom = Math.round(size * 0.21);
    } else if (frameStyle === 'rinjani-frame' || frameStyle === 'neon-glow') {
      framePad = Math.round(size * 0.075) + borderW;
      extraBottom = Math.round(size * 0.17);
    }

    var ctaSpacePct = Math.max(0.55, Math.min(1.6, ((state.frame && Number(state.frame.ctaSpace)) || 100) / 100));
    if (extraTop > 0) extraTop = Math.round(extraTop * ctaSpacePct);
    if (extraBottom > 0) extraBottom = Math.round(extraBottom * ctaSpacePct);

    var totalW = size;
    var totalH = size + extraTop + extraBottom;

    var qrAreaX = framePad;
    var qrAreaY = framePad + extraTop;
    var qrAreaSize = size - framePad * 2;

    var count = matrix.moduleCount;
    var totalModules = count + quietModules * 2;
    var cellSize = qrAreaSize / totalModules;
    var matrixOffset = quietModules * cellSize;

    var matrixX = qrAreaX + matrixOffset;
    var matrixY = qrAreaY + matrixOffset;
    var matrixSize = count * cellSize;

    var logo = state.logo || {};
    var hasLogo = logo.source && logo.source !== 'none' && logo.imageUrl;
    var logoPct = Math.max(0.10, Math.min(0.38, (Number(logo.sizePct) || 22) / 100));
    var logoW = matrixSize * logoPct;
    var logoH = logoW;
    var logoX = matrixX + (matrixSize - logoW) / 2;
    var logoY = matrixY + (matrixSize - logoH) / 2;
    var logoPad = (Number(logo.padding) || 0) * (size / 520);

    return {
      width: totalW,
      height: totalH,
      frameStyle: frameStyle,
      framePad: framePad,
      borderWidth: borderW,
      extraTop: extraTop,
      extraBottom: extraBottom,
      qrArea: { x: qrAreaX, y: qrAreaY, size: qrAreaSize },
      matrixBox: { x: matrixX, y: matrixY, size: matrixSize, cellSize: cellSize, moduleCount: count },
      hasLogo: Boolean(hasLogo),
      logoBox: {
        x: logoX,
        y: logoY,
        w: logoW,
        h: logoH,
        cx: logoX + logoW / 2,
        cy: logoY + logoH / 2,
        pad: logoPad
      }
    };
  }

  function isCellHiddenByLogo(r, c, layout, state) {
    if (!layout.hasLogo || !state.logo.hideDots) return false;
    var n = layout.matrixBox.moduleCount;
    if (isInFinderZone(r, c, n)) return false;

    var cs = layout.matrixBox.cellSize;
    var cx = layout.matrixBox.x + (c + 0.5) * cs;
    var cy = layout.matrixBox.y + (r + 0.5) * cs;

    var lb = layout.logoBox;
    var pad = lb.pad + cs * 0.45;

    if (state.logo.shape === 'circle') {
      var rad = lb.w / 2 + pad;
      var dist = Math.hypot(cx - lb.cx, cy - lb.cy);
      return dist <= rad;
    }

    return (
      cx >= lb.x - pad &&
      cx <= lb.x + lb.w + pad &&
      cy >= lb.y - pad &&
      cy <= lb.y + lb.h + pad
    );
  }

  function getLogoRadius(shape, size) {
    if (shape === 'circle') return size / 2;
    if (shape === 'squircle') return size * 0.34;
    if (shape === 'rounded') return size * 0.18;
    return 0;
  }

  function angleToPoints(angleDeg) {
    var rad = ((Number(angleDeg) || 0) - 90) * (Math.PI / 180);
    var x1 = 50 - Math.cos(rad) * 50;
    var y1 = 50 - Math.sin(rad) * 50;
    var x2 = 50 + Math.cos(rad) * 50;
    var y2 = 50 + Math.sin(rad) * 50;
    return {
      x1: x1.toFixed(1) + '%',
      y1: y1.toFixed(1) + '%',
      x2: x2.toFixed(1) + '%',
      y2: y2.toFixed(1) + '%'
    };
  }

  function buildSceneGeometry(matrix, state, baseSize) {
    var layout = computeLayout(matrix, state, baseSize);
    var n = matrix.moduleCount;
    var mx = layout.matrixBox.x;
    var my = layout.matrixBox.y;
    var cs = layout.matrixBox.cellSize;

    var isVisibleDark = function (r, c) {
      if (r < 0 || c < 0 || r >= n || c >= n) return false;
      if (!matrix.modules[r][c]) return false;
      if (isInFinder(r, c, n)) return false;
      if (isCellHiddenByLogo(r, c, layout, state)) return false;
      return true;
    };

    var moduleShape = (state.shapes && state.shapes.module) || 'square';
    var cornerSquareShape = (state.shapes && state.shapes.cornerSquare) || 'square';
    var cornerDotShape = (state.shapes && state.shapes.cornerDot) || 'square';

    var bodyPaths = [];
    for (var r = 0; r < n; r++) {
      for (var c = 0; c < n; c++) {
        if (!isVisibleDark(r, c)) continue;
        var neighbors = {
          top: isVisibleDark(r - 1, c),
          right: isVisibleDark(r, c + 1),
          bottom: isVisibleDark(r + 1, c),
          left: isVisibleDark(r, c - 1)
        };
        bodyPaths.push(getModulePath(moduleShape, mx + c * cs, my + r * cs, cs, neighbors));
      }
    }

    var finderCoords = [
      { x: mx, y: my },
      { x: mx + (n - 7) * cs, y: my },
      { x: mx, y: my + (n - 7) * cs }
    ];

    var cornerSquarePath = finderCoords.map(function (pt) {
      return getCornerSquarePath(cornerSquareShape, pt.x, pt.y, cs);
    }).join('');

    var cornerDotPath = finderCoords.map(function (pt) {
      return getCornerDotPath(cornerDotShape, pt.x, pt.y, cs);
    }).join('');

    return {
      layout: layout,
      bodyPath: bodyPaths.join(''),
      cornerSquarePath: cornerSquarePath,
      cornerDotPath: cornerDotPath
    };
  }

  function escapeXml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getFrameFontFamily(key) {
    switch (key) {
      case 'serif':
        return 'Georgia, "Times New Roman", Times, serif';
      case 'mono':
        return 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
      case 'rounded':
        return '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';
      case 'sans':
      default:
        return 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
    }
  }

  var FRAME_ICONS_24 = {
    qr: 'M3 3h7v7H3V3zm2 2v3h3V5H5zm9-2h7v7h-7V3zm2 2v3h3V5h-3zM3 14h7v7H3v-7zm2 2v3h3v-3H5zm9 2h2v3h-2v-3zm4-4h3v3h-3v-3zm-4 0h3v3h-3v-3zm4 4h3v3h-3v-3z',
    link: 'M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71 1.42 1.42 1.71-1.71a3 3 0 1 1 4.24 4.24l-3 3a3 3 0 0 1-4.24 0L10 13zm4-2a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71-1.41-1.41-1.71 1.71a3 3 0 0 1-4.24-4.24l3-3a3 3 0 0 1 4.24 0L14 11z',
    wifi: 'M12 18.5a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 0 0 0-3.6zm-4.95-2.83l1.42 1.42a5 5 0 0 1 7.06 0l1.42-1.42a7 7 0 0 0-9.9 0zm-3.53-3.53l1.41 1.41a10 10 0 0 1 14.14 0l1.41-1.41a12 12 0 0 0-16.96 0zM1.4 8.6L2.8 10a15 15 0 0 1 18.4 0l1.4-1.4a17 17 0 0 0-21.2 0z',
    whatsapp: 'M12 2a10 10 0 0 0-8.66 15l-1.2 4.38 4.49-1.18A10 10 0 1 0 12 2zm0 18a8 8 0 0 1-4.08-1.12l-.29-.17-2.66.7.71-2.59-.19-.3A8 8 0 1 1 12 20zm4.4-5.95c-.24-.12-1.42-.7-1.64-.78s-.38-.12-.54.12-.62.78-.76.94-.28.18-.52.06a6.5 6.5 0 0 1-1.92-1.19 7.2 7.2 0 0 1-1.33-1.65c-.14-.24 0-.37.1-.49l.36-.42c.12-.14.16-.24.24-.4s.04-.3-.02-.42-.54-1.3-.74-1.78c-.2-.47-.4-.4-.54-.41h-.46a.9.9 0 0 0-.64.3 2.7 2.7 0 0 0-.84 2 4.7 4.7 0 0 0 .98 2.48 10.7 10.7 0 0 0 4.1 3.63c1.52.66 2.12.71 2.88.6a2.4 2.4 0 0 0 1.62-1.14 2 2 0 0 0 .14-1.14c-.06-.1-.22-.16-.46-.28z',
    mail: 'M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zm0 3.2V18h16V7.2l-8 5-8-5zM12 10.6L19.4 6H4.6L12 10.6z',
    location: 'M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z'
  };

  function renderFrameIconSvg(iconId, x, y, size, color) {
    var d = FRAME_ICONS_24[iconId];
    if (!d) return '';
    var s = size / 24;
    return '<g transform="translate(' + x.toFixed(2) + ',' + y.toFixed(2) + ') scale(' + s.toFixed(4) + ')"><path d="' + d + '" fill="' + escapeXml(color) + '"/></g>';
  }

  function renderFrameIconCanvas(ctx, iconId, x, y, size, color) {
    var d = FRAME_ICONS_24[iconId];
    if (!d) return;
    var s = size / 24;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.fillStyle = color;
    ctx.fill(new Path2D(d));
    ctx.restore();
  }

  function computeCtaPlacement(l, frame, scale) {
    var w = l.width;
    var h = l.height;
    var bw = l.borderWidth;
    var outerPad = frame.shadow ? Math.round(10 * scale) : 0;
    var off = (Number(frame.ctaOffset) || 0) * scale;
    var fs = l.frameStyle;

    if (fs === 'badge-bottom' || fs === 'rinjani-frame' || fs === 'neon-glow' || fs === 'speech-bubble') {
      var pillW = w * (fs === 'rinjani-frame' || fs === 'neon-glow' ? 0.68 : 0.74);
      var baseH = Math.round((fs === 'speech-bubble' ? 48 : 54) * scale);
      var pillH = Math.min(baseH, l.extraBottom * (fs === 'speech-bubble' ? 0.56 : 0.78));
      var baseY = fs === 'speech-bubble'
        ? h - l.extraBottom + Math.round(6 * scale)
        : h - l.extraBottom + (l.extraBottom - pillH) / 2 - Math.round(14 * scale);
      var minY = outerPad + bw + Math.round(4 * scale);
      var maxY = h - outerPad - bw - pillH - (fs === 'rinjani-frame' || fs === 'neon-glow' ? Math.round(11 * scale) : Math.round(4 * scale));
      var pillY = Math.max(minY, Math.min(maxY, baseY + off));
      return { kind: 'pill', x: (w - pillW) / 2, y: pillY, w: pillW, h: pillH, r: pillH / 2, weight: '800' };
    }
    if (fs === 'badge-top') {
      var tpW = w * 0.72;
      var tpH = Math.min(Math.round(52 * scale), l.extraTop * 0.72);
      var tpY = Math.max(outerPad + bw + Math.round(4 * scale), Math.round(14 * scale) + bw + off);
      return { kind: 'pill', x: (w - tpW) / 2, y: tpY, w: tpW, h: tpH, r: tpH / 2, weight: '800' };
    }
    if (fs === 'banner-top' || fs === 'banner-dual') {
      var bPad = Math.round(16 * scale) + bw;
      var bH = Math.min(Math.round(56 * scale), l.extraTop * 0.74);
      var bY = Math.max(outerPad + bw + Math.round(4 * scale), Math.round(14 * scale) + bw + off);
      return { kind: 'banner', x: bPad, y: bY, w: w - bPad * 2, h: bH, weight: '800' };
    }
    if (fs === 'banner-bottom') {
      var bbPad = Math.round(16 * scale) + bw;
      var bbH = Math.min(Math.round(56 * scale), l.extraBottom * 0.74);
      var bbBase = h - l.extraBottom + (l.extraBottom - bbH) / 2 - Math.round(12 * scale);
      var bbY = Math.min(h - outerPad - bw - bbH - Math.round(4 * scale), bbBase + off);
      return { kind: 'banner', x: bbPad, y: bbY, w: w - bbPad * 2, h: bbH, weight: '800' };
    }
    if (fs === 'polaroid' || fs === 'ticket') {
      var capY = Math.min(h - outerPad - bw - Math.round(12 * scale), h - l.extraBottom * 0.50 + off);
      return { kind: 'text', cy: capY, weight: '700' };
    }
    return null;
  }

  var _measureCtx = null;

  function measureTextWidth(text, weight, fontSize, fontStack) {
    if (typeof document !== 'undefined') {
      if (!_measureCtx) {
        var c = document.createElement('canvas');
        _measureCtx = c.getContext('2d');
      }
      if (_measureCtx) {
        _measureCtx.font = weight + ' ' + fontSize + 'px ' + fontStack;
        return _measureCtx.measureText(text).width;
      }
    }
    return String(text || '').length * fontSize * 0.62;
  }

  function buildSvgString(matrix, state, baseSize) {
    var scene = buildSceneGeometry(matrix, state, baseSize);
    var l = scene.layout;
    var w = l.width;
    var h = l.height;
    var colors = state.colors || {};
    var fg = colors.fg || { mode: 'solid', color1: '#081C4C', color2: '#133A7C', angle: 135 };
    var bg = colors.bg || { mode: 'solid', color1: '#FFFFFF', color2: '#F8FAFC', angle: 135 };
    var frame = state.frame || {};
    var scale = w / 520;
    var radius = Math.min(w * 0.14, (Number(frame.radius) || 0) * scale);
    var bw = l.borderWidth;

    var defs = [];
    var fgFill = fg.color1;
    if (fg.mode === 'linear') {
      var pts = angleToPoints(fg.angle);
      defs.push(
        '<linearGradient id="qr-fg-grad" x1="' + pts.x1 + '" y1="' + pts.y1 + '" x2="' + pts.x2 + '" y2="' + pts.y2 + '">' +
        '<stop offset="0%" stop-color="' + escapeXml(fg.color1) + '"/>' +
        '<stop offset="100%" stop-color="' + escapeXml(fg.color2) + '"/>' +
        '</linearGradient>'
      );
      fgFill = 'url(#qr-fg-grad)';
    } else if (fg.mode === 'radial') {
      defs.push(
        '<radialGradient id="qr-fg-grad" cx="50%" cy="50%" r="60%">' +
        '<stop offset="0%" stop-color="' + escapeXml(fg.color1) + '"/>' +
        '<stop offset="100%" stop-color="' + escapeXml(fg.color2) + '"/>' +
        '</radialGradient>'
      );
      fgFill = 'url(#qr-fg-grad)';
    }

    var bgFill = null;
    if (bg.mode === 'solid') {
      bgFill = bg.color1;
    } else if (bg.mode === 'linear') {
      var bpts = angleToPoints(bg.angle);
      defs.push(
        '<linearGradient id="qr-bg-grad" x1="' + bpts.x1 + '" y1="' + bpts.y1 + '" x2="' + bpts.x2 + '" y2="' + bpts.y2 + '">' +
        '<stop offset="0%" stop-color="' + escapeXml(bg.color1) + '"/>' +
        '<stop offset="100%" stop-color="' + escapeXml(bg.color2) + '"/>' +
        '</linearGradient>'
      );
      bgFill = 'url(#qr-bg-grad)';
    } else if (bg.mode === 'radial') {
      defs.push(
        '<radialGradient id="qr-bg-grad" cx="50%" cy="50%" r="65%">' +
        '<stop offset="0%" stop-color="' + escapeXml(bg.color1) + '"/>' +
        '<stop offset="100%" stop-color="' + escapeXml(bg.color2) + '"/>' +
        '</radialGradient>'
      );
      bgFill = 'url(#qr-bg-grad)';
    }

    var parts = [];
    parts.push('<?xml version="1.0" encoding="UTF-8"?>');
    parts.push('<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '">');

    // Frame shadow filter if needed
    if (l.frameStyle !== 'none' && frame.shadow) {
      defs.push(
        '<filter id="qr-frame-shadow" x="-10%" y="-10%" width="120%" height="120%">' +
        '<feDropShadow dx="0" dy="' + (6 * scale).toFixed(1) + '" stdDeviation="' + (10 * scale).toFixed(1) + '" flood-color="#081C4C" flood-opacity="0.14"/>' +
        '</filter>'
      );
    }

    if (l.hasLogo) {
      var lb = l.logoBox;
      var logoR = getLogoRadius(state.logo.shape, lb.w);
      defs.push(
        '<clipPath id="qr-logo-clip">' +
        '<rect x="' + lb.x.toFixed(2) + '" y="' + lb.y.toFixed(2) + '" width="' + lb.w.toFixed(2) + '" height="' + lb.h.toFixed(2) + '" rx="' + logoR.toFixed(2) + '" ry="' + logoR.toFixed(2) + '"/>' +
        '</clipPath>'
      );
    }

    if (defs.length) {
      parts.push('<defs>' + defs.join('') + '</defs>');
    }

    // Outer frame / background layer
    var frameColor = frame.color || '#081C4C';
    var frameBgColor = frame.bgColor || '#FFFFFF';
    var frameText = (frame.text || 'SCAN ME').trim();
    var frameTextColor = frame.textColor || '#FFFFFF';
    var frameFontSize = Math.round((Number(frame.fontSize) || 22) * scale);

    if (l.frameStyle === 'none') {
      if (bgFill) {
        parts.push('<rect x="0" y="0" width="' + w + '" height="' + h + '" fill="' + escapeXml(bgFill) + '"/>');
      }
    } else {
      var shadowAttr = frame.shadow ? ' filter="url(#qr-frame-shadow)"' : '';
      var outerPad = frame.shadow ? Math.round(10 * scale) : 0;
      var fx = outerPad + bw / 2;
      var fy = outerPad + bw / 2;
      var fw = w - outerPad * 2 - bw;
      var fh = h - outerPad * 2 - bw;
      var accentCol = frame.accentColor || '#F28C18';

      if (l.frameStyle === 'speech-bubble') {
        var tailH = Math.round(24 * scale);
        var boxH = fh - tailH;
        parts.push(
          '<rect x="' + fx.toFixed(2) + '" y="' + fy.toFixed(2) + '" width="' + fw.toFixed(2) + '" height="' + boxH.toFixed(2) +
          '" rx="' + radius.toFixed(2) + '" ry="' + radius.toFixed(2) + '" fill="' + escapeXml(frameBgColor) + '"' +
          (bw > 0 ? ' stroke="' + escapeXml(frameColor) + '" stroke-width="' + bw + '"' : '') + shadowAttr + '/>'
        );
        var tx = w / 2;
        var ty = fy + boxH - 1;
        var tw = Math.round(18 * scale);
        parts.push(
          '<polygon points="' + (tx - tw) + ',' + ty + ' ' + (tx + tw) + ',' + ty + ' ' + tx + ',' + (ty + tailH) +
          '" fill="' + escapeXml(frameColor) + '"/>'
        );
      } else {
        var dashAttr = l.frameStyle === 'dashed-border' ? ' stroke-dasharray="' + Math.round(14 * scale) + ' ' + Math.round(9 * scale) + '"' : '';
        parts.push(
          '<rect x="' + fx.toFixed(2) + '" y="' + fy.toFixed(2) + '" width="' + fw.toFixed(2) + '" height="' + fh.toFixed(2) +
          '" rx="' + radius.toFixed(2) + '" ry="' + radius.toFixed(2) + '" fill="' + escapeXml(frameBgColor) + '"' +
          (bw > 0 ? ' stroke="' + escapeXml(frameColor) + '" stroke-width="' + bw + '"' + dashAttr : '') + shadowAttr + '/>'
        );
      }

      if (l.frameStyle === 'rinjani-frame' || l.frameStyle === 'double-border' || l.frameStyle === 'neon-glow') {
        var inset = outerPad + bw + Math.round(7 * scale);
        var innerR = Math.max(0, radius - 6 * scale);
        var ringCol = l.frameStyle === 'double-border' ? (frame.accentColor || frameColor) : accentCol;
        var ringW = l.frameStyle === 'neon-glow' ? Math.max(3, Math.round(5 * scale)) : Math.max(2, Math.round(3 * scale));
        parts.push(
          '<rect x="' + inset.toFixed(2) + '" y="' + inset.toFixed(2) + '" width="' + (w - inset * 2).toFixed(2) + '" height="' + (h - inset * 2).toFixed(2) +
          '" rx="' + innerR.toFixed(2) + '" ry="' + innerR.toFixed(2) + '" fill="none" stroke="' + escapeXml(ringCol) + '" stroke-width="' + ringW + '"/>'
        );
      }

      if (l.frameStyle === 'ticket') {
        var divY = h - l.extraBottom * 0.92;
        var notchR = Math.round(14 * scale);
        parts.push(
          '<line x1="' + (fx + notchR) + '" y1="' + divY.toFixed(2) + '" x2="' + (fx + fw - notchR) + '" y2="' + divY.toFixed(2) +
          '" stroke="' + escapeXml(frameColor) + '" stroke-width="' + Math.max(2, Math.round(2.5 * scale)) + '" stroke-dasharray="' + Math.round(8 * scale) + ' ' + Math.round(6 * scale) + '"/>'
        );
        parts.push('<circle cx="' + fx.toFixed(2) + '" cy="' + divY.toFixed(2) + '" r="' + notchR + '" fill="' + escapeXml(frameColor) + '"/>');
        parts.push('<circle cx="' + (fx + fw).toFixed(2) + '" cy="' + divY.toFixed(2) + '" r="' + notchR + '" fill="' + escapeXml(frameColor) + '"/>');
      }

      // QR internal background inside qrArea
      if (bgFill && bgFill !== frameBgColor) {
        var qrR = Math.max(0, radius * 0.55);
        parts.push(
          '<rect x="' + l.qrArea.x.toFixed(2) + '" y="' + l.qrArea.y.toFixed(2) + '" width="' + l.qrArea.size.toFixed(2) + '" height="' + l.qrArea.size.toFixed(2) +
          '" rx="' + qrR.toFixed(2) + '" ry="' + qrR.toFixed(2) + '" fill="' + escapeXml(bgFill) + '"/>'
        );
      }
    }

    // QR modules & corner patterns
    var csFill = colors.customCorner ? (colors.cornerSquareColor || fgFill) : fgFill;
    var cdFill = colors.customCorner ? (colors.cornerDotColor || fgFill) : fgFill;

    if (scene.bodyPath) {
      parts.push('<path d="' + scene.bodyPath + '" fill="' + escapeXml(fgFill) + '"/>');
    }
    if (scene.cornerSquarePath) {
      parts.push('<path d="' + scene.cornerSquarePath + '" fill="' + escapeXml(csFill) + '" fill-rule="evenodd"/>');
    }
    if (scene.cornerDotPath) {
      parts.push('<path d="' + scene.cornerDotPath + '" fill="' + escapeXml(cdFill) + '"/>');
    }

    // Center Logo
    if (l.hasLogo) {
      var lb2 = l.logoBox;
      var logoOpacity = state.logo.opacity != null ? Number(state.logo.opacity) : 1;
      var plateR = getLogoRadius(state.logo.shape, lb2.w + lb2.pad * 2);
      var lBorderW = (Number(state.logo.borderWidth) || 0) * scale;

      if (state.logo.bgEnabled) {
        parts.push(
          '<rect x="' + (lb2.x - lb2.pad).toFixed(2) + '" y="' + (lb2.y - lb2.pad).toFixed(2) +
          '" width="' + (lb2.w + lb2.pad * 2).toFixed(2) + '" height="' + (lb2.h + lb2.pad * 2).toFixed(2) +
          '" rx="' + plateR.toFixed(2) + '" ry="' + plateR.toFixed(2) +
          '" fill="' + escapeXml(state.logo.bgColor || '#FFFFFF') + '"' +
          (lBorderW > 0 ? ' stroke="' + escapeXml(state.logo.borderColor || '#081C4C') + '" stroke-width="' + lBorderW.toFixed(2) + '"' : '') + '/>'
        );
      } else if (lBorderW > 0) {
        var rImg = getLogoRadius(state.logo.shape, lb2.w);
        parts.push(
          '<rect x="' + lb2.x.toFixed(2) + '" y="' + lb2.y.toFixed(2) +
          '" width="' + lb2.w.toFixed(2) + '" height="' + lb2.h.toFixed(2) +
          '" rx="' + rImg.toFixed(2) + '" ry="' + rImg.toFixed(2) +
          '" fill="none" stroke="' + escapeXml(state.logo.borderColor || '#081C4C') + '" stroke-width="' + lBorderW.toFixed(2) + '"/>'
        );
      }

      var preserveMode = state.logo.fit === 'contain' ? 'xMidYMid meet' : 'xMidYMid slice';
      parts.push(
        '<image x="' + lb2.x.toFixed(2) + '" y="' + lb2.y.toFixed(2) +
        '" width="' + lb2.w.toFixed(2) + '" height="' + lb2.h.toFixed(2) +
        '" href="' + escapeXml(state.logo.imageUrl) +
        '" preserveAspectRatio="' + preserveMode + '" clip-path="url(#qr-logo-clip)" opacity="' + logoOpacity.toFixed(2) + '"/>'
      );
    }

    // Frame Banner / Badge / Caption
    var fontStack = getFrameFontFamily(frame.fontFamily);
    var frameIcon = frame.icon && frame.icon !== 'none' && FRAME_ICONS_24[frame.icon] ? frame.icon : null;
    var iconSize = frameFontSize * 1.05;
    var iconGap = frameIcon ? frameFontSize * 0.42 : 0;
    var cta = computeCtaPlacement(l, frame, scale);
    var measuredTextW = measureTextWidth(frameText, cta ? cta.weight : '800', frameFontSize, fontStack);
    var totalCaptionW = (frameIcon ? iconSize + iconGap : 0) + measuredTextW;
    var textOffsetX = frameIcon ? (iconSize + iconGap) / 2 : 0;

    if (cta) {
      if (cta.kind === 'pill' || cta.kind === 'banner') {
        var boxR = cta.kind === 'pill' ? cta.r : Math.max(6, radius * 0.5);
        parts.push(
          '<rect x="' + cta.x.toFixed(2) + '" y="' + cta.y.toFixed(2) + '" width="' + cta.w.toFixed(2) + '" height="' + cta.h.toFixed(2) +
          '" rx="' + boxR.toFixed(2) + '" fill="' + escapeXml(frameColor) + '"/>'
        );
        if (frameIcon) {
          parts.push(renderFrameIconSvg(frameIcon, w / 2 - totalCaptionW / 2, cta.y + (cta.h - iconSize) / 2, iconSize, frameTextColor));
        }
        parts.push(
          '<text x="' + (w / 2 + textOffsetX).toFixed(2) + '" y="' + (cta.y + cta.h / 2 + frameFontSize * 0.34).toFixed(2) +
          '" text-anchor="middle" font-family="' + escapeXml(fontStack) + '" font-weight="' + cta.weight + '" font-size="' + frameFontSize +
          '" letter-spacing="1.4" fill="' + escapeXml(frameTextColor) + '">' + escapeXml(frameText) + '</text>'
        );
        if (l.frameStyle === 'banner-dual') {
          var barH = Math.max(8, l.extraBottom * 0.48);
          var barY = h - l.extraBottom + Math.round(4 * scale);
          parts.push(
            '<rect x="' + cta.x.toFixed(2) + '" y="' + barY.toFixed(2) + '" width="' + cta.w.toFixed(2) + '" height="' + barH.toFixed(2) +
            '" rx="' + (barH / 2).toFixed(2) + '" fill="' + escapeXml(frame.accentColor || '#F28C18') + '"/>'
          );
        }
      } else if (cta.kind === 'text') {
        if (frameIcon) {
          parts.push(renderFrameIconSvg(frameIcon, w / 2 - totalCaptionW / 2, cta.cy - iconSize * 0.5, iconSize, frameColor));
        }
        parts.push(
          '<text x="' + (w / 2 + textOffsetX).toFixed(2) + '" y="' + (cta.cy + frameFontSize * 0.34).toFixed(2) +
          '" text-anchor="middle" font-family="' + escapeXml(fontStack) + '" font-weight="' + cta.weight + '" font-size="' + frameFontSize +
          '" letter-spacing="0.8" fill="' + escapeXml(frameColor) + '">' + escapeXml(frameText) + '</text>'
        );
      }
    }

    parts.push('</svg>');
    return parts.join('');
  }

  function makeCanvasFill(ctx, colorCfg, w, h) {
    if (!colorCfg || colorCfg.mode === 'transparent') return null;
    if (colorCfg.mode === 'solid') return colorCfg.color1;
    if (colorCfg.mode === 'radial') {
      var rg = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.max(w, h) * 0.6);
      rg.addColorStop(0, colorCfg.color1);
      rg.addColorStop(1, colorCfg.color2);
      return rg;
    }
    var rad = ((Number(colorCfg.angle) || 0) - 90) * (Math.PI / 180);
    var cx = w / 2;
    var cy = h / 2;
    var r = Math.hypot(w, h) / 2;
    var lg = ctx.createLinearGradient(
      cx - Math.cos(rad) * r,
      cy - Math.sin(rad) * r,
      cx + Math.cos(rad) * r,
      cy + Math.sin(rad) * r
    );
    lg.addColorStop(0, colorCfg.color1);
    lg.addColorStop(1, colorCfg.color2);
    return lg;
  }

  function drawRoundedRectCanvas(ctx, x, y, w, h, r) {
    var rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function renderToCanvas(canvas, matrix, state, baseSize, loadedLogoImg) {
    var scene = buildSceneGeometry(matrix, state, baseSize);
    var l = scene.layout;
    var w = l.width;
    var h = l.height;
    canvas.width = w;
    canvas.height = h;

    var ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, w, h);

    var colors = state.colors || {};
    var fg = colors.fg || { mode: 'solid', color1: '#081C4C', color2: '#133A7C', angle: 135 };
    var bg = colors.bg || { mode: 'solid', color1: '#FFFFFF', color2: '#F8FAFC', angle: 135 };
    var frame = state.frame || {};
    var scale = w / 520;
    var radius = Math.min(w * 0.14, (Number(frame.radius) || 0) * scale);
    var bw = l.borderWidth;

    var frameColor = frame.color || '#081C4C';
    var frameBgColor = frame.bgColor || '#FFFFFF';
    var frameText = (frame.text || 'SCAN ME').trim();
    var frameTextColor = frame.textColor || '#FFFFFF';
    var frameFontSize = Math.round((Number(frame.fontSize) || 22) * scale);

    var bgStyle = makeCanvasFill(ctx, bg, w, h);

    if (l.frameStyle === 'none') {
      if (bgStyle) {
        ctx.fillStyle = bgStyle;
        ctx.fillRect(0, 0, w, h);
      }
    } else {
      var outerPad = frame.shadow ? Math.round(10 * scale) : 0;
      var fx = outerPad + bw / 2;
      var fy = outerPad + bw / 2;
      var fw = w - outerPad * 2 - bw;
      var fh = h - outerPad * 2 - bw;
      var accentColC = frame.accentColor || '#F28C18';

      if (l.frameStyle === 'speech-bubble') {
        var tailHC = Math.round(24 * scale);
        var boxHC = fh - tailHC;
        ctx.save();
        if (frame.shadow) {
          ctx.shadowColor = 'rgba(8, 28, 76, 0.14)';
          ctx.shadowBlur = 18 * scale;
          ctx.shadowOffsetY = 6 * scale;
        }
        drawRoundedRectCanvas(ctx, fx, fy, fw, boxHC, radius);
        ctx.fillStyle = frameBgColor;
        ctx.fill();
        ctx.restore();
        if (bw > 0) {
          drawRoundedRectCanvas(ctx, fx, fy, fw, boxHC, radius);
          ctx.strokeStyle = frameColor;
          ctx.lineWidth = bw;
          ctx.stroke();
        }
        var txC = w / 2;
        var tyC = fy + boxHC - 1;
        var twC = Math.round(18 * scale);
        ctx.beginPath();
        ctx.moveTo(txC - twC, tyC);
        ctx.lineTo(txC + twC, tyC);
        ctx.lineTo(txC, tyC + tailHC);
        ctx.closePath();
        ctx.fillStyle = frameColor;
        ctx.fill();
      } else {
        ctx.save();
        if (frame.shadow) {
          ctx.shadowColor = 'rgba(8, 28, 76, 0.14)';
          ctx.shadowBlur = 18 * scale;
          ctx.shadowOffsetY = 6 * scale;
        }
        drawRoundedRectCanvas(ctx, fx, fy, fw, fh, radius);
        ctx.fillStyle = frameBgColor;
        ctx.fill();
        ctx.restore();

        if (bw > 0) {
          ctx.save();
          if (l.frameStyle === 'dashed-border') {
            ctx.setLineDash([Math.round(14 * scale), Math.round(9 * scale)]);
          }
          drawRoundedRectCanvas(ctx, fx, fy, fw, fh, radius);
          ctx.strokeStyle = frameColor;
          ctx.lineWidth = bw;
          ctx.stroke();
          ctx.restore();
        }
      }

      if (l.frameStyle === 'rinjani-frame' || l.frameStyle === 'double-border' || l.frameStyle === 'neon-glow') {
        var inset = outerPad + bw + Math.round(7 * scale);
        var innerR = Math.max(0, radius - 6 * scale);
        drawRoundedRectCanvas(ctx, inset, inset, w - inset * 2, h - inset * 2, innerR);
        ctx.strokeStyle = l.frameStyle === 'double-border' ? (frame.accentColor || frameColor) : accentColC;
        ctx.lineWidth = l.frameStyle === 'neon-glow' ? Math.max(3, Math.round(5 * scale)) : Math.max(2, Math.round(3 * scale));
        ctx.stroke();
      }

      if (l.frameStyle === 'ticket') {
        var divYC = h - l.extraBottom * 0.92;
        var notchRC = Math.round(14 * scale);
        ctx.save();
        ctx.setLineDash([Math.round(8 * scale), Math.round(6 * scale)]);
        ctx.strokeStyle = frameColor;
        ctx.lineWidth = Math.max(2, Math.round(2.5 * scale));
        ctx.beginPath();
        ctx.moveTo(fx + notchRC, divYC);
        ctx.lineTo(fx + fw - notchRC, divYC);
        ctx.stroke();
        ctx.restore();
        ctx.fillStyle = frameColor;
        ctx.beginPath(); ctx.arc(fx, divYC, notchRC, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(fx + fw, divYC, notchRC, 0, Math.PI * 2); ctx.fill();
      }

      if (bgStyle && bgStyle !== frameBgColor) {
        var qrR = Math.max(0, radius * 0.55);
        drawRoundedRectCanvas(ctx, l.qrArea.x, l.qrArea.y, l.qrArea.size, l.qrArea.size, qrR);
        ctx.fillStyle = bgStyle;
        ctx.fill();
      }
    }

    var fgStyle = makeCanvasFill(ctx, fg, w, h) || '#081C4C';
    var csStyle = colors.customCorner ? (colors.cornerSquareColor || fgStyle) : fgStyle;
    var cdStyle = colors.customCorner ? (colors.cornerDotColor || fgStyle) : fgStyle;

    if (scene.bodyPath) {
      ctx.fillStyle = fgStyle;
      ctx.fill(new Path2D(scene.bodyPath));
    }
    if (scene.cornerSquarePath) {
      ctx.fillStyle = csStyle;
      ctx.fill(new Path2D(scene.cornerSquarePath), 'evenodd');
    }
    if (scene.cornerDotPath) {
      ctx.fillStyle = cdStyle;
      ctx.fill(new Path2D(scene.cornerDotPath));
    }

    if (l.hasLogo && loadedLogoImg) {
      var lb = l.logoBox;
      var logoOpacity = state.logo.opacity != null ? Number(state.logo.opacity) : 1;
      var plateR = getLogoRadius(state.logo.shape, lb.w + lb.pad * 2);
      var lBorderW = (Number(state.logo.borderWidth) || 0) * scale;

      if (state.logo.bgEnabled) {
        drawRoundedRectCanvas(ctx, lb.x - lb.pad, lb.y - lb.pad, lb.w + lb.pad * 2, lb.h + lb.pad * 2, plateR);
        ctx.fillStyle = state.logo.bgColor || '#FFFFFF';
        ctx.fill();
        if (lBorderW > 0) {
          ctx.strokeStyle = state.logo.borderColor || '#081C4C';
          ctx.lineWidth = lBorderW;
          ctx.stroke();
        }
      }

      var rImg = getLogoRadius(state.logo.shape, lb.w);
      ctx.save();
      drawRoundedRectCanvas(ctx, lb.x, lb.y, lb.w, lb.h, rImg);
      ctx.clip();
      ctx.globalAlpha = logoOpacity;

      // cover-fit or contain-fit inside lb
      var iw = loadedLogoImg.naturalWidth || loadedLogoImg.width || lb.w;
      var ih = loadedLogoImg.naturalHeight || loadedLogoImg.height || lb.h;
      var imgRatio = iw / ih;
      var boxRatio = lb.w / lb.h;
      var drawW = lb.w;
      var drawH = lb.h;
      var dx = lb.x;
      var dy = lb.y;
      var isContain = state.logo.fit === 'contain';
      if (isContain ? (imgRatio > boxRatio) : (imgRatio < boxRatio)) {
        drawH = lb.w / imgRatio;
        dy = lb.y + (lb.h - drawH) / 2;
      } else if (isContain ? (imgRatio < boxRatio) : (imgRatio > boxRatio)) {
        drawW = lb.h * imgRatio;
        dx = lb.x + (lb.w - drawW) / 2;
      }
      ctx.drawImage(loadedLogoImg, dx, dy, drawW, drawH);
      ctx.restore();

      if (!state.logo.bgEnabled && lBorderW > 0) {
        drawRoundedRectCanvas(ctx, lb.x, lb.y, lb.w, lb.h, rImg);
        ctx.strokeStyle = state.logo.borderColor || '#081C4C';
        ctx.lineWidth = lBorderW;
        ctx.stroke();
      }
    }

    // Frame text, font & icon
    var fontStackC = getFrameFontFamily(frame.fontFamily);
    var frameIconC = frame.icon && frame.icon !== 'none' && FRAME_ICONS_24[frame.icon] ? frame.icon : null;
    var iconSizeC = frameFontSize * 1.05;
    var iconGapC = frameIconC ? frameFontSize * 0.42 : 0;

    function drawCaptionWithIcon(centerY, weight, color) {
      ctx.fillStyle = color;
      ctx.font = weight + ' ' + frameFontSize + 'px ' + fontStackC;
      ctx.textBaseline = 'middle';
      var textW = ctx.measureText(frameText).width;
      var totalW = (frameIconC ? iconSizeC + iconGapC : 0) + textW;
      var startX = w / 2 - totalW / 2;
      if (frameIconC) {
        renderFrameIconCanvas(ctx, frameIconC, startX, centerY - iconSizeC / 2, iconSizeC, color);
      }
      ctx.textAlign = 'left';
      ctx.fillText(frameText, startX + (frameIconC ? iconSizeC + iconGapC : 0), centerY + 1);
    }

    var ctaC = computeCtaPlacement(l, frame, scale);
    if (ctaC) {
      if (ctaC.kind === 'pill' || ctaC.kind === 'banner') {
        var boxRC = ctaC.kind === 'pill' ? ctaC.r : Math.max(6, radius * 0.5);
        drawRoundedRectCanvas(ctx, ctaC.x, ctaC.y, ctaC.w, ctaC.h, boxRC);
        ctx.fillStyle = frameColor;
        ctx.fill();
        drawCaptionWithIcon(ctaC.y + ctaC.h / 2, ctaC.weight, frameTextColor);
        if (l.frameStyle === 'banner-dual') {
          var barHC = Math.max(8, l.extraBottom * 0.48);
          var barYC = h - l.extraBottom + Math.round(4 * scale);
          drawRoundedRectCanvas(ctx, ctaC.x, barYC, ctaC.w, barHC, barHC / 2);
          ctx.fillStyle = frame.accentColor || '#F28C18';
          ctx.fill();
        }
      } else if (ctaC.kind === 'text') {
        drawCaptionWithIcon(ctaC.cy, ctaC.weight, frameColor);
      }
    }

    return scene;
  }

  function hexToRgb(hex) {
    var m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(String(hex || '').trim());
    if (!m) return { r: 0, g: 0, b: 0 };
    return {
      r: parseInt(m[1], 16),
      g: parseInt(m[2], 16),
      b: parseInt(m[3], 16)
    };
  }

  function luminance(rgb) {
    var arr = [rgb.r, rgb.g, rgb.b].map(function (v) {
      var s = v / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * arr[0] + 0.7152 * arr[1] + 0.0722 * arr[2];
  }

  function getContrastRatio(hex1, hex2) {
    var l1 = luminance(hexToRgb(hex1));
    var l2 = luminance(hexToRgb(hex2));
    var lighter = Math.max(l1, l2);
    var darker = Math.min(l1, l2);
    return (lighter + 0.05) / (darker + 0.05);
  }

  global.QRRenderer = {
    createMatrix: createMatrix,
    computeLayout: computeLayout,
    buildSceneGeometry: buildSceneGeometry,
    buildSvgString: buildSvgString,
    renderToCanvas: renderToCanvas,
    getContrastRatio: getContrastRatio
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = global.QRRenderer;
  }
})(typeof window !== 'undefined' ? window : globalThis);
