"""Myon Natural の図版のうち「暮らしの品」(記事の話題そのものの絵)。描き方は natural_botany.py の Pen と同じ、線と水彩。

- THINGS: キー → (和名, 英語の名, 描く関数, テーマ, 拡大図の中心 (x, y), 題名にこの言葉があれば選ぶ)
- 記事の front matter で `plant: kairo` のように指定する。書かなければ、題名の言葉から選ぶ。
- ちょうどよい絵がないときは、入れものの絵(jar, box, bag, can, tube, bowl, cloth, sheet)が選ばれ、札に cover の言葉が入るので、話題とずれない。
- 絵を足すときは、下の関数を1つ書いて THINGS に1行足す。400×300 の中の、だいたい (70,40)〜(330,280) に描く。
  形は lathe(まわりが丸いもの)、box(箱)、S(好きな形)、label(ラベル)を組み合わせる。実在の商品名、ロゴ、認証マークは描かない。
"""
import math

from natural_botany import (Pen, smooth, poly, _f, INK, PAPER, PAPER2, G1, G2, G3, GD, GREY, YEL, LEM, ORA, RED, PUR, PINK, CRIM, BRN,
                            BEIGE, BLUE, WHITE, ROOT)

ICE, TEAL, SOY, CREAM, STEEL, WOOD, ROSE = "#C9D8DA", "#6E9A98", "#5A3A2C", "#F0E4C6", "#A9B0AE", "#C8A06B", "#C98A86"


# ---------- 部品 ----------
def S(P, d, col, w=1.4, op=.72):
    P.shape(d, col, w, op)


def rr(x, y, w, h, r=8):
    r = min(r, w / 2, h / 2)
    return (f"M{_f(x + r)} {_f(y)}H{_f(x + w - r)}Q{_f(x + w)} {_f(y)} {_f(x + w)} {_f(y + r)}V{_f(y + h - r)}Q{_f(x + w)} {_f(y + h)} {_f(x + w - r)} {_f(y + h)}"
            f"H{_f(x + r)}Q{_f(x)} {_f(y + h)} {_f(x)} {_f(y + h - r)}V{_f(y + r)}Q{_f(x)} {_f(y)} {_f(x + r)} {_f(y)}Z")


def el(cx, cy, rx, ry):
    return f"M{_f(cx - rx)} {_f(cy)}A{_f(rx)} {_f(ry)} 0 1 0 {_f(cx + rx)} {_f(cy)}A{_f(rx)} {_f(ry)} 0 1 0 {_f(cx - rx)} {_f(cy)}Z"


def paint(P, d, col, op=1):
    P.add(f'<path d="{d}" fill="{col}" fill-opacity="{op}"/>')


def lathe(P, cx, pts, col, op=.72, top=None, ry=.16, w=1.4, base=True, round_=True):
    """まわりが丸いもの(びん、つぼ、わん)。pts は上から下へ (半径, y)。top は口の色(None なら口を描かない)。"""
    left, right = [(cx - r, y) for r, y in pts], [(cx + r, y) for r, y in pts]
    rb, yb = pts[-1]
    f = smooth if round_ else (lambda p: poly(p, False))
    d = f(left) + f"A{_f(rb)} {_f(max(1, rb * ry))} 0 0 0 {_f(cx + rb)} {_f(yb)}" + "L" + f(right[::-1])[1:] + "Z"
    paint(P, d, PAPER)
    S(P, d, col, w, op)
    # 右がわの影と、左がわの光
    inner = [(cx + r * .52, y) for r, y in pts]
    paint(P, "M" + f(right)[1:] + "L" + f(inner[::-1])[1:] + "Z", GD, .13)
    q = [(cx - r * .7, y) for r, y in pts][1:-1] or [(cx - pts[0][0] * .7, (pts[0][1] + yb) / 2)]
    if len(q) > 1:
        P.add(f'<path d="{smooth(q)}" fill="none" stroke="{WHITE}" stroke-width="3" stroke-linecap="round" opacity=".6"/>')
    if top:
        r0, y0 = pts[0]
        e = el(cx, y0, r0, max(1.5, r0 * ry))
        paint(P, e, PAPER)
        S(P, e, top, w * .85, .8)


def box(P, x, y, w, h, dx, dy, col, op=.75, top=None, side=None):
    """箱: 正面 (x,y,w,h) と、上の面、右の面。"""
    t = poly([(x, y), (x + dx, y - dy), (x + w + dx, y - dy), (x + w, y)])
    s = poly([(x + w, y), (x + w + dx, y - dy), (x + w + dx, y + h - dy), (x + w, y + h)])
    f = poly([(x, y), (x + w, y), (x + w, y + h), (x, y + h)])
    for d in (t, s, f):
        paint(P, d, PAPER)
    S(P, t, top or col, 1.2, op * .7)
    S(P, s, side or col, 1.2, op)
    paint(P, s, GD, .2)
    S(P, f, col, 1.4, op)


def label(P, x, y, w, h, text="", lines=3, col=WHITE, size=14, rot=0):
    """ラベル。text は短い言葉だけ(品物の一般名)。"""
    P.add(f'<g transform="rotate({rot} {_f(x + w / 2)} {_f(y + h / 2)})"><rect x="{_f(x)}" y="{_f(y)}" width="{_f(w)}" height="{_f(h)}" rx="2" fill="{col}" stroke="{INK}" stroke-width="1"/>')
    yy = y + 6
    if text:
        P.add(f'<text x="{_f(x + w / 2)}" y="{_f(y + size + 3)}" text-anchor="middle" font-family="\'Klee One\',\'Shippori Mincho B1\',serif" font-weight="600" font-size="{size}" fill="{INK}">{text}</text>')
        yy = y + size + 10
    n = max(0, min(lines, int((y + h - yy) / 6)))
    for i in range(n):
        P.ink(f"M{_f(x + 6)} {_f(yy + i * 6)}H{_f(x + w - (6 if i < n - 1 else w * .4))}", .7, .5)
    P.add("</g>")


def fit(t, w, big=20):
    """札の幅におさまる字の大きさ。"""
    return round(min(big, w / max(1, len(t or ""))), 1)


def tate(P, x, y, text, size=16, col=INK, gap=1.12):
    """たて書きの字。"""
    for i, c in enumerate(text):
        P.add(f'<text x="{_f(x)}" y="{_f(y + i * size * gap)}" text-anchor="middle" font-family="\'Klee One\',\'Shippori Mincho B1\',serif" font-weight="600" font-size="{size}" fill="{col}">{c}</text>')


def steam(P, x, y, n=3, h=34, gap=16):
    for i in range(n):
        a = x + (i - (n - 1) / 2) * gap
        P.ink(f"M{_f(a)} {_f(y)}q-7 {_f(-h * .25)} 0 {_f(-h * .5)}t0 {_f(-h * .5)}", 1.1, .45)


def shade(P, x, y, w, n=5):
    """床の影。"""
    for i in range(n):
        P.ink(f"M{_f(x + i * 5)} {_f(y + i * 3.2)}h{_f(w - i * 14)}", .7, .32)


def drops(P, pts, col=ICE):
    for x, y, r in pts:
        S(P, f"M{_f(x)} {_f(y - r * 1.5)}C{_f(x + r * .5)} {_f(y - r * .6)} {_f(x + r)} {_f(y - r * .1)} {_f(x + r)} {_f(y + r * .3)}A{_f(r)} {_f(r)} 0 0 1 {_f(x - r)} {_f(y + r * .3)}C{_f(x - r)} {_f(y - r * .1)} {_f(x - r * .5)} {_f(y - r * .6)} {_f(x)} {_f(y - r * 1.5)}Z", col, 1, .8)


def knit(P, x, y, w, h, step=9):
    """編み目。"""
    j = 0
    while j * step < h:
        i = 0
        while i * step < w - 2:
            P.ink(f"M{_f(x + i * step)} {_f(y + j * step)}l{_f(step / 2)} {_f(step * .55)}l{_f(step / 2)} {_f(-step * .55)}", .6, .38)
            i += 1
        j += 1


def fold(P, x, y, w, h, col, n=1, r=9):
    """たたんだ布を1枚ずつ重ねる(上から n 枚)。左に折り目。"""
    for i in range(n)[::-1]:
        yy = y + i * h
        d = f"M{_f(x + r)} {_f(yy)}H{_f(x + w)}Q{_f(x + w + 5)} {_f(yy + h / 2)} {_f(x + w)} {_f(yy + h)}H{_f(x + r)}Q{_f(x - r)} {_f(yy + h / 2)} {_f(x + r)} {_f(yy)}Z"
        paint(P, d, PAPER)
        S(P, d, col[i % len(col)] if isinstance(col, (list, tuple)) else col, 1.3, .75)
        P.ink(f"M{_f(x + r + 4)} {_f(yy + h * .5)}H{_f(x + w - 3)}", .7, .5)


def mame(P, x, y, ang, L, W, col, n=3):
    """枝豆のさや: 豆のところがふくらむ。"""
    P.add(f'<g transform="translate({x} {y}) rotate({ang})">')
    up, lo = [(0, 0)], []
    for i in range(1, n * 8):
        t = i / (n * 8)
        w = W * .5 * min(1, t * 7, (1 - t) * 6) ** .6 * (.8 + .26 * abs(math.sin(t * n * math.pi)))
        c = -L * .1 * math.sin(math.pi * t)
        up.append((t * L, c - w))
        lo.append((t * L, c + w))
    d = smooth(up + [(L, 0)] + lo[::-1], True)
    paint(P, d, PAPER)
    S(P, d, col, 1.4, .85)
    for i in range(n):
        t = (i + .5) / n
        P.ink(el(t * L, -L * .1 * math.sin(math.pi * t), W * .27, W * .24), .8, .5)
    P.ink(f"M0 0q-6 1 -11 -4M{_f(L)} 0l7 -3", 1.3)
    P.add("</g>")


def stitch(P, d, col=INK, w=1):
    P.ink(d, w, .6, ' stroke-dasharray="4 4"')


# ---------- 食卓 ----------
def p_label(P):
    lathe(P, 160, [(34, 70), (36, 84), (52, 104), (54, 200), (50, 256)], CREAM, .8)
    lathe(P, 160, [(38, 52), (38, 74)], BRN, .7, top=BRN, round_=False)
    label(P, 116, 124, 88, 92, "原材料名", 9, size=15)
    P.add(f'<circle cx="250" cy="176" r="50" fill="{WHITE}" fill-opacity=".9"/>')
    for i, w in enumerate((62, 72, 74, 66, 48)):
        P.ink(f"M{250 - w / 2} {146 + i * 15}h{w}", 1.8, .6)
    P.ink("M216 161h30", 4, .22)
    P.ink(el(250, 176, 50, 50), 3.4)
    P.ink(el(250, 176, 45, 45), .8, .5)
    S(P, poly([(284, 214), (291, 207), (332, 248), (324, 257)]), BRN, 1.4, .85)
    shade(P, 110, 266, 110)


def p_basket(P):
    P.leaf(150, 160, -112, 96, 20, "obovate", G1, serr=.3, bend=.06, veins=5)
    P.leaf(168, 160, -88, 104, 20, "obovate", G2, serr=.3, bend=.06, veins=5)
    P.taproot(150, 168, 96, 17, WHITE, top=G3, ang=70, hair=False)
    for x, a in [(226, 104), (250, 86)]:
        P.taproot(x, 128, 96, 13, ORA, ang=a, hair=False)
        for k in (-112, -90, -68):
            P.feather(x, 128, k, 46, 1, G2)
    P.fruit(196, 168, 22, 20, RED)
    P.ink("M196 150q-8 -5 -13 -3M196 150q8 -5 13 -2M196 150v-9", 1.4)
    d = "M92 182H308L286 262Q200 276 114 262Z"
    paint(P, d, PAPER)
    S(P, d, WOOD, 1.5, .8)
    for j in range(5):
        P.ink(f"M{96 + j * 5} {196 + j * 14}Q200 {204 + j * 14} {304 - j * 5} {196 + j * 14}", .9, .6)
    for i in range(12):
        P.ink(f"M{102 + i * 17.5} 184L{120 + i * 14.4} 262", .8, .5)
    S(P, rr(86, 174, 228, 13, 6), WOOD, 1.4, .9)


def p_soba(P):
    # ソバの花と実
    P.stem([(300, 250), (296, 170), (304, 96)], 1.6, CRIM)
    P.leaf(298, 190, -30, 44, 22, "cordate", G1, bend=.05, veins=3)
    P.leaf(298, 160, -146, 42, 20, "cordate", G2, bend=.05, veins=3, flip=True)
    for x, y in [(304, 92), (292, 100), (316, 102), (300, 78), (312, 86), (290, 84), (304, 110)]:
        P.flower5(x, y, 9, WHITE, 5, PINK, stamens=False)
    # どんぶり
    lathe(P, 170, [(84, 158), (78, 190), (52, 226), (34, 238), (34, 250)], BLUE, .55, ry=.2)
    e = el(170, 158, 84, 18)
    paint(P, e, PAPER)
    S(P, e, SOY, 1.4, .55)
    P.ink(el(170, 160, 74, 14), .7, .4)
    for i in range(9):
        P.ink(f"M{108 + i * 9} {156 + (i % 3)}q24 -9 48 2", 2.4, .35)
        P.add(f'<path d="M{108 + i * 9} {156 + (i % 3)}q24 -9 48 2" fill="none" stroke="{BEIGE}" stroke-width="1.8"/>')
    for x, y in [(196, 152), (206, 158), (188, 159), (214, 152)]:
        S(P, el(x, y, 5, 3), G3, .8, .9)
    P.ink("M84 124L252 146", 2.6)
    P.ink("M86 116L254 140", 2.6)
    steam(P, 160, 116, 3, 40)


def p_miso(P):
    lathe(P, 178, [(80, 104), (76, 180), (70, 252)], WOOD, .8, round_=False, ry=.14)
    for i in range(9):
        x = 104 + i * 18.5
        P.ink(f"M{x} {112 + (1 - ((x - 178) / 80) ** 2) * 10}L{108 + i * 17.5} {252 + (1 - ((x - 178) / 80) ** 2) * 9}", .8, .5)
    for y, r in [(134, 78.5), (226, 72.5)]:
        P.add(f'<path d="M{178 - r} {y}A{r} {r * .15} 0 0 0 {178 + r} {y}" fill="none" stroke="{G2}" stroke-width="6" opacity=".9"/>')
        P.ink(f"M{178 - r} {y - 3}A{r} {r * .15} 0 0 0 {178 + r} {y - 3}M{178 - r} {y + 3}A{r} {r * .15} 0 0 0 {178 + r} {y + 3}", .8, .7)
    e = el(178, 104, 80, 14)
    paint(P, e, PAPER)
    S(P, e, "#A5652F", 1.4, .85)
    S(P, smooth([(120, 104), (140, 88), (170, 84), (206, 90), (232, 102), (180, 110)], True), "#B4733A", 1.2, .9)
    P.ink("M140 98q20 -8 40 0M186 94q18 -4 30 4", .9, .6)
    S(P, smooth([(214, 92), (228, 74), (244, 78), (240, 94), (226, 102)], True), WOOD, 1.3, .95)
    S(P, poly([(236, 78), (296, 30), (302, 38), (243, 86)]), WOOD, 1.3, .9)
    mame(P, 268, 238, -20, 66, 24, G1, 3)
    for x, y in [(284, 258), (302, 252), (268, 264)]:
        P.fruit(x, y, 7, 6, BEIGE)


def p_mirin(P):
    P.stem([(300, 268), (296, 180), (270, 100)], 1.4, G3)
    P.leaf(297, 210, -60, 90, 5, "linear", G3, bend=.25, veins=0)
    for i in range(11):
        t = i / 11
        x, y = 268 - 40 * t, 98 + 60 * t * t - 14 * t
        P.fruit(x, y, 6, 3.6, YEL, 120 + 40 * t, shine=False)
        P.fruit(x + 8, y + 6, 6, 3.6, BEIGE, 100 + 40 * t, shine=False)
    lathe(P, 158, [(13, 62), (13, 96), (20, 114), (38, 134), (40, 200), (38, 264)], "#D9A94E", .78)
    lathe(P, 158, [(16, 44), (16, 66)], GD, .8, top=GD, round_=False)
    label(P, 126, 152, 64, 74, "", 0)
    tate(P, 158, 169, "本みりん", 14.5)
    lathe(P, 232, [(26, 226), (24, 246), (14, 262), (14, 268)], WHITE, .6, top="#D9A94E")


def p_amazake(P):
    lathe(P, 184, [(58, 128), (56, 186), (46, 232), (32, 246), (32, 256)], ROSE, .55, top=CREAM, ry=.2)
    for i in range(16):
        a, q = P.u(0, 6.28), P.u(.1, .8)
        P.add(f'<ellipse cx="{_f(184 + math.cos(a) * 52 * q)}" cy="{_f(128 + math.sin(a) * 9 * q)}" rx="3.2" ry="1.7" fill="{WHITE}" stroke="{INK}" stroke-width=".6"/>')
    P.ink("M130 160Q184 178 239 160M133 174Q184 192 236 174", .9, .4)
    steam(P, 184, 108, 3, 48, 22)
    S(P, smooth([(262, 246), (270, 228), (290, 226), (296, 208), (312, 212), (308, 230), (328, 236), (322, 254), (296, 252), (282, 262)], True), BEIGE, 1.4, .85)
    P.ink("M272 236q8 6 18 2M298 216q6 4 10 0M302 240q8 2 14 -2", .8, .6)
    for x, y in [(86, 252), (98, 260), (110, 250), (94, 242), (120, 260), (106, 268)]:
        P.fruit(x, y, 7, 3.8, WHITE, P.u(-30, 30), shine=False)


def p_kamaboko(P):
    box(P, 84, 208, 200, 18, 34, 22, WOOD, .85)
    def arch(x, y, w, h):
        return f"M{x} {y}C{x} {y - h * 1.15} {x + w} {y - h * 1.15} {x + w} {y}Z"
    body = f"M104 204C104 118 196 118 196 204Z"
    s = "M150 139L246 122C292 124 296 170 292 186L196 204C196 160 180 140 150 139Z"
    paint(P, s, PAPER)
    S(P, s, PINK, 1.4, .95)
    P.ink("M176 146L262 130M190 164L284 148", .7, .4)
    paint(P, body, WHITE)
    P.add(f'<path d="{body}" fill="none" stroke="{ROSE}" stroke-width="11" opacity=".8" clip-path="none"/>')
    paint(P, "M112 203C112 128 188 128 188 203Z", WHITE)
    P.ink(body, 1.5)
    P.ink("M112 203C112 128 188 128 188 203", .7, .5)
    for i, (x, y, a) in enumerate([(44, 262, -8), (92, 268, 4)]):
        P.add(f'<g transform="translate({x} {y}) rotate({a}) scale(.62)">')
        d = "M0 0C0 -86 92 -86 92 0Z"
        paint(P, d, WHITE)
        P.add(f'<path d="{d}" fill="none" stroke="{ROSE}" stroke-width="12" opacity=".8"/>')
        paint(P, "M8 -1C8 -76 84 -76 84 -1Z", WHITE)
        P.ink(d, 1.9)
        P.add("</g>")
    for a in (-60, -36, -84):
        P.leaf(306, 262, a, 58, 13, "ellip", G2, serr=.1, bend=.04, veins=4)


def p_mikan(P):
    P.stem([(120, 74), (180, 84), (238, 112)], 2, BRN)
    P.leaf(170, 82, -34, 66, 17, "ellip", G2, serr=.05, bend=.06, veins=5)
    P.leaf(196, 88, 20, 62, 16, "ellip", G1, serr=.05, bend=.06, veins=5)
    P.leaf(142, 78, 200, 60, 16, "ellip", G2, serr=.05, bend=.06, veins=5, flip=True)
    P.fruit(150, 166, 58, 48, ORA, 0, dimple=True)
    P.ink("M150 120l-7 5M150 120l7 5M150 120l-2 -6M150 120l9 -1M150 120l-9 -1", 1.6)
    P.ink("M150 120Q146 98 158 80", 1.5)
    P.section(262, 200, 48, ORA, 10, rind="#E09A4E")
    S(P, smooth([(196, 262), (214, 244), (238, 256), (226, 270), (206, 274)], True), "#E39B55", 1.2, .8)
    P.ink("M204 260q12 -8 26 0", .7, .5)


def p_mochi(P):
    for i in range(11):
        P.ink(f"M{80 + i * 24} 206L{58 + i * 28.4} 258", 1.1, .7)
    for i in range(6):
        P.ink(f"M{78 - i * 4} {207 + i * 10}H{322 + i * 4}", 1.1, .7)
    P.ink("M78 204H322L346 260H54Z", 2.4)
    box(P, 96, 178, 66, 32, 22, 18, WHITE, .5)
    P.ink("M106 190h20M112 198h26", 1, .35)
    P.add(f'<path d="M104 184q24 -5 50 0" stroke="{BRN}" stroke-width="3" fill="none" opacity=".45"/>')
    b = smooth([(212, 174), (206, 140), (226, 112), (258, 108), (284, 128), (284, 160), (274, 176), (240, 184)], True)
    paint(P, b, WHITE)
    S(P, b, WHITE, 1.5, .8)
    P.add(f'<path d="M224 128q12 -14 32 -10" fill="none" stroke="{BRN}" stroke-width="6" stroke-linecap="round" opacity=".45"/>')
    P.ink("M272 126q8 12 4 28M220 150q-2 10 2 18", .9, .45)
    d = "M196 178Q198 170 212 172Q240 184 276 172Q292 168 298 178L302 208Q302 216 292 216H200Q190 216 192 206Z"
    paint(P, d, WHITE)
    S(P, d, CREAM, 1.5, .7)
    P.add(f'<path d="M204 210h84M208 180q8 4 16 6M284 178q-8 4 -14 6" fill="none" stroke="{BRN}" stroke-width="4" stroke-linecap="round" opacity=".45"/>')
    steam(P, 248, 92, 3, 36)


def p_kuromame(P):
    P.stem([(300, 270), (296, 190), (306, 96)], 2, G3)
    for x, y, a in [(300, 210, 196), (302, 170, -12), (304, 130, 198)]:
        mame(P, x, y, a, 58, 21, "#A58E5C", 3)
    P.leaf(306, 98, -120, 58, 20, "ovate", G2, bend=.05, veins=4)
    P.leaf(306, 98, -52, 56, 20, "ovate", G1, bend=.05, veins=4)
    for row, (y, n) in enumerate([(160, 7), (150, 6), (141, 4)]):
        for i in range(n):
            P.add(f'<ellipse cx="{160 + (i - (n - 1) / 2) * 20 + P.u(-2, 2):.1f}" cy="{y + P.u(-2, 2):.1f}" rx="11.5" ry="10" fill="#2F2A33" stroke="{INK}" stroke-width="1"/>'
                  f'<path d="M{160 + (i - (n - 1) / 2) * 20 - 5:.1f} {y - 4}q3 -4 7 -3" fill="none" stroke="{WHITE}" stroke-width="2" stroke-linecap="round" opacity=".8"/>')
    lathe(P, 160, [(82, 164), (76, 194), (50, 230), (32, 242), (32, 254)], CRIM, .75, ry=.12)
    P.add(f'<path d="M78 164A82 10 0 0 0 242 164" fill="none" stroke="{YEL}" stroke-width="3" opacity=".9"/>')


def p_honey(P):
    lathe(P, 164, [(46, 98), (58, 112), (60, 180), (58, 254)], "#DE9A2E", .85)
    lathe(P, 164, [(50, 74), (50, 98)], CREAM, .9, top=CREAM, round_=False)
    P.ink("M118 84Q164 94 210 84", .7, .5)
    label(P, 126, 144, 76, 64, "", 0)
    P.add(f'<text x="164" y="172" text-anchor="middle" font-family="\'Klee One\',serif" font-weight="600" font-size="15" fill="{INK}">はちみつ</text>')
    P.ink("M138 184h52M138 192h36", .8, .5)
    # はちみつ棒
    S(P, poly([(298, 86), (306, 90), (266, 190), (258, 186)]), WOOD, 1.3, .9)
    P.add('<g transform="translate(256 206) rotate(22)">')
    for i, w in enumerate((10, 15, 17, 17, 15, 10)):
        S(P, rr(-w, -20 + i * 8, w * 2, 6.4, 3), WOOD, 1.1, .95)
    P.add("</g>")
    S(P, "M246 228C246 244 242 252 246 262C252 270 260 264 256 254C252 246 256 238 254 228Z", "#DE9A2E", 1.1, .9)
    # みつばち
    P.add('<g transform="translate(270 66) rotate(-14)">')
    for a in (-62, -118):
        P.add(f'<g transform="rotate({a})">')
        S(P, el(15, 0, 14, 6), ICE, .8, .7)
        P.add("</g>")
    S(P, el(0, 4, 15, 9), YEL, 1.2, .95)
    for x in (-5, 1, 7):
        P.ink(f"M{x} -4q3 8 0 16", 2.4)
    S(P, el(-16, 3, 6, 6), SOY, 1, .8)
    P.ink("M-20 -1q-4 -6 -8 -6M-18 -2q0 -6 -4 -9", .8)
    P.add("</g>")
    P.ink("M240 98q-14 14 2 20t22 -8", .8, .45, ' stroke-dasharray="2 5"')


def p_sake(P):
    lathe(P, 150, [(12, 50), (12, 96), (18, 116), (40, 140), (42, 200), (40, 266)], G2, .8)
    lathe(P, 150, [(15, 36), (15, 54)], WHITE, .8, top=WHITE, round_=False)
    label(P, 118, 156, 64, 84, "", 0)
    tate(P, 150, 182, "純米酒", 19)
    lathe(P, 246, [(12, 148), (10, 166), (28, 192), (31, 220), (25, 254)], WHITE, .6, top=PAPER2)
    P.add(f'<path d="M218 206q28 10 57 0M217 214q29 10 59 0" fill="none" stroke="{BLUE}" stroke-width="2.4" opacity=".8"/>')
    lathe(P, 308, [(24, 226), (21, 244), (12, 256), (12, 262)], WHITE, .6, top=ICE)
    P.ink(el(308, 226, 9, 2), 1.2, .7)
    shade(P, 112, 274, 90)


def p_katsuo(P):
    # 削り箱
    box(P, 76, 196, 176, 46, 46, 34, WOOD, .85)
    P.add(f'<path d="M112 178L268 178" stroke="{INK}" stroke-width="1" opacity=".5"/>')
    S(P, poly([(168, 168), (196, 168), (184, 190), (156, 190)]), STEEL, 1.2, .9)
    S(P, rr(96, 210, 56, 18, 3), WOOD, 1, .9)
    P.ink(el(124, 219, 4, 4), 1)
    # 節
    P.add('<g transform="translate(176 140) rotate(-13)">')
    d = smooth([(-92, 8), (-60, -16), (0, -26), (62, -20), (98, -2), (70, 16), (0, 22), (-60, 20)], True)
    paint(P, d, PAPER)
    S(P, d, SOY, 1.6, .85)
    P.ink("M-84 6Q0 -12 90 -2M-60 14Q10 2 72 8", 1, .5)
    P.add(f'<path d="M-50 -12Q0 -22 50 -16" stroke="{BEIGE}" stroke-width="5" opacity=".5" fill="none" stroke-linecap="round"/></g>')
    # 削りぶし
    for x, y, a, w in [(272, 262, 8, 1.1), (326, 258, -14, 1.1), (300, 238, 24, 1), (338, 234, -30, .9), (288, 258, -40, .9), (308, 254, 4, 1.15)]:
        P.add(f'<g transform="translate({x} {y}) rotate({a}) scale({w})">')
        d = "M-26 -5Q-13 -15 0 -7T26 -9L27 6Q13 0 0 8T-25 9Z"
        paint(P, d, PAPER)
        S(P, d, "#D9A79A", 1, .6)
        P.ink("M-22 0Q-11 -8 0 0T22 -2M-22 5Q-10 -3 1 4", .6, .5)
        P.add("</g>")


# ---------- 住まい ----------
def p_cleaning(P):
    # 霧吹き
    lathe(P, 128, [(12, 116), (15, 130), (38, 154), (40, 200), (38, 262)], ICE, .85)
    S(P, "M112 116H146V98H168L172 86H112Q96 86 96 100V104H112Z", G2, 1.4, .85)
    S(P, "M112 104Q98 112 104 134L112 132Q108 116 118 110Z", G2, 1.2, .85)
    for i, (x, y) in enumerate([(186, 86), (198, 78), (198, 94), (212, 86), (214, 70), (216, 102)]):
        P.add(f'<circle cx="{x}" cy="{y}" r="2" fill="{TEAL}" opacity=".7"/>')
    label(P, 102, 182, 52, 48, "水", 3, size=17)
    for cx, t, c in [(222, "重曹", WHITE), (302, "クエン酸", LEM)]:
        lathe(P, cx, [(28, 166), (34, 178), (34, 258)], c, .55)
        lathe(P, cx, [(31, 152), (31, 168)], WOOD, .9, top=WOOD, round_=False)
        label(P, cx - 28, 194, 56, 34, t, 1, size=13)
    P.ink("M196 178Q222 184 250 178M276 178Q302 184 330 178", .8, .5)


def p_soap(P):
    P.add('<g transform="translate(176 198) rotate(-7)">')
    d = rr(-86, -34, 172, 64, 26)
    s = "M-86 0V12Q-86 44 -58 44H58Q86 44 86 12V0Z"
    paint(P, s, PAPER)
    S(P, s, BEIGE, 1.4, .9)
    paint(P, d, PAPER)
    S(P, d, CREAM, 1.5, .95)
    P.ink(rr(-68, -23, 136, 40, 16), .8, .5)
    P.add(f'<text x="0" y="5" text-anchor="middle" font-family="\'Klee One\',serif" font-size="22" font-weight="600" letter-spacing="8" fill="{INK}" opacity=".75">石けん</text></g>')
    for x, y, r in [(278, 150, 24), (306, 184, 15), (252, 116, 14), (296, 112, 9), (322, 146, 8), (108, 128, 12), (128, 108, 7), (88, 150, 6), (246, 238, 13), (270, 248, 18), (298, 238, 14), (318, 250, 9)]:
        P.add(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{ICE}" fill-opacity=".45" stroke="{INK}" stroke-width="1"/>'
              f'<path d="M{_f(x - r * .5)} {_f(y - r * .2)}q{_f(r * .1)} {_f(-r * .4)} {_f(r * .5)} {_f(-r * .45)}" fill="none" stroke="{WHITE}" stroke-width="{_f(max(1.2, r * .14))}" stroke-linecap="round"/>')


def p_sweater(P):
    d = ("M158 84Q200 104 242 84L282 100Q304 112 316 178L328 236L294 246L272 176L274 262H126L128 176L106 246L72 236L84 178Q96 112 118 100Z")
    paint(P, d, PAPER)
    S(P, d, "#B8604A", 1.6, .6)
    knit(P, 134, 124, 134, 126, 11)
    S(P, "M126 250H274V268H126Z", "#B8604A", 1.2, .8)
    for i in range(15):
        P.ink(f"M{132 + i * 10} 251v16", .8, .5)
    for a in ("M70 228L104 238L101 252L66 242Z", "M330 228L296 238L299 252L334 242Z"):
        S(P, a, "#B8604A", 1.2, .8)
    n = "M156 84Q200 108 244 84L238 74Q200 92 162 74Z"
    paint(P, n, PAPER)
    S(P, n, "#B8604A", 1.3, .85)
    P.ink("M128 176L132 126M272 176L268 126", 1, .6)
    P.add(f'<path d="M134 158h132M134 164h132" stroke="{CREAM}" stroke-width="3" opacity=".8"/>')
    # 洗濯表示の布ラベル
    P.ink("M200 98v14", 1)
    P.add(f'<rect x="178" y="112" width="44" height="34" rx="2" fill="{WHITE}" stroke="{INK}" stroke-width="1.1"/>')
    P.ink("M186 122l3 14h22l3 -14M187 126q3 3 6 0t6 0t6 0t6 0", 1.2)


def p_jubako(P):
    box(P, 100, 190, 150, 42, 44, 30, "#3B2A2A", .92, top=CRIM)
    box(P, 100, 146, 150, 42, 44, 30, "#3B2A2A", .92, top=CRIM)
    box(P, 94, 128, 162, 16, 46, 32, "#3B2A2A", .92, top="#4A3230")
    P.add(f'<path d="M112 178q20 -22 44 -8t44 -8t40 2" fill="none" stroke="{YEL}" stroke-width="2.4" opacity=".95"/>')
    for x, y in [(134, 164), (186, 172), (226, 156), (150, 212), (206, 214)]:
        P.add(f'<g transform="translate({x} {y})">' + "".join(f'<ellipse cx="4.6" rx="4.4" ry="2.6" transform="rotate({a * 72})" fill="{YEL}"/>' for a in range(5)) + f'<circle r="1.8" fill="{CRIM}"/></g>')
    for x, y in [(150, 110), (206, 106), (250, 110)]:
        P.add(f'<circle cx="{x}" cy="{y}" r="4" fill="{YEL}" opacity=".85"/>')
    lathe(P, 300, [(38, 208), (36, 230), (20, 250), (18, 262)], CRIM, .85, top=SOY, ry=.2)


def p_bleach(P):
    def bottle(cx, col, mark):
        lathe(P, cx, [(13, 92), (14, 106), (40, 128), (42, 190), (40, 260)], col, .8)
        lathe(P, cx, [(16, 72), (16, 94)], WHITE, .9, top=WHITE, round_=False)
        label(P, cx - 30, 146, 60, 72, mark, 5, size=13)
    bottle(130, G3, "塩素系")
    bottle(272, PINK, "酸性")
    P.add(f'<path d="M184 170l34 34M218 170l-34 34" stroke="{CRIM}" stroke-width="9" stroke-linecap="round" opacity=".9"/>')
    P.ink("M184 170l34 34M218 170l-34 34", 1.2, .6)
    P.ink("M176 246h50M176 252h50", .8, .4)


def p_humidifier(P):
    lathe(P, 200, [(34, 118), (62, 136), (78, 190), (76, 250)], ICE, .7)
    lathe(P, 200, [(16, 104), (30, 120)], WHITE, .9, top=GREY)
    P.ink("M126 214Q200 230 275 214", 1, .6)
    S(P, el(200, 240, 9, 5), G2, 1.1, .9)
    P.ink("M150 160Q144 180 146 204", 1, .4)
    S(P, "M132 184Q166 194 200 188T268 184L272 214Q200 230 128 214Z", TEAL, .8, .4)
    for a, b in [(0, 0), (-18, 8), (20, 6)]:
        P.ink(f"M{200 + a} {96 - b}q-12 -14 0 -26t{a * .8} -28", 1.6, .4)
    for x, y, r in [(166, 52, 10), (184, 40, 13), (208, 34, 15), (232, 44, 12), (220, 54, 9)]:
        P.add(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{ICE}" opacity=".5"/>')
    drops(P, [(292, 120, 7), (312, 150, 5), (92, 128, 6)])
    shade(P, 130, 266, 140)


def p_yarn(P):
    def ball(cx, cy, r, col):
        paint(P, el(cx, cy, r, r), PAPER)
        S(P, el(cx, cy, r, r), col, 1.5, .75)
        for k in range(5):
            o = (k - 2) * r * .3
            P.ink(f"M{_f(cx - r * .8 + abs(o) * .3)} {_f(cy + o - r * .2)}Q{_f(cx)} {_f(cy + o - r * .55)} {_f(cx + r * .8 - abs(o) * .3)} {_f(cy + o + r * .1)}", .9, .55)
        for k in range(4):
            o = (k - 1.5) * r * .32
            P.ink(f"M{_f(cx + o - r * .3)} {_f(cy + r * .75)}Q{_f(cx + o + r * .35)} {_f(cy)} {_f(cx + o)} {_f(cy - r * .8)}", .9, .45)
    P.ink("M96 70L250 232", 3.6)
    P.add(f'<path d="M96 70L250 232" stroke="{WOOD}" stroke-width="2"/>')
    P.ink("M286 62L150 236", 3.6)
    P.add(f'<path d="M286 62L150 236" stroke="{WOOD}" stroke-width="2"/>')
    for x, y in [(96, 70), (286, 62)]:
        S(P, el(x, y, 6, 6), WOOD, 1.2, .95)
    ball(158, 182, 58, CREAM)
    ball(250, 204, 44, GREY)
    ball(204, 122, 34, "#B8604A")
    P.ink("M290 226C330 236 320 262 280 262S180 268 130 262", 2, .8)


def p_sheep(P):
    # 羊: もこもこの毛
    for x, y, w in [(140, 218, 13), (166, 226, 13), (226, 226, 13), (250, 218, 13)]:
        S(P, rr(x, y, w, 46, 4), SOY, 1.3, .75)
        S(P, rr(x - 1, y + 38, w + 2, 9, 3), INK, 1, .7)
    pts = []
    for i in range(20):
        a = i / 20 * 6.283
        q = 1.08 if i % 2 else .97
        pts.append((196 + math.cos(a) * 88 * q, 176 + math.sin(a) * 58 * q))
    d = smooth(pts, True)
    paint(P, d, WHITE)
    S(P, d, CREAM, 1.7, .7)
    for x, y in [(150, 160), (180, 146), (214, 150), (244, 168), (166, 186), (200, 180), (232, 198), (188, 212), (146, 200), (262, 190)]:
        P.ink(f"M{x - 9} {y}q3 -9 10 -7t7 8q-5 5 -9 1", 1, .5)
    S(P, smooth([(106, 116), (132, 118), (138, 148), (126, 176), (108, 180), (92, 166), (92, 136)], True), SOY, 1.5, .7)
    for x, y in [(104, 106), (118, 100), (132, 108), (124, 116), (110, 118)]:
        P.add(f'<circle cx="{x}" cy="{y}" r="9" fill="{WHITE}" stroke="{INK}" stroke-width="1"/>')
    P.leaf(136, 126, 10, 28, 7, "lance", BRN, bend=.3, veins=0)
    P.leaf(92, 128, 168, 26, 7, "lance", BRN, bend=-.2, veins=0)
    P.add(f'<circle cx="104" cy="144" r="2.6" fill="{INK}"/><circle cx="122" cy="144" r="2.6" fill="{INK}"/>')
    P.ink("M108 168q5 4 10 0M113 164v5", 1.2)
    P.ground(196, 268, 100)
    for x in (72, 300, 322):
        P.ink(f"M{x} 268q-2 -12 -8 -16M{x} 268q0 -14 2 -20M{x} 268q4 -10 10 -13", 1.1, .7)


def p_yutanpo(P):
    d = smooth([(74, 188), (84, 148), (130, 122), (200, 114), (270, 122), (316, 148), (326, 188), (314, 224), (268, 246), (200, 252), (132, 246), (86, 224)], True)
    paint(P, d, PAPER)
    S(P, d, STEEL, 1.7, .75)
    P.ink(smooth([(92, 188), (102, 158), (140, 138), (200, 132), (260, 138), (298, 158), (308, 188), (296, 214), (258, 230), (200, 236), (142, 230), (104, 214)], True), 1, .6)
    for i in range(13):
        x = 116 + i * 14
        k = 1 - ((x - 200) / 118) ** 2
        P.ink(f"M{x} {184 - 40 * k ** .5:.1f}Q{x + 5} 184 {x} {184 + 40 * k ** .5:.1f}", 1.6, .4)
        P.add(f'<path d="M{x + 5} {186 - 38 * k ** .5:.1f}V{184 + 36 * k ** .5:.1f}" stroke="{WHITE}" stroke-width="2.4" opacity=".5"/>')
    lathe(P, 200, [(17, 92), (17, 118)], YEL, .85, top=YEL, round_=False)
    P.ink("M186 98v16M192 100v16M200 100v17M208 100v16M214 98v16", .8, .6)
    P.ink("M184 88q0 -18 16 -18t16 18", 2.4)
    steam(P, 262, 100, 3, 34)
    shade(P, 120, 262, 170)


def p_window(P):
    paint(P, "M92 46H308V246H92Z", ICE, .75)
    for x in (100, 206):
        P.add(f'<path d="M{x} 54H{x + 94}V238H{x}Z" fill="#8FAFB6" opacity=".35"/>')
    S(P, "M84 38H316V254H84ZM100 54V238H194V54ZM206 54V238H300V54Z", WOOD, 1.4, .85)
    P.ink("M100 146H194M206 146H300", 5, .8)
    P.add(f'<path d="M100 146H194M206 146H300" stroke="{WOOD}" stroke-width="3.6"/>')
    r = P.r
    for i in range(60):
        x = r.choice([r.uniform(106, 188), r.uniform(212, 294)])
        y = 60 + (r.random() ** .6) * 172
        if abs(y - 146) < 7:
            continue
        P.add(f'<circle cx="{_f(x)}" cy="{_f(y)}" r="{_f(r.uniform(1.4, 4.2))}" fill="{WHITE}" fill-opacity=".85" stroke="{INK}" stroke-width=".5"/>')
    for x, y, h in [(122, 96, 34), (164, 170, 46), (232, 104, 30), (276, 168, 50), (250, 186, 34)]:
        P.add(f'<path d="M{x} {y}v{h}" stroke="{WHITE}" stroke-width="4" stroke-linecap="round" opacity=".8"/>')
        drops(P, [(x, y + h, 4.4)], WHITE)
    S(P, rr(72, 252, 256, 14, 3), WOOD, 1.4, .95)
    # ふき取る布
    c = smooth([(248, 250), (262, 232), (290, 230), (318, 240), (326, 258), (300, 270), (266, 270)], True)
    paint(P, c, PAPER)
    S(P, c, PINK, 1.3, .8)
    P.ink("M262 246q20 -8 44 0M272 258q18 -6 40 -2", .9, .5)


def p_battery(P):
    def cell(cx, y0, r, h, c1, c2):
        lathe(P, cx, [(r * .3, y0 - 9), (r * .3, y0)], STEEL, .9, top=STEEL, round_=False)
        lathe(P, cx, [(r, y0), (r, y0 + h * .3)], c1, .9, top=STEEL, round_=False)
        lathe(P, cx, [(r, y0 + h * .3), (r, y0 + h)], c2, .85, round_=False)
        P.add(f'<text x="{cx}" y="{_f(y0 + h * .2)}" text-anchor="middle" font-family="sans-serif" font-size="{_f(r * .7)}" font-weight="700" fill="{INK}">+</text>'
              f'<text x="{cx}" y="{_f(y0 + h * .95)}" text-anchor="middle" font-family="sans-serif" font-size="{_f(r * .8)}" font-weight="700" fill="{WHITE}">−</text>')
    cell(132, 84, 36, 172, YEL, GD)
    cell(224, 118, 23, 138, YEL, GD)
    cell(294, 140, 16, 116, ORA, "#4A4F57")
    P.add(f'<rect x="108" y="158" width="48" height="58" fill="{WHITE}" stroke="{INK}" stroke-width="1"/>')
    P.add(f'<text x="132" y="180" text-anchor="middle" font-family="\'Klee One\',serif" font-size="13" font-weight="600" fill="{INK}">推奨期限</text>'.replace("推奨期限", "期限"))
    P.ink("M116 190h32M116 198h32M116 206h20", .9, .55)
    shade(P, 98, 266, 220)


def p_wrap(P):
    # 引き出したフィルム
    film = "M96 176L276 128L318 236Q300 262 270 250T206 262T138 254L126 246Z"
    paint(P, film, ICE, .5)
    P.ink(film, 1, .55)
    P.ink("M150 170L186 254M206 156L250 246M176 184q30 20 80 -8", .8, .35)
    P.add('<g transform="rotate(-15 190 150)">')
    box(P, 76, 128, 220, 36, 26, 24, "#7FA0A0", .8, top=CREAM)
    P.ink("M76 160l6 5l6 -5l6 5l6 -5l6 5l6 -5l6 5l6 -5l6 5l6 -5l6 5l6 -5l6 5l6 -5l6 5l6 -5l6 5l6 -5l6 5l6 -5l6 5l6 -5l6 5l6 -5l6 5l6 -5l6 5l6 -5l6 5l6 -5l6 5l6 -5l6 5l6 -5l6 5l4 -4", 1.2)
    P.add(f'<text x="186" y="152" text-anchor="middle" font-family="\'Klee One\',serif" font-size="18" font-weight="600" letter-spacing="4" fill="{WHITE}">食品用ラップ</text>')
    P.ink(el(309, 134, 7, 11), 1.2)
    P.ink(el(309, 134, 3, 5), 1)
    P.add("</g>")


def p_kairo(P):
    P.add('<g transform="rotate(-8 160 160)">')
    d = rr(92, 84, 136, 168, 10)
    paint(P, d, PAPER)
    S(P, d, ORA, 1.6, .7)
    P.ink(rr(100, 92, 120, 152, 7), .8, .5, ' stroke-dasharray="3 3"')
    P.add(f'<text x="160" y="138" text-anchor="middle" font-family="\'Klee One\',serif" font-size="24" font-weight="600" letter-spacing="3" fill="{INK}">カイロ</text>')
    label(P, 116, 156, 88, 66, "最高温度", 6, size=13)
    P.add("</g>")
    P.add('<g transform="rotate(12 276 186)">')
    d = rr(232, 128, 88, 112, 12)
    paint(P, d, WHITE)
    S(P, d, CREAM, 1.5, .7)
    P.ink(rr(238, 134, 76, 100, 9), .7, .5)
    for i in range(38):
        P.add(f'<circle cx="{_f(P.u(248, 304))}" cy="{_f(P.u(146, 226))}" r="{_f(P.u(1, 2.2))}" fill="{SOY}" opacity=".45"/>')
    P.add("</g>")
    steam(P, 296, 108, 3, 40, 18)


def p_faucet(P):
    S(P, rr(120, 92, 26, 178, 4), STEEL, 1.5, .8)
    # 保温の布
    for i in range(6):
        y = 150 + i * 19
        d = f"M112 {y}Q133 {y + 9} 154 {y - 3}L154 {y + 15}Q133 {y + 27} 112 {y + 18}Z"
        paint(P, d, PAPER)
        S(P, d, BEIGE, 1.2, .9)
    S(P, "M120 96H218Q250 96 250 128V144H226V132Q226 120 214 120H120Z", STEEL, 1.5, .85)
    S(P, rr(221, 142, 34, 12, 3), STEEL, 1.3, .95)
    S(P, rr(178, 78, 16, 20, 2), STEEL, 1.3, .9)
    P.ink("M156 72H216", 8, .9)
    P.add(f'<path d="M156 72H216" stroke="{TEAL}" stroke-width="5.6" stroke-linecap="round"/>')
    P.ink(el(186, 72, 5, 5), 1.2)
    # つらら
    for x, h, w in [(230, 74, 7), (240, 96, 8), (248, 58, 5)]:
        d = f"M{x - w} 155Q{x} 160 {x + w} 155L{x + 1} {155 + h}Z"
        paint(P, d, WHITE)
        S(P, d, ICE, 1.2, .8)
        P.ink(f"M{x - w * .3} 162L{x} {145 + h}", .7, .5)
    for x, y in [(296, 92), (318, 150), (290, 206), (80, 74)]:
        for a in range(3):
            c, s = math.cos(a * 1.047) * 10, math.sin(a * 1.047) * 10
            P.ink(f"M{_f(x - c)} {_f(y - s)}L{_f(x + c)} {_f(y + s)}", 1.4, .55)
    P.ground(133, 272, 56)


def p_kerosene(P):
    d = "M112 120Q112 106 126 106H160V94H232V106H254Q268 106 268 120V252Q268 266 254 266H126Q112 266 112 252Z"
    paint(P, d, PAPER)
    S(P, d, CRIM, 1.7, .75)
    P.ink("M172 106H220", 1, .5)
    S(P, rr(166, 78, 60, 13, 6), CRIM, 1.4, .85)
    P.ink("M172 91V106M220 91V106", 1.4)
    lathe(P, 138, [(15, 90), (15, 108)], WHITE, .9, top=WHITE, round_=False)
    P.ink("M130 146L250 236M250 146L130 236", 2, .35)
    P.ink(rr(126, 134, 128, 116, 8), 1.1, .5)
    label(P, 156, 172, 68, 38, "灯油", 1, size=19)
    # 給油ポンプ
    S(P, "M298 86Q286 70 298 56H314Q326 70 314 86Z", CRIM, 1.3, .8)
    P.ink("M294 66h24M293 74h26", .9, .5)
    S(P, rr(300, 86, 12, 150, 3), WHITE, 1.3, .7)
    P.ink("M300 96C282 100 284 130 286 160", 5, .9)
    P.add(f'<path d="M300 96C282 100 284 130 286 160" stroke="{WHITE}" stroke-width="3" fill="none"/>')
    P.ink("M300 206h12M300 214h12M300 222h12", .9, .5)


def p_blanket(P):
    fold(P, 82, 142, 224, 28, [ROSE, CREAM, ROSE, CREAM], 4, 12)
    d = "M94 142H306Q316 128 304 116L282 96H122Q96 104 90 124Z"
    paint(P, d, PAPER)
    S(P, d, ROSE, 1.5, .75)
    for i in range(5):
        P.ink(f"M{112 + i * 40} 100Q{106 + i * 42} 120 {110 + i * 44} 140", .9, .4)
    P.ink("M98 126Q200 118 308 126", .9, .4)
    # 中の電熱線を点線で
    P.add(f'<path d="M124 108H276q12 8 0 13H116q-10 8 2 13H288" fill="none" stroke="{CRIM}" stroke-width="1.8" stroke-dasharray="5 4" opacity=".85"/>')
    # コントローラー
    P.ink("M306 190C346 196 346 238 322 246", 3)
    P.add('<g transform="rotate(-10 288 244)">')
    c = rr(250, 226, 76, 38, 9)
    paint(P, c, PAPER)
    S(P, c, WHITE, 1.5, .8)
    S(P, rr(260, 240, 40, 10, 5), GREY, 1, .6)
    P.add(f'<circle cx="272" cy="245" r="7" fill="{CRIM}" stroke="{INK}" stroke-width="1.1"/>')
    P.add(f'<text x="280" y="236" text-anchor="middle" font-size="7.5" font-family="sans-serif" fill="{INK}">弱　　強</text>')
    P.add(f'<circle cx="313" cy="245" r="3.4" fill="{ORA}" stroke="{INK}" stroke-width=".8"/></g>')


# ---------- 素肌 ----------
def p_cosme(P):
    lathe(P, 142, [(12, 98), (14, 116), (38, 138), (40, 200), (38, 258)], "#B07A3E", .75)
    lathe(P, 142, [(9, 58), (15, 72), (15, 98)], INK, .75, top=INK, round_=False)
    label(P, 112, 158, 60, 66, "化粧水", 6, size=14)
    P.stem([(300, 266), (282, 190), (264, 118)], 1.4, G3)
    P.stem([(286, 206), (308, 168), (318, 136)], 1.2, G3)
    P.stem([(278, 176), (246, 158), (232, 152)], 1.1, G3)
    P.daisy(262, 108, 26, 16, WHITE, YEL, .92, True)
    P.daisy(320, 128, 20, 15, WHITE, YEL, .8, True)
    P.daisy(226, 150, 15, 14, WHITE, YEL, .85, True)
    P.feather(290, 224, -30, 46, 2, G1)
    P.feather(286, 214, 208, 44, 2, G1)


def p_cream(P):
    P.add('<g transform="rotate(-16 256 150)">')
    t = "M234 60H282L276 220H240Z"
    paint(P, t, PAPER)
    S(P, t, ICE, 1.5, .85)
    P.ink("M234 68H282", 1.2)
    for i in range(8):
        P.ink(f"M{237 + i * 6} 61v6", .7, .6)
    S(P, rr(243, 220, 30, 24, 3), WHITE, 1.3, .9)
    P.ink("M250 222v20M258 222v20M266 222v20", .7, .5)
    label(P, 240, 104, 36, 70, "", 0)
    tate(P, 258, 124, "薬用", 17)
    P.ink("M248 156h20M248 163h14", .8, .5)
    P.add("</g>")
    lathe(P, 146, [(58, 182), (62, 194), (60, 244)], WHITE, .7)
    e = el(146, 182, 58, 13)
    paint(P, e, PAPER)
    S(P, e, CREAM, 1.4, .8)
    S(P, "M108 182Q120 160 146 162Q152 148 164 152Q160 162 176 168Q188 176 184 184Q146 194 108 182Z", WHITE, 1.2, .9)
    P.ink("M124 176q14 -8 28 -4t22 6", .9, .5)
    label(P, 114, 206, 64, 26, "クリーム", 0, size=14)
    P.add('<g transform="translate(92 256) rotate(-6)">')
    S(P, el(0, 0, 52, 11), PAPER2, 1.3, .9)
    P.ink("M-52 0v6A52 11 0 0 0 52 6v-6", 1.3)
    P.add("</g>")


def p_feather(P):
    def plume(x, y, ang, L, W, col):
        P.add(f'<g transform="translate({x} {y}) rotate({ang})">')
        up = [(L * t, -W * math.sin(math.pi * min(1, t * .92 + .08)) ** .7) for t in [i / 10 for i in range(11)]]
        lo = [(L * t, W * .8 * math.sin(math.pi * min(1, t * .92 + .08)) ** .7) for t in [i / 10 for i in range(11)]]
        d = smooth(up + lo[::-1], True)
        paint(P, d, PAPER)
        S(P, d, col, 1.4, .75)
        for i in range(17):
            t = .04 + i * .056
            P.ink(f"M{_f(L * t)} 0q{_f(L * .04)} {_f(-W * .3)} {_f(L * .1)} {_f(-W * .82 * math.sin(math.pi * min(1, t + .1)) ** .7)}M{_f(L * t)} 0q{_f(L * .04)} {_f(W * .3)} {_f(L * .1)} {_f(W * .66 * math.sin(math.pi * min(1, t + .1)) ** .7)}", .6, .5)
        P.ink(f"M{_f(-L * .2)} 0Q{_f(L * .5)} {_f(-W * .1)} {_f(L * .98)} 0", 1.8)
        P.add("</g>")
    plume(118, 236, -58, 176, 27, GREY)
    plume(176, 246, -44, 150, 21, WHITE)
    # ダウン(綿毛のかたまり)
    for cx, cy, r in [(276, 206, 46), (108, 104, 28)]:
        for i in range(34):
            a = i / 34 * 6.283 + P.u(-.06, .06)
            q = r * P.u(.72, 1.05)
            P.ink(f"M{cx} {cy}Q{_f(cx + math.cos(a + .3) * q * .6)} {_f(cy + math.sin(a + .3) * q * .6)} {_f(cx + math.cos(a) * q)} {_f(cy + math.sin(a) * q)}", .7, .55)
            for k in (.55, .8):
                bx, by = cx + math.cos(a + .1) * q * k, cy + math.sin(a + .1) * q * k
                P.ink(f"M{_f(bx)} {_f(by)}l{_f(math.cos(a + 1) * 5)} {_f(math.sin(a + 1) * 5)}M{_f(bx)} {_f(by)}l{_f(math.cos(a - 1) * 5)} {_f(math.sin(a - 1) * 5)}", .5, .4)
        P.add(f'<circle cx="{cx}" cy="{cy}" r="{_f(r * .55)}" fill="{WHITE}" opacity=".55"/><circle cx="{cx}" cy="{cy}" r="3" fill="{BRN}"/>')


def p_makeup(P):
    # コンパクト
    paint(P, el(142, 124, 58, 56), PAPER)
    S(P, el(142, 124, 58, 56), ROSE, 1.6, .75)
    S(P, el(142, 124, 47, 45), ICE, 1.1, .85)
    P.ink("M116 112l22 -22M120 126l34 -34", 1.4, .35)
    paint(P, el(142, 222, 62, 28), PAPER)
    S(P, "M80 222v10A62 28 0 0 0 204 232v-10Z", ROSE, 1.4, .8)
    S(P, el(142, 222, 62, 28), ROSE, 1.5, .8)
    S(P, el(142, 221, 48, 20), CREAM, 1.1, .95)
    P.ink("M112 220q30 -10 58 2M120 228q24 -6 44 0", .8, .4)
    S(P, rr(130, 180, 24, 12, 3), YEL, 1.2, .9)
    # 口紅
    lathe(P, 262, [(20, 194), (20, 258)], INK, .72, round_=False)
    lathe(P, 262, [(16, 158), (16, 194)], YEL, .85, top=YEL, round_=False)
    s = "M250 158V118Q252 98 274 92V158Q262 163 250 158Z"
    paint(P, s, PAPER)
    S(P, s, CRIM, 1.4, .9)
    P.ink("M250 118Q262 122 274 92", 1, .6)
    # 期限の札
    P.ink("M282 206q20 -8 24 6", 1)
    label(P, 290, 212, 44, 40, "3年", 2, size=16, rot=8)


def p_towel(P):
    fold(P, 92, 134, 190, 30, [WHITE, "#9DB4A6", CREAM, ROSE], 4, 14)
    for i, c in enumerate((TEAL, WHITE, ORA, WHITE)):
        for k in (0, 7):
            P.add(f'<path d="M{230 + k} {137 + i * 30}v24" stroke="{c}" stroke-width="3.4" opacity=".75"/>')
    for i in range(4):
        for k in range(26):
            P.ink(f"M{110 + k * 6.6 + P.u(-1, 1):.1f} {140 + i * 30 + P.u(0, 6):.1f}l1.5 3", .6, .3)
    # タグ
    P.ink("M282 150q14 -2 18 6", 1)
    label(P, 288, 156, 44, 48, "綿", 3, size=18, rot=6)
    P.stem([(116, 128), (136, 100), (170, 84)], 1.6, BRN)
    for x, y, r in [(176, 76, 22)]:
        for k in range(7):
            a = k / 7 * 6.28
            P.add(f'<circle cx="{_f(x + math.cos(a) * r * .5)}" cy="{_f(y + math.sin(a) * r * .42)}" r="{_f(r * .46)}" fill="{WHITE}" stroke="{INK}" stroke-width=".9"/>')
        P.add(f'<circle cx="{x}" cy="{y}" r="{_f(r * .45)}" fill="{WHITE}" stroke="{INK}" stroke-width=".7"/>')
    P.leaf(136, 100, -120, 34, 11, "ovate", G2, bend=.05, veins=3)
    shade(P, 104, 264, 170)


def p_static(P):
    # ドアノブと指先のあいだの火花
    S(P, rr(248, 92, 44, 148, 8), YEL, 1.5, .7)
    P.ink(el(270, 108, 4, 4), 1)
    P.ink(el(270, 224, 4, 4), 1)
    lathe(P, 270, [(12, 150), (12, 160)], YEL, .8)
    paint(P, el(262, 164, 27, 27), PAPER)
    S(P, el(262, 164, 27, 27), YEL, 1.6, .9)
    P.add(f'<path d="M244 156q4 -14 18 -14" stroke="{WHITE}" stroke-width="4" stroke-linecap="round" fill="none" opacity=".85"/>')
    # 手
    h = "M64 128L112 132Q140 130 158 142L190 154Q202 160 196 168Q190 174 178 170L150 164Q168 178 162 186Q168 196 158 202Q160 212 148 214Q130 220 108 210L64 208Z"
    paint(P, h, PAPER)
    S(P, h, "#EBC9AE", 1.6, .85)
    P.ink("M150 164Q138 158 124 162M162 186Q148 184 136 184M158 202Q146 202 134 200", 1.1, .7)
    c = "M40 116H84V222H40Z"
    paint(P, c, PAPER)
    S(P, c, BLUE, 1.4, .65)
    for i in range(5):
        P.ink(f"M{46 + i * 8} 118V220", .9, .4)
    b = "M202 152L220 140L214 156L234 150L212 176L216 162L200 168Z"
    paint(P, b, LEM)
    P.ink(b, 1.3)
    for a in (-70, -110, 70, 110):
        x, y = math.cos(math.radians(a)), math.sin(math.radians(a))
        P.ink(f"M{_f(216 + x * 28)} {_f(158 + y * 26)}l{_f(x * 14)} {_f(y * 14)}", 1.6, .7)


def p_gloves(P):
    def glove(x, flip, col):
        P.add(f'<g transform="translate({x} 0){" scale(-1 1)" if flip else ""}">')
        d = ("M-34 262L-36 190Q-44 160 -40 130L-38 96Q-36 84 -28 86Q-20 88 -21 98L-20 132L-14 72Q-12 60 -3 61Q6 62 5 74L4 130L12 76Q14 66 22 68Q30 70 28 82L22 138L34 104Q38 94 46 98Q52 102 49 112L38 162"
             "Q34 180 36 196L34 262Z")
        paint(P, d, PAPER)
        S(P, d, col, 1.6, .75)
        t = "M-36 188Q-58 172 -66 150Q-70 138 -60 136Q-52 134 -48 144L-38 162"
        S(P, t + "Z", col, 1.4, .75)
        S(P, rr(-38, 250, 76, 18, 7), col, 1.4, .9)
        for i in range(5):
            P.ink(f"M{-26 + i * 13} 210q4 5 8 0", .8, .4)
        for i in range(4):
            P.ink(f"M{-24 + i * 14} 178q4 5 8 0", .8, .4)
        P.add("</g>")
    glove(140, False, LEM)
    glove(264, True, "#E3A9A0")
    drops(P, [(78, 96, 6), (330, 104, 5), (204, 60, 5)])


def p_mask(P):
    for s, x in ((-1, 104), (1, 296)):
        P.ink(f"M{x} 134C{x + s * 52} 126 {x + s * 52} 222 {x} 214", 3)
        P.add(f'<path d="M{x} 134C{x + s * 52} 126 {x + s * 52} 222 {x} 214" stroke="{WHITE}" stroke-width="1.4" fill="none"/>')
    d = "M104 118Q200 98 296 118V222Q200 250 104 222Z"
    paint(P, d, WHITE)
    S(P, d, ICE, 1.7, .65)
    for y, k in [(146, 8), (168, 4), (190, -2)]:
        P.ink(f"M108 {y}Q200 {y - k} 292 {y}M108 {y + 6}Q200 {y + 6 - k} 292 {y + 6}", 1, .55)
    P.ink("M150 116Q200 106 250 116", 4, .5)
    stitch(P, "M110 126Q200 106 290 126M110 216Q200 242 290 216")
    P.ink("M112 122V220M288 122V220", 1, .6)
    label(P, 160, 252, 80, 22, "", 0)
    P.add(f'<text x="200" y="268" text-anchor="middle" font-family="\'Klee One\',serif" font-size="13" font-weight="600" fill="{INK}">不織布</text>')


# ---------- これから出てきそうな品 ----------
def p_egg(P):
    d = "M72 214H328L306 262H94Z"
    for x, c in [(118, WHITE), (172, "#E2B690"), (228, WHITE), (282, "#E2B690")]:
        e = f"M{x} 124C{x + 24} 124 {x + 30} 172 {x + 28} 192C{x + 26} 214 {x - 26} 214 {x - 28} 192C{x - 30} 172 {x - 24} 124 {x} 124Z"
        paint(P, e, PAPER)
        S(P, e, c, 1.5, .85)
        P.add(f'<path d="M{x - 14} 164q2 -18 12 -24" fill="none" stroke="{WHITE}" stroke-width="4" stroke-linecap="round" opacity=".7"/>')
    paint(P, d, PAPER)
    S(P, "M72 206Q92 186 118 206Q144 186 172 206Q200 186 228 206Q256 186 282 206Q308 186 328 206L306 262H94Z", GREY, 1.5, .85)
    for i in range(4):
        P.ink(f"M{100 + i * 55} 216q18 26 40 0", 1, .5)


def p_milk(P):
    lathe(P, 158, [(20, 78), (22, 106), (42, 134), (44, 200), (42, 262)], WHITE, .85)
    lathe(P, 158, [(24, 62), (24, 80)], BLUE, .7, top=BLUE, round_=False)
    label(P, 126, 160, 64, 54, "牛乳", 3, size=17)
    lathe(P, 266, [(32, 160), (28, 262)], ICE, .35, top=ICE, round_=False)
    lathe(P, 266, [(31, 182), (28, 260)], WHITE, .95, top=WHITE, round_=False)


def p_bread(P):
    d = "M84 246V150Q66 118 104 104Q142 88 180 104Q214 120 196 150V246Z"
    s = "M180 104Q250 82 312 100Q340 118 322 146V228L196 246V150Q214 120 180 104Z"
    paint(P, s, PAPER)
    S(P, s, "#B9773C", 1.5, .8)
    P.ink("M228 98q14 24 8 50v90M270 96q14 22 8 46v90", .9, .4)
    paint(P, d, PAPER)
    S(P, d, "#B9773C", 1.6, .8)
    S(P, "M94 238V150Q78 124 108 113Q142 100 174 113Q202 126 186 150V238Z", CREAM, 1, .98)
    for i in range(24):
        P.ink(f"M{_f(P.u(102, 178))} {_f(P.u(124, 230))}q2 -2 4 0", .8, .4)
    P.stem([(300, 276), (320, 250), (334, 226)], 1.2, YEL)
    P.ear(330, 232, -64, 40, YEL, .8, 7, 5)


def p_tofu(P):
    for d, c in ((el(212, 224, 146, 34), BLUE), (el(212, 220, 122, 25), WHITE)):
        paint(P, d, PAPER)
        S(P, d, c, 1.5, .5)
    box(P, 128, 160, 134, 60, 40, 28, WHITE, .5, top=WHITE, side=CREAM)
    P.ink("M130 172q30 -4 60 2M150 200q30 4 80 -4", .8, .3)
    for x, y in [(204, 134), (214, 140), (192, 140), (224, 134), (206, 144)]:
        S(P, el(x, y, 7, 4), G3, 1, .9)
    mame(P, 262, 92, 16, 70, 25, G1, 3)


def p_shoyu(P):
    lathe(P, 164, [(12, 84), (14, 106), (38, 132), (42, 200), (40, 262)], SOY, .85)
    lathe(P, 164, [(16, 62), (16, 86)], CRIM, .85, top=CRIM, round_=False)
    label(P, 134, 156, 60, 70, "", 0)
    tate(P, 164, 173, "しょうゆ", 13.5)
    paint(P, el(276, 244, 48, 16), PAPER)
    S(P, el(276, 244, 48, 16), WHITE, 1.5, .8)
    S(P, el(276, 243, 34, 10), SOY, 1, .85)
    mame(P, 240, 200, -22, 72, 26, G1, 3)


def p_oil(P):
    P.stem([(300, 262), (286, 180), (252, 108)], 1.8, BRN)
    for t, s in [(.15, 1), (.3, -1), (.45, 1), (.6, -1), (.78, 1), (.95, -1)]:
        x, y = 300 - 48 * t, 262 - 154 * t
        P.leaf(x, y, -108 + s * 52, 46, 7, "lance", GREY if s > 0 else G3, bend=.06 * s, veins=0, flip=s < 0)
    for x, y in [(292, 196), (268, 160)]:
        P.fruit(x, y, 9, 12, "#4A5236")
    lathe(P, 152, [(10, 66), (11, 112), (32, 138), (34, 200), (32, 262)], YEL, .8)
    lathe(P, 152, [(12, 44), (12, 68)], WOOD, .9, top=WOOD, round_=False)
    label(P, 126, 164, 52, 58, "油", 4, size=18)


def p_salt(P):
    lathe(P, 176, [(66, 170), (62, 206), (44, 240), (30, 250), (30, 258)], WOOD, .8, ry=.18)
    e = el(176, 170, 66, 13)
    paint(P, e, PAPER)
    S(P, e, WOOD, 1.4, .8)
    m = smooth([(118, 170), (146, 136), (176, 118), (208, 138), (234, 170), (176, 180)], True)
    paint(P, m, WHITE)
    S(P, m, WHITE, 1.4, .9)
    for i in range(26):
        x, y = P.u(140, 212), P.u(136, 172)
        P.ink(f"M{_f(x)} {_f(y)}h2v2h-2z", .6, .4)
    S(P, smooth([(206, 146), (222, 128), (238, 134), (234, 150), (220, 158)], True), WOOD, 1.3, .95)
    S(P, poly([(232, 130), (300, 84), (305, 92), (238, 140)]), WOOD, 1.3, .95)
    for x, y in [(286, 250), (300, 256), (270, 258), (312, 246)]:
        P.add(f'<rect x="{x}" y="{y}" width="6" height="6" fill="{WHITE}" stroke="{INK}" stroke-width=".8" transform="rotate(20 {x} {y})"/>')


def p_seaweed(P):
    for x, h, c, w in [(150, 200, G2, 22), (200, 226, GD, 26), (252, 190, G1, 20)]:
        L, R = [], []
        for i in range(12):
            t = i / 11
            o = math.sin(t * 9 + x) * 9
            ww = w * math.sin(math.pi * min(1, t * .85 + .12)) ** .6
            L.append((x + o - ww, 276 - h * t))
            R.append((x + o + ww, 276 - h * t))
        d = smooth(L + R[::-1], True)
        paint(P, d, PAPER)
        S(P, d, c, 1.4, .8)
        P.ink(smooth([((a[0] + b[0]) / 2, a[1]) for a, b in zip(L, R)]), 1, .5)
    P.ground(200, 280, 80)
    for x, y, r in [(300, 110, 6), (312, 90, 4), (96, 130, 5), (104, 104, 3)]:
        P.ink(el(x, y, r, r), 1, .6)


def p_fish(P):
    P.add('<g transform="rotate(-10 200 160)">')
    t = "M286 160L338 118Q328 160 338 206Z"
    S(P, t, BLUE, 1.5, .6)
    P.ink("M298 160L330 132M298 160L330 192M300 160H330", .8, .5)
    d = "M62 164C90 106 190 96 290 156L292 166C200 224 100 220 62 164Z"
    paint(P, d, WHITE)
    S(P, d, ICE, 1.6, .7)
    paint(P, "M64 162C90 106 190 96 290 156C220 150 140 146 64 162Z", BLUE, .5)
    S(P, "M150 112Q180 76 226 112L220 122Q180 110 156 118Z", BLUE, 1.3, .6)
    S(P, "M160 206Q176 236 200 212Z", BLUE, 1.2, .5)
    P.ink("M116 128Q132 164 112 198", 1.4, .8)
    P.add(f'<circle cx="92" cy="152" r="8" fill="{WHITE}" stroke="{INK}" stroke-width="1.3"/><circle cx="92" cy="152" r="4" fill="{INK}"/>')
    for i in range(8):
        for j in range(3):
            P.ink(f"M{140 + i * 17} {140 + j * 18}q6 6 0 12", .7, .4)
    P.ink("M62 164l14 4", 1.4)
    P.add("</g>")


def p_apple(P):
    P.fruit(162, 178, 64, 60, CRIM)
    P.ink("M138 126Q162 144 186 126M162 134Q158 108 172 92", 2)
    P.leaf(168, 104, -20, 54, 15, "ovate", G2, serr=.06, bend=.05, veins=4)
    d = smooth([(274, 164), (300, 150), (322, 170), (322, 210), (300, 240), (274, 236), (250, 240), (228, 212), (228, 172), (250, 152)], True)
    paint(P, d, WHITE)
    P.add(f'<path d="{d}" fill="{CREAM}" stroke="{CRIM}" stroke-width="5" opacity=".85"/>')
    P.ink(d, 1.4)
    P.ink("M274 166V236M274 184Q252 196 274 218Q296 196 274 184", 1, .7)
    for x in (268, 280):
        S(P, el(x, 200, 3, 6), SOY, .8, .9)


def p_strawberry(P):
    def berry(x, y, r):
        d = f"M{x} {y + r * 1.25}C{x - r * 1.4} {y + r * .5} {x - r * 1.1} {y - r * .7} {x} {y - r * .6}C{x + r * 1.1} {y - r * .7} {x + r * 1.4} {y + r * .5} {x} {y + r * 1.25}Z"
        paint(P, d, PAPER)
        S(P, d, CRIM, 1.5, .85)
        for i in range(4):
            for j in range(-2, 3):
                xx, yy = x + j * r * .36 + (i % 2) * r * .18, y - r * .25 + i * r * .32
                if abs(xx - x) < r * (.8 - i * .14):
                    P.add(f'<ellipse cx="{_f(xx)}" cy="{_f(yy)}" rx="1.6" ry="2.4" fill="{LEM}" stroke="{INK}" stroke-width=".4"/>')
        for a in (-150, -120, -90, -60, -30):
            P.leaf(x, y - r * .5, a, r * .6, r * .16, "lance", G2, bend=.05, veins=0)
    P.stem([(92, 260), (130, 150), (176, 92)], 1.6, G3)
    for a in (-150, -92, -34):
        P.leaf(176, 92, a, 56, 23, "ovate", G1, serr=.16, bend=.04, veins=4)
    P.ink("M150 130Q190 130 200 148M128 160Q120 176 118 188", 1.4)
    berry(206, 184, 34)
    berry(116, 216, 24)
    berry(282, 216, 30)
    P.ink("M206 160Q240 160 278 196", 1.3)


def p_imo(P):
    for x, y, L, W, a in [(176, 130, 170, 34, 12), (196, 208, 150, 30, -10)]:
        P.add(f'<g transform="translate({x} {y}) rotate({a})">')
        d = smooth([(-L / 2, 0), (-L * .3, -W * .8), (0, -W), (L * .3, -W * .7), (L / 2, 2), (L * .28, W * .8), (0, W), (-L * .3, W * .8)], True)
        paint(P, d, PAPER)
        S(P, d, "#8A3B52", 1.6, .8)
        for k in range(7):
            P.ink(f"M{_f(-L * .34 + k * L * .11)} {_f(P.u(-W * .5, W * .5))}q8 3 16 0", .9, .5)
        P.ink(f"M{_f(L / 2)} 2q14 4 22 -4M{_f(-L / 2)} 0q-12 2 -18 8", 1)
        P.add("</g>")
    paint(P, el(302, 224, 28, 24), PAPER)
    S(P, el(302, 224, 28, 24), "#8A3B52", 1.4, .8)
    S(P, el(302, 224, 23, 19), LEM, 1, .9)
    P.leaf(98, 118, -120, 48, 23, "cordate", G1, bend=.05, veins=4)


def p_coffee(P):
    lathe(P, 172, [(62, 142), (60, 178), (42, 216), (30, 226)], WHITE, .75, top=SOY, ry=.2)
    P.ink("M232 156C276 148 276 202 214 200", 6)
    P.add(f'<path d="M232 156C276 148 276 202 214 200" fill="none" stroke="{WHITE}" stroke-width="3.6"/>')
    paint(P, el(172, 240, 92, 17), PAPER)
    S(P, el(172, 240, 92, 17), WHITE, 1.5, .8)
    P.ink(el(172, 236, 46, 8), .9, .5)
    steam(P, 172, 120, 3, 44, 22)
    for x, y, a in [(290, 240, 20), (314, 256, -30), (300, 212, 60)]:
        P.add(f'<g transform="translate({x} {y}) rotate({a})">')
        S(P, el(0, 0, 14, 9), SOY, 1.2, .9)
        P.ink("M-13 0q6 -5 13 0t13 0", 1.2, .9)
        P.add("</g>")


def p_choco(P):
    P.add('<g transform="rotate(-10 200 160)">')
    for r in range(3):
        for c in range(5):
            x, y = 102 + c * 40, 96 + r * 36
            S(P, rr(x, y, 39, 35, 3), SOY, 1.3, .85)
            P.ink(rr(x + 6, y + 6, 27, 22, 2), .9, .5)
    f = "M92 168L120 160L150 170L182 158L214 170L246 160L278 170L312 160V240H92Z"
    paint(P, f, PAPER)
    S(P, f, STEEL, 1.4, .7)
    S(P, "M92 188H312V246H92Z", CRIM, 1.4, .75)
    label(P, 142, 198, 120, 36, "チョコレート", 1, size=16)
    P.add("</g>")


def p_shampoo(P):
    def pump(cx, y, w, h, col, t):
        lathe(P, cx, [(w * .5, y), (w, y + 16), (w, y + h * .5), (w, y + h)], col, .75)
        S(P, rr(cx - 11, y - 14, 22, 16, 3), WHITE, 1.2, .9)
        P.ink(f"M{cx} {y - 14}V{y - 32}", 4)
        S(P, f"M{cx - 30} {y - 40}H{cx + 12}Q{cx + 16} {y - 34} {cx + 12} {y - 30}H{cx - 18}L{cx - 30} {y - 26}Z", WHITE, 1.3, .9)
        label(P, cx - w * .72, y + 44, w * 1.44, 60, t, 4, size=11)
    pump(144, 116, 42, 148, TEAL, "シャンプー")
    pump(258, 138, 36, 126, PINK, "リンス")
    for x, y, r in [(318, 118, 10), (334, 138, 6), (322, 92, 5), (84, 110, 7)]:
        P.add(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{ICE}" fill-opacity=".5" stroke="{INK}" stroke-width="1"/>')


def p_tooth(P):
    P.add('<g transform="rotate(-28 200 150)">')
    S(P, rr(70, 126, 230, 14, 7), TEAL, 1.5, .8)
    for i in range(12):
        P.add(f'<path d="M{76 + i * 5} 126v-22" stroke="{WHITE if i % 2 else ICE}" stroke-width="4.4"/>')
    P.ink("M74 126V103H134V126", 1.3)
    for i in range(11):
        P.ink(f"M{79 + i * 5} 105v20", .7, .5)
    P.add("</g>")
    P.add('<g transform="rotate(8 220 220)">')
    t = "M112 196H270L286 210V236L270 250H112Z"
    paint(P, t, PAPER)
    S(P, t, WHITE, 1.5, .8)
    S(P, "M104 192H116V254H104Z", GREY, 1.2, .8)
    S(P, rr(286, 208, 26, 30, 4), TEAL, 1.3, .8)
    label(P, 142, 208, 104, 28, "歯みがき", 0, size=17)
    P.add("</g>")


def p_sun(P):
    P.add(f'<circle cx="280" cy="104" r="34" fill="{LEM}" fill-opacity=".85" stroke="{INK}" stroke-width="1.5"/>')
    for i in range(12):
        a = i / 12 * 6.283
        P.ink(f"M{_f(280 + math.cos(a) * 44)} {_f(104 + math.sin(a) * 44)}L{_f(280 + math.cos(a) * (58 if i % 2 else 52))} {_f(104 + math.sin(a) * (58 if i % 2 else 52))}", 2, .8)
    lathe(P, 156, [(34, 118), (40, 132), (40, 200), (34, 258)], ORA, .6)
    lathe(P, 156, [(24, 84), (24, 118)], WHITE, .9, top=WHITE, round_=False)
    label(P, 124, 154, 64, 62, "日やけ止め", 4, size=11.5)
    P.ink("M212 262Q240 250 268 262T326 262", 1.4, .6)


def p_bath(P):
    d = "M72 164H328L316 226Q310 252 282 252H118Q90 252 84 226Z"
    for x, y, r in [(110, 154, 16), (138, 144, 20), (172, 150, 18), (204, 142, 22), (240, 150, 18), (272, 144, 20), (300, 156, 14)]:
        P.add(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{WHITE}" stroke="{INK}" stroke-width="1"/>')
    paint(P, d, PAPER)
    S(P, d, WHITE, 1.7, .7)
    S(P, rr(62, 156, 276, 14, 7), WHITE, 1.5, .9)
    for x in (112, 278):
        S(P, f"M{x} 252q-4 14 -12 18h22q6 -8 4 -18Z", YEL, 1.3, .85)
    P.fruit(196, 138, 17, 16, LEM, 0, dimple=True)
    P.fruit(256, 144, 14, 13, LEM, 0, dimple=True)
    steam(P, 200, 110, 4, 44, 30)
    P.ink("M100 190Q200 204 300 190", 1, .3)


def p_nabe(P):
    lathe(P, 200, [(104, 166), (100, 200), (70, 240), (46, 250)], SOY, .7, ry=.1)
    for s in (-1, 1):
        S(P, rr(200 + s * 112 - 14, 164, 28, 15, 6), SOY, 1.3, .8)
    l = "M94 162Q104 112 200 108Q296 112 306 162Q200 182 94 162Z"
    paint(P, l, PAPER)
    S(P, l, BEIGE, 1.6, .85)
    S(P, rr(184, 92, 32, 18, 7), BEIGE, 1.4, .95)
    P.add(f'<path d="M126 148q14 -20 34 -10M236 134q24 0 34 18" fill="none" stroke="{BLUE}" stroke-width="3" opacity=".7"/>')
    P.flower5(200, 142, 13, WHITE, 5, YEL, stamens=False)
    steam(P, 272, 100, 3, 38)
    P.ink("M130 262q10 -10 6 -14M170 266q8 -10 4 -14M226 266q8 -10 4 -14M264 262q8 -10 4 -14", 1.6, .6)


def p_pan(P):
    paint(P, el(168, 176, 98, 62), PAPER)
    S(P, el(168, 180, 98, 62), INK, 1.6, .62)
    S(P, el(168, 172, 86, 50), "#5B5F58", 1.3, .65)
    S(P, poly([(250, 142), (342, 88), (350, 102), (260, 160)]), WOOD, 1.5, .9)
    P.ink(el(338, 98, 3.4, 3.4), 1.2)
    e = smooth([(118, 170), (136, 142), (176, 136), (214, 150), (222, 180), (190, 202), (146, 200)], True)
    paint(P, e, WHITE)
    P.ink(e, 1.2)
    S(P, el(170, 168, 21, 17), ORA, 1.2, .9)
    P.add(f'<path d="M158 162q4 -8 12 -8" stroke="{WHITE}" stroke-width="3" fill="none" stroke-linecap="round"/>')


def p_sponge(P):
    box(P, 92, 194, 150, 16, 44, 30, G2, .9)
    box(P, 92, 160, 150, 34, 44, 30, LEM, .8)
    for i in range(28):
        P.add(f'<ellipse cx="{_f(P.u(98, 236))}" cy="{_f(P.u(166, 188))}" rx="{_f(P.u(1.5, 4))}" ry="{_f(P.u(1.2, 3))}" fill="{INK}" opacity=".22"/>')
    for x, y, r in [(270, 220, 22), (300, 236, 15), (244, 238, 14), (222, 246, 9), (320, 218, 9), (286, 196, 8), (120, 226, 12), (100, 238, 8)]:
        P.add(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{WHITE}" stroke="{INK}" stroke-width="1"/><path d="M{_f(x - r * .5)} {_f(y - r * .2)}q0 -{_f(r * .4)} {_f(r * .5)} -{_f(r * .4)}" fill="none" stroke="{TEAL}" stroke-width="1.4" opacity=".7"/>')


def p_bottle(P):
    lathe(P, 200, [(38, 96), (44, 116), (46, 180), (44, 262)], TEAL, .75)
    lathe(P, 200, [(33, 52), (36, 66), (36, 96)], STEEL, .85, top=STEEL, round_=False)
    P.ink("M162 116Q200 126 238 116M157 236Q200 248 243 236", 1.1, .5)
    label(P, 178, 152, 44, 52, "水筒", 3, size=16)
    drops(P, [(286, 130, 7), (304, 164, 5), (110, 150, 6)])


def p_bento(P):
    d = rr(76, 134, 248, 118, 22)
    paint(P, d, PAPER)
    S(P, d, WOOD, 1.8, .9)
    i = rr(86, 144, 228, 98, 16)
    paint(P, i, WHITE)
    P.ink(i, 1.1)
    S(P, "M86 160Q86 144 102 144H188V242H102Q86 242 86 226Z", WHITE, 1, .9)
    for k in range(40):
        P.add(f'<ellipse cx="{_f(P.u(94, 182))}" cy="{_f(P.u(152, 236))}" rx="3" ry="1.6" transform="rotate({_f(P.u(0, 180))} 138 190)" fill="none" stroke="{INK}" stroke-width=".5" opacity=".5"/>')
    P.fruit(138, 192, 11, 10, CRIM)
    for x, y in [(202, 154), (202, 178)]:
        S(P, rr(x, y, 46, 21, 5), LEM, 1.2, .9)
        P.ink(f"M{x + 5} {y + 10}q18 -8 36 0", .9, .5)
    for x, y in [(268, 166), (290, 160), (282, 182)]:
        S(P, el(x, y, 12, 10), G2, 1.1, .85)
    P.section(228, 220, 15, ORA, 8)
    P.section(262, 222, 15, ORA, 8)
    P.fruit(294, 220, 13, 12, RED)
    P.ink("M92 108L306 90M94 116L308 99", 2.6)


def p_candle(P):
    for cx, y, r, h, c in [(150, 134, 26, 116, CREAM), (222, 166, 32, 84, ROSE)]:
        lathe(P, cx, [(r, y), (r, y + h)], c, .85, top=c, round_=False)
        P.ink(f"M{cx} {y - 1}v-12", 1.8)
        f = f"M{cx} {y - 46}C{cx + 14} {y - 28} {cx + 10} {y - 14} {cx} {y - 12}C{cx - 10} {y - 14} {cx - 12} {y - 28} {cx} {y - 46}Z"
        P.add(f'<circle cx="{cx}" cy="{y - 26}" r="34" fill="{LEM}" opacity=".22"/>')
        S(P, f, ORA, 1.2, .9)
        P.add(f'<path d="M{cx} {y - 32}q5 8 0 17q-5 -9 0 -17Z" fill="{LEM}"/>')
    paint(P, el(190, 254, 96, 14), PAPER)
    P.ink(el(190, 254, 96, 14), 1.4)
    P.stem([(282, 246), (300, 200), (312, 150)], 1.3, G3)
    P.spike(302, 190, -72, 56, PUR, 4.6, 11)


def p_silk(P):
    P.stem([(76, 96), (180, 110), (320, 88)], 2.4, BRN)
    for x, y, a in [(116, 100, 70), (214, 108, 60), (290, 94, 110)]:
        P.leaf(x, y, a, 76, 30, "cordate", G1, serr=.1, bend=.04, veins=5)
    for x, y, a in [(130, 214, -14), (212, 226, 10), (280, 208, -24)]:
        P.add(f'<g transform="translate({x} {y}) rotate({a})">')
        d = "M-36 0C-36 -26 -10 -24 0 -20C10 -24 36 -26 36 0C36 26 10 24 0 20C-10 24 -36 26 -36 0Z"
        paint(P, d, WHITE)
        S(P, d, CREAM, 1.5, .7)
        for k in range(8):
            P.ink(f"M{-28 + k * 7} {-12 + (k % 3) * 8}q10 -6 18 2", .6, .45)
        P.add("</g>")
    P.ink("M248 214Q300 250 340 236T360 262", 1, .6)


def p_linen(P):
    fold(P, 108, 176, 180, 26, [BEIGE, GREY, BEIGE], 3, 12)
    P.ink("M120 180h160M120 188h160M120 196h160", .5, .3)
    for x0, x1, y1 in [(196, 170, 62), (204, 206, 48), (212, 244, 66)]:
        P.stem([(x0, 172), ((x0 + x1) / 2 + 4, 118), (x1, y1)], 1.3, G3)
        for t in (.2, .4, .6):
            x, y = x0 + (x1 - x0) * t, 172 + (y1 - 172) * t
            for s in (-1, 1):
                P.leaf(x, y, -90 + s * 40, 24, 3.2, "lance", G2, bend=.05 * s, veins=0, flip=s < 0)
        P.flower5(x1, y1, 16, "#8FA6CF", 5, YEL, rot=20)


def p_futon(P):
    for i, (c, y) in enumerate([(BLUE, 206), (WHITE, 176)]):
        d = f"M74 {y + 12}Q70 {y - 8} 100 {y - 8}H304Q330 {y - 8} 328 {y + 12}Q332 {y + 34} 304 {y + 34}H98Q70 {y + 34} 74 {y + 12}Z"
        paint(P, d, PAPER)
        S(P, d, c, 1.6, .65)
        for k in range(5):
            P.ink(f"M{112 + k * 44} {y - 6}q6 20 0 38", .9, .4)
    p = "M116 164Q104 122 130 124Q200 112 270 124Q296 122 284 164Q200 178 116 164Z"
    paint(P, p, WHITE)
    S(P, p, CREAM, 1.6, .7)
    P.ink("M134 134q14 6 14 18M266 134q-14 6 -14 18", 1, .5)
    for x, y, s in [(296, 96, 15), (318, 76, 11), (278, 78, 9)]:
        P.add(f'<text x="{x}" y="{y}" font-family="\'Cormorant Garamond\',serif" font-style="italic" font-size="{s * 1.7}" fill="{INK}" opacity=".6">z</text>')


def p_broom(P):
    P.add('<g transform="rotate(16 190 150)">')
    S(P, rr(184, 36, 9, 132, 4), WOOD, 1.4, .9)
    d = "M172 164H206L240 262Q188 276 138 262Z"
    paint(P, d, PAPER)
    S(P, d, YEL, 1.5, .8)
    for i in range(15):
        P.ink(f"M{174 + i * 2.2:.1f} 168L{142 + i * 6.8:.1f} 262", .8, .5)
    P.ink("M168 184H210M164 194H214", 2.6, .7)
    P.add("</g>")
    p = "M232 246L322 246L334 214H250Z"
    paint(P, p, PAPER)
    S(P, p, G2, 1.5, .8)
    S(P, poly([(328, 226), (356, 204), (362, 212), (332, 238)]), G2, 1.3, .8)
    for i in range(9):
        P.add(f'<circle cx="{_f(P.u(214, 250))}" cy="{_f(P.u(246, 264))}" r="{_f(P.u(1, 2.6))}" fill="{INK}" opacity=".45"/>')


def p_cedar(P):
    P.stem([(72, 80), (190, 104), (324, 150)], 2.2, BRN)
    for i in range(8):
        x, y = 88 + i * 31, 83 + i * 8.4
        for s in (-1, 1):
            a = 18 + s * 62
            r = math.radians(a)
            L = 62 - i * 3
            P.ink(f"M{x} {y}L{_f(x + math.cos(r) * L)} {_f(y + math.sin(r) * L)}", 1.2)
            for k in range(7):
                t = .14 + k * .13
                px, py = x + math.cos(r) * L * t, y + math.sin(r) * L * t
                for q in (-1, 1):
                    b = math.radians(a + q * 38)
                    P.add(f'<path d="M{_f(px)} {_f(py)}l{_f(math.cos(b) * 13)} {_f(math.sin(b) * 13)}" stroke="{G2 if q > 0 else GD}" stroke-width="2.6" stroke-linecap="round" opacity=".8"/>')
    for x, y in [(150, 170), (162, 180), (142, 184), (222, 196), (234, 206), (214, 210), (290, 218), (300, 208)]:
        P.fruit(x, y, 6, 8.5, "#C49A4E", 20)
    for i in range(46):
        P.add(f'<circle cx="{_f(P.u(130, 320))}" cy="{_f(P.u(206, 276))}" r="{_f(P.u(.8, 1.9))}" fill="{ORA}" opacity=".7"/>')


def p_detergent(P):
    b = "M112 116Q108 100 128 100H176V84H216V104Q262 112 262 150V246Q262 264 244 264H130Q112 264 112 246Z"
    paint(P, b, PAPER)
    S(P, b, "#7FA3B5", 1.7, .75)
    h = "M224 134Q242 136 242 156V190Q242 204 230 204Q222 204 222 192V146Q222 134 224 134Z"
    paint(P, h, PAPER)
    P.ink(h, 1.4)
    lathe(P, 196, [(23, 60), (23, 86)], ORA, .85, top=ORA, round_=False)
    label(P, 128, 150, 84, 74, "洗たく用", 7, size=16)
    lathe(P, 304, [(23, 218), (20, 258)], WHITE, .7, top="#7FA3B5", round_=False)
    P.ink("M284 234h12M285 244h12", .9, .6)


def p_bag2(P):
    # ごみ袋・ポリ袋
    d = smooth([(118, 262), (96, 214), (110, 160), (164, 122), (186, 104), (214, 104), (238, 122), (292, 160), (304, 214), (284, 262), (200, 270)], True)
    paint(P, d, PAPER)
    S(P, d, ICE, 1.6, .75)
    P.ink("M186 108Q150 60 176 58Q196 66 200 100Q206 62 228 56Q250 62 214 108", 1.6)
    P.ink("M184 116Q200 122 216 116", 3)
    P.ink("M150 150Q140 190 148 236M250 150Q262 190 252 240M200 130Q196 180 204 226", 1, .4)


# ---------- 入れもの(札に話題の言葉が入る) ----------
def p_jar(P):
    lathe(P, 200, [(52, 102), (70, 122), (72, 190), (68, 258)], CREAM, .75)
    lathe(P, 200, [(56, 76), (56, 102)], WOOD, .9, top=WOOD, round_=False)
    P.ink("M130 142Q200 156 270 142", .9, .4)
    label(P, 146, 156, 108, 66, P.word, 5, size=fit(P.word, 100))
    shade(P, 130, 268, 150)


def p_box(P):
    box(P, 112, 118, 142, 140, 48, 34, BEIGE, .8)
    label(P, 124, 144, 118, 88, P.word, 7, size=fit(P.word, 108))
    P.ink("M160 84L302 84", .9, .4)
    P.ink("M184 118L232 84M196 118L244 84", 1, .5)


def p_bag(P):
    d = "M118 86Q200 98 282 86L292 254Q200 272 108 254Z"
    paint(P, d, PAPER)
    S(P, d, BEIGE, 1.6, .75)
    S(P, "M118 86Q200 98 282 86L284 112Q200 124 116 112Z", WOOD, 1.3, .7)
    stitch(P, "M122 100Q200 111 278 100")
    label(P, 138, 138, 124, 82, P.word, 6, size=fit(P.word, 114))
    P.ink("M126 130Q120 190 122 244M274 130Q280 190 278 244", .9, .35)


def p_can(P):
    lathe(P, 200, [(66, 112), (66, 250)], ICE, .85, top=STEEL, round_=False, ry=.2)
    P.ink(el(200, 112, 54, 9), .9, .6)
    P.ink("M200 106q14 -2 20 4", 2, .7)
    s = "M134 138A66 13 0 0 0 266 138V226A66 13 0 0 1 134 226Z"
    paint(P, s, PAPER)
    S(P, s, ROSE, 1.2, .7)
    label(P, 142, 160, 116, 58, P.word, 4, size=fit(P.word, 106))


def p_tube(P):
    P.add('<g transform="rotate(-24 200 160)">')
    t = "M92 118H262L284 142V178L262 202H92Z"
    paint(P, t, PAPER)
    S(P, t, ICE, 1.6, .85)
    S(P, "M80 112H96V208H80Z", GREY, 1.3, .8)
    S(P, rr(284, 142, 34, 36, 4), WHITE, 1.4, .9)
    P.ink("M292 144v32M300 144v32M308 144v32", .8, .5)
    label(P, 120, 132, 126, 56, P.word, 4, size=fit(P.word, 116))
    P.add("</g>")


def p_bowl(P):
    lathe(P, 200, [(100, 146), (94, 184), (62, 226), (42, 238), (42, 252)], BLUE, .5, top=CREAM, ry=.18)
    P.add(f'<path d="M104 164Q200 200 296 164" fill="none" stroke="{WHITE}" stroke-width="5" opacity=".7"/>')
    P.ink("M112 100L304 128M114 91L306 120", 2.8)
    steam(P, 200, 90, 3, 34, 26)
    if P.word:
        label(P, 132, 256, 136, 30, P.word, 0, size=fit(P.word, 120, 17))


def p_cloth(P):
    fold(P, 96, 134, 200, 30, [CREAM, GREY, ROSE, CREAM], 4, 14)
    P.ink("M296 148q12 0 16 8", 1)
    label(P, 236, 178, 112, 46, P.word, 2, rot=4, size=fit(P.word, 102))
    shade(P, 110, 264, 170)


def p_sheet(P):
    P.add('<g transform="rotate(-4 200 160)">')
    d = "M122 60H252L280 88V256H122Z"
    paint(P, d, WHITE)
    S(P, d, CREAM, 1.6, .6)
    P.ink("M252 60V88H280", 1.3)
    for i in range(8):
        P.ink(f"M142 {112 + i * 16}H{258 if i % 3 else 236}", 1.2, .45)
    P.add(f'<text x="142" y="96" font-family="\'Klee One\',serif" font-weight="600" font-size="{fit(P.word, 106)}" fill="{INK}">{P.word}</text>')
    P.add("</g>")
    P.leaf(292, 252, -110, 70, 15, "ovate", G2, bend=.06, veins=5)
    P.leaf(292, 252, -64, 60, 14, "ovate", G1, bend=.06, veins=5)


THINGS = {
    # キー: (和名, 英語の名, 描く関数, テーマ, 拡大図の中心, 題名の言葉)
    "label": ("びんのラベルと虫めがね", "Reading the label", p_label, "table", (250, 176), "無添加|不使用|原材料"),
    "basket": ("かごの野菜", "Vegetables in a basket", p_basket, "table", (196, 168), "有機JAS|「有機」|野菜"),
    "soba": ("年越しそばとソバの花", "Buckwheat noodles", p_soba, "table", (304, 94), "そば"),
    "miso": ("みそと木桶", "Miso in a cedar tub", p_miso, "table", (222, 92), "みその|味噌"),
    "mirin": ("本みりんと稲穂", "Mirin, sweet rice wine", p_mirin, "table", (158, 180), "みりん"),
    "amazake": ("甘酒とショウガ", "Amazake with ginger", p_amazake, "table", (184, 130), "甘酒"),
    "kamaboko": ("板かまぼこ", "Kamaboko, steamed fish cake", p_kamaboko, "table", (150, 170), "かまぼこ|練り物|ちくわ|はんぺん"),
    "mikan": ("ウンシュウミカン", "Citrus unshiu Marcow.", p_mikan, "table", (262, 200), "みかん|柑橘"),
    "mochi": ("焼き網の上の切り餅", "Rice cakes on a grill", p_mochi, "table", (244, 140), "餅|もち"),
    "kuromame": ("黒大豆と煮豆", "Black soybeans", p_kuromame, "table", (160, 150), "黒豆|あずき|小豆"),
    "honey": ("はちみつとミツバチ", "Honey and a honeybee", p_honey, "table", (268, 66), "はちみつ|蜂蜜"),
    "sake": ("日本酒と徳利", "Sake, bottle and flask", p_sake, "table", (246, 208), "日本酒|清酒|お屠蘇|焼酎"),
    "katsuo": ("かつお節と削り箱", "Dried bonito and shavings", p_katsuo, "table", (290, 246), "かつお節|削りぶし|だし"),
    "egg": ("たまご", "Hen's eggs", p_egg, "table", (172, 170), "卵|たまご"),
    "milk": ("牛乳", "Milk, bottle and glass", p_milk, "table", (266, 180), "牛乳|ヨーグルト|乳飲料"),
    "bread": ("食パンと小麦", "A loaf of bread", p_bread, "table", (330, 214), "パン"),
    "tofu": ("豆腐と大豆", "Tofu", p_tofu, "table", (206, 138), "豆腐|豆乳|納豆|油揚げ"),
    "shoyu": ("しょうゆと大豆", "Soy sauce", p_shoyu, "table", (276, 243), "しょうゆ|醤油"),
    "oil": ("油とオリーブ", "Oil and an olive branch", p_oil, "table", (280, 178), "オイル|食用油|ごま油"),
    "salt": ("塩", "Salt in a wooden bowl", p_salt, "table", (186, 146), "塩の|食塩|砂糖"),
    "seaweed": ("海藻", "Edible seaweed", p_seaweed, "table", (200, 150), "昆布|わかめ|海苔|のりの|ひじき"),
    "fish": ("さかな", "Fish", p_fish, "table", (100, 160), "魚|鮭|ぶり|刺身|干物"),
    "apple": ("リンゴ", "Malus domestica Borkh.", p_apple, "table", (274, 200), "りんご|リンゴ"),
    "strawberry": ("イチゴ", "Fragaria × ananassa Duchesne", p_strawberry, "table", (206, 190), "いちご|イチゴ|ジャム"),
    "imo": ("サツマイモ", "Ipomoea batatas (L.) Lam.", p_imo, "table", (302, 224), "いも|芋"),
    "coffee": ("コーヒー", "Coffee, cup and beans", p_coffee, "table", (300, 236), "コーヒー|ココア"),
    "choco": ("チョコレート", "Chocolate bar", p_choco, "table", (180, 120), "チョコ|菓子"),
    "cleaning": ("重曹・クエン酸と霧吹き", "Baking soda and citric acid", p_cleaning, "home", (222, 206), "重曹|クエン酸|セスキ|大掃除"),
    "soap": ("石けんと泡", "Soap and lather", p_soap, "home", (276, 150), "石けん|せっけん"),
    "sweater": ("ニットと洗濯表示", "Sweater with a care label", p_sweater, "home", (200, 128), "洗濯表示|ニット"),
    "jubako": ("重箱とお椀", "Lacquer boxes and a bowl", p_jubako, "home", (150, 172), "漆器|重箱|お椀"),
    "bleach": ("まぜてはいけない2つの洗浄剤", "Two cleaners never to mix", p_bleach, "home", (200, 188), "まぜるな|漂白|塩素"),
    "humidifier": ("加湿器", "Humidifier", p_humidifier, "home", (200, 110), "加湿"),
    "yutanpo": ("湯たんぽ", "Hot water bottle", p_yutanpo, "home", (200, 108), "湯たんぽ"),
    "window": ("結露した窓", "Condensation on a window", p_window, "home", (164, 200), "結露|カビ|窓|換気"),
    "battery": ("乾電池", "Dry cells", p_battery, "home", (132, 100), "電池|バッテリー"),
    "wrap": ("食品用ラップ", "Plastic food wrap", p_wrap, "home", (190, 160), "ラップ|アルミホイル|クッキングシート"),
    "kairo": ("使い捨てカイロ", "Disposable hand warmers", p_kairo, "home", (276, 186), "カイロ"),
    "faucet": ("つららの下がった蛇口", "Frozen faucet", p_faucet, "home", (240, 180), "水道|凍結|浄水"),
    "kerosene": ("灯油のポリタンクとポンプ", "Kerosene can and pump", p_kerosene, "home", (190, 190), "灯油|ストーブ|ヒーター"),
    "blanket": ("電気毛布とコントローラー", "Electric blanket", p_blanket, "home", (286, 244), "毛布|こたつ|ホットカーペット"),
    "nabe": ("土鍋", "Earthenware pot", p_nabe, "home", (200, 142), "土鍋|鍋"),
    "pan": ("フライパン", "Frying pan", p_pan, "home", (170, 168), "フライパン|IH"),
    "sponge": ("スポンジと泡", "Kitchen sponge", p_sponge, "home", (270, 220), "スポンジ|食器用|台所用"),
    "bottle": ("水筒", "Vacuum flask", p_bottle, "home", (200, 178), "水筒|ボトル"),
    "bento": ("お弁当", "Boxed lunch", p_bento, "home", (228, 200), "弁当|保存容器"),
    "candle": ("ろうそくとラベンダー", "Candles and lavender", p_candle, "home", (150, 110), "ろうそく|キャンドル|お香|アロマ|線香"),
    "futon": ("布団と枕", "Futon and pillow", p_futon, "home", (200, 146), "布団|枕|寝具"),
    "broom": ("ほうきとちりとり", "Broom and dustpan", p_broom, "home", (176, 220), "掃除|ほこり|ダニ"),
    "cedar": ("スギの花粉", "Cryptomeria japonica (L.f.) D.Don", p_cedar, "home", (150, 178), "花粉"),
    "detergent": ("洗たく用の液体洗剤", "Laundry detergent", p_detergent, "home", (170, 180), "洗剤|柔軟剤"),
    "polybag": ("ポリ袋", "Plastic bag", p_bag2, "home", (200, 116), "ポリ袋|ごみ袋|保存袋"),
    "cosme": ("化粧水びんとカモミール", "Lotion bottle and chamomile", p_cosme, "skin", (262, 108), "オーガニックコスメ|化粧水|精油"),
    "cream": ("薬用クリーム", "Medicated cream", p_cream, "skin", (146, 176), "医薬部外品|クリーム|薬用"),
    "feather": ("羽根と綿毛", "Feather and down", p_feather, "skin", (276, 206), "ダウン|羽毛|フェザー"),
    "sheep": ("ヒツジ", "Ovis aries L.", p_sheep, "skin", (112, 140), "ウール|カシミヤ|「毛"),
    "yarn": ("毛糸玉", "Balls of yarn", p_yarn, "skin", (204, 122), "毛糸|手編み|マフラー"),
    "makeup": ("化粧品と使用期限", "Cosmetics and their age", p_makeup, "skin", (262, 126), "化粧品|コスメ|口紅"),
    "towel": ("タオルと綿", "Towels and cotton", p_towel, "skin", (176, 76), "タオル|手ぬぐい"),
    "static": ("静電気", "Static electricity", p_static, "skin", (216, 158), "静電気"),
    "gloves": ("ゴム手袋", "Rubber gloves", p_gloves, "skin", (140, 110), "手袋"),
    "mask": ("不織布マスク", "Nonwoven face mask", p_mask, "skin", (240, 170), "マスク"),
    "shampoo": ("シャンプーとリンス", "Shampoo and rinse", p_shampoo, "skin", (144, 180), "シャンプー|リンス|ボディソープ"),
    "tooth": ("歯ブラシと歯みがき", "Toothbrush and paste", p_tooth, "skin", (130, 150), "歯"),
    "sun": ("日やけ止め", "Sunscreen", p_sun, "skin", (280, 104), "日焼け|日やけ|紫外線"),
    "bath": ("ゆず湯", "Bath with yuzu", p_bath, "skin", (200, 140), "入浴|風呂|ゆず湯"),
    "silk": ("カイコの繭とクワ", "Silk cocoons and mulberry", p_silk, "skin", (212, 224), "シルク|絹"),
    "linen": ("アマと麻の布", "Linum usitatissimum L.", p_linen, "skin", (206, 50), "リネン|麻"),
    # 入れもの(ちょうどよい絵がないとき)
    "jar": ("びん", "Glass jar", p_jar, "table", (200, 190), ""),
    "bowl": ("うつわ", "Bowl", p_bowl, "table", (200, 150), ""),
    "bag": ("紙の袋", "Paper bag", p_bag, "table", (200, 180), ""),
    "can": ("缶", "Tin can", p_can, "table", (200, 112), ""),
    "box": ("箱", "Box", p_box, "home", (184, 188), ""),
    "sheet": ("説明の紙", "Printed sheet", p_sheet, "home", (200, 130), ""),
    "tube": ("チューブ", "Tube", p_tube, "skin", (190, 160), ""),
    "cloth": ("たたんだ布", "Folded cloth", p_cloth, "skin", (200, 160), ""),
}
PLAIN = ("jar", "bowl", "bag", "can", "box", "sheet", "tube", "cloth")
