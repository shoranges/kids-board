/* 수학 개념 카드 — 화면 동작 */
(function () {
  var DECKS = window.MATH_DECKS;
  var KIDS = { seoyeon: { name: '서연', grade: '5학년' }, seowoo: { name: '서우', grade: '2학년' } };
  var KEY = 'math-cards-v1';
  var $ = function (s) { return document.querySelector(s); };

  var params = new URLSearchParams(location.search);
  var LOCK = window.MATH_LOCK || (KIDS[params.get('kid')] ? params.get('kid') : null);
  var store = load();
  var kid = LOCK || (KIDS[store.last] ? store.last : 'seoyeon');
  var deck = null, idx = 0, motion = null;
  var view = store.view === 'cards' ? 'cards' : 'book';

  function load() {
    try { var s = JSON.parse(localStorage.getItem(KEY)); if (s && typeof s === 'object') return s; } catch (e) {}
    return { done: {}, stars: {} };
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} }
  function done(k) { store.done[k] = store.done[k] || {}; return store.done[k]; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ---------- 아이 전환 ---------- */
  function renderWho() {
    document.documentElement.setAttribute('data-kid', kid);
    var who = $('#who');
    if (LOCK) { who.innerHTML = '<span class="lockname">' + KIDS[kid].name + ' · ' + KIDS[kid].grade + '</span>'; return; }
    who.innerHTML = Object.keys(KIDS).map(function (k) {
      return '<button type="button" data-kid="' + k + '" class="' + (k === kid ? 'on' : '') + '">' + KIDS[k].name + '</button>';
    }).join('');
  }
  $('#who').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-kid]'); if (!b) return;
    kid = b.getAttribute('data-kid'); store.last = kid; save();
    renderWho(); showList();
  });

  function starCount() { return store.stars[kid] || 0; }
  function renderStars() { $('#stars').textContent = '⭐ ' + starCount(); }

  /* ---------- 목록 ---------- */
  function showList() {
    deck = null;
    if (motion) { motion.destroy(); motion = null; }
    document.body.classList.remove('reading');
    var list = DECKS.filter(function (d) { return d.kid === kid; });
    var d0 = done(kid), next = list.filter(function (d) { return !d0[d.id]; })[0];
    var count = list.filter(function (d) { return d0[d.id]; }).length;
    $('#listHead').innerHTML =
      '<div><b>' + KIDS[kid].name + '의 수학 개념 노트</b><span>' + KIDS[kid].grade + ' · 카드를 옆으로 넘기며 개념을 익히고, 마지막 문제를 맞히면 ⭐</span></div>' +
      '<div class="prog"><i style="width:' + Math.round(count / list.length * 100) + '%"></i></div>' +
      '<span class="cnt">' + count + ' / ' + list.length + '</span>';
    $('#grid').innerHTML = list.map(function (d) {
      var isDone = !!d0[d.id], isNext = next && next.id === d.id;
      return '<button class="tile' + (isDone ? ' done' : '') + (isNext ? ' next' : '') + '" data-id="' + d.id + '" style="--c:' + d.color + '">' +
        '<span class="t-em">' + d.emoji + '</span>' +
        '<span class="t-unit">' + esc(d.unit) + '</span>' +
        '<span class="t-title">' + esc(d.title) + '</span>' +
        (d.motion ? '<span class="t-mo">▶ 모션</span>' : '') +
        '<span class="t-meta">개념북 · 카드 ' + (d.cards.length + 1) + '장' + (isDone ? ' · ✅ 완료' : isNext ? ' · 오늘은 이거!' : '') + '</span>' +
        '</button>';
    }).join('');
    renderStars();
    window.scrollTo(0, 0);
  }
  $('#grid').addEventListener('click', function (e) {
    var t = e.target.closest('.tile'); if (!t) return;
    openDeck(t.getAttribute('data-id'));
  });

  /* ---------- 카드 ---------- */
  function cardFrame(d, i, total, inner, cls) {
    return '<article class="card ' + (cls || '') + '" style="--c:' + d.color + '">' +
      '<header class="c-top"><span class="ava">' + d.emoji + '</span><span class="handle">' + KIDS[kid].name + '의 수학 노트<small>' + esc(d.unit) + '</small></span>' +
      '<span class="pg">' + (i + 1) + ' / ' + total + '</span></header>' + inner + '</article>';
  }
  function renderCard(d, c, i, total) {
    if (c.cover) {
      return cardFrame(d, i, total,
        '<div class="cover"><span class="kick">' + esc(c.kicker) + '</span><h2>' + c.h + '</h2><span class="big-em">' + d.emoji + '</span>' +
        '<span class="swipe">옆으로 넘겨 보세요 <b>→</b></span></div>', 'is-cover');
    }
    if (c.sum) {
      return cardFrame(d, i, total,
        '<h3><mark>정리</mark> 한 장으로 기억하기</h3><ol class="sum">' + c.sum.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ol>' +
        '<p class="cap">마지막 장에서 문제를 풀어 봐요 →</p>', 'is-sum');
    }
    return cardFrame(d, i, total, '<h3>' + c.h + '</h3><div class="pic">' + (c.vis || '') + '</div><p class="cap">' + (c.p || '') + '</p>');
  }
  function renderQuiz(d, i, total) { return cardFrame(d, i, total, quizInner(d), 'is-quiz'); }
  function quizInner(d) {
    var q = d.quiz, already = !!done(kid)[d.id];
    return '<h3><mark>문제</mark> ' + q.q + '</h3>' + (q.vis ? '<div class="pic q">' + q.vis + '</div>' : '<div class="pic q spacer"></div>') +
      '<div class="choices">' + q.choices.map(function (c, k) {
        return '<button type="button" class="ch" data-k="' + k + '"><b>' + '①②③④'[k] + '</b> ' + c + '</button>';
      }).join('') + '</div>' +
      '<div class="fb">' + (already ? '이미 맞힌 개념이에요. 다시 풀어 봐도 좋아요!' : '') + '</div>';
  }

  /* 개념북 페이지: 한 개념을 한 장에 — 리본 제목·회색 소제목·그림·노란 핵심·틀리기 쉬운 곳·모션·확인 문제 */
  function renderBook(d) {
    var cover = d.cards[0], secs = d.cards.filter(function (c) { return !c.cover && !c.sum; }), sum = d.cards.filter(function (c) { return c.sum; })[0];
    var mo = d.motion && window.MOTIONS && window.MOTIONS[d.motion];
    var out = '<article class="book" style="--c:' + d.color + '">' +
      '<header class="bk-head"><span class="bk-kick">' + esc(cover.kicker) + '</span><h2 class="bk-title">' + esc(d.unit) + '</h2>' +
      '<div class="ribbon"><span>' + cover.h.replace(/<br>/g, ' ') + '</span></div></header>' +
      '<div class="bk-grid">' + secs.map(function (c, i) {
        return '<section class="bk-sec"><h4 class="bk-pill"><b>' + (i + 1) + '</b>' + c.h + '</h4><div class="bk-fig">' + (c.vis || '') + '</div>' +
          (c.p ? '<p class="hl">' + c.p + '</p>' : '') + '</section>';
      }).join('') + '</div>';
    if (sum) out += '<section class="bk-key"><h4>💡 핵심 정리</h4><ol>' + sum.sum.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ol></section>';
    if (d.oops) out += '<section class="bk-oops"><h4>앗! 여기서 틀려요</h4><div class="oops-row">' +
      (d.oops.vis ? '<div class="oops-fig">' + d.oops.vis + '</div>' : '') +
      '<div class="oops-tx"><p class="wrong"><span class="ic">✗</span><s>' + d.oops.wrong + '</s></p><p class="right"><span class="ic">✓</span>' + d.oops.right + '</p>' +
      '<p class="why">' + d.oops.why + '</p></div></div></section>';
    if (mo) out += '<section class="bk-motion"><h4><span class="mo-badge">▶ 모션</span>' + mo.title + '</h4><div class="motion" id="motionBox"></div></section>';
    out += '<section class="bk-quiz"><h4>✏️ 확인 문제</h4><div class="qbox" style="--c:' + d.color + '">' + quizInner(d) + '</div></section>';
    return out + '</article>';
  }
  function setView(v) {
    view = v; store.view = v; save();
    document.body.classList.toggle('v-cards', v === 'cards');
    document.body.classList.toggle('v-book', v === 'book');
    [].forEach.call(document.querySelectorAll('#viewSw button'), function (b) { b.classList.toggle('on', b.getAttribute('data-v') === v); });
    if (v === 'cards' && deck) { $('#track').scrollLeft = idx * $('#track').clientWidth; sync(); }
  }
  $('#viewSw').addEventListener('click', function (e) { var b = e.target.closest('button[data-v]'); if (b) setView(b.getAttribute('data-v')); });

  function openDeck(id) {
    deck = DECKS.filter(function (d) { return d.id === id; })[0];
    if (!deck) return;
    if (motion) { motion.destroy(); motion = null; }
    $('#book').innerHTML = renderBook(deck);
    var mb = $('#motionBox'); if (mb) motion = window.mountMotion(mb, deck.motion);
    var total = deck.cards.length + 1;
    var html = deck.cards.map(function (c, i) { return '<div class="slide">' + renderCard(deck, c, i, total) + '</div>'; }).join('') +
      '<div class="slide">' + renderQuiz(deck, total - 1, total) + '</div>';
    $('#track').innerHTML = html;
    $('#dots').innerHTML = Array.apply(null, Array(total)).map(function (_, i) { return '<i data-i="' + i + '"></i>'; }).join('');
    $('#deckTitle').textContent = deck.emoji + ' ' + deck.title;
    document.body.classList.add('reading');
    idx = 0; setView(view); $('#track').scrollLeft = 0; sync();
    window.scrollTo(0, 0);
  }

  function go(i) {
    var tr = $('#track'), n = tr.children.length;
    i = Math.max(0, Math.min(n - 1, i));
    tr.scrollTo({ left: i * tr.clientWidth, behavior: 'smooth' });
  }
  function sync() {
    var tr = $('#track'), n = tr.children.length;
    idx = Math.round(tr.scrollLeft / Math.max(1, tr.clientWidth));
    [].forEach.call($('#dots').children, function (el, i) { el.className = i === idx ? 'on' : ''; });
    $('#prev').disabled = idx <= 0;
    $('#next').disabled = idx >= n - 1;
  }
  var raf;
  $('#track').addEventListener('scroll', function () { cancelAnimationFrame(raf); raf = requestAnimationFrame(sync); }, { passive: true });
  $('#prev').addEventListener('click', function () { go(idx - 1); });
  $('#next').addEventListener('click', function () { go(idx + 1); });
  $('#dots').addEventListener('click', function (e) { var t = e.target.closest('i'); if (t) go(+t.getAttribute('data-i')); });
  $('#backList').addEventListener('click', showList);
  window.addEventListener('resize', function () { if (deck) $('#track').scrollLeft = idx * $('#track').clientWidth; });
  document.addEventListener('keydown', function (e) {
    if (!deck || view !== 'cards') return;
    if (e.key === 'ArrowRight') go(idx + 1);
    else if (e.key === 'ArrowLeft') go(idx - 1);
    else if (e.key === 'Escape') showList();
  });

  /* 문제 풀기 (카드·개념북 둘 다) */
  $('#reader').addEventListener('click', function (e) {
    var b = e.target.closest('.ch'); if (!b || !deck) return;
    var box = b.parentNode, k = +b.getAttribute('data-k'), q = deck.quiz, fb = box.parentNode.querySelector('.fb');
    if (box.classList.contains('solved')) return;
    if (k === q.a) {
      b.classList.add('right'); box.classList.add('solved');
      var first = !done(kid)[deck.id];
      if (first) { done(kid)[deck.id] = new Date().toISOString().slice(0, 10); store.stars[kid] = starCount() + 1; save(); renderStars(); }
      var list = DECKS.filter(function (d) { return d.kid === kid; });
      var next = list.filter(function (d) { return !done(kid)[d.id]; })[0];
      fb.className = 'fb ok';
      fb.innerHTML = '<b>정답! ' + (first ? '⭐ 하나 받았어요' : '훌륭해요') + '</b><span>' + q.why + '</span>' +
        '<div class="fb-btns"><button type="button" class="pill" data-act="list">목록으로</button>' +
        (next ? '<button type="button" class="pill main" data-act="next" data-id="' + next.id + '">다음 개념: ' + esc(next.unit) + ' →</button>' : '<span class="all">🎉 모든 개념 완료!</span>') + '</div>';
      burst(b);
    } else {
      b.classList.add('wrong'); b.disabled = true;
      fb.className = 'fb no';
      fb.innerHTML = '<b>앗, 다시 생각해 볼까?</b><span>앞 카드를 다시 넘겨 봐도 좋아요.</span>';
    }
  });
  $('#reader').addEventListener('click', function (e) {
    var p = e.target.closest('.fb .pill'); if (!p) return;
    if (p.getAttribute('data-act') === 'list') showList(); else openDeck(p.getAttribute('data-id'));
  });

  function burst(el) {
    var r = el.getBoundingClientRect();
    for (var i = 0; i < 14; i++) {
      var s = document.createElement('span');
      s.className = 'spark'; s.textContent = ['⭐', '✨', '🎉'][i % 3];
      s.style.left = (r.left + r.width / 2) + 'px'; s.style.top = (r.top + r.height / 2) + 'px';
      var a = Math.random() * Math.PI * 2, dist = 60 + Math.random() * 90;
      s.style.setProperty('--dx', Math.cos(a) * dist + 'px'); s.style.setProperty('--dy', Math.sin(a) * dist - 40 + 'px');
      document.body.appendChild(s);
      setTimeout(function (n) { return function () { n.remove(); }; }(s), 1000);
    }
  }

  renderWho();
  var startDeck = params.get('deck');
  showList();
  if (startDeck) openDeck(startDeck);
})();
