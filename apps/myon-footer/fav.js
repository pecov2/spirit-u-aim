/* アプリの上の帯: 「アプリ一覧」へ戻るボタン・お気に入り・さいきん開いたアプリの記録
   保存はこの端末(spirit.u-aim.com)の中だけ。
   お気に入りは、アプリ側(myon-fav-v1)と一覧側(myon-apps-fav-v1)の2か所にあるので、両方を読み、両方に書く。 */
(function () {
  var K = 'myon-fav-v1', L = 'myon-apps-fav-v1', R = 'myon-recent-v1';
  var app = location.pathname.split('/').filter(function (x) { return x && x !== 'index.html'; }).pop();
  var top = document.querySelector('header.top') || document.querySelector('header');
  if (!app || !top) return;
  function load(k) { try { var v = JSON.parse(localStorage.getItem(k) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var ne = document.querySelector('header.top .name'), nm = ne ? ne.textContent : document.title.split('｜')[0];
  function key(u) { var m = String(u).match(/(?:\/apps|u-aim\.com)\/([\w-]+)/); return m ? m[1] : ''; }
  function isOn() { return load(K).some(function (f) { return f && f.k === app; }) || load(L).some(function (u) { return key(u) === app; }); }

  save(R, [{ k: app, n: nm, t: Date.now() }].concat(load(R).filter(function (f) { return f && f.k !== app; })).slice(0, 12));

  var box = document.createElement('div'); box.className = 'apptools';
  var back = document.createElement('a'); back.className = 'favbtn appback'; back.href = '/apps/#back'; back.innerHTML = '<i aria-hidden="true">←</i>アプリ一覧';
  var b = document.createElement('button'); b.type = 'button'; b.className = 'favbtn';
  function paint() { var on = isOn(); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.innerHTML = '<span aria-hidden="true">' + (on ? '★' : '☆') + '</span><span class="fv">' + (on ? 'お気に入り済み' : 'お気に入り') + '</span>'; }
  b.addEventListener('click', function () {
    var on = isOn(), a = load(K).filter(function (f) { return f && f.k !== app; }), l = load(L).filter(function (u) { return key(u) !== app; });
    if (!on) { a.unshift({ k: app, n: nm, t: Date.now() }); l.unshift('/apps/' + app + '/'); }
    save(K, a.slice(0, 60)); save(L, l); paint();
  });
  /* 記事から来たときは、その記事へもどるボタンも出す */
  var from = ''; try { from = sessionStorage.getItem('myon-from-' + app) || ''; var rf = document.referrer; if (rf && rf.indexOf(location.origin + '/posts/') === 0) { from = rf.slice(location.origin.length).split(/[?#]/)[0]; sessionStorage.setItem('myon-from-' + app, from); } } catch (e) {}
  if (/^\/posts\/[\w-]+\/$/.test(from)) {
    var pa = document.createElement('a'); pa.className = 'favbtn appback'; pa.href = from; pa.innerHTML = '<i aria-hidden="true">←</i>記事にもどる';
    back.innerHTML = 'アプリ一覧'; box.className += ' three'; box.appendChild(pa);
  }
  paint(); box.appendChild(back); box.appendChild(b); if (matchMedia('(max-width:520px)').matches) top.insertBefore(box, top.firstChild); else top.appendChild(box);      // スマホでは、どのアプリでもいちばん上の段にそろえる

  /* 長いページの途中でも戻れるように: 画面を動かしているあいだだけ、小さな「アプリ一覧」を右上に出す(止めて3秒で消える) */
  var fl = back.cloneNode(true), tm = 0; fl.className = 'favbtn appfloat'; fl.setAttribute('tabindex', '-1'); fl.setAttribute('aria-hidden', 'true'); document.body.appendChild(fl);
  function off() { fl.classList.remove('on'); }
  addEventListener('scroll', function () {
    if (scrollY < 600) { off(); return; }
    fl.classList.add('on'); clearTimeout(tm); tm = setTimeout(off, 3000);
  }, { passive: true });
})();
