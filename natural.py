"""Myon Natural (/natural/): ミュオンの中の、ナチュラル・オーガニック専門の一角。

build.py の build() から natural.build(...) を呼ぶ。
- 記事: content/natural/YYYY-MM-DD-slug.md (front matter は NATURAL.md を参照)
- 出力: natural/index.html, natural/<slug>/, natural/theme/<key>/, natural/feed.xml
- 見た目は「ボタニカル・マガジン」(古い植物学の本の図版、図鑑、手書きの書きこみ)に、
  ナチュラル・ミニマル(生成り、深緑、木、自然光)を混ぜたもの。
- 植物画は natural_botany.py、図解と比較表は natural_fig.py。どちらも自前の SVG / HTML。
- CSS は assets/natural.css だけを読み、Myon の style.css は読まない(クラス名の衝突を避けるため)。
- 方針: 暮らしの工夫と選び方が中心。食品・化粧品などで「体に効く」「治る」と言い切らない(薬機法・景品表示法)。事実は公的な資料で確かめる。
"""
import hashlib, html, json, math, os, re, shutil
from datetime import datetime, timezone, timedelta
from urllib.parse import quote

import markdown, yaml

import natural_botany as NB
import natural_fig as NF

JST = timezone(timedelta(hours=9))
esc = lambda s: html.escape(str(s), quote=True)

NAME = "Myon Natural"
BASE = "/natural/"
TAG = "ナチュラルとオーガニックを、表示と事実から、やさしく選ぶ読みもの。"
CATCH = ["選ぶことは、", "暮らしを編むこと。"]

# テーマ: キー → (英名, 日本語, ひとこと, 色, 章の番号)
THEMES = {
    "table": ("Kitchen & Table", "食卓", "野菜、調味料、加工食品。表示を読んで、納得して選ぶ。", "#B5653E", "I"),
    "home": ("Home Care", "住まい", "掃除と手入れ。身近な素材を、性質を知って使い分ける。", "#2F4A37", "II"),
    "skin": ("Skin & Cloth", "素肌", "化粧品と身につけるもの。言葉より、成分と基準を見る。", "#8D78AA", "III"),
}
PLANTS = NB.PLANTS
MOTIFS = list(NB.PLANTS)  # 互換のため(前は6種類の絵の名前)
THEME_PLANT = {"table": "wheat", "home": "lemon", "skin": "chamomile"}
# テーマページの見出しの絵。最新記事と同じ絵が並ばないように、順に候補を見る
THEME_ALT = {"table": ["wheat", "rice", "tomato"], "home": ["lemon", "mint", "fern"], "skin": ["chamomile", "camellia", "cotton"]}
# 記事の最後に出す Myon のアプリ(本体の APPS のキー)
NEAR_APPS = ["hakko", "herb", "vegan", "shojin"]

PAPER, PAPER2, INK, MOSS, SAGE, CLAY, SUN, WOOD = "#F4EFE3", "#EAE2CF", "#23281F", "#2F4A37", "#A3B48C", "#B5653E", "#E0B65A", "#8C6A4A"


def art(motif, seed, w=400, h=300, word="", frame=True, uid="a", caption=True, inset=False, ref=None):
    """図版1枚(植物画)。motif は植物のキー(前の絵の名前も使える)。build.py の Myon トップからも呼ぶ。
    ref に同じページの NB.plate_id() を渡すと、植物の絵をそちらから使い回す。"""
    return NB.plate(motif, seed, w, h, word=word, uid=uid, caption=caption, frame=frame, inset=inset, ref=ref)


CARDS = 10  # 一覧に植物画つきで並べる数。ここから先は文字だけの目録にする(ページを重くしない)


def leaf_mark(size=22):
    return NB.sprig(size)


# ---------- 記事を読む ----------
def load(root):
    posts = []
    d = os.path.join(root, "content", "natural")
    if not os.path.isdir(d):
        return posts
    recent = []
    for fn in sorted(os.listdir(d)):
        if not fn.endswith(".md"):
            continue
        raw = open(os.path.join(d, fn), encoding="utf-8").read()
        m = re.match(r"^---\n(.*?)\n---\n(.*)$", raw, re.S)
        if not m:
            raise SystemExit(f"natural: front matter がありません: {fn}")
        meta = yaml.safe_load(m.group(1)) or {}
        for k in ("title", "date", "description", "theme"):
            if not meta.get(k):
                raise SystemExit(f"natural/{fn}: {k} がありません")
        if meta.get("draft"):
            continue
        if meta["theme"] not in THEMES:
            raise SystemExit(f"natural/{fn}: theme は {', '.join(THEMES)} のどれかにしてください")
        meta["slug"] = meta.get("slug") or fn[11:-3]
        meta["date"] = str(meta["date"])
        # 植物画: plant があればそれ、なければテーマに合う植物を、最近の記事と重ならないように選ぶ
        pl = meta.get("plant")
        if pl and pl not in PLANTS:
            raise SystemExit(f"natural/{fn}: plant は {', '.join(PLANTS)} のどれかにしてください(いまは {pl})")
        if not pl:
            pl = NB.pick(meta["theme"], meta["slug"], recent[-6:])
        meta["plant"] = meta["motif"] = pl
        recent.append(pl)
        meta["sources"] = meta.get("sources") or []
        meta["figures"] = meta.get("figures") or []
        body = markdown.markdown(m.group(2), extensions=["extra", "toc", "sane_lists"])
        if not meta["figures"] and "<table" not in body:
            raise SystemExit(f"natural/{fn}: 図解か比較表(figures)を1つ以上入れてください(NATURAL.md の「図解と比較表」)")
        body = NF.place(body, meta["figures"], fn)
        text = re.sub(r"<[^>]+>", "", m.group(2))
        meta["_min"] = max(1, round(len(re.sub(r"\s", "", text)) / 500))
        meta["_toc"] = [(i, re.sub(r"<[^>]+>", "", t)) for i, t in re.findall(r'<h2 id="([^"]+)">(.*?)</h2>', body)]
        n = [0]

        def num(mm):
            n[0] += 1
            return f'<h2 id="{mm.group(1)}"><span class="h-no">{n[0]:02d}</span><span class="h-t">{mm.group(2)}</span></h2>'
        body = re.sub(r'<h2 id="([^"]+)">(.*?)</h2>', num, body)
        # 本文の Markdown の表だけを包む(図解の中の <table class="..."> は包まない。閉じタグだけ増えて段組みが崩れるため)
        body = re.sub(r"<table>.*?</table>", lambda t: f'<div class="tbl">{t.group(0)}</div>', body, flags=re.S)
        meta["_html"] = body
        meta["_nfig"] = len(meta["figures"]) + body.count('<div class="tbl">')
        posts.append(meta)
    for i, p in enumerate(sorted(posts, key=lambda p: (p["date"], p["slug"]))):
        p["_no"] = i + 1
    posts.sort(key=lambda p: (p["date"], p["slug"]), reverse=True)
    return posts


def fmt_date(d):
    y, m, dd = d.split("-")
    return f"{int(y)}.{int(m):02d}.{int(dd):02d}"


def product(prod, i, aff):
    kw = quote(prod.get("keyword") or prod["name"])
    amazon = f"https://www.amazon.co.jp/s?k={kw}" + (f"&tag={quote(aff['amazon_tag'])}" if aff.get("amazon_tag") else "")
    rs = f"https://search.rakuten.co.jp/search/mall/{kw}/"
    rakuten = f"https://hb.afl.rakuten.co.jp/hgc/{aff['rakuten_id']}/?pc={quote(rs, safe='')}&m={quote(rs, safe='')}" if aff.get("rakuten_id") else rs
    ys = f"https://shopping.yahoo.co.jp/search?p={kw}"
    yahoo = (f"https://ck.jp.ap.valuecommerce.com/servlet/referral?sid={aff['vc_sid']}&pid={aff['vc_pid']}&vc_url={quote(ys, safe='')}"
             if aff.get("vc_sid") and aff.get("vc_pid") else ys)
    rel = 'rel="sponsored nofollow noopener" target="_blank"'
    return (f'<aside class="nt-prod" aria-label="商品の紹介"><p class="nt-prod-k"><span>PR</span>Item {i + 1:02d}</p>'
            f'<p class="nt-prod-name">{esc(prod["name"])}</p>' + (f'<p class="nt-prod-note">{esc(prod["note"])}</p>' if prod.get("note") else "") +
            f'<p class="nt-prod-btns"><a href="{esc(amazon)}" {rel}>Amazon</a><a href="{esc(rakuten)}" {rel}>楽天市場</a><a href="{esc(yahoo)}" {rel}>Yahoo!ショッピング</a></p></aside>')


def place_products(p, aff):
    prods = p.get("products") or []
    body, used = p["_html"], set()

    def sub(m):
        n = int(m.group(1))
        if n >= len(prods):
            return ""
        used.add(n)
        return product(prods[n], n, aff)
    body = re.sub(r"<p>\s*\{\{\s*product\s+(\d+)\s*\}\}\s*</p>", sub, body)
    rest = "".join(product(prods[n], n, aff) for n in range(len(prods)) if n not in used)
    if rest:
        k = body.rfind("<h2")
        body = body[:k] + rest + body[k:] if k > 0 else body + rest
    return body


# ---------- ページの枠 ----------


# ---------- ページの枠 ----------
SCRIPT = """<script>
{const D=document,de=D.documentElement;de.classList.add('js');const rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const els=D.querySelectorAll('.rv');els.forEach(e=>{if(e.getBoundingClientRect().top<innerHeight*.96)e.classList.add('in')});
if('IntersectionObserver' in window&&!rm){const io=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}},{rootMargin:'0px 0px -6% 0px'});els.forEach(e=>io.observe(e))}else els.forEach(e=>e.classList.add('in'));
const hd=D.querySelector('.nt-head'),bar=D.querySelector('.nt-bar i'),art=D.querySelector('.nt-body'),toc=[...D.querySelectorAll('.nt-toc a')],hs=[...D.querySelectorAll('.nt-body h2[id]')];
function sc(){const y=scrollY;hd.classList.toggle('on',y>10);
 if(bar&&art){const r=art.getBoundingClientRect(),p=Math.min(1,Math.max(0,(innerHeight*.4-r.top)/r.height));bar.style.transform='scaleX('+p.toFixed(4)+')'}
 if(toc.length){let k=-1;hs.forEach((h,i)=>{if(h.getBoundingClientRect().top<innerHeight*.3)k=i});toc.forEach((a,i)=>a.classList.toggle('cur',i===k))}}
addEventListener('scroll',sc,{passive:true});sc();
const mb=D.querySelector('.nt-menu-btn'),nv=D.getElementById('nt-nav');if(mb){mb.onclick=()=>{const o=mb.getAttribute('aria-expanded')!=='true';mb.setAttribute('aria-expanded',o);de.classList.toggle('nt-open',o)};
 nv.addEventListener('click',e=>{if(e.target.closest('a')){mb.setAttribute('aria-expanded','false');de.classList.remove('nt-open')}});
 D.addEventListener('keydown',e=>{if(e.key==='Escape'&&de.classList.contains('nt-open')){mb.setAttribute('aria-expanded','false');de.classList.remove('nt-open');mb.focus()}})}
}
</script>"""

FONTS = "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,400;1,500&family=Klee+One:wght@400;600&family=Shippori+Mincho+B1:wght@500;700;800&display=swap"

# 木もれ日: ヒーローの上に、葉の影をうっすら落とす(自然光)
KOMOREBI = ('<div class="nt-light" aria-hidden="true"><svg viewBox="0 0 600 400" preserveAspectRatio="xMidYMid slice"><defs><filter id="ntkb"><feGaussianBlur stdDeviation="7"/></filter></defs>'
            '<g filter="url(#ntkb)" fill="#2F4A37">'
            + "".join(f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" transform="rotate({a} {x} {y})"/>' for x, y, rx, ry, a in [
                (430, 40, 60, 16, -30), (500, 90, 52, 14, 20), (380, 110, 46, 12, -60), (560, 30, 40, 12, 50), (470, 160, 56, 14, -10),
                (540, 200, 40, 11, 40), (350, 30, 34, 10, 15), (590, 130, 36, 10, -40), (410, 210, 30, 9, 70)])
            + '<path d="M300 -10C380 60 470 120 620 150" stroke="#2F4A37" stroke-width="7" fill="none"/></g></svg></div>')


def season_label(d):
    m = d.month
    return {12: "冬", 1: "冬", 2: "冬", 3: "春", 4: "春", 5: "春", 6: "夏", 7: "夏", 8: "夏"}.get(m, "秋"), {12: "Winter", 1: "Winter", 2: "Winter", 3: "Spring", 4: "Spring", 5: "Spring", 6: "Summer", 7: "Summer", 8: "Summer"}.get(m, "Autumn")


class Site:
    def __init__(self, root, site, apps, css_v):
        self.root, self.site, self.apps, self.css_v = root, site, apps, css_v
        self.posts = []

    def head_nav(self, cur=""):
        links = "".join(f'<a href="{BASE}theme/{k}/"' + (' aria-current="page"' if cur == k else "") + f'><i style="background:{v[3]}"></i>{v[1]}</a>' for k, v in THEMES.items())
        now = datetime.now(JST)
        ja, en = season_label(now)
        return f"""<div class="nt-mast" aria-hidden="true"><div class="nt-w"><span>{en} {now.year}</span><span class="nt-mast-c">暮らしの植物図譜 <em>— a botanical magazine</em></span><span>Myon Natural</span></div></div>
<header class="nt-head"><div class="nt-w nt-head-in">
  <a class="nt-logo" href="{BASE}" aria-label="{NAME} トップへ">{leaf_mark(26)}<span class="nt-logo-m">Myon</span><span class="nt-logo-n">Natural</span></a>
  <nav class="nt-nav" id="nt-nav" aria-label="Myon Natural のメニュー"><a href="{BASE}#stories">読みもの</a>{links}<a href="{BASE}#herbarium">植物図譜</a><a href="{BASE}#policy">編集の約束</a><a class="nt-nav-myon" href="/">Myon トップへ <span aria-hidden="true">↗</span></a></nav>
  <button type="button" class="nt-menu-btn" aria-expanded="false" aria-controls="nt-nav"><span aria-hidden="true"><i></i><i></i></span>Menu</button>
</div><div class="nt-bar" aria-hidden="true"><i></i></div></header>"""

    def foot(self):
        themes = "".join(f'<li><a href="{BASE}theme/{k}/">{v[1]} <em>{v[0]}</em></a></li>' for k, v in THEMES.items())
        return f"""<footer class="nt-foot">
<div class="nt-grain" aria-hidden="true"></div>
<div class="nt-w">
  <div class="nt-foot-grid">
    <div class="nt-foot-about">
      <a class="nt-logo" href="{BASE}">{leaf_mark(28)}<span class="nt-logo-m">Myon</span><span class="nt-logo-n">Natural</span></a>
      <p>{esc(TAG)}</p>
      <p class="nt-small">Myon Natural は、ふしぎの知識マガジン <a href="/">Myon ミュオン</a> の中の一角です。記事は暮らしの工夫や選び方の紹介で、食品や化粧品の効き目を約束するものではありません。体や肌の不安は、医師や薬剤師などの専門家にご相談ください。植物画と図はすべて Myon Natural が描いたものです。</p>
    </div>
    <div><p class="nt-foot-h">Themes</p><ul>{themes}</ul></div>
    <div><p class="nt-foot-h">Myon</p><ul><li><a href="/">Myon トップ</a></li><li><a href="/apps/">{len(self.apps)}の無料アプリ</a></li><li><a href="/travel/">Myon Travel</a></li><li><a href="/follow/">新着を受け取る</a></li><li><a href="/privacy/">プライバシーポリシー</a></li><li><a href="{BASE}feed.xml">RSS(Natural)</a></li></ul></div>
  </div>
  <p class="nt-foot-word" aria-hidden="true">Natural</p>
  <p class="nt-copy">&copy; {datetime.now(JST).year} Myon ミュオン — grown slowly, chosen gently.</p>
</div></footer>"""

    def page(self, title, body, desc, path, cur="", og_type="website", ld=None):
        full = f"{title}｜{NAME}" if title != NAME else f"{NAME}｜ナチュラルとオーガニックの読みもの"
        url = self.site["url"] + path
        lds = "".join(f'<script type="application/ld+json">{json.dumps(x, ensure_ascii=False)}</script>\n' for x in (ld or []))
        return f"""<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{esc(full)}</title>
<meta name="description" content="{esc(desc)}">
<link rel="canonical" href="{esc(url)}">
<meta property="og:title" content="{esc(full)}">
<meta property="og:description" content="{esc(desc)}">
<meta property="og:type" content="{og_type}">
<meta property="og:url" content="{esc(url)}">
<meta property="og:site_name" content="{esc(self.site['name'])}">
<meta name="twitter:card" content="summary">
<meta name="theme-color" content="{PAPER}">
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="icon" href="/img/natural-favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="alternate" type="application/rss+xml" title="{NAME}" href="{BASE}feed.xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="preload" as="style" href="{FONTS}" onload="this.onload=null;this.rel='stylesheet'">
<noscript><link href="{FONTS}" rel="stylesheet"></noscript>
<link rel="stylesheet" href="/assets/natural.css?v={self.css_v}">
{lds}</head>
<body class="nt">
<a class="nt-skip" href="#nt-main">本文へ移動</a>
{self.head_nav(cur)}
<main id="nt-main">
{body}
</main>
{self.foot()}
{SCRIPT}
</body>
</html>
"""

    # ---------- 部品 ----------
    def card(self, p, big=False, i=0):
        th = THEMES[p["theme"]]
        pl = PLANTS[p["plant"]]
        tag = f'<span class="nt-tag">{esc(p["cover"])}</span>' if p.get("cover") else ""
        return (f'<article class="nt-card{" big" if big else ""} rv" style="--d:{(i % 3) * 0.08:.2f}s"><a href="{BASE}{esc(p["slug"])}/">'
                f'<span class="nt-card-art">{art(p["plant"], p["slug"], uid="c" + str(i) + ("b" if big else ""), inset=big)}{tag}</span>'
                f'<span class="nt-card-meta"><span class="nt-card-no">No. {p["_no"]:02d}</span><span class="nt-theme"><i style="background:{th[3]}"></i>{th[1]}</span><time datetime="{p["date"]}">{fmt_date(p["date"])}</time></span>'
                f'<span class="nt-card-t">{esc(p["title"])}</span>'
                + (f'<span class="nt-card-d">{esc(p["description"])}</span>' if big else "")
                + f'<span class="nt-card-plant"><span class="nt-hand">図版 {pl[0]}</span><em>{esc(pl[1])}</em></span>'
                + f'<span class="nt-card-more">読む <span aria-hidden="true">→</span></span></a></article>')

    def promises(self):
        items = [("効き目を、言い切らない", "食品や化粧品について「体に効く」「治る」とは書きません。紹介するのは、暮らしの工夫と選び方です。"),
                 ("表示と資料で、確かめる", "決まりや数字は、省庁や自治体などの資料で確かめてから書きます。読んだ資料は記事の最後に載せています。"),
                 ("完ぺきを、目指さない", "全部をそろえなくて大丈夫。ひとつ置きかえるところから、続けられる選び方を大切にします。")]
        li = "".join(f'<li><span class="nt-pr-no">{"①②③"[k]}</span><h3>{esc(t)}</h3><p>{esc(d)}</p></li>' for k, (t, d) in enumerate(items))
        return (f'<section class="nt-sec nt-policy" id="policy"><div class="nt-w nt-policy-grid">'
                f'<div class="nt-sec-h nt-sec-h-v rv"><p class="nt-k">Our promise</p><h2>編集の約束</h2><p>Myon Natural の記事を書くときに、編集部が守っている3つのこと。</p></div>'
                f'<div class="nt-memo rv"><span class="nt-tape" aria-hidden="true"></span><span class="nt-tape r" aria-hidden="true"></span><p class="nt-memo-h nt-hand">編集部の手帖より</p><ol class="nt-promise">{li}</ol><p class="nt-memo-sign nt-hand">— Myon Natural 編集部</p></div>'
                f'</div></section>')

    def near_apps(self):
        items = ""
        for k in NEAR_APPS:
            a = self.apps.get(k)
            if not a:
                continue
            items += f'<li><a href="{esc(a["url"])}"><span class="nt-app-en">{esc(a.get("en", ""))}</span><span class="nt-app-n">{esc(a["name"])}</span><span class="nt-app-go" aria-hidden="true">↗</span></a></li>'
        return (f'<section class="nt-sec nt-apps"><div class="nt-w nt-apps-grid"><div class="nt-sec-h rv"><p class="nt-k">From Myon</p><h2>Myon の図鑑アプリで、もう少し</h2>'
                f'<p>発酵食や植物、菜食のことを、図鑑でたどれる無料のアプリです。</p></div><ul class="nt-app-list rv">{items}</ul></div></section>')

    def herbarium(self, posts, limit=8):
        """植物図譜: 記事ごとの植物画を、標本のように並べる。絵は上の「読みもの」のカードから使い回す。"""
        cells = ""
        for i, p in enumerate(posts[:min(limit, CARDS)]):
            ref = NB.plate_id(p["plant"], p["slug"], "c0b" if i == 0 else "c" + str(i - 1))
            pl = PLANTS[p["plant"]]
            cells += (f'<li class="nt-sp rv" style="--d:{(i % 4) * 0.06:.2f}s;--r:{[-1.2, .8, -.4, 1.1][i % 4]}deg"><a href="{BASE}{esc(p["slug"])}/">'
                      f'<span class="nt-sp-art">{art(p["plant"], p["slug"], uid="s" + str(i), caption=False, frame=False, ref=ref)}</span>'
                      f'<span class="nt-sp-lab"><span class="nt-sp-no">No. {p["_no"]:02d}</span><b class="nt-hand">{pl[0]}</b><em>{esc(pl[1])}</em><span class="nt-sp-t">{esc(p["title"])}</span></span></a></li>')
        return (f'<section class="nt-sec nt-herb" id="herbarium"><div class="nt-w">'
                f'<div class="nt-sec-h rv"><p class="nt-k">Index Plantarum</p><h2>植物図譜</h2><p>記事ごとに、1枚ずつ植物画を描いています。<br>標本のラベルから、その記事へ。</p></div>'
                f'<ul class="nt-sp-grid">{cells}</ul></div></section>')

    def archive(self, posts):
        """植物画なしの目録(古い記事)。"""
        if not posts:
            return ""
        li = "".join(f'<li><a href="{BASE}{esc(p["slug"])}/"><span class="nt-ar-no">No. {p["_no"]:02d}</span><span class="nt-ar-t">{esc(p["title"])}</span>'
                     f'<span class="nt-ar-m"><i style="background:{THEMES[p["theme"]][3]}"></i>{THEMES[p["theme"]][1]} · <em>{esc(PLANTS[p["plant"]][1])}</em></span><time datetime="{p["date"]}">{fmt_date(p["date"])}</time></a></li>' for p in posts)
        return f'<div class="nt-arch"><p class="nt-k">Index</p><h3 class="nt-arch-h">これまでの読みもの</h3><ol class="nt-ar">{li}</ol></div>'

    # ---------- ページ ----------
    def index(self, posts):
        first = posts[0] if posts else None
        rest = posts[1:CARDS]
        theme_cards = ""
        used = {p["plant"] for p in posts[:CARDS]}
        for i, (k, v) in enumerate(THEMES.items()):
            n = sum(1 for p in posts if p["theme"] == k)
            theme_cards += (f'<a class="nt-th rv" style="--d:{i * 0.1:.1f}s;--c:{v[3]}" href="{BASE}theme/{k}/">'
                            f'<span class="nt-th-art">{art(next((m for m in THEME_ALT[k] if m not in used), THEME_PLANT[k]), "theme-" + k, uid="t" + k)}</span>'
                            f'<span class="nt-th-ch">Chapter {v[4]}</span><span class="nt-th-ja">{v[1]}<b>{n}本</b></span><span class="nt-th-en">{v[0]}</span><span class="nt-th-d">{esc(v[2])}</span></a>')
        if first:
            latest = (f'<div class="nt-lead-story">{self.card(first, big=True)}</div>'
                      + (f'<div class="nt-grid">{"".join(self.card(p, i=i) for i, p in enumerate(rest))}</div>' if rest else "")
                      + self.archive(posts[CARDS:]))
        else:
            latest = '<p class="nt-empty">最初の記事を準備中です。</p>'
        now = datetime.now(JST)
        ja, en = season_label(now)
        nfig = sum(p["_nfig"] for p in posts)
        nplant = len({p["plant"] for p in posts})
        names = [k for k in NB.ORDER]
        line = " ・ ".join(f"<em>{esc(PLANTS[k][1])}</em> {PLANTS[k][0]}" for k in names[:14])
        body = f"""<section class="nt-hero">
{KOMOREBI}
<div class="nt-w nt-hero-grid">
  <div class="nt-hero-text">
    <p class="nt-hero-k"><span class="nt-no">No. {len(posts):02d}</span>{en} {now.year} — {ja}の号</p>
    <h1>{''.join(f'<span class="nt-l" style="--d:{i * 0.12:.2f}s">{esc(x)}</span>' for i, x in enumerate(CATCH))}</h1>
    <p class="nt-hero-sub nt-hand">ナチュラルとオーガニックを、<br class="nt-br">表示と事実から、やさしく。<svg class="nt-squig" viewBox="0 0 300 14" preserveAspectRatio="none" aria-hidden="true"><path d="M2 9C40 3 60 12 100 7S170 3 210 8 270 10 298 5"/></svg></p>
    <p class="nt-hero-p">「オーガニック」「無添加」「天然由来」。やさしそうな言葉の裏にある決まりを知ると、自分の物差しで選べるようになります。Myon Natural は、植物画と図解で、食卓と住まい、素肌のまわりの「選ぶ」を手伝う読みものです。</p>
    <p class="nt-hero-cta"><a class="nt-btn" href="#stories">読みものへ <span aria-hidden="true">↓</span></a><a class="nt-link" href="#herbarium">植物図譜を見る</a></p>
    <dl class="nt-facts"><div><dt>読みもの</dt><dd>{len(posts)}<small>本</small></dd></div><div><dt>植物画</dt><dd>{nplant}<small>枚</small></dd></div><div><dt>図解と比較表</dt><dd>{nfig}<small>点</small></dd></div></dl>
  </div>
  <figure class="nt-hero-art">{NB.hero_plate()}<figcaption class="nt-hand">今号の表紙 — 冬の台所と庭の、5つの植物</figcaption></figure>
</div>
</section>

<div class="nt-marq" aria-hidden="true"><div class="nt-marq-in"><span>{line} ・ </span><span>{line} ・ </span></div></div>

<section class="nt-sec" id="stories"><div class="nt-w">
  <div class="nt-sec-h rv"><p class="nt-k">Contents</p><h2>読みもの</h2><p>{len(posts)}本の記事。新しい順に並んでいます。</p></div>
  {latest}
</div></section>

{self.herbarium(posts)}

<section class="nt-sec nt-themes"><div class="nt-w">
  <div class="nt-sec-h rv"><p class="nt-k">Chapters</p><h2>暮らしの場所から読む</h2><p>食卓、住まい、素肌。3つの章に分けています。</p></div>
  <div class="nt-th-grid">{theme_cards}</div>
</div></section>

{self.promises()}
{self.near_apps()}"""
        ld = [{"@context": "https://schema.org", "@type": "CollectionPage", "name": NAME, "url": self.site["url"] + BASE, "description": TAG,
               "isPartOf": {"@type": "WebSite", "name": self.site["name"], "url": self.site["url"] + "/"}},
              {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
                  {"@type": "ListItem", "position": 1, "name": self.site["name"], "item": self.site["url"] + "/"},
                  {"@type": "ListItem", "position": 2, "name": NAME, "item": self.site["url"] + BASE}]}]
        return self.page(NAME, body, "ナチュラル・オーガニックの読みもの。有機JASマーク、無添加表示、オーガニックコスメの成分表示、重曹やクエン酸の使い分けなど、食卓・住まい・素肌の「選ぶ」を、植物画と図解で、表示と事実からやさしく案内します。", BASE, ld=ld)

    def theme(self, k, posts):
        v = THEMES[k]
        ps = [p for p in posts if p["theme"] == k]
        if ps:
            grid = (f'<div class="nt-sec-h"><p class="nt-k">Stories</p><h2>{v[1]}の読みもの</h2><p>{len(ps)}本の記事。{"新しい順に並んでいます。" if len(ps) > 1 else "これから少しずつ増えていきます。"}</p></div>'
                    f'<div class="nt-lead-story">{self.card(ps[0], big=True)}</div>'
                    + (f'<div class="nt-grid">{"".join(self.card(p, i=i) for i, p in enumerate(ps[1:CARDS]))}</div>' if ps[1:CARDS] else "")
                    + self.archive(ps[CARDS:]))
        else:
            grid = '<p class="nt-empty">このテーマの記事を準備中です。</p>'
        head_m = next((m for m in THEME_ALT[k] if not ps or m != ps[0]["plant"]), THEME_PLANT[k])
        others = "".join(f'<a href="{BASE}theme/{kk}/"><i style="background:{vv[3]}"></i>{vv[1]}</a>' for kk, vv in THEMES.items() if kk != k)
        body = f"""<section class="nt-page-h" style="--c:{v[3]}">{KOMOREBI}<div class="nt-w nt-page-h-in">
  <div><p class="nt-crumb"><a href="{BASE}">{NAME}</a> / テーマ</p><p class="nt-ch">Chapter {v[4]}<em>{v[0]}</em></p><h1>{v[1]}</h1><p class="nt-page-lead">{esc(v[2])}</p><p class="nt-other">ほかの章 {others}</p></div>
  <div class="nt-page-art">{art(head_m, "theme-" + k, uid="h" + k, inset=True)}</div>
</div></section>
<section class="nt-sec"><div class="nt-w">{grid}</div></section>"""
        ld = [{"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": self.site["name"], "item": self.site["url"] + "/"},
            {"@type": "ListItem", "position": 2, "name": NAME, "item": self.site["url"] + BASE},
            {"@type": "ListItem", "position": 3, "name": v[1], "item": f"{self.site['url']}{BASE}theme/{k}/"}]}]
        return self.page(f"{v[1]}({v[0]})", body, f"{NAME}の「{v[1]}」の記事一覧。{v[2]}", f"{BASE}theme/{k}/", cur=k, ld=ld)

    def post(self, p, posts):
        th = THEMES[p["theme"]]
        pl = PLANTS[p["plant"]]
        body_html = place_products(p, self.site["aff"])
        toc = "".join(f'<li><a href="#{esc(i)}"><span>{n + 1:02d}</span>{esc(t)}</a></li>' for n, (i, t) in enumerate(p["_toc"]))
        srcs = "".join(f'<li><a href="{esc(s["url"])}" rel="noopener" target="_blank">{esc(s["name"])}</a></li>' for s in p["sources"] if s.get("url"))
        same = [q for q in posts if q is not p and q["theme"] == p["theme"]]
        rel = (same + [q for q in posts if q is not p and q not in same])[:3]
        rel_html = f'<div class="nt-grid">{"".join(self.card(q, i=i) for i, q in enumerate(rel))}</div>' if rel else ""
        path = f"{BASE}{p['slug']}/"
        tag = f'<span class="nt-tag">{esc(p["cover"])}</span>' if p.get("cover") else ""
        body = f"""<article class="nt-post">
<header class="nt-post-h">{KOMOREBI}<div class="nt-w nt-post-h-in">
  <div class="nt-post-h-text">
    <p class="nt-crumb"><a href="{BASE}">{NAME}</a> / <a href="{BASE}theme/{p['theme']}/">{th[1]}</a></p>
    <p class="nt-post-k"><span class="nt-card-no">No. {p['_no']:02d}</span><span class="nt-theme"><i style="background:{th[3]}"></i>Chapter {th[4]} {th[1]}</span></p>
    <h1>{esc(p['title'])}</h1>
    {f'<p class="nt-post-lead">{esc(p["lead"])}</p>' if p.get("lead") else ''}
    <p class="nt-post-meta"><time datetime="{p['date']}">{fmt_date(p['date'])}</time><span>約{p['_min']}分で読めます</span><span>{esc(self.site['author'])}</span></p>
  </div>
  <figure class="nt-post-art"><span class="nt-post-plate">{art(p['plant'], p['slug'], uid='p', inset=True)}{tag}</span><figcaption><span class="nt-hand">この記事の図版 — {pl[0]}</span><em>{esc(pl[1])}</em></figcaption></figure>
</div></header>
<div class="nt-w nt-post-grid">
  <aside class="nt-side"><nav class="nt-toc" aria-label="この記事の目次"><p class="nt-k">Contents</p><ol>{toc}</ol></nav></aside>
  <div class="nt-body">
{'<div class="nt-prnote">この記事には、商品の紹介(PR・アフィリエイト広告)が含まれます。</div>' if p.get("products") else ''}
{body_html}
    <aside class="nt-note"><p class="nt-k">Note</p><p>この記事は、暮らしの工夫や選び方を紹介するもので、食品や化粧品の効き目を約束するものではありません。体調や肌のことで気になることがあるときは、医師や薬剤師など専門家にご相談ください。</p></aside>
    {f'<section class="nt-src"><h2 class="nt-src-h">この記事で確かめた資料</h2><ul>{srcs}</ul><p class="nt-small">制度や表示の決まりは変わることがあります。最新の内容は各機関の情報をご確認ください。</p></section>' if srcs else ''}
  </div>
</div>
</article>
<section class="nt-sec nt-rel"><div class="nt-w"><div class="nt-sec-h"><p class="nt-k">Read next</p><h2>あわせて読みたい</h2></div>{rel_html}<p class="nt-back"><a class="nt-btn" href="{BASE}">{NAME} のトップへ</a></p></div></section>
{self.near_apps()}"""
        ld = [{"@context": "https://schema.org", "@type": "BlogPosting", "headline": p["title"], "description": p["description"],
               "datePublished": p["date"], "dateModified": str(p.get("updated") or p["date"]), "inLanguage": "ja",
               "mainEntityOfPage": self.site["url"] + path, "author": {"@type": "Organization", "name": self.site["author"]},
               "publisher": {"@type": "Organization", "name": self.site["name"], "url": self.site["url"] + "/"},
               "isPartOf": {"@type": "CollectionPage", "name": NAME, "url": self.site["url"] + BASE}},
              {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
                  {"@type": "ListItem", "position": 1, "name": self.site["name"], "item": self.site["url"] + "/"},
                  {"@type": "ListItem", "position": 2, "name": NAME, "item": self.site["url"] + BASE},
                  {"@type": "ListItem", "position": 3, "name": th[1], "item": f"{self.site['url']}{BASE}theme/{p['theme']}/"},
                  {"@type": "ListItem", "position": 4, "name": p["title"], "item": self.site["url"] + path}]}]
        return self.page(p["title"], body, p["description"], path, cur=p["theme"], og_type="article", ld=ld)


def build(root, site, apps, css_v=None):
    """/natural/ を作る。戻り値は sitemap に入れる URL の一覧と記事(Myon のトップで使う)。"""
    posts = load(root)
    out = os.path.join(root, "natural")
    shutil.rmtree(out, ignore_errors=True)
    css = os.path.join(root, "assets", "natural.css")
    css_v = css_v or hashlib.md5(open(css, "rb").read()).hexdigest()[:8]
    s = Site(root, site, apps, css_v)

    def write(path, text):
        full = os.path.join(root, path.strip("/"), "index.html")
        os.makedirs(os.path.dirname(full), exist_ok=True)
        open(full, "w", encoding="utf-8").write(text)

    write(BASE, s.index(posts))
    for k in THEMES:
        write(f"{BASE}theme/{k}/", s.theme(k, posts))
    for p in posts:
        write(f"{BASE}{p['slug']}/", s.post(p, posts))
    os.makedirs(os.path.join(root, "img"), exist_ok=True)
    open(os.path.join(root, "img", "natural-favicon.svg"), "w", encoding="utf-8").write(
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="30" fill="{PAPER}" stroke="{INK}" stroke-width="3"/>'
        f'<path d="M16 48c4-18 14-28 34-31-2 19-13 30-34 31Z" fill="{SAGE}" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/><path d="M16 48 38 26" stroke="{INK}" stroke-width="3" stroke-linecap="round"/></svg>')
    now = datetime.now(JST).strftime("%a, %d %b %Y %H:%M:%S +0900")
    items = "".join(
        f"<item><title>{esc(p['title'])}</title><link>{site['url']}{BASE}{esc(p['slug'])}/</link><guid>{site['url']}{BASE}{esc(p['slug'])}/</guid>"
        f"<category>{esc(THEMES[p['theme']][1])}</category><pubDate>{datetime.strptime(p['date'], '%Y-%m-%d').strftime('%a, %d %b %Y')} 07:00:00 +0900</pubDate>"
        f"<description>{esc(p['description'])}</description></item>" for p in posts[:30])
    open(os.path.join(out, "feed.xml"), "w", encoding="utf-8").write(
        f'<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>{NAME}</title>'
        f'<atom:link href="{site["url"]}{BASE}feed.xml" rel="self" type="application/rss+xml"/><link>{site["url"]}{BASE}</link><description>{esc(TAG)}</description>'
        f'<language>ja</language><lastBuildDate>{now}</lastBuildDate>{items}</channel></rss>\n')
    urls = [f"{site['url']}{BASE}"] + [f"{site['url']}{BASE}theme/{k}/" for k in THEMES] + [f"{site['url']}{BASE}{p['slug']}/" for p in posts]
    return urls, posts
