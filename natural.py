"""Myon Natural (/natural/): ミュオンの中の、ナチュラル・オーガニック専門の一角。

build.py の build() から natural.build(...) を呼ぶ。
- 記事: content/natural/YYYY-MM-DD-slug.md (front matter は NATURAL.md を参照)
- 出力: natural/index.html, natural/<slug>/, natural/theme/<key>/, natural/feed.xml
- 見た目は Myon 本体から独立させている。CSS は assets/natural.css だけを読み、Myon の style.css は読まない(クラス名の衝突を避けるため)。
- 方針: 暮らしの工夫と選び方が中心。食品・化粧品などで「体に効く」「治る」と言い切らない(薬機法・景品表示法)。事実は公的な資料で確かめる。
"""
import hashlib, html, json, math, os, re, shutil
from datetime import datetime, timezone, timedelta
from urllib.parse import quote

import markdown, yaml

JST = timezone(timedelta(hours=9))
esc = lambda s: html.escape(str(s), quote=True)

NAME = "Myon Natural"
BASE = "/natural/"
TAG = "ナチュラルとオーガニックを、表示と事実から、やさしく選ぶ読みもの。"
CATCH = ["選ぶことは、", "暮らしを編むこと。"]

# テーマ: キー → (英名, 日本語, ひとこと, 色)
THEMES = {
    "table": ("Kitchen & Table", "食卓", "野菜、調味料、加工食品。表示を読んで、納得して選ぶ。", "#B9673F"),
    "home": ("Home Care", "住まい", "掃除と手入れ。身近な素材を、性質を知って使い分ける。", "#4A5A3A"),
    "skin": ("Skin & Cloth", "素肌", "化粧品と身につけるもの。言葉より、成分と基準を見る。", "#8A6A9A"),
}
MOTIFS = ["sprout", "jar", "bottle", "lemon", "leaf", "wheat"]
THEME_MOTIF = {"table": "wheat", "home": "lemon", "skin": "bottle"}
# テーマページの見出しの絵。最新記事と同じ絵が並ばないように、順に候補を見る
THEME_ALT = {"table": ["wheat", "sprout", "jar"], "home": ["lemon", "leaf", "jar"], "skin": ["bottle", "leaf", "sprout"]}
# 記事の最後に出す Myon のアプリ(本体の APPS のキー)
NEAR_APPS = ["hakko", "herb", "vegan", "shojin"]

PAPER, PAPER2, INK, MOSS, SAGE, CLAY, SUN = "#F4EFE4", "#E9E0CC", "#24261F", "#4A5A3A", "#A9B496", "#B9673F", "#E3B25A"


# ---------- 絵(植物画ふうの線画。すべて SVG) ----------
def _rng(seed):
    h = hashlib.md5(seed.encode()).digest()
    return [b / 255 for b in h]


def drawing(motif, w=400, h=300):
    """線画の中身(viewBox 0 0 400 300 基準)。"""
    L = f'fill="none" stroke="{INK}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"'
    T = f'fill="none" stroke="{INK}" stroke-width="1.4" stroke-linecap="round" opacity=".55"'
    if motif == "sprout":
        return (f'<path d="M70 236 Q200 222 330 236" {L}/>'
                f'<path d="M96 248 Q200 240 304 248" {T}/>'
                f'<path d="M200 236 C198 200 202 168 200 132" {L}/>'
                f'<path d="M200 168 C170 160 140 136 132 104 C164 104 192 124 200 162Z" fill="{SAGE}" fill-opacity=".55" stroke="none"/>'
                f'<path d="M200 168 C170 160 140 136 132 104 C164 104 192 124 200 162" {L}/>'
                f'<path d="M150 120 C168 134 184 146 198 160" {T}/>'
                f'<path d="M201 142 C226 136 254 112 262 80 C232 82 206 104 201 138Z" fill="{SAGE}" fill-opacity=".8" stroke="none"/>'
                f'<path d="M201 142 C226 136 254 112 262 80 C232 82 206 104 201 138" {L}/>'
                f'<path d="M250 92 C232 108 216 122 203 136" {T}/>'
                f'<circle cx="150" cy="250" r="3.2" fill="{CLAY}"/><circle cx="246" cy="246" r="3.2" fill="{CLAY}"/><circle cx="276" cy="252" r="2.4" fill="{CLAY}"/>')
    if motif == "jar":
        return (f'<path d="M156 92 h88 v22 h-88Z" fill="{CLAY}" fill-opacity=".85" stroke="none"/>'
                f'<path d="M156 92 h88 v22 h-88Z" {L}/>'
                f'<path d="M150 118 h100 c12 0 18 10 18 24 v92 c0 14 -10 22 -24 22 h-88 c-14 0 -24 -8 -24 -22 v-92 c0 -14 6 -24 18 -24Z" {L}/>'
                f'<path d="M140 176 h120 v56 c0 10 -8 16 -18 16 h-84 c-10 0 -18 -6 -18 -16Z" fill="{SUN}" fill-opacity=".55" stroke="none"/>'
                f'<path d="M172 150 h56 v34 h-56Z" fill="{PAPER}" stroke="{INK}" stroke-width="1.6"/>'
                f'<path d="M180 162 h40 M184 172 h32" {T}/>'
                f'<path d="M136 138 q-6 40 0 80" {T}/>'
                + "".join(f'<circle cx="{x}" cy="{y}" r="4" fill="{CLAY}" fill-opacity=".8"/>' for x, y in [(160, 214), (184, 226), (212, 210), (236, 228), (172, 236), (224, 240)])
                + f'<path d="M286 248 C300 214 296 178 276 150" {L}/><path d="M290 200 c18 -8 30 -26 30 -42 c-18 4 -28 20 -30 40" fill="{SAGE}" fill-opacity=".7" stroke="{INK}" stroke-width="2"/>')
    if motif == "bottle":
        return (f'<path d="M182 58 h36 v30 h-36Z" fill="{INK}" stroke="none"/>'
                f'<path d="M190 58 c0 -16 20 -16 20 0" fill="{CLAY}" stroke="{INK}" stroke-width="2"/>'
                f'<path d="M184 88 h32 l4 18 c26 8 38 26 38 52 v74 c0 16 -10 24 -26 24 h-64 c-16 0 -26 -8 -26 -24 v-74 c0 -26 12 -44 38 -52Z" fill="{SAGE}" fill-opacity=".45" stroke="none"/>'
                f'<path d="M184 88 h32 l4 18 c26 8 38 26 38 52 v74 c0 16 -10 24 -26 24 h-64 c-16 0 -26 -8 -26 -24 v-74 c0 -26 12 -44 38 -52Z" {L}/>'
                f'<path d="M166 160 h68 v52 h-68Z" fill="{PAPER}" stroke="{INK}" stroke-width="1.6"/>'
                f'<path d="M176 174 h48 M176 186 h40 M176 198 h44" {T}/>'
                f'<path d="M150 150 q-4 30 0 64" {T}/>'
                f'<path d="M96 256 C110 210 128 176 156 150" {L}/>'
                f'<path d="M118 206 c-22 -2 -36 -18 -38 -36 c20 0 34 14 38 34" fill="{SAGE}" fill-opacity=".8" stroke="{INK}" stroke-width="2"/>'
                f'<path d="M132 182 c4 -22 20 -34 38 -34 c-2 20 -16 32 -36 34" fill="{SAGE}" fill-opacity=".6" stroke="{INK}" stroke-width="2"/>'
                f'<path d="M290 120 l6 -12 l6 12 l-6 12Z" fill="{SUN}"/><path d="M312 92 l4 -8 l4 8 l-4 8Z" fill="{SUN}"/>')
    if motif == "lemon":
        return (f'<ellipse cx="170" cy="176" rx="74" ry="56" transform="rotate(-14 170 176)" fill="{SUN}" fill-opacity=".85" stroke="none"/>'
                f'<path d="M98 194 C92 152 124 118 170 116 C214 114 250 140 248 172 C246 210 208 236 164 236 C130 236 104 222 98 194Z M248 168 l10 -4" {L}/>'
                f'<circle cx="258" cy="214" r="46" fill="{PAPER}" stroke="{INK}" stroke-width="2.2"/>'
                f'<circle cx="258" cy="214" r="38" fill="{SUN}" fill-opacity=".55" stroke="{INK}" stroke-width="1.4"/>'
                + "".join(f'<path d="M258 214 L{258 + 36 * math.cos(a / 8 * 6.2832):.1f} {214 + 36 * math.sin(a / 8 * 6.2832):.1f}" stroke="{INK}" stroke-width="1.3" opacity=".6"/>' for a in range(8))
                + f'<circle cx="258" cy="214" r="5" fill="{PAPER}" stroke="{INK}" stroke-width="1.2"/>'
                f'<path d="M150 118 C150 96 164 80 184 72" {L}/>'
                f'<path d="M176 78 c10 -24 34 -34 56 -30 c-8 22 -30 34 -54 32" fill="{SAGE}" fill-opacity=".85" stroke="{INK}" stroke-width="2"/>'
                f'<path d="M184 76 c14 -10 28 -18 44 -24" {T}/>')
    if motif == "wheat":
        def ear(x, y, ang):
            s = f'<g transform="rotate({ang} {x} {y})"><path d="M{x} {y} V{y - 150}" {L}/>'
            for i in range(6):
                yy = y - 70 - i * 15
                s += (f'<path d="M{x} {yy} c-14 -4 -20 -16 -18 -28 c12 4 18 14 18 26Z" fill="{SUN}" fill-opacity=".75" stroke="{INK}" stroke-width="1.6"/>'
                      f'<path d="M{x} {yy} c14 -4 20 -16 18 -28 c-12 4 -18 14 -18 26Z" fill="{SUN}" fill-opacity=".55" stroke="{INK}" stroke-width="1.6"/>')
            s += f'<path d="M{x} {y - 158} l0 -22" {T}/></g>'
            return s
        return (ear(200, 262, 0) + ear(186, 262, -18) + ear(216, 262, 16)
                + f'<path d="M150 262 Q200 252 250 262" {L}/><path d="M176 246 q24 -10 48 0" stroke="{CLAY}" stroke-width="6" fill="none" stroke-linecap="round"/>')
    # leaf (枝)
    leaves = ""
    for i, (t, side) in enumerate([(0.2, 1), (0.32, -1), (0.46, 1), (0.6, -1), (0.74, 1), (0.86, -1)]):
        x, y = 110 + 200 * t, 236 - 160 * t + 30 * (t * t)
        a = -40 * side - 20
        fill = SAGE if i % 2 else MOSS
        leaves += (f'<g transform="translate({x:.1f} {y:.1f}) rotate({a})"><path d="M0 0 c10 -26 34 -40 60 -38 c-6 26 -32 42 -60 38Z" fill="{fill}" fill-opacity=".7" stroke="{INK}" stroke-width="1.8"/>'
                   f'<path d="M4 -4 c16 -12 32 -22 50 -30" {T}/></g>')
    return f'<path d="M100 250 C160 200 240 140 320 96" {L}/>' + leaves + f'<circle cx="324" cy="92" r="6" fill="{CLAY}"/>'


def art(motif, seed, w=400, h=300, word="", frame=True, uid="a"):
    """額装した1枚の絵: 紙の地、太陽(または月)、アーチ、線画、ことばのラベル。"""
    r = _rng(seed)
    sun_x, sun_y = 120 + r[0] * 160, 70 + r[1] * 40
    tint = [SAGE, SUN, "#D9B8A3", "#C9CDB8"][int(r[2] * 4)]
    gid = f"g{uid}{hashlib.md5(seed.encode()).hexdigest()[:5]}"
    grain = (f'<filter id="{gid}n"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="{int(r[3] * 90)}"/>'
             f'<feColorMatrix values="0 0 0 0 .14 0 0 0 0 .15 0 0 0 0 .12 0 0 0 .09 0"/></filter>')
    bg = (f'<rect width="400" height="300" fill="{PAPER2}"/>'
          f'<path d="M70 300 V150 a130 130 0 0 1 260 0 V300Z" fill="{tint}" fill-opacity=".35"/>'
          f'<circle cx="{sun_x:.0f}" cy="{sun_y:.0f}" r="{26 + r[4] * 14:.0f}" fill="{CLAY if r[5] > .5 else SUN}" fill-opacity=".8"/>')
    label = ""
    if word:
        lw = 20 + 17 * len(word)
        label = (f'<g transform="translate({200 - lw / 2:.0f} 250)"><rect width="{lw}" height="34" rx="17" fill="{PAPER}" stroke="{INK}" stroke-width="1.6"/>'
                 f'<text x="{lw / 2}" y="23" text-anchor="middle" font-family="\'Shippori Mincho B1\',serif" font-size="16" font-weight="700" fill="{INK}">{esc(word)}</text></g>')
    return (f'<svg viewBox="0 0 400 300" width="{w}" height="{h}" xmlns="http://www.w3.org/2000/svg" role="img" aria-hidden="true" preserveAspectRatio="xMidYMid slice">'
            f'<defs>{grain}</defs>{bg}{drawing(motif)}<rect width="400" height="300" filter="url(#{gid}n)" opacity=".9"/>{label}</svg>')


def hero_art():
    """トップの大きな絵: アーチの窓の中に、枝と麦と太陽。"""
    L = f'fill="none" stroke="{INK}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"'
    T = f'fill="none" stroke="{INK}" stroke-width="1.4" stroke-linecap="round" opacity=".5"'
    leaves = ""
    pts = [(250, 430, -60, MOSS), (238, 380, 200, SAGE), (262, 330, -40, SAGE), (240, 282, 210, MOSS), (268, 236, -30, MOSS), (246, 196, 220, SAGE), (270, 156, -20, SAGE)]
    for i, (x, y, a, c) in enumerate(pts):
        leaves += (f'<g class="lf" style="--d:{i * 0.12:.2f}s" transform="translate({x} {y}) rotate({a})"><path d="M0 0 c14 -34 46 -54 82 -52 c-8 36 -44 58 -82 52Z" fill="{c}" fill-opacity=".78" stroke="{INK}" stroke-width="2"/>'
                   f'<path d="M6 -6 c20 -16 42 -30 66 -40" {T}/></g>')
    wheat = ""
    for i in range(7):
        yy = 420 - i * 22
        wheat += (f'<path d="M126 {yy} c-16 -4 -24 -18 -22 -32 c14 4 22 16 22 30Z" fill="{SUN}" fill-opacity=".8" stroke="{INK}" stroke-width="1.6"/>'
                  f'<path d="M126 {yy} c16 -4 24 -18 22 -32 c-14 4 -22 16 -22 30Z" fill="{SUN}" fill-opacity=".6" stroke="{INK}" stroke-width="1.6"/>')
    return f"""<svg viewBox="0 0 400 560" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
<defs><clipPath id="harch"><path d="M20 560 V200 a180 180 0 0 1 360 0 V560Z"/></clipPath>
<filter id="hgr"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="7"/><feColorMatrix values="0 0 0 0 .14 0 0 0 0 .15 0 0 0 0 .12 0 0 0 .1 0"/></filter></defs>
<g clip-path="url(#harch)">
<rect width="400" height="560" fill="{PAPER2}"/>
<rect y="380" width="400" height="180" fill="{SAGE}" fill-opacity=".45"/>
<circle class="hsun" cx="290" cy="150" r="62" fill="{CLAY}" fill-opacity=".88"/>
<path d="M0 392 Q120 370 220 388 T400 380" fill="none" stroke="{INK}" stroke-width="1.6" opacity=".5"/>
<path d="M0 440 Q140 420 260 440 T400 436" fill="none" stroke="{INK}" stroke-width="1.2" opacity=".35"/>
<g class="hstem"><path d="M250 560 C252 460 248 300 278 120" {L}/>{leaves}</g>
<g class="hwheat"><path d="M126 560 V250" {L}/>{wheat}<path d="M126 262 v-26" {T}/></g>
<g><path d="M330 560 C330 500 336 470 350 440" {L}/><circle cx="352" cy="432" r="12" fill="{PAPER}" stroke="{INK}" stroke-width="2"/><circle cx="352" cy="432" r="4" fill="{SUN}"/></g>
<rect width="400" height="560" filter="url(#hgr)"/>
</g>
<path d="M20 560 V200 a180 180 0 0 1 360 0 V560" fill="none" stroke="{INK}" stroke-width="2"/>
</svg>"""


def leaf_mark(size=22):
    return (f'<svg class="nt-mark" viewBox="0 0 24 24" width="{size}" height="{size}" aria-hidden="true">'
            f'<path d="M4 20C6 10 12 5 21 4c-1 9-6 15-16 16Z" fill="{SAGE}" stroke="{INK}" stroke-width="1.6" stroke-linejoin="round"/>'
            f'<path d="M4 20 15 9" stroke="{INK}" stroke-width="1.4" stroke-linecap="round"/></svg>')


# ---------- 記事を読む ----------
def load(root):
    posts = []
    d = os.path.join(root, "content", "natural")
    if not os.path.isdir(d):
        return posts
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
        meta["motif"] = meta.get("motif") if meta.get("motif") in MOTIFS else THEME_MOTIF[meta["theme"]]
        meta["sources"] = meta.get("sources") or []
        body = markdown.markdown(m.group(2), extensions=["extra", "toc", "sane_lists"])
        text = re.sub(r"<[^>]+>", "", body)
        meta["_min"] = max(1, round(len(re.sub(r"\s", "", text)) / 500))
        meta["_toc"] = [(i, re.sub(r"<[^>]+>", "", t)) for i, t in re.findall(r'<h2 id="([^"]+)">(.*?)</h2>', body)]
        n = [0]

        def num(mm):
            n[0] += 1
            return f'<h2 id="{mm.group(1)}"><span class="h-no">{n[0]:02d}</span>{mm.group(2)}</h2>'
        body = re.sub(r'<h2 id="([^"]+)">(.*?)</h2>', num, body)
        body = re.sub(r"<table>", '<div class="tbl"><table>', body).replace("</table>", "</table></div>")
        meta["_html"] = body
        posts.append(meta)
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


class Site:
    def __init__(self, root, site, apps, css_v):
        self.root, self.site, self.apps, self.css_v = root, site, apps, css_v

    def head_nav(self, cur=""):
        links = "".join(f'<a href="{BASE}theme/{k}/"' + (' aria-current="page"' if cur == k else "") + f'><i style="background:{v[3]}"></i>{v[1]}</a>' for k, v in THEMES.items())
        return f"""<header class="nt-head"><div class="nt-w nt-head-in">
  <a class="nt-logo" href="{BASE}" aria-label="{NAME} トップへ">{leaf_mark(22)}<span class="nt-logo-m">Myon</span><span class="nt-logo-n">Natural</span></a>
  <nav class="nt-nav" id="nt-nav" aria-label="Myon Natural のメニュー"><a href="{BASE}#stories">読みもの</a>{links}<a href="{BASE}#policy">編集の約束</a><a class="nt-nav-myon" href="/">Myon トップへ <span aria-hidden="true">↗</span></a></nav>
  <button type="button" class="nt-menu-btn" aria-expanded="false" aria-controls="nt-nav"><span aria-hidden="true"><i></i><i></i></span>Menu</button>
</div><div class="nt-bar" aria-hidden="true"><i></i></div></header>"""

    def foot(self):
        themes = "".join(f'<li><a href="{BASE}theme/{k}/">{v[1]} <em>{v[0]}</em></a></li>' for k, v in THEMES.items())
        return f"""<footer class="nt-foot"><div class="nt-w">
  <div class="nt-foot-grid">
    <div class="nt-foot-about">
      <a class="nt-logo" href="{BASE}">{leaf_mark(26)}<span class="nt-logo-m">Myon</span><span class="nt-logo-n">Natural</span></a>
      <p>{esc(TAG)}</p>
      <p class="nt-small">Myon Natural は、ふしぎの知識マガジン <a href="/">Myon ミュオン</a> の中の一角です。記事は暮らしの工夫や選び方の紹介で、食品や化粧品の効き目を約束するものではありません。体や肌の不安は、医師や薬剤師などの専門家にご相談ください。</p>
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
<link rel="preload" as="style" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;1,400;1,500&family=Shippori+Mincho+B1:wght@500;700;800&display=swap" onload="this.onload=null;this.rel='stylesheet'">
<noscript><link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;1,400;1,500&family=Shippori+Mincho+B1:wght@500;700;800&display=swap" rel="stylesheet"></noscript>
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
        return (f'<article class="nt-card{" big" if big else ""} rv" style="--d:{(i % 3) * 0.08:.2f}s"><a href="{BASE}{esc(p["slug"])}/">'
                f'<span class="nt-card-art">{art(p["motif"], p["slug"], word=p.get("cover", ""), uid="c" + str(i))}</span>'
                f'<span class="nt-card-meta"><span class="nt-theme"><i style="background:{th[3]}"></i>{th[1]}</span><time datetime="{p["date"]}">{fmt_date(p["date"])}</time></span>'
                f'<span class="nt-card-t">{esc(p["title"])}</span>'
                + (f'<span class="nt-card-d">{esc(p["description"])}</span>' if big else "") +
                f'<span class="nt-card-more">読む <span aria-hidden="true">→</span></span></a></article>')

    def promises(self):
        items = [("01", "効き目を、言い切らない", "食品や化粧品について「体に効く」「治る」とは書きません。紹介するのは、暮らしの工夫と選び方です。"),
                 ("02", "表示と資料で、確かめる", "決まりや数字は、省庁や自治体などの資料で確かめてから書きます。読んだ資料は記事の最後に載せています。"),
                 ("03", "完ぺきを、目指さない", "全部をそろえなくて大丈夫。ひとつ置きかえるところから、続けられる選び方を大切にします。")]
        li = "".join(f'<li class="rv" style="--d:{k * 0.1:.1f}s"><span class="nt-pr-no">{n}</span><h3>{esc(t)}</h3><p>{esc(d)}</p></li>' for k, (n, t, d) in enumerate(items))
        return f'<section class="nt-sec nt-policy" id="policy"><div class="nt-w"><div class="nt-sec-h rv"><p class="nt-k">Our promise</p><h2>編集の約束</h2></div><ol class="nt-promise">{li}</ol></div></section>'

    def near_apps(self):
        items = ""
        for k in NEAR_APPS:
            a = self.apps.get(k)
            if not a:
                continue
            items += f'<li><a href="{esc(a["url"])}"><span class="nt-app-en">{esc(a.get("en", ""))}</span><span class="nt-app-n">{esc(a["name"])}</span><span class="nt-app-go" aria-hidden="true">↗</span></a></li>'
        return (f'<section class="nt-sec nt-apps"><div class="nt-w nt-apps-grid"><div class="nt-sec-h rv"><p class="nt-k">From Myon</p><h2>Myon のアプリで、もう少し</h2>'
                f'<p>発酵食や植物、菜食のことを、図鑑でたどれる無料のアプリです。</p></div><ul class="nt-app-list rv">{items}</ul></div></section>')

    # ---------- ページ ----------
    def index(self, posts):
        first = posts[0] if posts else None
        rest = posts[1:]
        theme_cards = ""
        for i, (k, v) in enumerate(THEMES.items()):
            n = sum(1 for p in posts if p["theme"] == k)
            theme_cards += (f'<a class="nt-th rv" style="--d:{i * 0.1:.1f}s;--c:{v[3]}" href="{BASE}theme/{k}/">'
                            f'<span class="nt-th-art">{art(THEME_MOTIF[k], "theme-" + k, uid="t" + k)}</span>'
                            f'<span class="nt-th-en">{v[0]}</span><span class="nt-th-ja">{v[1]}<b>{n}本</b></span><span class="nt-th-d">{esc(v[2])}</span></a>')
        latest = ""
        if first:
            latest = (f'<div class="nt-lead-story">{self.card(first, big=True)}</div>'
                      + (f'<div class="nt-grid">{"".join(self.card(p, i=i) for i, p in enumerate(rest))}</div>' if rest else ""))
        else:
            latest = '<p class="nt-empty">最初の記事を準備中です。</p>'
        season = datetime.now(JST)
        body = f"""<section class="nt-hero"><div class="nt-w nt-hero-grid">
  <div class="nt-hero-text">
    <p class="nt-k nt-hero-k"><span>Vol.01</span> Winter {season.year} — Natural &amp; Organic</p>
    <h1>{''.join(f'<span class="nt-l" style="--d:{i * 0.12:.2f}s">{esc(x)}</span>' for i, x in enumerate(CATCH))}</h1>
    <p class="nt-hero-sub">ナチュラルとオーガニックを、<br class="nt-br">表示と事実から、やさしく。</p>
    <p class="nt-hero-p">「オーガニック」「無添加」「天然由来」。やさしそうな言葉の裏にある決まりを知ると、自分の物差しで選べるようになります。Myon Natural は、食卓と住まい、素肌のまわりの「選ぶ」を手伝う読みものです。</p>
    <p class="nt-hero-cta"><a class="nt-btn" href="#stories">読みものへ <span aria-hidden="true">↓</span></a><a class="nt-link" href="#policy">編集の約束</a></p>
  </div>
  <div class="nt-hero-art">{hero_art()}<p class="nt-ring" aria-hidden="true"><svg viewBox="0 0 120 120"><defs><path id="ntring" d="M60 60m-46 0a46 46 0 1 1 92 0a46 46 0 1 1-92 0"/></defs><text><textPath href="#ntring">ORGANIC · NATURAL · SEASONAL · SIMPLE · </textPath></text></svg>{leaf_mark(30)}</p></div>
</div>
<p class="nt-vert" aria-hidden="true">土と光のくらし手帖</p>
</section>

<div class="nt-marq" aria-hidden="true"><div class="nt-marq-in"><span>有機JAS ・ 原材料名 ・ 全成分表示 ・ 旬 ・ 手入れ ・ 重曹 ・ クエン酸 ・ 認証マーク ・ 食卓 ・ 住まい ・ 素肌 ・ </span><span>有機JAS ・ 原材料名 ・ 全成分表示 ・ 旬 ・ 手入れ ・ 重曹 ・ クエン酸 ・ 認証マーク ・ 食卓 ・ 住まい ・ 素肌 ・ </span></div></div>

<section class="nt-sec" id="stories"><div class="nt-w">
  <div class="nt-sec-h rv"><p class="nt-k">Stories</p><h2>読みもの</h2><p>{len(posts)}本の記事。新しい順に並んでいます。</p></div>
  {latest}
</div></section>

<section class="nt-sec nt-themes"><div class="nt-w">
  <div class="nt-sec-h rv"><p class="nt-k">Themes</p><h2>暮らしの場所から読む</h2></div>
  <div class="nt-th-grid">{theme_cards}</div>
</div></section>

{self.promises()}
{self.near_apps()}"""
        ld = [{"@context": "https://schema.org", "@type": "CollectionPage", "name": NAME, "url": self.site["url"] + BASE, "description": TAG,
               "isPartOf": {"@type": "WebSite", "name": self.site["name"], "url": self.site["url"] + "/"}},
              {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
                  {"@type": "ListItem", "position": 1, "name": self.site["name"], "item": self.site["url"] + "/"},
                  {"@type": "ListItem", "position": 2, "name": NAME, "item": self.site["url"] + BASE}]}]
        return self.page(NAME, body, "ナチュラル・オーガニックの読みもの。有機JASマーク、無添加表示、オーガニックコスメの成分表示、重曹やクエン酸の使い分けなど、食卓・住まい・素肌の「選ぶ」を、表示と事実からやさしく案内します。", BASE, ld=ld)

    def theme(self, k, posts):
        v = THEMES[k]
        ps = [p for p in posts if p["theme"] == k]
        if ps:
            grid = (f'<div class="nt-sec-h"><p class="nt-k">Stories</p><h2>{v[1]}の読みもの</h2><p>{len(ps)}本の記事。{"新しい順に並んでいます。" if len(ps) > 1 else "これから少しずつ増えていきます。"}</p></div>'
                    f'<div class="nt-lead-story">{self.card(ps[0], big=True)}</div>'
                    + (f'<div class="nt-grid">{"".join(self.card(p, i=i) for i, p in enumerate(ps[1:]))}</div>' if ps[1:] else ""))
        else:
            grid = '<p class="nt-empty">このテーマの記事を準備中です。</p>'
        head_m = next((m for m in THEME_ALT[k] if not ps or m != ps[0]["motif"]), THEME_MOTIF[k])
        others = "".join(f'<a href="{BASE}theme/{kk}/"><i style="background:{vv[3]}"></i>{vv[1]}</a>' for kk, vv in THEMES.items() if kk != k)
        body = f"""<section class="nt-page-h" style="--c:{v[3]}"><div class="nt-w nt-page-h-in">
  <div><p class="nt-crumb"><a href="{BASE}">{NAME}</a> / テーマ</p><p class="nt-k">{v[0]}</p><h1>{v[1]}</h1><p class="nt-page-lead">{esc(v[2])}</p><p class="nt-other">ほかのテーマ {others}</p></div>
  <div class="nt-page-art">{art(head_m, "theme-" + k, uid="h" + k)}</div>
</div></section>
<section class="nt-sec"><div class="nt-w">{grid}</div></section>"""
        ld = [{"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": self.site["name"], "item": self.site["url"] + "/"},
            {"@type": "ListItem", "position": 2, "name": NAME, "item": self.site["url"] + BASE},
            {"@type": "ListItem", "position": 3, "name": v[1], "item": f"{self.site['url']}{BASE}theme/{k}/"}]}]
        return self.page(f"{v[1]}({v[0]})", body, f"{NAME}の「{v[1]}」の記事一覧。{v[2]}", f"{BASE}theme/{k}/", cur=k, ld=ld)

    def post(self, p, posts):
        th = THEMES[p["theme"]]
        body_html = place_products(p, self.site["aff"])
        toc = "".join(f'<li><a href="#{esc(i)}"><span>{n + 1:02d}</span>{esc(t)}</a></li>' for n, (i, t) in enumerate(p["_toc"]))
        srcs = "".join(f'<li><a href="{esc(s["url"])}" rel="noopener" target="_blank">{esc(s["name"])}</a></li>' for s in p["sources"] if s.get("url"))
        same = [q for q in posts if q is not p and q["theme"] == p["theme"]]
        rel = (same + [q for q in posts if q is not p and q not in same])[:3]
        rel_html = f'<div class="nt-grid">{"".join(self.card(q, i=i) for i, q in enumerate(rel))}</div>' if rel else ""
        path = f"{BASE}{p['slug']}/"
        body = f"""<article class="nt-post">
<header class="nt-post-h"><div class="nt-w nt-post-h-in">
  <div class="nt-post-h-text">
    <p class="nt-crumb"><a href="{BASE}">{NAME}</a> / <a href="{BASE}theme/{p['theme']}/">{th[1]}</a></p>
    <p class="nt-theme"><i style="background:{th[3]}"></i>{th[0]}</p>
    <h1>{esc(p['title'])}</h1>
    {f'<p class="nt-post-lead">{esc(p["lead"])}</p>' if p.get("lead") else ''}
    <p class="nt-post-meta"><time datetime="{p['date']}">{fmt_date(p['date'])}</time><span>約{p['_min']}分で読めます</span><span>{esc(self.site['author'])}</span></p>
  </div>
  <div class="nt-post-art">{art(p['motif'], p['slug'], word=p.get('cover', ''), uid='p')}</div>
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
