"""記事の中の図。本文の表や箇条書きに書いてあることだけから組み立てる(数字や日付を、ここで足さない)。

- month_cal: 同じ月の日付がならぶ表 → 月のカレンダー(一粒万倍日・寅の日・大安・新月などの印つき)
- cell_icon: 「新月」「満月」などのマスに、月の形
- share_bar: 「20分の1」のような割合のマスに、長さの棒
- FIGS: 記事ごとの図(スラッグと章の見出しの言葉で場所を決める)
"""
import calendar
import html
import math
import figs2
import figs3
import re

# 言葉 → (カレンダーに出す1文字, 色の組, よい日=1 / 空のできごと=0 / 注意の日=-1)
KINDS = [("天赦日", "赦", "a", 1), ("一粒万倍日", "万", "b", 1), ("寅の日", "寅", "c", 1), ("巳の日", "巳", "d", 1), ("甲子の日", "子", "e", 1), ("大安", "安", "f", 1),
         ("新月", "新", "n", 0), ("満月", "満", "m", 0), ("不成就日", "×", "x", -1)]
text = lambda x: html.unescape(re.sub(r"<[^>]+>", "", x)).replace("\u200b", "").strip()


def month_cal(rows, body, title):
    """rows = 表の行(マスの HTML のリスト)、body = 記事全体の HTML(「寅の日: 11日・23日」の箇条書きも読む)。合わない表なら空。"""
    ds = [re.match(r"(?:(\d{4})年)?(\d{1,2})月(\d{1,2})日", text(r[0])) for r in rows]
    if len(rows) < 8 or not all(ds) or len({d.group(2) for d in ds}) != 1:
        return ""
    y = next((int(d.group(1)) for d in ds if d.group(1)), 0) or int((re.search(r"(\d{4})年", title) or [0, 0])[1])
    m = int(ds[0].group(2))
    if not y:
        return ""
    mark = {}
    for d, r in zip(ds, rows):
        s = "・".join(text(c) for c in r[1:])
        mark.setdefault(int(d.group(3)), set()).update(k for k, *_ in KINDS if k in s)
    for li in re.findall(r"<li>(.*?)</li>", body, re.S):
        q = re.match(r"(\S+?)\s*[::]\s*((?:\d{1,2}日[・、]?)+)", text(li))
        if q and q.group(1) in {k for k, *_ in KINDS}:
            for n in re.findall(r"(\d{1,2})日", q.group(2)):
                mark.setdefault(int(n), set()).add(q.group(1))
    used = [k for k in KINDS if any(k[0] in v for v in mark.values())]
    if len(used) < 3:
        return ""
    cells = "".join(f'<span class="mc-w{" sun" if i == 0 else " sat" if i == 6 else ""}">{w}</span>' for i, w in enumerate("日月火水木金土"))
    for week in calendar.Calendar(6).monthdayscalendar(y, m):
        for i, d in enumerate(week):
            if not d:
                cells += '<span class="mc-d no"></span>'
                continue
            ks = [k for k in KINDS if k[0] in mark.get(d, ())]
            good = sum(k[3] == 1 for k in ks)
            cls = (" g2" if good > 1 else " g1" if good else "") + (" bad" if any(k[3] < 0 for k in ks) else "")
            cells += (f'<span class="mc-d{cls}"><b class="{"sun" if i == 0 else "sat" if i == 6 else ""}">{d}</b>'
                      f'<span class="mc-m">{"".join(f"<i class={chr(34)}k-{k[2]}{chr(34)}>{k[1]}</i>" for k in ks)}</span></span>')
    leg = "".join(f'<li><i class="k-{k[2]}">{k[1]}</i>{k[0]}</li>' for k in used)
    return (f'<figure class="mcal"><figcaption><b>{y}年{m}月</b>色のついた日が吉日</figcaption>'
            f'<div class="mc-g" aria-hidden="true">{cells}</div><ul class="mc-l" aria-hidden="true">{leg}</ul></figure>')


_MOON = {"新月": 0, "三日月": .1, "上弦": .25, "十三夜": .42, "十五夜": .5, "満月": .5, "十六夜": .54, "下弦": .75, "晦日": .97}


def moon(p, r=9):
    """月の形(p = 0 新月 → .5 満月 → 1)。"""
    c, s = r + 1.5, 2 * r + 3
    k = math.cos(2 * math.pi * p)
    lit = "" if p < .01 else (f'<path d="M{c} {c - r}A{r} {r} 0 0 {1 if p < .5 else 0} {c} {c + r}A{abs(k) * r:.2f} {r} 0 0 {(0 if p < .25 else 1) if p < .5 else (1 if p > .75 else 0)} {c} {c - r}Z" fill="#F5D66D"/>'
                              if abs(p - .5) > .01 else f'<circle cx="{c}" cy="{c}" r="{r}" fill="#F5D66D"/>')
    return f'<svg class="mn" viewBox="0 0 {s} {s}" width="{s}" height="{s}" aria-hidden="true"><circle cx="{c}" cy="{c}" r="{r}" fill="#45427A"/>{lit}<circle cx="{c}" cy="{c}" r="{r}" fill="none" stroke="#2A2321" stroke-width="1.8"/></svg>'


def cell_icon(x):
    """表のマスが「満月」「上弦の月」のように月の形の名前だけなら、その形を添える。"""
    m = re.fullmatch(r"(新月|三日月|上弦|十三夜|十五夜|満月|十六夜|下弦|晦日)(?:の月)?", text(x))
    return moon(_MOON[m.group(1)]) + x if m else x


def share_bar(x):
    m = re.fullmatch(r"(\d+)分の(\d+)", text(x))
    return f'{x}<span class="sbar" aria-hidden="true"><i style="width:{100 * int(m.group(2)) / int(m.group(1)):.1f}%"></i></span>' if m else x


def rokuyo():
    """六曜の6日のめぐりと、旧暦の月のはじまりの位置(本文の表のとおり)。"""
    R = [("先勝", "1月・7月", "#F5D66D"), ("友引", "2月・8月", "#F5C2D6"), ("先負", "3月・9月", "#C9DCB4"), ("仏滅", "4月・10月", "#D9D2CB"), ("大安", "5月・11月", "#F8C4A8"), ("赤口", "6月・12月", "#DCCFF6")]
    o, cx, cy, rr = "", 180, 178, 118
    pt = [(cx + rr * math.sin(i * math.pi / 3), cy - rr * math.cos(i * math.pi / 3)) for i in range(6)]
    for i in range(6):
        a0, a1 = i * math.pi / 3 + .41, (i + 1) * math.pi / 3 - .43
        q = lambda a: f"{cx + rr * math.sin(a):.1f} {cy - rr * math.cos(a):.1f}"
        o += f'<path d="M{q(a0)}A{rr} {rr} 0 0 1 {q(a1)}" fill="none" stroke="#2A2321" stroke-width="3" marker-end="url(#ry)"/>'
    for (n, mo, c), (x, y) in zip(R, pt):
        o += (f'<circle cx="{x:.1f}" cy="{y:.1f}" r="40" fill="{c}" stroke="#2A2321" stroke-width="3"/><text x="{x:.1f}" y="{y + 1:.1f}" font-size="19" font-weight="900">{n}</text>'
              f'<text x="{x:.1f}" y="{y + 19:.1f}" font-size="11.5" font-weight="700">{mo}</text>')
    o += f'<text x="{cx}" y="{cy - 14}" font-size="15" font-weight="900">6日でひとめぐり</text><text x="{cx}" y="{cy + 10}" font-size="12.5">丸の中の月は、旧暦で</text><text x="{cx}" y="{cy + 29}" font-size="12.5">1日がここから始まる月</text>'
    return ('<figure class="fig"><svg viewBox="0 0 360 356" role="img" aria-label="六曜は先勝、友引、先負、仏滅、大安、赤口の順に6日でひとめぐりし、旧暦の月ごとに始まる位置が決まっている">'
            '<defs><marker id="ry" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10Z" fill="#2A2321"/></marker></defs>'
            f'<g text-anchor="middle" fill="#2A2321">{o}</g></svg><figcaption>旧暦の1日の六曜は、月ごとに決まっています。</figcaption></figure>')


FIGS = [("rokuyo-shikumi", "六曜の決まり方", rokuyo)]


def place(slug, h):
    """記事ごとの図を、決めた見出しから数えて n 段落目のあとに置く。置いた数も返す。"""
    n = 0
    for s, head, k, f in [(s, head, 1, f) for s, head, f in FIGS] + figs2.FIGS2 + figs3.FIGS3:
        if s != slug:
            continue
        m = next((m for m in re.finditer(r"<h([23])[^>]*>(.*?)</h\1>", h, re.S) if head in text(m.group(2))), None)
        e = m and m.end()
        for _ in range(k if m else 0):
            q = h.find("</p>", e)
            e = q + 4 if q >= 0 else e
        if m:
            h, n = h[:e] + f() + h[e:], n + 1
        else:
            print(f"注意: {slug} に、図を置く見出し「{head}」が見つかりません")
    return h, n
