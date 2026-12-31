"""Myon Natural の記事に入れる図解と比較表。

front matter の `figures:` に書き、本文の好きな段落に `{{figure 0}}` で置く(番号は0から)。
書き方は NATURAL.md の「図解と比較表」を参照。
- label:   表示ラベル(一括表示)の読み方。書きこみの番号つき
- scale:   目盛りの図(pH など)。両はしの性質と、対になる組み合わせ
- compare: 比較表(スマホでは項目ごとに A・B・C をならべる)
- steps:   順番の図(できるまで、手順)
- order:   並び順の図(全成分表示、原材料名の並び)
"""
import html, re

import phrase

esc = lambda s: html.escape(str(s), quote=True)
CIRC = "①②③④⑤⑥⑦⑧⑨⑩"


def inline(s):
    """**太字** だけを生かして、あとはエスケープ。"""
    return re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", esc(s))


def _num(v):
    return f"{float(v):g}"


def fig_label(f):
    marks = f.get("marks") or []
    rows = ""
    used = set()
    for row in f.get("rows") or []:
        k, v = str(row[0]), str(row[1])
        if " / " in v:
            a, b = v.split(" / ", 1)
            body = f'<span class="nf-ing">{esc(a)}</span><b class="nf-slash" aria-label="ここから添加物">/</b><span class="nf-add">{esc(b)}</span>'
        else:
            body = esc(v)
        for i, m in enumerate(marks):
            at = m.get("at") if isinstance(m, dict) else None
            if at and i not in used:
                ea = '<b class="nf-slash"' if at == "/" else esc(at)
                if ea in body:
                    body = body.replace(ea, f'<i class="nf-pin" aria-hidden="true">{CIRC[i]}</i>{ea}', 1) if at != "/" else body.replace(ea, f'<i class="nf-pin nf-pin-s" aria-hidden="true">{CIRC[i]}</i>{ea}', 1)
                    used.add(i)
        kh = esc(k)
        for i, m in enumerate(marks):      # 値に見つからない番号は、項目の名前に付ける
            at = m.get("at") if isinstance(m, dict) else None
            if at and i not in used and at == k:
                kh = f'<i class="nf-pin" aria-hidden="true">{CIRC[i]}</i>{kh}'
                used.add(i)
        rows += f"<tr><th scope=\"row\">{kh}</th><td>{body}</td></tr>"
    for i, m in enumerate(marks):
        if isinstance(m, dict) and m.get("at") and i not in used:
            print(f"注意: natural の図「{f.get('title')}」の番号{CIRC[i]}(at: {m['at']})が、表示の例の中に見つかりません")
    notes = "".join(f'<li><i aria-hidden="true">{CIRC[i]}</i><span>{inline(m["text"] if isinstance(m, dict) else m)}</span></li>' for i, m in enumerate(marks))
    return (f'<div class="nf-label-wrap"><div class="nf-pack"><p class="nf-pack-k">{esc(f.get("example") or "表示の例")}</p><table class="nf-ltbl">{rows}</table></div>'
            + (f'<ol class="nf-notes">{notes}</ol>' if notes else "") + "</div>")


# 洗濯表示の記号(消費者庁の「洗濯表示」のページで、形を確かめて描いたもの)
_sq = '<rect x="8" y="4" width="32" height="32"/>'
CAREMARK = {
    "oke": '<path d="M6 6 L11 35 H37 L42 6"/><path d="M7.5 13 q4.2 -5 8.3 0 t8.3 0 8.3 0 8.3 0"/>',
    "sankaku": '<path d="M24 5 L42 36 H6Z"/>', "shikaku": _sq, "maru": '<circle cx="24" cy="20" r="16"/>',
    "iron": '<path d="M14 6 H36 L43 35 H5 L13 22 Q15 19 19 19 H39"/>',
    "tsuri1": _sq + '<path d="M24 11 V29"/>', "tsuri2": _sq + '<path d="M20.500 11 V29 M27.500 11 V29"/>', "tsuri-k": _sq + '<path d="M24 11 V29 M8 20 L24 4"/>',
    "hira1": _sq + '<path d="M15 20 H33"/>', "hira2": _sq + '<path d="M15 16.500 H33 M15 23.500 H33"/>', "hira-k": _sq + '<path d="M15 20 H33 M8 20 L24 4"/>',
}


def care_mark(k):
    if k not in CAREMARK:
        raise SystemExit(f"natural: 洗濯表示の記号は {', '.join(CAREMARK)} のどれかにしてください(いまは {k})")
    return f'<svg class="nf-cm" viewBox="0 0 48 40" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.800" stroke-linejoin="round">{CAREMARK[k]}</svg>'


def fig_scale(f):
    lo, hi = float(f.get("min", 0)), float(f.get("max", 14))
    pos = lambda v: (float(v) - lo) / (hi - lo) * 100
    step = int(f.get("step") or next(s for s in (1, 2, 5, 10, 20, 25, 50, 100, 500, 10 ** 9) if (hi - lo) / s <= 14))      # 目盛りの数字は多くても15個
    ticks = "".join(f'<span style="left:{pos(v):.2f}%">{v}</span>' for v in range(int(lo), int(hi) + 1, step))
    items = sorted(f.get("items") or [], key=lambda it: float(it.get("at", it.get("from", 0))))
    marks, last, keys, prev = "", {}, "", -99
    for k, it in enumerate(items):
        a = float(it.get("from", it.get("at")))
        b = float(it.get("to", it.get("at")))
        c = (pos(a) + pos(b)) / 2
        lv = 0
        while lv in last and c - last[lv] < 24:
            lv += 1
        last[lv] = c
        span = f'<i class="nf-range" style="left:{pos(a):.2f}%;width:{max(.8, pos(b) - pos(a)):.2f}%"></i>' if "from" in it else f'<i class="nf-dot" style="left:{c:.2f}%"></i>'
        up = " up" if c - prev < 9 else ""      # スマホでは番号だけを置き、名前は下の一覧に出す
        prev = c if not up else -99
        marks += f'<i class="nf-mn{up}" style="left:{c:.2f}%">{k + 1}</i>'
        keys += f'<li><i>{k + 1}</i><b>{esc(it["name"])}</b>' + (f'<span>{esc(it["label"])}</span>' if it.get("label") else "") + "</li>"
        side = "r" if c > 72 else ("l" if c < 28 else "c")
        marks += (f'{span}<span class="nf-mk lv{lv} {side}" style="left:{c:.2f}%"><b>{esc(it["name"])}</b>'
                  + (f'<small>{esc(it["label"])}</small>' if it.get("label") else "") + "</span>")
    mid = f.get("mid")
    midm = f'<span class="nf-mid" style="left:{pos(mid):.2f}%">{esc(f.get("mid_label", "中性"))}</span>' if mid is not None else ""
    pairs = ""
    for p in f.get("pairs") or []:
        pairs += (f'<div class="nf-pair {esc(p.get("side", "l"))}"><p class="nf-pair-h">{inline(p["title"])}</p><p class="nf-pair-t">{inline(p["text"])}</p>'
                  + (f'<p class="nf-pair-go"><span aria-hidden="true">{"→" if p.get("side", "l") == "l" else "←"}</span> {inline(p["go"])}</p>' if p.get("go") else "") + "</div>")
    lv = max(last) + 1 if last else 1
    return (f'<div class="nf-scale{" cold" if re.search("寒|冷|低温", str(f.get("left", ""))) else ""}" aria-hidden="true" style="--lv:{lv}"><div class="nf-marks">{marks}</div>'
            f'<div class="nf-bar"><i class="nf-grad"></i>{midm}</div><div class="nf-ticks">{ticks}</div>'
            f'<div class="nf-ends"><span>← {esc(f.get("left", ""))}</span><span>{esc(f.get("right", ""))} →</span></div></div><ol class="nf-key">{keys}</ol>'
            + (f'<div class="nf-pairs">{pairs}</div>' if pairs else ""))


def fig_compare(f):
    """比較表。どの幅でも本物の表。スマホでは、項目ごとに A・B・C をならべて見くらべる
    (短い言葉なら横にならべたまま、長い文なら縦にならべて、頭に A 重曹 のような名札を付ける)。"""
    cols = f.get("cols") or []
    subs = f.get("sub") or [""] * len(cols)
    rows = f.get("rows") or []
    n = len(cols)
    long = max((len(str(x)) for r in rows for x in r[1:]), default=0)
    side = n <= 2 and long <= 60 or n == 3 and long <= 22
    ths = "".join(f'<th scope="col"><span class="nf-c-no" aria-hidden="true">{chr(65 + i)}</span><b class="jp">{phrase.jp(c)}</b>'
                  + (f'<small>{esc(subs[i])}</small>' if i < len(subs) and subs[i] else "") + "</th>" for i, c in enumerate(cols))
    trs = ""
    mk = f.get("marks") or []
    for ri, r in enumerate(rows):
        tds = "".join(f'<td{" class=nf-e" if str(r[i + 1] if i + 1 < len(r) else "").strip() in ("", "—", "-", "―") else ""}><span class="nf-c-n" aria-hidden="true"><i>{chr(65 + i)}</i><span class="jp">{phrase.jp(c)}</span></span><span class="nf-v jp">{care_mark(mk[ri][i]) if ri < len(mk) and i < len(mk[ri]) and mk[ri][i] else ""}{phrase.jp_html(inline(r[i + 1] if i + 1 < len(r) else ""))}</span></td>' for i, c in enumerate(cols))
        gone = [chr(65 + i) for i in range(n) if str(r[i + 1] if i + 1 < len(r) else "").strip() in ("", "—", "-", "―")]      # スマホでは、空のますを1行にまとめる
        if gone:
            tds += f'<td class="nf-rest" aria-hidden="true">{"・".join(gone)} は —</td>'
        trs += f'<tr><th scope="row"><span class="jp">{phrase.jp(r[0])}</span></th>{tds}</tr>'
    wide = max((max([len(x) for x in phrase.split(str(c))] or [0]) for c in cols), default=0) >= 7
    pre = ('<ul class="nf-subs" aria-hidden="true">' + "".join(f'<li><i>{chr(65 + i)}</i><b>{esc(c)}</b><span>{esc(subs[i])}</span></li>' for i, c in enumerate(cols) if i < len(subs) and subs[i]) + "</ul>") if any(subs) else ""      # スマホでは、列の名前の補足をはじめに1回だけ出す
    post = '<p class="nf-dash">「—」は、この記事で取り上げていないところです。</p>' if 'class="nf-rest"' in trs else ""
    return pre + f'<table class="nf-cmp{" side" if side else " stack"}{" wide" if wide else ""}" style="--n:{n}"><thead><tr><td class="nf-c-z"></td>{ths}</tr></thead><tbody>{trs}</tbody></table>' + post


def fig_steps(f):
    items = f.get("items") or []      # 5つ以上は、細い列にせず縦にならべる
    li = "".join(f'<li><span class="nf-s-no">{i + 1:02d}</span><b class="jp">{care_mark(it[2]) if len(it) > 2 else ""}{phrase.jp_html(inline(it[0]))}</b><span class="jp">{phrase.jp_html(inline(it[1])) if len(it) > 1 else ""}</span></li>' for i, it in enumerate(items))
    return f'<ol class="nf-steps{" v" if len(items) > 4 else ""}" style="--n:{len(items)}">{li}</ol>'


def fig_order(f):
    items = f.get("items") or []
    cut = int(f.get("cut", len(items)))
    li = ""
    for i, name in enumerate(items):
        if i < cut:
            w = 100 - i * (62 / max(1, cut))
            li += f'<li style="--w:{w:.0f}%"><span class="nf-o-no">{i + 1}</span><b>{esc(name)}</b><i></i></li>'
        else:
            if i == cut:
                li += f'<li class="nf-o-cut"><span>{esc(f.get("below", ""))}</span></li>'
            li += f'<li class="nf-o-free" style="--w:14%"><span class="nf-o-no">?</span><b>{esc(name)}</b><i></i></li>'
    top = f'<p class="nf-o-top">{esc(f.get("above", "多い順"))} <span aria-hidden="true">↓</span></p>' if f.get("above") else ""
    return f'{top}<ol class="nf-order">{li}</ol>'


KINDS = {"label": fig_label, "scale": fig_scale, "compare": fig_compare, "steps": fig_steps, "order": fig_order}
KIND_JA = {"label": "図解", "scale": "図解", "compare": "比較表", "steps": "図解", "order": "図解"}


def render(f, no):
    t = f.get("type")
    if t not in KINDS:
        raise SystemExit(f"natural: figures の type は {', '.join(KINDS)} のどれかにしてください(いまは {t})")
    body = KINDS[t](f)
    note = f'<p class="nf-note">{inline(f["note"])}</p>' if f.get("note") else ""
    return (f'<figure class="nf nf-k-{t} rv" id="fig-{no}"{f' data-s="{esc(f["short"])}"' if f.get("short") else ""}><figcaption><span class="nf-no">Fig. {no}</span><span class="nf-kind">{KIND_JA[t]}</span>'
            f'<span class="nf-t">{inline(f.get("title", ""))}</span></figcaption><div class="nf-in">{body}</div>{note}</figure>')


def place(html_body, figs, where):
    """本文の {{figure N}} を図に置きかえる。置かれなかった図は、最初の見出しの前に入れる。"""
    figs = figs or []
    used, order = set(), []

    def sub(m):
        n = int(m.group(1))
        if n >= len(figs):
            raise SystemExit(f"natural/{where}: {{{{figure {n}}}}} に対応する figures がありません")
        used.add(n)
        order.append(n)
        return render(figs[n], len(order))
    body = re.sub(r"<p>\s*\{\{\s*figure\s+(\d+)\s*\}\}\s*</p>", sub, html_body)
    rest = [n for n in range(len(figs)) if n not in used]
    if rest:
        extra = ""
        for n in rest:
            order.append(n)
            extra += render(figs[n], len(order))
        k = body.find("<h2", body.find("<h2") + 1)
        body = body[:k] + extra + body[k:] if k > 0 else body + extra
    return body
