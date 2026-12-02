/* Tra một mã tiến độ ra nội dung để ôn lại: từ vựng, kanji, mẫu ngữ pháp, câu điền từ, từ trong các bộ từ. */
(function () {
  'use strict';
  const JP = window.JP;
  const esc = JP.esc;
  let index = null;

  function build() {
    index = new Map();
    const add = (id, type, e) => { if (!index.has(id)) index.set(id, { id, type, e }); };
    JP.vocab.forEach((e) => add(e.id, 'v', e));
    JP.kanji.forEach((e) => add(e.id, 'k', e));
    JP.CHAPTERS.forEach((ch) => {
      const g = JP.grammar[ch] || {};
      (g.patterns || []).forEach((p) => add(p.id, 'g', p));
      // câu điền từ tự cắt từ slide (mã c|...) không còn dùng: nhiều câu thiếu ngữ cảnh. Thay bằng bộ viết tay (mã q|...).
    });
    ((JP.gq && JP.gq.bank) || []).forEach((c) => add(c.id, 'q', c));
    // từ ví dụ của kanji (trắc nghiệm kanji ghi điểm theo từ)
    JP.kanji.forEach((k) => k.words.forEach((x) => add('kw|' + k.k + '|' + x.w, 'x', { w: x.w, r: x.r, vi: x.vi })));
    ((JP.gapView && JP.gapView.words) || []).forEach((x) => add(x.id, 'x', x));
  }
  JP.itemOf = (id) => { if (!index) build(); return index.get(id) || null; };

  const collect = (keep) => {
    const srs = JP.srs();
    return Object.keys(srs).filter((id) => keep(srs[id])).map(JP.itemOf).filter(Boolean);
  };
  JP.dueItems = () => {
    const now = Date.now(), srs = JP.srs();
    return collect((r) => r.due <= now).sort((a, b) => srs[a.id].due - srs[b.id].due);
  };
  // chỗ hay sai: từng sai, và từ lần sai gần nhất chưa trả lời đúng 2 lần liền
  JP.weakItems = () => {
    const srs = JP.srs();
    return collect((r) => r.ng > 0 && r.box < 2).sort((a, b) => srs[b.id].ng - srs[a.id].ng || srs[a.id].due - srs[b.id].due);
  };

  const first = (r) => String(r || '').split('/')[0].replace(/\s/g, '');
  const ruby = (e) => (e.r && e.r !== e.w ? JP.rubyWord({ w: e.w, r: e.r.split('/')[0].trim() }) : esc(e.w));

  JP.itemTag = (it) => {
    const e = it.e;
    if (it.type === 'v') return 'Từ vựng, chương ' + e.ch + e.sec;
    if (it.type === 'k') return 'Kanji, chương ' + e.ch;
    if (it.type === 'g') return 'Ngữ pháp, chương ' + e.ch + e.sec;
    if (it.type === 'c' || it.type === 'q') return 'Điền từ ngữ pháp, chương ' + e.ch + e.sec;
    return 'Từ hay gặp';
  };
  JP.itemCard = (it, flipped) => {
    const e = it.e;
    if (it.type === 'v') return JP.vocabCard(e, flipped, 'jv');
    if (it.type === 'k') return JP.kanjiCard(e, flipped);
    if (it.type === 'g') return JP.patternCard(e, flipped);
    if (it.type === 'c') {
      return flipped
        ? '<div class="fc-main"><p class="cloze-full" lang="ja">' + e.full + '</p><p class="fc-mean" lang="ja">' + esc(e.a.join('・')) + '</p></div>'
        : '<div class="fc-front"><p class="cloze" lang="ja">' + e.q + '</p><p class="flash-hint">Điền gì vào chỗ trống? Bấm để lật</p></div>';
    }
    if (it.type === 'q') {
      return flipped
        ? '<div class="fc-main"><p class="cloze-full" lang="ja">' + JP.gq.filled(e) + '</p><p class="fc-mean">' + esc(e.vi) + '</p></div>'
        : '<div class="fc-front"><p class="cloze" lang="ja">' + JP.gq.question(e) + '</p><p class="flash-hint">Điền gì vào chỗ trống? Bấm để lật</p></div>';
    }
    return flipped
      ? '<div class="fc-top">' + JP.sayBtn(first(e.r || e.w)) + '<span class="fc-read" lang="ja">' + esc(e.r || e.w) + '</span></div>' +
        '<div class="fc-main"><p class="bigword" lang="ja">' + esc(e.w) + '</p><p class="fc-mean">' + esc(e.vi) + '</p></div>'
      : '<div class="fc-front"><p class="bigword" lang="ja">' + (JP.furi() ? ruby(e) : esc(e.w)) + '</p><p class="flash-hint">Bấm vào thẻ để lật</p></div>';
  };
  JP.itemSpeak = (it, flipped) => {
    if (it.type === 'v') return flipped ? '' : JP.firstReading(it.e);
    if (it.type === 'x') return flipped ? first(it.e.r || it.e.w) : '';
    if (it.type === 'k') return flipped && it.e.words[0] ? first(it.e.words[0].r) : '';
    return '';
  };
  // một dòng trong danh sách: [chữ chính (html), phần giải thích (chữ thường)]
  JP.itemRow = (it) => {
    const e = it.e;
    if (it.type === 'k') return [esc(e.k), (e.vi || '') + (e.words[0] ? ' · ' + e.words[0].w + ' (' + e.words[0].r + ') ' + e.words[0].vi : '')];
    if (it.type === 'g') return [esc(e.title), (e.lines || []).slice(0, 2).join(' ')];
    if (it.type === 'c') return [e.q, 'Đáp án: ' + e.a.join('・')];
    if (it.type === 'q') return [JP.gq.question(e), 'Đáp án: ' + JP.gq.plain(e.a) + ' · ' + e.vi];
    return [esc(e.w), (e.r && e.r !== e.w ? e.r + ' · ' : '') + e.vi];
  };
})();
