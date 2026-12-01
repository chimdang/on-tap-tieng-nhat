/* Mẹo và dạng đề N5: tóm tắt bằng lời của mình từ tài liệu luyện đề của trường và 4 đề kèm theo. */
(function () {
  'use strict';
  const JP = window.JP;
  const $ = JP.$;
  const host = $('v-tips');

  const li = (a) => '<ul class="tips-ul">' + a.map((x) => '<li>' + x + '</li>').join('') + '</ul>';
  const table = (head, rows) => '<div class="tips-wrap"><table class="tips-table"><thead><tr>' + head.map((h) => '<th>' + h + '</th>').join('') +
    '</tr></thead><tbody>' + rows.map((r) => '<tr>' + r.map((c) => '<td>' + c + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>';
  const mondai = (ten, so, hoi, bay, lam) => '<div class="tips-m"><h4>' + ten + ' <small>' + so + '</small></h4><p>' + hoi + '</p>' +
    (bay ? '<p class="tips-k">Bẫy hay gặp</p>' + li(bay) : '') + '<p class="tips-k">Cách làm</p>' + li(lam) + '</div>';
  const sec = (ten, body) => '<section class="chap"><h3>' + ten + '</h3>' + body + '</section>';
  const ja = (s) => '<span lang="ja">' + s + '</span>';

  function html() {
    return '<p class="back-row"><button class="link" data-tips="back">Về mục lục</button></p>' +
      '<h2 class="review-title">Mẹo và dạng đề N5</h2>' +
      '<p class="gap-note">Tóm tắt từ tài liệu luyện đề của trường và 4 đề: Luyện đề 01, 7/2024, 7/2025, 12/2025. Bốn đề là mẫu nhỏ, nên "hay ra" không có nghĩa là chắc chắn ra.</p>' +

      sec('10 mẫu ngữ pháp học gấp', table(['Mẫu', 'Ví dụ và nghĩa'], [
        [ja('に、で、を、が'), ja('公園（こうえん）で遊（あそ）びます') + ': chơi ở công viên'],
        [ja('〜まえに、〜あとで、〜てから'), ja('寝（ね）るまえに本（ほん）を読（よ）みます') + ': đọc sách trước khi ngủ'],
        [ja('〜がほしい、〜たい'), ja('カメラがほしいです') + ': muốn có máy ảnh'],
        [ja('〜ましょうか'), ja('持（も）ちましょうか') + ': để tôi cầm giúp nhé?'],
        [ja('何（なに）か、何も'), ja('何も買（か）いませんでした') + ': đã không mua gì'],
        [ja('まだ、もう'), ja('いいえ、まだです') + ': chưa'],
        [ja('V (bỏ ます) + に行（い）きます'), ja('本を借（か）りに行きます') + ': đi mượn sách'],
        [ja('〜たり〜たりします'), ja('読（よ）んだり寝（ね）たりします') + ': lúc đọc, lúc ngủ'],
        [ja('〜ながら'), ja('食（た）べながら話（はな）します') + ': vừa ăn vừa nói'],
        ['Câu bổ nghĩa cho danh từ', ja('母（はは）がくれたカメラ') + ': máy ảnh mẹ cho'],
      ])) +

      sec('Cấu trúc đề', table(['Phần', 'Phút', 'Các câu (đề 2024 và 2025)'], [
        ['Chữ và Từ vựng', '25', 'M1 đọc chữ Hán 7 · M2 cách viết 5 · M3 điền từ 6 · M4 câu cùng nghĩa 3'],
        ['Ngữ pháp và Đọc hiểu', '50', 'M1 điền vào câu 9 · M2 sắp xếp ★ 4 · M3 điền vào đoạn văn 4 · đọc ngắn 2, đọc vừa 2, tìm thông tin 1'],
        ['Nghe hiểu', '30', 'M1 hiểu việc phải làm 7 · M2 hiểu điểm chính 6 · M3 nói theo tranh 5 · M4 đáp nhanh 6'],
      ]) + '<p class="gap-note">Luyện đề 01 dài hơn đề thật ở phần Chữ và Từ vựng (35 câu).</p>') +

      sec('Chữ và Từ vựng',
        mondai('M1. Đọc chữ Hán', '7 câu', 'Chọn cách đọc của từ gạch chân.', [
          'Thiếu hoặc thừa âm dài: ' + ja('じゅうにん / じゅにん、ごご / ごうご'),
          'Âm đục, bán đục: ' + ja('さんぽ / さんぼ、はんぶん / はんふん'),
          'Thiếu っ hoặc ん: ' + ja('がっこう / がこう'),
          'Số đọc đặc biệt: ' + ja('よじ、くじ、よっか、いつつ、さんぜん、はっぴゃく'),
        ], ['Đọc thầm cách đọc trước khi nhìn 4 đáp án.', 'Học cả từ (' + ja('学校、午後、天気') + '), không học chữ rời.']) +
        mondai('M2. Chọn chữ Hán hoặc Katakana', '5 câu', 'Từ viết bằng hiragana, chọn cách viết đúng.', [
          'Chữ gần giống: ' + ja('午 / 牛、学 / 字、白 / 自'),
          'Chữ cùng âm: ' + ja('校 / 行'),
          'Nghĩa cũng hợp câu nhưng sai âm: ' + ja('西 / 東、短い / 長い'),
          'Katakana gần giống: ' + ja('ソ / ン、ク / ヌ'),
        ], ['Nhìn từng nét, đặc biệt các cặp ở nhóm "Chữ dễ nhầm".']) +
        mondai('M3. Điền từ vào câu', '6 câu', 'Chọn từ hợp ngữ cảnh.', null, [
          'Nhớ theo cụm: ' + ja('時間/お金がかかります、シャワーをあびます、くつをはきます、電気をけします'),
          'Thường có 1 câu đơn vị đếm: ' + ja('こ、まい、だい、ほん、ひき、はい、にん、さい、さつ'),
          'Tìm từ chỉ lý do trong câu (' + ja('〜から、〜ので') + ') rồi mới chọn.',
        ]) +
        mondai('M4. Câu cùng nghĩa', '3 câu', 'Chọn câu nói lại đúng ý câu cho sẵn.', [
          'Ai cho ai: ' + ja('あげます、もらいます、くれます'),
          'Ai mượn ai: ' + ja('かします、かります'),
        ], ['Tìm từ khóa (thời gian, nơi chốn, tính từ) rồi tìm cách nói khác của nó.'])) +

      sec('Ngữ pháp',
        '<p class="tips-k">Điểm lặp lại trong 4 đề</p>' + table(['Nội dung', 'Số đề'], [
          ['Trợ từ ' + ja('に、で、が、も、の、を'), '4/4'],
          ['Phó từ ' + ja('まだ、もう、ちょっと、ずっと、だんだん、ぜんぜん'), '4/4'],
          ['Từ nối trong đoạn văn ' + ja('それから、でも、しかし、そして、だから'), '4/4'],
          ['Thứ tự việc làm ' + ja('〜まえに、〜あとで、〜てから'), '3/4'],
          ['Câu bổ nghĩa cho danh từ ' + ja('（母がくれたカメラ）'), '3/4'],
          [ja('何か、だれか、何も、〜しか〜ない'), '3/4'],
          [ja('〜がほしい'), '2/4'],
          [ja('〜ましょうか'), '2/4'],
          [ja('「の」') + ' thay cho danh từ ' + ja('（青いの）'), '2/4'],
          ['Số lần trong một khoảng ' + ja('（1週間に2回）'), '2/4'],
          [ja('V-ます bỏ ます + に行きます'), '2/4'],
        ]) +
        mondai('M1. Điền vào câu', '9 câu', 'Phần lớn hỏi trợ từ, rồi tới phó từ, từ hỏi, dạng động từ.', null, [
          'Xem từ đứng trước và động từ cuối câu để chọn trợ từ.',
          'Thấy ' + ja('ぜんぜん、あまり、まだ') + ' thì kiểm tra câu có phủ định không.',
        ]) +
        mondai('M2. Sắp xếp, tìm chỗ ★', '4 câu', 'Xếp 4 mảnh rồi chọn mảnh nằm ở ★.', null, [
          'Ghép cặp chắc chắn trước (danh từ + trợ từ).',
          'Động từ thể thường đứng ngay trước danh từ thì nó bổ nghĩa cho danh từ đó.',
          'Xếp xong đọc lại cả câu, rồi mới nhìn ô ★.',
        ]) +
        mondai('M3. Điền vào đoạn văn', '4 câu', 'Hai bài văn ngắn của du học sinh.', null, [
          'Đọc cả câu trước và câu sau chỗ trống để chọn từ nối.',
          'Chú ý thì: đang kể chuyện quá khứ hay nói dự định.',
        ])) +

      sec('Đọc hiểu', li([
        'Đọc câu hỏi trước, rồi mới đọc bài.',
        'Xác định đang hỏi về ai, làm gì, khi nào.',
        'Bài tìm thông tin (bảng, thông báo): gạch ngày, giờ, giá tiền, đối tượng; không cần đọc hết.',
        'Loại từng đáp án sai thay vì đoán đáp án đúng ngay.',
      ])) +

      sec('Nghe hiểu',
        mondai('M1. Phải làm gì', '7 câu', 'Hỏi hành động sắp làm.', ['Việc đã làm rồi (thể quá khứ) không phải đáp án.', 'Người nói đổi ý giữa chừng.'],
          ['Nghe kỹ ' + ja('まず、はじめに、それから、〜まえに、〜てから、先に')]) +
        mondai('M2. Điểm chính', '6 câu', 'Khi nào, ở đâu, tại sao, cái nào.', ['Ý cuối cùng mới là đáp án.'],
          ['Tận dụng thời gian đọc đáp án hoặc nhìn tranh trước khi nghe.', 'Hết câu thì chọn ngay, đừng để lỡ câu sau.']) +
        mondai('M3. Nói gì trong tranh', '5 câu', 'Chọn câu mà người được mũi tên chỉ sẽ nói.', null, ['Nhìn tranh, đoán tình huống trước.']) +
        mondai('M4. Đáp nhanh', '6 câu', 'Nghe một câu, chọn 1 trong 3 câu đáp. Đề không in chữ.', null, ['Nghe đuôi câu: hỏi chuyện đã qua hay chưa.', 'Đáp án chắc sai thì gạch số đó ngay.']) +
        '<p class="tips-k">Câu chào phải thuộc</p>' + table(['Người nói', 'Đáp hoặc nghĩa'], [
          [ja('いってきます'), ja('いってらっしゃい')],
          [ja('ただいま'), ja('おかえりなさい')],
          [ja('どうぞ食べてください'), ja('いただきます')],
          [ja('ありがとうございます'), ja('どういたしまして')],
          [ja('おさきに失礼します'), 'chào khi về trước'],
          [ja('おげんきで'), 'chúc giữ sức khỏe khi chia tay'],
          [ja('おかげさまで'), 'nhờ trời, nhờ bạn mà tốt'],
        ])) +

      sec('Chỉ mở sau khi đã thi thử',
        '<details class="tips-d"><summary>Chữ và cặp câu đã hỏi trong 4 đề (lộ đáp án)</summary>' +
        '<p class="tips-k">Hỏi từ 2 đề trở lên</p>' + li([
          'Đọc: ' + ja('店（みせ） 前（まえ） 読んで（よんで） 午後（ごご） 来ない（こない）'),
          'Viết: ' + ja('空（そら） 天気（てんき） 立って（たって） 多い（おおい）'),
          'Tháng đọc đặc biệt: ' + ja('四月（しがつ） 九月（くがつ）'),
        ]) + '<p class="tips-k">Cặp cùng nghĩa đã ra (M4)</p>' + table(['Câu gốc', 'Cách nói khác'], [
          [ja('けさ'), ja('きょうの あさ')],
          [ja('かんたん'), ja('やさしい')],
          [ja('AはBに おしえました'), ja('BはAに ならいました')],
          [ja('くだもの'), ja('りんごや みかん')],
          [ja('ひろい'), ja('おおきい')],
          [ja('さんぽしています'), ja('あるいています')],
          [ja('きってや はがきを うる ところ'), ja('ゆうびんきょく')],
          [ja('はたらいています／つとめています'), ja('しごとを しています／はたらいています')],
          [ja('そば'), ja('ちかく')],
          [ja('へた'), ja('じょうずでは ありません')],
          [ja('かして もらいます'), ja('かります')],
          [ja('でんしゃに のったり おりたりする ところ'), ja('えき')],
          [ja('しごとの まえに コーヒーを のむ'), ja('コーヒーを のんでから しごとを する')],
        ]) + '</details>') +

      '<div class="row tips-go"><button class="btn btn-solid" data-tips="freq">Học từ hay ra trong đề</button></div>';
  }

  host.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-tips]');
    if (!b) return;
    if (b.dataset.tips === 'back') JP.go('home');
    else if (JP.gapView) JP.gapView.open('freq');
  });

  JP.tipsView = {
    show() { host.innerHTML = html(); window.scrollTo(0, 0); },
    hide() {},
  };
})();
