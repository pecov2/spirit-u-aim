"""Myon Natural(/natural/)と Myon Travel(/travel/)で共通の、読みやすさと探しやすさの部品。

natural.py / travel.py から呼ぶ。動きは assets/side.js、骨組みの見た目は assets/side.css、
それぞれのサイトらしい飾りは assets/natural.css / assets/travel.css に書く(クラス名は sd- から始める)。
記事の書き手が覚えることは増やさない。要点・目次・表の形は、いまの Markdown から自動で作る。
"""
import functools, hashlib, html, json, os, re, unicodedata

import phrase
import yomi

esc = lambda s: html.escape(str(s), quote=True)
strip = lambda h: re.sub(r"<[^>]+>", "", h)

# 自動の読みがまちがいやすい言葉(ひらがなで探すとき)
YOMI = {"電気毛布": "でんきもうふ", "削りぶし": "けずりぶし", "煮豆": "にまめ", "黒豆": "くろまめ", "米麹": "こめこうじ", "酒粕": "さけかす", "純米": "じゅんまい", "吟醸": "ぎんじょう",
        "漆器": "しっき", "重箱": "じゅうばこ", "切り餅": "きりもち", "丸餅": "まるもち", "結露": "けつろ", "凍結": "とうけつ", "水道管": "すいどうかん", "灯油": "とうゆ", "乾電池": "かんでんち",
        "精米歩合": "せいまいぶあい", "採蜜国": "さいみつこく", "羊毛": "ようもう", "綿": "めん", "重曹": "じゅうそう", "洗濯": "せんたく", "石けん": "せっけん", "加湿器": "かしつき", "湯たんぽ": "ゆたんぽ",
        "金刀比羅宮": "ことひらぐう", "琴平": "ことひら", "歯みがき": "はみがき", "宗像大社": "むなかたたいしゃ", "鹿島神宮": "かしまじんぐう", "熱田神宮": "あつたじんぐう", "清水寺": "きよみずでら", "鹽竈神社": "しおがまじんじゃ", "塩竈": "しおがま", "霊山寺": "りょうぜんじ",
        "高尾山薬王院": "たかおさんやくおういん", "高尾山": "たかおさん", "斎場御嶽": "せーふぁうたき", "富士山本宮浅間大社": "ふじさんほんぐうせんげんたいしゃ", "中尊寺": "ちゅうそんじ", "成田山新勝寺": "なりたさんしんしょうじ",
        "嚴島神社": "いつくしまじんじゃ", "宮島": "みやじま", "太宰府天満宮": "だざいふてんまんぐう", "善光寺": "ぜんこうじ", "高千穂": "たかちほ", "羽黒山": "はぐろさん", "明治神宮": "めいじじんぐう", "熊野古道": "くまのこどう",
        "熊野三山": "くまのさんざん", "高野山": "こうやさん", "出雲大社": "いずもたいしゃ", "伊勢神宮": "いせじんぐう", "四国遍路": "しこくへんろ", "初詣": "はつもうで", "御開帳": "ごかいちょう", "夜神楽": "よかぐら", "神楽": "かぐら"}


def read(s):
    """題名など → ひらがなの読み(「|」区切り)。上の表を先に当てる。"""
    for k in sorted(YOMI, key=len, reverse=True):
        s = str(s).replace(k, "|" + YOMI[k] + "|")
    return yomi.read(s)


# ---------- 題名 ----------
def split_title(t):
    """「主題|くわしく」「主題。くわしく」「〜とは?くわしく」を、大きい行と小さい行に分ける。"""
    t = str(t).strip()
    a = re.split(r"\s*[|｜]\s*", t, maxsplit=1)
    if len(a) == 2:
        return a[0], a[1]
    m = re.match(r"^(.{6,}?[。?？])(?!」)(.{6,})$", t)
    return (m.group(1).rstrip("。"), m.group(2)) if m else (t, "")


def loose(build):
    """Natural と Travel の組み立てのあいだだけ、「…」の中が9文字以上なら中でも文節で折り返せるようにする(見出しがスマホの幅に入りきらないため)。Myon 本体の決まりは変えない。"""
    @functools.wraps(build)
    def f(*a, **k):
        old = phrase._KEEP
        phrase._KEEP = re.compile(old.pattern.replace("{1,11}」", "{1,8}」"))
        try:
            return build(*a, **k)
        finally:
            phrase._KEEP = old
    return f


def jp(s):
    return f'<span class="jp">{phrase.jp(s)}</span>'


def title(t):
    a, b = split_title(t)
    return f'<span class="t-m jp">{phrase.jp_title(a)}</span>' + (f'<span class="vh">、</span><span class="t-s jp">{phrase.jp_title(b)}</span>' if b else "")


# ---------- 要点 ----------
def points_of(h):
    """最後の見出し「まとめ」の箇条書きを、冒頭の「要点」として取り出す(書き足しはしない)。"""
    k = h.rfind("<h2")
    m = re.match(r"<h2[^>]*>.*?まとめ.*?</h2>\s*(?:<p>.*?</p>\s*)?<ul>(.*?)</ul>", h[k:], re.S) if k >= 0 else None
    return [re.sub(r"</?(?:a|p)\b[^>]*>", "", x).strip() for x in re.findall(r"<li>(.*?)</li>", m.group(1), re.S)] if m else []


CARE = re.compile(r"与えない|混ぜない|まぜない|混ぜると|やけど|火事|火災|中毒|誤飲|立入制限|入れません|禁止|アレルギー")


WARN = re.compile(r"与えない|当てない|混ぜない|まぜない|混ぜると|使わない|アレルギー|の事故|立入制限|撮影は禁止|撮影できません|撮影はできません")      # 要点の頭に「注意」の札を付ける言葉


def short_point(x, n=46):
    """要点は、はじめの1〜2文だけにする(言葉は変えない。全文は記事の最後の「まとめ」にある)。
    うしろの文に安全の注意(1歳未満には与えない、など)があるときは、切らずに全部出す。"""
    y = _short(x, n)
    return x if CARE.search(strip(x[len(y):])) else y


def _short(x, n):
    out, depth, tag, size, last = "", 0, False, 0, 0
    for ch in x:
        out += ch
        if ch == "<":
            tag = True
        if not tag:
            size += 1
            depth += (ch in "「『(（【") - (ch in "」』)）】")
        if ch == ">":
            tag = False
        if ch in "。?？" and not tag and depth <= 0:
            if last and size > n:
                break
            last = len(out)
            if size > n:
                break
    return x if last >= len(x) or not last or x[:last].count("<strong") != x[:last].count("</strong") else x[:last]


def sentences(h):
    """「。」で分ける(かっこの中とタグの中では分けない)。"""
    out, cur, depth, tag = [], "", 0, False
    for ch in h:
        cur += ch
        tag = True if ch == "<" else (False if ch == ">" else tag)
        if not tag:
            depth += (ch in "「『(（【") - (ch in "」』)）】")
        if ch == "。" and not tag and depth <= 0:
            out.append(cur)
            cur = ""
    return out + [cur] if cur.strip() else out


def calm(h):
    """本文の太字のうち、線を引いて目立たせるのは1つの章に2つまで(ほかは太字だけ)。"""
    def sec(s):
        n = [0]

        def one(m):
            n[0] += 1
            return m.group(0) if n[0] <= 2 else '<strong class="pl">'
        s = re.sub(r"(<li>\s*(?:<p>)?)<strong>", r'\1<strong class="pl">', s)      # 行の見出しの役の太字は、どれも同じ見た目にそろえる
        return re.sub(r"<strong>", one, s)
    return "".join(sec(x) for x in re.split(r"(?=<h2 )", h))


def tail(h):
    """段落や行の最後の3字だけを、ひとかたまりにする(最後の行が「す。」だけにならず、前の行も大きく空かない)。"""
    return re.sub(r"([^<>&;{}]{10,}?)([^<>&;{}\s]{3})(\s*</(?:p|li)>)", r'\1<span class="nb tl">\2</span>\3', h)


def no_marks(body, slug):
    """{{product 0}} のような置き場所の印が、置きかわらずに残っていたら、ビルドを止める。"""
    if "{{" in body:
        raise SystemExit(f"{slug}: 本文に {{{{…}}}} の印が残っています: {re.sub(r'<[^>]+>', '', body[body.find('{{'):])[:40]}")
    return body


def save_end(slug):
    """読みおわりの「とっておく」。"""
    return f'<div class="sd-tools sd-end" hidden><button type="button" class="sd-save" data-save="{esc(slug)}" aria-pressed="false"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 2.5h10v15l-5-3.6-5 3.6z"/></svg><span>とっておく</span></button></div>'


def points(p, jumps="", note=""):
    """この記事の要点。jumps は「すぐ見る」のリンク(図・時刻表など)。"""
    if not p.get("_points"):
        return ""
    top, rest = [], []
    for x in p["_points"]:      # 安全の注意は、ひとつの行に分けて、いちばん上に置く
        y = _short(x, 46)
        care = [s for s in sentences(x[len(y):]) if WARN.search(strip(s)) and s.count("<strong") == s.count("</strong")]
        (top if WARN.search(strip(y)) else rest).append(("<em>注意</em>" if WARN.search(strip(y)) else "") + y)
        top += ["<em>注意</em>" + s for s in care]
    li = tail("".join(f"<li>{x}</li>" for x in (top + rest)[:max(4, len(top) + 2)]))
    return (f'<section class="sd-pts" aria-labelledby="pts-h"><h2 class="sd-pts-h" id="pts-h">この記事の要点</h2><ul>{li}</ul>'
            + (f'<div class="sd-jump"><span class="sd-jump-k">すぐ見る</span>{jumps}</div>' if jumps else "") + note + "</section>")


# ---------- 表 ----------
def tables(body):
    """本文の表: 2列は折り返して収める。3列以上は、スマホでは1行を1枚の札にする(見出しは各欄の前に出す)。"""
    def one(m):
        t = m.group(0)
        heads = [strip(x).strip() for x in re.findall(r"<th(?:\s[^>]*)?>(.*?)</th>", t, re.S)]
        n = len(heads)
        rows = re.findall(r"<tr>(.*?)</tr>", t.split("</thead>", 1)[-1], re.S)
        cells = [re.findall(r"<td[^>]*>(.*?)</td>", r, re.S) for r in rows]
        order = bool(cells) and heads[0] in ("順番", "順", "順路", "区間") and all(re.fullmatch(r"\s*\d+\s*", strip(c[0])) for c in cells if c)
        # 3列以上でも、どの欄も短ければ、表のまま収まる
        wide = max((sum(max(len(strip(c[i])) for c in cells if len(c) > i) for i in range(n)) if cells else 0), 0)
        kind = "tb-order" if order else ("tb-2" if n <= 2 else ("tb-fit" if wide <= (30 if n == 3 else 21) else "tb-card"))
        blank = "" if heads and heads[0] else " tb-nohead"
        if kind == "tb-card" and n == 3 and all(re.fullmatch(r"\s*\d+\s*", strip(c[0])) for c in cells if c):
            blank += " tb-num"      # 番号・名前・説明の表は、スマホでは「1 名前」を札の頭にする
        head = "<thead><tr>" + "".join(f'<th scope="col" class="jp">{phrase.jp_html(x)}</th>' for x in re.findall(r"<th(?:\s[^>]*)?>(.*?)</th>", t, re.S)) + "</tr></thead>"
        if order:      # 順番の表は、線でつないだ道すじの形
            trs = "".join("<tr>" + f'<td class="tb-n"><span>{strip(c[0]).strip()}</span></td><td class="tb-h">{c[1]}</td>' + "".join(f'<td data-l="{esc(heads[i])}"><span class="tb-v">{c[i]}</span></td>' for i in range(2, len(c))) + "</tr>" for c in cells if len(c) > 1)
        else:
            trs = "".join("<tr>" + "".join((f'<th scope="row" class="tb-h jp"{f' data-l="{esc(heads[0])}"' if n > 2 and re.search("[(（]", heads[0]) else ""}>{phrase.jp_html(x)}</th>' if i == 0 else f'<td data-l="{esc(heads[i]) if i < n else ""}"{" class=tb-e" if strip(x).strip() in ("", "—", "-", "―") else ""}><span class="tb-v">{x}</span></td>') for i, x in enumerate(c)) + "</tr>" for c in cells)
        return f'<div class="tbl {kind}{blank}"><table>{head}<tbody>{trs}</tbody></table></div>'
    return re.sub(r"<table>.*?</table>", one, body, flags=re.S)


# ---------- 目次 ----------
def toc_list(p, cls=""):
    return "".join(f'<li><a href="#{esc(i)}"><span class="sd-n">{n + 1:02d}</span><span class="jp">{phrase.jp(html.unescape(t))}</span></a></li>' for n, (i, t) in enumerate(p["_toc"]))


def heads(h):
    """小見出し(h3)を、文節で折り返せるひとかたまりにする。「 — 」は行の終わりに残す。"""
    return re.sub(r"(<h3[^>]*>)(.*?)</h3>", lambda m: f'{m.group(1)}<span class="jp">{phrase.jp_html(m.group(2)).replace(" — ", "&nbsp;— ")}</span></h3>', h, flags=re.S)


def tidy(h):
    """太字の前後や、数字のあとに残った半角のすき間を詰める(日本語どうしのあいだだけ)。"""
    h = re.sub(r"(?<=[ぁ-んァ-ヶ一-龥々、。)」]) +(?=<strong>)", "", h)
    h = re.sub(r"(<(?:li|p)>\s*(?:<p>)?<strong>[^<]*</strong>) +", r"\1&#8194;", h)      # 行のはじめの太字(見出しの役)のあとは、あけておく
    h = re.sub(r"(?<=</strong>) +(?=[ぁ-んァ-ヶ一-龥々、。(「])", "", h)
    return re.sub(r"(?<=\d[mg円分人段本台]) +(?=[ぁ-んァ-ヶ一-龥々])|(?<=\dkm) +(?=[ぁ-んァ-ヶ一-龥々])", "", h)


def toc_box(p, extra=""):
    """本文の前に置く、たたんだ目次(PCでは横の目次があるので出さない)。"""
    return (f'<details class="sd-toc"><summary>目次<small>{len(p["_toc"])}つの章</small></summary><ol>{toc_list(p)}</ol>{extra}</details>') if p["_toc"] else ""


def chap_bar(p, extra="", top=""):
    """読んでいるあいだ、いまの章を出す帯(スマホ)。押すと章の一覧が開く。"""
    return (f'<div class="sd-chap" hidden><button type="button" aria-expanded="false" aria-controls="sd-chap-l"><span class="sd-chap-n"></span><span class="sd-chap-t"></span><span class="sd-chap-o">目次</span></button>'
            f'<div class="sd-chap-l" id="sd-chap-l" hidden>{top}<ol>{toc_list(p)}</ol>{extra}</div></div>') if p["_toc"] else ""


def tools(slug, name, save="とっておく"):
    """記事の道具: とっておく・文字の大きさ。JS のないときは出さない。"""
    return (f'<div class="sd-tools" hidden><button type="button" class="sd-save" data-save="{esc(slug)}" aria-pressed="false"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 2.5h10v15l-5-3.6-5 3.6z"/></svg><span>{save}</span></button>'
            '<div class="sd-fz" role="group" aria-label="文字の大きさ"><span aria-hidden="true" class="sd-fz-k">文字</span><button type="button" data-s="1" aria-label="標準">標準</button><button type="button" data-s="1.12" aria-label="大">大</button><button type="button" data-s="1.26" aria-label="特大">特大</button></div></div>')


# ---------- さがす ----------
ICON = '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12.8 12.8 18 18" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>'


def form(base, where, ph):
    return (f'<form class="sd-find sd-find-{where}" action="{base}list/" method="get" role="search"><label class="vh" for="q-{where}">言葉でさがす</label>'
            f'<input id="q-{where}" name="q" type="search" placeholder="{esc(ph)}" autocomplete="off" enterkeyhint="search"><button type="submit" aria-label="さがす">{ICON}<span>さがす</span></button></form>')


# 言いかえ・表記ゆれ(右の言葉が記事にあるとき、左の言葉でも見つかるようにする)
ALIAS = {"関西": "近畿", "初もうで はつもうで": "初詣", "蜂蜜": "はちみつ", "液漏れ": "液もれ", "カシミア": "カシミヤ", "子ども 子供": "赤ちゃん", "赤ちゃん 子供": "子ども", "バリアフリー": "車いす", "車椅子": "車いす",
         "西国": "近畿", "ペット": "犬", "石鹸": "石けん", "ジッパー袋 ジップロック": "ポリ袋", "電気代": "消費電力", "お正月 元日": "正月", "おもち もち": "餅", "レンジ": "電子レンジ", "トイレ": "お手洗い", "ハイキング 山歩き": "登山", "パワースポット": "聖地"}


def words(body):
    """本文(検索用)。言いかえの言葉も足す。"""
    t = re.sub(r"\s+", " ", html.unescape(html.unescape(strip(body))))
    return t + " ‖ " + " ".join(k for k, v in ALIAS.items() if v in t)


def rec(p, base, k="", y="", more=""):
    a, b = split_title(p["title"])
    heads = " ".join(html.unescape(strip(t)) for t in re.findall(r"<h[23][^>]*>(.*?)</h[23]>", p["_html0"]))
    return dict(r=p["slug"].replace("-", ""), u=f'{base}{p["slug"]}/', s=p["slug"], t=str(p["title"]), k=k, h=heads, d=p["description"], y=read(f'{p["title"]} {k} {y}'), b=words(p["_html0"] + (" " + more if more else "")), z=read(f'{heads} {p["description"]}'), m=p["date"])


def dump(root, rel, data):
    f = os.path.join(root, rel)
    os.makedirs(os.path.dirname(f), exist_ok=True)
    open(f, "w", encoding="utf-8").write(json.dumps(data, ensure_ascii=False, separators=(",", ":")))


def ver(root, *fs):
    return hashlib.md5(b"".join(open(os.path.join(root, "assets", f), "rb").read() for f in fs)).hexdigest()[:8]


HEAD_JS = "<script>document.documentElement.classList.add('js')</script>"


def script(root):
    return f'<script src="/assets/side.js?v={ver(root, "side.js")}" defer></script>'


def css(root):
    return f'<link rel="stylesheet" href="/assets/side.css?v={ver(root, "side.css")}">'


# ---------- 数字と単位を、行の終わりで分けない ----------
_NB = re.compile(r"(?:徒歩)?(?:約|およそ)?\d[\d,.]*(?:〜約?\d[\d,.]*)?(?:km|cm|mm|kg|mg|mL|ml|m|g|L|℃|%|分|時間|時|円|段|年|台|本|回|日|月|人|番|体|社|つ|か所|ヶ所|歳)(?:\d{1,2}(?:分|日|月))?|(?<![ァ-ヴー])[ァ-ヴー]{5,6}(?![ァ-ヴー])")


def nb(h):
    """本文の「約7.5km」「2,446段」などを、途中で折り返さないようにする(タグの中は触らない)。カタカナの言葉(5〜6文字)も分けない。"""
    return "".join(x if x.startswith("<") else _NB.sub(lambda m: f'<span class="nb">{m.group(0)}</span>', x) for x in re.split(r"(<[^>]+>)", h))
