"""Myon Natural の記事に入れる図解と比較表。

front matter の `figures:` に書き、本文の好きな段落に `{{figure 0}}` で置く(番号は0から)。
書き方は NATURAL.md の「図解と比較表」を参照。
- label:   表示ラベル(一括表示)の読み方。書きこみの番号つき
- scale:   目盛りの図(pH など)。両はしの性質と、対になる組み合わせ
- compare: 比較表(パソコンでは表、スマホでは1つずつのカード)
- steps:   順番の図(できるまで、手順)
- order:   並び順の図(全成分表示、原材料名の並び)
"""
import html, re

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
        rows += f"<tr><th scope=\"row\">{esc(k)}</th><td>{body}</td></tr>"
    notes = "".join(f'<li><i aria-hidden="true">{CIRC[i]}</i><span>{inline(m["text"] if isinstance(m, dict) else m)}</span></li>' for i, m in enumerate(marks))
    return (f'<div class="nf-label-wrap"><div class="nf-pack"><p class="nf-pack-k">{esc(f.get("example") or "表示の例")}</p><table class="nf-ltbl">{rows}</table></div>'
            + (f'<ol class="nf-notes">{notes}</ol>' if notes else "") + "</div>")


def fig_scale(f):
    lo, hi = float(f.get("min", 0)), float(f.get("max", 14))
    pos = lambda v: (float(v) - lo) / (hi - lo) * 100
    ticks = "".join(f'<span style="left:{pos(v):.2f}%">{v}</span>' for v in range(int(lo), int(hi) + 1, int(f.get("step", 1))))
    items = sorted(f.get("items") or [], key=lambda it: float(it.get("at", it.get("from", 0))))
    marks, last = "", {}
    for it in items:
        a = float(it.get("from", it.get("at")))
        b = float(it.get("to", it.get("at")))
        c = (pos(a) + pos(b)) / 2
        lv = 0
        while lv in last and c - last[lv] < 24:
            lv += 1
        last[lv] = c
        span = f'<i class="nf-range" style="left:{pos(a):.2f}%;width:{max(.8, pos(b) - pos(a)):.2f}%"></i>' if "from" in it else f'<i class="nf-dot" style="left:{c:.2f}%"></i>'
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
    return (f'<div class="nf-scale" style="--lv:{lv}"><div class="nf-marks">{marks}</div>'
            f'<div class="nf-bar"><i class="nf-grad"></i>{midm}</div><div class="nf-ticks">{ticks}</div>'
            f'<div class="nf-ends"><span>← {esc(f.get("left", ""))}</span><span>{esc(f.get("right", ""))} →</span></div></div>'
            + (f'<div class="nf-pairs">{pairs}</div>' if pairs else ""))


def fig_compare(f):
    cols = f.get("cols") or []
    subs = f.get("sub") or [""] * len(cols)
    rows = f.get("rows") or []
    n = len(cols)
    labels = "".join(f'<div class="nf-c-l">{esc(r[0])}</div>' for r in rows)
    out = f'<div class="nf-cmp" style="--n:{n};--r:{len(rows)}"><div class="nf-c-col nf-c-lab" aria-hidden="true"><div class="nf-c-h"></div>{labels}</div>'
    for i, c in enumerate(cols):
        cells = "".join(f'<div class="nf-c-v"><span class="nf-c-k">{esc(r[0])}</span>{inline(r[i + 1] if i + 1 < len(r) else "")}</div>' for r in rows)
        out += (f'<div class="nf-c-col"><div class="nf-c-h"><span class="nf-c-no">{chr(65 + i)}</span><b>{esc(c)}</b>'
                + (f'<small>{esc(subs[i])}</small>' if i < len(subs) and subs[i] else "") + f'</div>{cells}</div>')
    return out + "</div>"


def fig_steps(f):
    items = f.get("items") or []
    li = "".join(f'<li><span class="nf-s-no">{i + 1:02d}</span><b>{inline(it[0])}</b><span>{inline(it[1]) if len(it) > 1 else ""}</span></li>' for i, it in enumerate(items))
    return f'<ol class="nf-steps" style="--n:{len(items)}">{li}</ol>'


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
    return (f'<figure class="nf nf-{t} rv"><figcaption><span class="nf-no">Fig. {no}</span><span class="nf-kind">{KIND_JA[t]}</span>'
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
