"""Myon Natural の図版(古い植物学の本ふう)のうち、植物と、図版の台紙。暮らしの品の絵は natural_things.py。すべて自前の SVG で描く。

- PLANTS: 植物のキー → (和名, 学名, 描く関数, 向いているテーマ)
- plate(): 1枚の図版(紙の地、枠、図版番号、学名、和名)
- 外部の画像や他サイトの絵は使わない。形は数式と乱数(記事の slug から決まる)で描く。
"""
import hashlib, math, random, re

INK = "#2A2E25"
PAPER, PAPER2 = "#F4EFE3", "#EAE2CF"
G1, G2, G3, GD = "#7F9B6A", "#5E7C55", "#A3B48C", "#3F5B40"
GREY = "#93A08E"
YEL, LEM, ORA, RED = "#E0B65A", "#E9CB55", "#D88A47", "#BF513C"
PUR, PINK, CRIM, BRN = "#8D78AA", "#E0B2AE", "#B4423C", "#9A7351"
BEIGE, BLUE, WHITE, ROOT = "#D9C28E", "#56628B", "#FBF8F0", "#E9DDC2"


def _f(v):
    return f"{v:.1f}".rstrip("0").rstrip(".")


def smooth(pts, closed=False):
    """点を通るなめらかな線(Catmull-Rom → 3次ベジェ)。"""
    if len(pts) < 2:
        return ""
    P = pts[:]
    if closed:
        P = [pts[-1]] + pts + [pts[0], pts[1]]
    else:
        P = [pts[0]] + pts + [pts[-1]]
    d = f"M{_f(P[1][0])} {_f(P[1][1])}"
    for i in range(1, len(P) - 2):
        p0, p1, p2, p3 = P[i - 1], P[i], P[i + 1], P[i + 2]
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        d += f"C{_f(c1[0])} {_f(c1[1])} {_f(c2[0])} {_f(c2[1])} {_f(p2[0])} {_f(p2[1])}"
    return d + ("Z" if closed else "")


def poly(pts, closed=True):
    return "M" + " L".join(f"{_f(x)} {_f(y)}" for x, y in pts) + ("Z" if closed else "")


def bez(p0, c, p1, t):
    return ((1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * c[0] + t * t * p1[0], (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * c[1] + t * t * p1[1])


class Pen:
    def __init__(self, seed):
        self.r = random.Random(seed)
        self.o = []

    def u(self, a, b):
        return self.r.uniform(a, b)

    def add(self, s):
        self.o.append(s)

    def ink(self, d, w=1.5, op=1, extra=""):
        self.add(f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"' + (f' opacity="{op}"' if op != 1 else "") + f"{extra}/>")

    def wash(self, d, col, op=.62, dx=1.8, dy=1.3):
        """水彩のにじみ: 色を少しずらして塗る。"""
        self.add(f'<path d="{d}" fill="{col}" fill-opacity="{op}" transform="translate({dx} {dy})"/>')

    def shape(self, d, col, w=1.4, op=.62):
        self.wash(d, col, op)
        self.ink(d, w)

    def stem(self, pts, w=1.7, col=None):
        d = smooth(pts)
        if col:
            self.add(f'<path d="{d}" fill="none" stroke="{col}" stroke-width="{w + 2.4}" stroke-linecap="round" opacity=".55" transform="translate(1.2 1)"/>')
        self.ink(d, w)

    def svg(self):
        return "".join(self.o)

    # ---------- 葉 ----------
    def leaf(self, x, y, ang, L, W, shape="lance", col=G1, serr=0, bend=.12, veins=5, flip=False):
        r = self.r
        n = 26 if serr else 14
        up, lo = [], []
        for i in range(n + 1):
            t = i / n
            if shape == "lance":
                w = math.sin(math.pi * t) ** .85 * (1 - .32 * t)
            elif shape == "ovate":
                w = math.sin(math.pi * min(1, t ** .72))
            elif shape == "obovate":
                w = math.sin(math.pi * t ** 1.3)
            elif shape == "linear":
                w = min(1, t * 7) * (1 - t ** 4) * .9
            elif shape == "round":
                w = math.sqrt(max(0, 1 - (2 * t - 1) ** 2))
            elif shape == "ellip":
                w = math.sin(math.pi * t) ** .7
            else:  # cordate
                w = math.sin(math.pi * min(1, (t + .06) ** .62))
            if serr and i % 2 == 1 and 0 < t < .97:
                w *= (1 - serr)
            bx = t * L
            if shape == "cordate" and t < .12:
                bx = t * L - (1 - t / .12) * L * .1
            by = bend * L * t * t
            up.append((bx, by - w * W * (1 + r.uniform(-.03, .03))))
            lo.append((bx, by + w * W * .94 * (1 + r.uniform(-.03, .03))))
        pts = up + lo[::-1][1:-1]
        d = poly(pts) if serr else smooth(pts, closed=True)
        g = f'<g transform="translate({_f(x)} {_f(y)}) rotate({_f(ang)})' + (' scale(1 -1)' if flip else "") + '">'
        self.add(g)
        self.wash(d, col, .66)
        # 葉の下半分に濃い色を重ねて、立体感
        half = smooth([(0, 0)] + [(px, py) for px, py in lo[2:-2:2]] + [(L, bend * L)], closed=False) + f"Q{_f(L * .5)} {_f(bend * L * .3)} 0 0Z"
        self.add(f'<path d="{half}" fill="{GD}" fill-opacity=".14"/>')
        self.ink(d, 1.35)
        mid = f"M0 0Q{_f(L * .5)} {_f(bend * L * .18)} {_f(L * .96)} {_f(bend * L * .92)}"
        self.ink(mid, .9, .75)
        for k in range(veins):
            t = .14 + k * (.72 / max(1, veins))
            bx, by = t * L, bend * L * t * t * .9
            span = W * (.8 if shape != "linear" else .4) * math.sin(math.pi * min(.95, t + .1)) ** .8
            self.ink(f"M{_f(bx)} {_f(by)}Q{_f(bx + L * .08)} {_f(by - span * .5)} {_f(bx + L * .15)} {_f(by - span * .82)}", .6, .5)
            self.ink(f"M{_f(bx)} {_f(by)}Q{_f(bx + L * .08)} {_f(by + span * .5)} {_f(bx + L * .15)} {_f(by + span * .78)}", .6, .5)
        self.add("</g>")

    def leaves_on(self, p0, c, p1, ts, L, W, shape="lance", col=G1, serr=0, spread=55, opposite=False, petiole=0, var=.18):
        side = 1
        for i, t in enumerate(ts):
            x, y = bez(p0, c, p1, t)
            x2, y2 = bez(p0, c, p1, min(1, t + .02))
            base = math.degrees(math.atan2(y2 - y, x2 - x))
            sides = (1, -1) if opposite else (side,)
            for s in sides:
                a = base + s * (spread + self.u(-10, 10))
                l = L * self.u(1 - var, 1 + var) * (1 - .35 * t)
                px, py = x, y
                if petiole:
                    ex, ey = x + math.cos(math.radians(a)) * petiole, y + math.sin(math.radians(a)) * petiole
                    self.ink(f"M{_f(x)} {_f(y)}L{_f(ex)} {_f(ey)}", 1.1)
                    px, py = ex, ey
                self.leaf(px, py, a, l, W * (1 - .25 * t), shape, col if (i + (s > 0)) % 3 else G2, serr, bend=.1 * s, flip=s < 0)
            side = -side

    # ---------- 花・実 ----------
    def daisy(self, x, y, r, n=16, petal=WHITE, disc=YEL, tilt=1.0, dome=False):
        self.add(f'<g transform="translate({_f(x)} {_f(y)}) scale(1 {tilt:.2f})">')
        for i in range(n):
            a = i / n * 360 + self.u(-4, 4)
            l = r * self.u(.9, 1.08)
            d = f"M0 0C{_f(l * .3)} {_f(-r * .14)} {_f(l * .9)} {_f(-r * .16)} {_f(l)} 0C{_f(l * .9)} {_f(r * .16)} {_f(l * .3)} {_f(r * .14)} 0 0Z"
            self.add(f'<g transform="rotate({_f(a)})"><path d="{d}" fill="{petal}" stroke="{INK}" stroke-width=".9"/></g>')
        rr = r * (.36 if not dome else .42)
        self.add(f'<circle r="{_f(rr)}" fill="{disc}" stroke="{INK}" stroke-width="1.1"/>')
        for i in range(10):
            a, q = self.u(0, 6.28), self.u(0, rr * .8)
            self.add(f'<circle cx="{_f(math.cos(a) * q)}" cy="{_f(math.sin(a) * q)}" r=".9" fill="{INK}" opacity=".5"/>')
        self.add("</g>")

    def flower5(self, x, y, r, col=WHITE, n=5, center=YEL, rot=0, stamens=True, cup=1.0):
        self.add(f'<g transform="translate({_f(x)} {_f(y)}) rotate({_f(rot)}) scale(1 {cup:.2f})">')
        for i in range(n):
            a = i / n * 360 + self.u(-6, 6)
            d = f"M0 0C{_f(r * .2)} {_f(-r * .55)} {_f(r * 1.05)} {_f(-r * .62)} {_f(r)} 0C{_f(r * 1.05)} {_f(r * .62)} {_f(r * .2)} {_f(r * .55)} 0 0Z"
            self.add(f'<g transform="rotate({_f(a)})"><path d="{d}" fill="{col}" fill-opacity=".9" stroke="{INK}" stroke-width="1"/>'
                     f'<path d="M{_f(r * .2)} 0Q{_f(r * .55)} {_f(-r * .06)} {_f(r * .8)} 0" fill="none" stroke="{INK}" stroke-width=".5" opacity=".45"/></g>')
        if stamens:
            for i in range(14):
                a = self.u(0, 6.28)
                q = r * self.u(.18, .38)
                self.add(f'<path d="M0 0L{_f(math.cos(a) * q)} {_f(math.sin(a) * q)}" stroke="{INK}" stroke-width=".6"/><circle cx="{_f(math.cos(a) * q)}" cy="{_f(math.sin(a) * q)}" r="1.4" fill="{center}"/>')
        self.add(f'<circle r="{_f(r * .12)}" fill="{center}" stroke="{INK}" stroke-width=".8"/></g>')

    def fruit(self, x, y, rx, ry, col, ang=0, dimple=False, shine=True, tip=False):
        self.add(f'<g transform="translate({_f(x)} {_f(y)}) rotate({_f(ang)})">')
        if tip:
            d = f"M{_f(-rx)} 0C{_f(-rx)} {_f(-ry * 1.1)} {_f(rx * .7)} {_f(-ry * 1.05)} {_f(rx * 1.08)} {_f(-ry * .1)}L{_f(rx * 1.22)} 0L{_f(rx * 1.08)} {_f(ry * .1)}C{_f(rx * .7)} {_f(ry * 1.05)} {_f(-rx)} {_f(ry * 1.1)} {_f(-rx)} 0Z"
        else:
            d = f"M{_f(-rx)} 0A{_f(rx)} {_f(ry)} 0 1 0 {_f(rx)} 0A{_f(rx)} {_f(ry)} 0 1 0 {_f(-rx)} 0Z"
        self.wash(d, col, .82)
        self.add(f'<path d="{d}" fill="{GD}" fill-opacity=".1" transform="translate({_f(rx * .18)} {_f(ry * .2)}) scale(.86)"/>')
        self.ink(d, 1.4)
        if dimple:
            for i in range(int(rx * ry / 18)):
                a, q = self.u(0, 6.28), self.u(.2, .85)
                self.add(f'<circle cx="{_f(math.cos(a) * rx * q)}" cy="{_f(math.sin(a) * ry * q)}" r=".7" fill="{INK}" opacity=".35"/>')
        if shine:
            self.add(f'<path d="M{_f(-rx * .55)} {_f(-ry * .25)}Q{_f(-rx * .45)} {_f(-ry * .62)} {_f(-rx * .1)} {_f(-ry * .7)}" fill="none" stroke="{WHITE}" stroke-width="{_f(max(1.4, rx * .12))}" stroke-linecap="round" opacity=".75"/>')
        self.add("</g>")

    def section(self, x, y, r, col=LEM, segs=10, rind=None):
        """柑橘の輪切り(図版の脇に置く断面図)。"""
        rind = rind or col
        self.add(f'<g transform="translate({_f(x)} {_f(y)})"><circle r="{_f(r)}" fill="{rind}" fill-opacity=".85" stroke="{INK}" stroke-width="1.3"/>'
                 f'<circle r="{_f(r * .86)}" fill="{WHITE}" stroke="{INK}" stroke-width=".7"/>')
        for i in range(segs):
            a1, a2 = i / segs * 6.283 + .05, (i + 1) / segs * 6.283 - .05
            q = r * .8
            d = f"M{_f(math.cos((a1 + a2) / 2) * r * .14)} {_f(math.sin((a1 + a2) / 2) * r * .14)}L{_f(math.cos(a1) * q)} {_f(math.sin(a1) * q)}A{_f(q)} {_f(q)} 0 0 1 {_f(math.cos(a2) * q)} {_f(math.sin(a2) * q)}Z"
            self.add(f'<path d="{d}" fill="{col}" fill-opacity=".55" stroke="{INK}" stroke-width=".6"/>')
        self.add("</g>")

    def pod(self, x, y, ang, L, W, col=BEIGE, seeds=3, hairs=True):
        self.add(f'<g transform="translate({_f(x)} {_f(y)}) rotate({_f(ang)})">')
        up, lo = [], []
        for i in range(seeds * 4 + 1):
            t = i / (seeds * 4)
            bump = 1 + .16 * math.cos(t * seeds * 2 * math.pi)
            w = W * math.sin(math.pi * min(1, t * 1.05 + .02)) ** .35 * bump
            up.append((t * L, -w * .5 + t * t * L * .1))
            lo.append((t * L, w * .5 + t * t * L * .1))
        d = smooth(up + lo[::-1][1:-1], closed=True)
        self.shape(d, col, 1.2, .8)
        if hairs:
            for (px, py) in up[1:-1:2] + lo[1:-1:2]:
                s = -1 if py < t * t * L * .1 else 1
                self.ink(f"M{_f(px)} {_f(py)}l{_f(self.u(-1, 2))} {_f(s * self.u(2, 4))}", .5, .55)
        self.add("</g>")

    def spike(self, x, y, ang, L, col=PUR, r=3.2, n=12):
        """穂(ラベンダー、ミント、シソの花穂)。"""
        a = math.radians(ang)
        for i in range(n):
            t = i / n
            px, py = x + math.cos(a) * L * t, y + math.sin(a) * L * t
            rr = r * (1 - .45 * t)
            for s in (-1, 1):
                ox, oy = -math.sin(a) * rr * .9 * s, math.cos(a) * rr * .9 * s
                self.add(f'<ellipse cx="{_f(px + ox)}" cy="{_f(py + oy)}" rx="{_f(rr)}" ry="{_f(rr * .7)}" transform="rotate({_f(ang + s * 35)} {_f(px + ox)} {_f(py + oy)})" fill="{col}" fill-opacity=".85" stroke="{INK}" stroke-width=".6"/>')

    def ear(self, x, y, ang, L, col=YEL, awn=1.0, n=9, w=7):
        """麦の穂: 小穂を左右交互に、芒(のぎ)を長く。"""
        self.add(f'<g transform="translate({_f(x)} {_f(y)}) rotate({_f(ang)})">')
        self.ink(f"M0 0L{_f(L)} 0", 1.2)
        for i in range(n):
            t = .08 + i / n * .9
            px = t * L
            for s in (-1, 1):
                if (i % 2 == 0) != (s > 0):
                    pass
                ww = w * (1 - .4 * t)
                d = f"M{_f(px)} 0C{_f(px + ww * .3)} {_f(s * ww * 1.2)} {_f(px + ww * 1.6)} {_f(s * ww * 1.1)} {_f(px + ww * 2.2)} {_f(s * ww * .35)}C{_f(px + ww * 1.4)} {_f(s * ww * .05)} {_f(px + ww * .6)} 0 {_f(px)} 0Z"
                self.shape(d, col, .9, .8)
                if awn:
                    self.ink(f"M{_f(px + ww * 2.2)} {_f(s * ww * .35)}l{_f(L * .42 * awn)} {_f(s * L * .05 * awn)}", .55, .7)
        self.add("</g>")

    def taproot(self, x, y, L, W, col=ORA, top=None, ang=90, hair=True):
        self.add(f'<g transform="translate({_f(x)} {_f(y)}) rotate({_f(ang - 90)})">')
        up, lo = [], []
        for i in range(13):
            t = i / 12
            w = W * (1 - t) ** .75 * (1 if t > .04 else .85)
            up.append((-w + self.u(-.6, .6), t * L))
            lo.append((w + self.u(-.6, .6), t * L))
        d = smooth(up + lo[::-1], closed=True)
        self.shape(d, col, 1.4, .85)
        if top:
            self.add(f'<path d="M{_f(-W)} 0Q0 {_f(-W * .15)} {_f(W)} 0L{_f(W * .9)} {_f(L * .18)}Q0 {_f(L * .2)} {_f(-W * .9)} {_f(L * .18)}Z" fill="{top}" fill-opacity=".55"/>')
        for i in range(2, 11):
            t = i / 12
            w = W * (1 - t) ** .75
            self.ink(f"M{_f(-w * .8)} {_f(t * L)}q{_f(w * .5)} {_f(2)} {_f(w * .9)} 0", .6, .55)
            if hair and i % 3 == 0:
                s = 1 if i % 2 else -1
                self.ink(f"M{_f(s * w)} {_f(t * L)}q{_f(s * 8)} {_f(3)} {_f(s * 14)} {_f(10)}", .5, .6)
        self.ink(f"M0 {_f(L)}q2 10 -2 18", .5, .6)
        self.add("</g>")

    def frond(self, x, y, ang, L, col=G2, n=14, W=None, curl=False, serr=.0, shape="lance"):
        """羽状の葉(シダ、トマト、バラの葉)。"""
        a = math.radians(ang)
        c = (x + math.cos(a) * L * .5 + math.cos(a + 1.57) * L * .12, y + math.sin(a) * L * .5 + math.sin(a + 1.57) * L * .12)
        p1 = (x + math.cos(a) * L, y + math.sin(a) * L)
        self.stem([(x, y), bez((x, y), c, p1, .5), p1], 1.2)
        W = W or L * .16
        for i in range(n):
            t = .06 + i / n * .9
            px, py = bez((x, y), c, p1, t)
            qx, qy = bez((x, y), c, p1, t + .02)
            base = math.degrees(math.atan2(qy - py, qx - px))
            for s in (-1, 1):
                l = W * (1.6 - 1.3 * t) * self.u(.92, 1.08)
                self.leaf(px, py, base + s * 58, l, l * .32, shape, col if i % 2 else G1, serr, bend=.05 * s, veins=2 if l > 14 else 0, flip=s < 0)
        if curl:
            self.ink(f"M{_f(p1[0])} {_f(p1[1])}a6 6 0 1 1 -4 -8a3 3 0 1 1 2 4", 1.2)

    def feather(self, x, y, ang, L, depth=2, col=G2):
        """細かく裂けた葉(ニンジン、カモミール、ヨモギの若葉)。"""
        a = math.radians(ang)
        ex, ey = x + math.cos(a) * L, y + math.sin(a) * L
        self.ink(f"M{_f(x)} {_f(y)}Q{_f((x + ex) / 2 + self.u(-4, 4))} {_f((y + ey) / 2 + self.u(-4, 4))} {_f(ex)} {_f(ey)}", 1.0 if depth == 2 else .7)
        n = 5 if depth == 2 else 4
        for i in range(1, n + 1):
            t = i / (n + 1)
            px, py = x + (ex - x) * t, y + (ey - y) * t
            for s in (-1, 1):
                b = ang + s * self.u(40, 60)
                ll = L * .42 * (1 - t * .6)
                if depth > 1:
                    self.feather(px, py, b, ll, depth - 1, col)
                else:
                    bb = math.radians(b)
                    qx, qy = px + math.cos(bb) * ll, py + math.sin(bb) * ll
                    self.add(f'<path d="M{_f(px)} {_f(py)}L{_f(qx)} {_f(qy)}" stroke="{col}" stroke-width="2.4" stroke-linecap="round" opacity=".7"/>')
                    self.ink(f"M{_f(px)} {_f(py)}L{_f(qx)} {_f(qy)}", .7)

    def fan(self, x, y, ang, r, col=G3):
        """イチョウの葉。"""
        self.add(f'<g transform="translate({_f(x)} {_f(y)}) rotate({_f(ang)})">')
        notch = self.u(.05, .14)
        d = (f"M0 0L{_f(r * .25)} {_f(-r * .08)}C{_f(r * .7)} {_f(-r * .7)} {_f(r * 1.05)} {_f(-r * .45)} {_f(r * 1.08)} {_f(-r * .05)}"
             f"L{_f(r * (1.08 - notch))} {_f(r * .02)}L{_f(r * 1.07)} {_f(r * .1)}C{_f(r * 1.0)} {_f(r * .52)} {_f(r * .68)} {_f(r * .72)} {_f(r * .25)} {_f(r * .08)}Z")
        self.ink(f"M0 0L{_f(-r * .45)} 0", 1.1)
        self.shape(d, col, 1.3, .75)
        for k in range(9):
            t = -.55 + k * .14
            self.ink(f"M{_f(r * .26)} 0L{_f(r * (1 - abs(t) * .15) * math.cos(t))} {_f(r * math.sin(t) * .95)}", .45, .45)
        self.add("</g>")

    def lobed(self, x, y, ang, r, col=G2, lobes=3):
        """手のひら形の葉(ワタ)。"""
        self.add(f'<g transform="translate({_f(x)} {_f(y)}) rotate({_f(ang)})">')
        pts = []
        for i in range(lobes * 2 + 1):
            t = -1 + 2 * i / (lobes * 2)
            a = t * 1.25
            q = r if i % 2 == 1 else r * .55
            if i in (0, lobes * 2):
                q = r * .25
            pts.append((math.cos(a) * q, math.sin(a) * q))
        d = smooth([(0, 0)] + pts, closed=True)
        self.shape(d, col, 1.3, .7)
        for i in range(1, lobes * 2, 2):
            self.ink(f"M0 0L{_f(pts[i][0] * .9)} {_f(pts[i][1] * .9)}", .7, .6)
        self.add("</g>")

    def ground(self, x, y, w):
        """標本の根もとの小さな土。"""
        self.ink(f"M{_f(x - w)} {_f(y)}Q{_f(x)} {_f(y - 4)} {_f(x + w)} {_f(y)}", 1, .5)
        for i in range(6):
            self.ink(f"M{_f(x - w * .8 + i * w * .32)} {_f(y + 4)}l{_f(6)} 0", .6, .35)


# ---------- 植物ごとの描き方(400×300 の中に描く) ----------
def p_wheat(P):
    for i, (bx, a, L) in enumerate([(196, -94, 200), (186, -112, 176), (210, -76, 182)]):
        rad = math.radians(a)
        top = (bx + math.cos(rad) * L * .62, 280 + math.sin(rad) * L * .62)
        P.stem([(bx, 286), ((bx + top[0]) / 2 + P.u(-3, 3), (286 + top[1]) / 2), top], 1.5, BEIGE)
        P.ear(top[0], top[1], a + P.u(-5, 5), L * .4, YEL, awn=1.0, n=8, w=6.5)
    for s in (-1, 1):
        P.leaf(196, 236, -90 + s * 52, 96, 5, "linear", G3, bend=.25 * -s, veins=0, flip=s < 0)
    P.add(f'<path d="M168 286q28 -6 58 0" fill="none" stroke="{BRN}" stroke-width="5" stroke-linecap="round" opacity=".6"/>')


def p_rice(P):
    for bx, a in [(190, -96), (206, -82)]:
        rad = math.radians(a)
        top = (bx + math.cos(rad) * 170, 284 + math.sin(rad) * 170)
        P.stem([(bx, 286), (bx + (top[0] - bx) * .5, 200), top], 1.4, BEIGE)
        # たれた穂
        tip = (top[0] + 70 * (1 if a > -90 else -1), top[1] + 70)
        c = (top[0] + 50 * (1 if a > -90 else -1), top[1] - 18)
        P.ink(f"M{_f(top[0])} {_f(top[1])}Q{_f(c[0])} {_f(c[1])} {_f(tip[0])} {_f(tip[1])}", 1.1)
        for i in range(16):
            t = .1 + i / 16 * .9
            px, py = bez(top, c, tip, t)
            s = 1 if i % 2 else -1
            P.fruit(px + s * 4, py + 4, 4.2, 2.4, YEL, ang=70 + s * 20, shine=False, tip=True)
    for s in (-1, 1):
        P.leaf(198, 250, -90 + s * 40, 120, 4.5, "linear", G1, bend=.3 * -s, veins=0, flip=s < 0)


def p_soy(P):
    P.stem([(200, 290), (196, 220), (204, 150), (200, 92)], 2, G3)
    for y, s in [(230, -1), (178, 1), (128, -1)]:
        x = 200
        ex, ey = x + s * 56, y - 26
        P.ink(f"M{x} {y}Q{_f(x + s * 30)} {_f(y - 22)} {_f(ex)} {_f(ey)}", 1.1)
        for k, a in enumerate((-50, 0, 50)):
            P.leaf(ex, ey, (0 if s > 0 else 180) + a * s - 20 * s, 44 if k == 1 else 38, 14, "ovate", G1 if k != 1 else G2, bend=.05, veins=4)
        for j in range(3):
            P.pod(x + s * 4, y + 4, (60 if s > 0 else 120) + j * 14 * s, 40, 11, BEIGE, 3)
    P.flower5(200, 88, 6, PUR, 5, PINK, stamens=False)
    P.ground(200, 292, 38)


def p_lemon(P, col=LEM, round_=False, name="lemon"):
    P.stem([(70, 250), (150, 196), (236, 142), (330, 86)], 2.6, BRN)
    for t, s in [(.12, 1), (.3, -1), (.46, 1), (.64, -1), (.8, 1), (.93, -1)]:
        x, y = 70 + 260 * t, 250 - 164 * t
        P.leaf(x, y, -36 + s * 60, P.u(56, 70), 20, "ellip", G2 if s > 0 else G1, bend=.06 * s, veins=5, flip=s < 0)
    if round_:
        P.fruit(206, 214, 40, 37, col, ang=0, dimple=True)
    else:
        P.fruit(200, 214, 46, 34, col, ang=78, dimple=True, tip=True)
    P.ink("M196 168L192 178", 1.4)
    P.flower5(318, 72, 13, WHITE, 5, YEL, rot=20)
    P.add(f'<circle cx="298" cy="104" r="5" fill="{WHITE}" stroke="{INK}" stroke-width="1"/>')


def p_yuzu(P):
    p_lemon(P, ORA, True)


def p_lavender(P):
    for bx, a, L in [(200, -90, 200), (190, -104, 180), (212, -76, 186), (182, -120, 150), (220, -60, 150)]:
        rad = math.radians(a)
        top = (bx + math.cos(rad) * L, 286 + math.sin(rad) * L)
        P.stem([(bx, 286), ((bx + top[0]) / 2, (286 + top[1]) / 2 + 2), top], 1.1)
        P.spike(top[0] - math.cos(rad) * 50, top[1] - math.sin(rad) * 50, a, 52, PUR, 3.4, 11)
    for i, a in enumerate((-150, -128, -52, -30, -140, -40)):
        P.leaf(200, 268 - i * 6, a, P.u(44, 56), 4, "linear", GREY, bend=.08, veins=0)


def p_chamomile(P):
    P.stem([(200, 290), (198, 230), (190, 160), (160, 90)], 1.3)
    P.stem([(198, 230), (230, 170), (262, 110)], 1.2)
    P.stem([(194, 190), (214, 130), (206, 70)], 1.1)
    for x, y, r in [(160, 86, 22), (262, 106, 20), (206, 66, 17), (120, 140, 13)]:
        P.daisy(x, y, r, 15, WHITE, YEL, tilt=P.u(.75, 1), dome=True)
    P.stem([(190, 180), (150, 160), (124, 146)], 1)
    for x, y, a in [(198, 250, -160), (198, 240, -20), (196, 205, -150), (208, 190, -30), (216, 160, -20), (184, 150, -160)]:
        P.feather(x, y, a, 44, 2, G1)


def p_rosemary(P):
    for bx, a, L in [(200, -92, 220), (184, -108, 180), (216, -74, 190)]:
        rad = math.radians(a)
        top = (bx + math.cos(rad) * L, 288 + math.sin(rad) * L)
        P.stem([(bx, 288), ((bx + top[0]) / 2, (288 + top[1]) / 2), top], 1.8, BRN)
        for i in range(18):
            t = .12 + i / 18 * .86
            px, py = bx + (top[0] - bx) * t, 288 + (top[1] - 288) * t
            for s in (-1, 1):
                P.leaf(px, py, a + s * P.u(40, 60), 20 * (1 - .4 * t), 2.2, "linear", G2 if s > 0 else GREY, bend=.1, veins=0, flip=s < 0)
        P.flower5(top[0] + 8, top[1] + 30, 5, "#B9C6E2", 5, WHITE, stamens=False)


def p_mint(P, col=G1, flower=PUR):
    P.stem([(200, 290), (202, 200), (198, 110), (200, 64)], 1.8, G3)
    for i, y in enumerate([244, 192, 146, 108]):
        L = 66 - i * 9
        P.leaf(200, y, -18 - i * 6, L, L * .38, "ovate", col, serr=.14, bend=-.05, veins=4)
        P.leaf(200, y, -162 + i * 6, L, L * .38, "ovate", col, serr=.14, bend=.05, veins=4, flip=True)
    P.spike(200, 64, -90, 44, flower, 2.6, 12)


def p_shiso(P):
    p_mint(P, "#8E5A6E", PINK)


def p_olive(P):
    P.stem([(60, 230), (160, 170), (260, 120), (350, 70)], 2.2, BRN)
    for t in [.1, .22, .34, .46, .58, .7, .82, .94]:
        x, y = 60 + 290 * t, 230 - 160 * t
        for s in (-1, 1):
            P.leaf(x, y, -30 + s * 52, P.u(58, 72), 7.5, "lance", GREY if s > 0 else G3, bend=.06 * s, veins=0, flip=s < 0)
    for x, y in [(176, 204), (194, 214), (212, 202), (286, 156), (300, 166)]:
        P.ink(f"M{x} {y - 22}L{x} {y - 9}", 1)
        P.fruit(x, y, 8.5, 11, "#4A5236", 0)


def p_tomato(P):
    P.stem([(120, 290), (140, 210), (190, 130), (250, 70)], 2.4, G3)
    P.frond(150, 196, -160, 110, G1, 6, serr=.12, shape="ovate")
    P.frond(196, 128, -10, 110, G2, 6, serr=.12, shape="ovate")
    P.ink("M170 160Q220 170 250 200", 1.3)
    for x, y, r in [(250, 214, 26), (214, 222, 22), (282, 246, 20), (240, 258, 18)]:
        P.fruit(x, y, r, r * .9, RED, 0)
        for k in range(5):
            a = math.radians(-90 + k * 72)
            P.ink(f"M{x} {_f(y - r * .8)}l{_f(math.cos(a) * 9)} {_f(math.sin(a) * 6)}", 1.2)
    P.flower5(256, 72, 9, YEL, 5, YEL, stamens=False)


def p_carrot(P):
    P.taproot(200, 168, 120, 19, ORA, top=G3)
    for a in (-150, -125, -100, -80, -55, -30):
        P.feather(200, 166, a, 96, 2, G2)
    P.ground(200, 170, 40)


def p_daikon(P):
    P.taproot(200, 150, 140, 23, WHITE, top=G3)
    for a, L in [(-140, 120), (-108, 132), (-76, 130), (-44, 118)]:
        rad = math.radians(a)
        P.leaf(200, 150, a, L, 22, "obovate", G1, serr=.35, bend=.08, veins=5)
    P.ground(200, 152, 44)


def p_tea(P):
    P.stem([(80, 260), (170, 200), (250, 140), (320, 80)], 2.4, BRN)
    for t, s in [(.12, 1), (.28, -1), (.44, 1), (.6, -1), (.76, 1), (.9, -1)]:
        x, y = 80 + 240 * t, 260 - 180 * t
        P.leaf(x, y, -34 + s * 58, P.u(56, 66), 18, "ellip", G2 if s < 0 else G1, serr=.08, bend=.05 * s, veins=5, flip=s < 0)
    P.flower5(196, 232, 20, WHITE, 6, YEL, rot=10)
    P.add(f'<circle cx="236" cy="210" r="7" fill="{WHITE}" stroke="{INK}" stroke-width="1"/>')
    P.leaf(320, 80, -60, 30, 8, "lance", G3, bend=.1, veins=2)


def p_camellia(P):
    P.stem([(80, 260), (170, 200), (250, 140), (320, 80)], 2.6, BRN)
    for t, s in [(.14, 1), (.32, -1), (.5, 1), (.7, -1), (.88, 1)]:
        x, y = 80 + 240 * t, 260 - 180 * t
        P.leaf(x, y, -34 + s * 56, P.u(60, 70), 23, "ovate", GD if s < 0 else G2, serr=.05, bend=.04 * s, veins=4, flip=s < 0)
    P.flower5(206, 196, 34, CRIM, 5, YEL, rot=-14, cup=.92)
    P.add('<g transform="translate(206 196)">' + "".join(f'<path d="M0 0L{_f(math.cos(a / 9 * 6.28) * 10)} {_f(math.sin(a / 9 * 6.28) * 10 - 8)}" stroke="{INK}" stroke-width=".8"/>' for a in range(9)) + f'<ellipse cy="-8" rx="10" ry="4" fill="{YEL}" stroke="{INK}" stroke-width=".8"/></g>')
    P.fruit(300, 112, 9, 12, CRIM, 30)


def p_cotton(P):
    P.stem([(200, 290), (196, 200), (204, 120), (200, 70)], 2.2, BRN)
    P.lobed(196, 226, -150, 52, G1)
    P.lobed(204, 178, -30, 48, G2)
    P.stem([(202, 140), (240, 112), (262, 96)], 1.4, BRN)
    # はじけた綿
    for x, y, r in [(262, 82, 30), (170, 92, 24)]:
        for k in range(4):
            a = k * 1.57 + .4
            P.add(f'<path d="M{_f(x)} {_f(y + r * .3)}l{_f(math.cos(a) * r * .9)} {_f(math.sin(a) * r * .9)}" stroke="{BRN}" stroke-width="3" stroke-linecap="round"/>')
        for k in range(7):
            a = k / 7 * 6.28
            cx, cy = x + math.cos(a) * r * .45, y + math.sin(a) * r * .38
            P.add(f'<circle cx="{_f(cx)}" cy="{_f(cy)}" r="{_f(r * .42)}" fill="{WHITE}" stroke="{INK}" stroke-width=".9"/>')
        P.add(f'<circle cx="{_f(x)}" cy="{_f(y)}" r="{_f(r * .4)}" fill="{WHITE}" stroke="{INK}" stroke-width=".7" opacity=".9"/>')
    P.ink("M196 120Q180 104 170 104", 1.3)


def p_fern(P):
    P.frond(200, 288, -88, 230, G2, 16, curl=False)
    P.frond(184, 288, -122, 170, G1, 13)
    P.frond(214, 288, -58, 170, G1, 13)
    P.ink("M150 290q-10 -30 6 -40a12 12 0 1 1 6 18a5 5 0 1 1 -4 -6", 1.5)


def p_ginkgo(P):
    P.stem([(70, 250), (170, 190), (330, 110)], 2.6, BRN)
    for t, s in [(.15, 1), (.3, -1), (.45, 1), (.6, -1), (.75, 1), (.9, -1)]:
        x, y = 70 + 260 * t, 250 - 140 * t
        P.fan(x, y, -30 + s * 70, P.u(44, 56), G3 if s > 0 else LEM)
    for x, y in [(200, 226), (216, 232)]:
        P.ink(f"M{x} {y - 30}L{x} {y - 8}", 1)
        P.fruit(x, y, 8, 9, YEL, 0)


def p_dokudami(P):
    P.stem([(200, 290), (196, 220), (204, 150), (200, 110)], 1.6, CRIM)
    for y, s in [(250, -1), (206, 1), (166, -1)]:
        P.leaf(200, y, -90 + s * 70, 62, 26, "cordate", G2 if s > 0 else G1, bend=.04, veins=4, flip=s < 0)
    P.add('<g transform="translate(200 96)">' + "".join(
        f'<path d="M0 0C6 -14 18 -24 26 -22C32 -14 22 -4 0 0Z" transform="rotate({a})" fill="{WHITE}" stroke="{INK}" stroke-width="1.1"/>' for a in (-45, 45, 135, 225)) + "</g>")
    P.add(f'<path d="M196 98C194 80 196 64 200 54C204 64 206 80 204 98Z" fill="{LEM}" stroke="{INK}" stroke-width=".9"/>')
    for k in range(6):
        P.ink(f"M197 {92 - k * 6}l6 -2", .5, .6)


def p_yomogi(P):
    P.stem([(200, 290), (198, 200), (202, 120), (198, 60)], 1.6, G3)
    for i, y in enumerate([250, 210, 170, 130, 96]):
        s = 1 if i % 2 else -1
        L = 70 - i * 9
        P.leaf(200, y, -90 + s * 66, L, L * .3, "lance", GREY if i % 2 else G1, serr=.45, bend=.05, veins=3, flip=s < 0)
        P.leaf(200 + s * L * .3, y - 8, -90 + s * 40, L * .5, L * .15, "lance", G3, serr=.3, bend=.05, veins=0, flip=s < 0)


def p_sesame(P):
    P.stem([(200, 290), (198, 190), (202, 70)], 2, G3)
    for y, s in [(256, -1), (226, 1), (196, -1), (166, 1)]:
        P.leaf(200, y, -90 + s * 64, 70, 12, "lance", G1, bend=.06, veins=4, flip=s < 0)
    for y, s in [(146, 1), (124, -1), (102, 1)]:
        P.add(f'<g transform="translate({200 + s * 4} {y}) rotate({s * 30})"><path d="M0 0C-8 -4 -10 -22 -6 -30C-2 -34 2 -34 6 -30C10 -22 8 -4 0 0Z" fill="{PINK}" fill-opacity=".9" stroke="{INK}" stroke-width="1"/></g>')
        P.fruit(200 - s * 12, y + 8, 5, 12, G3, s * 20, shine=False)
    P.ground(200, 292, 30)


def p_ginger(P):
    for bx, a in [(178, -98), (200, -88), (222, -78)]:
        rad = math.radians(a)
        top = (bx + math.cos(rad) * 180, 240 + math.sin(rad) * 180)
        P.stem([(bx, 240), top], 1.4, G3)
        for i in range(5):
            t = .25 + i * .15
            px, py = bx + (top[0] - bx) * t, 240 + (top[1] - 240) * t
            s = 1 if i % 2 else -1
            P.leaf(px, py, a + s * 28, 60, 6.5, "lance", G1 if s > 0 else G2, bend=.12, veins=0, flip=s < 0)
    d = smooth([(140, 246), (160, 232), (188, 242), (214, 230), (246, 240), (268, 252), (250, 268), (214, 262), (184, 272), (150, 266)], closed=True)
    P.shape(d, BEIGE, 1.4, .9)
    for x in (172, 204, 236):
        P.ink(f"M{x} 244q3 10 0 18", .7, .55)
    P.add(f'<path d="M222 236q6 -8 14 -6" stroke="{PINK}" stroke-width="3" fill="none" stroke-linecap="round"/>')


def p_blueberry(P):
    P.stem([(70, 240), (170, 190), (330, 110)], 2.2, BRN)
    for t, s in [(.1, 1), (.25, -1), (.4, 1), (.56, -1), (.72, 1), (.88, -1)]:
        x, y = 70 + 260 * t, 240 - 130 * t
        P.leaf(x, y, -26 + s * 60, P.u(40, 50), 15, "ellip", G1 if s > 0 else G2, bend=.05 * s, veins=4, flip=s < 0)
    for x, y, r in [(186, 214, 12), (206, 222, 13), (196, 240, 12), (220, 242, 11), (176, 234, 10)]:
        P.fruit(x, y, r, r, BLUE, 0)
        P.ink(f"M{x - 3} {y - r + 2}l3 3l3 -3", .9)


def p_rose(P):
    P.stem([(80, 270), (170, 200), (260, 130), (330, 70)], 2, G3)
    for x, y in [(116, 244), (156, 212), (214, 172)]:
        for k in range(4):
            P.ink(f"M{x + k * 18} {y - k * 14}l-2 6", 1.1)
    P.frond(150, 214, -150, 90, G2, 3, serr=.18, shape="ovate")
    P.frond(232, 158, 10, 90, G1, 3, serr=.18, shape="ovate")
    for x, y, r in [(300, 92, 20), (268, 70, 14)]:
        P.flower5(x, y, r, WHITE if r < 15 else PINK, 5, YEL, rot=P.u(0, 60))
    for x, y in [(194, 240), (210, 254), (224, 238)]:
        P.ink(f"M190 200L{x} {y - 10}", .9)
        P.fruit(x, y, 7, 9, RED, 0)


def p_dandelion(P):
    for a in (-170, -140, -110, -70, -40, -10):
        P.leaf(200, 270, a, P.u(70, 90), 13, "obovate", G1 if a < -90 else G2, serr=.5, bend=.05, veins=3)
    P.stem([(200, 270), (180, 180), (156, 96)], 1.4, G3)
    P.daisy(156, 92, 26, 30, YEL, ORA, tilt=.8)
    P.stem([(204, 270), (230, 170), (262, 92)], 1.2, G3)
    P.add(f'<circle cx="262" cy="80" r="26" fill="{WHITE}" fill-opacity=".6" stroke="{INK}" stroke-width=".4" stroke-dasharray="2 3"/>')
    for k in range(26):
        a = k / 26 * 6.283
        x2, y2 = 262 + math.cos(a) * 24, 80 + math.sin(a) * 24
        P.ink(f"M262 80L{_f(x2)} {_f(y2)}", .45, .7)
        P.add(f'<circle cx="{_f(x2)}" cy="{_f(y2)}" r="1.6" fill="none" stroke="{INK}" stroke-width=".5"/>')
    P.ground(200, 274, 46)


def p_loofah(P):
    P.ink("M40 70Q140 40 220 70T380 60", 1.4)
    P.ink("M120 58q-4 14 8 16q10 2 6 12q-4 10 6 12", 1, .8)
    for x, s in [(90, 1), (300, -1)]:
        P.lobed(x, 72, 80 + s * 20, 40, G1 if s > 0 else G2, 5)
    P.ink("M210 68L206 90", 1.3)
    d = smooth([(206, 90), (222, 104), (226, 170), (218, 244), (204, 266), (190, 248), (184, 170), (190, 104)], closed=True)
    P.shape(d, G3, 1.4, .9)
    for x in (196, 206, 216):
        P.ink(f"M{x} 104Q{x + 2} 180 {x - 1} 254", .7, .5)
    P.flower5(300, 150, 18, YEL, 5, ORA, stamens=False)
    P.ink("M300 168L298 70", 1.1)


PLANTS = {
    # キー: (和名, 学名, 描く関数, テーマ)
    "wheat": ("コムギ", "Triticum aestivum L.", p_wheat, "table"),
    "rice": ("イネ", "Oryza sativa L.", p_rice, "table"),
    "soy": ("ダイズ", "Glycine max (L.) Merr.", p_soy, "table"),
    "tomato": ("トマト", "Solanum lycopersicum L.", p_tomato, "table"),
    "carrot": ("ニンジン", "Daucus carota subsp. sativus", p_carrot, "table"),
    "daikon": ("ダイコン", "Raphanus sativus L.", p_daikon, "table"),
    "sesame": ("ゴマ", "Sesamum indicum L.", p_sesame, "table"),
    "tea": ("チャノキ", "Camellia sinensis (L.) Kuntze", p_tea, "table"),
    "ginger": ("ショウガ", "Zingiber officinale Roscoe", p_ginger, "table"),
    "blueberry": ("ブルーベリー", "Vaccinium corymbosum L.", p_blueberry, "table"),
    "shiso": ("シソ", "Perilla frutescens var. crispa", p_shiso, "table"),
    "olive": ("オリーブ", "Olea europaea L.", p_olive, "table"),
    "lemon": ("レモン", "Citrus limon (L.) Osbeck", p_lemon, "home"),
    "yuzu": ("ユズ", "Citrus junos Siebold ex Tanaka", p_yuzu, "home"),
    "mint": ("スペアミント", "Mentha spicata L.", p_mint, "home"),
    "rosemary": ("ローズマリー", "Salvia rosmarinus Spenn.", p_rosemary, "home"),
    "lavender": ("ラベンダー", "Lavandula angustifolia Mill.", p_lavender, "home"),
    "loofah": ("ヘチマ", "Luffa aegyptiaca Mill.", p_loofah, "home"),
    "fern": ("ベニシダ", "Dryopteris erythrosora", p_fern, "home"),
    "ginkgo": ("イチョウ", "Ginkgo biloba L.", p_ginkgo, "home"),
    "chamomile": ("カモミール", "Matricaria chamomilla L.", p_chamomile, "skin"),
    "camellia": ("ヤブツバキ", "Camellia japonica L.", p_camellia, "skin"),
    "cotton": ("ワタ", "Gossypium hirsutum L.", p_cotton, "skin"),
    "rose": ("ノイバラ", "Rosa multiflora Thunb.", p_rose, "skin"),
    "dokudami": ("ドクダミ", "Houttuynia cordata Thunb.", p_dokudami, "skin"),
    "yomogi": ("ヨモギ", "Artemisia indica var. maximowiczii", p_yomogi, "skin"),
    "dandelion": ("セイヨウタンポポ", "Taraxacum officinale", p_dandelion, "skin"),
}
ORDER = list(PLANTS)
# 前の絵(motif)の名前 → 植物
OLD = {"sprout": "soy", "jar": "sesame", "bottle": "chamomile", "lemon": "lemon", "leaf": "olive", "wheat": "wheat"}


def roman(n):
    out = ""
    for v, s in [(100, "C"), (90, "XC"), (50, "L"), (40, "XL"), (10, "X"), (9, "IX"), (5, "V"), (4, "IV"), (1, "I")]:
        while n >= v:
            out += s
            n -= v
    return out


def key(name):
    return name if name in PLANTS else OLD.get(name, "wheat")


NUMS = {}       # 記事の slug → 記事の番号(図版の番号 PL. に使う)
WORDS = {}      # 記事の slug → cover の言葉(入れものの絵の札に書く)
# 絵のキー → 題名にこの言葉があれば選ぶ(暮らしの品のぶんは add() で足す)
WANT = {k: re.compile(v) for k, v in {
    "tea": "緑茶|日本茶|お茶|紅茶|麦茶|煎茶", "cotton": "コットン|綿の|木綿", "rice": "お米|玄米|新米|米の", "wheat": "小麦|うどん|パスタ", "ginger": "しょうが|生姜|ショウガ",
    "daikon": "大根|だいこん", "carrot": "にんじん|ニンジン", "tomato": "トマト", "sesame": "ごま", "yuzu": "ゆず|柚子", "lavender": "ラベンダー", "camellia": "椿|つばき",
    "rose": "ばら|バラ|ローズ", "blueberry": "ブルーベリー|ベリー", "olive": "オリーブ", "mint": "ミント|ハッカ|ハーブ", "soy": "大豆|きなこ", "loofah": "へちま|ヘチマ",
    "shiso": "しそ|シソ|大葉", "yomogi": "よもぎ|ヨモギ", "lemon": "レモン"}.items()}


def add(things, plain=()):
    """暮らしの品(natural_things.THINGS)を、植物と同じ台帳に足す。"""
    for k, (ja, la, fn, theme, focus, want) in things.items():
        PLANTS[k] = (ja, la, fn, theme)
        FOCUS[k] = focus
        ORDER.append(k)
        if want:
            WANT[k] = re.compile(want)
    PLAIN.extend(plain)


PLAIN = []


def drawing(plant, seed):
    P = Pen(f"{plant}:{seed}")
    P.word = WORDS.get(seed, "")
    PLANTS[key(plant)][2](P)
    return P.svg()


# 拡大図(図版の左下の丸窓)で見せる場所: 植物の座標 (x, y)
FOCUS = {"wheat": (196, 112), "rice": (142, 132), "soy": (196, 250), "tomato": (250, 214), "carrot": (200, 190), "daikon": (200, 168),
         "sesame": (200, 120), "tea": (196, 232), "ginger": (190, 250), "blueberry": (200, 226), "shiso": (200, 70), "olive": (194, 208),
         "lemon": (200, 214), "yuzu": (206, 214), "mint": (200, 70), "rosemary": (186, 160), "lavender": (120, 178), "loofah": (300, 150),
         "fern": (200, 200), "ginkgo": (210, 220), "chamomile": (160, 86), "camellia": (206, 196), "cotton": (262, 82), "rose": (300, 92),
         "dokudami": (200, 84), "yomogi": (180, 210), "dandelion": (262, 80)}


def plate_id(plant, seed, uid="a"):
    """plate() が中で使う id の頭。同じページの別の図版の絵を ref で使い回すときに使う。"""
    k = key(plant)
    return f"b{uid}{hashlib.md5((k + seed).encode()).hexdigest()[:5]}"


def plate(plant, seed, w=400, h=300, word="", uid="a", caption=True, frame=True, light=True, number=None, inset=False, ref=None):
    """1枚の図版。viewBox 0 0 400 300。ref に同じページの plate_id() を渡すと、植物の絵はそちらを使い回す(ページを軽くする)。"""
    k = key(plant)
    ja, la = PLANTS[k][0], PLANTS[k][1]
    r = random.Random("bg:" + seed)
    gid = f"b{uid}{hashlib.md5((k + seed).encode()).hexdigest()[:5]}"
    num = number or NUMS.get(seed) or ORDER.index(k) + 1
    stains = "".join(f'<circle cx="{r.uniform(20, 380):.0f}" cy="{r.uniform(20, 280):.0f}" r="{r.uniform(30, 90):.0f}" fill="#C9AE7E" opacity="{r.uniform(.05, .1):.3f}" filter="url(#{gid}s)"/>' for _ in range(3))
    defs = (f'<filter id="{gid}n"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="{r.randint(1, 90)}"/><feColorMatrix values="0 0 0 0 .2 0 0 0 0 .18 0 0 0 0 .12 0 0 0 .08 0"/></filter>'
            f'<filter id="{gid}s"><feGaussianBlur stdDeviation="16"/></filter>'
            f'<linearGradient id="{gid}l" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF9EA" stop-opacity=".6"/><stop offset=".5" stop-color="#FFF9EA" stop-opacity="0"/></linearGradient>'
            + ("" if ref else f'<g id="{gid}d">{drawing(k, seed)}</g>'))
    did = f"{ref or gid}d"
    fr = ""
    if frame:
        fr = (f'<rect x="12" y="12" width="376" height="276" fill="none" stroke="{INK}" stroke-width=".9" opacity=".5"/>'
              f'<rect x="16.5" y="16.5" width="367" height="267" fill="none" stroke="{INK}" stroke-width=".45" opacity=".4"/>')
    cap = ""
    if caption:
        cap = (f'<text x="28" y="36" font-family="\'Cormorant Garamond\',serif" font-size="12.5" letter-spacing="2" fill="{INK}" opacity=".78">PL. {roman(num)}</text>'
               f'<text x="200" y="262" text-anchor="middle" font-family="\'Cormorant Garamond\',serif" font-style="italic" font-size="14" fill="{INK}">{la}</text>'
               f'<text x="200" y="277" text-anchor="middle" font-family="\'Klee One\',\'Shippori Mincho B1\',serif" font-size="10.5" letter-spacing="3" fill="{INK}" opacity=".72">{ja}</text>')
    label = ""
    if word:
        lw = 22 + 15 * len(word)
        label = (f'<g transform="translate({330 - lw:.0f} 30) rotate(-4)"><path d="M{lw / 2:.0f} -12 v12" stroke="{INK}" stroke-width=".8"/>'
                 f'<rect width="{lw}" height="30" rx="3" fill="{PAPER}" stroke="{INK}" stroke-width="1"/><circle cx="10" cy="15" r="2.6" fill="none" stroke="{INK}" stroke-width=".8"/>'
                 f'<text x="{lw / 2 + 5:.0f}" y="21" text-anchor="middle" font-family="\'Klee One\',serif" font-size="15" font-weight="600" fill="{INK}">{word}</text></g>')
    if caption:
        body = f'<use href="#{did}" transform="translate(44 14) scale(.78)"/>'
    else:
        body = f'<use href="#{did}" transform="translate(20 8) scale(.9)"/>'
    ins = ""
    if inset:
        fx, fy = FOCUS.get(k, (200, 150))
        cx, cy, rr, z = 70, 98, 40, 2.4
        defs += f'<clipPath id="{gid}c"><circle cx="{cx}" cy="{cy}" r="{rr}"/></clipPath>'
        ins = (f'<g><circle cx="{cx}" cy="{cy}" r="{rr + 3}" fill="{PAPER}"/><g clip-path="url(#{gid}c)"><rect x="{cx - rr}" y="{cy - rr}" width="{rr * 2}" height="{rr * 2}" fill="{PAPER}"/>'
               f'<use href="#{did}" transform="translate({cx - fx * z:.1f} {cy - fy * z:.1f}) scale({z})"/></g>'
               f'<circle cx="{cx}" cy="{cy}" r="{rr}" fill="none" stroke="{INK}" stroke-width="1"/><circle cx="{cx}" cy="{cy}" r="{rr + 3}" fill="none" stroke="{INK}" stroke-width=".4"/>'
               f'<text x="{cx}" y="{cy + rr + 16}" text-anchor="middle" font-family="\'Cormorant Garamond\',serif" font-style="italic" font-size="11" fill="{INK}" opacity=".75">fig. a — 拡大</text></g>')
    return (f'<svg viewBox="0 0 400 300" width="{w}" height="{h}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="図版: {ja}" preserveAspectRatio="xMidYMid slice">'
            f'<defs>{defs}</defs><rect width="400" height="300" fill="{PAPER}"/>{stains}{body}'
            + (f'<rect width="400" height="300" fill="url(#{gid}l)"/>' if light else "")
            + f'<rect width="400" height="300" filter="url(#{gid}n)"/>{fr}{cap}{ins}{label}</svg>')


def pick(theme, seed, recent, text=""):
    """plant の指定がない記事に、題名(text)の話題に合う絵を選ぶ。いちばん前に出てくる言葉の絵を先にし、最近の記事と同じ絵は避ける。
    合う絵がなければ、入れものの絵(札に cover の言葉が入る)にする。"""
    hits = sorted((m.start(), ORDER.index(k), k) for k, r in WANT.items() for m in [r.search(text)] if m)
    for _, _, k in hits:
        if k not in recent:
            return k
    pool = [k for k in PLAIN if PLANTS[k][3] == theme] or PLAIN or [k for k, v in PLANTS.items() if v[3] == theme]
    last = {k: i for i, k in enumerate(recent)}
    old = min(last.get(k, -1) for k in pool)
    free = [k for k in pool if last.get(k, -1) == old]
    h = int(hashlib.md5(seed.encode()).hexdigest(), 16)
    return free[h % len(free)]


HERO_PARTS = [("wheat", -115), ("lavender", -104), ("chamomile", -88), ("olive", -72), ("lemon", -56)]


def hero_plate(uid="hero"):
    """トップの大きな図版: 5つの植物を麻ひもで束ねた花束。viewBox 0 0 400 520。"""
    P = Pen("hero-bouquet")
    tie = (200, 392)
    legend = []
    for i, (k, a) in enumerate(HERO_PARTS):
        rad = math.radians(a)
        L = [226, 270, 236, 222, 200][i]
        end = (tie[0] + math.cos(rad) * L, tie[1] + math.sin(rad) * L)
        mid = (tie[0] + math.cos(rad) * L * .5 + (8 if i % 2 else -8), tie[1] + math.sin(rad) * L * .5)
        P.stem([tie, mid, end], 1.5, BEIGE if k == "wheat" else G3)
        if k == "wheat":
            for j, da in enumerate((-8, 6)):
                e2 = (end[0] + math.cos(math.radians(a + da)) * 18 * j, end[1] + math.sin(math.radians(a + da)) * 18 * j)
                P.ear(e2[0], e2[1], a + da, 86, YEL, 1.0, 9, 7)
            P.leaf(mid[0], mid[1], a - 40, 80, 4.5, "linear", G3, bend=.3, veins=0)
            pt = (end[0] - 10, end[1] - 70)
        elif k == "lavender":
            P.spike(end[0] - math.cos(rad) * 70, end[1] - math.sin(rad) * 70, a, 74, PUR, 4.2, 13)
            P.leaf(mid[0], mid[1], a - 50, 54, 4, "linear", GREY, bend=.1, veins=0)
            pt = (end[0], end[1] - 10)
        elif k == "chamomile":
            P.daisy(end[0], end[1], 24, 16, WHITE, YEL, .9, True)
            b = (mid[0] + 40, mid[1] - 60)
            P.stem([mid, (mid[0] + 18, mid[1] - 40), b], 1.1)
            P.daisy(b[0], b[1], 17, 14, WHITE, YEL, .8, True)
            P.feather(mid[0], mid[1] + 20, a - 60, 50, 2, G1)
            pt = (end[0], end[1] - 26)
        elif k == "olive":
            for t in (.45, .6, .75, .9):
                x, y = tie[0] + math.cos(rad) * L * t, tie[1] + math.sin(rad) * L * t
                for s in (-1, 1):
                    P.leaf(x, y, a + s * 48, 50, 6.5, "lance", GREY if s > 0 else G3, bend=.06 * s, veins=0, flip=s < 0)
            for x, y in [(end[0] + 6, end[1] + 18), (end[0] + 18, end[1] + 24)]:
                P.fruit(x, y, 7, 9, "#4A5236", 0)
            pt = (end[0] + 30, end[1] - 6)
        else:
            for t, s in [(.55, 1), (.72, -1), (.9, 1)]:
                x, y = tie[0] + math.cos(rad) * L * t, tie[1] + math.sin(rad) * L * t
                P.leaf(x, y, a + s * 50, 56, 18, "ellip", G2 if s > 0 else G1, bend=.05 * s, veins=4, flip=s < 0)
            P.fruit(end[0] + 26, end[1] + 30, 34, 26, LEM, 70, dimple=True, tip=True)
            pt = (end[0] + 50, end[1] + 4)
        legend.append((pt, k))
    # 束ねた下の茎
    for j in range(7):
        a = 90 + (j - 3) * 6
        P.ink(f"M{tie[0]} {tie[1]}l{_f(math.cos(math.radians(a)) * 70)} {_f(math.sin(math.radians(a)) * 70)}", 1.3)
    # 麻ひも
    P.add(f'<path d="M184 384q16 8 32 0M184 394q16 8 32 0" fill="none" stroke="{BRN}" stroke-width="4" stroke-linecap="round"/>'
          f'<path d="M200 392c-26 -22 -46 -4 -30 6c10 6 22 0 30 -6c8 6 20 12 30 6c16 -10 -4 -28 -30 -6" fill="none" stroke="{BRN}" stroke-width="2.6" stroke-linecap="round"/>'
          f'<path d="M200 394q-14 30 -30 44M200 394q6 34 22 50" fill="none" stroke="{BRN}" stroke-width="2.2" stroke-linecap="round"/>')
    # 番号の書きこみ
    for i, ((x, y), k) in enumerate(legend):
        P.add(f'<circle cx="{_f(x)}" cy="{_f(y)}" r="8" fill="{PAPER}" stroke="{INK}" stroke-width=".8"/><text x="{_f(x)}" y="{_f(y + 3.6)}" text-anchor="middle" font-family="\'Cormorant Garamond\',serif" font-size="11" font-style="italic" fill="{INK}">{i + 1}</text>')
    names = "　".join(f"{i + 1} {PLANTS[k][0]}" for i, (k, _) in enumerate(HERO_PARTS))
    r = random.Random("hero")
    return f"""<svg viewBox="0 0 400 520" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="コムギ、ラベンダー、カモミール、オリーブ、レモンを束ねた植物画">
<defs><filter id="{uid}n"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="11"/><feColorMatrix values="0 0 0 0 .2 0 0 0 0 .18 0 0 0 0 .12 0 0 0 .09 0"/></filter>
<filter id="{uid}s"><feGaussianBlur stdDeviation="22"/></filter>
<radialGradient id="{uid}l" cx=".2" cy=".08" r=".9"><stop offset="0" stop-color="#FFF6DC" stop-opacity=".55"/><stop offset=".5" stop-color="#FFF6DC" stop-opacity="0"/></radialGradient></defs>
<rect width="400" height="520" fill="{PAPER}"/>
<circle cx="310" cy="420" r="80" fill="#C9AE7E" opacity=".08" filter="url(#{uid}s)"/><circle cx="70" cy="140" r="60" fill="#C9AE7E" opacity=".07" filter="url(#{uid}s)"/>
<g class="hb-sway">{P.svg()}</g>
<rect width="400" height="520" fill="url(#{uid}l)"/>
<rect width="400" height="520" filter="url(#{uid}n)"/>
<rect x="12" y="12" width="376" height="496" fill="none" stroke="{INK}" stroke-width=".9" opacity=".5"/><rect x="16.5" y="16.5" width="367" height="487" fill="none" stroke="{INK}" stroke-width=".45" opacity=".4"/>
<text x="30" y="40" font-family="'Cormorant Garamond',serif" font-size="13" letter-spacing="2.4" fill="{INK}" opacity=".8">TAB. I</text>
<text x="370" y="40" text-anchor="end" font-family="'Cormorant Garamond',serif" font-style="italic" font-size="13" fill="{INK}" opacity=".75">Hortus Myonensis</text>
<text x="200" y="474" text-anchor="middle" font-family="'Klee One',serif" font-size="11.5" letter-spacing="1" fill="{INK}" opacity=".85">{names}</text>
<text x="200" y="492" text-anchor="middle" font-family="'Cormorant Garamond',serif" font-style="italic" font-size="12" fill="{INK}" opacity=".7">Herbae et fructus — a winter bouquet</text>
</svg>"""


def sprig(size=24, cls="nt-mark"):
    """ロゴの小枝。"""
    return (f'<svg class="{cls}" viewBox="0 0 32 32" width="{size}" height="{size}" aria-hidden="true">'
            f'<path d="M7 28C10 20 15 12 26 5" fill="none" stroke="{INK}" stroke-width="1.5" stroke-linecap="round"/>'
            + "".join(f'<path d="M{x} {y}c{a}" fill="{c}" stroke="{INK}" stroke-width="1.1" stroke-linejoin="round"/>' for x, y, a, c in [
                (11, 21, "-6 -1 -8 -6 -8 -10c5 1 8 5 8 10Z", G3), (15, 15, "-5 -2 -6 -7 -5 -10c5 2 7 6 5 10Z", G1),
                (12, 20, "5 1 10 -1 12 -5c-5 -2 -10 0 -12 5Z", G1), (17, 13, "5 0 9 -3 10 -7c-5 -1 -9 2 -10 7Z", G3)])
            + f'<circle cx="26" cy="5" r="2.4" fill="{YEL}" stroke="{INK}" stroke-width="1"/></svg>')
