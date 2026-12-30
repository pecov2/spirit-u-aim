"""モチーフの追加分(illus.motif3 から呼ばれる)。中心(0,0)・半径60の座標で、話題そのものを描く。

同じ絵が何本もの記事に出ると、一覧で見分けにくい。題材に近い絵がないときは、ここに足す。
"""
import math

Y, O, P, G, C = "#F5D66D", "#E87950", "#D985A5", "#78966B", "#F4EBD5"
B, RED, BLUE, LAV, DARK = "#2A2321", "#E5502E", "#5B7FD6", "#C9B6F2", "#221F3E"
NAMES = ["newmoon", "fullmoon", "fuji", "baku", "hina", "spice", "poinsettia", "ougi", "garnet", "lapis", "gems4", "steps", "sobaflower",
         "sunrise", "lowsun", "icicle", "flame", "clock", "note", "halo", "pochi", "chariot", "door", "n1212", "n11"]


def draw(name, S, ink, dot, star, p, white, bg, night):
    """S(d, 色, ずれ, 線) = 版ずれつきの図形 / ink(d, 太さ, 色) = 線 / dot(x, y, r, 色, 線) = 丸"""
    o = ""
    if name == "newmoon":            # 新月: 暗い月と、ふちの光
        o += dot(0, 0, 74, p(Y, white), 3) + dot(5, 4, 66, "#4B4878", 3)
        o += dot(-18, -16, 9, "#5F5B92", 2) + dot(24, 14, 13, "#5F5B92", 2) + dot(-10, 30, 7, "#5F5B92", 2) + dot(22, -28, 6, "#5F5B92", 2)
        o += star(92, -58, 15, Y, 2.5) + star(-96, 40, 12, white, 2) + star(-84, -62, 9, Y, 2)
    elif name == "fullmoon":         # 満月と雲
        o += dot(0, -6, 74, p(Y, "#FFF3C4"), 3)
        for x, y, r in ((-26, -30, 12), (24, -12, 16), (-14, 16, 9), (36, -44, 7), (8, -52, 6)):
            o += dot(x, y, r, "#E9BF4A" if bg != Y else "#F0D98A", 2)
        o += S("M-104 62Q-104 40 -82 42Q-74 22 -50 32Q-34 16 -16 34Q6 30 6 50Q6 62 -8 62Z", white, 4) + S("M20 78Q20 62 38 62Q46 46 66 54Q86 48 92 64Q104 66 104 78Z", white, 4)
    elif name == "fuji":             # 富士山と朝日
        o += dot(46, -46, 34, RED if bg != O else Y, 3)
        o += S("M-108 72Q-50 20 -26 -48H22Q48 20 106 72Z", BLUE if not night else "#7FA0EE") + S("M-26 -48H22Q28 -30 36 -14Q24 -2 14 -16Q4 6 -6 -12Q-18 4 -26 -8Q-34 -2 -40 -14Q-32 -30 -26 -48Z", "#fff", 0)
        o += S("M-112 76Q-110 58 -88 62Q-74 46 -52 58Q-34 54 -34 76Z", white, 3) + S("M36 80Q36 66 54 66Q68 54 84 64Q104 62 106 80Z", white, 3)
    elif name == "baku":             # 獏が、夢の雲をすいこむ
        body = p(LAV, P)
        o += S("M-70 -44Q-70 -66 -48 -66Q-36 -84 -14 -76Q8 -86 16 -68Q36 -64 30 -46Q26 -36 10 -38H-52Q-70 -34 -70 -44Z", white, 3) + ink("M-38 -60v10M-20 -64v14M-4 -62v10", 3, "#B9A7DE")
        o += S("M-52 70V34Q-56 -10 -8 -12Q20 -30 52 -14Q74 -2 78 22Q90 28 90 46Q88 58 78 54Q80 44 72 40Q58 44 48 38Q46 50 36 54V70H16V52H-20V70Z", body)
        o += S("M22 -20Q22 -38 38 -36Q46 -26 40 -14Z", body, 2) + ink("M50 8q6 6 12 0", 4) + dot(56, 22, 4, P if body != P else white, 0) + ink("M-52 30Q-66 30 -66 14", 5)
        o += S("M-20 -12Q-26 20 -18 52H16Q8 20 14 -20Q-2 -16 -20 -12Z", "#fff", 0) + star(-88, -8, 12, Y, 2) + star(80, -56, 14, Y, 2.5)
    elif name == "hina":             # 流し雛: 紙の人形と、水
        for x, c, c2 in ((-34, p(P, RED), "#fff"), (34, p(BLUE, "#7FA0EE"), Y)):
            o += S(f"M{x} -34L{x+36} 44H{x-36}Z", c, 4) + S(f"M{x-12} -30L{x} -6L{x+12} -30Z", c2, 0) + dot(x, -48, 20, "#fff", 3)
            o += ink(f"M{x-8} -48q3 3 6 0M{x+3} -48q3 3 6 0", 2.5) + f'<path d="M{x-19} -54Q{x} -78 {x+19} -54Q{x} -62 {x-19} -54Z" fill="{B}"/>' + ink(f"M{x} -4V42", 3)
        o += S("M-96 42H96L78 66H-78Z", "#E0B071", 4) + ink("M-84 54H84", 2.5)
        o += ink("M-112 82q14 -11 28 0t28 0t28 0t28 0t28 0t28 0t28 0", 4, BLUE if bg != BLUE else white)
    elif name == "spice":            # 屠蘇散: 三角の絹の袋と、薬草
        o += ink("M0 -58V-92M0 -92q-20 -12 -34 2", 4, RED) + S("M0 -60L66 48Q0 66 -66 48Z", RED if bg != O else "#C4452E") + S("M0 -60L20 -28Q0 -20 -20 -28Z", Y, 0) + ink("M-22 -26Q0 -16 22 -26", 4, Y)
        o += S("M-20 0H20V40H-20Z", "#fff", 0) + ink("M0 8V32M-10 16H10M-8 26H8", 4)
        o += S("M72 66Q58 34 88 14Q104 44 72 66Z", G if bg != G else white, 3) + ink("M73 64Q78 40 87 22", 2.5) + S("M-78 66Q-104 58 -100 28Q-72 34 -78 66Z", G if bg != G else white, 3) + ink("M-79 64Q-84 46 -97 34", 2.5)
        for x, y in ((-48, 74), (-26, 80), (34, 80), (52, 72)):
            o += dot(x, y, 7, "#B5713A", 2)
    elif name == "poinsettia":       # ポインセチア: 赤い苞と、小さな花
        for r, c, n, off in ((92, G if bg != G else "#4F6E45", 5, 36), (84, RED, 6, 0), (54, "#F27F5E", 6, 30)):
            for k in range(n):
                o += f'<g transform="rotate({off + k * 360 / n:.0f})">{S(f"M0 0Q{-r*.36:.0f} {-r*.5:.0f} 0 {-r}Q{r*.36:.0f} {-r*.5:.0f} 0 0Z", c, 2)}{ink(f"M0 -12V{-r*.78:.0f}", 2)}</g>'
        for k in range(6):
            o += dot(round(11 * math.cos(k * 1.047), 1), round(11 * math.sin(k * 1.047), 1), 6, Y, 2)
        o += dot(0, 0, 6, Y, 2)
    elif name == "ougi":             # 能の扇
        pt = lambda r, a: (r * math.cos(math.radians(a)), 62 + r * math.sin(math.radians(a)))
        x0, y0 = pt(132, -156); x1, y1 = pt(132, -24); x2, y2 = pt(58, -24); x3, y3 = pt(58, -156)
        for k in range(9):
            a = -156 + 16.5 * k
            x, y = pt(62, a); o += ink(f"M0 62L{x:.0f} {y:.0f}", 6, B) + ink(f"M0 62L{x:.0f} {y:.0f}", 2.5, "#E0B071")
        o += S(f"M{x0:.0f} {y0:.0f}A132 132 0 0 1 {x1:.0f} {y1:.0f}L{x2:.0f} {y2:.0f}A58 58 0 0 0 {x3:.0f} {y3:.0f}Z", p(Y, white))
        for k in range(1, 8):
            a = -156 + 16.5 * k
            xa, ya = pt(58, a); xb, yb = pt(132, a); o += ink(f"M{xa:.0f} {ya:.0f}L{xb:.0f} {yb:.0f}", 1.8, "#8a7a52")
        for a, r, z in ((-120, 96, 15), (-90, 104, 19), (-58, 92, 14)):
            x, y = pt(r, a)
            for k in range(5):
                o += dot(round(x + z * .62 * math.cos(k * 1.257 - 1.57), 1), round(y + z * .62 * math.sin(k * 1.257 - 1.57), 1), round(z * .46, 1), "#F3A9C0", 2)
            o += dot(round(x, 1), round(y, 1), round(z * .28, 1), RED, 1.5)
        o += dot(0, 62, 8, RED, 3) + ink("M0 70q-10 14 2 26M0 70q12 12 6 26", 3, RED)
    elif name in ("garnet", "lapis"):
        if name == "garnet":         # ガーネット: 深い赤の、六角のカット
            o += S("M-40 -66H40L78 0L40 66H-40L-78 0Z", "#B5263A") + S("M-22 -36H22L42 0L22 36H-22L-42 0Z", "#DB5468", 0)
            o += ink("M-40 -66L-22 -36M40 -66L22 -36M78 0H42M-78 0H-42M40 66L22 36M-40 66L-22 36", 3) + ink("M-12 -24H8M-26 -4L-16 -20", 5, "#FFD5DB")
        else:                        # ラピスラズリ: 金の粒が入った、青い石
            o += S("M-74 14Q-80 -34 -40 -52Q-10 -74 32 -60Q74 -48 80 -6Q84 40 42 56Q0 74 -38 60Q-68 50 -74 14Z", "#2F52B0") + ink("M-52 -14Q-20 -40 14 -34T60 -20", 4, "#5B7FD6") + ink("M-50 30Q-14 14 20 28T64 24", 4, "#5B7FD6")
            for x, y, r in ((-34, -26, 5), (-8, 6, 7), (26, -8, 5), (44, 20, 6), (-40, 14, 4), (8, 42, 5), (12, -46, 4), (52, -30, 4), (-18, 40, 3.5)):
                o += dot(x, y, r, "#F2C35B", 1.8)
        o += star(88, -62, 17, Y, 2.5) + star(-94, 48, 12, white, 2) + star(-86, -58, 9, Y, 2)
    elif name == "gems4":            # 12月の誕生石: 4つの石
        for x, y, c, h in ((-46, -40, "#3FB5B0", "#A6E4DF"), (46, -40, "#2F52B0", "#8FA9EE"), (-46, 42, "#6A5ACD", "#C2B8F5"), (46, 42, "#8CC3EA", "#E2F2FC")):
            o += f'<g transform="translate({x} {y})">{S("M-18 -30H18L38 -8L0 36L-38 -8Z", c, 4)}<path d="M-18 -30L-10 -8L0 -30L10 -8L18 -30" fill="{h}" stroke="{B}" stroke-width="2.5" stroke-linejoin="round"/>{ink("M-38 -8H38M-10 -8L0 36L10 -8", 2.5)}</g>'
        o += star(0, 0, 13, Y, 2.5) + star(98, 0, 11, white, 2) + star(-98, 2, 11, Y, 2)
    elif name == "steps":            # 目標: 階段と旗
        for k in range(4):
            x, y = -92 + k * 46, 44 - k * 28
            o += S(f"M{x} {y}H{x+46}V78H{x}Z", (p(P, white), p(Y, white), p(LAV, white), p(O, white))[k], 3)
        o += ink("M69 -40V-100", 5) + S("M70 -98Q88 -106 104 -94Q92 -84 104 -72Q86 -80 70 -68Z", RED, 3)
        o += ink("M-104 20Q-60 14 -30 -22T34 -70", 3) + ink("M34 -70l-13 -1M34 -70l-5 12", 3)
    elif name == "sobaflower":       # ソバの花と、三角の実
        g = G if bg != G else "#3F5C36"
        o += ink("M0 94Q-4 30 4 -20", 9, B) + ink("M0 94Q-4 30 4 -20", 4, "#D9566B") + ink("M0 50Q-30 40 -48 16M2 20Q28 10 42 -14", 6, B) + ink("M0 50Q-30 40 -48 16M2 20Q28 10 42 -14", 2.5, "#D9566B")
        o += S("M-4 74Q-60 86 -84 48Q-46 34 -4 74Z", g, 3) + ink("M-10 72Q-44 66 -72 52", 2.5) + S("M6 66Q58 80 82 42Q42 28 6 66Z", g, 3) + ink("M12 64Q44 60 70 46", 2.5)
        for x, y, z in ((4, -44, 1.15), (-48, 0, .9), (46, -26, .95), (-26, -56, .8), (34, -66, .8)):
            o += f'<g transform="translate({x} {y}) scale({z})">' + "".join(dot(round(15 * math.cos(k * 1.257 - 1.57), 1), round(15 * math.sin(k * 1.257 - 1.57), 1), 11, "#fff", 2.5) for k in range(5)) + dot(0, 0, 7, "#F2C35B", 2) + "</g>"
        o += S("M78 -2L96 28H60Z", "#6B4A36", 2) + ink("M78 0V26", 2)
    elif name == "sunrise":          # 海からのぼる朝日
        for k in range(9):
            a = math.radians(-172 + k * 20.5); o += ink(f"M{78*math.cos(a):.0f} {16+78*math.sin(a):.0f}L{(104 if k % 2 else 96)*math.cos(a):.0f} {16+(104 if k % 2 else 96)*math.sin(a):.0f}", 6, p(Y, RED))
        o += S("M-64 18A64 64 0 0 1 64 18Z", RED if bg != O else Y) + S("M-116 18Q-94 6 -72 18T-28 18T16 18T60 18T116 18V84H-116Z", BLUE if not night else "#7FA0EE", 3)
        o += ink("M-40 34H40M-26 48H28M-14 62H16", 5, "#FFE9A8") + ink("M-98 42q12 -8 24 0M62 56q12 -8 24 0M-86 68q12 -8 24 0", 3, white)
    elif name == "lowsun":           # 冬至: 低い太陽の道と、山
        o += f'<path d="M-104 44Q0 -128 104 44" fill="none" stroke="{B}" stroke-width="3" stroke-dasharray="2 10" stroke-linecap="round"/>' + ink("M-104 46Q0 -44 104 46", 5, p(RED, Y))
        o += dot(0, 0, 30, p(Y, white), 3) + ink("M-10 -2q4 4 8 0M3 -2q4 4 8 0", 3) + "".join(ink(f"M{40*math.cos(k*.785):.0f} {40*math.sin(k*.785):.0f}L{52*math.cos(k*.785):.0f} {52*math.sin(k*.785):.0f}", 5, p(Y, RED)) for k in range(8))
        o += S("M-118 78Q-92 34 -66 50Q-40 26 -12 54Q22 32 48 52Q82 34 118 78Z", G if bg != G else "#4F6E45", 3) + ink("M0 -84V-52M0 -52l-7 -9M0 -52l7 -9", 3.5)
    elif name == "icicle":           # 寒の入り: つららと、息
        o += S("M-104 -66H104V-40Q96 -34 92 -14Q86 14 82 -16Q78 -36 66 -38Q56 -30 52 20Q48 58 42 18Q36 -34 22 -38Q12 -32 8 0Q4 24 0 0Q-6 -34 -20 -38Q-32 -30 -36 34Q-40 76 -46 32Q-50 -32 -62 -38Q-74 -34 -78 -8Q-84 18 -90 -10Q-94 -36 -104 -40Z", "#DCEEFB")
        o += ink("M-40 -24V22M46 -22V12M4 -26V-8", 3, "#8FB8DC") + S("M-110 -88Q-60 -98 -10 -90T110 -88V-62Q60 -56 0 -62T-110 -62Z", "#fff", 3)
        for x, y, r in ((-6, 58, 15), (72, 60, 12), (-80, 60, 10)):
            o += "".join(f'<g transform="translate({x} {y}) rotate({a})">{ink(f"M0 {-r}V{r}M{-r*.32:.0f} {-r*.8:.0f}L0 {-r*.45:.0f}L{r*.32:.0f} {-r*.8:.0f}", 3, B if bg != B and not night else white)}</g>' for a in (0, 60, 120))
    elif name == "flame":            # 九紫火星: 火
        o += S("M4 -96Q54 -46 40 -10Q62 -22 62 -44Q92 4 62 48Q38 84 0 84Q-44 84 -66 46Q-86 4 -46 -34Q-44 -8 -26 -4Q-34 -58 4 -96Z", RED if bg != O else "#C4452E")
        o += S("M2 -36Q34 0 28 34Q20 66 -2 66Q-30 64 -34 34Q-34 12 -14 -4Q-10 12 0 12Q-6 -14 2 -36Z", Y, 0) + ink("M-12 40q5 5 10 0M8 40q5 5 10 0M-4 54q6 5 12 0", 3)
        o += star(90, -58, 12, Y, 2) + star(-92, -40, 12, Y, 2)
    elif name == "clock":            # 時間がとぶように過ぎる: 羽のはえた時計
        for sx in (-1, 1):
            o += f'<g transform="scale({sx} 1)">{S("M50 -20Q84 -66 116 -52Q112 -36 96 -32Q110 -26 106 -14Q96 -8 86 -8Q94 2 86 8Q66 14 50 10Z", white, 3)}{ink("M62 -14Q84 -34 98 -36M62 0Q78 -8 90 -10", 2.5)}</g>'
        o += dot(0, 0, 62, p(Y, white), 3) + dot(0, 0, 50, "#fff", 3) + "".join(ink(f"M{42*math.cos(k*.5236):.0f} {42*math.sin(k*.5236):.0f}L{(34 if k % 3 == 0 else 38)*math.cos(k*.5236):.0f} {(34 if k % 3 == 0 else 38)*math.sin(k*.5236):.0f}", 4 if k % 3 == 0 else 2.5) for k in range(12))
        o += ink("M0 0L18 -20", 6) + ink("M0 0L-24 -18", 4) + dot(0, 0, 5, RED, 2) + S("M-14 -76H14V-62H-14Z", p(O, Y), 0) + S("M-40 56L-52 80M40 56L52 80", "none", 0, 5)
    elif name == "note":             # ふり返りのノートと鉛筆
        o += S("M-58 -78H46Q56 -78 56 -68V70Q56 80 46 80H-58Z", p(LAV, P)) + S("M-44 -66H46V68H-44Z", "#fff", 0) + "".join(ink(f"M-68 {y}H-46", 5) for y in (-54, -28, -2, 24, 50))
        for k, y in enumerate((-40, -10, 20)):
            o += S(f"M-32 {y-9}h16v16h-16Z", (Y, "#F3A9C0", "#A8D5B0")[k], 0, 2.5) + ink(f"M-6 {y}H34", 3.5)
        o += ink("M-29 -42l5 6l10 -13M-29 -12l5 6l10 -13", 4, RED) + ink("M-30 48H12", 3.5)
        o += f'<g transform="translate(66 34) rotate(28)">{S("M-9 -66H9V34L0 54L-9 34Z", Y, 3)}{S("M-9 -66H9V-52H-9Z", "#F3A9C0", 0)}{S("M-4 45L0 54L4 45Z", B, 0)}{ink("M-9 34H9", 2.5)}</g>'
    elif name == "halo":             # ブロッケン現象: 雲にうつる影と、虹の輪
        o += "".join(dot(0, -8, r, c, 2.5) for r, c in ((84, "#E5705A"), (72, "#F5D66D"), (60, "#8FC79A"), (48, "#7FA0EE"), (36, "#FFF8E4")))
        o += f'<path d="M0 -38a10 10 0 1 1 -.1 0ZM-13 -14Q0 -22 13 -14L20 30L30 74H-30L-20 30Z" fill="#5b5668" stroke="{B}" stroke-width="2.5" stroke-linejoin="round"/>'
        o += S("M-116 80Q-116 54 -90 58Q-80 36 -54 48Q-36 34 -18 52Q6 42 24 54Q46 36 64 52Q92 42 96 62Q116 62 116 80Z", white, 4)
    elif name == "pochi":            # お年玉: ポチ袋
        o += f'<g transform="translate(26 -4) rotate(12)">{S("M-36 -66H36V66H-36Z", p(Y, white), 4)}{ink("M-36 -40H36", 3)}{star(0, 10, 20, RED, 2.5)}</g>'
        o += f'<g transform="translate(-26 4) rotate(-9)">{S("M-40 -70H40V70H-40Z", "#fff")}{S("M-40 -70H40L0 -34Z", RED, 0)}{dot(0, 6, 22, "#F3A9C0", 3)}{ink("M-8 4q4 4 8 0M2 4q4 4 8 0M-3 13q4 3 8 0", 2.5)}{ink("M-40 46H40", 5, RED)}{ink("M-40 55H40", 5, "#F2C35B")}</g>'
        o += dot(84, 66, 15, "#F2C35B", 3) + ink("M84 60v12", 3) + star(-94, -50, 12, Y, 2)
    elif name == "chariot":          # パエトン: 太陽の車
        o += "".join(ink(f"M{24+62*math.cos(k*.5236):.0f} {-8+62*math.sin(k*.5236):.0f}L{24+(84 if k % 2 else 76)*math.cos(k*.5236):.0f} {-8+(84 if k % 2 else 76)*math.sin(k*.5236):.0f}", 6, p(Y, RED)) for k in range(12)) + dot(24, -8, 54, p(Y, white), 3)
        o += S("M-70 14Q-40 30 0 26H70Q66 60 30 60H-28Q-62 56 -70 14Z", RED if bg != O else "#C4452E") + ink("M-56 32Q-20 44 62 42", 4, Y)
        for x in (-22, 40):
            o += dot(x, 66, 22, white, 3) + dot(x, 66, 5, B, 0) + "".join(ink(f"M{x} 66L{x+20*math.cos(k*1.047):.0f} {66+20*math.sin(k*1.047):.0f}", 2.5) for k in range(6))
        o += ink("M-66 20Q-92 8 -112 14", 5) + ink("M8 -20q5 5 10 0M30 -20q5 5 10 0M16 -4q8 7 16 0", 3)
    elif name == "door":             # 新しい一歩: ひらいた扉と光
        o += S("M-46 -86H46V80H-46Z", Y if bg != Y else white) + "".join(ink(f"M0 0L{x} {y}", 3, "#fff") for x, y in ((-36, -70), (0, -80), (36, -70))) + dot(0, -4, 22, RED if bg != O else "#C4452E", 3)
        o += S("M46 -86L92 -64V96L46 80Z", p(P, LAV), 4) + ink("M56 -66L82 -54V-6L56 -14ZM56 6L82 14V72L56 64Z", 2.5) + dot(82, 26, 5, Y, 2)
        o += S("M-46 80H46L70 104H-78Z", p(Y, "#FFF3C4"), 0) + ink("M-24 90l12 7M4 88l14 10", 4)
    elif name in ("n1212", "n11"):   # 数字の札: 1212 / 11
        d1, d2 = "M-9 -18L4 -28V26M-9 26H17", "M-16 -14Q-14 -30 2 -29Q17 -26 13 -9Q8 6 -16 26H17"
        L = ((-78, 8, -12, Y, d1), (-26, -6, -4, white, d2), (26, -6, 4, P, d1), (78, 8, 12, LAV, d2)) if name == "n1212" else ((-36, 2, -8, Y, d1), (36, 2, 8, P, d1))
        z = .82 if name == "n1212" else 1.15
        for x, y, a, c, d in L:
            o += f'<g transform="translate({x} {y}) rotate({a}) scale({z})">{S("M-30 -52H30V52H-30Z", c if c != bg else "#fff")}{ink(d, 10)}</g>'
        o += star(96, -66, 13, Y, 2.5) + star(-100, -58, 11, white, 2)
    return o
