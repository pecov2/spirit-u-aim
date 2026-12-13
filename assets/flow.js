/* Myon flow — なぎなたサイトのメニューと同じ「流体のような」なめらかさを、Myon 全体(本体・Natural・Travel)で共有する
   1. スクロール   : パソコンのホイールに慣性をつけ、ページ内リンク(目次など)は液体の曲線で流れて止まる
   2. 画面サイズ変更: ブロックが新しい場所へ、ばねのように流れて落ち着く(レイアウトが跳ねない)
   3. メニュー     : ボタンの丸いかたちから、液体のようにふくらんで開き、吸いこまれるように閉じる
   4. スクロール中の揺らぎ: カードが列ごとにわずかに遅れてついてくる(パソコンの広い画面だけ)
   「動きを減らす」設定では、慣性と揺らぎを止め、ほかの動きは短く・小さくする(まったく無くはしない) */
(function () {
  'use strict';
  var W = window, D = document, de = D.documentElement;
  if (W.__myonFlow || /[?&]noflow\b/.test(location.search)) return; W.__myonFlow = 1;   // ?noflow で切って比べられる
  var mq = function (q) { return W.matchMedia ? W.matchMedia(q) : { matches: false }; };
  var RM = mq('(prefers-reduced-motion: reduce)'), FINE = mq('(hover: hover) and (pointer: fine)');
  var rm = RM.matches;
  if (RM.addEventListener) RM.addEventListener('change', function (e) { rm = e.matches; });
  var EASE = 'cubic-bezier(.16,1,.3,1)';
  de.classList.add('mflow');   // .flow はサイトの絵のリボンの名前なので使わない
  de.style.scrollBehavior = 'auto';          // 移動の曲線は JS が受けもつ
  // メニューでスクロールを止めたとき、スクロールバーが消えた分だけ画面が横に跳ねないよう、その幅を覚えておく
  function gutter() { if (!de.classList.contains('menu-open')) de.style.setProperty('--sbw', Math.max(0, innerWidth - de.clientWidth) + 'px'); }
  gutter(); W.addEventListener('resize', gutter); W.addEventListener('load', gutter);

  // なぎなたの --liquid-ease と同じ曲線 cubic-bezier(.16,1,.3,1)
  function bezier(x1, y1, x2, y2) {
    function c(t, a, b) { return ((1 - 3 * b + 3 * a) * t + (3 * b - 6 * a)) * t * t + 3 * a * t; }
    return function (x) {
      if (x <= 0) return 0; if (x >= 1) return 1;
      var lo = 0, hi = 1, t = x;
      for (var i = 0; i < 22; i++) { t = (lo + hi) / 2; if (c(t, x1, x2) < x) lo = t; else hi = t; }
      return c(t, y1, y2);
    };
  }
  var liquid = bezier(.16, 1, .3, 1);
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };

  /* ---------- 1 本のループ(動くものがある間だけ回す) ---------- */
  // 画面が描かれていない(裏のタブなど)ときに、動きが途中で止まったまま残らないよう、見張りを置く
  var raf = 0, last = 0, wd = 0;
  function watch() { clearTimeout(wd); wd = setTimeout(stall, 450); }
  function stall() { if (raf) { cancelAnimationFrame(raf); raf = 0; settle(); } }
  function kick() {
    if (D.hidden) { settle(); return; }
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); watch(); }
  }
  function frame(now) {
    raf = 0;
    var dt = Math.min(50, Math.max(1, now - last)); last = now;
    var a = stepScroll(now, dt), b = stepSprings(dt);
    if (a || b) { raf = requestAnimationFrame(frame); watch(); } else clearTimeout(wd);
  }
  // 途中の動きを、行き先にそろえて終わらせる
  function settle() {
    if (S.on) { var cb = tw && tw.cb, y = tw ? (tw.el ? targetY(tw.el) : tw.b) : S.t; stop(); put(y); if (cb) cb(); }
    active.forEach(function (s) { s.x = s.y = s.vx = s.vy = 0; s.el.style.translate = ''; });
    active.clear(); vel = 0;
  }
  D.addEventListener('visibilitychange', function () { if (D.hidden) { if (raf) { cancelAnimationFrame(raf); raf = 0; } settle(); } });

  /* ---------- 1. スクロール ---------- */
  var S = { on: false, y: 0, t: 0, set: 0 }, tw = null;
  function maxY() { return Math.max(0, (D.scrollingElement || de).scrollHeight - innerHeight); }
  function put(y) { y = clamp(y, 0, maxY()); S.set = y; W.scrollTo(W.scrollX, y); }
  function locked() {
    return de.classList.contains('menu-open') || de.classList.contains('flow-lock') ||
      getComputedStyle(de).overflowY === 'hidden' || getComputedStyle(D.body).overflowY === 'hidden';
  }
  function stop() { S.on = false; tw = null; }
  function stepScroll(now, dt) {
    if (!S.on) return false;
    if (Math.abs(W.scrollY - S.set) > 3) { stop(); return false; }   // ほかの方法(キーやバー)で動かされた
    if (tw) {
      var p = Math.min(1, (now - tw.s) / tw.d), b = tw.el ? targetY(tw.el) : tw.b;
      put(tw.a + (b - tw.a) * liquid(p));
      if (p >= 1) { var cb = tw.cb; stop(); if (cb) cb(); return false; }
      return true;
    }
    S.y += (S.t - S.y) * (1 - Math.exp(-dt / 110));
    if (Math.abs(S.t - S.y) < .4) { put(S.t); S.on = false; return false; }
    put(S.y);
    return true;
  }
  function canScrollInside(el, dy) {
    for (; el && el !== D.body && el !== de; el = el.parentElement) {
      if (el.nodeType !== 1) continue;
      if (el.hasAttribute('data-native-scroll')) return true;
      if (el.scrollHeight > el.clientHeight + 1) {
        var o = getComputedStyle(el).overflowY;
        if (o === 'auto' || o === 'scroll' || o === 'overlay') {
          if (dy > 0 ? el.scrollTop + el.clientHeight < el.scrollHeight - 1 : el.scrollTop > 0) return true;
        }
      }
    }
    return false;
  }
  W.addEventListener('wheel', function (e) {
    if (rm || !FINE.matches || e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    var dy = e.deltaY;
    if (!dy || Math.abs(e.deltaX) > Math.abs(dy)) return;
    if (e.deltaMode === 1) dy *= 40; else if (e.deltaMode === 2) dy *= innerHeight * .9;
    if (canScrollInside(e.target, dy) || locked()) return;
    e.preventDefault();
    if (!S.on || tw) { tw = null; S.y = S.t = S.set = W.scrollY; }
    S.t = clamp(S.t + dy, 0, maxY());
    S.on = true; kick();
  }, { passive: false });
  ['touchstart', 'keydown'].forEach(function (t) {
    W.addEventListener(t, function () { if (S.on) stop(); }, { passive: true });
  });

  function offsetTop(el) {
    var pad = parseFloat(getComputedStyle(de).scrollPaddingTop) || 0;
    return pad + (parseFloat(getComputedStyle(el).scrollMarginTop) || 0);
  }
  function targetY(el) { return clamp(el.getBoundingClientRect().top + W.scrollY - offsetTop(el), 0, maxY()); }
  function flowTo(el, cb) {
    var a = W.scrollY, b = el ? targetY(el) : 0, dist = Math.abs(b - a);
    if (dist < 2) { if (cb) cb(); return; }
    tw = { a: a, b: b, el: el, s: performance.now(), cb: cb,
      d: rm ? 280 : clamp(480 + dist * .16, 700, 1500) };
    S.set = a; S.on = true; kick();
  }
  W.MyonFlowTo = flowTo;
  // ページ内リンク(目次・メニュー・「本文へ移動」など)
  D.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest ? e.target.closest('a[href*="#"]') : null;
    if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return;
    var u; try { u = new URL(a.href, location.href); } catch (_) { return; }
    if (u.origin !== location.origin || u.pathname !== location.pathname || u.search !== location.search || !u.hash) return;
    var id = u.hash.slice(1); try { id = decodeURIComponent(id); } catch (_) {}
    var el = id ? D.getElementById(id) : null;
    if (!el && id !== 'top' && id !== '') return;
    e.preventDefault();
    if (location.hash !== u.hash) history.pushState(null, '', u.hash);
    var go = function () {
      flowTo(el, function () {
        if (el && el.tagName === 'MAIN') {               // 本文へ移動: フォーカスも移す
          if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
          el.focus({ preventScroll: true });
        }
      });
    };
    // メニューが閉じはじめて、スクロールの固定が外れてから動く
    if (locked()) setTimeout(go, 60); else go();
  });

  /* ---------- 2・4. ばね(画面サイズ変更で流れる / スクロールで揺らぐ) ---------- */
  // ヘッダーは画面に貼りついていて、幅で中身が入れかわるので流さない(重なって見えるため)
  var SEL = 'main .rv,main .sec-h,main [class*="grid"]>*,main .grid>*,' +
    'footer.site .f-col,footer.site .f-word,.nt-foot-grid>*,.tv-foot-grid>*';
  var SKIP = '.menu,#pick,ins,.adsbygoogle,iframe,[data-noflow],.toc-rail,.cat-nav,.ticker,.nt-marq,.tv-marq,.rp,.nt-bar,.tv-bar';
  var LAG = '.bc,.cat,.app-card,.at,.nt-card,.nt-th,.tv-card,.tv-ar';
  var items = [], byEl = new Map(), active = new Set(), lagSeen = new Set();
  var vel = 0, lastY = W.scrollY, lastT = performance.now();

  function collect() {
    var list = [].slice.call(D.querySelectorAll(SEL)).filter(function (el) { return el instanceof HTMLElement && !el.closest(SKIP); });
    var set = new Set(list), next = [], map = new Map();
    list.forEach(function (el) {
      var st = byEl.get(el) || { el: el, x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0, f: 0, b: null };
      var p = el.parentElement; st.parent = null;
      for (; p && p !== D.body; p = p.parentElement) if (set.has(p)) { st.parent = p; break; }
      st.lag = el.matches(LAG) && !(st.parent && st.parent.closest(LAG));   // カードの中のカードは揺らさない
      st.fixed = !!el.closest('header,.menu');
      next.push(st); map.set(el, st);
    });
    items = next; byEl = map;
    if (lagIO) { lagIO.disconnect(); lagSeen.clear(); items.forEach(function (s) { if (s.lag) lagIO.observe(s.el); }); }
  }
  // 位置を測る。ずらし(translate)や出現・ホバーの動き(transform)に左右されない、本来のレイアウト上の位置を読む
  function measure() {
    return items.map(function (s) {
      var el = s.el;
      if (!el.offsetWidth && !el.offsetHeight) return null;
      var r = el.getBoundingClientRect(), x = 0, y = 0;
      if (s.fixed) { x = r.left - s.x; y = r.top - s.y; }   // ヘッダーの中は画面に貼りついているので画面の座標で
      else for (var n = el; n; n = n.offsetParent) { x += n.offsetLeft; y += n.offsetTop; }
      return { x: x, y: y, t: r.top, b: r.bottom };
    });
  }
  function baseline() { var m = measure(); items.forEach(function (s, i) { s.b = m[i]; }); }

  var lastW = innerWidth, baseRaf = 0;
  function softBaseline() { if (!baseRaf) baseRaf = requestAnimationFrame(function () { baseRaf = 0; baseline(); }); }
  W.addEventListener('resize', function () {
    // スマホのアドレスバーの出入りや画面の回転は流さない(パソコンでウィンドウの幅を変えたときだけ)
    if (innerWidth === lastW || D.hidden || !FINE.matches) { lastW = innerWidth; softBaseline(); return; }
    lastW = innerWidth;
    if (!items.length) return;
    var m = measure(), vh = innerHeight, cap = rm ? 40 : Math.min(vh * .5, 360);
    // ブラウザがスクロール位置を自動で補正した分は、見た目には動いていないので打ち消す
    var refDy = W.scrollY - lastY; lastY = W.scrollY;
    var delta = new Map();
    items.forEach(function (s, i) {
      var n = m[i], o = s.b; s.b = n;
      if (!n || !o) return;
      var dx = o.x - n.x, dy = o.y - n.y + (s.fixed ? 0 : refDy);
      delta.set(s.el, { dx: dx, dy: dy });
    });
    items.forEach(function (s, i) {
      var n = m[i], d = delta.get(s.el);
      if (!d || !n || n.b < -vh * .25 || n.t > vh * 1.25) return;
      var dx = d.dx, dy = d.dy;
      if (s.parent) { var pd = delta.get(s.parent); if (pd) { dx -= pd.dx; dy -= pd.dy; } }
      if (Math.abs(dx) < .5 && Math.abs(dy) < .5) return;
      s.x = clamp(s.x + dx, -cap, cap); s.y = clamp(s.y + dy, -cap, cap);
      active.add(s);
    });
    if (lagIO) items.forEach(function (s) { if (s.lag && s.b) s.f = lagFactor(s.el); });
    if (active.size) kick();
  });
  if (W.ResizeObserver) new ResizeObserver(softBaseline).observe(D.body);   // 画像や広告で高さが変わったら測り直す

  // 4. 揺らぎ: 右の列ほど少し遅れてついてくる
  var lagIO = null;
  function lagOn() { return !rm && FINE.matches && innerWidth >= 900; }
  function lagFactor(el) { var r = el.getBoundingClientRect(); return .25 + .75 * clamp((r.left + r.width / 2) / innerWidth, 0, 1); }
  if (W.IntersectionObserver) {
    lagIO = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var s = byEl.get(e.target); if (!s) return;
        if (e.isIntersecting) { s.f = lagFactor(e.target); lagSeen.add(s); } else lagSeen.delete(s);
      });
    }, { rootMargin: '15% 0px' });
  }
  W.addEventListener('scroll', function () {
    var now = performance.now(), y = W.scrollY, dt = Math.max(8, now - lastT);
    vel += (clamp((y - lastY) / dt, -6, 6) - vel) * .35; lastY = y; lastT = now;
    if (lagOn() && lagSeen.size) { lagSeen.forEach(function (s) { active.add(s); }); kick(); }
  }, { passive: true });

  function stepSprings(dt) {
    if (!active.size) return false;
    vel *= Math.exp(-dt / 140);
    if (Math.abs(vel) < .002) vel = 0;
    var lag = lagOn(), K = rm ? 420 : 165, C = rm ? 41 : 18.5, h = dt / 1000, any = false;
    active.forEach(function (s) {
      s.tx = 0; s.ty = (lag && s.lag && lagSeen.has(s)) ? clamp(vel * 20 * s.f, -16, 16) : 0;
      var steps = Math.ceil(h / .008), k = h / steps;
      for (var i = 0; i < steps; i++) {
        s.vx += (-K * (s.x - s.tx) - C * s.vx) * k; s.x += s.vx * k;
        s.vy += (-K * (s.y - s.ty) - C * s.vy) * k; s.y += s.vy * k;
      }
      var rest = Math.abs(s.x - s.tx) < .05 && Math.abs(s.y - s.ty) < .05 && Math.abs(s.vx) < .05 && Math.abs(s.vy) < .05;
      if (rest && !s.tx && !s.ty) {
        s.x = s.y = s.vx = s.vy = 0; s.el.style.translate = ''; active.delete(s);
      } else {
        s.el.style.translate = s.x.toFixed(2) + 'px ' + s.y.toFixed(2) + 'px'; any = true;
      }
    });
    return any || vel !== 0;
  }

  function init() { collect(); baseline(); }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', init); else init();
  W.addEventListener('load', function () { collect(); baseline(); });
  if (D.fonts && D.fonts.ready) D.fonts.ready.then(softBaseline);

  /* ---------- 3. メニュー: ボタンのかたちから液体のようにひらく ---------- */
  W.FlowMenu = function (btn, panel, o) {
    o = o || {};
    var open = false, anim = null;
    if (o.items) [].forEach.call(panel.querySelectorAll(o.items), function (el, i) { el.style.setProperty('--fi', i); });
    // ボタンと同じ位置・同じ角の丸みのかたち
    function pill() {
      var b = btn.getBoundingClientRect(), p = panel.getBoundingClientRect();
      var l = clamp(b.left - p.left, 0, p.width), r = clamp(p.right - b.right, 0, p.width);
      var t = clamp(b.top - p.top, 0, p.height), h = Math.min(b.height, p.height);
      var bt = clamp(p.height - t - h, 0, p.height);
      var rad = Math.min(h / 2, parseFloat(getComputedStyle(btn).borderTopLeftRadius) || 0);
      return 'inset(' + t + 'px ' + r + 'px ' + bt + 'px ' + l + 'px round ' + rad + 'px)';
    }
    // 開いたかたち。画面いっぱいのパネルは、角を画面の外へ逃がして、広がるあいだも丸みが残るようにする
    function full() {
      var p = panel.getBoundingClientRect();
      if (p.width >= innerWidth - 2 && p.height >= innerHeight - 2) return 'inset(-64px -64px -64px -64px round 64px)';
      var rad = parseFloat(getComputedStyle(panel).borderTopLeftRadius) || o.radius || 0;
      return 'inset(0px 0px 0px 0px round ' + rad + 'px)';
    }
    function set(v) {
      if (v === open) return; open = v;
      btn.setAttribute('aria-expanded', v ? 'true' : 'false');
      var cur = anim ? getComputedStyle(panel).clipPath : null;
      if (anim) { anim.cancel(); anim = null; }
      if (v) { gutter(); if (o.show) o.show(); } else if (o.closing) o.closing();
      if (!panel.animate || D.hidden) { if (!v && o.hide) o.hide(); return; }
      var from = cur && cur !== 'none' ? cur : (v ? pill() : full()), to = v ? full() : pill();
      var a = panel.animate([{ clipPath: from }, { clipPath: to }], {
        duration: rm ? (v ? 420 : 300) : (v ? (o.openMs || 1150) : (o.closeMs || 820)),
        easing: v ? EASE : 'cubic-bezier(.5,0,.15,1)', fill: 'both'
      });
      anim = a;
      setTimeout(function () { if (anim === a) a.finish(); }, a.effect.getTiming().duration + 200);   // 描かれていない画面でも必ず終わらせる
      a.onfinish = function () {
        if (anim !== a) return;
        if (!v && o.hide) o.hide();
        a.cancel(); anim = null;
      };
    }
    return { set: set, isOpen: function () { return open; } };
  };

  // Natural・Travel のメニューは、それぞれのページのスクリプトが html に付けるクラス(nt-open / tv-open)を見て動かす
  function watchMenu(btnSel, cls) {
    var btn = D.querySelector(btnSel), panel = btn && D.getElementById(btn.getAttribute('aria-controls'));
    if (!btn || !panel || !W.MutationObserver) return;
    var fm = W.FlowMenu(btn, panel, {
      items: ':scope>*', openMs: 1000, closeMs: 700,
      show: function () { de.classList.remove('flow-closing'); },
      closing: function () { de.classList.add('flow-closing'); },
      hide: function () { de.classList.remove('flow-closing'); }
    });
    var was = de.classList.contains(cls);
    new MutationObserver(function () {
      var now = de.classList.contains(cls);
      if (now === was) return; was = now;
      if (getComputedStyle(btn).display === 'none') { de.classList.remove('flow-closing'); return; }
      fm.set(now);
    }).observe(de, { attributes: true, attributeFilter: ['class'] });
    W.addEventListener('resize', function () {
      if (de.classList.contains(cls) && getComputedStyle(btn).display === 'none') { btn.setAttribute('aria-expanded', 'false'); de.classList.remove(cls); }
    });
  }
  function wire() { watchMenu('.nt-menu-btn', 'nt-open'); watchMenu('.tv-menu-btn', 'tv-open'); }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', wire); else wire();
})();
