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

import phrase
import side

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

# ---------- 行事 ----------
def events_of(meta):
    """front matter の events を整える。d は "MM-DD"(毎年)か "YYYY-MM-DD"(その年だけ)、月しかわからないものは m。"""
    out = []
    for e in meta.get("events") or []:
        e = dict(e)
        d = str(e.get("d") or "")
        if d and not re.fullmatch(r"(\d{4}-)?\d{2}-\d{2}", d):
            raise SystemExit(f"travel/{meta['slug']}: events の d は MM-DD か YYYY-MM-DD にしてください({d})")
        if not d and not e.get("m"):
            raise SystemExit(f"travel/{meta['slug']}: events に d か m がありません({e.get('t')})")
        e["d"], e["to"] = d, str(e.get("to") or "")
        e["m"] = int(d[-5:-3]) if d else int(e["m"])
        e["mto"] = int(e["to"][-5:-3]) if e["to"] else int(e.get("tom") or e["m"])
        out.append(e)
    return out


def ev_months(e):
    m, out = e["m"], [e["m"]]
    while m != e["mto"]:
        m = m % 12 + 1
        out.append(m)
    return out


def ev_date(e, short=False):
    """「1月7日」「11月1日〜22日」「12月」。年の決まっている行事は曜日つき。"""
    if not e["d"]:
        return f'{e["m"]}月' + (f'〜{e["mto"]}月' if e["mto"] != e["m"] else "")
    p = lambda s: (int(s[-5:-3]), int(s[-2:]))
    wd = lambda s: "(" + "月火水木金土日"[datetime.strptime(s, "%Y-%m-%d").weekday()] + ")" if len(s) == 10 and not short else ""
    (a, b), t = p(e["d"]), e["to"]
    nb = (lambda x: x) if short else (lambda x: f'<span class="nb">{x}</span>')
    s = f"{a}月{b}日{wd(e['d'])}"
    if t:
        x, y = p(t)
        return nb(s + "〜") + nb((f"{x}月" if x != a else "") + f"{y}日{wd(t)}")
    return nb(s)


def ev_next(e, today):
    """並べる順(次に来る日)。終わった行事は None。月しかわからない行事は 1日とみなす。"""
    t = today.strftime("%Y-%m-%d")
    if len(e["d"]) == 10:
        return e["d"] if (e["to"] or e["d"]) >= t else None
    s, z = e["d"] or f'{e["m"]:02d}-01', e["to"] or e["d"] or f'{e["mto"]:02d}-28'
    for j in (-1, 0, 1, 2):
        a, b = f"{today.year + j}-{s}", f"{today.year + j + (z < s)}-{z}"
        if b >= t:
            return a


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
        body = side.tidy(markdown.markdown(src, extensions=["extra", "toc", "sane_lists"]))
        text = re.sub(r"<[^>]+>", "", body)
        meta["_min"] = max(1, round(len(re.sub(r"\s", "", text)) / 500))
        meta["_html0"] = re.sub(r"<p>\s*\{\{.*?\}\}\s*</p>", "", body)      # 商品を入れる前の本文(要点・検索に使う)
        meta["_points"] = side.points_of(meta["_html0"])
        meta["_name"] = re.sub(r"\s*\(.*?\)\s*$", "", str(meta["place"]))    # 「霊山寺(四国遍路 第1番)」→「霊山寺」
        meta["course"] = meta.get("course") or {}
        meta["events"] = events_of(meta)
        meta["_toc"] = [(i, re.sub(r"<[^>]+>", "", t)) for i, t in re.findall(r'<h2 id="([^"]+)">(.*?)</h2>', body)]
        n = [0]

        def num(mm):
            n[0] += 1
            return f'<h2 id="{mm.group(1)}"><span class="h-no">{n[0]:02d}</span><span class="h-t jp">{phrase.jp_html(mm.group(2))}</span></h2>'
        body = re.sub(r'<h2 id="([^"]+)">(.*?)</h2>', num, body)
        meta["_html"] = ruby(side.nb(side.tail(times(side.calm(side.tables(side.heads(body)))))))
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


def number_products(body):
    """持ちものの番号を、本文に出てくる順に振り直す。"""
    n = [0]

    def sub(m):
        n[0] += 1
        return f"旅の持ちもの {n[0]:02d}</p>"
    return re.sub(r"旅の持ちもの \d\d</p>", sub, body)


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
    return side.no_marks(number_products(body), p["slug"])


def fmt_date(d):
    y, m, dd = d.split("-")
    return f"{int(y)}.{int(m):02d}.{int(dd):02d}"


# ---------- ページの枠 ----------
CARDS = 7  # トップと地方ページで、写真のカードで見せる記事の数
MAIN = "#A2351F"  # 文字に使う朱(紙の色の上でも読みやすい濃さ)

# きっぷの項目を、知りたい順(時間 → 料金 → 行き方 → かかる時間 → そのほか)に並べるための手がかり
TK = [("time", "時間", re.compile(r"参拝時間|開門|拝観時間|開館時間|お朝事|朝拝|冬の参拝|時期$|内陣|山門|受付|大社$|祈願殿|金剛峯寺|燈籠堂|伽藍|宝物館|神宝館|神楽$|休息日|立入制限|御護摩")),
      ("fee", "料金", re.compile(r"料$|料金|券$")),
      ("go", "行き方", re.compile(r"駅|バス|行き方|電車|車で|アクセス|JRで|へ$|ケーブルカー|停")),
      ("dur", "かかる時間", re.compile(r"所要|まで$|石段|区間|道のり"))]
def ruby(h):
    """本文の「外宮(げくう)」を、ふりがなにする(段落と箇条書きだけ。読みが漢字の一部だけのように短いものは、かっこのまま)。"""
    def one(m):
        k, y = m.group(1), m.group(2)
        return m.group(0) if len(y) < len(k) * (1.2 if len(k) > 2 else 1) or len(y) * .58 > len(k) * 1.4 else f"<ruby>{k}<rp>(</rp><rt>{y}</rt><rp>)</rp></ruby>"
    return re.sub(r"<(p|li)>.*?</\1>", lambda m: re.sub(r"([一-龥々ヶ]{1,12})[(（]([ぁ-んー]{1,16})[)）]", one, m.group(0)), h, flags=re.S)


def times(h):
    """太字の少ない記事では、段落のはじめの時刻と料金を太字にして、拾い読みできるようにする(書いてある人が太字を付けた記事はそのまま)。"""
    if h.count("<strong") >= 6:
        return h
    pat = re.compile(r"(?<![\d:])(?:午前|午後)?\d{1,2}(?::\d\d|時(?:\d+分)?)〜(?:午前|午後)?\d{1,2}(?::\d\d|時(?:\d+分)?)|\d[\d,]*円")
    return re.sub(r"<(p|li)>((?:(?!</?(?:p|li|strong|table)\b).)*?)</\1>", lambda m: f"<{m.group(1)}>" + pat.sub(lambda t: f'<strong class="pl">{t.group(0)}</strong>', m.group(2), count=2) + f"</{m.group(1)}>", h, flags=re.S)


def walk_min(p):
    """駅から歩く分(バスや船に乗らないときだけ)。いちばん短いもの。"""
    v = [int(n) for x in p["info"] if x.get("k") for n in re.findall(r"駅」?(?:(?!バス|フェリー|ケーブル|船|。).)*?(?:徒歩|歩いて)約?(\d+)分", str(x.get("v", "")))]
    return min(v) if v else 0


_MON = re.compile(r"((?:\d{1,2}(?:〜\d{1,2})?月?・?)+月)は(\d{1,2}:\d\d〜\d{1,2}:\d\d)")


def this_month(v, m):
    """「10〜12月は5:00〜17:00」のように月で変わる時間から、今月の分を選ぶ。戻り値は (その部分, 時間)。なければ None。"""
    for x in _MON.finditer(v):
        for a, b in re.findall(r"(\d{1,2})(?:〜(\d{1,2}))?", x.group(1)):
            a, b = int(a), int(b or a)
            if (a <= m <= b) if a <= b else (m >= a or m <= b):
                return x.group(0), x.group(2)


MINE = re.compile(r"参拝時間|開門|拝観時間|開館時間|通年|24時間|冬の参拝|お朝事|金剛峯寺")


class Site:
    def __init__(self, root, site, apps, css_v, posts, photos):
        self.root, self.site, self.apps, self.css_v, self.posts, self.photos = root, site, apps, css_v, posts, photos
        self.used_areas = [k for k in AREAS if any(p["area"] == k for p in posts)]
        self.today = datetime.now(JST)
        # 路線の順(北から南へ。都道府県の順、同じ県は名前の順)
        self.route = sorted(posts, key=lambda p: (p["_pref"], p["place"]))
        for i, p in enumerate(self.route):
            p["_no"] = i + 1
        for p in posts:      # 本文を先に組む(行事カレンダーから、記事の行事のところへ直接つなぐため)
            p["_body"] = self.insert(p, place_products(p, site.get("aff") or {}))
            p["_ev"] = "#events" if 'id="events"' in p["_body"][0] else (re.search(r'href="(#[^"]+)">行事の日にち', p["_body"][1]) or [None, ""])[1]

    def head_nav(self, cur="", chap=""):
        on = lambda k: ' aria-current="page"' if cur == k else ""
        dot = lambda k: f'<a href="{BASE}area/{k}/"{on(k)}><i style="background:{AREAS[k][2]}"></i>{AREAS[k][1]}</a>'
        links = "".join(dot(k) for k in self.used_areas)
        return f"""<header class="tv-head"><div class="tv-w tv-head-in">
  <a class="tv-logo" href="{BASE}" aria-label="{NAME} トップへ">{mark(28)}<span class="tv-logo-t"><span class="tv-logo-n">旅の手帖</span><span class="tv-logo-m">Myon Travel</span></span></a>
  <nav class="tv-nav" id="tv-nav" aria-label="Myon Travel のメニュー"><a href="{BASE}"{on("top")} class="tv-nav-top">トップ</a><a href="{BASE}#line">路線図</a>
    <details class="sd-drop tv-drop"><summary{' class="cur"' if cur in AREAS else ''}>地方</summary><div>{links}</div></details>
    <a href="{BASE}events/"{on("events")}>行事カレンダー</a><a href="{BASE}list/"{on("list")}>すべての駅</a><a href="{BASE}list/?mine=saved" class="tv-nav-top sd-mylink sd-mypc">行きたい駅<small></small></a>
    <div class="tv-nav-areas"><p>地方からえらぶ</p>{links}</div>
    <a class="tv-nav-myon" href="/">Myon トップへ <span aria-hidden="true">↗</span></a></nav>
  <a class="sd-go tv-go" href="{BASE}list/#q">{side.ICON}<span>さがす</span></a>
  <button type="button" class="tv-menu-btn" aria-expanded="false" aria-controls="tv-nav"><span aria-hidden="true"><i></i><i></i></span>メニュー</button>
</div>{chap}<div class="tv-bar" aria-hidden="true"><i></i></div></header>"""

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
    <div class="tv-board-col"><p class="tv-board-h">のりば</p><ul class="tv-board-areas">{areas}<li><a href="{BASE}events/">行事カレンダー</a></li><li><a href="{BASE}list/">すべての駅</a></li><li><a class="sd-mylink" href="{BASE}list/?mine=saved">行きたい駅<small></small></a></li></ul></div>
    <div class="tv-board-col"><p class="tv-board-h">Myon</p><ul><li><a href="/">Myon トップ</a></li><li><a href="/apps/">{len(self.apps)}の無料アプリ</a></li><li><a href="/natural/">Myon Natural</a></li><li><a href="/follow/">新着を受け取る</a></li><li><a href="{BASE}credits/">写真のクレジット</a></li><li><a href="/privacy/">プライバシーポリシー</a></li><li><a href="{BASE}feed.xml">RSS(Travel)</a></li></ul></div>
  </div>
  <p class="tv-copy"><span class="tv-copy-tk">&copy; {self.today.year} Myon ミュオン</span><span>{LINE} ・ 全{len(self.posts)}駅</span></p>
  </div>
</footer>"""

    def page(self, title, body, desc, path, cur="", og_type="website", ld=None, og_image=None, chap=""):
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
{side.HEAD_JS}
{side.css(self.root)}
<link rel="stylesheet" href="/assets/travel.css?v={self.css_v}">
{lds}</head>
<body class="tv" data-side="travel" data-base="{BASE}">
<a class="tv-skip" href="#tv-main">本文へ移動</a>
{self.head_nav(cur, chap)}
<main id="tv-main">
{body}
</main>
{self.foot()}
{side.script(self.root)}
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

    def cr(self, ph, link=True):
        return f'<span class="tv-cr">{credit(ph, link)}</span>' if ph else ""

    def where(self, p):
        return f'{esc(p["pref"])}・{KINDS[p["kind"]]}'

    def card(self, p, big=False, i=0, why="", info=False):
        """記事のカード。全体がひとつのリンク(写真の撮影者は文字だけで添え、リンクは記事の中とクレジットのページに置く)。スマホでは写真を左に置いた横並び。"""
        a, b = side.split_title(p["title"])
        sizes = "(max-width:720px) 100vw, 60vw" if big else "(max-width:720px) 120px, (max-width:960px) 50vw, 400px"
        return (f'<article class="tv-card{" big" if big else " sd-c2"} rv" style="--d:{(i % 3) * 0.06:.2f}s;--c:{AREAS[p["area"]][2]}" data-p="{esc(p["slug"])}"><a href="{BASE}{esc(p["slug"])}/">'
                f'<span class="tv-card-ph">{self.ph(p.get("photo"), p["scene"], p["slug"], sizes, sky=p["sky"], H=300)}{self.cr(p.get("photo"), False)}</span>'
                f'<span class="tv-card-b">' + (f'<span class="tv-why">{esc(why)}</span>' if why else "") +
                f'<span class="tv-card-meta">{st_no(p["_no"])}<span class="tv-card-st"><b class="jp">{phrase.jp(p["place"])}</b><small>{self.where(p)}</small></span></span>'
                f'<span class="tv-card-t">{side.title(p["title"])}</span>'
                + (f'<span class="tv-card-d">{esc(p["description"])}</span>' if big else "") + (self.brief(p) if info else "") +
                f'<span class="tv-card-more sd-m"><time datetime="{p["date"]}">{fmt_date(p["date"])}</time><span>約{p["_min"]}分</span></span></span></a></article>')

    def brief(self, p):
        """地方のページのカードに添える、時間と最寄り駅。"""
        out = ""
        for r, k in ((MINE, "時間"), (re.compile("最寄り駅|バス|行き方|アクセス|電車"), "行き方")):
            x = next((x for x in p["info"] if r.search(str(x.get("k"))) and (k == "行き方" or re.search(r"\d", str(x.get("v"))))), None)
            if not x and k == "時間":      # 三山のように、場所ごとに時間がちがうとき
                y = next((x for x in p["info"] if re.search(r"(?:参拝|開門|拝観|受付)時間.*\d:\d", str(x.get("v")))), None)
                x = {"v": f'{y["k"]} {y["v"]}'} if y else None
            if k == "時間" and x and "お朝事" in str(x.get("k", "")):      # お朝事は法要の始まる時刻なので、内陣に入れる時間があればそちらを出す
                x = next((y for y in p["info"] if "内陣" in str(y.get("k"))), x)
            if x:
                lab = "内陣" if k == "時間" and "内陣" in str(x.get("k", "")) else "お朝事" if k == "時間" and "お朝事" in str(x.get("k", "")) else k
                v = str(x["v"])
                v = (self.months(v) if k == "時間" else "") or self.short(v)
                out += f'<span><b>{lab}</b><span>{side.nb(esc(v))}</span></span>'
                if k == "時間" and self.ny(p):
                    out += f'<span><b>正月</b><span>{side.nb(esc(re.split(r"。", self.ny(p))[0]))}</span></span>'
            elif k == "時間" and p["kind"] in ("shrine", "temple"):      # 時間がわからない駅は、わかっている正月のことだけを出す
                y = next((x for x in p["info"] if re.search("館|殿|授与所", str(x.get("k"))) and re.search(r"\d:\d\d〜\d", str(x.get("v")))), None)      # 境内の時間が載っていないときは、わかっている建物の時間だけを出す
                if y:
                    out += f'<span><b>{esc(re.split("・", str(y["k"]))[0])}</b><span>{side.nb(esc(re.search(r"[0-9]{1,2}:[0-9]{2}〜[0-9]{1,2}:[0-9]{2}", str(y["v"])).group(0)))}</span></span>'
                if self.ny(p):
                    out += f'<span><b>正月</b><span>{side.nb(esc(re.split(r"。", self.ny(p))[0]))}</span></span>'
        return f'<span class="tv-card-i">{out}</span>' if out else ""

    def map(self, posts):
        """聖地線の路線図。パソコン幅は折り返す路線(1段に COLS 駅)、スマホ幅は地方ごとにまとめた駅の一覧。"""
        st = [p for p in self.route if p in posts]
        n = len(st)
        COLS = 6 if n > 6 else max(n, 3)      # 6駅までは、1段に広く並べる
        rows = [st[i:i + COLS] for i in range(0, n, COLS)]
        out = ""
        for r, row in enumerate(rows):
            rev = r % 2 == 1
            m = len(row)
            c0 = COLS - m + 1 if rev else 1  # 使う最初の列
            left = (c0 - .5) / COLS * 100
            right = (c0 + m - 1.5) / COLS * 100
            turn = f'<li class="tv-turn {"l" if rev else "r"}" aria-hidden="true"></li>' if r < len(rows) - 1 else ""
            items = ""
            for j, p in enumerate(row):
                k = r * COLS + j
                col = COLS - j if rev else j + 1
                term = "起点" if k == 0 else ("終点" if k == n - 1 and n > 1 else "")
                items += (f'<li class="tv-st" style="grid-column:{col};--c:{AREAS[p["area"]][2]}"><a href="{BASE}{esc(p["slug"])}/">'
                          f'<span class="tv-st-top">{st_no(p["_no"])}' + (f'<span class="tv-st-term">{term}</span>' if term and n == len(self.posts) else "") + '</span>'
                          f'<span class="tv-st-dot" aria-hidden="true"></span>'
                          f'<span class="tv-st-n jp">{phrase.jp(p["_name"])}</span>'
                          f'<span class="tv-st-p">{icon(p["kind"], 14)}{esc(p["pref"])}</span></a></li>')
            out += f'<ol class="tv-row{" rev" if rev else ""}" style="--k:{COLS};--l:{left:.3f}%;--r:{right:.3f}%" start="{r * COLS + 1}">{items}{turn}</ol>'
        v = ""
        ks = [k for k in self.used_areas if any(p["area"] == k for p in st)]
        for k in ks:
            li = "".join(f'<li><a href="{BASE}{esc(p["slug"])}/">{st_no(p["_no"])}<span class="tv-vst"><b class="jp">{phrase.jp(p["_name"])}</b><small>{icon(p["kind"], 13)}{esc(p["pref"])}</small></span></a></li>' for p in st if p["area"] == k)
            v += f'<div class="tv-vm" style="--c:{AREAS[k][2]}">' + (f'<p class="tv-vm-h"><a href="{BASE}area/{k}/">{AREAS[k][1]} <span aria-hidden="true">→</span></a></p>' if len(ks) > 1 else "") + f'<ol>{li}</ol></div>'
        legend = "".join(f'<li><a href="{BASE}area/{k}/"><i style="background:{AREAS[k][2]}"></i>{AREAS[k][1]}</a></li>' for k in ks) if len(ks) > 1 else ""
        kinds = "".join(f'<li>{icon(k, 16)}{KINDS[k]}</li>' for k in KINDS if any(p["kind"] == k for p in st))
        return (f'<div class="tv-map"><div class="tv-map-h"><p class="tv-map-name"><span class="tv-map-sw" aria-hidden="true"></span>{LINE}</p>'
                f'<p class="tv-map-sub">北から南へ ・ {"全" if n == len(self.posts) else ""}{n}駅</p><svg class="tv-compass" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18" fill="none" stroke="currentColor" stroke-width="1"/><path d="M20 5 L24 20 L20 17 L16 20Z" fill="currentColor"/><path d="M20 35 L24 20 L20 23 L16 20Z" fill="none" stroke="currentColor"/><text x="20" y="4" text-anchor="middle" font-size="5" fill="currentColor">N</text></svg></div>'
                f'<div class="tv-map-rows">{out}</div><div class="tv-vmap">{v}</div>'
                f'<div class="tv-map-foot">' + (f'<ul class="tv-legend" aria-label="地方の色">{legend}</ul>' if legend else "") + f'<ul class="tv-legend tv-legend-k" aria-label="駅の記号">{kinds}</ul></div></div>')

    def line(self, posts):
        return (f'<section class="tv-sec tv-line" id="line"><div class="tv-w">'
                f'<div class="tv-sec-h rv"><p class="tv-lab">Route map</p><h2>聖地線 路線図</h2><p>気になる駅で降りてください。</p></div>'
                f'<div class="rv">{self.map(posts)}</div>'
                f'<p class="tv-line-note">駅は、記事がふえるたびに少しずつ開業していきます。</p></div></section>')

    # ---------- 行事 ----------
    def all_events(self, posts):
        ev = [(ev_next(e, self.today), p, e) for p in posts for e in p["events"] if e["d"]]
        return sorted([x for x in ev if x[0]], key=lambda x: (x[0], x[1]["_no"]))

    def ev_item(self, p, e, place=True):
        d = f' data-d="{e["d"]}"' + (f' data-to="{e["to"]}"' if e["to"] else "") if e["d"] else (f' data-z="{e["z"]}"' if e.get("z") else "")
        note = f'<small class="jp">{phrase.jp(e["n"])}</small>' if e.get("n") else ""
        care = f'<em>{esc(e["k"])}</em>' if e.get("k") else ""
        yr = f'<small>{e["d"][:4]}年</small>' if len(e["d"]) == 10 else ('<small>毎年</small>' if e["d"] else "<small>時期</small>")
        t = f'<b class="jp">{phrase.jp(e["t"])}</b>'
        if place:
            return (f'<li{d} data-f="area:{p["area"]}"><a href="{BASE}{esc(p["slug"])}/{p.get("_ev") or ""}"><span class="tv-tt-d">{yr}{ev_date(e)}</span><span class="tv-tt-b">{care}{t}{note}<span class="tv-tt-p">{icon(p["kind"], 13)}{esc(p["_name"])}<i>{esc(p["pref"])}</i></span></span><span class="w"></span></a></li>')
        return f'<li{d}{" class=care" if care else ""}><span class="tv-tt-d">{yr}{ev_date(e)}</span><span class="tv-tt-b">{care}{t}{note}</span><span class="w"></span></li>'

    def soon(self, posts, n, h="発車案内", more=True, area=""):
        """近づいている行事(作ったときの順で並べ、開いた日に合わせて side.js が並べ直す)。"""
        ev = self.all_events(posts)
        if not ev:
            return ""
        li = "".join(self.ev_item(p, e) for _, p, e in ev[:max(n * 6, 30)])
        li = re.sub(r"<li", "<li hidden", li)
        li = re.sub(r"<li hidden", "<li", li, count=n)
        return (f'<div class="tv-dep"><p class="tv-dep-h"><span>{h}</span><span>近づいている行事</span></p><ol class="tv-tt" data-soon="{n}">{li}</ol>'
                + (f'<p class="tv-dep-f"><a href="{BASE}events/{area}">{"この地方の" if area else ""}行事カレンダーを見る <span aria-hidden="true">→</span></a></p>' if more else "") + '</div>')

    def events_page(self, posts):
        ev = [(p, e) for p in self.route for e in p["events"]]
        m0, y0 = self.today.month, self.today.year
        out, nav, total = "", "", 0

        def on(e, y, m):
            """年の決まっている行事は、その年の月にだけ出す。"""
            if len(e["d"]) != 10:
                return m in ev_months(e)
            return e["d"][:7] <= f"{y}-{m:02d}" <= (e["to"] or e["d"])[:7]
        for i in range(12):
            m, y = (m0 - 1 + i) % 12 + 1, y0 + (m0 - 1 + i) // 12
            xs = sorted([(p, e) for p, e in ev if on(e, y, m)], key=lambda x: (2 if x[1]["m"] != m and not (x[1]["to"] and int(x[1]["to"][-5:-3]) == m and int(x[1]["to"][-2:]) <= 4 and x[1]["d"][-2:] >= "25") else (1 if x[1]["m"] == m else 0), x[1]["d"][-2:] or "99", 1 if x[1]["to"] else 0, x[0]["_no"]))
            k = next((j for j, (p, e) in enumerate(xs) if e["m"] != m and j and (xs[j - 1][1]["m"] == m)), None)
            total += len(xs)
            nav += f'<a href="#m{m}">{m}月<small>{len(xs)}件</small></a>' if xs else f'<span>{m}月</span>'
            if xs:
                out += f'<section class="tv-mon sd-fg" id="m{m}" data-m="{m}"><h2><b>{m}</b>月<small>{y}年</small></h2><ol class="tv-tt">{"".join(('<li class="tv-cont" aria-hidden="true">前の月から続いているもの</li>' if j == k else "") + self.ev_item(p, e) for j, (p, e) in enumerate(xs))}</ol></section>'
        ab = "".join(f'<button type="button" data-k="area" data-v="{k}" aria-pressed="false"><i style="background:{AREAS[k][2]}"></i>{AREAS[k][1]}</button>' for k in self.used_areas if any(p["area"] == k for p, _ in ev))
        body = f"""<section class="tv-sec tv-listp"><div class="tv-w tv-narrow">
<p class="tv-crumb"><a href="{BASE}">{NAME}</a> / 行事カレンダー</p>
<h1 class="tv-h1">行事カレンダー</h1><p class="tv-lead-s">{len(self.posts)}の駅の祭りや神事を、月ごとに並べました。えらぶと、その場所の記事が開きます。</p>
<div class="sd-fs"><div class="sd-f"><span id="e-a">地方</span><div role="group" aria-labelledby="e-a"><button type="button" data-k="area" data-v="" aria-pressed="true">すべて</button>{ab}</div></div></div>
<nav class="tv-mons" aria-label="月へ移動">{nav}</nav>
<p class="tv-care">日にちは、それぞれの記事を書いたときに公式や公的な資料で確かめたものです。年によって変わることがあるので、お出かけ前に各公式サイトでご確認ください。</p>
<p class="sd-count vh" role="status">{total}件</p>
<div class="sd-figs" data-u="件">{out}</div>
</div></section>"""
        return self.page("祭りと神事の行事カレンダー", body, f"{NAME} で紹介している{len(self.posts)}か所の神社・寺・聖地の祭りや神事を、月ごとに並べた行事カレンダーです。", f"{BASE}events/", cur="events")

    # ---------- さがす ----------
    def row(self, p):
        ms = sorted({m for e in p["events"] for m in ev_months(e)})
        f = " ".join([f'kind:{p["kind"]}', f'area:{p["area"]}'] + [f"m:{m}" for m in ms] + (["near:1"] if 0 < walk_min(p) <= 10 else []))
        evs = "".join(f'<span class="tv-rw-e" data-on="m:{m}" hidden>' + "".join(f'<span><b>{ev_date(e, True)}</b>{esc(e["t"])}</span>' for e in p["events"] if m in ev_months(e)) + "</span>" for m in ms)
        return (f'<li class="sd-row tv-rw" data-p="{esc(p["slug"])}" data-f="{f}"{f' data-w="{walk_min(p)}"' if walk_min(p) else ""} style="--c:{AREAS[p["area"]][2]}"><a href="{BASE}{esc(p["slug"])}/"><span class="tv-rw-ph">{self.ph(p.get("photo"), p["scene"], p["slug"], "160px", sky=p["sky"], H=300)}</span>'
                f'<span class="tv-rw-b"><span class="tv-rw-k">{st_no(p["_no"])}<b>{esc(p["_name"])}</b><small>{self.where(p)}</small></span>{side.title(p["title"])}{evs}{self.brief(p)}<span class="sd-m"><time datetime="{p["date"]}">{fmt_date(p["date"])}</time><span>約{p["_min"]}分</span></span></span></a></li>')

    def finder(self, posts):
        kd = "".join(f'<button type="button" data-k="kind" data-v="{k}" data-n="{v}" aria-pressed="false">{icon(k, 16)}{v}<small></small></button>' for k, v in KINDS.items() if any(p["kind"] == k for p in posts))
        ar = "".join(f'<button type="button" data-k="area" data-v="{k}" data-n="{AREAS[k][1]}" aria-pressed="false"><i style="background:{AREAS[k][2]}"></i>{AREAS[k][1]}<small></small></button>' for k in self.used_areas)
        have = {m for p in posts for e in p["events"] for m in ev_months(e)}
        mo = "".join(f'<button type="button" data-k="m" data-v="{m}" data-n="{m}月に行事" aria-pressed="false">{m}月<small></small></button>' for m in [(self.today.month - 1 + i) % 12 + 1 for i in range(12)] if m in have)
        near = '<button type="button" data-k="near" data-v="1" data-n="駅から歩いて10分まで" aria-pressed="false">駅から歩いて10分まで<small></small></button>'
        grp = lambda i, t, b: f'<div class="sd-f"><span id="f-{i}">{t}</span><div{" class=g6" if i == "m" else ""} role="group" aria-labelledby="f-{i}">{b}</div></div>'
        return (f'{side.form(BASE, "list", "例: 初詣、京都")}<p class="sd-emp" hidden>行きたい駅は、まだありません。記事の「行きたい駅に入れる」を押すと、この端末のここに並びます。下は、すべての駅です。</p><button type="button" class="sd-fold" hidden aria-expanded="true">しぼりこみ<small>種類・地方・行事の月・しるし</small></button>'
                f'<div class="sd-fs">{grp("k", "種類", kd)}{grp("a", "地方", ar)}{grp("m", "行事の月", mo)}{grp("n", "行きやすさ", near)}<div class="sd-f sd-mine" hidden><span id="f-me">しるし</span><div role="group" aria-labelledby="f-me"><button type="button" data-k="mine" data-v="saved" data-n="行きたい駅" aria-pressed="false" hidden>行きたい駅<small></small></button><button type="button" data-k="mine" data-v="half" data-n="読みかけ" aria-pressed="false" hidden>読みかけ<small></small></button><button type="button" data-k="mine" data-v="new" data-n="新着" aria-pressed="false" hidden>前に来てからの新着<small></small></button></div></div></div>'
                f'<div class="sd-list" data-src="{BASE}search.json"><div class="sd-bar"><p class="sd-count" role="status">{len(posts)}本(新しい順)</p><button type="button" class="sd-clear" hidden>条件を消す</button></div>'
                f'<div class="sd-none" hidden><p>見つかりませんでした。短い言葉でためすか、地方からえらんでみてください。</p><ul>{"".join(f'<li><a href="{BASE}list/?area={k}"><i style="background:{AREAS[k][2]}"></i>{AREAS[k][1]}</a></li>' for k in self.used_areas)}</ul><p><a class="sd-main" href="/articles/">Myon 全体の記事とアプリからさがす →</a></p></div>'
                f'<ul class="sd-rows">{"".join(self.row(p) for p in posts)}</ul></div>')

    def list_page(self, posts):
        body = (f'<section class="tv-sec tv-listp"><div class="tv-w tv-narrow"><p class="tv-crumb"><a href="{BASE}">{NAME}</a> / すべての駅</p>'
                f'<h1 class="tv-h1">すべての駅</h1><p class="tv-lead-s">場所や行事の名前、県、ひらがなでもさがせます。しおりの絵を押すと「行きたい駅」に残ります。</p>{self.finder(posts)}'
                f'<p class="tv-crline"><a href="{BASE}credits/">写真の撮影者とライセンス</a></p></div></section>')
        return self.page("すべての駅をさがす", body, f"{NAME} で紹介している{len(posts)}か所の神社・寺・巡礼の道・自然の聖地を、言葉・種類・地方・行事の月でさがせる一覧です。", f"{BASE}list/", cur="list")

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
        for k, v in AREAS.items():
            ps = [p for p in posts if p["area"] == k]
            if not ps:
                later.append(v[1])
                continue
            ph = self.area_photo(k, ps)
            names = "・".join(dict.fromkeys(p["_name"] for p in sorted(ps, key=lambda p: p["_no"])))
            cards += (f'<li class="tv-ar rv" style="--c:{v[2]}"><a href="{BASE}area/{k}/"><span class="tv-ar-ph">{self.ph(ph, "torii", "area-" + k, "(max-width:720px) 50vw, 400px", H=320)}</span>{self.cr(ph, False)}'
                      f'<span class="tv-ar-b"><b>{v[1]}</b><span class="tv-ar-n">{len(ps)}駅</span><span class="tv-ar-pl">{esc(names)}</span></span></a></li>')
        soon = f'<p class="tv-soon">これから開業する地方: {"、".join(later)}</p>' if later else ""
        return (f'<section class="tv-sec tv-areas" id="areas"><div class="tv-w">'
                f'<div class="tv-sec-h rv"><p class="tv-lab">Areas</p><h2>地方からえらぶ</h2></div>'
                f'<ul class="tv-ar-grid">{cards}</ul>{soon}</div></section>')

    # ---------- ページ ----------
    def index(self, posts):
        first, rest = (posts[0], posts[1:CARDS]) if posts else (None, [])
        if first:
            latest = (f'<div class="tv-lead-story">{self.card(first, big=True)}</div>'
                      + (f'<div class="tv-grid">{"".join(self.card(p, i=i) for i, p in enumerate(rest))}</div>' if rest else ""))
        else:
            latest = '<p class="tv-empty">最初の旅の記事を準備中です。</p>'
        hero_ph = self.photos["hero"] or (first or {}).get("photo")
        near = [e for _, _, e in self.all_events(posts)[:1]]
        eg = [("初詣", "q=初詣")] if self.today.month in (12, 1) else [(f"{self.today.month}月の行事", f"m={self.today.month}")]
        eg += [("古道を歩く", "kind=trail"), ("京都", "q=京都"), ("駅から歩いて10分", "near=1")] if any(p["kind"] == "trail" for p in posts) else [("神社", "kind=shrine")]
        eg = "".join(f'<a href="{BASE}list/?{"&amp;".join(k + "=" + quote(v) for k, v in [q.split("=")])}">{t}</a>' for t, q in eg)
        body = f"""<section class="tv-hero">
  <svg class="tv-hero-rail" viewBox="0 0 1200 600" preserveAspectRatio="none" aria-hidden="true"><path d="M-20 470 C 220 420, 300 560, 520 500 S 860 300, 1220 360" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="2 10" stroke-linecap="round"/><path d="M-20 140 C 260 200, 420 60, 700 120 S 1040 220, 1220 90" fill="none" stroke="currentColor" stroke-width="1" stroke-dasharray="1 7" stroke-linecap="round"/></svg>
  <div class="tv-w tv-hero-in">
    <div class="tv-hero-text">
      <p class="tv-lab tv-hero-lab"><span>聖地をめぐる旅の手帖</span>Myon Travel</p>
      <h1>{''.join(f'<span class="tv-l" style="--d:{i * 0.14:.2f}s"><span>{esc(x)}</span></span>' for i, x in enumerate(CATCH))}</h1>
      <p class="tv-hero-p">神社やお寺、巡礼の道。参拝の順路と作法、時間や行き方、季節の行事を、公式の情報で確かめて一駅ずつお届けします。</p>
      {side.form(BASE, "top", "例: 初詣、京都")}
      <p class="sd-eg"><span>たとえば</span>{eg}</p>
      <section class="sd-again" aria-label="前の続き" data-ids="{' '.join(p['slug'] for p in posts)}" data-info="{esc(json.dumps({p['slug']: self.hours(p) for p in posts if self.hours(p)}, ensure_ascii=False))}" hidden><ul></ul></section>
    </div>
    <div class="tv-hero-vis">
      <figure class="tv-hero-ph"><div class="tv-hero-ph-in">{self.ph(hero_ph, "steps", "myon-travel-hero", "(max-width:960px) 92vw, 460px", eager=True, H=300)}</div>
        <figcaption>{esc(hero_ph["place"]) if hero_ph and hero_ph.get("place") else ""}{self.cr(hero_ph)}</figcaption></figure>
      <div class="tv-ticket tv-hero-ticket" aria-hidden="true">
        <p class="tv-tk-k">{LINE} ・ 乗車券</p>
        <p class="tv-tk-route"><span>日常</span><i>→</i><span>聖地</span></p>
        <p class="tv-tk-row"><span>経由</span>鳥居・参道・石段</p>
        <p class="tv-tk-row"><span>有効</span>心が静まるまで</p>
        {seal("旅", 56, rot=8)}
      </div>
    </div>
  </div>
</section>

<section class="tv-deps" aria-label="近づいている行事"><div class="tv-w">{self.soon(posts, 4)}</div></section>

{self.line(posts)}

<section class="tv-sec tv-stories" id="stories"><div class="tv-w">
  <div class="tv-sec-h rv"><p class="tv-lab">Journeys</p><h2>新しい旅の記事</h2></div>
  {latest}
  <p class="tv-back"><a class="tv-btn" href="{BASE}list/">すべての駅({len(posts)})を見る <span aria-hidden="true">→</span></a></p>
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
        return self.page(NAME, body, f"聖地とスピリチュアルな旅の手帖。{places}など、神社やお寺、巡礼の道の歩き方と参拝の作法、季節の行事を、公式の情報で確かめて紹介します。", BASE, cur="top", ld=ld,
                         og_image=_thumb(hero_ph, 1920 if hero_ph["w"] > 1920 else hero_ph["w"]) if hero_ph else None)

    def area(self, k, posts):
        v = AREAS[k]
        ps = sorted([p for p in posts if p["area"] == k], key=lambda p: p["_no"])      # 路線図と同じ、駅の番号の順
        more = f'<ul class="sd-rows tv-more">{"".join(self.row(p) for p in ps[CARDS - 1:])}</ul>' if ps[CARDS - 1:] else ""
        grid = (f'<div class="tv-sec-h"><h2>{v[1]}の旅 {len(ps)}本</h2></div>'
                f'<div class="tv-grid{" g2" if len(ps) in (2, 4) else ""}">{"".join(self.card(p, i=i, info=True) for i, p in enumerate(ps[:CARDS - 1]))}</div>{more}')
        others = "".join(f'<a href="{BASE}area/{kk}/"><i style="background:{AREAS[kk][2]}"></i>{AREAS[kk][1]}</a>' for kk in self.used_areas if kk != k)
        prefs = "・".join(dict.fromkeys(p["pref"] for p in sorted(ps, key=lambda p: p["_pref"])))
        ph = self.area_photo(k, ps)
        soon = self.soon(ps, 3, h=f"{v[1]}の行事", area=f"?area={k}")
        body = f"""<section class="tv-page-h" style="--c:{v[2]}">
  <figure class="tv-page-ph">{self.ph(ph, "torii", "area-" + k, "100vw", eager=True, H=300)}{self.cr(ph)}</figure>
  <div class="tv-w tv-page-h-in">
    <p class="tv-crumb"><a href="{BASE}">{NAME}</a> / {v[1]}</p>
    <h1>{v[1]}</h1><p class="tv-page-lead">{esc(v[3])}<br>{esc(prefs)}の{len(ps)}駅。</p>
  </div>
</section>
<div class="tv-w tv-otherb"><p class="tv-other"><span>ほかの地方</span>{others}</p></div>
<section class="tv-sec tv-sec-map"><div class="tv-w">{self.map(ps)}{soon}</div></section>
<section class="tv-sec tv-areap"><div class="tv-w">{grid}<p class="tv-back"><a class="tv-btn" href="{BASE}#line">路線図にもどる</a></p></div></section>"""
        ld = [{"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": self.site["name"], "item": self.site["url"] + "/"},
            {"@type": "ListItem", "position": 2, "name": NAME, "item": self.site["url"] + BASE},
            {"@type": "ListItem", "position": 3, "name": v[1], "item": f"{self.site['url']}{BASE}area/{k}/"}]}]
        return self.page(f"{v[1]}の聖地と旅", body, f"{NAME}の「{v[1]}」の記事一覧。{prefs}の神社やお寺、巡礼の道の歩き方と参拝の作法を紹介します。", f"{BASE}area/{k}/", cur=k, ld=ld,
                         og_image=_thumb(ph, 1920 if ph["w"] > 1920 else ph["w"]) if ph else None)

    # ---------- 記事 ----------
    def ekimei(self, p):
        """駅名標: 前の駅 ← この駅 → 次の駅。"""
        i = p["_no"] - 1
        prev = self.route[i - 1] if i > 0 else None
        nxt = self.route[i + 1] if i + 1 < len(self.route) else None
        one = lambda q, d: (f'<a class="tv-ek-{d}" href="{BASE}{esc(q["slug"])}/"><span class="tv-ek-arw" aria-hidden="true">{"←" if d == "p" else "→"}</span><span><small>{"前の駅" if d == "p" else "次の駅"}</small>{esc(q["_name"])}</span></a>' if q
                            else f'<span class="tv-ek-{d} off">{"起点の駅" if d == "p" else "終点の駅"}</span>')
        return (f'<nav class="tv-ekimei" aria-label="となりの駅" style="--c:{AREAS[p["area"]][2]}"><div class="tv-ek-main">{st_no(p["_no"])}<p class="tv-ek-name">{esc(p["_name"])}</p>'
                f'<p class="tv-ek-sub">{icon(p["kind"], 15)}{esc(p["pref"])} ・ {KINDS[p["kind"]]} ・ {LINE}</p></div>'
                f'<div class="tv-ek-bar">{one(prev, "p")}{one(nxt, "n")}</div></nav>')

    def months(self, v):
        """月で変わる時間を、今月の分だけにする(20日を過ぎたら来月の分も)。月で変わらないときは空。"""
        m = self.today.month
        a, b = this_month(v, m), this_month(v, m % 12 + 1)
        return (f"{m}月は{a[1]}" + (f"、{m % 12 + 1}月は{b[1]}" if self.today.day >= 20 and b and b[1] != a[1] else "")) if a else ""

    @staticmethod
    def short(v):
        """1文目だけ。短すぎるときは2文目まで、長いときは「〜分」までで切る。"""
        a = [x for x in re.split(r"(?<=。)", v) if x]
        s = a[0] if len(a[0]) > 7 or len(a) < 2 else a[0] + a[1]
        if len(a) > 1 and s == a[0] and "時間" in s and not re.search(r"\d:\d", s) and re.search(r"\d:\d", a[1]):
            s = a[0] + a[1]
        s = s.rstrip("。") + (")" if s.count("(") > s.count(")") else "")      # かっこの中の「。」で切れたとき
        m = re.match(r"^.{8,}?分(?=、)", s) if len(s) > 45 else None
        return (m.group(0) if m else s).rstrip("。")

    def ny(self, p):
        """お正月の時間や混み具合。12月と1月だけ出す(front matter の newyear、または「正月の開門」の行)。"""
        if self.today.month not in (12, 1):
            return ""
        return str(p.get("newyear") or next((x["v"] for x in p["info"] if re.search("正月", str(x.get("k")))), ""))

    def hours(self, p):
        """トップの「行きたい駅」に添える、時間の1行。"""
        x = next((x for x in p["info"] if x.get("k") and MINE.search(str(x["k"])) and re.search(r"\d", str(x.get("v", "")))), None)
        if not x:
            x = next((x for x in p["info"] if re.search(r"(?:参拝|開門|拝観|受付)時間.*\d:\d", str(x.get("v")))), None)
        if not x:
            return ("お正月: " + re.split("。", self.ny(p))[0]) if self.ny(p) else ""
        v = str(x["v"])
        s = f'{x["k"]}: ' + (self.months(v) or re.split(r"。", v)[0])
        n = re.search(r"正月[^)）、。]*変更[^)）、。]*", v)
        return s + ((" / お正月: " + re.split("。", self.ny(p))[0]) if self.ny(p) else (f"({n.group(0)})" if n and self.today.month in (12, 1) else ""))

    def official(self, p):
        """公式の案内のページ(参考にした資料の中から選ぶ)。なければ、観光協会や県のページ。それもなければ None。"""
        ok = [s for s in p["sources"] if s.get("url") and not str(s["url"]).lower().endswith(".pdf")
              and ("公式" in s["name"] or str(s["name"]).startswith(p["_name"])) and not re.match(r"観光庁|日本政府|文化庁", s["name"])]
        ok.sort(key=lambda s: "英語" in s["name"] or bool(re.search(r"/en(glish)?/", s["url"])))
        if not ok:
            s = next((s for s in p["sources"] if s.get("url") and re.search(r"観光協会|観光連盟|観光推進機構|市|町|県", s["name"]) and not re.match(r"観光庁|日本政府|文化", s["name"])), None)
            return (s["url"], re.split(r"[「(（]", s["name"])[0].strip(), "", "現地の案内") if s else None
        s = ok[0]
        nm = re.split(r"[「(（]", s["name"])[0].strip()
        nm = re.sub(r"\s*公式(?:サイト|ホームページ)?.*$", "", nm).strip() or p["_name"]
        return s["url"], nm, "(英語)" if "英語" in s["name"] or re.search(r"/en(glish)?/", s["url"]) else "", "公式サイト"

    def ticket(self, p):
        """旅のきっぷ: 時間 → 料金 → 行き方 → かかる時間 → そのほか、の順に並べる。"""
        rows = [x for x in p["info"] if x.get("k")]
        if not rows:
            return ""

        def key(x):
            k = str(x["k"])
            if x.get("ny") or "正月" in k:
                return 0
            if k == "所在地":
                return 5
            for i, (_, _, r) in enumerate(TK):
                if (i != 1 or True) and r.search(k):
                    return i
            return 4
        rows = sorted(rows, key=key)
        of = self.official(p)
        if p["kind"] in ("shrine", "temple") and not any(MINE.search(str(x["k"])) for x in rows):
            rows.insert(0, {"k": "参拝時間", "v": "", "h": (f'<a href="{esc(of[0])}" target="_blank" rel="noopener">{of[3]}で確かめる</a>' if of else "お出かけ前に現地の案内でご確認ください")})
        if p.get("newyear") and self.ny(p):      # お正月のことは、時間のすぐ下に(12月と1月だけ)
            rows.insert(next((i + 1 for i, x in enumerate(rows) if MINE.search(str(x["k"]))), 0), {"k": "お正月", "v": p["newyear"], "ny": 1})

        def val(x):
            v = side.nb(esc(x.get("v", "")))
            t = this_month(str(x.get("v", "")), self.today.month) if MINE.search(str(x["k"])) else None
            return side.nb(esc(x["v"]).replace(esc(t[0]), f'<b class="tv-tk-now">{esc(t[0])}</b>', 1)) if t else v
        # スマホでは、時間・お正月・行き方の行だけを先に見せて、残りは「ほかの○項目」で開く
        first = [x for x in rows if x.get("ny") or MINE.search(str(x["k"]))][:2]
        first += [x for x in rows if x not in first and TK[2][2].search(str(x["k"]))][:1]
        if len(first) < 2 and len(rows) > 4:
            first = rows[:3]
        elif len(first) < 2 or len(rows) - len(first) < 2:
            first = rows
        more = [x for x in rows if x not in first]
        one = lambda xs: "".join(f'<div class="tv-tk-r{" ny" if x.get("ny") else ""}{"" if x in first else " x"}{" go" if x in first and not x.get("ny") and not MINE.search(str(x["k"])) else ""}"><dt class="jp">{phrase.jp(x["k"])}</dt><dd>{x.get("h") or val(x)}{f'<a class="tv-tk-u" href="{esc(x["url"])}" target="_blank" rel="noopener">公式サイト</a>' if x.get("url") else ""}</dd></div>' for x in xs)
        sub = [x for x in rows if key(x) >= 4]      # 時間・料金・行き方でないものは、たたんでおく
        if len(rows) < 5 or len(rows) - len(sub) < 2:
            sub = []
        dl = f'<dl>{one([x for x in rows if x not in sub])}</dl>' + (f'<details class="tv-tk-m"><summary>{esc("・".join(str(x["k"]) for x in sub))}</summary><dl>{one(sub)}</dl></details>' if sub else "")
        all_ = (f'<button type="button" class="tv-tk-all" aria-expanded="false"><b>ほかの{len(more)}項目</b><span>{esc("・".join(str(x["k"]) for x in more))}</span></button>' if more else "")
        q = str(p.get("map") or p["_name"])
        btn = (f'<a class="tv-tk-b on" href="{esc(of[0])}" target="_blank" rel="noopener">{of[3]}{of[2]}' + (f'<small>{esc(of[1])}</small>' if p["_name"] not in of[1] else "") + '</a>' if of else "")
        btn += (f'<a class="tv-tk-b" href="https://www.google.com/maps/search/?api=1&amp;query={quote(q + " " + p["pref"])}" target="_blank" rel="noopener">地図をひらく' + (f'<small>{esc(q)}</small>' if q != p["_name"] else "") + '</a>')
        return (f'<aside class="tv-ticket tv-post-ticket{" fold" if more else ""}" id="ticket" aria-label="旅のきっぷ(基本の情報)"><p class="tv-tk-k">旅のきっぷ<b>{esc(p["_name"])}</b></p>'
                f'{dl}{all_}<p class="tv-tk-bs">{btn}</p><p class="tv-tk-note">{fmt_date(p["date"])}に確かめた内容です。お出かけ前にもう一度ご確認ください。</p>{seal(p["cover"], 54, rot=9)}</aside>')

    def put_h3(self, body, c, n):
        """`at` が小見出し(h3)の名前なら、そのすぐ下にめぐり順を置く。"""
        m = next((m for m in re.finditer(r"<h3[^>]*>(.*?)</h3>", body, re.S) if side.strip(m.group(1)).strip() == str(c.get("at"))), None)
        return body[:m.end()] + self.course(p=None, c=c, n=n) + body[m.end():] if m else None

    def course(self, p, c=None, n=""):
        """めぐり順(駅のようにつないだ図)。"""
        c = c or p["course"]
        if not c.get("s"):
            return ""
        li = ""
        for i, x in enumerate(c["s"]):
            a, _, b = str(x).partition("|")
            li += f'<li><span class="tv-co-d" aria-hidden="true">{i + 1}</span><span class="tv-co-n"><b class="jp">{phrase.jp(a)}</b>' + (f'<small class="jp">{phrase.jp(b)}</small>' if b else "") + '</span></li>'
        return f'<div class="tv-course" id="course{n}" style="--n:{len(c["s"])}"><p class="tv-course-h"><span>めぐり順</span>{side.jp(c.get("t") or (p or {}).get("_name", ""))}</p><ol>{li}</ol></div>'

    def mark_events(self, p, h):
        """章の箇条書きが行事の日にちの一覧になっているとき、同じ一覧をくり返さず、各行に「あと○日」の札を付ける。"""
        ev = [e for e in p["events"] if e["d"]]
        used = []

        def li(m):
            head = side.strip(m.group(1))[:44]
            for e in ev:
                a, b = int(e["d"][-5:-3]), int(e["d"][-2:])
                if e not in used and re.search(rf"(?<!\d){a}月{b}(?:日|〜)", head):
                    used.append(e)
                    return f'<li data-d="{e["d"]}"' + (f' data-to="{e["to"]}"' if e["to"] else "") + f'>{m.group(1)}<span class="w"></span></li>'
            return m.group(0)
        out = re.sub(r"<li>(.*?)</li>", li, h, flags=re.S)
        if len(ev) < 2 or len(used) < 2 or len(used) < len(ev) * .6:
            return None
        k = out.index("<li data-d")
        k = out.rindex("<ul>", 0, k)
        z = out.index("</ul>", k)
        box = self.timetable(out[k + 4:z])
        if box:
            return out[:k] + f'<div class="tv-evs" id="events"><p class="tv-evs-h"><span>行事の時刻表</span></p><ol class="tv-tt">{box}</ol></div>' + out[z + 5:]
        return out[:k] + '<ul class="tv-evl" id="events">' + out[k + 4:]

    @staticmethod
    def timetable(ul):
        """「**歳旦祭(1月1日)** 説明」「**1月1日 歳旦祭**: 説明」の箇条書き → 日にち・名前・説明の3つに分けた行。読めない形があれば None。"""
        rows = ""
        for at, x in re.findall(r"<li([^>]*)>(.*?)</li>", ul, re.S):
            m = re.match(r"\s*<strong[^>]*>(.*?)</strong>(?:&#8194;|[:：\s])*(.*?)(?:<span class=\"w\"></span>)?\s*$", x, re.S)
            if not m:
                return None
            s, rest = side.strip(m.group(1)).strip(), m.group(2).strip()
            a, b = re.fullmatch(r"(.+?)[(（](.*\d月.*)[)）]", s), re.fullmatch(r"(\d{1,2}月\d{1,2}日(?:\([^)]\))?(?:〜[\d月日]+)?)\s*(.*)", s)
            if a:
                nm, wh = a.group(1), a.group(2)
            elif b:
                t = bool(re.match(r"午前|午後|\d|夜|朝|夕|の", b.group(2)))
                nm, wh = ("", s) if t or not b.group(2) else (b.group(2), b.group(1))
            else:
                return None
            if not nm:
                nm, _, rest = rest.partition("。")
            rows += (f'<li{at}><span class="tv-tt-d">{side.nb(esc(wh))}</span><span class="tv-tt-b"><b class="jp">{phrase.jp_html(nm)}</b>' + (f"<small>{rest}</small>" if rest else "") + '</span><span class="w"></span></li>')
        return rows

    def insert(self, p, body):
        """めぐり順の図と行事の時刻表を、合う章のはじめに入れる。戻り値は (本文, 「すぐ見る」のリンク)。"""
        co3 = [c for c in (p["course"].get("also") or []) + [p["course"]] if c.get("at") and c.get("s")]
        got3 = 0
        for c in co3:
            b = self.put_h3(body, c, str(got3 + 1) if got3 else "")
            if b:
                body, got3 = b, got3 + 1
        parts = re.split(r'(?=<h2 id=")', body)
        head = lambda i: side.strip(re.match(r"<h2[^>]*>(.*?)</h2>", parts[i]).group(1)) if parts[i].startswith("<h2") else ""
        put = lambda i, x: parts.__setitem__(i, re.sub(r"(<h2[^>]*>.*?</h2>)", lambda m: m.group(1) + x, parts[i], count=1))

        def find(pats, skip=r"まとめ|準備|アクセス|作法|マナー"):
            for r in pats:
                for i in range(len(parts)):
                    if head(i) and re.search(r, head(i)) and not re.search(skip, head(i)):
                        return i
        jumps = ""
        co = self.course(p)
        if got3:
            jumps += '<a href="#course">めぐり順</a>'
        elif "tb-order" in body:
            for i in range(len(parts)):
                if "tb-order" in parts[i] and 'id="course"' not in "".join(parts):
                    parts[i] = re.sub(r'<div class="tbl tb-order.*?</table></div>', lambda m: f'<div class="tv-course tv-course-tb" id="course"><p class="tv-course-h"><span>めぐり順</span>{side.jp(p["course"].get("t") or p["_name"])}</p>{m.group(0)}</div>', parts[i], count=1, flags=re.S)
            jumps += '<a href="#course">めぐり順</a>'
        elif co:
            at = p["course"].get("at")
            i = find([re.escape(str(at))] if at else [r"順番|めぐる順", r"歩き方|めぐり方", r"めぐる|歩く|境内|参道"], skip="まとめ" if at else r"まとめ|準備|アクセス|作法|マナー")
            if i is not None:
                put(i, co)
                jumps += f'<a href="#{re.match(r"<h2 id=.([^>]*?).>", parts[i]).group(1)}">めぐり順</a>'
        if p["events"]:
            i = find([r"行事|神事", r"祭り|祭$|祭[とのをに、]|正月|初詣|御開帳|神楽", r"季節|冬|春|夏|秋"], skip=r"まとめ|作法|マナー|歩き方")
            if i is not None:
                got = self.mark_events(p, parts[i])
                if got:
                    parts[i] = got
                    jumps += '<a href="#events">行事の日にち</a>'
                elif "<table" not in parts[i]:
                    put(i, f'<div class="tv-evs" id="events"><p class="tv-evs-h"><span>行事の時刻表</span></p><ol class="tv-tt">{"".join(self.ev_item(p, e, False) for e in p["events"])}</ol></div>')
                    jumps += '<a href="#events">行事の日にち</a>'
                else:
                    jumps += f'<a href="#{re.match(r"<h2 id=.([^>]*?).>", parts[i]).group(1)}">行事の日にち</a>'
        i = find([r"アクセス|行き方", r"準備"], skip="まとめ")
        if i is not None:
            to = re.match(r"<h2 id=.([^>]*?).>", parts[i]).group(1)
            way = re.search(r'<h[23] id="([^"]+)"[^>]*>(?:(?!</h[23]>).)*?(?:アクセス|行き方|交通|[行い]くには)', "".join(parts), re.S)
            if way:
                jumps += f'<a href="#{way.group(1)}">行き方</a>' + (f'<a href="#{to}">旅の準備</a>' if way.group(1) != to and way.group(1) not in parts[i] else "")
            else:      # 行き方がその章に無い記事は、きっぷへ
                jumps += f'<a href="#ticket" class="up">行き方</a><a href="#{to}">旅の準備</a>'
        return "".join(self.vignettes(p, parts)), jumps

    VIG = [("falls", r"滝"), ("steps", r"石段|石畳"), ("bridge", r"橋"), ("pagoda", r"三重塔|五重塔|多宝塔"), ("lanterns", r"燈籠|灯籠"), ("shimenawa", r"しめ縄|注連縄"), ("fuji", r"富士山"), ("cedar", r"杉|森|杜"), ("seatorii", r"海の(?:上|中)|大鳥居"), ("sanmon", r"山門|仁王門|楼門|随身門"), ("torii", r"鳥居")]

    def vignettes(self, p, parts):
        """図も表もない章が続くところに、その章に出てくるもの(滝・石段・橋など)の版画を1枚ずつ、2枚まで置く。飾りなので読み上げない。"""
        free = lambda x: x.startswith("<h2") and not re.search(r'class="(?:tv-course|tv-evs|tv-evl|tbl)|まとめ', x) and len(side.strip(x)) > 380
        used, last = {p["scene"]}, -9
        for i, x in enumerate(parts):
            if len(used) > 2 or not free(x) or i - last < 2 or re.search(r"準備|アクセス|作法|マナー|心得", side.strip(x)[:24]):
                continue
            t = side.strip(x)
            k = max(((len(re.findall(r, t)), -j, s) for j, (s, r) in enumerate(self.VIG) if s not in used), default=(0, 0, ""))
            if k[0] < 1:
                continue
            used.add(k[2])
            last = i
            art = scene(k[2], p["slug"] + str(i), H=300, sky=["dawn", "day", "dusk"][i % 3], fit="xMidYMid slice")
            parts[i] = re.sub(r"(<h2[^>]*>.*?</h2>)", lambda m: m.group(1) + f'<div class="tv-vig" aria-hidden="true">{art}</div>', x, count=1)
        return parts

    def post(self, p, posts):
        a = AREAS[p["area"]]
        srcs = "".join(f'<li><a href="{esc(s["url"])}" rel="noopener" target="_blank">{esc(s["name"])}</a></li>' for s in p["sources"] if s.get("url"))
        sl = re.findall(r"<li>.*?</li>", srcs)
        more_src = f'<details class="tv-src-m"><summary>ほかの資料 {len(sl) - 6}件</summary><ul>{"".join(sl[6:])}</ul></details>' if len(sl) > 8 else ""
        srcs = "".join(sl[:6]) if more_src else srcs
        # 次の駅へ: となりの駅は駅名標にあるので、同じ地方 → 同じ種類 → 新しい記事の順。なぜ出しているかを添える
        i = p["_no"] - 1
        by = sorted((q for q in posts if q is not p), key=lambda q: abs(q["_no"] - 1 - i))
        rel, seen = [], {p["slug"]}
        for q, w in ([(q, f"同じ{q['pref']}") for q in by if q["pref"] == p["pref"]] + [(q, f"同じ{a[1]}") for q in by if q["area"] == p["area"]]
                     + [(q, f"同じ{KINDS[p['kind']]}") for q in posts if q["kind"] == p["kind"]] + [(q, "新しい記事") for q in posts]):
            if q["slug"] not in seen:
                seen.add(q["slug"])
                rel.append((q, w))
        rel_html = f'<div class="tv-grid">{"".join(self.card(q, i=j, why=w) for j, (q, w) in enumerate(rel[:3]))}</div>' if rel else ""
        path = f"{BASE}{p['slug']}/"
        body_html, jumps = p["_body"]
        tk = '<a class="sd-top" href="#ticket"><span class="sd-n">◉</span>旅のきっぷ(時間・行き方)</a>' if p["info"] else ""
        pr = '<p class="tv-prnote">商品の紹介(PR・アフィリエイト広告)を含みます。</p>' if p.get("products") else ""
        ph = p.get("photo")
        body = f"""<article class="tv-post" data-slug="{esc(p['slug'])}" data-name="{esc(p['_name'])}">
<header class="tv-post-h" style="--c:{a[2]}"><div class="tv-w tv-post-h-in">
  <div class="tv-post-h-t">
   <p class="tv-crumb"><a href="{BASE}">{NAME}</a> / <a href="{BASE}area/{p['area']}/">{a[1]}</a></p>
   <p class="tv-strip">{st_no(p["_no"])}{icon(p["kind"], 15)}<span>{self.where(p)}</span><a class="tv-tobody" href="#body">本文へ</a></p>
   <h1>{side.title(p['title'])}</h1>
   <div class="sd-resume" hidden></div>
  </div>
  <figure class="tv-post-ph"><div class="tv-post-ph-in">{self.ph(ph, p['scene'], p['slug'], "(max-width:960px) 100vw, 720px", eager=True, sky=p['sky'], H=300)}{seal(p['cover'], 72, rot=-7)}</div>{self.cr(ph)}</figure>
  {self.ticket(p)}
  <div class="tv-post-f">{f'<p class="tv-post-lead">{esc(p["lead"])}</p>' if p.get("lead") else ''}
   <p class="tv-post-meta"><time datetime="{p['date']}">{fmt_date(p['date'])}</time><span>約{p['_min']}分で読めます</span><span>{esc(self.site['author'])}</span></p>{side.tools(p['slug'], p['_name'], "行きたい駅に入れる")}</div>
</div></header>
<div class="tv-w tv-post-grid">
  <aside class="tv-side"><nav class="tv-toc" aria-label="この記事の目次"><p class="tv-side-h">目次</p>{tk}<ol>{side.toc_list(p)}</ol></nav></aside>
  <div class="tv-body">
{side.points(p, jumps, pr)}
{pr if not p["_points"] else ""}
{side.toc_box(p)}
<div id="body"></div>{f'<p class="tv-post-lead m">{esc(p["lead"])}</p>' if p.get("lead") else ''}
{body_html}
    {side.save_end(p["slug"])}
    <aside class="tv-note"><p class="tv-note-h">ご案内</p><p>寺社の信仰や言い伝えは、その場所で語り継がれてきたものとして紹介しています。ご利益や効果を約束するものではありません。参拝時間・料金・交通・行事の日程は変わることがあるため、お出かけの前に各公式サイトでご確認ください。</p></aside>
    {f'<section class="tv-src"><h2 class="tv-src-h" id="src-h">この記事で確かめた資料</h2><ul>{srcs}</ul>{more_src}</section>' if srcs else ''}
  </div>
</div>
</article>
<section class="tv-sec tv-rel"><div class="tv-w">{self.ekimei(p)}<div class="tv-sec-h"><h2>あわせて訪ねたい駅</h2></div>{rel_html}<p class="tv-back"><a class="tv-btn" href="{BASE}#line">路線図にもどる</a></p></div></section>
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
                         og_image=ld[0].get("image"), chap=side.chap_bar(p, top=tk))

    def keywords(self, p):
        """検索で当てたい言葉: 場所・県・地方・種類・行事の名前と月。"""
        ev = [f'{e["t"]} ' + " ".join(f"{m}月の行事" for m in ev_months(e)) for e in p["events"]]
        ny = ["初詣 正月"] if re.search("初詣|正月|元日|元旦|三が日", p["_html0"]) else []
        syn = {"shrine": "神社", "temple": "寺 お寺 寺院", "trail": "巡礼の道 古道 遍路", "nature": "自然の聖地"}[p["kind"]]
        return " ".join([str(p["place"]), str(p["cover"]), p["pref"], AREAS[p["area"]][1], syn] + ev + ny)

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


@side.loose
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
    write(f"{BASE}list/", s.list_page(posts))
    write(f"{BASE}events/", s.events_page(posts))
    side.dump(root, "travel/search.json", [side.rec(p, BASE, s.keywords(p), more=" ".join(f'{x.get("k")} {x.get("v")}。' for x in p["info"]) + str(p.get("newyear") or "")) for p in posts])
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
    urls = [f"{site['url']}{BASE}", f"{site['url']}{BASE}list/", f"{site['url']}{BASE}events/"] + [f"{site['url']}{BASE}area/{k}/" for k in s.used_areas] + [f"{site['url']}{BASE}{p['slug']}/" for p in posts]
    return urls, posts
