/* 수학 개념 카드 — 모션(직접 움직여 보는 그림)
   위젯마다 숫자를 바꾸거나 ▶ 단추를 누르면 그림이 움직이며 개념을 보여 줍니다. */
(function () {
  var V = window.V, C = V.COL, S = V.S, T = V.T, R = V.R, Ci = V.Ci, L = V.L, P = V.P, F = V.F;
  function fr(a, b) { return window.fr(a, b); }
  function gcd(a, b) { return b ? gcd(b, a % b) : a; }
  function lcm(a, b) { return a / gcd(a, b) * b; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function num(x) { return String(Math.round(x * 1000) / 1000); }
  function frS(a, b) {
    var g = gcd(a, b); a /= g; b /= g;
    if (b === 1) return String(a);
    if (a > b) return '<span class="mixed">' + Math.floor(a / b) + fr(a % b, b) + '</span>';
    return fr(a, b);
  }

  /* ---------- 위젯 틀 ----------
     spec = { init, controls:[{k,label,min,max,range?,fmt?}], fix(s), actions:[{label, run(s, play)}], draw(s), note(s) } */
  function mount(root, spec) {
    var s = JSON.parse(JSON.stringify(spec.init)), raf = 0, busy = false;
    s.f = null;
    root.innerHTML = '<div class="mo-ctrl"></div><div class="mo-stage"></div><div class="mo-note"></div>';
    var ctrl = root.querySelector('.mo-ctrl'), stage = root.querySelector('.mo-stage'), note = root.querySelector('.mo-note');

    ctrl.innerHTML = (spec.controls || []).map(function (c) {
      if (c.range) {
        return '<label class="mo-range"><em>' + c.label + '</em><input type="range" min="' + c.min + '" max="' + c.max + '" data-k="' + c.k + '"><b data-v="' + c.k + '"></b></label>';
      }
      return '<span class="mo-step"><em>' + c.label + '</em><button type="button" data-k="' + c.k + '" data-d="-1" aria-label="줄이기">−</button>' +
        '<b data-v="' + c.k + '"></b><button type="button" data-k="' + c.k + '" data-d="1" aria-label="늘리기">+</button></span>';
    }).join('') + (spec.actions || []).map(function (a, i) {
      return '<button type="button" class="mo-act" data-a="' + i + '">' + a.label + '</button>';
    }).join('');

    function cfg(k) { return (spec.controls || []).filter(function (c) { return c.k === k; })[0]; }
    function render() {
      stage.innerHTML = spec.draw(s);
      note.innerHTML = spec.note ? spec.note(s) : '';
      (spec.controls || []).forEach(function (c) {
        var v = ctrl.querySelector('[data-v="' + c.k + '"]');
        if (v) v.textContent = c.fmt ? c.fmt(s[c.k]) : s[c.k];
        var inp = ctrl.querySelector('input[data-k="' + c.k + '"]');
        if (inp && +inp.value !== s[c.k]) inp.value = s[c.k];
        [].forEach.call(ctrl.querySelectorAll('button[data-k="' + c.k + '"]'), function (b) {
          b.disabled = busy || (+b.getAttribute('data-d') < 0 ? s[c.k] <= c.min : s[c.k] >= c.max);
        });
      });
      [].forEach.call(ctrl.querySelectorAll('.mo-act'), function (b) { b.disabled = busy; });
    }
    function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; busy = false; }
    function play(ms, step, done) {
      stop(); busy = true;
      var t0 = performance.now();
      function tick(now) {
        var t = Math.min(1, (now - t0) / ms);
        step(t);
        if (t >= 1) { busy = false; raf = 0; if (done) done(); }
        render();
        if (t < 1) raf = requestAnimationFrame(tick);
      }
      raf = requestAnimationFrame(tick);
    }
    function change(k, v) {
      var c = cfg(k);
      s[k] = Math.max(c.min, Math.min(c.max, v));
      s.f = null;
      if (spec.fix) spec.fix(s, k);
      render();
    }
    ctrl.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || busy) return;
      if (b.hasAttribute('data-a')) { spec.actions[+b.getAttribute('data-a')].run(s, play); render(); return; }
      var k = b.getAttribute('data-k');
      change(k, s[k] + (+b.getAttribute('data-d')));
    });
    ctrl.addEventListener('input', function (e) {
      var k = e.target.getAttribute('data-k'); if (!k) return;
      stop(); change(k, +e.target.value);
    });
    render();
    return { destroy: stop };
  }

  /* ---------- 서우 2학년 ---------- */

  var array = {
    init: { a: 3, b: 4, rot: 0 },
    controls: [{ k: 'a', label: '몇 개씩', min: 1, max: 9 }, { k: 'b', label: '몇 묶음', min: 1, max: 9 }],
    actions: [{ label: '↻ 돌려 보기', run: function (s, play) {
      play(700, function (t) { s.f = ease(t); }, function () { s.rot = 1 - s.rot; s.f = null; });
    } }],
    draw: function (s) {
      var rows = s.rot ? s.a : s.b, cols = s.rot ? s.b : s.a;
      var r = Math.min(13, 150 / (Math.max(rows, cols) * 2.6)), gap = r * 0.6, cell = r * 2 + gap;
      var w = cols * cell - gap, h = rows * cell - gap, y0 = 130 - h / 2, out = '';
      if (!s.rot) for (var i = 0; i < rows; i++) out += R(200 - w / 2 - 6, y0 + i * cell - 5, w + 12, 2 * r + 10, '#FFF1EC', r + 5, '#F2D3C8', 1.5);
      out += V.array(rows, cols, C.r, { r: r, gap: gap, cx: 200, cy: 130 });
      var rot = s.f != null ? s.f * 90 : 0;
      return S('<g transform="rotate(' + rot + ' 200 130)">' + out + '</g>', 260);
    },
    note: function (s) {
      var a = s.rot ? s.b : s.a, b = s.rot ? s.a : s.b, adds = [];
      for (var i = 0; i < Math.min(b, 6); i++) adds.push(a);
      return '<b>' + a + '개씩 ' + b + '묶음</b> · ' + adds.join(' + ') + (b > 6 ? ' + … (' + b + '번)' : '') +
        ' = ' + a + ' × ' + b + ' = <mark>' + a * b + '</mark>' + (s.rot ? ' · 돌려도 똑같이 ' + a * b + '개!' : '');
    }
  };

  var tenframe = {
    init: { a: 8, b: 5 },
    controls: [{ k: 'a', label: '앞의 수', min: 1, max: 9 }, { k: 'b', label: '더하는 수', min: 1, max: 9 }],
    actions: [{ label: '▶ 10 만들기', run: function (s, play) { play(1300, function (t) { s.f = ease(t); }); } }],
    draw: function (s) {
      var cell = 34, y = 70, x1 = 22, x2 = 210, t = s.f || 0, k = Math.min(10 - s.a, s.b);
      function pos(x, i) { return [x + (i % 5) * cell + cell / 2, y + Math.floor(i / 5) * cell + cell / 2]; }
      var out = V.tenFrame(x1, y, cell, []) + V.tenFrame(x2, y, cell, []);
      for (var i = 0; i < s.a; i++) { var p = pos(x1, i); out += Ci(p[0], p[1], cell * .34, C.b, 'rgba(0,0,0,.12)', 1.5); }
      for (var j = 0; j < s.b; j++) {
        var from = pos(x2, j), to = j < k ? pos(x1, s.a + j) : pos(x2, j - k);
        out += Ci(lerp(from[0], to[0], t), lerp(from[1], to[1], t), cell * .34, C.o, 'rgba(0,0,0,.12)', 1.5);
      }
      var done = s.f === 1, left = s.a + k, right = s.b - k;
      out += T(x1 + cell * 2.5, 165, done ? left : s.a, 26, C.bd) + T(x2 + cell * 2.5, 165, done ? right : s.b, 26, C.od);
      if (!done && 10 - s.a > 0) out += T(x1 + cell * 2.5, 45, '10까지 ' + (10 - s.a) + '칸 남았어요', 15, C.soft, 900);
      return S(out, 190);
    },
    note: function (s) {
      var k = Math.min(10 - s.a, s.b);
      if (s.f !== 1) return s.a + ' + ' + s.b + ' = ? · ▶를 눌러 주황 구슬을 옮겨 10을 만들어 봐요';
      if (s.a + s.b < 10) return s.a + ' + ' + s.b + ' = <mark>' + (s.a + s.b) + '</mark> (10이 안 돼요)';
      return s.a + ' + ' + s.b + ' = ' + s.a + ' + ' + k + ' + ' + (s.b - k) + ' = 10 + ' + (s.b - k) + ' = <mark>' + (s.a + s.b) + '</mark>';
    }
  };

  var subtract = {
    init: { a: 13, b: 5 },
    controls: [{ k: 'a', label: '처음 수', min: 11, max: 19 }, { k: 'b', label: '빼는 수', min: 1, max: 9 }],
    actions: [{ label: '▶ 10에서 빼기', run: function (s, play) { play(400 + s.b * 220, function (t) { s.f = t; }); } }],
    draw: function (s) {
      var c = Math.floor((s.f || 0) * s.b + 1e-6), marks = {};
      for (var i = 0; i < c; i++) marks[9 - i] = 'x';
      var out = V.tenFrame(22, 70, 34, V.rep(10, C.g), marks) + V.tenFrame(210, 70, 34, V.rep(s.a - 10, C.g));
      out += T(107, 165, s.f === 1 ? '10 − ' + s.b + ' = ' + (10 - s.b) : '10', 22, s.f === 1 ? C.r : C.ink);
      out += T(295, 165, s.a - 10, 22);
      return S(out, 190);
    },
    note: function (s) {
      if (s.f !== 1) return s.a + ' = 10 + ' + (s.a - 10) + ' · ▶를 누르면 10에서 ' + s.b + '개를 빼요';
      return s.a + ' − ' + s.b + ' = (10 − ' + s.b + ') + ' + (s.a - 10) + ' = ' + (10 - s.b) + ' + ' + (s.a - 10) + ' = <mark>' + (s.a - s.b) + '</mark>';
    }
  };

  var share = {
    init: { n: 12, p: 3 },
    controls: [{ k: 'n', label: '사탕', min: 2, max: 30 }, { k: 'p', label: '사람', min: 2, max: 6 }],
    actions: [{ label: '▶ 하나씩 나눠 주기', run: function (s, play) {
      var steps = s.n - s.n % s.p; play(Math.max(600, steps * 230), function (t) { s.f = t; });
    } }],
    draw: function (s) {
      var steps = s.n - s.n % s.p, x = (s.f || 0) * steps, dealt = Math.min(steps, Math.floor(x + 1e-6)), frac = s.f === 1 ? 0 : x - dealt;
      var pw = Math.min(104, 380 / s.p - 8), out = '';
      function pile(q) { return [101 + (q % 10) * 22, 24 + Math.floor(q / 10) * 22]; }
      function plate(i) { return 200 + (i - (s.p - 1) / 2) * (pw + 8); }
      function seat(i, k) { return [plate(i) - 20 + (k % 3) * 20, 136 + Math.floor(k / 3) * 19]; }
      var remain = s.n - dealt - (frac > 0 ? 1 : 0);
      for (var q = 0; q < remain; q++) { var pp = pile(q); out += Ci(pp[0], pp[1], 8.5, C.p, 'rgba(0,0,0,.12)', 1.5); }
      for (var i = 0; i < s.p; i++) {
        var cnt = Math.floor(dealt / s.p) + (i < dealt % s.p ? 1 : 0), cx = plate(i);
        out += R(cx - pw / 2, 120, pw, 112, '#FFF6EC', 18, '#EBD7C4', 2);
        for (var k = 0; k < cnt; k++) { var sp = seat(i, k); out += Ci(sp[0], sp[1], 8, C.p, 'rgba(0,0,0,.12)', 1.5); }
        out += T(cx, 248, ['🧒', '👧', '👦', '🧑', '👩', '👨'][i] + ' ' + cnt + '개', 14, C.soft, 900);
      }
      if (frac > 0) {
        var from = pile(s.n - dealt - 1), to = seat(dealt % s.p, Math.floor(dealt / s.p)), e = ease(frac);
        out += Ci(lerp(from[0], to[0], e), lerp(from[1], to[1], e) - Math.sin(e * Math.PI) * 30, 9, C.p, C.ink, 1.5);
      }
      return S(out, 262);
    },
    note: function (s) {
      var q = Math.floor(s.n / s.p), r = s.n % s.p;
      if (s.f !== 1) return '사탕 ' + s.n + '개를 ' + s.p + '명이 똑같이 나누면 한 명에 몇 개?';
      return s.n + ' ÷ ' + s.p + ' = <mark>' + q + '</mark>' + (r ? ' · 남는 사탕 ' + r + '개 (나머지)' : '') +
        ' · 확인: ' + s.p + ' × ' + q + (r ? ' + ' + r : '') + ' = ' + s.n;
    }
  };

  function clockMove(d) {
    return function (s, play) {
      var from = s.t;
      play(380, function (t) { s.f = from + d * ease(t); }, function () { s.t = ((from + d) % 720 + 720) % 720; s.f = null; });
    };
  }
  var clock = {
    init: { t: 200 },
    actions: [
      { label: '− 1시간', run: clockMove(-60) }, { label: '− 5분', run: clockMove(-5) }, { label: '− 1분', run: clockMove(-1) },
      { label: '+ 1분', run: clockMove(1) }, { label: '+ 5분', run: clockMove(5) }, { label: '+ 1시간', run: clockMove(60) }
    ],
    draw: function (s) {
      var v = ((s.f != null ? s.f : s.t) % 720 + 720) % 720;
      return S(V.clock(Math.floor(v / 60), v % 60, { minutes: 1, ticks: 1, r: 86, cy: 122 }), 245);
    },
    note: function (s) {
      var H = Math.floor(s.t / 60) || 12, M = s.t % 60, base = Math.floor(M / 5), extra = M % 5;
      var hint = M === 0 ? '긴바늘이 12 → 정각' :
        '긴바늘: ' + (extra ? '숫자 ' + (base || 12) + '에서 작은 눈금 ' + extra + '칸 더' : '숫자 ' + base) + ' → ' + M + '분';
      return '<mark>' + H + '시' + (M ? ' ' + M + '분' : '') + '</mark> · ' + hint +
        (M ? ' · 짧은바늘: ' + H + '와 ' + (H % 12 + 1) + ' 사이 → ' + H + '시' : '');
    }
  };

  var ruler = {
    init: { cm: 130 },
    controls: [{ k: 'cm', label: '길이', min: 1, max: 300, range: 1, fmt: function (v) { return v + ' cm'; } }],
    draw: function (s) {
      var x0 = 20, u = 1.2, out = '', m = Math.floor(s.cm / 100), r = s.cm % 100;
      for (var i = 0; i < m; i++) out += R(x0 + i * 100 * u, 70, 100 * u - 2, 46, C.g, 8) + T(x0 + i * 100 * u + 60, 93, '1 m', 18, '#fff', 900);
      if (r) out += R(x0 + m * 100 * u, 70, r * u, 46, C.y, 8) + (r >= 18 ? T(x0 + m * 100 * u + r * u / 2, 93, r, 15, '#5C4A20', 900) : '');
      out += L(x0, 130, x0 + 300 * u, 130, C.soft, 2);
      for (var c = 0; c <= 300; c += 10) out += L(x0 + c * u, 130, x0 + c * u, 130 + (c % 100 === 0 ? 14 : c % 50 === 0 ? 9 : 5), C.soft, c % 100 ? 1.2 : 2);
      [0, 100, 200, 300].forEach(function (c) { out += T(x0 + c * u, 156, c + ' cm', 12, C.soft, 800); });
      out += T(200, 205, s.cm + ' cm = ' + (m ? m + ' m ' : '') + (r || !m ? r + ' cm' : ''), 28, C.ink, 900);
      return S(out, 230);
    },
    note: function (s) {
      var m = Math.floor(s.cm / 100), r = s.cm % 100;
      return '초록 한 칸 = <b>1 m = 100 cm</b> · ' + (m ? m + ' m는 ' + m * 100 + ' cm, ' + m * 100 + ' + ' + r + ' = ' + s.cm + ' cm' : '아직 1 m가 안 돼요 (100 cm보다 짧아요)');
    }
  };

  /* ---------- 서연 5학년 ---------- */

  var equiv = {
    init: { a: 1, b: 2, k: 2 },
    controls: [{ k: 'a', label: '분자', min: 1, max: 5 }, { k: 'b', label: '분모', min: 2, max: 6 }, { k: 'k', label: '× 몇', min: 1, max: 5 }],
    fix: function (s) { if (s.a >= s.b) s.a = s.b - 1; },
    draw: function (s) {
      var out = V.bar(30, 34, 300, 46, s.b, s.a, C.g) + F(365, 57, s.a, s.b, 18);
      out += V.bar(30, 150, 300, 46, s.b * s.k, s.a * s.k, C.g);
      for (var i = 1; i < s.b; i++) out += L(30 + 300 * i / s.b, 146, 30 + 300 * i / s.b, 200, C.ink, 3.4);
      out += F(365, 173, s.a * s.k, s.b * s.k, 18);
      out += V.arrow(180, 90, 180, 138, C.b) + T(200, 114, '한 조각을 ' + s.k + '개로 쪼개기', 14, C.bd, 900, 'start');
      return S(out, 215);
    },
    note: function (s) {
      var g = gcd(s.a, s.b);
      return fr(s.a, s.b) + ' = ' + fr(s.a + '×' + s.k, s.b + '×' + s.k) + ' = ' + fr(s.a * s.k, s.b * s.k) +
        ' · 색칠한 양은 <mark>그대로</mark>!' + (g > 1 ? ' · ' + fr(s.a, s.b) + '는 약분하면 ' + frS(s.a, s.b) : '');
    }
  };

  var fadd = {
    init: { a: 1, b: 2, c: 1, d: 3, st: 0 },
    controls: [{ k: 'a', label: '①분자', min: 1, max: 5 }, { k: 'b', label: '①분모', min: 2, max: 6 },
               { k: 'c', label: '②분자', min: 1, max: 5 }, { k: 'd', label: '②분모', min: 2, max: 6 }],
    fix: function (s) { if (s.a >= s.b) s.a = s.b - 1; if (s.c >= s.d) s.c = s.d - 1; s.st = 0; },
    actions: [{ label: '▶ 다음 단계', run: function (s, play) {
      s.st = (s.st + 1) % 3; if (s.st) play(700, function (t) { s.f = t; }, function () { s.f = null; });
    } }],
    draw: function (s) {
      var D = lcm(s.b, s.d), A = s.a * D / s.b, B = s.c * D / s.d, t = s.f == null ? 1 : ease(s.f), out = '';
      function fine(y, n, op) {
        var o = ''; for (var i = 1; i < n; i++) o += L(30 + 300 * i / n, y, 30 + 300 * i / n, y + 44, C.ink, 1.2, ' opacity="' + op + '"');
        return o;
      }
      if (s.st < 2) {
        out += V.bar(30, 40, 300, 44, s.b, s.a, C.o) + V.bar(30, 130, 300, 44, s.d, s.c, C.b);
        if (s.st === 1) out += fine(40, D, t) + fine(130, D, t);
        out += s.st === 1 ? F(365, 62, A, D, 17) + F(365, 152, B, D, 17) : F(365, 62, s.a, s.b, 17) + F(365, 152, s.c, s.d, 17);
        out += T(200, 108, '+', 26, C.soft, 900);
      } else {
        var tot = A + B, cols = [];
        for (var i = 0; i < tot; i++) cols.push(i < A ? C.o : C.b);
        var bars = Math.ceil(tot / D) || 1;
        for (var k = 0; k < bars; k++) {
          var seg = cols.slice(k * D, k * D + D); while (seg.length < D) seg.push(null);
          out += '<g opacity="' + t + '">' + V.bar(30, 50 + k * 70, 300, 46, D, 0, seg) + '</g>';
        }
        out += F(365, 73, tot, D, 17);
      }
      return S(out, 200);
    },
    note: function (s) {
      var D = lcm(s.b, s.d), A = s.a * D / s.b, B = s.c * D / s.d;
      if (s.st === 0) return fr(s.a, s.b) + ' + ' + fr(s.c, s.d) + ' · 조각 크기가 달라서 바로 못 더해요 → ▶ 다음 단계';
      if (s.st === 1) return '분모 ' + s.b + '와 ' + s.d + '의 최소공배수 <b>' + D + '</b>로 통분: ' + fr(A, D) + ' + ' + fr(B, D);
      var r = frS(A + B, D);
      return fr(A, D) + ' + ' + fr(B, D) + ' = ' + fr(A + B, D) + (r !== fr(A + B, D) ? ' = <mark>' + r + '</mark>' : ' <mark>완성!</mark>');
    }
  };

  var tenth = function (v) { return v === 10 ? '1' : '0.' + v; };
  var grid = {
    init: { x: 3, y: 4 },
    controls: [{ k: 'x', label: '가로', min: 1, max: 10, fmt: tenth }, { k: 'y', label: '세로', min: 1, max: 10, fmt: tenth }],
    draw: function (s) {
      return S(V.hundred(100, 16, 20, s.x, s.y) + T(100 + s.x * 10, 8, tenth(s.x), 14, C.bd, 900) +
        T(84, 216 - s.y * 10, tenth(s.y), 14, C.od, 900, 'end') +
        T(330, 100, '겹친 칸', 15, '#7A3F8C', 900, 'start') + T(330, 124, s.x * s.y + '칸', 22, '#7A3F8C', 900, 'start'), 225);
    },
    note: function (s) {
      return tenth(s.x) + ' × ' + tenth(s.y) + ' = 0.01이 ' + s.x * s.y + '개 = <mark>' + num(s.x * s.y / 100) + '</mark>';
    }
  };

  var shear = {
    init: { b: 5, h: 3, o: 2, tri: 0 },
    controls: [{ k: 'b', label: '밑변', min: 2, max: 7 }, { k: 'h', label: '높이', min: 2, max: 4 }, { k: 'o', label: '기울기', min: 0, max: 4 }],
    fix: function (s) { s.tri = 0; },
    actions: [
      { label: '✂ 잘라서 옮기기', run: function (s, play) { s.tri = 0; if (s.o > 0 && s.o <= s.b) play(1300, function (t) { s.f = ease(t); }); } },
      { label: '◢ 반으로 자르기', run: function (s) { s.tri = 1 - s.tri; s.f = null; } }
    ],
    draw: function (s) {
      var u = 34, yb = 204, yt = yb - s.h * u, x0 = (400 - (s.b + s.o) * u) / 2, out = '';
      for (var gx = x0 - u; gx <= 400; gx += u) out += L(gx, 20, gx, 220, '#EFE6DC', 1);
      for (var gy = yb; gy >= 20; gy -= u) out += L(0, gy, 400, gy, '#EFE6DC', 1);
      var BL = [x0, yb], BR = [x0 + s.b * u, yb], TR = [x0 + (s.b + s.o) * u, yt], TL = [x0 + s.o * u, yt];
      function pts(a) { return a.map(function (p) { return p[0] + ',' + p[1]; }).join(' '); }
      if (s.tri) {
        out += P(pts([BL, BR, TR, TL]), '#fff', C.ink, 2.5) + P(pts([BL, BR, TL]), C.o, C.ink, 2.5);
      } else if (s.f != null && s.o > 0) {
        var foot = [x0 + s.o * u, yb], dx = s.b * u * s.f;
        out += P(pts([foot, BR, TR, TL]), C.yl, C.ink, 2.5);
        out += P(pts([[BL[0] + dx, yb], [foot[0] + dx, yb], [TL[0] + dx, yt]]), C.o, C.ink, 2.5);
      } else {
        out += P(pts([BL, BR, TR, TL]), C.yl, C.ink, 2.5);
        if (s.o > 0) out += P(pts([BL, [x0 + s.o * u, yb], TL]), 'rgba(239,138,98,.25)', 'none', 0);
      }
      out += L(TL[0], yt, TL[0], yb, C.r, 3, V.DASH) + R(TL[0], yb - 12, 12, 12, 'none', 0, C.r, 2);
      out += T((BL[0] + BR[0]) / 2, yb + 18, '밑변 ' + s.b, 15, C.ink, 900);
      out += T(TL[0] - 8, (yt + yb) / 2, '높이 ' + s.h, 14, C.r, 900, 'end');
      return S(out, 230);
    },
    note: function (s) {
      if (s.tri) return '대각선으로 자르면 똑같은 삼각형 2개 → 삼각형 = ' + s.b + ' × ' + s.h + ' ÷ 2 = <mark>' + num(s.b * s.h / 2) + '</mark>';
      if (s.f === 1) return '직사각형이 됐어요! 가로 ' + s.b + ' × 세로 ' + s.h + ' = <mark>' + s.b * s.h + '</mark> (칸 ' + s.b * s.h + '개)';
      return '평행사변형 = 밑변 × 높이 = ' + s.b + ' × ' + s.h + ' = <mark>' + s.b * s.h + '</mark> · ' +
        (s.o ? '기울기를 바꿔도 넓이는 그대로!' : '기울기 0이면 그냥 직사각형이에요');
    }
  };

  var DAYS = ['월', '화', '수', '목'];
  var level = {
    init: { v0: 4, v1: 7, v2: 5, v3: 8 },
    controls: DAYS.map(function (d, i) { return { k: 'v' + i, label: d, min: 1, max: 10 }; }),
    actions: [{ label: '▶ 고르게 맞추기', run: function (s, play) { play(1400, function (t) { s.f = ease(t); }); } }],
    draw: function (s) {
      var v = [s.v0, s.v1, s.v2, s.v3], mean = (v[0] + v[1] + v[2] + v[3]) / 4, t = s.f || 0, base = 205, u = 17, out = L(50, base, 380, base, C.ink, 2.5);
      v.forEach(function (x, i) {
        var hgt = lerp(x, mean, t), bx = 78 + i * 76;
        out += R(bx, base - hgt * u, 48, hgt * u, t ? C.b : (x > mean ? C.o : C.b), 5);
        out += T(bx + 24, base - hgt * u - 13, num(Math.round(hgt * 10) / 10), 15, C.ink, 900) + T(bx + 24, base + 16, DAYS[i], 14, C.soft, 800);
      });
      var my = base - mean * u;
      out += L(56, my, 380, my, C.r, 2.5, V.DASH) + R(2, my - 12, 52, 24, C.r, 12) + T(28, my, '평균', 13, '#fff', 900);
      return S(out, 225);
    },
    note: function (s) {
      var v = [s.v0, s.v1, s.v2, s.v3], sum = v[0] + v[1] + v[2] + v[3];
      return '(' + v.join(' + ') + ') ÷ 4 = ' + sum + ' ÷ 4 = <mark>' + num(sum / 4) + '</mark> · 숫자를 바꾸고 ▶를 눌러 막대를 고르게 맞춰 봐요';
    }
  };

  function gear(cx, cy, N, rp, rot, fill) {
    var p = 2 * Math.PI / N, ro = rp + 7, ri = rp - 7, pts = [];
    for (var i = 0; i < N; i++) {
      var a = rot + i * p;
      [[ri, -0.5], [ri, -0.27], [ro, -0.15], [ro, 0.15], [ri, 0.27]].forEach(function (q) {
        pts.push((cx + q[0] * Math.cos(a + q[1] * p)).toFixed(1) + ',' + (cy + q[0] * Math.sin(a + q[1] * p)).toFixed(1));
      });
    }
    return P(pts.join(' '), fill, 'rgba(0,0,0,.25)', 1.5) + Ci(cx, cy, Math.max(6, rp * 0.3), '#fff', 'rgba(0,0,0,.2)', 1.5) + Ci(cx, cy, 4, C.ink);
  }
  var gears = {
    init: { A: 8, B: 12 },
    controls: [{ k: 'A', label: '왼쪽 톱니', min: 4, max: 20 }, { k: 'B', label: '오른쪽 톱니', min: 4, max: 20 }],
    actions: [{ label: '▶ 돌려 보기', run: function (s, play) {
      var Lc = lcm(s.A, s.B); play(Math.max(1600, Math.min(8000, Lc * 140)), function (t) { s.f = t; });
    } }],
    draw: function (s) {
      var Lc = lcm(s.A, s.B), n = (s.f || 0) * Lc, k = Math.min(300 / (s.A + s.B), 96 / Math.max(s.A, s.B));
      var ra = s.A * k, rb = s.B * k, cy = 132, cxA = 200 - (ra + rb) / 2 + (ra - rb) / 2 * 0, cxB;
      cxA = 200 - (ra + rb) / 2; cxB = cxA + ra + rb;
      var thA = 2 * Math.PI * n / s.A, thB = -2 * Math.PI * n / s.B;
      var out = gear(cxA, cy, s.A, ra, thA, '#B9D3C2') + gear(cxB, cy, s.B, rb, Math.PI + Math.PI / s.B + thB, '#C9BCEB');
      out += P((cxA + ra - 2) + ',' + (cy - 20) + ' ' + (cxA + ra + 6) + ',' + (cy - 34) + ' ' + (cxA + ra - 10) + ',' + (cy - 34), C.o);
      out += Ci(cxA + (ra - 13) * Math.cos(thA), cy + (ra - 13) * Math.sin(thA), 6, C.ink);
      out += Ci(cxB + (rb - 13) * Math.cos(Math.PI + thB), cy + (rb - 13) * Math.sin(Math.PI + thB), 6, C.ink);
      out += T(200, 16, '맞물려 지나간 톱니 ' + Math.floor(n + 1e-6) + '개', 15, C.ink, 900);
      return S(out, 255);
    },
    note: function (s) {
      var Lc = lcm(s.A, s.B);
      if (s.f !== 1) return '톱니 ' + s.A + '개와 ' + s.B + '개짜리 바퀴. 검은 점 두 개가 <b>처음으로 다시 만나려면</b> 톱니가 몇 개 지나가야 할까?';
      return '왼쪽은 ' + Lc / s.A + '바퀴, 오른쪽은 ' + Lc / s.B + '바퀴 돌고 처음 자리로! 지나간 톱니 <mark>' + Lc + '</mark>개 = ' +
        s.A + '와 ' + s.B + '의 <b>최소공배수</b>';
    }
  };

  var fmul = {
    init: { n: 6, a: 2, b: 3 },
    controls: [{ k: 'n', label: '자연수', min: 1, max: 12 }, { k: 'a', label: '분자', min: 1, max: 5 }, { k: 'b', label: '분모', min: 2, max: 6 }],
    fix: function (s) { if (s.a >= s.b) s.a = s.b - 1; },
    draw: function (s) {
      var x0 = 30, w = 330, y = 70, h = 52, out = R(x0, y, w, h, '#fff', 6, C.ink, 2.5);
      out += R(x0 + 1.5, y + 1.5, w * s.a / s.b - 3, h - 3, C.g, 4);
      for (var i = 1; i < s.b; i++) out += L(x0 + w * i / s.b, y, x0 + w * i / s.b, y + h, C.ink, 3);
      for (var u = 0; u <= s.n; u++) {
        var ux = x0 + w * u / s.n;
        out += L(ux, y + h + 6, ux, y + h + 16, C.soft, 1.6) + (s.n <= 12 ? T(ux, y + h + 30, u, 13, C.soft, 800) : '');
      }
      out += T(x0 + w / 2, y - 22, s.n + ' 전체를 ' + s.b + '등분', 15, C.soft, 900);
      var vx = x0 + w * s.a / s.b;
      out += L(vx, y - 6, vx, y + h + 40, C.r, 2.5, V.DASH) + V.chip(vx, y + h + 60, '여기까지', C.r, '#fff', 13);
      return S(out, 210);
    },
    note: function (s) {
      return s.n + '의 ' + fr(s.a, s.b) + ' = ' + s.n + ' × ' + fr(s.a, s.b) + ' = ' + fr(s.n + '×' + s.a, s.b) + ' = ' + fr(s.n * s.a, s.b) +
        (frS(s.n * s.a, s.b) !== fr(s.n * s.a, s.b) ? ' = <mark>' + frS(s.n * s.a, s.b) + '</mark>' : '') + ' · 1보다 작은 분수를 곱하면 ' + s.n + '보다 작아져요';
    }
  };

  window.MOTIONS = {
    array: { title: '묶음을 바꿔 보며 곱셈 보기', spec: array },
    tenframe: { title: '구슬을 옮겨 10 만들기', spec: tenframe },
    subtract: { title: '10에서 빼는 모습 보기', spec: subtract },
    share: { title: '하나씩 똑같이 나눠 주기', spec: share },
    clock: { title: '바늘을 움직여 시각 읽기', spec: clock },
    ruler: { title: '길이를 늘였다 줄였다', spec: ruler },
    equiv: { title: '조각을 쪼개도 크기는 그대로', spec: equiv },
    fadd: { title: '통분해서 더하는 과정 보기', spec: fadd },
    grid: { title: '100칸 판으로 소수 곱하기', spec: grid },
    shear: { title: '잘라서 옮기면 직사각형!', spec: shear },
    level: { title: '막대를 고르게 맞추면 평균', spec: level },
    gears: { title: '톱니바퀴로 보는 최소공배수', spec: gears },
    fmul: { title: '전체를 똑같이 나눠 몇 부분?', spec: fmul }
  };
  window.mountMotion = function (root, id) { var m = window.MOTIONS[id]; return m ? mount(root, m.spec) : null; };
})();
