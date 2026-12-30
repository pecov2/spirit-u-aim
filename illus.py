"""Myon のイラスト部品(70年代サイケ × シルクスクリーン風)。すべて SVG 文字列で返す。

art(motif, bg, seed, w, h, uid)  記事のアイキャッチやカテゴリーの絵
hero(uid)                         トップページのメインビジュアル
モチーフ: sun moon planet eye flower tree torii pyramid head atom galaxy
"""
import math, random
import art4

Y, O, P, G, C = "#F5D66D", "#E87950", "#D985A5", "#78966B", "#F4EBD5"
B = "#2A2321"      # 線(インク)
NIGHT = "#33305A"  # 夜空
RED, BLUE, LAV = "#E5502E", "#3C64C8", "#C9B6F2"
SW = 3  # 線の太さ(細めの手描き風)

# 背景色ごとの、模様・ずれ(版ずれ)・図柄の配色
SCHEME = {
    Y: dict(alt="#EFC54E", off=O, fills=[O, P, G, C]),
    O: dict(alt="#DE6A40", off=B, fills=[Y, C, P, G]),
    P: dict(alt="#CF7497", off=B, fills=[Y, C, O, G]),
    G: dict(alt="#6B8A5F", off=B, fills=[Y, C, P, O]),
    C: dict(alt="#EDE0C2", off=P, fills=[O, Y, G, P]),
    NIGHT: dict(alt="#3E3A6A", off="#221F3E", fills=[Y, P, O, C]),
    LAV: dict(alt="#BBA5EC", off=BLUE, fills=[Y, O, P, C]),
}
MOTIFS = ["sun", "moon", "planet", "eye", "flower", "tree", "torii", "pyramid", "head", "atom", "galaxy",
          "bell", "lotus", "gem", "meteor", "candle", "citrus", "book", "sheep", "sprig", "broom", "mochi", "hourglass",
          "snow", "taru", "bowl", "soba", "fish", "letter", "calendar", "deer", "santa", "orion", "constellation", "kame", "takarabune", "fude", "zakuro", "orbit", "oke", "tori", "kadomatsu", "omikuji", "sakazuki", "jubako", "hashi", "kozuchi", "biwa", "eclipse", "number"] + art4.NAMES


def f(x):
    return f"{x:.1f}"


def blob(cx, cy, r, rnd, amp=0.05, n=12):
    """少し歪んだ有機的な円(なめらかな閉曲線)。"""
    pts = []
    for i in range(n):
        a = 2 * math.pi * i / n
        rr = r * (1 + rnd.uniform(-amp, amp))
        pts.append((cx + rr * math.cos(a), cy + rr * math.sin(a)))
    return smooth(pts)


def smooth(pts):
    n = len(pts)
    d = f"M{f(pts[0][0])} {f(pts[0][1])}"
    for i in range(n):
        p0, p1, p2, p3 = pts[i - 1], pts[i], pts[(i + 1) % n], pts[(i + 2) % n]
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        d += f"C{f(c1[0])} {f(c1[1])} {f(c2[0])} {f(c2[1])} {f(p2[0])} {f(p2[1])}"
    return d + "Z"


def shape(d, fill, off, dx=6, dy=6, sw=SW, extra=""):
    """版ずれ風: 下に色を少しずらした影、上に線画の図形。"""
    dx, dy = dx * .5, dy * .5
    return (f'<path d="{d}" fill="{off}" opacity=".85" transform="translate({dx} {dy})"/>'
            f'<path d="{d}" fill="{fill}" stroke="{B}" stroke-width="{sw}" stroke-linejoin="round" {extra}/>')


def star(x, y, r, fill=C, sw=3):
    d = (f"M{f(x)} {f(y-r)}Q{f(x+r*.18)} {f(y-r*.18)} {f(x+r)} {f(y)}Q{f(x+r*.18)} {f(y+r*.18)} {f(x)} {f(y+r)}"
         f"Q{f(x-r*.18)} {f(y+r*.18)} {f(x-r)} {f(y)}Q{f(x-r*.18)} {f(y-r*.18)} {f(x)} {f(y-r)}Z")
    return f'<path class="tw" d="{d}" fill="{fill}" stroke="{B}" stroke-width="{sw}" stroke-linejoin="round"/>'


def face(cx, cy, s, sleepy=True):
    e = (f'<path d="M{f(cx-s*.42)} {f(cy-s*.05)}q{f(s*.14)} {f(s*.14)} {f(s*.28)} 0M{f(cx+s*.14)} {f(cy-s*.05)}q{f(s*.14)} {f(s*.14)} {f(s*.28)} 0" '
         f'fill="none" stroke="{B}" stroke-width="{SW-1}" stroke-linecap="round"/>' if sleepy else
         f'<circle cx="{f(cx-s*.28)}" cy="{f(cy-s*.05)}" r="{f(s*.07)}" fill="{B}"/><circle cx="{f(cx+s*.28)}" cy="{f(cy-s*.05)}" r="{f(s*.07)}" fill="{B}"/>')
    return (e + f'<path d="M{f(cx-s*.22)} {f(cy+s*.28)}q{f(s*.22)} {f(s*.2)} {f(s*.44)} 0" fill="none" stroke="{B}" stroke-width="{SW-1}" stroke-linecap="round"/>'
            f'<circle cx="{f(cx-s*.5)}" cy="{f(cy+s*.2)}" r="{f(s*.1)}" fill="{P}" opacity=".8"/><circle cx="{f(cx+s*.5)}" cy="{f(cy+s*.2)}" r="{f(s*.1)}" fill="{P}" opacity=".8"/>')


# ---------- 背景 ----------
def background(kind, w, h, bg, rnd, uid, cx, cy):
    sc = SCHEME[bg]
    out = f'<rect width="{w}" height="{h}" fill="{bg}"/>'
    if kind == "rays":
        n = 18
        for i in range(0, n, 2):
            a1, a2 = 2 * math.pi * i / n, 2 * math.pi * (i + 1) / n
            R = max(w, h) * 1.2
            out += f'<path d="M{f(cx)} {f(cy)}L{f(cx+R*math.cos(a1))} {f(cy+R*math.sin(a1))}L{f(cx+R*math.cos(a2))} {f(cy+R*math.sin(a2))}Z" fill="{sc["alt"]}"/>'
    elif kind == "rings":
        R = max(w, h) * 0.95
        cols = [sc["alt"], bg]
        k = 0
        while R > 40:
            out += f'<path d="{blob(cx, cy, R, rnd, 0.025, 16)}" fill="{cols[k % 2]}"/>'
            R -= 26
            k += 1
    elif kind == "waves":
        cols = [Y, O, P, G] if bg in (C, NIGHT) else [sc["alt"], C, sc["fills"][0], sc["fills"][2]]
        bh = 22
        y0 = h * 0.62
        for i, c in enumerate(cols):
            y = y0 + i * bh
            d = f"M0 {f(y)}"
            for x in range(0, w + 60, 60):
                d += f"Q{f(x+15)} {f(y-12)} {f(x+30)} {f(y)}T{f(x+60)} {f(y)}"
            d += f"V{h}H0Z"
            out += f'<path d="{d}" fill="{c}" stroke="{B}" stroke-width="3"/>'
    else:  # dots
        out += (f'<defs><pattern id="{uid}d" width="14" height="14" patternUnits="userSpaceOnUse">'
                f'<circle cx="7" cy="7" r="2.4" fill="{sc["alt"]}"/></pattern></defs><rect width="{w}" height="{h}" fill="url(#{uid}d)"/>')
    return out


# ---------- モチーフ ----------
def motif(name, cx, cy, s, bg, rnd):
    sc = SCHEME[bg]
    off, F = sc["off"], sc["fills"]
    o = ""
    if name == "sun":
        rays = ""
        n = 14
        for i in range(n):
            a = 2 * math.pi * i / n + rnd.uniform(-.05, .05)
            r1, r2 = s * 1.05, s * (1.55 if i % 2 else 1.35)
            w_ = 0.16
            pts = [(cx + r1 * math.cos(a - w_), cy + r1 * math.sin(a - w_)), (cx + r2 * math.cos(a), cy + r2 * math.sin(a)),
                   (cx + r1 * math.cos(a + w_), cy + r1 * math.sin(a + w_))]
            rays += shape(f"M{f(pts[0][0])} {f(pts[0][1])}Q{f(pts[1][0]+rnd.uniform(-6,6))} {f(pts[1][1])} {f(pts[1][0])} {f(pts[1][1])}Q{f(pts[1][0])} {f(pts[1][1]+rnd.uniform(-6,6))} {f(pts[2][0])} {f(pts[2][1])}Z",
                          O if bg != O else Y, off, 4, 4, 4)
        o += f'<g class="spin" style="transform-origin:{f(cx)}px {f(cy)}px">{rays}</g>'
        o += shape(blob(cx, cy, s, rnd, .03), Y if bg != Y else C, off)
        o += face(cx, cy, s * .9)
    elif name == "moon":
        d = (f"M{f(cx+s*.35)} {f(cy-s*.94)}A{f(s)} {f(s)} 0 1 0 {f(cx+s*.35)} {f(cy+s*.94)}"
             f"A{f(s*.78)} {f(s*.78)} 0 1 1 {f(cx+s*.35)} {f(cy-s*.94)}Z")
        o += shape(d, Y if bg != Y else C, off)
        o += f'<path d="M{f(cx-s*.92)} {f(cy-s*.06)}q{f(s*.11)} {f(s*.11)} {f(s*.22)} 0" fill="none" stroke="{B}" stroke-width="{SW-1}" stroke-linecap="round"/>'
        o += f'<circle cx="{f(cx-s*.74)}" cy="{f(cy+s*.24)}" r="{f(s*.08)}" fill="{P}"/>'
        for k in range(3):
            o += star(cx + s * (0.9 + k * .35), cy - s * (0.7 - k * .55), s * (.16 - k * .03), C)
    elif name == "planet":
        rx, ry = s * 1.75, s * .48
        back = f"M{f(cx-rx)} {f(cy)}A{f(rx)} {f(ry)} -12 0 1 {f(cx+rx)} {f(cy)}"
        front = f"M{f(cx-rx)} {f(cy)}A{f(rx)} {f(ry)} -12 0 0 {f(cx+rx)} {f(cy)}"
        o += f'<g transform="rotate(-14 {f(cx)} {f(cy)})"><path d="{back}" fill="none" stroke="{B}" stroke-width="{SW+8}"/><path d="{back}" fill="none" stroke="{F[0]}" stroke-width="{SW+1}"/></g>'
        o += shape(blob(cx, cy, s, rnd, .02), F[1], off)
        o += f'<path d="M{f(cx-s*.85)} {f(cy-s*.35)}Q{f(cx)} {f(cy-s*.6)} {f(cx+s*.85)} {f(cy-s*.35)}" fill="none" stroke="{F[2]}" stroke-width="{f(s*.16)}" stroke-linecap="round"/>'
        o += f'<g transform="rotate(-14 {f(cx)} {f(cy)})"><path d="{front}" fill="none" stroke="{B}" stroke-width="{SW+8}"/><path d="{front}" fill="none" stroke="{F[0]}" stroke-width="{SW+1}"/></g>'
    elif name == "eye":
        for i in range(12):
            a = 2 * math.pi * i / 12
            o += f'<path d="M{f(cx+s*1.35*math.cos(a))} {f(cy+s*.95*math.sin(a))}L{f(cx+s*1.75*math.cos(a))} {f(cy+s*1.3*math.sin(a))}" stroke="{B}" stroke-width="{SW}" stroke-linecap="round"/>'
        d = f"M{f(cx-s*1.3)} {f(cy)}Q{f(cx)} {f(cy-s*1.25)} {f(cx+s*1.3)} {f(cy)}Q{f(cx)} {f(cy+s*1.25)} {f(cx-s*1.3)} {f(cy)}Z"
        o += shape(d, C, off)
        o += f'<g class="pupil"><circle cx="{f(cx)}" cy="{f(cy)}" r="{f(s*.55)}" fill="{F[2] if F[2]!=C else G}" stroke="{B}" stroke-width="{SW}"/>'
        o += f'<circle cx="{f(cx)}" cy="{f(cy)}" r="{f(s*.26)}" fill="{B}"/><circle cx="{f(cx+s*.16)}" cy="{f(cy-s*.16)}" r="{f(s*.1)}" fill="{C}"/></g>'
    elif name == "flower":
        pc = F[0] if F[0] != bg else F[1]
        for i in range(8):
            a = 360 * i / 8
            o += f'<g transform="rotate({a:.0f} {f(cx)} {f(cy)})">{shape(blob(cx, cy - s*.62, s*.42, rnd, .06, 10), pc, off, 4, 4)}</g>'
        o += shape(blob(cx, cy, s * .42, rnd, .05), Y if bg != Y else O, off, 4, 4)
        o += face(cx, cy, s * .4, sleepy=False)
    elif name == "tree":
        o += shape(f"M{f(cx-s*.16)} {f(cy+s*1.4)}L{f(cx-s*.1)} {f(cy+s*.1)}L{f(cx+s*.1)} {f(cy+s*.1)}L{f(cx+s*.2)} {f(cy+s*1.4)}Z", B, off, 4, 4)
        for (dx, dy, r, c) in [(-.5, -.1, .55, F[2]), (.5, -.1, .55, F[2]), (0, -.6, .7, G if bg != G else F[1])]:
            o += shape(blob(cx + dx * s, cy + dy * s, r * s, rnd, .07), c, off, 5, 5)
        for k in range(5):
            o += f'<circle cx="{f(cx+rnd.uniform(-.8,.8)*s)}" cy="{f(cy+rnd.uniform(-.9,.2)*s)}" r="{f(s*.08)}" fill="{O}" stroke="{B}" stroke-width="3"/>'
    elif name == "torii":
        red = O if bg != O else C
        o += shape(f"M{f(cx-s*1.5)} {f(cy-s*1.0)}Q{f(cx)} {f(cy-s*.75)} {f(cx+s*1.5)} {f(cy-s*1.0)}L{f(cx+s*1.4)} {f(cy-s*.7)}Q{f(cx)} {f(cy-s*.5)} {f(cx-s*1.4)} {f(cy-s*.7)}Z", red, off)
        o += shape(f"M{f(cx-s*1.15)} {f(cy-s*.32)}H{f(cx+s*1.15)}V{f(cy-s*.12)}H{f(cx-s*1.15)}Z", red, off, 5, 5)
        o += shape(f"M{f(cx-s*.95)} {f(cy-s*.62)}L{f(cx-s*.72)} {f(cy-s*.62)}L{f(cx-s*.68)} {f(cy+s*1.3)}L{f(cx-s*1.0)} {f(cy+s*1.3)}Z", red, off, 5, 5)
        o += shape(f"M{f(cx+s*.72)} {f(cy-s*.62)}L{f(cx+s*.95)} {f(cy-s*.62)}L{f(cx+s*1.0)} {f(cy+s*1.3)}L{f(cx+s*.68)} {f(cy+s*1.3)}Z", red, off, 5, 5)
        o += f'<path d="M{f(cx-s*.06)} {f(cy-s*.65)}h{f(s*.12)}v{f(s*.35)}h{f(-s*.12)}Z" fill="{B}"/>'
    elif name == "pyramid":
        d = f"M{f(cx)} {f(cy-s*1.1)}L{f(cx+s*1.4)} {f(cy+s*1.0)}L{f(cx-s*1.4)} {f(cy+s*1.0)}Z"
        o += shape(d, Y if bg != Y else O, off)
        for k in range(1, 4):
            yy = cy - s * 1.1 + k * s * .52
            hw = s * 1.4 * (k * .52) / 2.1
            o += f'<path d="M{f(cx-hw)} {f(yy)}H{f(cx+hw)}" stroke="{B}" stroke-width="3"/>'
        o += f'<path d="M{f(cx-s*.32)} {f(cy-s*.3)}Q{f(cx)} {f(cy-s*.58)} {f(cx+s*.32)} {f(cy-s*.3)}Q{f(cx)} {f(cy-s*.02)} {f(cx-s*.32)} {f(cy-s*.3)}Z" fill="{C}" stroke="{B}" stroke-width="3"/><circle cx="{f(cx)}" cy="{f(cy-s*.3)}" r="{f(s*.1)}" fill="{B}"/>'
    elif name == "head":
        d = (f"M{f(cx+s*.55)} {f(cy+s*1.35)}C{f(cx+s*.5)} {f(cy+s*.9)} {f(cx+s*.55)} {f(cy+s*.7)} {f(cx+s*.75)} {f(cy+s*.55)}"
             f"C{f(cx+s*.95)} {f(cy+s*.45)} {f(cx+s*.85)} {f(cy+s*.25)} {f(cx+s*.95)} {f(cy+s*.15)}C{f(cx+s*1.08)} {f(cy+s*.05)} {f(cx+s*.95)} {f(cy-s*.05)} {f(cx+s*.92)} {f(cy-s*.2)}"
             f"C{f(cx+s*.95)} {f(cy-s*.9)} {f(cx+s*.35)} {f(cy-s*1.25)} {f(cx-s*.25)} {f(cy-s*1.15)}C{f(cx-s*.95)} {f(cy-s*1.05)} {f(cx-s*1.2)} {f(cy-s*.35)} {f(cx-s*.95)} {f(cy+s*.25)}"
             f"C{f(cx-s*.8)} {f(cy+s*.6)} {f(cx-s*.75)} {f(cy+s*.95)} {f(cx-s*.8)} {f(cy+s*1.35)}Z")
        o += shape(d, F[1] if F[1] != bg else F[0], off)
        sp = f"M{f(cx-s*.15)} {f(cy-s*.35)}"
        for k in range(1, 22):
            a = k * .55
            r = s * .04 * k
            sp += f"L{f(cx-s*.15+r*math.cos(a))} {f(cy-s*.35+r*math.sin(a))}"
        o += f'<path d="{sp}" fill="none" stroke="{B}" stroke-width="{SW-1}" stroke-linecap="round" stroke-linejoin="round"/>'
    elif name == "atom":
        for a in (0, 60, 120):
            o += f'<ellipse cx="{f(cx)}" cy="{f(cy)}" rx="{f(s*1.45)}" ry="{f(s*.5)}" fill="none" stroke="{B}" stroke-width="{SW+6}" transform="rotate({a} {f(cx)} {f(cy)})"/>'
            o += f'<ellipse cx="{f(cx)}" cy="{f(cy)}" rx="{f(s*1.45)}" ry="{f(s*.5)}" fill="none" stroke="{F[a//60 % 4]}" stroke-width="{SW}" transform="rotate({a} {f(cx)} {f(cy)})"/>'
        o += shape(blob(cx, cy, s * .3, rnd, .05), O if bg != O else Y, off, 4, 4)
        o += f'<circle cx="{f(cx+s*1.45)}" cy="{f(cy)}" r="{f(s*.12)}" fill="{C}" stroke="{B}" stroke-width="3"/>'
    elif name == "galaxy":
        for arm in range(3):
            d = ""
            for k in range(28):
                a = arm * 2 * math.pi / 3 + k * .19
                r = s * .06 * k
                d += ("M" if k == 0 else "L") + f"{f(cx+r*math.cos(a))} {f(cy+r*math.sin(a)*.75)}"
            o += f'<path d="{d}" fill="none" stroke="{B}" stroke-width="{SW+7}" stroke-linecap="round"/><path d="{d}" fill="none" stroke="{F[arm]}" stroke-width="{SW+1}" stroke-linecap="round"/>'
        o += f'<circle cx="{f(cx)}" cy="{f(cy)}" r="{f(s*.2)}" fill="{Y}" stroke="{B}" stroke-width="{SW}"/>'
    else:
        o += motif2(name, cx, cy, s, bg, rnd, F, off)
    return f'<g class="mo">{o}</g>'



def _pick(c, bg, alt):
    return c if c != bg else alt


def petal(cx, cy, w, h, ang):
    """根もとが (cx, cy) で、先が上を向いた花びら。ang 度だけ回す。"""
    d = f"M0 0C{f(-w)} {f(-h*.3)} {f(-w*.6)} {f(-h*.85)} 0 {f(-h)}C{f(w*.6)} {f(-h*.85)} {f(w)} {f(-h*.3)} 0 0Z"
    return d, f'transform="translate({f(cx)} {f(cy)}) rotate({ang:.0f})"'


def scallop(cx, cy, rx, ry, n, rnd):
    """もこもこの雲形(羊の毛など)。"""
    pts = [(cx + rx * math.cos(2 * math.pi * i / n) * (1 + rnd.uniform(-.04, .04)), cy + ry * math.sin(2 * math.pi * i / n)) for i in range(n)]
    d = f"M{f(pts[0][0])} {f(pts[0][1])}"
    for i in range(n):
        x2, y2 = pts[(i + 1) % n]
        r = math.hypot(x2 - pts[i][0], y2 - pts[i][1]) * .62
        d += f"A{f(r)} {f(r)} 0 0 1 {f(x2)} {f(y2)}"
    return d + "Z"


def motif2(name, cx, cy, s, bg, rnd, F, off):
    """追加のモチーフ(行事や話題に合わせた絵)。"""
    o = ""
    ln = f'stroke="{B}" stroke-width="{SW}" stroke-linecap="round" stroke-linejoin="round" fill="none"'
    if name == "bell":   # 梵鐘と撞木、ひびく音
        body = (f"M{f(cx-s*.62)} {f(cy-s*.85)}Q{f(cx-s*.66)} {f(cy-s*1.22)} {f(cx)} {f(cy-s*1.24)}Q{f(cx+s*.66)} {f(cy-s*1.22)} {f(cx+s*.62)} {f(cy-s*.85)}"
                f"L{f(cx+s*.8)} {f(cy+s*.86)}Q{f(cx+s*.9)} {f(cy+s*1.04)} {f(cx+s*.78)} {f(cy+s*1.08)}H{f(cx-s*.78)}Q{f(cx-s*.9)} {f(cy+s*1.04)} {f(cx-s*.8)} {f(cy+s*.86)}Z")
        o += shape(f"M{f(cx-s*.2)} {f(cy-s*1.2)}V{f(cy-s*1.48)}Q{f(cx)} {f(cy-s*1.66)} {f(cx+s*.2)} {f(cy-s*1.48)}V{f(cy-s*1.2)}", _pick(Y, bg, O), off, 4, 4)
        o += shape(body, _pick(G, bg, Y), off)
        for yy, hw in ((-.42, .69), (.5, .77)):
            o += f'<path d="M{f(cx-s*hw)} {f(cy+s*yy)}H{f(cx+s*hw)}" {ln}/>'
        o += f'<path d="M{f(cx)} {f(cy-s*.42)}V{f(cy+s*.5)}" {ln}/>'
        for i in range(3):
            for j in range(2):
                o += f'<circle cx="{f(cx-s*.46+i*s*.12)}" cy="{f(cy-s*.95+j*s*.2)}" r="{f(s*.045)}" fill="{B}"/><circle cx="{f(cx+s*.22+i*s*.12)}" cy="{f(cy-s*.95+j*s*.2)}" r="{f(s*.045)}" fill="{B}"/>'
        o += f'<circle cx="{f(cx)}" cy="{f(cy+s*.2)}" r="{f(s*.14)}" fill="{_pick(Y, bg, C)}" stroke="{B}" stroke-width="3"/>'
        o += f'<path d="M{f(cx+s*1.35)} {f(cy-s*1.5)}V{f(cy+s*.05)}M{f(cx+s*1.95)} {f(cy-s*1.5)}V{f(cy+s*.05)}" stroke="{B}" stroke-width="2.5"/>'
        o += shape(f"M{f(cx+s*1.0)} {f(cy+s*.02)}H{f(cx+s*2.15)}Q{f(cx+s*2.25)} {f(cy+s*.17)} {f(cx+s*2.15)} {f(cy+s*.32)}H{f(cx+s*1.0)}Q{f(cx+s*.92)} {f(cy+s*.17)} {f(cx+s*1.0)} {f(cy+s*.02)}Z", _pick(O, bg, Y), off, 4, 4)
        for k in range(3):
            r = s * (1.15 + k * .3)
            o += f'<path class="ring-w" style="animation-delay:-{k*.5:.1f}s" d="M{f(cx-r*.72)} {f(cy-r*.5)}Q{f(cx-r)} {f(cy+s*.1)} {f(cx-r*.72)} {f(cy+r*.62)}" {ln}/>'
    elif name == "lotus":   # 蓮の花と水
        pc, pc2 = _pick(P, bg, C), _pick(C, bg, Y)
        for ang, w, h, c in ((-62, .42, 1.0, pc2), (62, .42, 1.0, pc2), (-32, .45, 1.3, pc), (32, .45, 1.3, pc), (0, .5, 1.55, pc)):
            d, tr = petal(cx, cy + s * .55, s * w, s * h, ang)
            o += shape(d, c, off, 4, 4, extra=tr)
        o += f'<path d="M{f(cx-s*.25)} {f(cy-s*.2)}Q{f(cx)} {f(cy-s*.55)} {f(cx+s*.25)} {f(cy-s*.2)}" {ln}/>'
        d = f"M{f(cx-s*1.75)} {f(cy+s*.62)}"
        for k in range(7):
            d += f"q{f(s*.25)} {f(-s*.18)} {f(s*.5)} 0"
        o += f'<path d="{d}" {ln}/>'
        o += shape(f"M{f(cx-s*1.5)} {f(cy+s*.95)}Q{f(cx-s*.8)} {f(cy+s*.72)} {f(cx-s*.2)} {f(cy+s*.98)}Q{f(cx-s*.8)} {f(cy+s*1.25)} {f(cx-s*1.5)} {f(cy+s*.95)}Z", _pick(G, bg, Y), off, 4, 4)
        o += shape(f"M{f(cx+s*.4)} {f(cy+s*1.0)}Q{f(cx+s*1.1)} {f(cy+s*.75)} {f(cx+s*1.7)} {f(cy+s*1.02)}Q{f(cx+s*1.1)} {f(cy+s*1.28)} {f(cx+s*.4)} {f(cy+s*1.0)}Z", _pick(G, bg, Y), off, 4, 4)
    elif name == "gem":   # カットした宝石ときらめき
        gc = "#5B7FD6" if bg != NIGHT else "#7FA0EE"
        t, g, b = cy - s * .82, cy - s * .12, cy + s * 1.22
        o += shape(f"M{f(cx-s*.62)} {f(t)}H{f(cx+s*.62)}L{f(cx+s*1.25)} {f(g)}L{f(cx)} {f(b)}L{f(cx-s*1.25)} {f(g)}Z", gc, off)
        o += f'<path d="M{f(cx-s*.62)} {f(t)}L{f(cx-s*.32)} {f(g)}L{f(cx)} {f(t)}L{f(cx+s*.32)} {f(g)}L{f(cx+s*.62)} {f(t)}" fill="{LAV}" stroke="{B}" stroke-width="3" stroke-linejoin="round"/>'
        o += f'<path d="M{f(cx-s*1.25)} {f(g)}H{f(cx+s*1.25)}M{f(cx-s*.32)} {f(g)}L{f(cx)} {f(b)}L{f(cx+s*.32)} {f(g)}" {ln}/>'
        o += f'<path d="M{f(cx-s*.5)} {f(t+s*.12)}L{f(cx-s*.32)} {f(g-s*.06)}" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/>'
        o += star(cx + s * 1.35, cy - s * .95, s * .26, Y, 2.5) + star(cx - s * 1.45, cy + s * .55, s * .2, C, 2.5) + star(cx + s * .95, cy + s * .95, s * .14, Y, 2)
    elif name == "meteor":   # 流れ星
        for k, (dx, dy, L, c) in enumerate(((-.2, -.35, 2.3, Y), (.75, .55, 1.6, _pick(P, bg, C)), (-1.0, .75, 1.2, _pick(C, bg, O)))):
            hx, hy = cx + dx * s + s * .4, cy + dy * s + s * .2
            a = math.radians(-140)
            tx, ty = hx + L * s * math.cos(a), hy + L * s * math.sin(a)
            nx, ny = -math.sin(a), math.cos(a)
            wd = s * .2
            d = f"M{f(hx+nx*wd)} {f(hy+ny*wd)}L{f(tx)} {f(ty)}L{f(hx-nx*wd)} {f(hy-ny*wd)}Z"
            o += f'<g class="shoot" style="animation-delay:-{k*.9:.1f}s">' + shape(d, c, off, 4, 4) + star(hx, hy, s * (.42 - k * .07), c, 3) + '</g>'
        o += f'<circle cx="{f(cx-s*1.3)}" cy="{f(cy-s*1.1)}" r="{f(s*.09)}" fill="{C}" stroke="{B}" stroke-width="2.5"/><circle cx="{f(cx+s*1.4)}" cy="{f(cy-s*.9)}" r="{f(s*.07)}" fill="{Y}" stroke="{B}" stroke-width="2.5"/>'
    elif name == "candle":   # ろうそくと灯(光の祭り)
        o += f'<circle class="glow" cx="{f(cx)}" cy="{f(cy-s*.95)}" r="{f(s*.95)}" fill="{Y}" opacity=".35"/>'
        for x0, top, wd, c in ((cx - s * .95, cy - s * .05, .42, _pick(P, bg, C)), (cx, cy - s * .55, .55, _pick(C, bg, Y)), (cx + s * .95, cy + s * .2, .4, _pick(O, bg, Y))):
            w = s * wd
            o += shape(f"M{f(x0-w)} {f(top)}Q{f(x0)} {f(top-s*.1)} {f(x0+w)} {f(top)}V{f(cy+s*1.25)}H{f(x0-w)}Z", c, off, 4, 4)
            o += f'<path d="M{f(x0-w*.5)} {f(top-s*.02)}q{f(w*.1)} {f(s*.35)} {f(w*.3)} {f(s*.3)}" {ln}/>'
            fl = f"M{f(x0)} {f(top-s*.62)}Q{f(x0+w*.75)} {f(top-s*.25)} {f(x0)} {f(top-s*.1)}Q{f(x0-w*.75)} {f(top-s*.25)} {f(x0)} {f(top-s*.62)}Z"
            o += f'<g class="flick" style="transform-origin:{f(x0)}px {f(top-s*.1)}px">' + shape(fl, Y, O, 3, 3) + f'<path d="M{f(x0)} {f(top-s*.38)}q{f(w*.22)} {f(s*.12)} 0 {f(s*.2)}q{f(-w*.22)} {f(-s*.08)} 0 {f(-s*.2)}Z" fill="{O}"/></g>'
        o += f'<path d="M{f(cx-s*1.7)} {f(cy+s*1.25)}H{f(cx+s*1.7)}" stroke="{B}" stroke-width="{SW+1}" stroke-linecap="round"/>'
    elif name == "citrus":   # ゆず(湯気と葉)
        yc = _pick(Y, bg, O)
        for x0, y0, r in ((cx - s * .45, cy + s * .25, s * .82), (cx + s * .85, cy + s * .55, s * .52)):
            o += shape(blob(x0, y0, r, rnd, .05, 12), yc, off)
            for _ in range(7):
                a, rr = rnd.uniform(0, 6.28), rnd.uniform(.2, .75) * r
                o += f'<circle cx="{f(x0+rr*math.cos(a))}" cy="{f(y0+rr*math.sin(a))}" r="2.2" fill="{B}" opacity=".45"/>'
            o += f'<path d="M{f(x0-s*.04)} {f(y0-r)}q{f(s*.02)} {f(-s*.12)} {f(s*.1)} {f(-s*.16)}" {ln}/>'
        o += shape(f"M{f(cx-s*.36)} {f(cy-s*.64)}Q{f(cx+s*.2)} {f(cy-s*1.25)} {f(cx+s*.85)} {f(cy-s*.95)}Q{f(cx+s*.3)} {f(cy-s*.45)} {f(cx-s*.36)} {f(cy-s*.64)}Z", _pick(G, bg, C), off, 4, 4)
        o += f'<path d="M{f(cx-s*.3)} {f(cy-s*.66)}Q{f(cx+s*.25)} {f(cy-s*.9)} {f(cx+s*.72)} {f(cy-s*.93)}" stroke="{B}" stroke-width="2" fill="none"/>'
        for k, x0 in enumerate((cx - s * 1.25, cx + s * 1.25, cx + s * 1.62)):
            o += f'<path class="steam" style="animation-delay:-{k*.8:.1f}s" d="M{f(x0)} {f(cy-s*.25)}q{f(-s*.18)} {f(-s*.22)} 0 {f(-s*.44)}t0 {f(-s*.44)}" {ln}/>'
    elif name == "book":   # ひらいたノートとペン
        cv = _pick(F[0], bg, F[1])
        o += shape(f"M{f(cx-s*1.55)} {f(cy-s*.72)}V{f(cy+s*1.02)}Q{f(cx-s*.7)} {f(cy+s*.88)} {f(cx)} {f(cy+s*1.12)}Q{f(cx+s*.7)} {f(cy+s*.88)} {f(cx+s*1.55)} {f(cy+s*1.02)}V{f(cy-s*.72)}Z", cv, off)
        for sg in (-1, 1):
            o += shape(f"M{f(cx)} {f(cy+s*.98)}Q{f(cx+sg*s*.62)} {f(cy+s*.74)} {f(cx+sg*s*1.4)} {f(cy+s*.88)}V{f(cy-s*.86)}Q{f(cx+sg*s*.62)} {f(cy-s*1.02)} {f(cx)} {f(cy-s*.76)}Z", C if bg != C else "#fff", off, 3, 3)
            for k in range(4):
                yy = cy - s * .45 + k * s * .32
                o += f'<path d="M{f(cx+sg*s*.25)} {f(yy)}Q{f(cx+sg*s*.7)} {f(yy-s*.08)} {f(cx+sg*s*1.18)} {f(yy+s*.02)}" stroke="{B}" stroke-width="2" fill="none" opacity=".55"/>'
        o += f'<g transform="rotate(35 {f(cx+s*1.2)} {f(cy-s*.5)})">' + shape(f"M{f(cx+s*1.08)} {f(cy-s*1.6)}H{f(cx+s*1.32)}V{f(cy+s*.2)}L{f(cx+s*1.2)} {f(cy+s*.45)}L{f(cx+s*1.08)} {f(cy+s*.2)}Z", _pick(O, bg, Y), off, 3, 3) + '</g>'
        o += star(cx - s * .9, cy - s * 1.25, s * .22, Y, 2.5)
    elif name == "sheep":   # ひつじ(干支)
        o += shape(scallop(cx - s * .15, cy + s * .1, s * 1.05, s * .72, 13, rnd), C if bg != C else "#fff", off)
        for x0 in (-.75, -.35, .25, .6):
            o += f'<path d="M{f(cx+x0*s)} {f(cy+s*.72)}V{f(cy+s*1.15)}" stroke="{B}" stroke-width="{SW+4}" stroke-linecap="round"/>'
        hx, hy = cx + s * 1.0, cy - s * .2
        o += shape(blob(hx, hy, s * .42, rnd, .03, 10), B, off, 3, 3)
        o += shape(f"M{f(hx-s*.3)} {f(hy-s*.25)}Q{f(hx-s*.75)} {f(hy-s*.45)} {f(hx-s*.55)} {f(hy-s*.05)}Z", B, off, 2, 2)
        o += f'<path d="M{f(hx+s*.15)} {f(hy-s*.35)}q{f(s*.45)} {f(-s*.25)} {f(s*.45)} {f(s*.12)}q{f(-s*.05)} {f(s*.25)} {f(-s*.28)} {f(s*.1)}" fill="none" stroke="{_pick(Y, bg, O)}" stroke-width="{SW+3}" stroke-linecap="round"/>'
        o += f'<circle cx="{f(hx-s*.12)}" cy="{f(hy-s*.02)}" r="{f(s*.07)}" fill="#fff"/><circle cx="{f(hx+s*.14)}" cy="{f(hy-s*.02)}" r="{f(s*.07)}" fill="#fff"/>'
        o += f'<circle cx="{f(hx)}" cy="{f(hy+s*.22)}" r="{f(s*.07)}" fill="{P}"/>'
    elif name == "sprig":   # ヤドリギ・ひいらぎの枝と実
        o += f'<path d="M{f(cx)} {f(cy+s*1.35)}Q{f(cx-s*.1)} {f(cy+s*.4)} {f(cx-s*.85)} {f(cy-s*.55)}M{f(cx-s*.05)} {f(cy+s*.55)}Q{f(cx+s*.3)} {f(cy-s*.2)} {f(cx+s*1.0)} {f(cy-s*.75)}M{f(cx-s*.4)} {f(cy+s*.05)}Q{f(cx-s*.2)} {f(cy-s*.6)} {f(cx-s*.05)} {f(cy-s*1.2)}" stroke="{B}" stroke-width="{SW+1}" fill="none" stroke-linecap="round"/>'
        lc = _pick(G, bg, F[1])
        for (x0, y0, ang) in ((-.85, -.55, -60), (-.85, -.55, 10), (1.0, -.75, 70), (1.0, -.75, -5), (-.05, -1.2, -25), (-.05, -1.2, 40), (.5, -.35, 95), (-.55, -.15, -100)):
            d, tr = petal(cx + x0 * s, cy + y0 * s, s * .22, s * .72, ang)
            o += shape(d, lc, off, 3, 3, extra=tr)
        for (x0, y0) in ((-.45, .05), (-.3, -.1), (-.32, .15), (.3, -.1), (.42, .02), (.25, .1), (.05, -.6), (-.1, -.5)):
            o += f'<circle cx="{f(cx+x0*s)}" cy="{f(cy+y0*s)}" r="{f(s*.13)}" fill="{C if bg != C else "#fff"}" stroke="{B}" stroke-width="3"/>'
    elif name == "broom":   # 竹ぼうき(すす払い)とほこり
        g = f'<g transform="rotate(-24 {f(cx)} {f(cy)})">'
        g += shape(f"M{f(cx-s*.09)} {f(cy-s*1.6)}H{f(cx+s*.09)}V{f(cy+s*.1)}H{f(cx-s*.09)}Z", _pick(Y, bg, O), off, 3, 3)
        g += shape(f"M{f(cx-s*.22)} {f(cy+s*.05)}L{f(cx+s*.22)} {f(cy+s*.05)}L{f(cx+s*.8)} {f(cy+s*1.35)}Q{f(cx)} {f(cy+s*1.5)} {f(cx-s*.8)} {f(cy+s*1.35)}Z", _pick(O, bg, Y), off)
        for k in range(-3, 4):
            g += f'<path d="M{f(cx+k*s*.05)} {f(cy+s*.15)}L{f(cx+k*s*.22)} {f(cy+s*1.38)}" stroke="{B}" stroke-width="2" opacity=".6"/>'
        g += f'<path d="M{f(cx-s*.3)} {f(cy+s*.22)}H{f(cx+s*.3)}" stroke="{B}" stroke-width="{SW+2}" stroke-linecap="round"/></g>'
        o += g
        for k in range(6):
            x0, y0 = cx + rnd.uniform(-1.6, -.4) * s, cy + rnd.uniform(.5, 1.25) * s
            o += f'<circle class="dust" style="animation-delay:-{k*.6:.1f}s" cx="{f(x0)}" cy="{f(y0)}" r="{f(s*rnd.uniform(.07,.14))}" fill="{C}" stroke="{B}" stroke-width="2"/>'
        o += star(cx + s * 1.2, cy - s * .9, s * .24, Y, 2.5) + star(cx + s * 1.6, cy - s * .35, s * .15, C, 2)
    elif name == "mochi":   # 鏡餅と三方
        wood = _pick(O, bg, Y)
        o += shape(f"M{f(cx-s*1.35)} {f(cy+s*.75)}H{f(cx+s*1.35)}L{f(cx+s*1.05)} {f(cy+s*1.35)}H{f(cx-s*1.05)}Z", wood, off, 4, 4)
        o += shape(f"M{f(cx-s*1.2)} {f(cy+s*.78)}L{f(cx)} {f(cy+s*.3)}L{f(cx+s*1.2)} {f(cy+s*.78)}Z", "#fff", off, 3, 3)
        o += f'<path d="M{f(cx-s*1.2)} {f(cy+s*.78)}L{f(cx)} {f(cy+s*.3)}L{f(cx+s*1.2)} {f(cy+s*.78)}" fill="none" stroke="{RED}" stroke-width="4"/>'
        mc = C if bg != C else "#FFFDF6"
        o += shape(f"M{f(cx-s*1.05)} {f(cy+s*.72)}Q{f(cx-s*1.1)} {f(cy+s*.05)} {f(cx)} {f(cy)}Q{f(cx+s*1.1)} {f(cy+s*.05)} {f(cx+s*1.05)} {f(cy+s*.72)}Z", mc, off)
        o += shape(f"M{f(cx-s*.78)} {f(cy+s*.08)}Q{f(cx-s*.82)} {f(cy-s*.58)} {f(cx)} {f(cy-s*.6)}Q{f(cx+s*.82)} {f(cy-s*.58)} {f(cx+s*.78)} {f(cy+s*.08)}Z", mc, off)
        o += face(cx, cy - s * .2, s * .45)
        o += shape(blob(cx, cy - s * .88, s * .3, rnd, .04, 10), _pick(O, bg, Y), off, 3, 3)
        o += shape(f"M{f(cx+s*.05)} {f(cy-s*1.15)}Q{f(cx+s*.5)} {f(cy-s*1.45)} {f(cx+s*.75)} {f(cy-s*1.2)}Q{f(cx+s*.4)} {f(cy-s*1.0)} {f(cx+s*.05)} {f(cy-s*1.15)}Z", _pick(G, bg, Y), off, 2, 2)
    elif name == "hourglass":   # 砂時計(ふり返り)
        wood = _pick(O, bg, Y)
        glass = (f"M{f(cx-s*.85)} {f(cy-s*1.15)}H{f(cx+s*.85)}Q{f(cx+s*.85)} {f(cy-s*.35)} {f(cx+s*.12)} {f(cy)}Q{f(cx+s*.85)} {f(cy+s*.35)} {f(cx+s*.85)} {f(cy+s*1.15)}"
                 f"H{f(cx-s*.85)}Q{f(cx-s*.85)} {f(cy+s*.35)} {f(cx-s*.12)} {f(cy)}Q{f(cx-s*.85)} {f(cy-s*.35)} {f(cx-s*.85)} {f(cy-s*1.15)}Z")
        o += shape(glass, "#fff" if bg != C else LAV, off)
        o += f'<path d="M{f(cx-s*.55)} {f(cy-s*.6)}Q{f(cx)} {f(cy-s*.68)} {f(cx+s*.55)} {f(cy-s*.6)}Q{f(cx+s*.4)} {f(cy-s*.2)} {f(cx)} {f(cy-s*.02)}Q{f(cx-s*.4)} {f(cy-s*.2)} {f(cx-s*.55)} {f(cy-s*.6)}Z" fill="{Y}" stroke="{B}" stroke-width="2.5"/>'
        o += f'<path d="M{f(cx-s*.75)} {f(cy+s*1.1)}Q{f(cx)} {f(cy+s*.4)} {f(cx+s*.75)} {f(cy+s*1.1)}Z" fill="{Y}" stroke="{B}" stroke-width="2.5"/>'
        o += f'<path class="sand" d="M{f(cx)} {f(cy)}V{f(cy+s*.75)}" stroke="{O}" stroke-width="3" stroke-dasharray="3 5"/>'
        o += glass.join(['<path d="', f'" fill="none" stroke="{B}" stroke-width="{SW}"/>'])
        for yy in (-1.3, 1.15):
            o += shape(f"M{f(cx-s*1.15)} {f(cy+yy*s)}H{f(cx+s*1.15)}V{f(cy+yy*s+s*.2)}H{f(cx-s*1.15)}Z", wood, off, 3, 3)
        for xx in (-1.0, 1.0):
            o += f'<path d="M{f(cx+xx*s)} {f(cy-s*1.1)}V{f(cy+s*1.15)}" stroke="{B}" stroke-width="{SW+3}" stroke-linecap="round"/>'
        o += star(cx + s * 1.55, cy - s * .6, s * .22, Y, 2.5) + star(cx - s * 1.5, cy + s * .4, s * .16, C, 2)
    else:
        o += motif3(name, cx, cy, s, bg, rnd, F, off)
    return o


def motif3(name, cx, cy, s, bg, rnd, F, off):
    """話題そのものを描いたモチーフ。中心(0,0)・半径60の座標で描き、大きさは最後に合わせる。"""
    p = lambda c, alt: _pick(c, bg, alt)
    ink = lambda d, w=SW, c=B: f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>'
    dot = lambda x, y, r, c, w=3: f'<circle cx="{x}" cy="{y}" r="{r}" fill="{c}" stroke="{B}" stroke-width="{w}"/>'
    S = lambda d, c, k=5, w=SW: shape(d, c, off, k, k, w)
    white = C if bg != C else "#FFFDF6"
    red = O if bg != O else "#FFFDF6"
    steam = "".join(f'<path class="steam" style="animation-delay:-{k*.7:.1f}s" d="M{x} -42q-10 -12 0 -23t0 -23" fill="none" stroke="{B}" stroke-width="{SW}" stroke-linecap="round"/>' for k, x in enumerate((-26, 0, 26)))
    o = ""
    if name == "snow":   # 雪の結晶
        c = white if bg != C else "#5B7FD6"
        for w, col in ((SW + 10, B), (SW + 3, c)):
            for a in range(0, 360, 60):
                o += f'<g transform="rotate({a})">{ink("M0 0V-84M0 -34l-17 -15M0 -34l17 -15M0 -58l-14 -13M0 -58l14 -13", w, col)}</g>'
        o += S("M0 -20L17.3 -10V10L0 20L-17.3 10V-10Z", p(Y, LAV), 3)
        o += star(84, -52, 14, Y, 2.5) + star(-88, 40, 11, white, 2)
    elif name == "taru":   # 菰樽(こもだる)
        o += S("M-62 -48Q-74 10 -60 72Q0 90 60 72Q74 10 62 -48Z", p(Y, "#FFFDF6"))
        o += S("M-62 -48A62 17 0 1 0 62 -48A62 17 0 1 0 -62 -48Z", "#E9C58F", 3)
        o += ink("M-30 -57L-24 -36M4 -64V-32M34 -58L28 -37", 2.5)
        o += ink("M-67 -22Q0 0 67 -22M-64 58Q0 78 64 58", SW + 3, B) + ink("M-67 -22Q0 0 67 -22M-64 58Q0 78 64 58", SW - 1, red)
        o += dot(0, 25, 25, red, 4) + ink("M-11 25H11M0 14V37M-9 37H9", 5)
        o += star(88, -58, 13, Y, 2.5)
    elif name in ("bowl", "soba"):   # おわん(七草粥・お雑煮) / 年越しそば
        dark = p(O, BLUE) if name == "bowl" else p(BLUE, O)
        fill = white if name == "bowl" else "#8A5A3A"
        o += steam
        if name == "soba":
            o += S("M34 -36L82 -92L88 -87L46 -28Z", p(Y, O), 2, 3) + S("M48 -34L98 -82L103 -76L58 -24Z", p(Y, O), 2, 3)
        o += S("M-30 62H30L36 84H-36Z", dark, 4)
        o += S("M-82 -14Q-76 66 0 68Q76 66 82 -14Z", dark)
        o += S("M-82 -14A82 24 0 1 0 82 -14A82 24 0 1 0 -82 -14Z", fill, 3)
        if name == "bowl":
            for x, y, a in ((-34, -14, -30), (-6, -6, 20), (22, -18, -50), (44, -8, 30), (-52, -12, 60)):
                d, tr = petal(x, y, 9, 24, a)
                o += shape(d, G if bg != G else "#7FA06D", off, 1, 1, 2.5, tr)
            o += dot(6, -23, 5, red, 2.5) + dot(-20, -2, 5, red, 2.5)
        else:
            for k in range(5):
                o += ink(f"M-62 {-20+k*4}q22 {-12+k*2} 44 0t44 0t36 0", 3.2, "#F1DDB6")
            o += S("M-46 -8Q-20 -40 24 -30Q34 -26 26 -18Q-8 -14 -32 4Q-46 4 -46 -8Z", Y, 2, 3) + S("M24 -31L44 -42L40 -28L50 -20L28 -17Z", red, 1, 3)
            o += dot(44, -8, 4, G, 2) + dot(54, -14, 4, G, 2) + dot(36, 0, 4, G, 2)
        o += ink("M-62 22Q-46 50 -14 54", 4, white)
    elif name == "fish":   # 年取り魚
        o += S("M52 0L96 -36Q86 0 96 36Z", red)
        o += S("M-88 4Q-52 -48 12 -40Q50 -34 62 0Q50 34 12 42Q-52 48 -88 4Z", p("#7FA0EE", red))
        o += S("M-88 4Q-40 20 60 6Q46 34 12 42Q-52 48 -88 4Z", white, 0, 3)
        o += S("M-14 -40Q6 -70 34 -60Q30 -48 32 -37Z", red, 3)
        o += ink("M-42 -28Q-26 2 -42 32", SW) + dot(-60, -6, 6, white, 3) + f'<circle cx="-60" cy="-6" r="2.4" fill="{B}"/>'
        o += ink("M-16 -20q10 8 0 18M8 -22q10 8 0 18M30 -18q8 7 0 14M-16 14q10 7 0 14M8 12q10 7 0 14", 3)
        o += ink("M-104 66q13 -11 26 0t26 0t26 0t26 0t26 0t26 0t26 0", SW)
    elif name == "letter":   # 年賀はがき・封筒
        o += f'<g transform="rotate(-7)">{S("M-86 -56H86V58H-86Z", white)}'
        o += ink("M-86 -56L0 18L86 -56", SW) + ink("M-86 58L-24 0M86 58L24 0", 3)
        o += S("M46 -84H92V-26H46Z", red, 3, 3) + dot(69, -55, 14, Y, 3) + "</g>"
        o += S("M0 6q-15 -20 -27 -4q-6 15 27 34q33 -19 27 -34q-12 -16 -27 4Z", p(P, O), 3)
        o += star(-92, -70, 13, Y, 2.5)
    elif name == "calendar":   # 日めくり
        o += S("M-70 -58H70V78H-70Z", white)
        o += S("M-70 -58H70V-22H-70Z", red, 0)
        for x in (-38, 38):
            o += ink(f"M{x} -74V-44", SW + 6) + ink(f"M{x} -74V-44", SW, white)
        for j in range(3):
            for i in range(4):
                x, y = -45 + i * 30, 2 + j * 27
                o += dot(x, y, 13, Y, 3) + ink(f"M{x-5} {y}l4 5l7 -10", 3) if (i, j) == (2, 1) else f'<rect x="{x-8}" y="{y-7}" width="16" height="14" rx="3" fill="{LAV if (i + j) % 3 else P}" stroke="{B}" stroke-width="2.5"/>'
        o += S("M70 50L44 78H70Z", p(Y, LAV), 0, 3) + star(90, -66, 13, Y, 2.5)
    elif name == "deer":   # トナカイ
        for m in (1, -1):
            o += f'<g transform="scale({m} 1)">'
            for w, c in ((SW + 9, B), (SW + 2, p(Y, "#B98A55"))):
                o += ink("M20 -26Q44 -44 46 -90M42 -56Q64 -58 74 -80M33 -40Q58 -36 78 -50", w, c)
            o += S("M36 -14Q66 -34 76 -16Q66 6 38 4Z", "#B98A55", 3) + "</g>"
        o += S("M-42 -22Q0 -44 42 -22Q48 20 30 58Q0 88 -30 58Q-48 20 -42 -22Z", "#B98A55")
        o += S("M-26 34Q0 18 26 34Q34 64 0 76Q-34 64 -26 34Z", "#F3E3C6", 0, 3)
        o += f'<circle cx="-20" cy="6" r="5" fill="{B}"/><circle cx="20" cy="6" r="5" fill="{B}"/>' + dot(0, 42, 13, RED) + ink("M-9 62q9 7 18 0", 3)
    elif name == "santa":   # サンタの帽子とひげ
        o += S("M-52 -22Q-40 -84 24 -86Q64 -84 84 -38Q58 -52 48 -22Z", RED)
        o += dot(84, -32, 14, "#fff", 4)
        o += S("M-46 -16H46V30H-46Z", "#F6CFAE", 0)
        o += S("M-56 8Q-62 88 0 90Q62 88 56 8Q34 30 0 22Q-34 30 -56 8Z", "#fff")
        o += S("M-62 -34H62Q74 -34 74 -21Q74 -8 62 -8H-62Q-74 -8 -74 -21Q-74 -34 -62 -34Z", "#fff", 3)
        o += f'<circle cx="-18" cy="6" r="4.5" fill="{B}"/><circle cx="18" cy="6" r="4.5" fill="{B}"/>' + dot(0, 18, 9, P, 3) + ink("M-22 34Q0 24 22 34", 3) + ink("M-10 46q10 9 20 0", 3)
    elif name in ("orion", "constellation"):   # オリオン座 / 星座の線
        P0 = ([(-40, -62), (34, -56), (-14, -2), (2, 2), (18, 6), (-30, 64), (46, 58), (6, -86)], ((0, 2), (1, 4), (2, 3), (3, 4), (2, 5), (4, 6), (0, 7), (7, 1))) if name == "orion" else \
             ([(-84, 24), (-46, -34), (-4, -10), (34, -66), (78, -34), (56, 26), (10, 56)], ((0, 1), (1, 2), (2, 3), (3, 4), (4, 5), (5, 6), (6, 2)))
        line = "#FFF3D6" if bg == NIGHT else B
        for a, b in P0[1]:
            (x1, y1), (x2, y2) = P0[0][a], P0[0][b]
            o += f'<path d="M{x1} {y1}L{x2} {y2}" stroke="{line}" stroke-width="3" stroke-dasharray="2 8" stroke-linecap="round"/>'
        for i, (x, y) in enumerate(P0[0]):
            o += star(x, y, 23 if i in ((0, 6) if name == "orion" else (3, 0)) else 16, (O if i == 0 else Y if i % 2 else white) if bg != O else white, 3)
    elif name == "kame":   # 洛書の亀
        for x, y in ((-54, 48), (54, 48), (-54, -36), (54, -36)):
            o += S(f"M{x-17} {y}a17 15 0 1 0 34 0a17 15 0 1 0 -34 0Z", p(G, "#8FB07C"), 3)
        o += S("M-20 -58Q-24 -92 0 -92Q24 -92 20 -58Z", p(G, "#8FB07C"), 3) + f'<circle cx="-8" cy="-76" r="3.4" fill="{B}"/><circle cx="8" cy="-76" r="3.4" fill="{B}"/>'
        o += S("M-68 4Q-66 -64 0 -64Q66 -64 68 4Q66 74 0 74Q-66 74 -68 4Z", p(Y, "#FFFDF6"))
        for i, n in enumerate((4, 9, 2, 3, 5, 7, 8, 1, 6)):
            gx, gy = -34 + (i % 3) * 34, -30 + (i // 3) * 35
            for k in range(n):
                a = 2 * math.pi * k / n - math.pi / 2
                r = 0 if n == 1 else 9.5
                o += f'<circle cx="{f(gx+r*math.cos(a))}" cy="{f(gy+r*math.sin(a))}" r="3" fill="{B if n % 2 else "#fff"}" stroke="{B}" stroke-width="1.6"/>'
    elif name == "takarabune":   # 宝船
        o += ink("M0 -90V20", SW + 3)
        o += S("M-54 -76Q0 -64 54 -76Q66 -34 50 6Q0 -8 -50 6Q-66 -34 -54 -76Z", white)
        o += dot(0, -36, 21, red, 4) + ink("M-9 -36H9M0 -46V-26", 4)
        for x, y, c in ((-44, 14, Y), (-20, 8, P), (6, 10, Y), (30, 8, G), (50, 14, Y)):
            o += dot(x, y, 14, c if c != bg else "#fff", 3)
        o += S("M-98 6Q-84 22 -66 24H66Q88 22 98 -6Q104 44 62 62H-58Q-96 50 -98 6Z", p(O, Y))
        o += ink("M-80 36Q0 48 84 32", 3)
        o += ink("M-104 76q13 -11 26 0t26 0t26 0t26 0t26 0t26 0t26 0", SW)
    elif name == "fude":   # 筆と半紙
        o += f'<g transform="rotate(-6)">{S("M-66 -76H34V80H-66Z", "#fff")}{ink("M-40 -40Q-16 -52 8 -42M-16 -62V-6Q-18 14 -40 18M-20 -14Q0 2 12 18", 9)}{ink("M-30 46H0", 7, RED)}</g>'
        o += f'<g transform="translate(46 6) rotate(18)">{S("M-8 -92H8V28H-8Z", p(Y, "#D9A766"), 3)}{S("M-10 24H10L12 46Q6 74 0 84Q-6 74 -12 46Z", B, 2)}{ink("M-9 24H9", SW)}</g>'
    elif name == "zakuro":   # ざくろ
        o += S("M-20 -58L-28 -86L-8 -72L0 -90L8 -72L28 -86L20 -58Z", red, 3)
        o += S("M0 -62Q74 -64 74 8Q72 76 0 78Q-72 76 -74 8Q-74 -64 0 -62Z", RED if bg != O else "#C8476A")
        o += S("M-6 -40Q44 -36 48 8Q42 52 -4 58Q-34 30 -30 2Q-28 -26 -6 -40Z", "#FBE7D0", 0, 3)
        for x, y in ((-2, -22), (18, -16), (-12, -4), (8, 0), (29, 0), (-12, 17), (8, 20), (28, 20), (0, 38), (19, 38)):
            o += dot(x, y, 9, "#D94F6E", 2.5) + f'<circle cx="{x-3}" cy="{y-3}" r="2.2" fill="#fff" opacity=".85"/>'
    elif name == "orbit":   # 太陽をまわる地球(近日点)
        o += f'<ellipse cx="22" cy="0" rx="96" ry="56" fill="none" stroke="{B}" stroke-width="{SW}" stroke-dasharray="4 10" stroke-linecap="round"/>'
        for a in range(0, 360, 45):
            o += f'<g transform="translate(-18 0) rotate({a})">{ink("M0 -40V-51", SW + 1)}</g>'
        o += S("M-50 0a32 32 0 1 0 64 0a32 32 0 1 0 -64 0Z", p(Y, O)) + face(-18, 0, 30)
        o += dot(-74, 0, 17, "#7FA0EE", 4) + f'<path d="M-84 -6q8 -7 14 0t10 2M-80 9q6 -6 13 0" fill="none" stroke="#5E8A4E" stroke-width="5" stroke-linecap="round"/>'
        o += dot(118, 0, 9, white, 3)
    elif name == "oke":   # 手桶とひしゃく(若水)
        o += ink("M-52 -20Q-50 -88 0 -88Q50 -88 52 -20", SW + 9) + ink("M-52 -20Q-50 -88 0 -88Q50 -88 52 -20", SW + 2, "#E0B071")
        o += S("M-62 -20H62L48 76H-48Z", "#E9C58F")
        o += S("M-62 -20A62 15 0 1 0 62 -20A62 15 0 1 0 -62 -20Z", "#9FC0F2", 0)
        o += ink("M-32 0L-26 74M0 0V76M32 0L26 74", 2.5) + ink("M-58 14Q0 30 58 14M-51 56Q0 70 51 56", SW + 4) + ink("M-58 14Q0 30 58 14M-51 56Q0 70 51 56", SW - 1, p(Y, "#D8B24A"))
        o += ink("M-30 -21q10 -6 20 0t20 0", 3, "#fff")
        for x, y in ((82, -44), (-86, -30), (92, 8)):
            o += S(f"M{x} {y}q-12 17 0 24q12 -7 0 -24Z", "#9FC0F2", 2, 3)
    elif name == "tori":   # 鳥(七草ばやし)
        o += S("M-88 -14L-58 -22L-60 0Z", p(Y, O), 3)
        o += S("M44 6L104 -30L96 2L106 26L52 32Z", p(BLUE, "#7FA0EE"))
        o += S("M-68 -12Q-62 -50 -24 -48Q2 -46 14 -22Q60 -22 66 14Q58 60 -4 58Q-52 54 -58 14Q-68 2 -68 -12Z", p("#7FA0EE", white))
        o += S("M-10 0Q34 -16 62 12Q36 46 0 32Q-16 18 -10 0Z", p(P, Y), 3)
        o += ink("M8 10Q28 4 44 14M4 22Q22 18 36 26", 3)
        o += dot(-38, -22, 7, "#fff", 3) + f'<circle cx="-39" cy="-22" r="3" fill="{B}"/>' + ink("M-12 58V80M10 58V80M-22 80H-4M0 80H18", SW)
    elif name == "kadomatsu":   # 門松(松竹梅)
        g = G if bg != G else "#A9C891"
        for x, y, h in ((-26, -46, 104), (26, -58, 116), (0, -88, 146)):
            o += S(f"M{x-15} {y+16}L{x+15} {y-10}V{y+h}H{x-15}Z", g, 3)
            o += S(f"M{x-15} {y+16}Q{x-8} {y-6} {x+15} {y-10}Q{x+10} {y+12} {x-15} {y+16}Z", "#F4EBC8", 0, 3) + ink(f"M{x-15} {y+44}H{x+15}", 3)
        for x, a in ((-52, -52), (52, 52), (-38, -28), (38, 28)):
            for k in (-22, -8, 6, 20):
                o += f'<g transform="translate({x*.8} 34) rotate({a+k})">{ink("M0 0V-46", SW + 4)}{ink("M0 0V-46", SW - .5, "#5E8A4E")}</g>'
        o += S("M-56 34H56L50 84H-50Z", "#E9C58F") + ink("M-55 48H55M-52 68H52", SW + 4) + ink("M-55 48H55M-52 68H52", SW - 1, red)
        for x, y in ((-48, 22), (46, 18)):
            for k in range(5):
                a = math.radians(72 * k - 90)
                o += dot(f(x + 9 * math.cos(a)), f(y + 9 * math.sin(a)), 7, p(P, "#fff"), 2.5)
            o += dot(x, y, 4.5, Y, 2)
    elif name == "omikuji":   # みくじ筒
        o += S("M-10 -98H8V-50H-10Z", white, 2, 3) + f'<path d="M-10 -98H8V-84H-10Z" fill="{RED}" stroke="{B}" stroke-width="3"/>'
        o += S("M-42 -54L-20 -68H22L44 -54V66L22 82H-20L-42 66Z", red)
        o += S("M-42 -54L-20 -68H22L44 -54L22 -40H-20Z", p(Y, "#E9C58F"), 0, 3) + dot(0, -54, 7, B, 0)
        o += ink("M-20 -40V82M22 -40V82", 3) + S("M-14 -22H16V48H-14Z", "#fff", 0, 3) + ink("M1 -12V6M-7 -3H9M-6 16H8M-6 26H8M-6 36H4", 4)
        o += f'<g transform="translate(76 22) rotate(12)">{S("M-15 -44H15V44H-15Z", "#fff", 3, 3)}{ink("M-6 -30H6M0 -18V-6M0 4V14M0 24V32", 3)}</g>'
        o += star(-76, -46, 14, Y, 2.5)
    elif name == "sakazuki":   # 三つ重ねの盃(お屠蘇)
        o += ink("M-58 84H58", SW)
        for y, w in ((40, 78), (2, 60), (-32, 43)):
            o += S(f"M-15 {y+24}H15L20 {y+42}H-20Z", RED if bg != O else "#B53417", 0, 3)
            o += S(f"M{-w} {y}Q{-w*.7:.0f} {y+30} 0 {y+30}Q{w*.7:.0f} {y+30} {w} {y}Z", RED if bg != O else "#B53417")
            o += S(f"M{-w} {y}A{w} {w*.17:.0f} 0 1 0 {w} {y}A{w} {w*.17:.0f} 0 1 0 {-w} {y}Z", "#F2C35B", 0, 3)
        o += S("M0 -86q-14 20 0 28q14 -8 0 -28Z", "#fff", 2, 3) + star(74, -52, 14, Y, 2.5) + star(-78, -36, 11, white, 2)
    elif name == "jubako":   # おせちの重箱
        o += S("M-80 14H80V78H-80Z", "#3A2C29" if bg != NIGHT else "#6B3A34") + ink("M-80 46H80", SW + 2, red)
        o += S("M-80 -46H80V22H-80Z", RED if bg != O else "#B53417")
        o += '<g transform="translate(0 -12)">' + "".join(f'<rect x="{x}" y="{y}" width="46" height="25" fill="{c}" stroke="{B}" stroke-width="3"/>' for x, y, c in (
            (-70, -26, "#FBE7D0"), (-23, -26, "#fff"), (24, -26, "#FBE7D0"), (-70, 1, "#fff"), (-23, 1, "#FBE7D0"), (24, 1, "#fff")))
        o += "".join(f'<circle cx="{x}" cy="{y}" r="5" fill="{B}"/>' for x, y in ((-59, -18), (-46, -18), (-34, -18), (-53, -8), (-40, -8)))
        o += "".join(f'<path d="M{x} -5V-14A8 8 0 0 1 {x+16} -14V-5Z" fill="{P}" stroke="{B}" stroke-width="2.5"/>' for x in (-18, 2))
        o += f'<path d="M30 -8Q42 -26 58 -20L66 -25L64 -9L56 -12Q42 -2 30 -8Z" fill="{O}" stroke="{B}" stroke-width="2.5"/>' + dot(-54, 14, 9, Y, 2.5) + dot(-34, 14, 9, Y, 2.5)
        o += f'<path d="M-16 22L0 5L16 22Z" fill="{G}" stroke="{B}" stroke-width="2.5"/>' + dot(38, 13, 8, "#fff", 2.5) + dot(56, 13, 8, O, 2.5) + "</g>"
        o += star(92, -68, 13, Y, 2.5) + star(-92, -62, 10, white, 2)
    elif name == "hashi":   # 祝い箸と箸袋
        o += f'<g transform="rotate(28)">{S("M-15 -96Q-11 -100 -7 -96L-5 -10L-7 90Q-11 96 -15 90L-19 -10Z", "#F1DDB6", 3, 3)}{S("M11 -96Q15 -100 19 -96L23 -10L19 90Q15 96 11 90L7 -10Z", "#F1DDB6", 3, 3)}'
        o += S("M-34 -16H38V88H-34Z", "#fff") + f'<path d="M-34 -16L2 14L38 -16V8L2 40L-34 8Z" fill="{RED}" stroke="{B}" stroke-width="3" stroke-linejoin="round"/>'
        o += ink("M-34 58H38", 5, "#D8B24A") + ink("M-34 66H38", 5, RED) + S("M2 62q-24 -20 -26 0q2 18 26 0q24 -20 26 0q-2 18 -26 0Z", "#F2C35B", 0, 3) + "</g>"
    elif name == "kozuchi":   # 打ち出の小槌
        o += f'<g transform="rotate(-24)">{S("M-9 10H9V92H-9Z", "#E0B071", 3)}{S("M-68 -50H68Q82 -20 68 12H-68Q-82 -20 -68 -50Z", p(Y, "#F2C35B"))}'
        o += ink("M-52 -50Q-62 -20 -52 12M52 -50Q62 -20 52 12", SW) + dot(0, -19, 20, red, 4) + ink("M-8 -19H8M0 -28V-10", 4) + ink("M-9 70H9M-9 78H9", 4, RED) + "</g>"
        for x, y in ((74, 46), (52, 74), (90, 80)):
            o += dot(x, y, 13, "#F2C35B", 3) + f'<rect x="{x-3.5}" y="{y-3.5}" width="7" height="7" fill="#fff" stroke="{B}" stroke-width="2"/>'
    elif name == "biwa":   # 琵琶(弁財天)
        o += f'<g transform="rotate(26)">{S("M-8 -100H8L12 -26H-12Z", "#7A4A2E", 3)}{ink("M-22 -88H22M-20 -74H20", 5)}'
        o += S("M0 -40Q26 -34 42 12Q58 66 0 84Q-58 66 -42 12Q-26 -34 0 -40Z", "#E0A768")
        o += ink("M-4 -92V62M4 -92V62", 2) + ink("M-20 62H20", SW + 3) + ink("M-24 16q-6 9 0 18M24 16q6 9 0 18", SW) + ink("M-10 -26H10M-10 -14H10", 3) + "</g>"
        o += ink("M-104 82q13 -11 26 0t26 0t26 0t26 0t26 0t26 0t26 0", SW) + star(74, -54, 15, Y, 2.5) + star(-74, -42, 11, white, 2)
    elif name == "eclipse":   # 皆既日食
        for a in range(0, 360, 15):
            r = 96 if a % 45 == 0 else 78 if a % 30 == 0 else 70
            o += f'<g transform="rotate({a})"><path d="M-7 -56L0 -{r}L7 -56Z" fill="{p(Y, "#fff")}" stroke="{B}" stroke-width="2.5" stroke-linejoin="round"/></g>'
        o += dot(0, 0, 58, p(Y, "#fff"), SW) + dot(0, 0, 48, "#221F3E", SW)
        o += f'<circle cx="36" cy="-34" r="10" fill="#fff" stroke="{B}" stroke-width="2.5"/>' + ink("M-24 -8q6 6 12 0M12 -8q6 6 12 0M-8 14q8 7 16 0", 3, "#F6E7C8")
    elif name == "number":   # 数の札
        for x, y, a, c, d in ((-52, 6, -13, Y, "M-9 -18L4 -28V26M-9 26H17"), (52, 6, 13, P, "M-16 -14Q-14 -30 2 -29Q17 -26 13 -9Q8 6 -16 26H17"), (0, -12, 0, white, "M-15 -22Q-2 -34 11 -26Q20 -10 -1 -3Q24 2 15 20Q0 34 -16 21")):
            o += f'<g transform="translate({x} {y}) rotate({a})">{S("M-34 -56H34V56H-34Z", c if c != bg else "#fff")}{ink(d, 10)}</g>'
        o += star(88, -72, 14, Y, 2.5) + star(-90, -66, 11, white, 2)
    elif name in art4.NAMES:      # 追加分(art4.py)
        o += art4.draw(name, S, ink, dot, star, p, white, bg, bg == NIGHT)
    return f'<g transform="translate({f(cx)} {f(cy)}) scale({s/56:.3f})">{o}</g>'


def stars(w, h, rnd, n, avoid, bg):
    out = ""
    fill = Y if bg in (NIGHT, P, G, O, LAV) else C
    for _ in range(n):
        for _try in range(10):
            x, y = rnd.uniform(18, w - 18), rnd.uniform(18, h - 18)
            if all(math.hypot(x - ax, y - ay) > ar for ax, ay, ar in avoid):
                out += star(x, y, rnd.uniform(6, 12), fill, 2.5)
                break
    return out


def art(name, bg, seed, w=400, h=300, uid="a", pattern=None, k=.2):
    rnd = random.Random(seed)
    cx, cy, s = w / 2, h / 2 + 4, min(w, h) * k
    kind = pattern or rnd.choice(["rays", "rings", "waves", "dots"])
    if kind == "waves":
        cy -= h * .06
    body = background(kind, w, h, bg, rnd, uid, cx, cy) + stars(w, h, rnd, 5, [(cx, cy, s * 2.1)], bg) + motif(name, cx, cy, s, bg, rnd)
    return (f'<svg viewBox="0 0 {w} {h}" width="{w}" height="{h}" xmlns="http://www.w3.org/2000/svg" role="img" aria-hidden="true">'
            f'{ART_CSS}{body}<rect width="{w}" height="{h}" fill="none" stroke="none"/></svg>')


# 絵の中の小さな動き(<img> で読み込んでも動く)。動きを減らす設定の人には止める
ART_CSS = ('<style>.spin{animation:mspin 80s linear infinite}@keyframes mspin{to{transform:rotate(360deg)}}'
           '.tw{animation:mtw 3.2s ease-in-out infinite;transform-box:fill-box;transform-origin:center}.tw:nth-of-type(2n){animation-delay:-1.4s}'
           '@keyframes mtw{50%{transform:scale(.6);opacity:.6}}.flick{animation:mfl 1.4s ease-in-out infinite}@keyframes mfl{50%{transform:scale(.9,1.1) rotate(3deg)}}'
           '.ring-w,.glow{animation:mrw 2.4s ease-in-out infinite}@keyframes mrw{50%{opacity:.15}}'
           '.steam,.dust,.sand{animation:mst 3s ease-in-out infinite}@keyframes mst{50%{transform:translateY(-5px);opacity:.4}}'
           '.shoot{animation:msh 3.4s ease-in-out infinite}@keyframes msh{50%{transform:translate(6px,-4px)}}'
           '@media(prefers-reduced-motion:reduce){*{animation:none!important}}</style>')


def ribbon(d, w, col, inner, ink=None):
    """流れるリボン: 線で縁どった太い帯に、内側の縞。"""
    ink = ink or B
    return (f'<g class="rib"><path class="rb" pathLength="1" d="{d}" fill="none" stroke="{ink}" stroke-width="{w+6}" stroke-linecap="round"/>'
            f'<path class="rb" pathLength="1" d="{d}" fill="none" stroke="{col}" stroke-width="{w}" stroke-linecap="round"/>'
            f'<path class="rb" pathLength="1" d="{d}" fill="none" stroke="{inner}" stroke-width="{w*.34:.1f}" stroke-linecap="round"/>'
            f'<path class="rb-dot" d="{d}" fill="none" stroke="{ink}" stroke-width="1.6" stroke-linecap="round" stroke-dasharray="2 9"/></g>')


def hero(uid="h"):
    """メインビジュアル: 雑誌の見開きのように、うねるリボンと太陽・花・目・惑星。背景は透明。"""
    w, h = 720, 600
    rnd = random.Random(11)
    o = ""
    # 背景の大きなやわらかい形
    o += f'<path d="{blob(470, 250, 230, rnd, .12, 10)}" fill="{LAV}" opacity=".55"/>'
    o += f'<path d="{blob(190, 420, 150, rnd, .15, 9)}" fill="{Y}" opacity=".6"/>'
    # うねるリボン(左下から右上へ)
    rib = [
        ("M-40 560C120 520 160 380 300 400S520 520 600 380S640 120 760 90", 46, P, "#F3C9DA"),
        ("M-40 470C90 430 150 300 280 300S470 380 540 260S600 40 700 -20", 34, O, Y),
        ("M30 620C160 560 260 520 380 470S600 420 760 300", 28, BLUE, LAV),
        ("M-30 360C60 330 120 220 220 210S330 250 380 170S420 40 470 -20", 22, G, "#CFE0B8"),
    ]
    o += '<g class="flow">'
    for d, wd, c1, c2 in rib:
        o += ribbon(d, wd, c1, c2)
    o += '</g>'
    # 点々と小さな飾り
    for _ in range(26):
        x, y = rnd.uniform(20, w - 20), rnd.uniform(20, h - 20)
        o += f'<circle class="dot" style="animation-delay:-{rnd.uniform(0,4):.1f}s" cx="{f(x)}" cy="{f(y)}" r="{f(rnd.uniform(2,4.5))}" fill="{rnd.choice([RED, BLUE, Y, P])}"/>'
    o += f'<g class="hero-sun" style="transform-origin:560px 150px">{motif("sun", 560, 150, 62, C, rnd)}</g>'
    o += f'<g class="bob">{motif("flower", 150, 470, 44, C, rnd)}</g>'
    o += f'<g class="bob d2 hero-eye">{motif("eye", 330, 300, 40, C, rnd)}</g>'
    o += f'<g class="bob d3">{motif("planet", 150, 150, 34, C, rnd)}</g>'
    o += f'<g class="bob">{motif("moon", 640, 470, 30, C, rnd)}</g>'
    for (x, y, r) in [(300, 90, 12), (420, 420, 10), (60, 300, 9), (690, 300, 11), (250, 560, 8), (470, 40, 8)]:
        o += star(x, y, r, Y, 2.2)
    return (f'<svg viewBox="0 0 {w} {h}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="うねるリボンと、顔のある太陽・花・目・惑星・月が描かれたサイケデリックなイラスト">{o}</svg>')


def card_blob(seed, w=300, h=400):
    """カードの背景にする、ゆがんだ角丸四角の形(Palette 風)。"""
    rnd = random.Random(seed)
    m = 7
    R = [rnd.uniform(.11, .2) * w for _ in range(4)]           # 角の丸み(左上・右上・右下・左下)
    D = [rnd.uniform(-6, 7) for _ in range(4)]                 # 辺のまんなかの、ふくらみとへこみ(上・右・下・左)
    K = [rnd.uniform(.36, .64) for _ in range(4)]
    f = lambda *v: " ".join(f"{x:.1f}" for x in v)
    x0, y0, x1, y1 = m, m, w - m, h - m
    P = f"M{f(x0 + R[0], y0)}"

    def edge(ax, ay, bx, by, d, k, vert):
        """辺: まんなかで少しずれる、なめらかな2本の曲線。"""
        mx, my = ax + (bx - ax) * k, ay + (by - ay) * k
        if vert:
            mx += d
            return f"C{f(ax, ay + (my - ay) * .5, mx, my - (my - ay) * .4, mx, my)}C{f(mx, my + (by - my) * .4, bx, by - (by - my) * .5, bx, by)}"
        my += d
        return f"C{f(ax + (mx - ax) * .5, ay, mx - (mx - ax) * .4, my, mx, my)}C{f(mx + (bx - mx) * .4, my, bx - (bx - mx) * .5, by, bx, by)}"
    c = .5
    P += edge(x0 + R[0], y0, x1 - R[1], y0, -D[0], K[0], False)
    P += f"C{f(x1 - R[1] * c, y0, x1, y0 + R[1] * c, x1, y0 + R[1])}"
    P += edge(x1, y0 + R[1], x1, y1 - R[2], D[1], K[1], True)
    P += f"C{f(x1, y1 - R[2] * c, x1 - R[2] * c, y1, x1 - R[2], y1)}"
    P += edge(x1 - R[2], y1, x0 + R[3], y1, D[2], K[2], False)
    P += f"C{f(x0 + R[3] * c, y1, x0, y1 - R[3] * c, x0, y1 - R[3])}"
    P += edge(x0, y1 - R[3], x0, y0 + R[0], -D[3], K[3], True)
    P += f"C{f(x0, y0 + R[0] * c, x0 + R[0] * c, y0, x0 + R[0], y0)}Z"
    return P
