"""Myon Natural (/natural/): ミュオンの中の、ナチュラル・オーガニック専門の一角。

build.py の build() から natural.build(...) を呼ぶ。
- 記事: content/natural/YYYY-MM-DD-slug.md (front matter は NATURAL.md を参照)
- 出力: natural/index.html, natural/<slug>/, natural/theme/<key>/, natural/list/(さがす), natural/figures/(図解と比較表の一覧), natural/search.json, natural/feed.xml
- 見た目は「ボタニカル・マガジン」(古い植物学の本の図版、図鑑、手書きの書きこみ)に、
  ナチュラル・ミニマル(生成り、深緑、木、自然光)を混ぜたもの。
- 記事ごとの図版は natural_botany.py(植物)と natural_things.py(暮らしの品)、図解と比較表は natural_fig.py。どちらも自前の SVG / HTML。
- 要点・目次・検索・表の組み替えなど、Myon Travel と共通の部品は side.py(動き assets/side.js、骨組み assets/side.css)。
- CSS は assets/side.css と assets/natural.css だけを読み、Myon の style.css は読まない(クラス名の衝突を避けるため)。
- 方針: 暮らしの工夫と選び方が中心。食品・化粧品などで「体に効く」「治る」と言い切らない(薬機法・景品表示法)。事実は公的な資料で確かめる。
"""
import hashlib, html, json, math, os, re, shutil
from datetime import datetime, timezone, timedelta
from urllib.parse import quote

import markdown, yaml

import natural_botany as NB
import natural_things as NT
NB.add(NT.THINGS, NT.PLAIN)
import natural_fig as NF
import phrase
import side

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
# 話題: キー → (名前, テーマ, 題名・cover に当てる言葉)。上から順に、当たったものを付ける(1本に2つまで)。
# 記事の front matter に topics: [warm] のように書けば、それを優先する。足すときはここに1行ふやすだけで、トップ・一覧・検索に出る
TOPICS = {
    "newyear": ("年末年始の食べもの", "table", "年越しそば|黒豆|かまぼこ|餅|おせち|数の子|雑煮|屠蘇"),
    "season": ("調味料とだし", "table", "みそ|みりん|しょうゆ|醤油|はちみつ|かつお節|削りぶし|だし|酢の|塩の|砂糖|ごま"),
    "drink": ("お茶とお酒", "table", "茶|日本酒|甘酒|コーヒー|ワイン|ジュース"),
    "fresh": ("野菜とくだもの", "table", "みかん|りんご|いちご|野菜|いも|大根|くだもの|米の|きのこ|卵"),
    "organic": ("有機・無添加の表示", "table", "有機|無添加|オーガニック"),
    "warm": ("冬じたくと暖房", "home", "電気毛布|カイロ|湯たんぽ|灯油|加湿器|水道管|結露|ストーブ|こたつ"),
    "clean": ("掃除と洗剤", "home", "重曹|洗剤|まぜるな|カビ|漂白|クエン酸|掃除"),
    "tool": ("台所と日用品", "home", "ラップ|乾電池|漆器|重箱|ゴム手袋|スポンジ|鍋|まな板|ろうそく|線香"),
    "cloth": ("衣類と布", "skin", "コットン|ウール|セーター|ダウン|タオル|洗濯表示|静電気|ニット|毛布|手袋の素材"),
    "cosme": ("化粧品とマスク", "skin", "コスメ|化粧品|医薬部外品|マスク|入浴剤|日焼け止め|リップ|ハンドクリーム"),
}


def topics_of(p):
    if p.get("topics"):
        bad = [x for x in p["topics"] if x not in TOPICS]
        if bad:
            raise SystemExit(f"natural: topics は {', '.join(TOPICS)} から選んでください(いまは {bad})")
        return list(p["topics"])[:2]
    t = p["title"].split("|")[0] + " " + str(p.get("cover") or "")
    hit = [k for k, v in TOPICS.items() if re.search(v[2], t)]
    return ([k for k in hit if TOPICS[k][1] == p["theme"] or k == "organic"] or hit)[:2]


# 記事の最後に出す Myon のアプリ(本体の APPS のキー)
NEAR_APPS = ["hakko", "herb", "vegan", "shojin"]

PAPER, PAPER2, INK, MOSS, SAGE, CLAY, SUN, WOOD = "#F4EFE3", "#EAE2CF", "#23281F", "#2F4A37", "#A3B48C", "#B5653E", "#E0B65A", "#8C6A4A"


def art(motif, seed, w=400, h=300, word="", frame=True, uid="a", caption=True, inset=False, ref=None):
    """図版1枚(植物画)。motif は植物のキー(前の絵の名前も使える)。build.py の Myon トップからも呼ぶ。
    ref に同じページの NB.plate_id() を渡すと、植物の絵をそちらから使い回す。"""
    return NB.plate(motif, seed, w, h, word=word, uid=uid, caption=caption, frame=frame, inset=inset, ref=ref)


CARDS = 7  # トップと章のページに、植物画つきで並べる数。ここから先は文字だけの一覧にする(ページを重くしない)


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
        # 図版: plant があればそれ、なければ題名の話題に合う絵を、最近の記事と重ならないように選ぶ(合う絵がなければ、札に cover の言葉が入る入れものの絵)
        NB.WORDS[meta["slug"]] = str(meta.get("cover") or "")[:8]
        pl = meta.get("plant")
        if pl and pl not in PLANTS:
            raise SystemExit(f"natural/{fn}: plant は {', '.join(PLANTS)} のどれかにしてください(いまは {pl})")
        if not pl:
            pl = NB.pick(meta["theme"], meta["slug"], recent[-24:], f'{meta.get("cover") or ""} {meta["title"]}')
        elif pl in recent[-24:]:
            print(f"natural/{fn}: 注意: 図版 {pl} は、最近の記事と同じです。NATURAL.md の一覧から別の絵を選ぶか、plant の行を消してください")
        meta["plant"] = meta["motif"] = pl
        recent.append(pl)
        meta["sources"] = meta.get("sources") or []
        meta["figures"] = meta.get("figures") or []
        body = side.tidy(markdown.markdown(m.group(2), extensions=["extra", "toc", "sane_lists"]))
        meta["_html0"] = re.sub(r"<p>\s*\{\{.*?\}\}\s*</p>", "", body)      # 図や商品を入れる前の本文(要点・検索に使う)
        meta["_points"] = side.points_of(meta["_html0"])
        meta["_topics"] = topics_of(meta)
        body = side.tail(side.calm(side.tables(side.heads(body))))
        if not meta["figures"] and "<table" not in body:
            raise SystemExit(f"natural/{fn}: 図解か比較表(figures)を1つ以上入れてください(NATURAL.md の「図解と比較表」)")
        body = NF.place(body, meta["figures"], fn)
        text = re.sub(r"<[^>]+>", "", m.group(2))
        meta["_min"] = max(1, round(len(re.sub(r"\s", "", text)) / 500))
        meta["_figs"] = [(int(a), b, html.unescape(re.sub(r"<[^>]+>", "", t)), k) for k, a, b, t in re.findall(r'<figure class="nf nf-k-(\w+)[^"]*" id="fig-(\d+)"[^>]*>.*?<span class="nf-kind">(.*?)</span><span class="nf-t">(.*?)</span></figcaption>', body, re.S)]
        meta["_short"] = {int(a): html.unescape(s) for a, s in re.findall(r'id="fig-(\d+)" data-s="([^"]*)"', body)}      # 「すぐ見る」に出す短い名前(figures の short:)
        meta["_ftx"] = {int(a): re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", x))[:420] for a, x in re.findall(r'<figure class="nf [^>]*id="fig-(\d+)"[^>]*>(.*?)</figure>', body, re.S)}
        meta["_toc"] = [(i, re.sub(r"<[^>]+>", "", t)) for i, t in re.findall(r'<h2 id="([^"]+)">(.*?)</h2>', body)]
        n = [0]

        def num(mm):
            n[0] += 1
            return f'<h2 id="{mm.group(1)}"><span class="h-no">{n[0]:02d}</span><span class="h-t jp">{phrase.jp_html(mm.group(2))}</span></h2>'
        body = re.sub(r'<h2 id="([^"]+)">(.*?)</h2>', num, body)
        meta["_tbls"] = []      # 本文のおもな表(3列以上か、5行以上)。図と同じように、すぐ見られるようにする

        def tid(mm):
            t, k = mm.group(0), mm.start()
            if t.count("<tr>") < 6 and "tb-2" in t[:60] or t.count("<tr>") < 4:
                return t
            hd = re.findall(r"<h([23])[^>]*>(.*?)</h\1>", mm.string[:k], re.S)
            nm = html.unescape(re.sub(r"^\d+\s*", "", side.strip(re.sub(r'<span class="h-no">.*?</span>', "", hd[-1][1])))).replace("\xa0", " ").strip() if hd else "表"
            meta["_tbls"].append((f"tbl-{len(meta['_tbls']) + 1}", nm))
            return t.replace("<div ", f'<div id="{meta["_tbls"][-1][0]}" ', 1)
        body = re.sub(r'<div class="tbl .*?</table></div>', tid, body, flags=re.S)
        meta["_html"] = body
        meta["_nfig"] = len(meta["figures"]) + body.count('<div class="tbl ')
        posts.append(meta)
    for i, p in enumerate(sorted(posts, key=lambda p: (p["date"], p["slug"]))):
        p["_no"] = NB.NUMS[p["slug"]] = i + 1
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
        return product(prods[n], len(used) - 1, aff)      # 番号は、出てくる順
    body = re.sub(r"<p>\s*\{\{\s*product\s+(\d+)\s*\}\}\s*</p>", sub, body)
    rest = "".join(product(prods[n], len(used) + i, aff) for i, n in enumerate(n for n in range(len(prods)) if n not in used))
    if rest:
        k = body.rfind("<h2")
        body = body[:k] + rest + body[k:] if k > 0 else body + rest
    return side.no_marks(body, p["slug"])


# ---------- ページの枠 ----------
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


FIG_JA = {"tbl": "一覧表", "compare": "比較表", "label": "ラベルの読み方", "order": "並び順", "scale": "目盛り", "steps": "手順"}
_ic = lambda d: f'<svg viewBox="0 0 44 44" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">{d}</svg>'
FIG_IC = {
    "tbl": _ic('<path d="M6 9h32v26H6zM6 17h32M6 26h32M15 9v26"/>'),
    "compare": _ic('<path d="M6 9h32v26H6zM6 17h32M17 9v26M28 9v26"/><path d="M9 13h5M20 13h5M31 13h4" stroke-width="2.4"/>'),
    "label": _ic('<path d="M8 6h28v32H8zM8 14h28M8 22h28M8 30h28M18 6v32"/><circle cx="34" cy="26" r="5.5" fill="#FBF8F0"/><path d="M34 24v4"/>'),
    "order": _ic('<path d="M8 10h28M8 18h21M8 26h14M8 34h8" stroke-width="4"/>'),
    "scale": _ic('<path d="M5 26h34M5 22v8M13.500 24v4M22 22v8M30.500 24v4M39 22v8"/><circle cx="15" cy="14" r="3.500"/><circle cx="31" cy="14" r="3.500"/>'),
    "steps": _ic('<path d="M10 10v24" stroke-dasharray="2 4"/><circle cx="10" cy="9" r="4"/><circle cx="10" cy="22" r="4"/><circle cx="10" cy="35" r="4"/><path d="M19 9h17M19 22h17M19 35h12"/>'),
}


class Site:
    def __init__(self, root, site, apps, css_v):
        self.root, self.site, self.apps, self.css_v = root, site, apps, css_v
        self.posts = []

    def head_nav(self, cur="", chap=""):
        on = lambda k: ' aria-current="page"' if cur == k else ""
        links = "".join(f'<a href="{BASE}theme/{k}/"{on(k)}><i style="background:{v[3]}"></i>{v[1]}</a>' for k, v in THEMES.items())
        now = datetime.now(JST)
        ja, en = season_label(now)
        return f"""<div class="nt-mast" aria-hidden="true"><div class="nt-w"><span>{en} {now.year}</span><span class="nt-mast-c">暮らしの図譜 <em>— a botanical magazine</em></span><span>Myon Natural</span></div></div>
<header class="nt-head"><div class="nt-w nt-head-in">
  <a class="nt-logo" href="{BASE}" aria-label="{NAME} トップへ">{leaf_mark(26)}<span class="nt-logo-m">Myon</span><span class="nt-logo-n">Natural</span></a>
  <nav class="nt-nav" id="nt-nav" aria-label="Myon Natural のメニュー"><a href="{BASE}"{on("top")} class="nt-nav-top">トップ</a>{links}<a href="{BASE}figures/"{on("figures")}>図解と比較表</a><a href="{BASE}list/"{on("list")}>すべての記事</a><a href="{BASE}list/?mine=saved" class="nt-nav-top sd-mylink sd-mypc">とっておいた記事<small></small></a><a class="nt-nav-myon" href="/">Myon トップへ <span aria-hidden="true">↗</span></a></nav>
  <a class="sd-go nt-go" href="{BASE}list/#q">{side.ICON}<span>さがす</span></a>
  <button type="button" class="nt-menu-btn" aria-expanded="false" aria-controls="nt-nav"><span aria-hidden="true"><i></i><i></i></span>メニュー</button>
</div>{chap}<div class="nt-bar" aria-hidden="true"><i></i></div></header>"""

    def foot(self):
        themes = "".join(f'<li><a href="{BASE}theme/{k}/">{v[1]}</a></li>' for k, v in THEMES.items())
        return f"""<footer class="nt-foot">
<div class="nt-grain" aria-hidden="true"></div>
<div class="nt-w">
  <div class="nt-foot-grid">
    <div class="nt-foot-about">
      <a class="nt-logo" href="{BASE}">{leaf_mark(28)}<span class="nt-logo-m">Myon</span><span class="nt-logo-n">Natural</span></a>
      <p>{esc(TAG)}</p>
      <p class="nt-small">Myon Natural は、ふしぎの知識マガジン <a href="/">Myon ミュオン</a> の中の一角です。記事は暮らしの工夫や選び方の紹介で、食品や化粧品の効き目を約束するものではありません。体や肌の不安は、医師や薬剤師などの専門家にご相談ください。絵と図はすべて Myon Natural が描いたものです。</p>
    </div>
    <div><p class="nt-foot-h">さがす</p><ul>{themes}<li><a href="{BASE}list/">すべての記事</a></li><li><a class="sd-mylink" href="{BASE}list/?mine=saved">とっておいた記事<small></small></a></li><li><a href="{BASE}figures/">図解と比較表</a></li><li><a href="{BASE}#herbarium">暮らしの図譜</a></li><li><a href="{BASE}#policy">編集の約束</a></li></ul></div>
    <div><p class="nt-foot-h">Myon</p><ul><li><a href="/">Myon トップ</a></li><li><a href="/apps/">{len(self.apps)}の無料アプリ</a></li><li><a href="/travel/">Myon Travel</a></li><li><a href="/follow/">新着を受け取る</a></li><li><a href="/privacy/">プライバシーポリシー</a></li><li><a href="{BASE}feed.xml">RSS(Natural)</a></li></ul></div>
  </div>
  <p class="nt-foot-word" aria-hidden="true">Natural</p>
  <p class="nt-copy">&copy; {datetime.now(JST).year} Myon ミュオン — grown slowly, chosen gently.</p>
</div></footer>"""

    def page(self, title, body, desc, path, cur="", og_type="website", ld=None, chap=""):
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
{side.HEAD_JS}
{side.css(self.root)}
<link rel="stylesheet" href="/assets/natural.css?v={self.css_v}">
{lds}</head>
<body class="nt" data-side="natural" data-base="{BASE}">
<a class="nt-skip" href="#nt-main">本文へ移動</a>
{self.head_nav(cur, chap)}
<main id="nt-main">
{body}
</main>
{self.foot()}
{side.script(self.root)}
</body>
</html>
"""

    # ---------- 部品 ----------
    def meta_line(self, p, time=True):
        th = THEMES[p["theme"]]
        return (f'<span class="nt-card-meta sd-m"><span class="nt-theme"><i style="background:{th[3]}"></i>{th[1]}</span>'
                f'<time datetime="{p["date"]}">{fmt_date(p["date"])}</time><span>約{p["_min"]}分</span></span>')

    def card(self, p, big=False, i=0, why=""):
        """記事のカード。いちばん上に、何の記事かがひと目でわかる言葉(cover)を大きく置く。スマホでは絵を左に置いた横並び。"""
        pl = PLANTS[p["plant"]]
        a, b = side.split_title(p["title"])
        return (f'<article class="nt-card{" big" if big else " sd-c2"} rv" style="--d:{(i % 3) * 0.06:.2f}s" data-p="{esc(p["slug"])}"><a href="{BASE}{esc(p["slug"])}/">'
                f'<span class="nt-card-art" aria-hidden="true">{art(p["plant"], p["slug"], uid="c" + str(i) + ("b" if big else ""), inset=big)}</span>'
                f'<span class="nt-card-b">' + (f'<span class="nt-why">{esc(why)}</span>' if why else "") +
                (f'<span class="nt-card-k">{esc(p["cover"])}</span>' if p.get("cover") else "") +
                f'<span class="nt-card-t">{side.title(p["title"])}</span>'
                + (f'<span class="nt-card-d">{esc(p["description"])}</span>' if big else "")
                + self.meta_line(p)
                + f'<span class="nt-card-plant"><span class="nt-hand">図版 {pl[0]}</span><em>{esc(pl[1])}</em></span></span></a></article>')

    def pic(self, p):
        """一覧に出す小さな図版を、別のファイル(/natural/plates/<slug>.svg)に書き出す。返すのは版の番号。"""
        svg = art(p["plant"], p["slug"], uid="r", caption=False, frame=False)
        d = os.path.join(self.root, "natural", "plates")
        os.makedirs(d, exist_ok=True)
        open(os.path.join(d, p["slug"] + ".svg"), "w", encoding="utf-8").write(svg)
        return hashlib.md5(svg.encode()).hexdigest()[:6]

    def row(self, p):
        """一覧の1行(絵なし)。左に標本ラベルのような札。"""
        f = " ".join([f'theme:{p["theme"]}'] + [f"topic:{t}" for t in p["_topics"]])
        kinds = [x[3] for x in p["_figs"]]
        fig = f'<span>図表 {len(kinds)}</span>' if kinds else ""
        return (f'<li class="sd-row nt-row" data-p="{esc(p["slug"])}" data-f="{f}"><a href="{BASE}{esc(p["slug"])}/"><img class="nt-row-pic" src="{BASE}plates/{esc(p["slug"])}.svg?v={self.pic(p)}" alt="" width="104" height="78" loading="lazy" decoding="async"><span class="nt-lab jp">{phrase.jp(p.get("cover") or THEMES[p["theme"]][1])}</span>'
                f'<span class="nt-row-b">{side.title(p["title"])}{self.meta_line(p)[:-7]}{fig}</span></span></a></li>')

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
        for i, p in enumerate(posts[:limit]):
            ref = NB.plate_id(p["plant"], p["slug"], "c0b" if i == 0 else "c" + str(i - 1))
            pl = PLANTS[p["plant"]]
            ref = ref if i < CARDS else None
            cells += (f'<li class="nt-sp rv" style="--d:{(i % 4) * 0.06:.2f}s;--r:{[-1.2, .8, -.4, 1.1][i % 4]}deg"><a href="{BASE}{esc(p["slug"])}/">'
                      f'<span class="nt-sp-art">{art(p["plant"], p["slug"], uid="s" + str(i), caption=False, frame=False, ref=ref)}</span>'
                      f'<span class="nt-sp-lab"><span class="nt-sp-no">No. {p["_no"]:02d}</span><b class="nt-hand">{pl[0]}</b><em>{esc(pl[1])}</em><span class="nt-sp-t">{esc(p.get("cover") or side.split_title(p["title"])[0])}</span></span></a></li>')
        return (f'<section class="nt-sec nt-herb" id="herbarium"><div class="nt-w">'
                f'<div class="nt-sec-h rv"><p class="nt-k">Index Rerum</p><h2>暮らしの図譜</h2><p>記事ごとに、その話題の品や植物を1枚ずつ描いています。押すと記事が開きます。</p></div>'
                f'<ul class="nt-sp-grid">{cells}</ul></div></section>')

    def fig_item(self, p, f):
        n, kind, t, k = f
        w = esc(" ".join([p["title"]] + [TOPICS[x][0] for x in p["_topics"]] + ([p["_ftx"].get(n, "")] if k != "tbl" else [])))
        return (f'<li data-f="kind:{"cmp" if k in ("compare", "tbl") else "read" if k in ("label", "order") else "how"} theme:{p["theme"]}" data-w="{w}"><a href="{BASE}{esc(p["slug"])}/#{n if k == "tbl" else f"fig-{n}"}"><span class="nt-fg-ph" aria-hidden="true"><img class="nt-fg-pic" src="{BASE}plates/{esc(p["slug"])}.svg?v={self.pic(p)}" alt="" width="72" height="54" loading="lazy" decoding="async"><i>{FIG_IC[k]}</i></span>'
                f'<span class="nt-fg-b"><span class="nt-fg-k">{FIG_JA[k]}</span><b class="jp">{phrase.jp(t)}</b><span class="nt-fg-p">{esc(p.get("cover") or "")}</span></span></a></li>')

    def topic_list(self, posts, k):
        """その章の話題(記事のあるものだけ)。"""
        out = ""
        for t, v in TOPICS.items():
            n = sum(1 for p in posts if t in p["_topics"] and p["theme"] == k)
            if n:
                out += f'<li><a href="{BASE}list/?theme={k}&amp;topic={t}">{v[0]}<small>{n}</small></a></li>'
        return out

    # ---------- ページ ----------
    def finder(self, posts):
        """さがす: 検索らんと、章・話題の絞りこみ、すべての記事の一覧。"""
        th = "".join(f'<button type="button" data-k="theme" data-v="{k}" data-n="{v[1]}" aria-pressed="false"><i style="background:{v[3]}"></i>{v[1]}<small></small></button>' for k, v in THEMES.items())
        tp = "".join(f'<button type="button" data-k="topic" data-v="{t}" data-n="{v[0]}" aria-pressed="false">{v[0]}<small></small></button>' for t, v in TOPICS.items() if any(t in p["_topics"] for p in posts))
        return (f'{side.form(BASE, "list", "例: 石けん、電気毛布")}<p class="sd-emp" hidden>とっておいた記事は、まだありません。記事の「とっておく」を押すと、この端末のここに並びます。下は、すべての記事です。</p><button type="button" class="sd-fold" hidden aria-expanded="true">しぼりこみ<small>場所・話題・しるし</small></button>'
                f'<div class="sd-fs"><div class="sd-f"><span id="f-th">場所</span><div role="group" aria-labelledby="f-th">{th}</div></div><div class="sd-f"><span id="f-tp">話題</span><div role="group" aria-labelledby="f-tp">{tp}</div></div><div class="sd-f sd-mine" hidden><span id="f-me">しるし</span><div role="group" aria-labelledby="f-me"><button type="button" data-k="mine" data-v="saved" data-n="とっておき" aria-pressed="false" hidden>とっておき<small></small></button><button type="button" data-k="mine" data-v="half" data-n="読みかけ" aria-pressed="false" hidden>読みかけ<small></small></button><button type="button" data-k="mine" data-v="new" data-n="新着" aria-pressed="false" hidden>前に来てからの新着<small></small></button></div></div></div>'
                f'<div class="sd-list" data-src="{BASE}search.json"><div class="sd-bar"><p class="sd-count" role="status">{len(posts)}本(新しい順)</p><button type="button" class="sd-clear" hidden>条件を消す</button></div>'
                f'<div class="sd-none" hidden><p>見つかりませんでした。短い言葉や、べつの言い方でためしてみてください(例: 「台所用ラップ」→「ラップ」)。</p><ul>{"".join(f'<li><a href="{BASE}list/?topic={t}">{v[0]}</a></li>' for t, v in TOPICS.items() if any(t in p["_topics"] for p in posts))}</ul><p><a class="sd-main" href="/articles/">Myon 全体の記事とアプリからさがす →</a></p></div>'
                f'<ul class="sd-rows">{"".join(self.row(p) for p in posts)}</ul></div>')

    def list_page(self, posts):
        body = (f'<section class="nt-sec nt-listp"><div class="nt-w nt-narrow"><p class="nt-crumb"><a href="{BASE}">{NAME}</a> / すべての記事</p>'
                f'<h1 class="nt-h1">すべての記事</h1><p class="nt-lead-s">言葉か、場所・話題でさがせます。ひらがなでも見つかります。</p>{self.finder(posts)}</div></section>')
        return self.page("すべての記事をさがす", body, f"{NAME} の{len(posts)}本の記事を、言葉・場所(食卓、住まい、素肌)・話題でさがせる一覧です。", f"{BASE}list/", cur="list")

    def figures_page(self, posts):
        figs = lambda p: p["_figs"] + [(i, "表", t, "tbl") for i, t in p["_tbls"]]
        n = sum(len(figs(p)) for p in posts)
        kinds = [("cmp", "くらべる", "比較表"), ("read", "読む", "ラベル・並び順"), ("how", "する・はかる", "手順・目盛り")]
        kb = '<button type="button" data-k="kind" data-v="" aria-pressed="true">すべて</button>' + "".join(f'<button type="button" data-k="kind" data-v="{k}" aria-pressed="false">{a}<small>{b}</small></button>' for k, a, b in kinds)
        tb = '<button type="button" data-k="theme" data-v="" aria-pressed="true">すべて</button>' + "".join(f'<button type="button" data-k="theme" data-v="{k}" aria-pressed="false"><i style="background:{v[3]}"></i>{v[1]}</button>' for k, v in THEMES.items())
        out, nav, done = "", "", set()
        for t, v in TOPICS.items():
            ps = [p for p in posts if t in p["_topics"] and p["slug"] not in done]
            done |= {p["slug"] for p in ps}
            li = "".join(self.fig_item(p, f) for p in ps for f in figs(p))
            nav += f'<a href="#g-{t}">{v[0]}<small>{sum(len(figs(p)) for p in ps)}点</small></a>' if li else ""
            out += f'<section class="sd-fg" id="g-{t}"><h2>{v[0]}</h2><ul class="nt-fg">{li}</ul></section>' if li else ""
        li = "".join(self.fig_item(p, f) for p in posts if p["slug"] not in done for f in figs(p))
        out += f'<section class="sd-fg"><h2>そのほか</h2><ul class="nt-fg">{li}</ul></section>' if li else ""
        body = (f'<section class="nt-sec nt-listp"><div class="nt-w"><p class="nt-crumb"><a href="{BASE}">{NAME}</a> / 図解と比較表</p>'
                f'<h1 class="nt-h1">図解と比較表の引き出し</h1><p class="nt-lead-s">買う前、使う前に、図だけをもう一度見たいときに。えらぶと、記事のその図のところが開きます。</p>'
                f'<form class="sd-find sd-figq" role="search"><label class="vh" for="q-fig">図を言葉でさがす</label><input id="q-fig" name="q" type="search" placeholder="例: みりん、洗剤" autocomplete="off" enterkeyhint="search"><button type="submit" aria-label="さがす">{side.ICON}<span>さがす</span></button></form><div class="sd-fs"><div class="sd-f"><span id="g-k">見たいこと</span><div role="group" aria-labelledby="g-k">{kb}</div></div><div class="sd-f"><span id="g-t">場所</span><div role="group" aria-labelledby="g-t">{tb}</div></div></div>'
                f'<div class="sd-bar"><p class="sd-count" role="status">{n}点</p><button type="button" class="sd-clear" hidden>条件を消す</button></div><div class="sd-none" hidden><p>この条件に合う図はありませんでした。</p><p><a class="sd-inlist" href="{BASE}list/">この言葉で記事をさがす →</a></p></div><nav class="nt-jmp" aria-label="話題へ移動"><span>話題へ飛ぶ</span>{nav}</nav><div class="sd-figs" data-u="点">{out}</div></div></section>')
        return self.page("図解と比較表", body, f"{NAME} の記事にある図解と比較表{n}点の一覧。表示ラベルの読み方、種類のちがい、手順の図を、買う前・使う前にすぐ見返せます。", f"{BASE}figures/", cur="figures")

    def index(self, posts):
        rest = posts[1:CARDS]
        theme_cards = ""
        used = {p["plant"] for p in posts[:CARDS]}
        for i, (k, v) in enumerate(THEMES.items()):
            n = sum(1 for p in posts if p["theme"] == k)
            theme_cards += (f'<div class="nt-th rv" style="--d:{i * 0.08:.2f}s;--c:{v[3]}"><a class="nt-th-a" href="{BASE}theme/{k}/">'
                            f'<span class="nt-th-art" aria-hidden="true">{art(next((m for m in THEME_ALT[k] if m not in used), THEME_PLANT[k]), "theme-" + k, uid="t" + k)}</span>'
                            f'<span class="nt-th-b"><span class="nt-th-ja">{v[1]}<b>{n}本</b></span><span class="nt-th-d">{esc(v[2])}</span></span></a>'
                            f'<ul class="nt-tp">{self.topic_list(posts, k)}</ul></div>')
        if posts:
            latest = (f'<div class="nt-lead-story">{self.card(posts[0], big=True)}</div>'
                      + (f'<div class="nt-grid">{"".join(self.card(p, i=i) for i, p in enumerate(rest))}</div>' if rest else ""))
        else:
            latest = '<p class="nt-empty">最初の記事を準備中です。</p>'
        now = datetime.now(JST)
        ja, en = season_label(now)
        nfig = sum(len(p["_figs"]) + len(p["_tbls"]) for p in posts)
        names = [k for k in NB.ORDER]
        line = " ・ ".join(f"<em>{esc(PLANTS[k][1])}</em> {PLANTS[k][0]}" for k in names[:14])
        eg = "".join(f'<a href="{BASE}{esc(p["slug"])}/">{esc(p["cover"])}</a>' for p in [p for p in posts[1:] if p.get("cover")][:4])
        new = (f'<a class="nt-new" href="{BASE}{esc(posts[0]["slug"])}/" data-p="{esc(posts[0]["slug"])}"><span class="nt-new-k">いちばん新しい記事<time datetime="{posts[0]["date"]}">{fmt_date(posts[0]["date"])}</time></span><b class="jp">{phrase.jp(side.split_title(posts[0]["title"])[0])}</b></a>' if posts else "")
        figs = "".join(self.fig_item(p, next((f for f in p["_figs"] if f[3] == "compare"), p["_figs"][0])) for p in [p for p in posts if p["_figs"]][:6])
        body = f"""<section class="nt-hero">
{KOMOREBI}
<div class="nt-w nt-hero-grid">
  <div class="nt-hero-text">
    <p class="nt-hero-k"><span class="nt-no">No. {len(posts):02d}</span>{en} {now.year} — {ja}の号</p>
    <h1>{''.join(f'<span class="nt-l" style="--d:{i * 0.12:.2f}s">{esc(x)}</span>' for i, x in enumerate(CATCH))}</h1>
    <p class="nt-hero-p">「無添加」「天然由来」「純石けん」。やさしそうな言葉の裏の決まりを、絵と図解で読みときます。食卓、住まい、素肌のまわりの「選ぶ」を手伝う読みものです。</p>
    {side.form(BASE, "top", "例: 石けん、電気毛布")}
    {new}
    <p class="sd-eg nt-quick"><span>場所から</span>{"".join(f'<a href="{BASE}theme/{k}/"><i style="background:{v[3]}"></i>{v[1]}</a>' for k, v in THEMES.items())}</p>
    <p class="sd-eg"><span>最近の話題</span>{eg}</p>
    <section class="sd-again" aria-label="前の続き" data-ids="{' '.join(p['slug'] for p in posts)}" hidden><ul></ul></section>
  </div>
  <figure class="nt-hero-art">{NB.hero_plate()}<figcaption class="nt-hand"><span class="nb">今号の表紙 —</span> <span class="nb">冬の台所と庭の、5つの植物</span></figcaption></figure>
</div>
</section>

<section class="nt-sec nt-themes" id="chapters"><div class="nt-w">
  <div class="nt-sec-h rv"><p class="nt-k">Chapters</p><h2>暮らしの場所と、話題からえらぶ</h2></div>
  <div class="nt-th-grid">{theme_cards}</div>
</div></section>

<section class="nt-sec nt-stories" id="stories"><div class="nt-w">
  <div class="nt-sec-h rv"><p class="nt-k">Contents</p><h2>新しい読みもの</h2></div>
  {latest}
  <p class="nt-back"><a class="nt-btn" href="{BASE}list/">すべての記事({len(posts)}本)を見る <span aria-hidden="true">→</span></a></p>
</div></section>

<div class="nt-marq" aria-hidden="true"><div class="nt-marq-in"><span>{line} ・ </span><span>{line} ・ </span></div></div>

<section class="nt-sec nt-figs"><div class="nt-w">
  <div class="nt-sec-h rv"><p class="nt-k">Figures</p><h2>図だけ、さっと見る</h2><p>くらべる表、ラベルの読み方、手順の図。買う前や使う前の見返しに。</p></div>
  <ul class="nt-fg">{figs}</ul>
  <p class="nt-back"><a class="nt-btn" href="{BASE}figures/">図解と比較表({nfig}点)の引き出しへ <span aria-hidden="true">→</span></a></p>
</div></section>

{self.herbarium(posts)}

{self.promises()}
{self.near_apps()}"""
        ld = [{"@context": "https://schema.org", "@type": "CollectionPage", "name": NAME, "url": self.site["url"] + BASE, "description": TAG,
               "isPartOf": {"@type": "WebSite", "name": self.site["name"], "url": self.site["url"] + "/"}},
              {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
                  {"@type": "ListItem", "position": 1, "name": self.site["name"], "item": self.site["url"] + "/"},
                  {"@type": "ListItem", "position": 2, "name": NAME, "item": self.site["url"] + BASE}]}]
        return self.page(NAME, body, "ナチュラル・オーガニックの読みもの。有機JASマーク、無添加表示、オーガニックコスメの成分表示、重曹やクエン酸の使い分けなど、食卓・住まい・素肌の「選ぶ」を、植物画と図解で、表示と事実からやさしく案内します。", BASE, cur="top", ld=ld)

    def theme(self, k, posts):
        v = THEMES[k]
        ps = [p for p in posts if p["theme"] == k]
        if ps:
            tl = self.topic_list(posts, k)
            more = f'<div class="nt-arch"><h2 class="nt-arch-h">これまでの読みもの</h2><ul class="sd-rows">{"".join(self.row(p) for p in ps[CARDS:])}</ul></div>' if ps[CARDS:] else ""
            grid = ((f'<div class="nt-tpb"><p>話題でしぼる</p><ul class="nt-tp">{tl}</ul></div>' if tl else "")
                    + f'<div class="nt-sec-h"><h2>新しい順に、{len(ps)}本</h2></div><div class="nt-lead-story">{self.card(ps[0], big=True)}</div>'
                    + (f'<div class="nt-grid">{"".join(self.card(p, i=i) for i, p in enumerate(ps[1:CARDS]))}</div>' if ps[1:CARDS] else "") + more
                    + f'<p class="nt-back"><a class="nt-btn" href="{BASE}list/?theme={k}">{v[1]}の記事を言葉でさがす <span aria-hidden="true">→</span></a></p>')
        else:
            grid = '<p class="nt-empty">このテーマの記事を準備中です。</p>'
        head_m = next((m for m in THEME_ALT[k] if not ps or m != ps[0]["plant"]), THEME_PLANT[k])
        others = "".join(f'<a href="{BASE}theme/{kk}/"><i style="background:{vv[3]}"></i>{vv[1]}</a>' for kk, vv in THEMES.items() if kk != k)
        body = f"""<section class="nt-page-h" style="--c:{v[3]}">{KOMOREBI}<div class="nt-w nt-page-h-in">
  <div><p class="nt-crumb"><a href="{BASE}">{NAME}</a> / {v[1]}</p><p class="nt-ch">Chapter {v[4]}<em>{v[0]}</em></p><h1>{v[1]}</h1><p class="nt-page-lead">{esc(v[2])}</p><p class="nt-other">ほかの章 {others}</p></div>
  <div class="nt-page-art">{art(head_m, "theme-" + k, uid="h" + k, inset=True)}</div>
</div></section>
<section class="nt-sec nt-themep"><div class="nt-w">{grid}</div></section>"""
        ld = [{"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": self.site["name"], "item": self.site["url"] + "/"},
            {"@type": "ListItem", "position": 2, "name": NAME, "item": self.site["url"] + BASE},
            {"@type": "ListItem", "position": 3, "name": v[1], "item": f"{self.site['url']}{BASE}theme/{k}/"}]}]
        return self.page(f"{v[1]}({v[0]})", body, f"{NAME}の「{v[1]}」の記事一覧。{v[2]}", f"{BASE}theme/{k}/", cur=k, ld=ld)

    def post(self, p, posts):
        th = THEMES[p["theme"]]
        pl = PLANTS[p["plant"]]
        body_html = place_products(p, self.site["aff"])
        sl = [f'<li><a href="{esc(s["url"])}" rel="noopener" target="_blank">{esc(s["name"])}</a></li>' for s in p["sources"] if s.get("url")]
        srcs, more_src = "".join(sl[:3] if len(sl) > 4 else sl), (f'<details class="nt-src-m"><summary>ほかの資料 {len(sl) - 3}件</summary><ul>{"".join(sl[3:])}</ul></details>' if len(sl) > 4 else "")
        first = side.strip(re.sub(r"<h2.*", "", body_html, flags=re.S))[:400]      # 導入が本文の書き出しとほとんど同じときは、スマホでは本文だけにする
        same = bool(p.get("lead")) and re.sub(r"\W", "", str(p["lead"]))[:9] == re.sub(r"\W", "", first)[:9]
        # あわせて読みたい: 同じ話題 → 同じ章 → 新しい記事。なぜ出しているかを添える
        rel, seen = [], {p["slug"]}
        for t in p["_topics"]:
            rel += [(q, f"「{TOPICS[t][0]}」の記事") for q in posts if t in q["_topics"]]
        rel += [(q, f"{th[1]}の新しい記事") for q in posts if q["theme"] == p["theme"]] + [(q, "新しい記事") for q in posts]
        rel = [(q, w) for q, w in rel if not (q["slug"] in seen or seen.add(q["slug"]))]
        pick, pls = [], {p["plant"]}      # 同じ植物の絵が並ばないように選ぶ(同じ話題が先)
        for q, w in rel[:12]:
            if len(pick) < 6 and q["plant"] not in pls:
                pls.add(q["plant"])
                pick.append((q, w))
        rel = (pick + [x for x in rel if x not in pick])[:6]
        rel_html = f'<div class="nt-grid sd-next">{"".join(self.card(q, i=i, why=w) for i, (q, w) in enumerate(rel))}</div>' if rel else ""
        path = f"{BASE}{p['slug']}/"
        figl = "".join(f'<li><a href="#fig-{n}"><span class="sd-n">{n}</span><span class="jp">{phrase.jp(t)}</span></a></li>' for n, kind, t, k in p["_figs"])
        figbox = f'<div class="sd-figl"><p class="sd-figl-h">図と比較表</p><ol>{figl}</ol></div>' if figl else ""
        figl += "".join(f'<li><a href="#{i}"><span class="sd-n">表</span><span class="jp">{phrase.jp(t)}</span></a></li>' for i, t in p["_tbls"])
        jumps = "".join(f'<a href="#fig-{n}">{esc(p["_short"].get(n) or FIG_JA[k])}</a>' for n, kind, t, k in p["_figs"][:4]) + "".join(f'<a href="#{i}">一覧表</a>' for i, t in p["_tbls"][:1])
        pr = '<p class="nt-prnote">この記事には、商品の紹介(PR・アフィリエイト広告)が含まれます。</p>' if p.get("products") else ""
        a, b = side.split_title(p["title"])
        body = f"""<article class="nt-post" data-slug="{esc(p['slug'])}" data-name="{esc(a)}">
<header class="nt-post-h">{KOMOREBI}<div class="nt-w nt-post-h-in">
  <div class="nt-post-h-text">
    <p class="nt-crumb"><a href="{BASE}">{NAME}</a> / <a href="{BASE}theme/{p['theme']}/">{th[1]}</a>{f' / <a href="{BASE}list/?topic={p["_topics"][0]}">{TOPICS[p["_topics"][0]][0]}</a>' if p["_topics"] else ''}</p>
    <h1>{side.title(p['title'])}</h1>
    <div class="sd-resume" hidden></div>
    {f'<p class="nt-post-lead{" same" if same else ""}">{esc(p["lead"])}</p>' if p.get("lead") else ''}
  </div>
  <figure class="nt-post-art"><span class="nt-post-plate" aria-hidden="true">{art(p['plant'], p['slug'], uid='p', inset=True)}</span><figcaption><span class="nt-hand">図版 {pl[0]}</span><em>{esc(pl[1])}</em></figcaption></figure>
  <div class="nt-post-f"><p class="nt-post-meta"><span class="nt-card-no">No. {p['_no']:02d}</span><time datetime="{p['date']}">{fmt_date(p['date'])}</time><span>約{p['_min']}分で読めます</span><span>{esc(self.site['author'])}</span></p>{side.tools(p['slug'], a)}</div>
</div></header>
<div class="nt-w nt-post-grid">
  <aside class="nt-side"><nav class="nt-toc" aria-label="この記事の目次"><p class="nt-toc-h">目次</p><ol>{side.toc_list(p)}</ol>{figbox}</nav></aside>
  <div class="nt-body{" nocap" if re.search(r"</?p>\s*(?:[一-龥々]{2}|[0-9])", body_html[:40]) else ""}">
{side.points(p, jumps, pr)}
{pr if not p["_points"] else ""}
{side.toc_box(p, figbox)}
{body_html}
    {side.save_end(p["slug"])}
    <aside class="nt-note"><p>この記事は、暮らしの工夫や選び方を紹介するもので、食品や化粧品の効き目を約束するものではありません。体調や肌のことで気になることがあるときは、医師や薬剤師など専門家にご相談ください。</p></aside>
    {f'<section class="nt-src"><h2 class="nt-src-h" id="src-h">この記事で確かめた資料</h2><ul>{srcs}</ul>{more_src}<p class="nt-small">制度や表示の決まりは変わることがあります。最新の内容は各機関の情報をご確認ください。</p></section>' if srcs else ''}
  </div>
</div>
</article>
<section class="nt-sec nt-rel"><div class="nt-w"><div class="nt-sec-h"><p class="nt-k">Read next</p><h2>つぎに読む</h2></div>{rel_html}<p class="nt-back"><a class="nt-btn" href="{BASE}list/">すべての記事を見る</a></p></div></section>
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
        return self.page(p["title"], body, p["description"], path, cur=p["theme"], og_type="article", ld=ld, chap=side.chap_bar(p, figbox))


@side.loose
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
    write(f"{BASE}list/", s.list_page(posts))
    write(f"{BASE}figures/", s.figures_page(posts))
    side.dump(root, "natural/search.json", [side.rec(p, BASE, " ".join([str(p.get("cover") or ""), THEMES[p["theme"]][1]] + [TOPICS[t][0] for t in p["_topics"]] + [f[2] for f in p["_figs"]])) for p in posts])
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
    urls = [f"{site['url']}{BASE}", f"{site['url']}{BASE}list/", f"{site['url']}{BASE}figures/"] + [f"{site['url']}{BASE}theme/{k}/" for k in THEMES] + [f"{site['url']}{BASE}{p['slug']}/" for p in posts]
    return urls, posts
