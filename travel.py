"""Myon Travel (/travel/): ミュオンの中の、聖地とスピリチュアルな旅の一角。

build.py の build() から travel.build(...) を呼ぶ。
- 記事: content/travel/YYYY-MM-DD-slug.md (front matter は TRAVEL.md を参照)
- 出力: travel/index.html, travel/<slug>/, travel/area/<key>/, travel/feed.xml
- 見た目は Myon 本体からも Myon Natural からも独立。CSS は assets/travel.css だけ(クラス名は tv- から始める)。
- 方針: ご利益や効果を言い切らない。場所・時間・料金・行事の日付は公式や公的な資料で確かめ、sources に載せる。
"""
import hashlib, html, json, math, os, re, shutil
from datetime import datetime, timezone, timedelta
from urllib.parse import quote

import markdown, yaml

JST = timezone(timedelta(hours=9))
esc = lambda s: html.escape(str(s), quote=True)

NAME = "Myon Travel"
BASE = "/travel/"
TAG = "聖地と祈りの場所を、作法と事実をたよりに、ゆっくり歩く旅の手帖。"
CATCH = ["祈りの地へ、", "ゆっくり歩く。"]

# 地方: キー → (英名, 日本語, 色)
AREAS = {
    "hokkaido-tohoku": ("Hokkaido & Tohoku", "北海道・東北", "#5F7F95"),
    "kanto": ("Kanto", "関東", "#7B6A9B"),
    "chubu": ("Chubu & Hokuriku", "中部・北陸", "#4F7A62"),
    "kinki": ("Kinki", "近畿", "#C4432B"),
    "chugoku-shikoku": ("Chugoku & Shikoku", "中国・四国", "#C9963A"),
    "kyushu-okinawa": ("Kyushu & Okinawa", "九州・沖縄", "#2F7F8A"),
}
KINDS = {"shrine": "神社", "temple": "寺", "trail": "巡礼の道", "nature": "自然の聖地"}
SCENES = ["torii", "seatorii", "pagoda", "falls", "steps", "cedar", "meoto", "fuji", "lanterns", "bridge", "shimenawa", "sanmon"]
KIND_SCENE = {"shrine": "torii", "temple": "sanmon", "trail": "steps", "nature": "cedar"}
SKIES = ["dawn", "day", "dusk", "night"]
PREFS = ["北海道", "青森県", "岩手県", "宮城県", "秋田県", "山形県", "福島県", "茨城県", "栃木県", "群馬県", "埼玉県", "千葉県", "東京都", "神奈川県",
         "新潟県", "富山県", "石川県", "福井県", "山梨県", "長野県", "岐阜県", "静岡県", "愛知県", "三重県", "滋賀県", "京都府", "大阪府", "兵庫県",
         "奈良県", "和歌山県", "鳥取県", "島根県", "岡山県", "広島県", "山口県", "徳島県", "香川県", "愛媛県", "高知県", "福岡県", "佐賀県", "長崎県",
         "熊本県", "大分県", "宮崎県", "鹿児島県", "沖縄県"]
# 記事の最後に出す Myon のアプリ(本体の APPS のキー)
NEAR_APPS = ["jinjamap", "seichimap", "powermap", "omamori", "shinshi", "kami"]

PAPER, PAPER2, INDIGO, INK, VERM, GOLD, MOSS, MIST = "#F1EADB", "#E6DBC4", "#1E2A44", "#17181C", "#C4432B", "#C99A3E", "#4F6A52", "#A9BFC8"


# ---------- 絵(旅のポスターふうの版画。すべて SVG) ----------
def _rng(seed):
    h = hashlib.sha256(seed.encode()).digest()
    return [b / 255 for b in h]


def _mix(a, b, t):
    pa = [int(a[i:i + 2], 16) for i in (1, 3, 5)]
    pb = [int(b[i:i + 2], 16) for i in (1, 3, 5)]
    return "#" + "".join(f"{round(x + (y - x) * t):02x}" for x, y in zip(pa, pb))


SKY = {  # 上の色, 下の色, 太陽(月), 山の手前の色
    "dawn": ("#2D3B5E", "#EDB98E", "#F6D995", "#26304C"),
    "day": ("#8FB1C4", "#EFE5CF", "#E6A23C", "#34504A"),
    "dusk": ("#3B2D4C", "#DE8A63", "#F3C77F", "#2A2238"),
    "night": ("#10172A", "#3E4D70", "#EFE7CF", "#0C1222"),
}


def _ridge(r, k, base, amp, H):
    pts = []
    ph = [r[k] * 6.28, r[k + 1] * 6.28, r[k + 2] * 6.28]
    for i in range(0, 41):
        x = i * 10
        y = base - amp * (0.55 * math.sin(x / 70 + ph[0]) + 0.3 * math.sin(x / 31 + ph[1]) + 0.15 * math.sin(x / 13 + ph[2]))
        pts.append(f"{x} {y:.1f}")
    return f"M0 {H} L" + " L".join(pts) + f" L400 {H}Z"


def _torii(x, y, s=1.0, c=VERM, dark=INK):
    """鳥居。x は中心、y は足もと。高さはおよそ 120*s。"""
    w, h = 110 * s, 120 * s
    k = 8 * s
    return (f'<g>'
            f'<path d="M{x - w * .36:.1f} {y} L{x - w * .32:.1f} {y - h * .78:.1f} L{x - w * .32 + k:.1f} {y - h * .78:.1f} L{x - w * .36 + k * 1.1:.1f} {y}Z" fill="{c}"/>'
            f'<path d="M{x + w * .36:.1f} {y} L{x + w * .32:.1f} {y - h * .78:.1f} L{x + w * .32 - k:.1f} {y - h * .78:.1f} L{x + w * .36 - k * 1.1:.1f} {y}Z" fill="{c}"/>'
            f'<rect x="{x - w * .44:.1f}" y="{y - h * .66:.1f}" width="{w * .88:.1f}" height="{k * .9:.1f}" fill="{c}"/>'
            f'<path d="M{x - w * .58:.1f} {y - h * .86:.1f} Q{x} {y - h * .80:.1f} {x + w * .58:.1f} {y - h * .86:.1f} L{x + w * .62:.1f} {y - h * .98:.1f} Q{x} {y - h * .90:.1f} {x - w * .62:.1f} {y - h * .98:.1f}Z" fill="{dark}"/>'
            f'<rect x="{x - w * .5:.1f}" y="{y - h * .86:.1f}" width="{w:.1f}" height="{k:.1f}" fill="{c}"/>'
            f'<rect x="{x - k * .4:.1f}" y="{y - h * .8:.1f}" width="{k * .8:.1f}" height="{h * .14:.1f}" fill="{c}"/>'
            f'<rect x="{x - w * .4:.1f}" y="{y - 4 * s:.1f}" width="{w * .14:.1f}" height="{4 * s:.1f}" fill="{dark}"/><rect x="{x + w * .26:.1f}" y="{y - 4 * s:.1f}" width="{w * .14:.1f}" height="{4 * s:.1f}" fill="{dark}"/>'
            f'</g>')


def _cedar(x, y, h, c, trunk="#3A2A22"):
    s = f'<rect x="{x - h * .025:.1f}" y="{y - h * .5:.1f}" width="{h * .05:.1f}" height="{h * .5:.1f}" fill="{trunk}"/>'
    for i in range(5):
        yy = y - h * (.28 + i * .15)
        ww = h * (.26 - i * .045)
        s += f'<path d="M{x - ww:.1f} {yy:.1f} L{x} {yy - h * .3:.1f} L{x + ww:.1f} {yy:.1f}Z" fill="{c}"/>'
    return s


def _water(H, top, sky, r):
    s = f'<rect y="{top}" width="400" height="{H - top}" fill="{_mix(sky[1], INDIGO, .45)}"/>'
    for i in range(6):
        yy = top + 10 + i * (H - top) / 6
        x0 = r[20 + i] * 160
        s += f'<path d="M{x0:.0f} {yy:.0f} h{60 + r[26 + i] * 120:.0f}" stroke="{PAPER}" stroke-opacity=".35" stroke-width="2" stroke-linecap="round"/>'
    return s


def scene(kind, seed, H=300, sky=None, word="", fit="xMidYMid slice"):
    """1枚の版画。kind は SCENES のどれか。H は高さ(幅は 400)。"""
    r = _rng(seed + kind)
    sky = sky or SKIES[int(r[0] * 4) % 4]
    top, bot, sun, near = SKY[sky]
    gid = "v" + hashlib.md5((seed + kind + str(H)).encode()).hexdigest()[:6]
    G = H - 300  # 地面の基準を下へずらす量(縦長の絵では空が広がる)
    sx, sy = 90 + r[1] * 220, 70 + r[2] * 50 + G * .55
    out = [f'<defs><linearGradient id="{gid}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{top}"/><stop offset="1" stop-color="{bot}"/></linearGradient>'
           f'<filter id="{gid}n"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="{int(r[3] * 90)}"/><feColorMatrix values="0 0 0 0 .1 0 0 0 0 .1 0 0 0 0 .12 0 0 0 .16 0"/></filter></defs>',
           f'<rect width="400" height="{H}" fill="url(#{gid}s)"/>']
    if sky == "night":
        out.append("".join(f'<circle cx="{r[4 + i % 20] * 400:.0f}" cy="{r[(9 + i * 3) % 32] * (H * .55):.0f}" r="{.8 + r[(i * 7) % 32] * 1.2:.1f}" fill="{PAPER}" opacity=".8"/>' for i in range(26)))
        out.append(f'<circle class="tv-sun" cx="{sx:.0f}" cy="{sy:.0f}" r="22" fill="{sun}"/><circle cx="{sx + 9:.0f}" cy="{sy - 5:.0f}" r="19" fill="{top}" opacity=".9"/>')
    else:
        out.append(f'<circle class="tv-sun" cx="{sx:.0f}" cy="{sy:.0f}" r="{30 + r[5] * 14:.0f}" fill="{sun}"/>')
        out.append("".join(f'<rect x="0" y="{sy + 6 + i * 7:.0f}" width="400" height="2" fill="{bot}" opacity=".55"/>' for i in range(3)))
    # 遠い山から近い山へ
    for j, (base, amp, t) in enumerate([(170, 40, .25), (200, 34, .5), (232, 26, .78)]):
        out.append(f'<path d="{_ridge(r, 6 + j * 3, base + G, amp, H)}" fill="{_mix(bot, near, t)}"/>')
    # 霞
    out.append(f'<rect class="tv-mist" x="-40" y="{214 + G}" width="480" height="10" rx="5" fill="{PAPER}" opacity=".22"/>')
    g = G
    if kind == "torii":
        out.append(f'<path d="M0 {H} V{262 + g} Q200 {250 + g} 400 {262 + g} V{H}Z" fill="{near}"/>')
        out.append(f'<path d="M168 {H} L192 {262 + g} L208 {262 + g} L232 {H}Z" fill="{_mix(near, PAPER, .25)}"/>')
        out.append(_torii(200, 268 + g, 1.25))
        out.append(_cedar(50, 290 + g, 120, _mix(near, INK, .3)) + _cedar(350, 292 + g, 140, _mix(near, INK, .3)))
    elif kind == "seatorii":
        out.append(_water(H, 236 + g, SKY[sky], r))
        out.append(_torii(230, 278 + g, 1.15))
        out.append(f'<g opacity=".35" transform="translate(0 {556 + 2 * g}) scale(1 -1)">{_torii(230, 278 + g, 1.15)}</g>')
        out.append(f'<path d="M0 {H} V{252 + g} Q60 {238 + g} 120 {256 + g} V{H}Z" fill="{near}"/>')
    elif kind == "pagoda":
        out.append(f'<path d="M0 {H} V{270 + g} Q200 {256 + g} 400 {270 + g} V{H}Z" fill="{near}"/>')
        x, y = 250, 272 + g
        c = _mix(near, INK, .25)
        s = f'<rect x="{x - 24}" y="{y - 150}" width="48" height="150" fill="{c}"/>'
        for i in range(3):
            yy = y - 30 - i * 46
            ww = 70 - i * 10
            s += (f'<path d="M{x - ww} {yy} Q{x} {yy - 12} {x + ww} {yy} L{x + ww - 16} {yy - 16} L{x - ww + 16} {yy - 16}Z" fill="{INK}"/>'
                  f'<rect x="{x - ww + 22}" y="{yy + 1}" width="{(ww - 22) * 2}" height="3" fill="{VERM}"/>')
        s += f'<rect x="{x - 2}" y="{y - 222}" width="4" height="62" fill="{INK}"/>' + "".join(f'<rect x="{x - 7}" y="{y - 212 + i * 9}" width="14" height="3" fill="{GOLD}"/>' for i in range(5))
        out.append(s + _cedar(110, 296 + g, 130, c) + _cedar(70, 300 + g, 100, _mix(near, INK, .45)))
    elif kind == "falls":
        c = _mix(near, bot, .28)
        out.append(f'<path d="M120 {H} V{40 + g * .6} Q140 {20 + g * .6} 170 {30 + g * .6} L176 {H}Z" fill="{c}"/>'
                   f'<path d="M232 {H} L238 {34 + g * .6} Q260 {18 + g * .6} 290 {40 + g * .6} V{H}Z" fill="{c}"/>'
                   f'<path d="M0 {H} V{120 + g} L120 {90 + g} V{H}Z M400 {H} V{110 + g} L290 {80 + g} V{H}Z" fill="{_mix(c, INK, .3)}"/>')
        out.append(f'<rect class="tv-fall" x="176" y="{30 + g * .6:.0f}" width="56" height="{H - 30 - g * .6 - 40:.0f}" fill="{PAPER}"/>'
                   + "".join(f'<rect x="{180 + i * 7}" y="{40 + g * .6 + r[i] * 40:.0f}" width="1.6" height="{H * .6:.0f}" fill="{MIST}" opacity=".6"/>' for i in range(7)))
        out.append(f'<ellipse cx="204" cy="{H - 36}" rx="110" ry="20" fill="{PAPER}" opacity=".75"/><rect y="{H - 30}" width="400" height="30" fill="{_mix(SKY[sky][1], INDIGO, .5)}"/>')
        x, y = 340, 176 + g
        out.append(f'<rect x="{x - 9}" y="{y - 70}" width="18" height="70" fill="{INK}"/>' + "".join(
            f'<path d="M{x - 26 + i * 4} {y - 12 - i * 22} L{x + 26 - i * 4} {y - 12 - i * 22} L{x + 18 - i * 4} {y - 22 - i * 22} L{x - 18 + i * 4} {y - 22 - i * 22}Z" fill="{VERM}"/>' for i in range(3)))
    elif kind == "steps":
        out.append(f'<path d="M0 {H} V{240 + g} Q200 {226 + g} 400 {240 + g} V{H}Z" fill="{near}"/>')
        s = ""
        for i in range(9):
            yy = H - 8 - i * 9 - (0 if g == 0 else g * .15)
            ww = 92 - i * 7
            s += f'<rect x="{200 - ww}" y="{yy:.0f}" width="{ww * 2}" height="7" fill="{_mix(PAPER, near, .2 + i * .06)}"/>'
        out.append(s + _torii(200, H - 88 - (0 if g == 0 else g * .15), .62))
        for x, hh in [(40, 190), (92, 150), (310, 160), (366, 200)]:
            out.append(_cedar(x, H, hh, _mix(near, INK, .35)))
    elif kind == "cedar":
        out.append(f'<path d="M0 {H} V{262 + g} Q200 {250 + g} 400 {262 + g} V{H}Z" fill="{near}"/>')
        tx = 200
        out.append(f'<path d="M{tx - 34} {H} C{tx - 26} {200 + g} {tx - 20} {120 + g} {tx - 14} {-10} L{tx + 14} -10 C{tx + 20} {120 + g} {tx + 26} {200 + g} {tx + 36} {H}Z" fill="#4A3226"/>')
        out.append("".join(f'<path d="M{tx - 12 + i * 8} {H} C{tx - 10 + i * 8} {200 + g} {tx - 8 + i * 6} {140 + g} {tx - 6 + i * 5} 0" stroke="{INK}" stroke-opacity=".35" stroke-width="1.4" fill="none"/>' for i in range(4)))
        ry = 210 + g
        out.append(f'<path d="M{tx - 38} {ry} Q{tx} {ry + 16} {tx + 38} {ry}" stroke="{PAPER}" stroke-width="9" fill="none" stroke-linecap="round"/>'
                   f'<path d="M{tx - 38} {ry} Q{tx} {ry + 16} {tx + 38} {ry}" stroke="{GOLD}" stroke-width="2" stroke-dasharray="5 4" fill="none"/>'
                   + "".join(f'<path d="M{tx - 22 + i * 15} {ry + 8} l5 8 l-6 2 l6 9 l-6 2 l5 8" stroke="{PAPER}" stroke-width="3" fill="none"/>' for i in range(4)))
        out.append(_cedar(60, H, 210, _mix(near, INK, .25)) + _cedar(340, H, 230, _mix(near, INK, .25)))
    elif kind == "meoto":
        out.append(_water(H, 240 + g, SKY[sky], r))
        c = _mix(near, INK, .2)
        out.append(f'<path d="M110 {286 + g} Q112 {222 + g} 150 {206 + g} Q186 {214 + g} 192 {286 + g}Z" fill="{c}"/>'
                   f'<path d="M236 {288 + g} Q238 {248 + g} 262 {240 + g} Q286 {246 + g} 292 {288 + g}Z" fill="{c}"/>'
                   f'<path d="M168 {222 + g} Q215 {250 + g} 264 {246 + g}" stroke="{PAPER}" stroke-width="7" fill="none"/>'
                   f'<path d="M168 {222 + g} Q215 {250 + g} 264 {246 + g}" stroke="{GOLD}" stroke-width="2" stroke-dasharray="4 4" fill="none"/>'
                   + _torii(150, 208 + g, .3, VERM, INK))
    elif kind == "fuji":
        c = _mix(near, INDIGO, .15)
        out.append(f'<path d="M20 {250 + g} L170 {96 + g} Q200 {84 + g} 230 {96 + g} L380 {250 + g}Z" fill="{c}"/>'
                   f'<path d="M140 {128 + g} L170 {96 + g} Q200 {84 + g} 230 {96 + g} L262 {130 + g} L244 {124 + g} L228 {140 + g} L210 {122 + g} L194 {142 + g} L178 {120 + g} L160 {136 + g}Z" fill="{PAPER}"/>')
        out.append(_water(H, 250 + g, SKY[sky], r))
        out.append(_torii(330, 282 + g, .55) + f'<path d="M0 {H} V{270 + g} Q50 {260 + g} 110 {276 + g} V{H}Z" fill="{near}"/>' + _cedar(46, 284 + g, 90, _mix(near, INK, .3)))
    elif kind == "lanterns":
        out.append(f'<path d="M0 {H} V{250 + g} Q200 {238 + g} 400 {250 + g} V{H}Z" fill="{near}"/>')
        out.append(f'<path d="M150 {H} L196 {250 + g} L204 {250 + g} L250 {H}Z" fill="{_mix(near, PAPER, .3)}"/>')
        for x, hh in [(30, 260), (80, 230), (330, 240), (380, 270), (130, 160), (270, 170)]:
            out.append(f'<rect x="{x - hh * .03:.0f}" y="0" width="{hh * .06:.0f}" height="{H}" fill="{_mix(near, INK, .4)}"/>')
        for i in range(6):
            for side in (-1, 1):
                t = i / 6
                x = 200 + side * (30 + (1 - t) ** 1.4 * 130)
                y = H - 4 - (1 - (1 - t) ** 1.3) * (H - 256 - g)
                sc = 1.25 - t * .95
                c = _mix(PAPER2, near, t * .7)
                out.append(f'<g transform="translate({x:.0f} {y:.0f}) scale({sc:.2f})"><rect x="-6" y="-46" width="12" height="46" fill="{c}"/><rect x="-14" y="-60" width="28" height="16" fill="{c}"/>'
                           f'<rect x="-8" y="-56" width="16" height="8" fill="{GOLD}" class="tv-lamp"/><path d="M-20 -60 L0 -76 L20 -60Z" fill="{c}"/></g>')
    elif kind == "bridge":
        out.append(_water(H, 250 + g, SKY[sky], r))
        out.append(f'<path d="M0 {H} V{252 + g} Q40 {244 + g} 70 {256 + g} V{H}Z M400 {H} V{250 + g} Q360 {242 + g} 330 {256 + g} V{H}Z" fill="{near}"/>')
        out.append(f'<path d="M40 {258 + g} Q200 {212 + g} 360 {258 + g}" stroke="#6B4A33" stroke-width="10" fill="none"/>'
                   f'<path d="M40 {240 + g} Q200 {194 + g} 360 {240 + g}" stroke="#6B4A33" stroke-width="3" fill="none"/>'
                   + "".join(f'<rect x="{x}" y="{(240 + g) - 46 * math.sin(math.pi * (x - 40) / 320):.0f}" width="3" height="20" fill="#6B4A33"/>' for x in range(60, 360, 22))
                   + "".join(f'<rect x="{x}" y="{(258 + g) - 46 * math.sin(math.pi * (x - 40) / 320):.0f}" width="5" height="{H}" fill="#4A3226"/>' for x in (110, 200, 290)))
        out.append(_torii(58, 258 + g, .55) + _torii(342, 258 + g, .55))
    elif kind == "shimenawa":
        out.append(f'<path d="M0 {H} V{262 + g} H400 V{H}Z" fill="{near}"/>')
        c = _mix(near, INK, .25)
        out.append(f'<path d="M60 {150 + g} L200 {70 + g} L340 {150 + g} L326 {156 + g} L200 {86 + g} L74 {156 + g}Z" fill="{INK}"/>'
                   f'<rect x="92" y="{150 + g}" width="216" height="112" fill="{c}"/>'
                   + "".join(f'<rect x="{x}" y="{150 + g}" width="8" height="112" fill="{_mix(c, INK, .4)}"/>' for x in (92, 160, 232, 300)))
        ry = 172 + g
        out.append(f'<path d="M70 {ry} Q200 {ry + 46} 330 {ry} Q200 {ry + 74} 70 {ry}Z" fill="#D8C08A"/>'
                   + "".join(f'<path d="M{80 + i * 25} {ry + 4 + 20 * math.sin(math.pi * i / 10)} q10 14 22 18" stroke="#8C6E38" stroke-width="2" fill="none"/>' for i in range(10))
                   + "".join(f'<path d="M{150 + i * 33} {ry + 40} l4 12 l-5 1 l5 12 l-5 1 l4 12" stroke="{PAPER}" stroke-width="3" fill="none"/>' for i in range(4)))
        out.append(_cedar(40, H, 200, _mix(near, INK, .4)) + _cedar(364, H, 190, _mix(near, INK, .4)))
    elif kind == "sanmon":
        out.append(f'<path d="M0 {H} V{266 + g} H400 V{H}Z" fill="{near}"/>')
        c = _mix(near, INK, .15)
        y = 266 + g
        out.append(f'<rect x="110" y="{y - 70}" width="180" height="70" fill="{c}"/><rect x="176" y="{y - 60}" width="48" height="60" fill="{_mix(bot, PAPER, .4)}"/>'
                   f'<path d="M80 {y - 70} Q200 {y - 82} 320 {y - 70} L296 {y - 92} L104 {y - 92}Z" fill="{INK}"/>'
                   f'<rect x="130" y="{y - 130}" width="140" height="40" fill="{c}"/>'
                   f'<path d="M92 {y - 130} Q200 {y - 144} 308 {y - 130} L280 {y - 160} L120 {y - 160}Z" fill="{INK}"/>'
                   f'<rect x="124" y="{y - 126}" width="152" height="4" fill="{VERM}"/>'
                   + "".join(f'<rect x="{x}" y="{y - 70}" width="6" height="70" fill="{VERM}"/>' for x in (118, 160, 234, 276)))
        out.append(_cedar(50, H, 170, _mix(near, INK, .35)) + _cedar(352, H, 180, _mix(near, INK, .35)))
    out.append(f'<rect width="400" height="{H}" filter="url(#{gid}n)"/>')
    return (f'<svg viewBox="0 0 400 {H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-hidden="true" preserveAspectRatio="{fit}">' + "".join(out) + "</svg>")


def seal(word, size=74, rot=-6):
    """朱色の旅の印(御朱印ふう)。word は2〜4文字、縦書き。"""
    w = str(word)[:4] or "旅"
    n = len(w)
    fs = 26 if n <= 2 else 20
    gap = fs * 1.05
    y0 = 50 - gap * (n - 1) / 2 + fs * .36
    chars = "".join(f'<text x="50" y="{y0 + i * gap:.1f}" text-anchor="middle" font-size="{fs}">{esc(ch)}</text>' for i, ch in enumerate(w))
    return (f'<svg class="tv-seal" viewBox="0 0 100 100" width="{size}" height="{size}" aria-hidden="true" style="--r:{rot}deg">'
            f'<rect x="6" y="6" width="88" height="88" rx="10" fill="none" stroke="{VERM}" stroke-width="5"/>'
            f'<rect x="14" y="14" width="72" height="72" rx="4" fill="{VERM}"/>'
            f'<g fill="{PAPER}" font-family="\'Zen Old Mincho\',\'Shippori Mincho B1\',serif" font-weight="900">{chars}</g></svg>')


def mark(size=26):
    """ロゴの印: 朱の円に鳥居。"""
    return (f'<svg class="tv-mark" viewBox="0 0 32 32" width="{size}" height="{size}" aria-hidden="true"><circle cx="16" cy="16" r="15" fill="{VERM}"/>'
            f'<path d="M6 10.5 Q16 9 26 10.5 L26.6 8 Q16 6.6 5.4 8Z" fill="{PAPER}"/><rect x="8" y="13" width="16" height="2" fill="{PAPER}"/>'
            f'<path d="M10.4 10 L9.6 25 H11.8 L12.4 10Z M21.6 10 L22.4 25 H20.2 L19.6 10Z" fill="{PAPER}"/></svg>')


# ---------- 記事を読む ----------
def load(root):
    posts = []
    d = os.path.join(root, "content", "travel")
    if not os.path.isdir(d):
        return posts
    for fn in sorted(os.listdir(d)):
        if not fn.endswith(".md"):
            continue
        raw = open(os.path.join(d, fn), encoding="utf-8").read()
        m = re.match(r"^---\n(.*?)\n---\n(.*)$", raw, re.S)
        if not m:
            raise SystemExit(f"travel: front matter がありません: {fn}")
        meta = yaml.safe_load(m.group(1)) or {}
        for k in ("title", "date", "description", "area", "pref", "place", "kind"):
            if not meta.get(k):
                raise SystemExit(f"travel/{fn}: {k} がありません")
        if meta.get("draft"):
            continue
        if meta["area"] not in AREAS:
            raise SystemExit(f"travel/{fn}: area は {', '.join(AREAS)} のどれかにしてください")
        if meta["kind"] not in KINDS:
            raise SystemExit(f"travel/{fn}: kind は {', '.join(KINDS)} のどれかにしてください")
        meta["title"] = re.sub(r"\s*[|｜]\s*", "|", str(meta["title"]))
        meta["slug"] = meta.get("slug") or fn[11:-3]
        meta["date"] = str(meta["date"])
        meta["scene"] = meta.get("scene") if meta.get("scene") in SCENES else KIND_SCENE[meta["kind"]]
        meta["sky"] = meta.get("sky") if meta.get("sky") in SKIES else None
        meta["sources"] = meta.get("sources") or []
        meta["info"] = meta.get("info") or []
        meta["cover"] = str(meta.get("cover") or meta["place"][:2])
        src = re.sub(r"(?m)^\*\*([^*\n]+)\*\*[ \t]*$", r"### \1", m.group(2))
        src = re.sub(r"(?m)^(?!\s*(?:[-*+] |\d+\. |\|))(.+)\n(?=[-*] )", r"\1\n\n", src)
        body = markdown.markdown(src, extensions=["extra", "toc", "sane_lists"])
        text = re.sub(r"<[^>]+>", "", body)
        meta["_min"] = max(1, round(len(re.sub(r"\s", "", text)) / 500))
        meta["_toc"] = [(i, re.sub(r"<[^>]+>", "", t)) for i, t in re.findall(r'<h2 id="([^"]+)">(.*?)</h2>', body)]
        n = [0]

        def num(mm):
            n[0] += 1
            return f'<h2 id="{mm.group(1)}"><span class="h-no">{n[0]:02d}</span><span>{mm.group(2)}</span></h2>'
        body = re.sub(r'<h2 id="([^"]+)">(.*?)</h2>', num, body)
        body = re.sub(r"<table>", '<div class="tbl"><table>', body).replace("</table>", "</table></div>")
        meta["_html"] = body
        meta["_pref"] = PREFS.index(meta["pref"]) if meta["pref"] in PREFS else 99
        posts.append(meta)
    posts.sort(key=lambda p: (p["date"], p["slug"]), reverse=True)
    return posts


def product(prod, i, aff):
    """旅の持ちもの(商品の紹介)。SITE["aff"] の ID でアフィリエイトリンクにする。PR 表示つき。"""
    kw = quote(prod.get("keyword") or prod["name"])
    amazon = f"https://www.amazon.co.jp/s?k={kw}" + (f"&tag={quote(aff['amazon_tag'])}" if aff.get("amazon_tag") else "")
    rs = f"https://search.rakuten.co.jp/search/mall/{kw}/"
    rakuten = f"https://hb.afl.rakuten.co.jp/hgc/{aff['rakuten_id']}/?pc={quote(rs, safe='')}&m={quote(rs, safe='')}" if aff.get("rakuten_id") else rs
    ys = f"https://shopping.yahoo.co.jp/search?p={kw}"
    yahoo = (f"https://ck.jp.ap.valuecommerce.com/servlet/referral?sid={aff['vc_sid']}&pid={aff['vc_pid']}&vc_url={quote(ys, safe='')}"
             if aff.get("vc_sid") and aff.get("vc_pid") else ys)
    rel = 'rel="sponsored nofollow noopener" target="_blank"'
    return (f'<aside class="tv-prod" aria-label="旅の持ちもの(商品の紹介)"><p class="tv-prod-k"><span class="tv-prod-pr">PR</span>Travel kit {i + 1:02d}</p>'
            f'<p class="tv-prod-name">{esc(prod["name"])}</p>' + (f'<p class="tv-prod-note">{esc(prod["note"])}</p>' if prod.get("note") else "") +
            f'<p class="tv-prod-btns"><a href="{esc(amazon)}" {rel}>Amazon</a><a href="{esc(rakuten)}" {rel}>楽天市場</a><a href="{esc(yahoo)}" {rel}>Yahoo!ショッピング</a></p></aside>')


def place_products(p, aff):
    """本文の {{product N}} を商品の枠に置きかえる。目印のない商品は、最後の見出し(まとめ)の前に入れる。"""
    prods = p.get("products") or []
    body, used = p["_html"], set()

    def sub(m):
        n = int(m.group(1))
        if n >= len(prods):
            return ""
        used.add(n)
        return product(prods[n], n, aff)
    body = re.sub(r"<p>\s*\{\{\s*product\s+(\d+)\s*\}\}\s*</p>", sub, body)
    rest = "".join(product(prods[n], n, aff) for n in range(len(prods)) if n not in used)
    if rest:
        k = body.rfind("<h2")
        body = body[:k] + rest + body[k:] if k > 0 else body + rest
    return body


def fmt_date(d):
    y, m, dd = d.split("-")
    return f"{int(y)}.{int(m):02d}.{int(dd):02d}"


def split_title(t):
    """「場所の名前|説明」を (大きい行, 小さい行) に分ける。"""
    a, _, b = t.partition("|")
    return (a, b) if b else (t, "")


# ---------- ページの枠 ----------
SCRIPT = """<script>
{const D=document,de=D.documentElement;de.classList.add('js');const rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const els=D.querySelectorAll('.rv');els.forEach(e=>{if(e.getBoundingClientRect().top<innerHeight*.96)e.classList.add('in')});
if('IntersectionObserver' in window&&!rm){const io=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}},{rootMargin:'0px 0px -6% 0px'});els.forEach(e=>io.observe(e))}else els.forEach(e=>e.classList.add('in'));
const hd=D.querySelector('.tv-head'),bar=D.querySelector('.tv-bar i'),art=D.querySelector('.tv-body'),toc=[...D.querySelectorAll('.tv-toc a')],hs=[...D.querySelectorAll('.tv-body h2[id]')],par=[...D.querySelectorAll('[data-par]')];
function sc(){const y=scrollY;hd.classList.toggle('on',y>10);
 if(bar&&art){const r=art.getBoundingClientRect(),p=Math.min(1,Math.max(0,(innerHeight*.4-r.top)/r.height));bar.style.transform='scaleX('+p.toFixed(4)+')'}
 if(toc.length){let k=-1;hs.forEach((h,i)=>{if(h.getBoundingClientRect().top<innerHeight*.3)k=i});toc.forEach((a,i)=>a.classList.toggle('cur',i===k))}
 if(!rm)par.forEach(e=>{e.style.transform='translateY('+(y*+e.dataset.par).toFixed(1)+'px)'})}
addEventListener('scroll',sc,{passive:true});sc();
const mb=D.querySelector('.tv-menu-btn'),nv=D.getElementById('tv-nav');if(mb){mb.onclick=()=>{const o=mb.getAttribute('aria-expanded')!=='true';mb.setAttribute('aria-expanded',o);de.classList.toggle('tv-open',o)};
 nv.addEventListener('click',e=>{if(e.target.closest('a')){mb.setAttribute('aria-expanded','false');de.classList.remove('tv-open')}});
 D.addEventListener('keydown',e=>{if(e.key==='Escape'&&de.classList.contains('tv-open')){mb.setAttribute('aria-expanded','false');de.classList.remove('tv-open');mb.focus()}})}
}
</script>"""


class Site:
    def __init__(self, root, site, apps, css_v, posts):
        self.root, self.site, self.apps, self.css_v, self.posts = root, site, apps, css_v, posts
        self.used_areas = [k for k in AREAS if any(p["area"] == k for p in posts)]

    def head_nav(self, cur=""):
        links = "".join(f'<a href="{BASE}area/{k}/"' + (' aria-current="page"' if cur == k else "") + f'><i style="background:{AREAS[k][2]}"></i>{AREAS[k][1]}</a>' for k in self.used_areas)
        return f"""<header class="tv-head"><div class="tv-w tv-head-in">
  <a class="tv-logo" href="{BASE}" aria-label="{NAME} トップへ">{mark(26)}<span class="tv-logo-m">Myon</span><span class="tv-logo-n">Travel</span></a>
  <nav class="tv-nav" id="tv-nav" aria-label="Myon Travel のメニュー"><a href="{BASE}#line">聖地線</a><a href="{BASE}#stories">旅の記事</a>{links}<a href="{BASE}#manner">旅の心得</a><a class="tv-nav-myon" href="/">Myon トップへ <span aria-hidden="true">↗</span></a></nav>
  <button type="button" class="tv-menu-btn" aria-expanded="false" aria-controls="tv-nav"><span aria-hidden="true"><i></i><i></i></span>Menu</button>
</div><div class="tv-bar" aria-hidden="true"><i></i></div></header>"""

    def foot(self):
        areas = "".join(f'<li><a href="{BASE}area/{k}/">{AREAS[k][1]} <em>{AREAS[k][0]}</em></a></li>' for k in self.used_areas)
        return f"""<footer class="tv-foot"><div class="tv-w">
  <div class="tv-foot-grid">
    <div class="tv-foot-about">
      <a class="tv-logo" href="{BASE}">{mark(30)}<span class="tv-logo-m">Myon</span><span class="tv-logo-n">Travel</span></a>
      <p>{esc(TAG)}</p>
      <p class="tv-small">Myon Travel は、ふしぎの知識マガジン <a href="/">Myon ミュオン</a> の中の一角です。紹介する寺社や聖地の信仰・言い伝えは、その場所で語り継がれてきたものとして書いており、ご利益や効果を約束するものではありません。参拝時間や交通は変わることがあるので、お出かけの前に各公式サイトでお確かめください。</p>
    </div>
    <div><p class="tv-foot-h">Areas</p><ul>{areas}</ul></div>
    <div><p class="tv-foot-h">Myon</p><ul><li><a href="/">Myon トップ</a></li><li><a href="/apps/">{len(self.apps)}の無料アプリ</a></li><li><a href="/natural/">Myon Natural</a></li><li><a href="/follow/">新着を受け取る</a></li><li><a href="/privacy/">プライバシーポリシー</a></li><li><a href="{BASE}feed.xml">RSS(Travel)</a></li></ul></div>
  </div>
  <p class="tv-foot-word" aria-hidden="true">Travel</p>
  <p class="tv-copy">&copy; {datetime.now(JST).year} Myon ミュオン — walk slowly, bow gently.</p>
</div></footer>"""

    def page(self, title, body, desc, path, cur="", og_type="website", ld=None):
        full = f"{title}｜{NAME}" if title != NAME else f"{NAME}｜聖地とスピリチュアルな旅の手帖"
        url = self.site["url"] + path
        lds = "".join(f'<script type="application/ld+json">{json.dumps(x, ensure_ascii=False)}</script>\n' for x in (ld or []))
        fonts = "https://fonts.googleapis.com/css2?family=Marcellus&family=Zen+Old+Mincho:wght@500;700;900&display=swap"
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
<meta name="theme-color" content="{INDIGO}">
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="icon" href="/img/travel-favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="alternate" type="application/rss+xml" title="{NAME}" href="{BASE}feed.xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="preload" as="style" href="{fonts}" onload="this.onload=null;this.rel='stylesheet'">
<noscript><link href="{fonts}" rel="stylesheet"></noscript>
<link rel="stylesheet" href="/assets/travel.css?v={self.css_v}">
{lds}</head>
<body class="tv">
<a class="tv-skip" href="#tv-main">本文へ移動</a>
{self.head_nav(cur)}
<main id="tv-main">
{body}
</main>
{self.foot()}
{SCRIPT}
</body>
</html>
"""

    # ---------- 部品 ----------
    def chip(self, p):
        a = AREAS[p["area"]]
        return f'<span class="tv-chip"><i style="background:{a[2]}"></i>{esc(p["pref"])}<b>{KINDS[p["kind"]]}</b></span>'

    def card(self, p, big=False, i=0):
        head, sub = split_title(p["title"])
        return (f'<article class="tv-card{" big" if big else ""} rv" style="--d:{(i % 3) * 0.08:.2f}s"><a href="{BASE}{esc(p["slug"])}/">'
                f'<span class="tv-card-art">{scene(p["scene"], p["slug"], H=420 if big else 300, sky=p["sky"], fit="xMidYMax slice")}{seal(p["cover"], 64 if big else 50, rot=-4 - (i % 3) * 3)}</span>'
                f'<span class="tv-stub"><span class="tv-stub-top">{self.chip(p)}<time datetime="{p["date"]}">{fmt_date(p["date"])}</time></span>'
                f'<span class="tv-card-place">{esc(p["place"])}</span>'
                f'<span class="tv-card-t">{esc(head)}' + (f'<small>{esc(sub)}</small>' if sub else "") + '</span>'
                + (f'<span class="tv-card-d">{esc(p["description"])}</span>' if big else "") +
                f'<span class="tv-card-more">旅の記事を読む <span aria-hidden="true">→</span></span></span></a></article>')

    def line(self, posts):
        """聖地線: 記事を北から南(都道府県の順)へ並べた路線図。"""
        st = sorted(posts, key=lambda p: (p["_pref"], p["place"]))
        items = ""
        for i, p in enumerate(st):
            a = AREAS[p["area"]]
            items += (f'<li class="rv" style="--d:{i * 0.08:.2f}s;--c:{a[2]}"><a href="{BASE}{esc(p["slug"])}/">'
                      f'<span class="tv-st-no">{i + 1:02d}</span><span class="tv-st-dot" aria-hidden="true"></span>'
                      f'<span class="tv-st-n">{esc(p["place"])}</span><span class="tv-st-p">{esc(p["pref"])} ・ {KINDS[p["kind"]]}</span></a></li>')
        return (f'<section class="tv-sec tv-line" id="line"><div class="tv-w">'
                f'<div class="tv-sec-h rv"><p class="tv-k">Pilgrim line</p><h2>聖地線 路線図</h2><p>北から南へ、{len(st)}つの駅。気になる駅で降りてください。</p></div>'
                f'<ol class="tv-route" style="--n:{max(1, len(st))}">{items}</ol>'
                f'<p class="tv-line-note">駅はこれから少しずつ増えていきます。</p></div></section>')

    def manners(self):
        items = [("壱", "ご利益を、言い切らない", "信仰や言い伝えは、その土地で大切にされてきたものとして紹介します。「願いが叶う」とは書きません。"),
                 ("弐", "公式の情報で、確かめる", "参拝時間・料金・行事の日付は、寺社や自治体の公式の情報で確かめて書き、記事の最後に資料を載せています。"),
                 ("参", "祈りの場と、土地に配慮する", "そこは今も祈りが続く場所で、暮らしの場です。撮影や服装、静けさの決まりも、あわせてお伝えします。")]
        li = "".join(f'<li class="rv" style="--d:{k * 0.1:.1f}s"><span class="tv-mn-no">{n}</span><h3>{esc(t)}</h3><p>{esc(d)}</p></li>' for k, (n, t, d) in enumerate(items))
        return (f'<section class="tv-sec tv-manner" id="manner"><div class="tv-w"><div class="tv-sec-h rv"><p class="tv-k">Our manner</p><h2>旅の心得</h2>'
                f'<p>Myon Travel が記事を書くときの、三つの約束です。</p></div><ol class="tv-mn">{li}</ol></div></section>')

    def near_apps(self):
        items = ""
        for k in NEAR_APPS:
            a = self.apps.get(k)
            if not a:
                continue
            items += f'<li><a href="{esc(a["url"])}"><span class="tv-app-en">{esc(a.get("en", ""))}</span><span class="tv-app-n">{esc(a["name"])}</span><span class="tv-app-go" aria-hidden="true">↗</span></a></li>'
        return (f'<section class="tv-sec tv-apps"><div class="tv-w tv-apps-grid"><div class="tv-sec-h rv"><p class="tv-k">From Myon</p><h2>旅の前に、地図と図鑑を</h2>'
                f'<p>神社や聖地の地図、お守りや神さまの図鑑。Myon の無料アプリで、旅の下調べを。</p></div><ul class="tv-app-list rv">{items}</ul></div></section>')

    # ---------- ページ ----------
    def index(self, posts):
        first, rest = (posts[0], posts[1:]) if posts else (None, [])
        if first:
            latest = (f'<div class="tv-lead-story">{self.card(first, big=True)}</div>'
                      + (f'<div class="tv-grid">{"".join(self.card(p, i=i) for i, p in enumerate(rest))}</div>' if rest else ""))
        else:
            latest = '<p class="tv-empty">最初の旅の記事を準備中です。</p>'
        area_cards = ""
        for i, (k, v) in enumerate(AREAS.items()):
            ps = [p for p in posts if p["area"] == k]
            names = "、".join(dict.fromkeys(p["place"] for p in ps)) or "これから"
            inner = (f'<span class="tv-ar-en">{v[0]}</span><span class="tv-ar-ja">{v[1]}</span>'
                     f'<span class="tv-ar-n">{len(ps)}<small>本</small></span><span class="tv-ar-pl">{esc(names)}</span>')
            area_cards += (f'<a class="tv-ar rv" style="--d:{i * 0.06:.2f}s;--c:{v[2]}" href="{BASE}area/{k}/">{inner}</a>' if ps else
                           f'<span class="tv-ar off rv" style="--d:{i * 0.06:.2f}s;--c:{v[2]}">{inner}</span>')
        body = f"""<section class="tv-hero">
  <div class="tv-w tv-hero-in">
    <div class="tv-hero-text">
      <p class="tv-k tv-hero-k"><span>No.01</span> Pilgrimage &amp; Sacred places</p>
      <h1>{''.join(f'<span class="tv-l" style="--d:{i * 0.14:.2f}s"><span>{esc(x)}</span></span>' for i, x in enumerate(CATCH))}</h1>
      <p class="tv-hero-p">神社やお寺、巡礼の道。祈りが続いてきた場所を、作法と事実をたよりに歩く旅の手帖です。参拝の順路やマナー、季節の行事を、公式の情報で確かめてお届けします。</p>
      <p class="tv-hero-cta"><a class="tv-btn" href="#line">路線図をひらく <span aria-hidden="true">↓</span></a><a class="tv-link" href="#manner">旅の心得</a></p>
    </div>
    <div class="tv-hero-vis" aria-hidden="true">
    <figure class="tv-poster"><div class="tv-poster-art" data-par=".06">{scene("seatorii", "myon-travel-hero", H=520, sky="dawn", fit="xMidYMax slice")}</div>
      <figcaption><span>SACRED JAPAN</span><span>祈りの地へ</span></figcaption></figure>
    <div class="tv-ticket tv-hero-ticket">
      <p class="tv-tk-k">MYON TRAVEL — 乗車券</p>
      <p class="tv-tk-route"><span>日常</span><i>→</i><span>聖地</span></p>
      <p class="tv-tk-row"><span>経由</span>鳥居・参道・石段</p>
      <p class="tv-tk-row"><span>有効</span>心が静まるまで</p>
      <p class="tv-tk-no">No. {len(posts):04d} ・ {datetime.now(JST).strftime('%Y.%m')}</p>
      {seal("旅", 70, rot=8)}
    </div>
    </div>
  </div>
  <p class="tv-vert" aria-hidden="true">祈りの地をめぐる旅の手帖</p>
</section>

<div class="tv-marq" aria-hidden="true"><div class="tv-marq-in"><span>鳥居 ・ 参道 ・ 手水 ・ 二拝二拍手一拝 ・ 御朱印 ・ 宿坊 ・ 巡礼 ・ 古道 ・ 杉木立 ・ 神在月 ・ 遷宮 ・ </span><span>鳥居 ・ 参道 ・ 手水 ・ 二拝二拍手一拝 ・ 御朱印 ・ 宿坊 ・ 巡礼 ・ 古道 ・ 杉木立 ・ 神在月 ・ 遷宮 ・ </span></div></div>

{self.line(posts)}

<section class="tv-sec" id="stories"><div class="tv-w">
  <div class="tv-sec-h rv"><p class="tv-k">Journeys</p><h2>旅の記事</h2><p>{len(posts)}本。新しい順に並んでいます。</p></div>
  {latest}
</div></section>

<section class="tv-sec tv-areas"><div class="tv-w">
  <div class="tv-sec-h rv"><p class="tv-k">Areas</p><h2>地方から探す</h2></div>
  <div class="tv-ar-grid">{area_cards}</div>
</div></section>

{self.manners()}
{self.near_apps()}"""
        ld = [{"@context": "https://schema.org", "@type": "CollectionPage", "name": NAME, "url": self.site["url"] + BASE, "description": TAG,
               "isPartOf": {"@type": "WebSite", "name": self.site["name"], "url": self.site["url"] + "/"}},
              {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
                  {"@type": "ListItem", "position": 1, "name": self.site["name"], "item": self.site["url"] + "/"},
                  {"@type": "ListItem", "position": 2, "name": NAME, "item": self.site["url"] + BASE}]}]
        places = "、".join(dict.fromkeys(p["place"] for p in posts[:4]))
        return self.page(NAME, body, f"聖地とスピリチュアルな旅の手帖。{places}など、神社やお寺、巡礼の道の歩き方と参拝の作法、季節の行事を、公式の情報で確かめて紹介します。", BASE, ld=ld)

    def area(self, k, posts):
        v = AREAS[k]
        ps = [p for p in posts if p["area"] == k]
        grid = (f'<div class="tv-sec-h"><p class="tv-k">Journeys</p><h2>{v[1]}の旅</h2><p>{len(ps)}本。{"新しい順に並んでいます。" if len(ps) > 1 else "これから少しずつ増えていきます。"}</p></div>'
                f'<div class="tv-lead-story">{self.card(ps[0], big=True)}</div>'
                + (f'<div class="tv-grid">{"".join(self.card(p, i=i) for i, p in enumerate(ps[1:]))}</div>' if ps[1:] else ""))
        others = "".join(f'<a href="{BASE}area/{kk}/"><i style="background:{AREAS[kk][2]}"></i>{AREAS[kk][1]}</a>' for kk in self.used_areas if kk != k)
        prefs = "・".join(dict.fromkeys(p["pref"] for p in sorted(ps, key=lambda p: p["_pref"])))
        sc = next((s for s in ["pagoda", "fuji", "bridge", "lanterns", "torii", "meoto"] if s not in {p["scene"] for p in ps}), "torii")
        body = f"""<section class="tv-page-h" style="--c:{v[2]}"><div class="tv-w tv-page-h-in">
  <figure class="tv-poster tv-area-poster" aria-hidden="true"><div class="tv-poster-art">{scene(sc, "area-" + k, H=300, fit="xMidYMax slice")}</div><figcaption><span>{v[0].upper()}</span><span>{v[1]}</span></figcaption></figure>
  <div class="tv-page-h-t"><p class="tv-crumb"><a href="{BASE}">{NAME}</a> / 地方</p><p class="tv-k">{v[0]}</p><h1>{v[1]}</h1><p class="tv-page-lead">{esc(prefs)}の聖地をめぐる旅。</p>
  {f'<p class="tv-other">ほかの地方 {others}</p>' if others else ''}</div>
</div></section>
<section class="tv-sec"><div class="tv-w">{grid}</div></section>"""
        ld = [{"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": self.site["name"], "item": self.site["url"] + "/"},
            {"@type": "ListItem", "position": 2, "name": NAME, "item": self.site["url"] + BASE},
            {"@type": "ListItem", "position": 3, "name": v[1], "item": f"{self.site['url']}{BASE}area/{k}/"}]}]
        return self.page(f"{v[1]}の聖地と旅", body, f"{NAME}の「{v[1]}」の記事一覧。{prefs}の神社やお寺、巡礼の道の歩き方と参拝の作法を紹介します。", f"{BASE}area/{k}/", cur=k, ld=ld)

    def post(self, p, posts):
        a = AREAS[p["area"]]
        head, sub = split_title(p["title"])
        toc = "".join(f'<li><a href="#{esc(i)}"><span>{n + 1:02d}</span>{esc(t)}</a></li>' for n, (i, t) in enumerate(p["_toc"]))
        srcs = "".join(f'<li><a href="{esc(s["url"])}" rel="noopener" target="_blank">{esc(s["name"])}</a></li>' for s in p["sources"] if s.get("url"))
        info = "".join(f'<div class="tv-tk-r"><dt>{esc(x.get("k", ""))}</dt><dd>{esc(x.get("v", ""))}</dd></div>' for x in p["info"] if x.get("k"))
        same = [q for q in posts if q is not p and q["area"] == p["area"]]
        rel = (same + [q for q in posts if q is not p and q not in same])[:3]
        rel_html = f'<div class="tv-grid">{"".join(self.card(q, i=i) for i, q in enumerate(rel))}</div>' if rel else ""
        path = f"{BASE}{p['slug']}/"
        body_html = place_products(p, self.site.get("aff") or {})
        pr_note = '<div class="tv-prnote">この記事には、商品の紹介(PR・アフィリエイト広告)が含まれます。</div>' if p.get("products") else ""
        ticket = (f'<aside class="tv-ticket tv-post-ticket" aria-label="旅のきっぷ(基本の情報)"><p class="tv-tk-k">旅のきっぷ — {esc(p["place"])}</p>'
                  f'<dl>{info}</dl><p class="tv-tk-note">記事の公開時に公式の情報で確かめた内容です。変わることがあるので、お出かけ前に公式サイトでご確認ください。</p></aside>') if info else ""
        body = f"""<article class="tv-post">
<header class="tv-post-h" style="--c:{a[2]}">
 <div class="tv-w tv-post-h-grid">
 <figure class="tv-poster tv-post-poster" aria-hidden="true"><div class="tv-poster-art">{scene(p['scene'], p['slug'], H=520, sky=p['sky'], fit="xMidYMax slice")}</div>
  <figcaption><span>{esc(a[0]).upper()}</span><span>{esc(p['place'] if len(p['place']) <= 8 else p['cover'])}</span></figcaption></figure>
 <div class="tv-post-h-in">
  <p class="tv-crumb"><a href="{BASE}">{NAME}</a> / <a href="{BASE}area/{p['area']}/">{a[1]}</a> / {esc(p['pref'])}</p>
  <div class="tv-post-place"><p class="tv-k">{esc(a[0])} — {esc(p['pref'])}</p>{seal(p['cover'], 84, rot=-7)}</div>
  <h1><span class="tv-h1-main">{esc(head)}</span>{f'<span class="tv-h1-sub">{esc(sub)}</span>' if sub else ''}</h1>
  {f'<p class="tv-post-lead">{esc(p["lead"])}</p>' if p.get("lead") else ''}
  <p class="tv-post-meta"><time datetime="{p['date']}">{fmt_date(p['date'])}</time><span>{KINDS[p['kind']]}</span><span>約{p['_min']}分で読めます</span><span>{esc(self.site['author'])}</span></p>
 </div>
 </div>
</header>
<div class="tv-w tv-post-grid">
  <aside class="tv-side"><nav class="tv-toc" aria-label="この記事の目次"><p class="tv-k">Contents</p><ol>{toc}</ol></nav></aside>
  <div class="tv-body">
{pr_note}
{ticket}
{body_html}
    <aside class="tv-note"><p class="tv-k">Note</p><p>寺社の信仰や言い伝えは、その場所で語り継がれてきたものとして紹介しています。ご利益や効果を約束するものではありません。参拝時間・料金・交通・行事の日程は変わることがあるため、お出かけの前に各公式サイトでご確認ください。</p></aside>
    {f'<section class="tv-src"><h2 class="tv-src-h">この記事で確かめた資料</h2><ul>{srcs}</ul></section>' if srcs else ''}
  </div>
</div>
</article>
<section class="tv-sec tv-rel"><div class="tv-w"><div class="tv-sec-h"><p class="tv-k">Next stop</p><h2>次の駅へ</h2></div>{rel_html}<p class="tv-back"><a class="tv-btn" href="{BASE}">{NAME} のトップへ</a></p></div></section>
{self.near_apps()}"""
        ld = [{"@context": "https://schema.org", "@type": "BlogPosting", "headline": p["title"], "description": p["description"],
               "datePublished": p["date"], "dateModified": str(p.get("updated") or p["date"]), "inLanguage": "ja",
               "mainEntityOfPage": self.site["url"] + path, "author": {"@type": "Organization", "name": self.site["author"]},
               "publisher": {"@type": "Organization", "name": self.site["name"], "url": self.site["url"] + "/"},
               "about": {"@type": "Place", "name": p["place"], "address": {"@type": "PostalAddress", "addressRegion": p["pref"], "addressCountry": "JP"}},
               "isPartOf": {"@type": "CollectionPage", "name": NAME, "url": self.site["url"] + BASE}},
              {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
                  {"@type": "ListItem", "position": 1, "name": self.site["name"], "item": self.site["url"] + "/"},
                  {"@type": "ListItem", "position": 2, "name": NAME, "item": self.site["url"] + BASE},
                  {"@type": "ListItem", "position": 3, "name": a[1], "item": f"{self.site['url']}{BASE}area/{p['area']}/"},
                  {"@type": "ListItem", "position": 4, "name": p["title"], "item": self.site["url"] + path}]}]
        return self.page(p["title"], body, p["description"], path, cur=p["area"], og_type="article", ld=ld)


def build(root, site, apps, css_v=None):
    """/travel/ を作る。戻り値は sitemap に入れる URL の一覧と記事。"""
    posts = load(root)
    out = os.path.join(root, "travel")
    shutil.rmtree(out, ignore_errors=True)
    css = os.path.join(root, "assets", "travel.css")
    css_v = css_v or hashlib.md5(open(css, "rb").read()).hexdigest()[:8]
    s = Site(root, site, apps, css_v, posts)

    def write(path, text):
        full = os.path.join(root, path.strip("/"), "index.html")
        os.makedirs(os.path.dirname(full), exist_ok=True)
        open(full, "w", encoding="utf-8").write(text)

    write(BASE, s.index(posts))
    for k in s.used_areas:
        write(f"{BASE}area/{k}/", s.area(k, posts))
    for p in posts:
        write(f"{BASE}{p['slug']}/", s.post(p, posts))
    os.makedirs(os.path.join(root, "img"), exist_ok=True)
    open(os.path.join(root, "img", "travel-favicon.svg"), "w", encoding="utf-8").write(
        mark(64).replace('class="tv-mark" ', 'xmlns="http://www.w3.org/2000/svg" ').replace(' aria-hidden="true"', ""))
    now = datetime.now(JST).strftime("%a, %d %b %Y %H:%M:%S +0900")
    items = "".join(
        f"<item><title>{esc(p['title'])}</title><link>{site['url']}{BASE}{esc(p['slug'])}/</link><guid>{site['url']}{BASE}{esc(p['slug'])}/</guid>"
        f"<category>{esc(AREAS[p['area']][1])}</category><pubDate>{datetime.strptime(p['date'], '%Y-%m-%d').strftime('%a, %d %b %Y')} 07:00:00 +0900</pubDate>"
        f"<description>{esc(p['description'])}</description></item>" for p in posts[:30])
    os.makedirs(out, exist_ok=True)
    open(os.path.join(out, "feed.xml"), "w", encoding="utf-8").write(
        f'<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>{NAME}</title>'
        f'<atom:link href="{site["url"]}{BASE}feed.xml" rel="self" type="application/rss+xml"/><link>{site["url"]}{BASE}</link><description>{esc(TAG)}</description>'
        f'<language>ja</language><lastBuildDate>{now}</lastBuildDate>{items}</channel></rss>\n')
    urls = [f"{site['url']}{BASE}"] + [f"{site['url']}{BASE}area/{k}/" for k in s.used_areas] + [f"{site['url']}{BASE}{p['slug']}/" for p in posts]
    return urls, posts
