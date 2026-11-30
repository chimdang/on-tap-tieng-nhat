/* Chỗ hay sai: mọi mục từng trả lời sai và chưa đúng lại 2 lần liền. */
(function () {
  'use strict';
  const JP = window.JP;
  const $ = JP.$;
  const esc = JP.esc;
  const host = $('v-mistakes');

  function render() {
    const list = JP.weakItems();
    const srs = JP.srs();
    host.innerHTML =
      '<p class="back-row"><button class="link" data-ms="back">Về mục lục</button></p>' +
      '<h2 class="review-title">Chỗ hay sai</h2>' +
      '<p class="gap-note">Câu sai ở thẻ, trắc nghiệm, điền từ và điền nghĩa tự vào đây. Trả lời đúng 2 lần liền thì ra khỏi danh sách.</p>' +
      (list.length
        ? '<div class="row"><button class="btn btn-solid" data-ms="go">Ôn ' + Math.min(30, list.length) + ' chỗ sai nhiều nhất</button></div>' +
          '<ul class="ms-list">' + list.map((it) => {
            const row = JP.itemRow(it);
            return '<li><span class="ms-head" lang="ja">' + row[0] + '</span><span class="ms-n">sai ' + srs[it.id].ng + ' lần</span><span class="ms-sub">' + esc(row[1]) + '</span></li>';
          }).join('') + '</ul>'
        : '<p>Chưa có chỗ nào. Cứ làm bài, câu sai sẽ hiện ở đây.</p>');
  }

  host.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-ms]');
    if (!b) return;
    if (b.dataset.ms === 'back') JP.go('home');
    else JP.startReview('weak');
  });

  JP.mistakesView = {
    show() { render(); window.scrollTo(0, 0); },
    hide() {},
  };
})();
