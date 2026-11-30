/* Mục lục (trang chủ) và phiên "Ôn hôm nay" trộn từ vựng, kanji, ngữ pháp. */
(function () {
  'use strict';
  const JP = window.JP;
  const $ = JP.$;
  const esc = JP.esc;

  const home = $('v-home');
  const review = $('v-review');

  // ---- số liệu theo chương
  function stats() {
    const rows = JP.CHAPTERS.map((ch) => {
      const v = JP.vocab.filter((e) => e.ch === ch && e.vi);
      const k = JP.kanji.filter((e) => e.ch === ch);
      const g = ((JP.grammar[ch] || {}).patterns || []).filter((p) => p.pat);
      return {
        ch, v, k, g,
        vDone: v.filter((e) => JP.isMastered(e.id)).length,
        kDone: k.filter((e) => JP.kanjiView.status(e.k) === 'strong').length,
        gDone: g.filter((p) => JP.isMastered(p.id)).length,
        secs: JP.sections(ch),
      };
    });
    return rows;
  }
  // Mục mới: từ hay ra trong đề trước (4 đề, rồi 3, 2...), hết thì theo thứ tự chương
  function newItems(n) {
    const out = [];
    const have = new Set();
    const push = (it) => { if (it && !have.has(it.id) && out.length < n) { have.add(it.id); out.push(it); } };
    ((JP.gapView && JP.gapView.freqItems) || []).forEach((x) => { if (JP.isNew(x.id)) push(JP.itemOf(x.id)); });
    for (const ch of JP.CHAPTERS) {
      if (out.length >= n) break;
      JP.kanji.filter((e) => e.ch === ch && JP.isNew(e.id)).forEach((e) => push(JP.itemOf(e.id)));
      JP.vocab.filter((e) => e.ch === ch && e.vi && JP.isNew(e.id)).forEach((e) => push(JP.itemOf(e.id)));
    }
    return out;
  }

  const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
  const bar = (a, b) => '<span class="bar" role="img" aria-label="Đã thuộc ' + a + ' trên ' + b + '"><i style="width:' + pct(a, b) + '%"></i></span>';

  let chOpen = false;
  function countdown() {
    const days = (window.PLAN_N5 || {}).buoi;
    if (!days) return '';
    const exam = new Date(days[days.length - 1].ngay + 'T00:00:00');
    const n = Math.round((exam - new Date(new Date().toDateString())) / 864e5);
    if (n < 0) return '';
    const d = exam.getDate() + '/' + (exam.getMonth() + 1);
    return '<p class="home-count">' + (n ? 'Còn <b>' + n + '</b> ngày nữa thi N5 (' + d + ')' : '<b>Hôm nay thi N5.</b> Chúc bạn làm bài tốt.') + '</p>';
  }
  const tool = (id, ten, ta) => '<button class="tool" id="' + id + '"><b>' + ten + '</b><span>' + ta + '</span></button>';

  function paintHome() {
    const rows = stats();
    const due = JP.dueItems().length;
    const weak = JP.weakItems().length;
    const tot = rows.reduce((a, r) => ({ v: a.v + r.v.length, vd: a.vd + r.vDone, k: a.k + r.k.length, kd: a.kd + r.kDone, g: a.g + r.g.length, gd: a.gd + r.gDone }), { v: 0, vd: 0, k: 0, kd: 0, g: 0, gd: 0 });
    home.innerHTML =
      countdown() +
      '<h2 class="home-h">Việc hôm nay</h2><div id="plan-today"></div>' +
      '<h2 class="home-h">Ôn lại</h2><div class="tools">' +
      tool('go-review', 'Ôn hôm nay', due ? due + ' mục đến hạn' : 'Chưa có mục đến hạn, học từ mới') +
      tool('go-weak', 'Chỗ hay sai', weak ? weak + ' chỗ cần xem lại' : 'Chưa có chỗ nào') + '</div>' +
      '<h2 class="home-h">Luyện cho đề thi</h2><div class="tools">' +
      tool('go-freq', 'Từ hay ra', ((JP.gapView || {}).freqCount || 0) + ' từ, xếp theo số đề') +
      tool('go-kanji-words', 'Từ viết bằng kanji', 'Theo chủ đề và chữ dễ nhầm') +
      tool('go-type', 'Điền nghĩa', 'Tự gõ nghĩa tiếng Việt') +
      tool('go-tips', 'Mẹo và dạng đề', 'Từng phần hỏi gì, bẫy ở đâu') + '</div>' +
      '<div id="planner"></div>' +
      '<details class="chapters"' + (chOpen ? ' open' : '') + '><summary>Học theo chương</summary>' +
      '<dl class="ch-sum"><div><dt>Từ vựng đã thuộc</dt><dd><b>' + tot.vd + '</b> trên ' + tot.v + '</dd></div>' +
      '<div><dt>Kanji đã thuộc</dt><dd><b>' + tot.kd + '</b> trên ' + tot.k + '</dd></div>' +
      '<div><dt>Mẫu ngữ pháp đã hiểu</dt><dd><b>' + tot.gd + '</b> trên ' + tot.g + '</dd></div></dl>' +
      '<div class="toc">' +
      rows.map((r) =>
        '<div class="toc-row"><div class="cell toc-num" aria-hidden="true"><span lang="ja">' + r.ch + '</span></div>' +
        '<h3 class="toc-h">Chương ' + r.ch + '</h3>' +
        '<div class="toc-col"><a class="toc-link" href="#vocab" data-open="vocab" data-ch="' + r.ch + '">Từ vựng</a>' +
        '<p class="toc-meta">' + r.v.length + ' từ, đã thuộc ' + r.vDone + '</p>' + bar(r.vDone, r.v.length) +
        '<p class="toc-secs">' + r.secs.map((s) => '<a href="#vocab" data-open="vocab" data-ch="' + r.ch + '" data-sec="' + s + '">' + r.ch + s + '</a>').join('') + '</p></div>' +
        (r.k.length ? '<div class="toc-col"><a class="toc-link" href="#kanji" data-open="kanji" data-ch="' + r.ch + '">Kanji</a>' : '<div class="toc-col"><span class="toc-link">Kanji</span><p class="toc-empty">Chưa có dữ liệu cho chương này.</p></div><div hidden>') +
        '<p class="toc-meta">' + r.k.length + ' chữ, đã thuộc ' + r.kDone + '</p>' + bar(r.kDone, r.k.length) +
        '<p class="toc-kanji" lang="ja">' + r.k.map((e) => '<a href="#kanji" data-open="kanji" data-ch="' + r.ch + '" data-k="' + e.k + '" aria-label="' + esc(e.k + (e.vi ? ', ' + e.vi : '')) + '">' + e.k + '</a>').join('') + '</p></div>' +
        (r.g.length ? '<div class="toc-col"><a class="toc-link" href="#grammar" data-open="grammar" data-ch="' + r.ch + '">Ngữ pháp</a>' : '<div class="toc-col"><span class="toc-link">Ngữ pháp</span><p class="toc-empty">Chưa có dữ liệu cho chương này.</p></div><div hidden>') +
        '<p class="toc-meta">' + r.g.length + ' mẫu, đã thuộc ' + r.gDone + '</p>' + bar(r.gDone, r.g.length) +
        '<p class="toc-secs">' + r.secs.map((s) => '<a href="#grammar" data-open="grammar" data-ch="' + r.ch + '" data-sec="' + s + '">' + r.ch + s + '</a>').join('') + '</p></div></div>').join('') +
      '</div><p class="reset-row"><button class="link" id="reset-all">Xoá toàn bộ tiến độ</button></p></details>';
    home.querySelector('.chapters').addEventListener('toggle', (ev) => { chOpen = ev.target.open; });
    if (JP.planner) { JP.planner.mount($('planner')); JP.planner.mountToday($('plan-today')); }
  }

  home.addEventListener('click', (ev) => {
    const a = ev.target.closest('[data-open]');
    if (a) {
      ev.preventDefault();
      const ch = +a.dataset.ch, sec = a.dataset.sec;
      if (a.dataset.open === 'vocab') {
        const off = [];
        JP.sections(ch).forEach((s) => { if (sec && s !== sec) off.push(ch + s); });
        JP.vocabView.openScope([ch], off);
      } else if (a.dataset.open === 'kanji') {
        if (a.dataset.k) JP.kanjiView.open(a.dataset.k); else JP.kanjiView.openChapter && JP.kanjiView.openChapter(ch);
      } else JP.grammarView.open(ch, sec);
      JP.go(a.dataset.open);
      return;
    }
    const b = ev.target.closest('button');
    const id = b && b.id;
    if (id === 'go-tips') JP.go('tips');
    else if (id === 'go-freq') JP.gapView.open('freq');
    else if (id === 'go-type') JP.go('type');
    else if (id === 'go-kanji-words') JP.gapView.open('kanji');
    else if (id === 'go-review') startReview('due');
    else if (id === 'go-weak') JP.go('mistakes');
    else if (id === 'reset-all' && confirm('Xoá toàn bộ tiến độ ôn tập?')) { JP.resetProgress(); }
  });

  // ---- phiên ôn
  let flash;
  function cardFor(it, flipped) {
    return '<p class="fc-tagline">' + esc(JP.itemTag(it)) + '</p>' + JP.itemCard(it, flipped);
  }
  // mode: 'due' (đến hạn, thiếu thì thêm từ mới) hoặc 'weak' (chỗ hay sai)
  function startReview(mode) {
    let queue = mode === 'weak' ? JP.weakItems().slice(0, 30) : JP.dueItems().slice(0, 30);
    if (mode !== 'weak' && queue.length < 10) {
      const have = new Set(queue.map((q) => q.id));
      queue = queue.concat(newItems(10).filter((q) => !have.has(q.id)).slice(0, 10 - queue.length));
    }
    review.innerHTML = '<p class="back-row"><button class="link" id="back-home">Về mục lục</button></p><h2 class="review-title">' + (mode === 'weak' ? 'Ôn chỗ hay sai' : 'Ôn hôm nay') + '</h2><div id="rflash"></div>';
    review.querySelector('#back-home').onclick = () => JP.go('home');
    flash = JP.flash($('rflash'), {
      items: () => queue.slice(),
      render: cardFor,
      speak: JP.itemSpeak,
      onRate: (it, ok) => JP.rate(it.id, ok),
      empty: 'Xong lượt ôn. Bạn có thể quay về mục lục.',
      restart: false,
    });
    JP.go('review');
    flash.active = true;
    flash.start();
  }
  JP.startReview = startReview;
  JP.reviewView = { show() { if (flash) flash.active = true; }, hide() { if (flash) flash.active = false; } };
  JP.homeView = { show() { paintHome(); }, hide() {} };
  JP.on('progress', () => { if (!home.hidden) paintHome(); });
})();
