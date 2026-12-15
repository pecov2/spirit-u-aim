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
LINE = "聖地線"  # 路線の名前

# 地方: キー → (英名, 日本語, 色)
AREAS = {
    "hokkaido-tohoku": ("Hokkaido & Tohoku", "北海道・東北", "#5F7F95", "山と海の信仰が息づく、北の祈りの地。"),
    "kanto": ("Kanto", "関東", "#7B6A9B", "街のそばに残る、古い社と霊山の道。"),
    "chubu": ("Chubu & Hokuriku", "中部・北陸", "#4F7A62", "霊峰を仰ぎ、山の社をたずねる旅。"),
    "kinki": ("Kinki", "近畿", "#B8412A", "神宮と古道と山上の寺。祈りの歴史が重なる土地。"),
    "chugoku-shikoku": ("Chugoku & Shikoku", "中国・四国", "#B48A3C", "神話の国と、遍路の島をめぐる旅。"),
    "kyushu-okinawa": ("Kyushu & Okinawa", "九州・沖縄", "#2F7F8A", "神話の里と、南の島の祈りの場所。"),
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

PAPER, PAPER2, INDIGO, INK, VERM, GOLD, MOSS, MIST = "#EEE6D3", "#E3D6BC", "#1E2A44", "#1B1B18", "#B8412A", "#B48A3C", "#4F6A52", "#A9BFC8"
GREEN = "#20392C"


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



# ---------- 写真(Wikimedia Commons。利用条件のはっきりしたものだけ) ----------
THUMB = "https://thumb.wikimedia.org/wikipedia/commons/thumb/"
PHOTO_REQUIRED_FROM = "2026-12-16"  # この日付以降の記事は photo が必須(なければビルドを止める)
SIZES = (500, 960, 1920)  # Wikimedia の決まった縮小サイズ
LICENSES = {  # 名前の頭 → ライセンスの説明ページ
    "CC0": "https://creativecommons.org/publicdomain/zero/1.0/deed.ja",
    "Public domain": "https://commons.wikimedia.org/wiki/Commons:Public_domain",
}


def license_url(lic):
    lic = str(lic).strip()
    if lic in LICENSES:
        return LICENSES[lic]
    m = re.fullmatch(r"CC (BY|BY-SA) (\d\.\d)", lic)
    return f"https://creativecommons.org/licenses/{m.group(1).lower()}/{m.group(2)}/deed.ja" if m else None


def check_photo(ph, where):
    """front matter / _photos.yaml の photo を確かめて整える。なければ None(絵で代える)。"""
    if not ph:
        return None
    for k in ("file", "author", "license", "alt"):
        if not ph.get(k):
            raise SystemExit(f"travel/{where}: photo に {k} がありません")
    if not license_url(ph["license"]):
        raise SystemExit(f"travel/{where}: photo の license は CC0 / Public domain / CC BY x.x / CC BY-SA x.x のどれかにしてください({ph['license']})")
    ph = dict(ph)
    ph["file"] = str(ph["file"]).replace("_", " ").strip()
    ph["w"], ph["h"] = int(ph.get("w") or 1920), int(ph.get("h") or 1280)
    ph["pos"] = str(ph.get("pos") or "50% 50%")
    return ph


def _thumb(ph, w):
    name = ph["file"].replace(" ", "_")
    h = hashlib.md5(name.encode("utf-8")).hexdigest()
    q = quote(name)
    if w >= ph["w"]:
        return f"https://upload.wikimedia.org/wikipedia/commons/{h[0]}/{h[:2]}/{q}"
    return f"{THUMB}{h[0]}/{h[:2]}/{q}/{w}px-{q}"


def photo_page(ph):
    return "https://commons.wikimedia.org/wiki/File:" + quote(ph["file"].replace(" ", "_"))


def credit(ph, link=True):
    """写真のクレジット(撮影者 / ライセンス / 出典)。"""
    lic = esc(ph["license"])
    if not link:
        return f'写真: {esc(ph["author"])} / {lic}'
    return (f'写真: <a href="{esc(photo_page(ph))}" rel="noopener" target="_blank">{esc(ph["author"])}</a> / '
            f'<a href="{esc(license_url(ph["license"]))}" rel="noopener license" target="_blank">{lic}</a>(Wikimedia Commons)')


def photo(ph, sizes="100vw", eager=False, fallback=""):
    """写真。読み込めないときは fallback(版画の絵)に切りかわる。"""
    ws = [w for w in SIZES if w < ph["w"]] or [ph["w"]]
    srcset = ", ".join(f"{esc(_thumb(ph, w))} {w}w" for w in ws)
    src = _thumb(ph, 960 if 960 in ws else ws[-1])
    load = 'loading="eager" fetchpriority="high"' if eager else 'loading="lazy"'
    return (f'<span class="tv-ph">{fallback}<img src="{esc(src)}" srcset="{srcset}" sizes="{esc(sizes)}" alt="{esc(ph["alt"])}" width="{ph["w"]}" height="{ph["h"]}" '
            f'{load} decoding="async" referrerpolicy="no-referrer" style="object-position:{esc(ph["pos"])}" onerror="this.parentNode.classList.add(\'noimg\')"></span>')


def load_photos(root):
    f = os.path.join(root, "content", "travel", "_photos.yaml")
    d = yaml.safe_load(open(f, encoding="utf-8")) if os.path.exists(f) else {}
    d = d or {}
    return {"hero": check_photo(d.get("hero"), "_photos.yaml hero"),
            "areas": {k: check_photo(v, f"_photos.yaml areas.{k}") for k, v in (d.get("areas") or {}).items() if k in AREAS}}


# ---------- 駅の記号(種類ごと) ----------
ICONS = {
    "shrine": '<path d="M3 6.5 Q12 5 21 6.5 L21.6 4.2 Q12 2.8 2.4 4.2Z"/><rect x="5" y="9" width="14" height="1.8"/><path d="M7 6 L6.2 21 H8.2 L8.8 6Z M17 6 L17.8 21 H15.8 L15.2 6Z"/>',
    "temple": '<path d="M12 1.5 V5"/><path d="M4 9 Q12 6 20 9 L18 6.5 H6Z"/><rect x="8" y="9" width="8" height="3"/><path d="M3 15 Q12 12 21 15 L19 12.5 H5Z"/><rect x="7" y="15" width="10" height="6"/>',
    "trail": '<path d="M7.5 3.5c1.6 0 2.4 2 2.2 4.4-.2 2.1-1 3.6-2.4 3.6s-2-1.6-2-3.6c0-2.3.6-4.4 2.2-4.4Zm-1.9 9.6h3.6l-.4 2.6c-.3 1.4-2.6 1.4-2.8 0Z"/><path d="M16.5 8.5c1.6 0 2.2 2.1 2.2 4.4 0 2-.6 3.6-2 3.6s-2.2-1.5-2.4-3.6c-.2-2.4.6-4.4 2.2-4.4Zm-1.7 9.6h3.6l-.4 2.6c-.2 1.4-2.5 1.4-2.8 0Z"/>',
    "nature": '<path d="M1.5 20.5 L9 7 L13 13.5 L16 9 L22.5 20.5Z"/><path d="M9 7 L10.8 10.2 L9.6 11.2 L8.4 10 L7.4 11Z" fill="#fff"/>',
}


def icon(kind, size=18):
    return f'<svg class="tv-ic" viewBox="0 0 24 24" width="{size}" height="{size}" aria-hidden="true" fill="currentColor">{ICONS.get(kind, ICONS["shrine"])}</svg>'


def st_no(n):
    """駅番号のしるし(四角に「聖」と番号)。"""
    return f'<span class="tv-no" aria-label="{LINE} {n:02d}番"><b>聖</b><span>{n:02d}</span></span>'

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
        meta["photo"] = check_photo(meta.get("photo"), fn)
        if not meta["photo"] and meta["date"] >= PHOTO_REQUIRED_FROM:
            raise SystemExit(f"travel/{fn}: photo がありません。{PHOTO_REQUIRED_FROM} 以降の記事は写真が必須です"
                             "(TRAVEL.md の「写真」のとおり Wikimedia Commons で選ぶ。使える写真がない場所なら、別の場所を書く)")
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
    return (f'<aside class="tv-prod" aria-label="旅の持ちもの(商品の紹介)"><p class="tv-prod-k"><span class="tv-prod-pr">PR</span>旅の持ちもの {i + 1:02d}</p>'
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
 if(!rm)par.forEach(e=>{const r=e.parentNode.getBoundingClientRect();e.style.transform='translateY('+((r.top+r.height/2-innerHeight/2)*-+e.dataset.par).toFixed(1)+'px) scale(1.08)'})}
addEventListener('scroll',sc,{passive:true});sc();
D.querySelectorAll('.tv-ph img').forEach(i=>{if(i.complete&&!i.naturalWidth)i.parentNode.classList.add('noimg')});
const mb=D.querySelector('.tv-menu-btn'),nv=D.getElementById('tv-nav');if(mb){mb.onclick=()=>{const o=mb.getAttribute('aria-expanded')!=='true';mb.setAttribute('aria-expanded',o);de.classList.toggle('tv-open',o)};
 nv.addEventListener('click',e=>{if(e.target.closest('a')){mb.setAttribute('aria-expanded','false');de.classList.remove('tv-open')}});
 D.addEventListener('keydown',e=>{if(e.key==='Escape'&&de.classList.contains('tv-open')){mb.setAttribute('aria-expanded','false');de.classList.remove('tv-open');mb.focus()}})}
}
</script>"""

COLS = 4  # 路線図の1段に並べる駅の数(パソコン幅)


class Site:
    def __init__(self, root, site, apps, css_v, posts, photos):
        self.root, self.site, self.apps, self.css_v, self.posts, self.photos = root, site, apps, css_v, posts, photos
        self.used_areas = [k for k in AREAS if any(p["area"] == k for p in posts)]
        # 路線の順(北から南へ。都道府県の順、同じ県は名前の順)
        self.route = sorted(posts, key=lambda p: (p["_pref"], p["place"]))
        for i, p in enumerate(self.route):
            p["_no"] = i + 1

    def head_nav(self, cur=""):
        links = "".join(f'<a href="{BASE}area/{k}/"' + (' aria-current="page"' if cur == k else "") + f'><i style="background:{AREAS[k][2]}"></i>{AREAS[k][1]}</a>' for k in self.used_areas)
        return f"""<header class="tv-head"><div class="tv-w tv-head-in">
  <a class="tv-logo" href="{BASE}" aria-label="{NAME} トップへ">{mark(28)}<span class="tv-logo-t"><span class="tv-logo-n">旅の手帖</span><span class="tv-logo-m">Myon Travel</span></span></a>
  <nav class="tv-nav" id="tv-nav" aria-label="Myon Travel のメニュー"><a href="{BASE}#line">路線図</a><a href="{BASE}#stories">旅の記事</a>{links}<a href="{BASE}#manner">旅の心得</a><a class="tv-nav-myon" href="/">Myon トップへ <span aria-hidden="true">↗</span></a></nav>
  <button type="button" class="tv-menu-btn" aria-expanded="false" aria-controls="tv-nav"><span aria-hidden="true"><i></i><i></i></span>メニュー</button>
</div><div class="tv-bar" aria-hidden="true"><i></i></div></header>"""

    def foot(self):
        areas = "".join(f'<li><a href="{BASE}area/{k}/"><i style="background:{AREAS[k][2]}"></i>{AREAS[k][1]}</a></li>' for k in self.used_areas)
        return f"""<footer class="tv-foot">
  <div class="tv-w">
  <div class="tv-eki" aria-label="駅名標">
    <p class="tv-eki-line">{LINE}</p>
    <p class="tv-eki-name">旅の手帖</p>
    <p class="tv-eki-en">Myon Travel</p>
    <div class="tv-eki-bar"><a href="/"><span aria-hidden="true">←</span> Myon トップ</a><a href="{BASE}#line">路線図へ <span aria-hidden="true">→</span></a></div>
  </div>
  <div class="tv-board">
    <div class="tv-board-col tv-board-about"><p class="tv-board-h">ごあんない</p>
      <p>{esc(TAG)}</p>
      <p class="tv-small">Myon Travel は、ふしぎの知識マガジン <a href="/">Myon ミュオン</a> の中の一角です。紹介する寺社や聖地の信仰・言い伝えは、その場所で語り継がれてきたものとして書いており、ご利益や効果を約束するものではありません。参拝時間や交通は変わることがあるので、お出かけの前に各公式サイトでお確かめください。</p></div>
    <div class="tv-board-col"><p class="tv-board-h">のりば ・ 地方</p><ul class="tv-board-areas">{areas}</ul></div>
    <div class="tv-board-col"><p class="tv-board-h">Myon</p><ul><li><a href="/">Myon トップ</a></li><li><a href="/apps/">{len(self.apps)}の無料アプリ</a></li><li><a href="/natural/">Myon Natural</a></li><li><a href="/follow/">新着を受け取る</a></li><li><a href="{BASE}credits/">写真のクレジット</a></li><li><a href="/privacy/">プライバシーポリシー</a></li><li><a href="{BASE}feed.xml">RSS(Travel)</a></li></ul></div>
  </div>
  <p class="tv-copy"><span class="tv-copy-tk">&copy; {datetime.now(JST).year} Myon ミュオン</span><span>{LINE} ・ 全{len(self.posts)}駅</span></p>
  </div>
</footer>"""

    def page(self, title, body, desc, path, cur="", og_type="website", ld=None, og_image=None):
        full = f"{title}｜{NAME}" if title != NAME else f"{NAME}｜聖地とスピリチュアルな旅の手帖"
        url = self.site["url"] + path
        lds = "".join(f'<script type="application/ld+json">{json.dumps(x, ensure_ascii=False)}</script>\n' for x in (ld or []))
        fonts = "https://fonts.googleapis.com/css2?family=Marcellus&family=Zen+Old+Mincho:wght@500;700;900&display=swap"
        ogi = (f'<meta property="og:image" content="{esc(og_image)}">\n<meta name="twitter:card" content="summary_large_image">' if og_image else '<meta name="twitter:card" content="summary">')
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
{ogi}
<meta name="theme-color" content="{GREEN}">
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="icon" href="/img/travel-favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="alternate" type="application/rss+xml" title="{NAME}" href="{BASE}feed.xml">
<link rel="preconnect" href="https://thumb.wikimedia.org">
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
    def ph(self, ph, scene_kind, seed, sizes, eager=False, sky=None, H=300):
        """写真(なければ版画の絵)。"""
        art = scene(scene_kind, seed, H=H, sky=sky, fit="xMidYMid slice")
        if not ph:
            return f'<span class="tv-ph noimg">{art}</span>'
        return photo(ph, sizes=sizes, eager=eager, fallback=art)

    def cr(self, ph):
        return f'<p class="tv-cr">{credit(ph)}</p>' if ph else ""

    def card(self, p, big=False, i=0):
        head, sub = split_title(p["title"])
        ph = p.get("photo")
        sizes = "(max-width:720px) 100vw, 60vw" if big else "(max-width:720px) 100vw, (max-width:960px) 50vw, 400px"
        return (f'<article class="tv-card{" big" if big else ""} rv" style="--d:{(i % 3) * 0.08:.2f}s;--c:{AREAS[p["area"]][2]}">'
                f'<figure class="tv-card-ph">{self.ph(ph, p["scene"], p["slug"], sizes, sky=p["sky"], H=420 if big else 400)}'
                f'{seal(p["cover"], 62 if big else 48, rot=-4 - (i % 3) * 3)}{self.cr(ph)}</figure>'
                f'<div class="tv-card-b"><p class="tv-card-meta">{st_no(p["_no"])}<span class="tv-card-st">{esc(p["place"])}<small>{esc(p["pref"])} ・ {KINDS[p["kind"]]}</small></span></p>'
                f'<h3 class="tv-card-t"><a class="tv-stretch" href="{BASE}{esc(p["slug"])}/">{esc(head)}</a>' + (f'<small>{esc(sub)}</small>' if sub else "") + '</h3>'
                + (f'<p class="tv-card-d">{esc(p["description"])}</p>' if big else "") +
                f'<p class="tv-card-more"><time datetime="{p["date"]}">{fmt_date(p["date"])}</time><span>記事を読む <span aria-hidden="true">→</span></span></p></div></article>')

    def map(self, posts):
        """聖地線の路線図。パソコン幅は折り返す路線(1段に COLS 駅)、スマホ幅は縦の路線。"""
        st = [p for p in self.route if p in posts]
        n = len(st)
        rows = [st[i:i + COLS] for i in range(0, n, COLS)]
        out = ""
        for r, row in enumerate(rows):
            rev = r % 2 == 1
            m = len(row)
            c0 = COLS - m + 1 if rev else 1  # 使う最初の列
            left = (c0 - .5) / COLS * 100
            right = (c0 + m - 1.5) / COLS * 100
            turn = ""
            if r < len(rows) - 1:
                turn = f'<span class="tv-turn {"l" if rev else "r"}" aria-hidden="true"></span>'
            items = ""
            for j, p in enumerate(row):
                k = r * COLS + j
                col = COLS - j if rev else j + 1
                a = AREAS[p["area"]]
                term = "起点" if k == 0 else ("終点" if k == n - 1 and n > 1 else "")
                items += (f'<li class="tv-st rv" style="--d:{k * 0.07:.2f}s;grid-column:{col};--c:{a[2]}"><a href="{BASE}{esc(p["slug"])}/">'
                          f'<span class="tv-st-top">{st_no(p["_no"])}' + (f'<span class="tv-st-term">{term}</span>' if term else "") + '</span>'
                          f'<span class="tv-st-dot" aria-hidden="true"></span>'
                          f'<span class="tv-st-n">{esc(p["place"])}</span>'
                          f'<span class="tv-st-p">{icon(p["kind"], 15)}{esc(p["pref"])} ・ {KINDS[p["kind"]]}</span></a></li>')
            out += f'<ol class="tv-row{" rev" if rev else ""}" style="--l:{left:.3f}%;--r:{right:.3f}%" start="{r * COLS + 1}">{items}{turn}</ol>'
        # スマホ用の縦の路線
        v = "".join(f'<li style="--c:{AREAS[p["area"]][2]}"><a href="{BASE}{esc(p["slug"])}/"><span class="tv-st-dot" aria-hidden="true"></span>{st_no(p["_no"])}'
                    f'<span class="tv-vst"><span class="tv-st-n">{esc(p["place"])}</span><span class="tv-st-p">{icon(p["kind"], 14)}{esc(p["pref"])} ・ {KINDS[p["kind"]]}</span></span></a></li>' for p in st)
        legend = "".join(f'<li><i style="background:{AREAS[k][2]}"></i>{AREAS[k][1]}</li>' for k in self.used_areas if any(p["area"] == k for p in st))
        kinds = "".join(f'<li>{icon(k, 16)}{KINDS[k]}</li>' for k in KINDS if any(p["kind"] == k for p in st))
        return (f'<div class="tv-map"><div class="tv-map-h"><p class="tv-map-name"><span class="tv-map-sw" aria-hidden="true"></span>{LINE}</p>'
                f'<p class="tv-map-sub">北から南へ ・ 全{n}駅</p><svg class="tv-compass" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18" fill="none" stroke="currentColor" stroke-width="1"/><path d="M20 5 L24 20 L20 17 L16 20Z" fill="currentColor"/><path d="M20 35 L24 20 L20 23 L16 20Z" fill="none" stroke="currentColor"/><text x="20" y="4" text-anchor="middle" font-size="5" fill="currentColor">N</text></svg></div>'
                f'<div class="tv-map-rows">{out}</div><ol class="tv-vmap">{v}</ol>'
                f'<div class="tv-map-foot"><ul class="tv-legend" aria-label="地方の色">{legend}</ul><ul class="tv-legend tv-legend-k" aria-label="駅の記号">{kinds}</ul></div></div>')

    def line(self, posts):
        return (f'<section class="tv-sec tv-line" id="line"><div class="tv-w">'
                f'<div class="tv-sec-h rv"><p class="tv-lab">Route map</p><h2>聖地線 路線図</h2><p>北から南へ、{len(posts)}の駅をつなぐ旅の路線です。気になる駅で降りてください。</p></div>'
                f'<div class="rv">{self.map(posts)}</div>'
                f'<p class="tv-line-note">駅は、記事がふえるたびに少しずつ開業していきます。</p></div></section>')

    def manners(self):
        items = [("壱", "ご利益を、言い切らない", "信仰や言い伝えは、その土地で大切にされてきたものとして紹介します。「願いが叶う」とは書きません。"),
                 ("弐", "公式の情報で、確かめる", "参拝時間・料金・行事の日付は、寺社や自治体の公式の情報で確かめて書き、記事の最後に資料を載せています。"),
                 ("参", "祈りの場と、土地に配慮する", "そこは今も祈りが続く場所で、暮らしの場です。撮影や服装、静けさの決まりも、あわせてお伝えします。")]
        li = "".join(f'<li class="rv" style="--d:{k * 0.12:.2f}s"><span class="tv-mn-no">{n}</span><h3>{esc(t)}</h3><p>{esc(d)}</p></li>' for k, (n, t, d) in enumerate(items))
        return (f'<section class="tv-sec tv-manner" id="manner"><div class="tv-w"><div class="tv-washi rv">'
                f'<div class="tv-washi-h"><p class="tv-lab">Our manner</p><h2>旅の心得</h2><p>Myon Travel が記事を書くときの、三つの約束です。</p>{seal("心得", 64, rot=-5)}</div>'
                f'<ol class="tv-mn">{li}</ol></div></div></section>')

    def near_apps(self):
        items = ""
        for k in NEAR_APPS:
            a = self.apps.get(k)
            if not a:
                continue
            items += f'<li><a href="{esc(a["url"])}"><span class="tv-app-n">{esc(a["name"])}</span><span class="tv-app-go" aria-hidden="true">↗</span></a></li>'
        return (f'<section class="tv-sec tv-apps"><div class="tv-w tv-apps-grid"><div class="tv-sec-h rv"><p class="tv-lab">From Myon</p><h2>旅の前に、地図と図鑑を</h2>'
                f'<p>神社や聖地の地図、お守りや神さまの図鑑。Myon の無料アプリで、旅の下調べを。</p></div><ul class="tv-app-list rv">{items}</ul></div></section>')

    def area_photo(self, k, ps):
        return self.photos["areas"].get(k) or next((p["photo"] for p in ps if p.get("photo")), None)

    def areas(self, posts):
        cards, later = "", []
        for i, (k, v) in enumerate(AREAS.items()):
            ps = [p for p in posts if p["area"] == k]
            if not ps:
                later.append(v[1])
                continue
            ph = self.area_photo(k, ps)
            names = "・".join(dict.fromkeys(p["place"] for p in sorted(ps, key=lambda p: p["_no"])))
            cards += (f'<article class="tv-ar rv" style="--d:{len(cards) and 0.1:.2f}s;--c:{v[2]}"><figure class="tv-ar-ph">{self.ph(ph, "torii", "area-" + k, "(max-width:720px) 100vw, 50vw", H=320)}</figure>{self.cr(ph)}'
                      f'<div class="tv-ar-b"><p class="tv-ar-n"><b>{len(ps)}</b>駅</p><h3><a class="tv-stretch" href="{BASE}area/{k}/">{v[1]}</a></h3>'
                      f'<p class="tv-ar-d">{esc(v[3])}</p><p class="tv-ar-pl">{esc(names)}</p></div></article>')
        soon = "".join(f'<li>{esc(x)}</li>' for x in later)
        return (f'<section class="tv-sec tv-areas" id="areas"><div class="tv-w">'
                f'<div class="tv-sec-h rv"><p class="tv-lab">Areas</p><h2>地方から探す</h2><p>写真の地方をえらぶと、その地方の駅と記事が並びます。</p></div>'
                f'<div class="tv-ar-grid">{cards}</div>'
                + (f'<div class="tv-soon rv"><p>これから開業する地方</p><ul>{soon}</ul></div>' if soon else "") + '</div></section>')

    # ---------- ページ ----------
    def index(self, posts):
        first, rest = (posts[0], posts[1:]) if posts else (None, [])
        if first:
            latest = (f'<div class="tv-lead-story">{self.card(first, big=True)}</div>'
                      + (f'<div class="tv-grid">{"".join(self.card(p, i=i) for i, p in enumerate(rest))}</div>' if rest else ""))
        else:
            latest = '<p class="tv-empty">最初の旅の記事を準備中です。</p>'
        hero_ph = self.photos["hero"] or (first or {}).get("photo")
        board = "".join(f'<li><span class="tv-dep-k">{"新着" if i == 0 else "各駅"}</span><a href="{BASE}{esc(p["slug"])}/">{esc(p["place"])}</a><time datetime="{p["date"]}">{fmt_date(p["date"])[5:]}</time></li>' for i, p in enumerate(posts[:3]))
        body = f"""<section class="tv-hero">
  <svg class="tv-hero-rail" viewBox="0 0 1200 600" preserveAspectRatio="none" aria-hidden="true"><path d="M-20 470 C 220 420, 300 560, 520 500 S 860 300, 1220 360" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="2 10" stroke-linecap="round"/><path d="M-20 140 C 260 200, 420 60, 700 120 S 1040 220, 1220 90" fill="none" stroke="currentColor" stroke-width="1" stroke-dasharray="1 7" stroke-linecap="round"/></svg>
  <div class="tv-w tv-hero-in">
    <div class="tv-hero-text">
      <p class="tv-lab tv-hero-lab"><span>聖地をめぐる旅の手帖</span>Myon Travel</p>
      <h1>{''.join(f'<span class="tv-l" style="--d:{i * 0.14:.2f}s"><span>{esc(x)}</span></span>' for i, x in enumerate(CATCH))}</h1>
      <p class="tv-hero-p">神社やお寺、巡礼の道。祈りが続いてきた場所を、作法と事実をたよりに歩く旅の手帖です。参拝の順路やマナー、季節の行事を、公式の情報で確かめてお届けします。</p>
      <p class="tv-hero-cta"><a class="tv-btn" href="#line">路線図をひらく <span aria-hidden="true">↓</span></a><a class="tv-link" href="#stories">旅の記事を読む</a></p>
      {f'<div class="tv-dep"><p class="tv-dep-h"><span>発車案内</span><span>{LINE}</span></p><ol>{board}</ol></div>' if board else ''}
    </div>
    <div class="tv-hero-vis">
      <figure class="tv-hero-ph"><div class="tv-hero-ph-in">{self.ph(hero_ph, "steps", "myon-travel-hero", "(max-width:960px) 86vw, 460px", eager=True, H=520)}</div>
        <figcaption>{esc(hero_ph["place"]) if hero_ph and hero_ph.get("place") else ""}</figcaption>{self.cr(hero_ph)}</figure>
      <div class="tv-ticket tv-hero-ticket" aria-hidden="true">
        <p class="tv-tk-k">{LINE} ・ 乗車券</p>
        <p class="tv-tk-route"><span>日常</span><i>→</i><span>聖地</span></p>
        <p class="tv-tk-row"><span>経由</span>鳥居・参道・石段</p>
        <p class="tv-tk-row"><span>有効</span>心が静まるまで</p>
        <p class="tv-tk-no">No. {len(posts):04d} ・ {datetime.now(JST).strftime('%Y.%m')}</p>
        {seal("旅", 62, rot=8)}
      </div>
    </div>
  </div>
</section>

<div class="tv-marq" aria-hidden="true"><div class="tv-marq-in"><span>鳥居 ・ 参道 ・ 手水 ・ 二拝二拍手一拝 ・ 御朱印 ・ 宿坊 ・ 巡礼 ・ 古道 ・ 杉木立 ・ 神在月 ・ 遷宮 ・ </span><span>鳥居 ・ 参道 ・ 手水 ・ 二拝二拍手一拝 ・ 御朱印 ・ 宿坊 ・ 巡礼 ・ 古道 ・ 杉木立 ・ 神在月 ・ 遷宮 ・ </span></div></div>

{self.line(posts)}

<section class="tv-sec tv-stories" id="stories"><div class="tv-w">
  <div class="tv-sec-h rv"><p class="tv-lab">Journeys</p><h2>旅の記事</h2><p>{len(posts)}本。新しい順に並んでいます。</p></div>
  {latest}
</div></section>

{self.areas(posts)}
{self.manners()}
{self.near_apps()}"""
        ld = [{"@context": "https://schema.org", "@type": "CollectionPage", "name": NAME, "url": self.site["url"] + BASE, "description": TAG,
               "isPartOf": {"@type": "WebSite", "name": self.site["name"], "url": self.site["url"] + "/"}},
              {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
                  {"@type": "ListItem", "position": 1, "name": self.site["name"], "item": self.site["url"] + "/"},
                  {"@type": "ListItem", "position": 2, "name": NAME, "item": self.site["url"] + BASE}]}]
        places = "、".join(dict.fromkeys(p["place"] for p in posts[:4]))
        return self.page(NAME, body, f"聖地とスピリチュアルな旅の手帖。{places}など、神社やお寺、巡礼の道の歩き方と参拝の作法、季節の行事を、公式の情報で確かめて紹介します。", BASE, ld=ld,
                         og_image=_thumb(hero_ph, 1920 if hero_ph["w"] > 1920 else hero_ph["w"]) if hero_ph else None)

    def area(self, k, posts):
        v = AREAS[k]
        ps = [p for p in posts if p["area"] == k]
        grid = (f'<div class="tv-sec-h"><p class="tv-lab">Journeys</p><h2>{v[1]}の旅</h2><p>{len(ps)}本。{"新しい順に並んでいます。" if len(ps) > 1 else "これから少しずつ増えていきます。"}</p></div>'
                f'<div class="tv-lead-story">{self.card(ps[0], big=True)}</div>'
                + (f'<div class="tv-grid">{"".join(self.card(p, i=i) for i, p in enumerate(ps[1:]))}</div>' if ps[1:] else ""))
        others = "".join(f'<a href="{BASE}area/{kk}/"><i style="background:{AREAS[kk][2]}"></i>{AREAS[kk][1]}</a>' for kk in self.used_areas if kk != k)
        prefs = "・".join(dict.fromkeys(p["pref"] for p in sorted(ps, key=lambda p: p["_pref"])))
        ph = self.area_photo(k, ps)
        body = f"""<section class="tv-page-h" style="--c:{v[2]}">
  <figure class="tv-page-ph">{self.ph(ph, "torii", "area-" + k, "100vw", eager=True, H=300)}{self.cr(ph)}</figure>
  <div class="tv-w tv-page-h-in">
    <p class="tv-crumb"><a href="{BASE}">{NAME}</a> / 地方</p>
    <p class="tv-lab">{v[0]}</p><h1>{v[1]}</h1><p class="tv-page-lead">{esc(v[3])}<br>{esc(prefs)}の{len(ps)}駅。</p>
    {f'<p class="tv-other"><span>ほかの地方</span>{others}</p>' if others else ''}
  </div>
</section>
<section class="tv-sec tv-sec-map"><div class="tv-w">{self.map(ps)}</div></section>
<section class="tv-sec tv-stories"><div class="tv-w">{grid}</div></section>"""
        ld = [{"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": self.site["name"], "item": self.site["url"] + "/"},
            {"@type": "ListItem", "position": 2, "name": NAME, "item": self.site["url"] + BASE},
            {"@type": "ListItem", "position": 3, "name": v[1], "item": f"{self.site['url']}{BASE}area/{k}/"}]}]
        return self.page(f"{v[1]}の聖地と旅", body, f"{NAME}の「{v[1]}」の記事一覧。{prefs}の神社やお寺、巡礼の道の歩き方と参拝の作法を紹介します。", f"{BASE}area/{k}/", cur=k, ld=ld,
                         og_image=_thumb(ph, 1920 if ph["w"] > 1920 else ph["w"]) if ph else None)

    def ekimei(self, p):
        """駅名標: 前の駅 ← この駅 → 次の駅。"""
        i = p["_no"] - 1
        prev = self.route[i - 1] if i > 0 else None
        nxt = self.route[i + 1] if i + 1 < len(self.route) else None
        side = lambda q, d: (f'<a class="tv-ek-{d}" href="{BASE}{esc(q["slug"])}/"><span class="tv-ek-arw" aria-hidden="true">{"←" if d == "p" else "→"}</span><span>{esc(q["place"])}</span></a>' if q
                             else f'<span class="tv-ek-{d} off">{"起点" if d == "p" else "終点"}</span>')
        return (f'<div class="tv-ekimei" style="--c:{AREAS[p["area"]][2]}"><div class="tv-ek-main">{st_no(p["_no"])}<p class="tv-ek-name">{esc(p["place"])}</p>'
                f'<p class="tv-ek-sub">{icon(p["kind"], 15)}{esc(p["pref"])} ・ {KINDS[p["kind"]]} ・ {LINE}</p></div>'
                f'<div class="tv-ek-bar">{side(prev, "p")}{side(nxt, "n")}</div></div>')

    def post(self, p, posts):
        a = AREAS[p["area"]]
        head, sub = split_title(p["title"])
        toc = "".join(f'<li><a href="#{esc(i)}"><span>{n + 1:02d}</span>{esc(t)}</a></li>' for n, (i, t) in enumerate(p["_toc"]))
        srcs = "".join(f'<li><a href="{esc(s["url"])}" rel="noopener" target="_blank">{esc(s["name"])}</a></li>' for s in p["sources"] if s.get("url"))
        info = "".join(f'<div class="tv-tk-r"><dt>{esc(x.get("k", ""))}</dt><dd>{esc(x.get("v", ""))}</dd></div>' for x in p["info"] if x.get("k"))
        i = p["_no"] - 1
        near = [q for q in (self.route[i + 1:i + 2] + self.route[max(0, i - 1):i]) if q is not p]
        same = [q for q in posts if q is not p and q["area"] == p["area"] and q not in near]
        rel = (near + same + [q for q in posts if q is not p and q not in same and q not in near])[:3]
        rel_html = f'<div class="tv-grid">{"".join(self.card(q, i=j) for j, q in enumerate(rel))}</div>' if rel else ""
        path = f"{BASE}{p['slug']}/"
        body_html = place_products(p, self.site.get("aff") or {})
        pr_note = '<div class="tv-prnote">この記事には、商品の紹介(PR・アフィリエイト広告)が含まれます。</div>' if p.get("products") else ""
        ticket = (f'<aside class="tv-ticket tv-post-ticket" aria-label="旅のきっぷ(基本の情報)"><p class="tv-tk-k">旅のきっぷ ・ {esc(p["place"])}</p>'
                  f'<dl>{info}</dl><p class="tv-tk-note">記事の公開時に公式の情報で確かめた内容です。変わることがあるので、お出かけ前に公式サイトでご確認ください。</p>{seal(p["cover"], 58, rot=9)}</aside>') if info else ""
        ph = p.get("photo")
        body = f"""<article class="tv-post">
<header class="tv-post-h" style="--c:{a[2]}">
 <div class="tv-w tv-post-h-in">
  <p class="tv-crumb"><a href="{BASE}">{NAME}</a> / <a href="{BASE}area/{p['area']}/">{a[1]}</a> / {esc(p['pref'])}</p>
  {self.ekimei(p)}
  <h1><span class="tv-h1-main">{esc(head)}</span>{f'<span class="tv-h1-sub">{esc(sub)}</span>' if sub else ''}</h1>
  {f'<p class="tv-post-lead">{esc(p["lead"])}</p>' if p.get("lead") else ''}
  <p class="tv-post-meta"><time datetime="{p['date']}">{fmt_date(p['date'])}</time><span>約{p['_min']}分で読めます</span><span>{esc(self.site['author'])}</span></p>
 </div>
 <figure class="tv-post-ph"><div class="tv-post-ph-in">{self.ph(ph, p['scene'], p['slug'], "(max-width:1240px) 100vw, 1200px", eager=True, sky=p['sky'], H=300)}{seal(p['cover'], 78, rot=-7)}</div>{self.cr(ph)}</figure>
</header>
<div class="tv-w tv-post-grid">
  <aside class="tv-side"><nav class="tv-toc" aria-label="この記事の目次"><p class="tv-side-h">目次</p><ol>{toc}</ol></nav></aside>
  <div class="tv-body">
{pr_note}
{ticket}
{body_html}
    <aside class="tv-note"><p class="tv-note-h">ご案内</p><p>寺社の信仰や言い伝えは、その場所で語り継がれてきたものとして紹介しています。ご利益や効果を約束するものではありません。参拝時間・料金・交通・行事の日程は変わることがあるため、お出かけの前に各公式サイトでご確認ください。</p></aside>
    {f'<section class="tv-src"><h2 class="tv-src-h">この記事で確かめた資料</h2><ul>{srcs}</ul></section>' if srcs else ''}
  </div>
</div>
</article>
<section class="tv-sec tv-rel"><div class="tv-w"><div class="tv-sec-h"><p class="tv-lab">Next stop</p><h2>次の駅へ</h2><p>路線のとなりの駅と、同じ地方の旅。</p></div>{rel_html}<p class="tv-back"><a class="tv-btn" href="{BASE}#line">路線図にもどる</a></p></div></section>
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
        if ph:
            ld[0]["image"] = _thumb(ph, 1920 if ph["w"] > 1920 else ph["w"])
        return self.page(p["title"], body, p["description"], path, cur=p["area"], og_type="article", ld=ld,
                         og_image=ld[0].get("image"))

    def credits(self, posts):
        rows = []
        if self.photos["hero"]:
            rows.append(("Myon Travel トップ", f"{BASE}", self.photos["hero"]))
        for k, ph in self.photos["areas"].items():
            if k in self.used_areas:
                rows.append((f"{AREAS[k][1]}(地方)", f"{BASE}area/{k}/", ph))
        for p in self.route:
            if p.get("photo"):
                rows.append((p["place"], f"{BASE}{p['slug']}/", p["photo"]))
        li = "".join(f'<li><a class="tv-crd-ph" href="{esc(u)}">{photo(ph, sizes="160px")}</a><div><p class="tv-crd-t"><a href="{esc(u)}">{esc(t)}</a></p>'
                     f'<p>{esc(ph["alt"])}</p><p class="tv-crd-c">{credit(ph)}</p></div></li>' for t, u, ph in rows)
        body = f"""<section class="tv-sec tv-credits"><div class="tv-w">
<p class="tv-crumb"><a href="{BASE}">{NAME}</a> / 写真のクレジット</p>
<div class="tv-sec-h"><p class="tv-lab">Photo credits</p><h1>写真のクレジット</h1><p>{len(rows)}枚</p></div>
<p class="tv-crd-lead">Myon Travel の写真は、利用条件がはっきりしている Wikimedia Commons の写真(CC0・パブリックドメイン・CC BY・CC BY-SA)を、それぞれの条件にしたがって使っています。撮影者のお名前とライセンス、元のページは下のとおりです。サイトでは、写真の一部を切り抜き、色味を少し整えて表示しています。写真が読み込めないときは、版画ふうの絵で代えて表示します。</p>
<ol class="tv-crd">{li}</ol>
</div></section>"""
        return self.page("写真のクレジット", body, f"{NAME}で使っている写真の撮影者・ライセンス・出典の一覧です。", f"{BASE}credits/")


def build(root, site, apps, css_v=None):
    """/travel/ を作る。戻り値は sitemap に入れる URL の一覧と記事。"""
    posts = load(root)
    photos = load_photos(root)
    out = os.path.join(root, "travel")
    shutil.rmtree(out, ignore_errors=True)
    css = os.path.join(root, "assets", "travel.css")
    css_v = css_v or hashlib.md5(open(css, "rb").read()).hexdigest()[:8]
    s = Site(root, site, apps, css_v, posts, photos)

    def write(path, text):
        full = os.path.join(root, path.strip("/"), "index.html")
        os.makedirs(os.path.dirname(full), exist_ok=True)
        open(full, "w", encoding="utf-8").write(text)

    write(BASE, s.index(posts))
    for k in s.used_areas:
        write(f"{BASE}area/{k}/", s.area(k, posts))
    for p in posts:
        write(f"{BASE}{p['slug']}/", s.post(p, posts))
    write(f"{BASE}credits/", s.credits(posts))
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
