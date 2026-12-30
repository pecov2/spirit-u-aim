"""Myon のイラスト部品(70年代サイケ × シルクスクリーン風)。すべて SVG 文字列で返す。

art(motif, bg, seed, w, h, uid)  記事のアイキャッチやカテゴリーの絵
hero(uid)                         トップページのメインビジュアル
モチーフ: sun moon planet eye flower tree torii pyramid head atom galaxy
"""
import math, random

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
          "bell", "lotus", "gem", "meteor", "candle", "citrus", "book", "sheep", "sprig", "broom", "mochi", "hourglass"]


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
        o += f'<path d="M{f(cx-s*.62)} {f(cy-s*.08)}q{f(s*.12)} {f(s*.12)} {f(s*.24)} 0" fill="none" stroke="{B}" stroke-width="{SW-1}" stroke-linecap="round"/>'
        o += f'<circle cx="{f(cx-s*.5)}" cy="{f(cy+s*.25)}" r="{f(s*.09)}" fill="{P}"/>'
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
    return o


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


def art(name, bg, seed, w=400, h=300, uid="a", pattern=None):
    rnd = random.Random(seed)
    cx, cy, s = w / 2, h / 2 + 4, min(w, h) * .2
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
