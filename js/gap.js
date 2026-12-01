/* Hai bộ từ: cần học gấp (data/hoc-gap.js) và từ viết bằng kanji (data/tu-kanji.js). Lật thẻ, ôn nhanh, bảng từ theo nhóm. */
(function () {
  'use strict';
  const JP = window.JP;
  const $ = JP.$;
  const esc = JP.esc;
  const host = $('v-gap');
  const clean = (s) => String(s || '').split('/')[0].replace(/[（(][^）)]*[）)]/g, '').replace(/[～〜\s]/g, '');
  const flat = (groups) => [].concat.apply([], (groups || []).map((g) => g.items));
  // từ trong danh sách học gấp mà bảng tần suất chưa có thì thêm vào cuối
  const inFreq = new Set(flat(window.TAN_SUAT).map((x) => clean(x.w)));
  const extra = flat(window.HOC_GAP).filter((x) => !inFreq.has(clean(x.w))).map((x) => ({ w: x.w, r: x.r, vi: x.vi }));
  const FREQ = (window.TAN_SUAT || []).concat(extra.length ? [{ key: 'them', ten: 'Thêm từ danh sách học gấp', items: extra }] : []);
  const SETS = {
    gap: { ten: 'Từ cần học gấp', note: 'Lọc từ phần trùng giữa từ vựng trên web và 4 đề của trường. Học lần lượt từ trái sang phải.', groups: window.HOC_GAP || [] },
    kanji: { ten: 'Từ viết bằng kanji', note: '★ là từ có trong 3 hoặc 4 đề của trường. Đọc cả từ, vì đề hay hỏi cách đọc của từ.', groups: window.TU_KANJI || [] },
    freq: { ten: 'Từ hay ra trong đề', note: 'Xếp theo số đề (trong 4 đề của trường, gồm cả bài nghe) có từ đó. Máy đếm tự động nên thứ tự chỉ gần đúng.', groups: FREQ },
    today: { ten: 'Từ ưu tiên ngày 1/12', note: 'Từ chương 8 đến 14 hay gặp trong đề. Làm Ôn nhanh một lượt.', groups: window.HOM_NAY || [] },
  };
  const KEY = 'jp-gap';

  // từ nào trùng với từ vựng trên web thì dùng chung mã tiến độ, để cũng hiện trong "Ôn hôm nay"
  const known = {};
  JP.vocab.forEach((e) => { known[clean(e.w) + '|' + clean(e.r || e.w)] = e.id; });
  Object.keys(SETS).forEach((k) => {
    const set = SETS[k], seen = {};
    set.all = [];
    set.groups.forEach((g) => g.items.forEach((x) => {
      x.id = known[x.w + '|' + clean(x.r)] || 'gap|' + x.w + '|' + x.r;
      x.g = g.key;
      if (!seen[x.id]) { seen[x.id] = true; set.all.push(x); }   // nhóm ★ lặp lại từ của nhóm khác
    }));
  });
  const hasKanji = (x) => x.w !== x.r && /[㐀-鿿]/.test(x.w);

  const ui = Object.assign({ set: 'gap', picked: {}, mode: 'flash', hide: false }, JP.load(KEY, {}));
  const save = () => JP.store(KEY, ui);
  const cur = () => SETS[ui.set] || SETS.gap;
  const group = () => {
    const k = ui.picked[ui.set];
    return k === 'all' || cur().groups.some((g) => g.key === k) ? k : (cur().groups[0] || {}).key;
  };
  const list = () => (group() === 'all' ? cur().all : ((cur().groups.find((g) => g.key === group()) || {}).items || []));
  const firstRd = (r) => r.split('/')[0].trim();
  let flash = null, quiz = null, qopts = null, run = null;

  function stop() {
    if (flash) flash.active = false;
    if (quiz) quiz.active = false;
  }

  // ===== lật thẻ =====
  function card(x, flipped) {
    if (!flipped) return '<div class="fc-front"><p class="bigword" lang="ja">' + ruby(x) + '</p><p class="flash-hint">Đọc to và đoán nghĩa, rồi bấm để lật</p></div>';
    return '<div class="fc-top">' + JP.sayBtn(firstRd(x.r)) + '<span class="fc-read" lang="ja">' + esc(x.r) + '</span></div>' +
      '<div class="fc-main"><p class="bigword" lang="ja">' + esc(x.w) + '</p><p class="fc-mean">' + esc(x.vi) + '</p></div>';
  }
  // furigana: luôn dựng sẵn, bật tắt bằng lớp CSS nên không làm mất câu đang hỏi
  const ruby = (x) => (hasKanji(x) ? JP.rubyWord({ w: x.w, r: firstRd(x.r) }) : esc(x.w));
  function bindTools() {
    const body = $('gap-body');
    const apply = () => body.classList.toggle('no-furi', !JP.furi());
    apply();
    JP.bindFuri(body, apply);
    JP.bindAuto(body);
  }
  function showFlash() {
    $('gap-body').innerHTML = '<div class="group tool-row">' + JP.furiPick() + JP.autoPick() + '</div><div id="gap-flash"></div>';
    bindTools();
    flash = JP.flash($('gap-flash'), {
      items: () => JP.order(list()),
      render: card,
      speak: (x, flipped) => (flipped ? firstRd(x.r) : ''),
      onRate: (x, ok) => JP.rate(x.id, ok),
      empty: 'Xong cả nhóm này. Chọn nhóm khác hoặc chuyển sang "Ôn nhanh".',
    });
    flash.active = !host.hidden;
    flash.start();
  }

  // ===== ôn nhanh: mỗi từ phải trả lời đúng 1 lần, từ sai quay lại sau =====
  function distract(item, field) {
    const seen = {}; seen[item[field]] = true;
    const ranked = cur().all.filter((o) => o.id !== item.id).map((o) => ({
      o, s: (o.g === item.g ? 2 : 0) + (Math.abs(o[field].length - item[field].length) <= 1 ? 1 : 0) +
        (field === 'r' && o.r.charAt(0) === item.r.charAt(0) ? 1 : 0) + Math.random() * 1.5,
    })).sort((a, b) => b.s - a.s);
    const out = [];
    ranked.forEach((v) => { if (out.length < 3 && !seen[v.o[field]]) { seen[v.o[field]] = true; out.push(v.o); } });
    return out;
  }
  function makeQ(x) {
    const kinds = hasKanji(x) ? ['read', 'mean', 'word'] : ['mean', 'word'];
    const m = kinds[Math.floor(Math.random() * kinds.length)];
    const field = m === 'read' ? 'r' : m === 'mean' ? 'vi' : 'w';
    const opts = JP.shuffle([x].concat(distract(x, field)));
    return {
      id: x.id, item: x,
      ask: m === 'read' ? 'Chọn cách đọc đúng' : m === 'mean' ? 'Chọn nghĩa đúng' : 'Chọn từ tiếng Nhật đúng',
      // người học muốn có furigana ở mọi câu; muốn tự kiểm tra cách đọc thì tắt nút Furigana
      prompt: '<p class="bigword"' + (m === 'word' ? '' : ' lang="ja"') + '>' + (m === 'word' ? esc(x.vi) : ruby(x)) + '</p>',
      hint: '', say: '', sayAfter: firstRd(x.r),
      options: opts.map((o) => ({ html: field === 'w' ? ruby(o) : esc(o[field]), plain: esc(o[field]), lang: m === 'mean' ? 'vi' : 'ja' })),
      answer: opts.indexOf(x),
      explain: '<b lang="ja">' + esc(x.w) + '</b>' + (x.r !== x.w ? ' (<span lang="ja">' + esc(x.r) + '</span>)' : '') + ': ' + esc(x.vi) + '.',
    };
  }
  function progress() {
    const el = $('gap-prog');
    if (el && run) el.innerHTML = 'Đã đúng <b>' + (run.total - run.queue.length) + '</b> trên ' + run.total + ' từ. Đã sai: ' + run.bad.length + ' từ.';
  }
  function nextQ() {
    if (!run.queue.length) {
      qopts.empty = '<div class="drill-sum"><h3>Xong ' + run.total + ' từ</h3>' +
        (run.bad.length ? '<p>Từ từng sai: <b lang="ja">' + run.bad.map((x) => esc(x.w)).join('、') + '</b></p>' : '<p>Không sai từ nào. Tốt lắm.</p>') +
        '<div class="row">' + (run.bad.length ? '<button class="btn btn-solid" data-gap="again-bad">Ôn lại từ sai</button>' : '') +
        '<button class="btn" data-gap="again">Ôn lại cả nhóm</button></div></div>';
      return null;
    }
    return makeQ(run.queue[0]);
  }
  function showQuiz(items) {
    if (quiz) quiz.active = false;
    const src = JP.shuffle(items || list());
    run = { queue: src, total: src.length, bad: [] };
    $('gap-body').innerHTML = '<p class="drill-count" id="gap-prog"></p><div class="group tool-row">' + JP.furiPick() + JP.autoPick() + '</div><div id="gap-quiz"></div>';
    bindTools();
    qopts = {
      next: nextQ,
      empty: '',
      onAnswer: (q, ok) => {
        const x = run.queue.shift();
        if (!ok) {
          if (run.bad.indexOf(x) < 0) run.bad.push(x);
          run.queue.splice(Math.min(3, run.queue.length), 0, x);   // hỏi lại sau vài câu
        }
        JP.rate(q.id, ok);
        progress();
      },
    };
    quiz = JP.quiz($('gap-quiz'), qopts);
    quiz.active = !host.hidden;
    progress();
    quiz.next();
  }

  // ===== bảng từ =====
  function showTable() {
    const groups = cur().groups.filter((g) => (group() === 'all' ? g.key !== 'sao' : g.key === group()));
    $('gap-body').innerHTML = '<div class="group tool-row"><label class="pick"><input type="checkbox" id="gap-hide"' + (ui.hide ? ' checked' : '') + '><span>Che nghĩa</span></label>' +
      '<span class="gap-note">Khi che, bấm vào dòng để hiện.</span></div>' +
      groups.map((g) => '<section class="chap"><h3>' + esc(g.ten) + ' <small>' + g.items.length + ' từ</small></h3><ul class="gap-list' + (ui.hide ? ' is-hidden' : '') + '">' +
        g.items.map((x) => '<li><span class="gap-w" lang="ja">' + (x.sao ? '★' : '') + esc(x.w) + '</span><span class="gap-r" lang="ja">' + (x.r !== x.w ? esc(x.r) : '') + '</span><span class="gap-v">' + esc(x.vi) + '</span>' + JP.sayBtn(firstRd(x.r), true) + '</li>').join('') +
        '</ul></section>').join('');
    $('gap-hide').addEventListener('change', (ev) => { ui.hide = ev.target.checked; save(); showTable(); });
  }

  function render() {
    stop();
    const pick = (v, l) => '<label class="pick"><input type="radio" name="gapg" value="' + v + '"' + (group() === v ? ' checked' : '') + '><span>' + esc(l) + '</span></label>';
    host.innerHTML = '<p class="back-row"><button class="link" data-gap="back">Về mục lục</button></p>' +
      '<h2 class="review-title">' + esc(cur().ten) + '</h2>' +
      '<p class="gap-note">' + esc(cur().note) + '</p>' +
      '<div class="group tool-row gap-groups">' + cur().groups.map((g) => pick(g.key, g.ten + ' (' + g.items.length + ')')).join('') + pick('all', 'Tất cả (' + cur().all.length + ')') + '</div>' +
      '<div class="modes" role="group"><button class="mode" data-mode="flash">Lật thẻ</button><button class="mode" data-mode="quiz">Ôn nhanh</button><button class="mode" data-mode="table">Bảng từ</button></div>' +
      '<div id="gap-body"></div>';
    host.querySelectorAll('.mode').forEach((b) => b.setAttribute('aria-pressed', b.dataset.mode === ui.mode));
    host.querySelectorAll('input[name=gapg]').forEach((x) => x.addEventListener('change', () => { ui.picked[ui.set] = x.value; save(); render(); }));
    if (ui.mode === 'quiz') showQuiz(); else if (ui.mode === 'table') showTable(); else showFlash();
  }

  host.addEventListener('click', (ev) => {
    const mode = ev.target.closest('.mode');
    if (mode) { ui.mode = mode.dataset.mode; save(); render(); return; }
    const b = ev.target.closest('[data-gap]');
    if (b) {
      if (b.dataset.gap === 'back') JP.go('home');
      else if (b.dataset.gap === 'again') showQuiz();
      else if (b.dataset.gap === 'again-bad') showQuiz(run.bad.slice());
      return;
    }
    if (ui.mode !== 'table') return;
    const say = ev.target.closest('[data-say]');
    if (say) { JP.say(say.dataset.say); return; }
    const li = ev.target.closest('.gap-list li');
    if (li) li.classList.toggle('is-shown');
  });

  JP.gapView = {
    count: SETS.gap.all.length,
    kanjiCount: SETS.kanji.all.length,
    freqCount: SETS.freq.all.length,
    freqItems: SETS.freq.all,
    words: [].concat(SETS.gap.all, SETS.kanji.all, SETS.freq.all, SETS.today.all),
    open(name) { ui.set = SETS[name] ? name : 'gap'; save(); JP.go('gap'); },
    show() { render(); window.scrollTo(0, 0); },
    hide() { stop(); },
  };
})();
