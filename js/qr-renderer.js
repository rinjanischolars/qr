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
        return roundedRectPath(x, y, outer, outer, 0.1 * s, 1.15 * s, 0.1 * s, 1.15 * s) +
          (
            'M' + (ix + 0.08 * s).toFixed(2) + ',' + iy.toFixed(2) +
            'V' + (iy + inner - 0.65 * s).toFixed(2) +
            'A' + (0.65 * s).toFixed(2) + ',' + (0.65 * s).toFixed(2) + ' 0 0 0 ' + (ix + 0.65 * s).toFixed(2) + ',' + (iy + inner).toFixed(2) +
            'H' + (ix + inner - 0.08 * s).toFixed(2) +
            'V' + (iy + 0.65 * s).toFixed(2) +
            'A' + (0.65 * s).toFixed(2) + ',' + (0.65 * s).toFixed(2) + ' 0 0 0 ' + (ix + inner - 0.65 * s).toFixed(2) + ',' + iy.toFixed(2) +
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
        return diamondPath(cx, cy, size * 0.58);
      case 'star':
        return starPath(cx, cy, size * 0.56, size * 0.43);
      case 'square':
      default:
        return roundedRectPath(dx, dy, size, size, 0, 0, 0, 0);
    }
  }

  function computeLayout(matrix, state, baseSize) {
    var size = Number(baseSize) || 520;
    var frameStyle = (state.frame && state.frame.style) || 'none';
    var borderW = frameStyle === 'none' ? 0 : Math.round(((state.frame && state.frame.borderWidth) || 0) * (size / 520));
    var quietModules = Math.max(0, Math.min(8, Number(state.quietZone) || 2));

    var extraTop = 0;
    var extraBottom = 0;
    var framePad = 0;

    if (frameStyle === 'simple') {
      framePad = Math.round(size * 0.04) + borderW;
    } else if (frameStyle === 'card') {
      framePad = Math.round(size * 0.065) + borderW;
    } else if (frameStyle === 'badge-bottom') {
      framePad = Math.round(size * 0.05) + borderW;
      extraBottom = Math.round(size * 0.16);
    } else if (frameStyle === 'banner-top') {
      framePad = Math.round(size * 0.05) + borderW;
      extraTop = Math.round(size * 0.145);
    } else if (frameStyle === 'polaroid') {
      framePad = Math.round(size * 0.055) + borderW;
      extraBottom = Math.round(size * 0.18);
    } else if (frameStyle === 'rinjani-frame') {
      framePad = Math.round(size * 0.075) + borderW;
      extraBottom = Math.round(size * 0.17);
    }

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

      parts.push(
        '<rect x="' + fx.toFixed(2) + '" y="' + fy.toFixed(2) + '" width="' + fw.toFixed(2) + '" height="' + fh.toFixed(2) +
        '" rx="' + radius.toFixed(2) + '" ry="' + radius.toFixed(2) + '" fill="' + escapeXml(frameBgColor) + '"' +
        (bw > 0 ? ' stroke="' + escapeXml(frameColor) + '" stroke-width="' + bw + '"' : '') + shadowAttr + '/>'
      );

      if (l.frameStyle === 'rinjani-frame') {
        var inset = outerPad + bw + Math.round(7 * scale);
        var innerR = Math.max(0, radius - 6 * scale);
        parts.push(
          '<rect x="' + inset.toFixed(2) + '" y="' + inset.toFixed(2) + '" width="' + (w - inset * 2).toFixed(2) + '" height="' + (h - inset * 2).toFixed(2) +
          '" rx="' + innerR.toFixed(2) + '" ry="' + innerR.toFixed(2) + '" fill="none" stroke="#F28C18" stroke-width="' + Math.max(2, Math.round(3 * scale)) + '"/>'
        );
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

      parts.push(
        '<image x="' + lb2.x.toFixed(2) + '" y="' + lb2.y.toFixed(2) +
        '" width="' + lb2.w.toFixed(2) + '" height="' + lb2.h.toFixed(2) +
        '" href="' + escapeXml(state.logo.imageUrl) +
        '" preserveAspectRatio="xMidYMid slice" clip-path="url(#qr-logo-clip)" opacity="' + logoOpacity.toFixed(2) + '"/>'
      );
    }

    // Frame Banner / Badge / Caption
    if (l.frameStyle === 'badge-bottom' || l.frameStyle === 'rinjani-frame') {
      var pillW = w * (l.frameStyle === 'rinjani-frame' ? 0.68 : 0.74);
      var pillH = l.extraBottom * 0.66;
      var pillX = (w - pillW) / 2;
      var pillY = h - l.extraBottom + (l.extraBottom - pillH) / 2 - Math.round(10 * scale);
      var pillFill = l.frameStyle === 'rinjani-frame' ? '#081C4C' : frameColor;
      var pillTextFill = l.frameStyle === 'rinjani-frame' ? '#FFFFFF' : frameTextColor;
      parts.push(
        '<rect x="' + pillX.toFixed(2) + '" y="' + pillY.toFixed(2) + '" width="' + pillW.toFixed(2) + '" height="' + pillH.toFixed(2) +
        '" rx="' + (pillH / 2).toFixed(2) + '" fill="' + escapeXml(pillFill) + '"/>'
      );
      parts.push(
        '<text x="' + (w / 2).toFixed(2) + '" y="' + (pillY + pillH / 2 + frameFontSize * 0.34).toFixed(2) +
        '" text-anchor="middle" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-weight="800" font-size="' + frameFontSize +
        '" letter-spacing="1.4" fill="' + escapeXml(pillTextFill) + '">' + escapeXml(frameText) + '</text>'
      );
    } else if (l.frameStyle === 'banner-top') {
      var bPad = Math.round(16 * scale) + bw;
      var bH = l.extraTop * 0.72;
      var bY = Math.round(14 * scale) + bw;
      parts.push(
        '<rect x="' + bPad.toFixed(2) + '" y="' + bY.toFixed(2) + '" width="' + (w - bPad * 2).toFixed(2) + '" height="' + bH.toFixed(2) +
        '" rx="' + Math.max(6, radius * 0.5).toFixed(2) + '" fill="' + escapeXml(frameColor) + '"/>'
      );
      parts.push(
        '<text x="' + (w / 2).toFixed(2) + '" y="' + (bY + bH / 2 + frameFontSize * 0.34).toFixed(2) +
        '" text-anchor="middle" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-weight="800" font-size="' + frameFontSize +
        '" letter-spacing="1.4" fill="' + escapeXml(frameTextColor) + '">' + escapeXml(frameText) + '</text>'
      );
    } else if (l.frameStyle === 'polaroid') {
      var capY = h - l.extraBottom * 0.45;
      parts.push(
        '<text x="' + (w / 2).toFixed(2) + '" y="' + capY.toFixed(2) +
        '" text-anchor="middle" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-weight="700" font-size="' + frameFontSize +
        '" letter-spacing="0.8" fill="' + escapeXml(frameColor) + '">' + escapeXml(frameText) + '</text>'
      );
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
        drawRoundedRectCanvas(ctx, fx, fy, fw, fh, radius);
        ctx.strokeStyle = frameColor;
        ctx.lineWidth = bw;
        ctx.stroke();
      }

      if (l.frameStyle === 'rinjani-frame') {
        var inset = outerPad + bw + Math.round(7 * scale);
        var innerR = Math.max(0, radius - 6 * scale);
        drawRoundedRectCanvas(ctx, inset, inset, w - inset * 2, h - inset * 2, innerR);
        ctx.strokeStyle = '#F28C18';
        ctx.lineWidth = Math.max(2, Math.round(3 * scale));
        ctx.stroke();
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

      // cover-fit center crop like preserveAspectRatio="xMidYMid slice"
      var iw = loadedLogoImg.naturalWidth || loadedLogoImg.width || lb.w;
      var ih = loadedLogoImg.naturalHeight || loadedLogoImg.height || lb.h;
      var imgRatio = iw / ih;
      var boxRatio = lb.w / lb.h;
      var drawW = lb.w;
      var drawH = lb.h;
      var dx = lb.x;
      var dy = lb.y;
      if (imgRatio > boxRatio) {
        drawW = lb.h * imgRatio;
        dx = lb.x - (drawW - lb.w) / 2;
      } else if (imgRatio < boxRatio) {
        drawH = lb.w / imgRatio;
        dy = lb.y - (drawH - lb.h) / 2;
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

    // Frame text & banners
    if (l.frameStyle === 'badge-bottom' || l.frameStyle === 'rinjani-frame') {
      var pillW = w * (l.frameStyle === 'rinjani-frame' ? 0.68 : 0.74);
      var pillH = l.extraBottom * 0.66;
      var pillX = (w - pillW) / 2;
      var pillY = h - l.extraBottom + (l.extraBottom - pillH) / 2 - Math.round(10 * scale);
      var pillFill = l.frameStyle === 'rinjani-frame' ? '#081C4C' : frameColor;
      var pillTextFill = l.frameStyle === 'rinjani-frame' ? '#FFFFFF' : frameTextColor;
      drawRoundedRectCanvas(ctx, pillX, pillY, pillW, pillH, pillH / 2);
      ctx.fillStyle = pillFill;
      ctx.fill();
      ctx.fillStyle = pillTextFill;
      ctx.font = '800 ' + frameFontSize + 'px system-ui, -apple-system, "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(frameText, w / 2, pillY + pillH / 2 + 1);
    } else if (l.frameStyle === 'banner-top') {
      var bPad = Math.round(16 * scale) + bw;
      var bH = l.extraTop * 0.72;
      var bY = Math.round(14 * scale) + bw;
      drawRoundedRectCanvas(ctx, bPad, bY, w - bPad * 2, bH, Math.max(6, radius * 0.5));
      ctx.fillStyle = frameColor;
      ctx.fill();
      ctx.fillStyle = frameTextColor;
      ctx.font = '800 ' + frameFontSize + 'px system-ui, -apple-system, "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(frameText, w / 2, bY + bH / 2 + 1);
    } else if (l.frameStyle === 'polaroid') {
      var capY = h - l.extraBottom * 0.52;
      ctx.fillStyle = frameColor;
      ctx.font = '700 ' + frameFontSize + 'px system-ui, -apple-system, "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(frameText, w / 2, capY);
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
