/* 記録の引き継ぎ
 * アプリは app.u-aim.com から spirit.u-aim.com/apps/ へ引っ越しました。
 * 前のアドレスでこの端末に保存していた記録(履歴・お気に入りなど)を、初めて開いたときに一度だけ読み込みます。
 * 記録はこの端末の中で受け渡すだけで、どこにも送りません。
 * - こちらにすでにある記録は上書きしません(このページを開く前からあったものは、そのまま)。
 * - 読み込めた記録があったときだけ、ページを一度読み込みなおします。
 */
(function () {
  'use strict';
  var DONE = 'myon-moved-v1', TRY = 'myon-moved-try', FROM = 'https://app.u-aim.com';
  if (location.hostname !== 'spirit.u-aim.com') return;
  var ls;
  try { ls = window.localStorage; if (ls.getItem(DONE)) return; } catch (e) { return; }
  var tries = +(ls.getItem(TRY) || 0);
  if (tries >= 3) { ls.setItem(DONE, 'gave-up'); ls.removeItem(TRY); return; }
  ls.setItem(TRY, String(tries + 1));

  // このページのアプリが動きだす前に、すでにある記録を覚えておく
  var had = {};
  for (var i = 0; i < ls.length; i++) had[ls.key(i)] = 1;

  var frame, timer, finished = false;
  function finish(mark) {
    if (finished) return; finished = true;
    clearTimeout(timer);
    window.removeEventListener('message', onMsg);
    if (frame && frame.parentNode) frame.parentNode.removeChild(frame);
    if (mark) { ls.setItem(DONE, mark); ls.removeItem(TRY); }
  }
  function onMsg(e) {
    if (e.origin !== FROM || !e.data || e.data.myonMigrate !== 1 || typeof e.data.d !== 'object') return;
    var d = e.data.d, n = 0;
    for (var k in d) {
      if (!Object.prototype.hasOwnProperty.call(d, k) || had[k] || typeof d[k] !== 'string') continue;
      if (k === DONE || k === TRY) continue;
      try { ls.setItem(k, d[k]); n++; } catch (err) { /* 容量不足などは飛ばす */ }
    }
    finish(String(Date.now()));
    if (n) location.reload();
  }
  window.addEventListener('message', onMsg);
  function start() {
    frame = document.createElement('iframe');
    frame.src = FROM + '/myon-migrate.html';
    frame.title = '';
    frame.setAttribute('aria-hidden', 'true');
    frame.tabIndex = -1;
    frame.style.cssText = 'position:absolute;width:0;height:0;border:0;visibility:hidden';
    document.body.appendChild(frame);
    timer = setTimeout(function () { finish(''); }, 10000);   // 届かなければ次に開いたときにもう一度(3回まで)
  }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
