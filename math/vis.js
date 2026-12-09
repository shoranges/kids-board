/* 수학 개념 카드 — 그림(SVG) 도우미
   모든 그림은 가로 400 기준 viewBox 로 그리고, 카드 크기에 맞춰 늘어납니다. */
(function () {
  var INK = '#3A302A', SOFT = '#8C7F74', LINE = '#E9DCCF';
  var COL = {
    o: '#EF8A62', od: '#C9643D', ol: '#FFE3D5',
    b: '#5B9BD5', bd: '#2F6389', bl: '#DDEBF8',
    g: '#4FA77A', gl: '#DDF2E5',
    y: '#F2B638', yl: '#FFF1CC',
    r: '#E0645A', rl: '#FCE0DD',
    p: '#9B7BD0', pl: '#ECE4F8',
    ink: INK, soft: SOFT, line: LINE, paper: '#FFFDF9'
  };

  function S(inner, h) {
    return '<svg class="vis" viewBox="0 0 400 ' + (h || 240) + '" xmlns="http://www.w3.org/2000/svg" role="img">' + inner + '</svg>';
  }
  function T(x, y, s, size, fill, weight, anchor) {
    return '<text x="' + x + '" y="' + y + '" font-size="' + (size || 22) + '" fill="' + (fill || INK) +
      '" font-weight="' + (weight || 800) + '" text-anchor="' + (anchor || 'middle') + '" dominant-baseline="central">' + s + '</text>';
  }
  function R(x, y, w, h, fill, rx, stroke, sw, extra) {
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (rx || 0) + '" fill="' + (fill || 'none') +
      '" stroke="' + (stroke || 'none') + '" stroke-width="' + (sw || 0) + '"' + (extra || '') + '/>';
  }
  function Ci(x, y, r, fill, stroke, sw, extra) {
    return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + (fill || 'none') + '" stroke="' + (stroke || 'none') +
      '" stroke-width="' + (sw || 0) + '"' + (extra || '') + '/>';
  }
  function L(x1, y1, x2, y2, stroke, sw, extra) {
    return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + (stroke || INK) + '" stroke-width="' + (sw || 2) +
      '" stroke-linecap="round"' + (extra || '') + '/>';
  }
  function P(points, fill, stroke, sw, extra) {
    return '<polygon points="' + points + '" fill="' + (fill || 'none') + '" stroke="' + (stroke || 'none') + '" stroke-width="' + (sw || 0) +
      '" stroke-linejoin="round"' + (extra || '') + '/>';
  }
  var DASH = ' stroke-dasharray="6 5"';

  /* 화살표 (x1,y1) → (x2,y2) */
  function arrow(x1, y1, x2, y2, col, sw) {
    col = col || SOFT; sw = sw || 3;
    var a = Math.atan2(y2 - y1, x2 - x1), k = 10;
    var p1 = (x2 - k * Math.cos(a - 0.5)) + ',' + (y2 - k * Math.sin(a - 0.5));
    var p2 = (x2 - k * Math.cos(a + 0.5)) + ',' + (y2 - k * Math.sin(a + 0.5));
    return L(x1, y1, x2, y2, col, sw) + '<polyline points="' + p1 + ' ' + x2 + ',' + y2 + ' ' + p2 +
      '" fill="none" stroke="' + col + '" stroke-width="' + sw + '" stroke-linecap="round" stroke-linejoin="round"/>';
  }
  /* 곡선 점프 화살표 (수직선 뛰어 세기) */
  function hop(x1, x2, y, col, label) {
    var mx = (x1 + x2) / 2, top = y - Math.max(22, Math.abs(x2 - x1) * 0.45);
    var a = Math.atan2(y - top, x2 - mx), k = 9;
    var p1 = (x2 - k * Math.cos(a - 0.6)) + ',' + (y - k * Math.sin(a - 0.6));
    var p2 = (x2 - k * Math.cos(a + 0.6)) + ',' + (y - k * Math.sin(a + 0.6));
    return '<path d="M' + x1 + ' ' + y + ' Q' + mx + ' ' + top + ' ' + x2 + ' ' + y + '" fill="none" stroke="' + col + '" stroke-width="3"/>' +
      '<polyline points="' + p1 + ' ' + x2 + ',' + y + ' ' + p2 + '" fill="none" stroke="' + col + '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' +
      (label ? T(mx, (y + top) / 2 - 6, label, 14, col, 900) : '');
  }

  /* SVG 안 분수 */
  function F(x, y, a, b, size, fill) {
    size = size || 24; fill = fill || INK;
    var w = Math.max(String(a).length, String(b).length) * size * 0.62 + 8;
    return T(x, y - size * 0.62, a, size, fill, 900) + L(x - w / 2, y, x + w / 2, y, fill, 2.4) + T(x, y + size * 0.66, b, size, fill, 900);
  }

  /* 접시(묶음)마다 점 — g 묶음 × per 개 */
  function groups(g, per, col, o) {
    o = o || {};
    var cols = per <= 2 ? per : Math.ceil(per / 2), rows = Math.ceil(per / cols);
    var gap = o.gap || 16;
    /* 가로 384 안에 들어가도록 점 크기를 맞춥니다 */
    var fit = ((384 - (g - 1) * gap) / g - 16) / cols;
    var r = Math.min(o.r || 14, (fit - 6) / 2), cell = r * 2 + 6;
    var pw = cols * cell + 16, ph = rows * cell + 16;
    var total = g * pw + (g - 1) * gap, x0 = (400 - total) / 2, cy = o.cy || 110, y0 = cy - ph / 2;
    var out = '';
    for (var i = 0; i < g; i++) {
      var px = x0 + i * (pw + gap);
      out += R(px, y0, pw, ph, o.plate || '#FFF6EC', ph / 2.6, '#EBD7C4', 2);
      for (var k = 0; k < per; k++) {
        var cx = px + 8 + (k % cols) * cell + cell / 2, yy = y0 + 8 + Math.floor(k / cols) * cell + cell / 2;
        out += Ci(cx, yy, r, col, 'rgba(0,0,0,.12)', 1.5) + Ci(cx - r * 0.35, yy - r * 0.35, r * 0.28, 'rgba(255,255,255,.55)');
      }
      if (o.labels) out += T(px + pw / 2, y0 + ph + 18, o.labels[i] || '', 15, SOFT, 800);
    }
    return out;
  }

  /* rows × cols 배열 */
  function array(rows, cols, col, o) {
    o = o || {};
    var r = o.r || 10, gap = o.gap || 6, cell = r * 2 + gap;
    var w = cols * cell - gap, h = rows * cell - gap;
    var cx = o.cx == null ? 200 : o.cx, cy = o.cy == null ? 115 : o.cy;
    var x0 = cx - w / 2, y0 = cy - h / 2, out = '';
    for (var i = 0; i < rows; i++) for (var j = 0; j < cols; j++) {
      var x = x0 + j * cell + r, y = y0 + i * cell + r;
      out += Ci(x, y, r, col, 'rgba(0,0,0,.12)', 1.5);
    }
    return out;
  }

  /* 10칸 판: fills = 칸마다 색 (없으면 빈칸), marks: {index:'x'|'dash'} */
  function tenFrame(x, y, cell, fills, marks) {
    marks = marks || {};
    var out = R(x - 4, y - 4, cell * 5 + 8, cell * 2 + 8, '#fff', 10, '#D9C6B3', 2.5);
    for (var i = 0; i < 10; i++) {
      var cx = x + (i % 5) * cell, cy = y + Math.floor(i / 5) * cell;
      out += R(cx, cy, cell, cell, 'none', 0, '#E6D6C6', 1.5);
      var m = marks[i];
      if (m === 'dash') out += Ci(cx + cell / 2, cy + cell / 2, cell * 0.34, 'none', COL.o, 3, DASH.replace('6 5', '4 4'));
      else if (fills[i]) out += Ci(cx + cell / 2, cy + cell / 2, cell * 0.34, fills[i], 'rgba(0,0,0,.12)', 1.5, m === 'x' ? ' opacity=".28"' : '');
      if (m === 'x') {
        var c = cell * 0.24;
        out += L(cx + cell / 2 - c, cy + cell / 2 - c, cx + cell / 2 + c, cy + cell / 2 + c, COL.r, 4) +
               L(cx + cell / 2 + c, cy + cell / 2 - c, cx + cell / 2 - c, cy + cell / 2 + c, COL.r, 4);
      }
    }
    return out;
  }
  function rep(n, c) { var a = []; for (var i = 0; i < n; i++) a.push(c); return a; }

  /* 분수 막대: n 조각 중 앞 k 조각 색칠 (cols: 조각별 색 배열 가능) */
  function bar(x, y, w, h, n, k, col, label) {
    var out = R(x, y, w, h, '#fff', 6, INK, 2.5), pw = w / n;
    for (var i = 0; i < n; i++) {
      var c = Array.isArray(col) ? col[i] : (i < k ? col : null);
      if (c) out += R(x + i * pw + 1.5, y + 1.5, pw - 3, h - 3, c, 3);
      if (i) out += L(x + i * pw, y, x + i * pw, y + h, INK, 1.6);
    }
    if (label) out += label;
    return out;
  }

  /* 시계 */
  function clock(h, m, o) {
    o = o || {};
    var cx = o.cx || 200, cy = o.cy || 120, r = o.r || 96, out = '';
    out += Ci(cx, cy, r + 6, '#fff', INK, 4) ;
    for (var i = 0; i < 60; i++) {
      var a = i * Math.PI / 30, big = i % 5 === 0, r1 = r - (big ? 11 : 5);
      out += L(cx + Math.sin(a) * r1, cy - Math.cos(a) * r1, cx + Math.sin(a) * r, cy - Math.cos(a) * r,
        o.ticks && !big ? COL.b : INK, big ? 3 : 1.4);
    }
    for (var n = 1; n <= 12; n++) {
      var a2 = n * Math.PI / 6;
      out += T(cx + Math.sin(a2) * (r - 26), cy - Math.cos(a2) * (r - 26) + 1, n, r * 0.2, INK, 900);
      if (o.minutes) out += T(cx + Math.sin(a2) * (r + 22), cy - Math.cos(a2) * (r + 22), (n * 5) % 60 === 0 ? '0' : n * 5, 13, COL.bd, 900);
    }
    var ha = ((h % 12) + m / 60) * Math.PI / 6, ma = m * Math.PI / 30;
    out += L(cx, cy, cx + Math.sin(ma) * (r - 14), cy - Math.cos(ma) * (r - 14), o.mc || COL.b, 6);
    out += L(cx, cy, cx + Math.sin(ha) * (r * 0.52), cy - Math.cos(ha) * (r * 0.52), o.hc || COL.o, 9);
    out += Ci(cx, cy, 7, INK);
    if (o.legend) {
      out += R(10, 34, 92, 30, COL.ol, 15) + T(56, 49, '짧은바늘', 15, COL.od, 900);
      out += R(298, 34, 92, 30, COL.bl, 15) + T(344, 49, '긴바늘', 15, COL.bd, 900);
    }
    return out;
  }

  /* 자: 0 ~ n cm, unit px */
  function ruler(x, y, n, unit) {
    var out = R(x - 12, y, n * unit + 24, 46, '#FFF3C4', 6, '#D9B44A', 2);
    for (var i = 0; i <= n * 10; i++) {
      var big = i % 10 === 0, mid = i % 5 === 0, xx = x + i * unit / 10;
      out += L(xx, y, xx, y + (big ? 18 : mid ? 12 : 7), '#5C4A20', big ? 2 : 1);
      if (big) out += T(xx, y + 31, i / 10, 13, '#5C4A20', 800);
    }
    return out;
  }

  /* 수직선 */
  function numberLine(x1, x2, y, from, to, o) {
    o = o || {};
    var out = L(x1 - 10, y, x2 + 14, y, INK, 2.5), step = (x2 - x1) / (to - from);
    for (var v = from; v <= to; v++) {
      var xx = x1 + (v - from) * step, on = o.mark && o.mark.indexOf(v) >= 0;
      out += L(xx, y - 6, xx, y + 6, INK, on ? 2.6 : 1.4);
      if (!o.every || v % o.every === 0 || on)
        out += on ? Ci(xx, y + 22, 12, o.col || COL.o) + T(xx, y + 23, v, 13, '#fff', 900) : T(xx, y + 22, v, 13, SOFT, 800);
    }
    return { svg: out, x: function (v) { return x1 + (v - from) * step; } };
  }

  /* 막대그래프 */
  function bars(vals, labels, o) {
    o = o || {};
    var x0 = 70, base = o.base || 200, unit = o.unit || 18, w = 44, gap = (300 - vals.length * w) / (vals.length - 1);
    var out = L(x0 - 14, base, 372, base, INK, 2.5);
    vals.forEach(function (v, i) {
      var x = x0 + i * (w + gap), hl = o.hl && o.hl.indexOf(i) >= 0;
      var col = o.cols ? o.cols[i] : (hl ? COL.o : COL.b);
      if (o.level != null) {
        var lv = o.level, top = Math.min(v, lv);
        out += R(x, base - top * unit, w, top * unit, COL.b, 4);
        if (v > lv) out += R(x, base - v * unit, w, (v - lv) * unit, COL.o, 4, COL.od, 2);
        if (v < lv) out += R(x, base - lv * unit, w, (lv - v) * unit, COL.ol, 4, COL.o, 2.5, DASH);
      } else {
        out += R(x, base - v * unit, w, v * unit, col, 5);
      }
      out += T(x + w / 2, base - Math.max(v, o.level || 0) * unit - 14, v, 16, INK, 900);
      out += T(x + w / 2, base + 18, labels[i], 15, SOFT, 800);
    });
    if (o.avg != null) {
      var yy = base - o.avg * unit;
      out += L(x0 - 20, yy, 376, yy, COL.r, 3, DASH) + R(4, yy - 13, 58, 26, COL.r, 13) + T(33, yy, '평균 ' + o.avg, 13, '#fff', 900);
    }
    return out;
  }

  /* 10 × 10 판 (소수 곱셈) */
  function hundred(x, y, cell, colsOn, rowsOn) {
    var out = '';
    for (var i = 0; i < 10; i++) for (var j = 0; j < 10; j++) {
      var c = j < colsOn, r = i >= 10 - rowsOn, fill = c && r ? '#B06BC4' : c ? COL.bl : r ? COL.ol : '#fff';
      out += R(x + j * cell, y + i * cell, cell, cell, fill, 0, '#D8CBBE', 1);
    }
    out += R(x, y, cell * 10, cell * 10, 'none', 0, INK, 2.5);
    return out;
  }

  /* 칸 타일 직사각형 */
  function tiles(x, y, cols, rows, cell, col) {
    var out = '';
    for (var i = 0; i < rows; i++) for (var j = 0; j < cols; j++)
      out += R(x + j * cell, y + i * cell, cell, cell, col, 2, '#fff', 2);
    return out;
  }

  /* 동그라미 숫자 풍선 */
  function chip(x, y, s, bg, fg, size, w) {
    size = size || 17; w = w || Math.max(34, String(s).length * size * 0.62 + 20);
    return R(x - w / 2, y - size * 0.95, w, size * 1.9, bg, size * 0.95) + T(x, y + 1, s, size, fg || '#fff', 900);
  }

  window.V = { COL: COL, S: S, T: T, R: R, Ci: Ci, L: L, P: P, DASH: DASH, arrow: arrow, hop: hop, F: F, groups: groups, array: array,
    tenFrame: tenFrame, rep: rep, bar: bar, clock: clock, ruler: ruler, numberLine: numberLine, bars: bars, hundred: hundred,
    tiles: tiles, chip: chip };
})();
