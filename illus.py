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
MOTIFS = ["sun", "moon", "planet", "eye", "flower", "tree", "torii", "pyramid", "head", "atom", "galaxy"]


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
        o += f'<circle cx="{f(cx)}" cy="{f(cy)}" r="{f(s*.55)}" fill="{F[2] if F[2]!=C else G}" stroke="{B}" stroke-width="{SW}"/>'
        o += f'<circle cx="{f(cx)}" cy="{f(cy)}" r="{f(s*.26)}" fill="{B}"/><circle cx="{f(cx+s*.16)}" cy="{f(cy-s*.16)}" r="{f(s*.1)}" fill="{C}"/>'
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
    return f'<g class="mo">{o}</g>'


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
            f'{body}<rect width="{w}" height="{h}" fill="none" stroke="none"/></svg>')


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
    o += f'<g class="bob d2">{motif("eye", 330, 300, 40, C, rnd)}</g>'
    o += f'<g class="bob d3">{motif("planet", 150, 150, 34, C, rnd)}</g>'
    o += f'<g class="bob">{motif("moon", 640, 470, 30, C, rnd)}</g>'
    for (x, y, r) in [(300, 90, 12), (420, 420, 10), (60, 300, 9), (690, 300, 11), (250, 560, 8), (470, 40, 8)]:
        o += star(x, y, r, Y, 2.2)
    return (f'<svg viewBox="0 0 {w} {h}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="うねるリボンと、顔のある太陽・花・目・惑星・月が描かれたサイケデリックなイラスト">{o}</svg>')


def card_blob(seed, w=300, h=400):
    """カードの背景にする、ゆがんだ角丸四角の形(Palette 風)。"""
    rnd = random.Random(seed)
    pts = []
    m = 10
    for t in [i / 16 for i in range(16)]:
        a = 2 * math.pi * t
        # 角丸の四角に近い超楕円
        cx, cy = math.cos(a), math.sin(a)
        ex = 2 / 4.5
        x = w / 2 + (w / 2 - m) * math.copysign(abs(cx) ** ex, cx) + rnd.uniform(-9, 9)
        y = h / 2 + (h / 2 - m) * math.copysign(abs(cy) ** ex, cy) + rnd.uniform(-12, 12)
        pts.append((x, y))
    return smooth(pts)
