# 開運日カレンダー(spirit.u-aim.com/apps/kaiun/)のデータを作るスクリプト。
# 使い方: pip install ephem holidays → OUT0/OUT1 の年を変えて python3 kaiun_gen.py → できた data.js を spirit-u-aim の apps/kaiun/js/ に置く
"""開運日カレンダーのデータを作る(2025〜2030年、日本時間)。
太陽黄経(二十四節気)と朔望は PyEphem で計算。旧暦は天保暦のきまり(朔の日が1日、中気で月名)に沿う。
"""
import ephem, math, json, datetime as dt, holidays

Y0, Y1 = 2024, 2031           # 計算の余裕を持たせる
OUT0, OUT1 = 2025, 2030
JST = dt.timedelta(hours=9)

def sun_lon(t):
    """太陽の視黄経(章動・光行差こみ)。国立天文台の暦要項と1分以内で一致"""
    s = ephem.Sun(t)
    eq = ephem.Equatorial(s.ra, s.dec, epoch=t)
    return math.degrees(ephem.Ecliptic(eq).lon) % 360

def find_term(target, t0):
    """t0 以降で太陽黄経が target になる時刻(ephem.Date, UTC)"""
    t = ephem.Date(t0)
    step = 1.0
    def diff(x):
        return ((sun_lon(x) - target + 180) % 360) - 180
    while diff(t) >= 0:
        t = ephem.Date(t + step)
    while diff(t) < 0:
        t = ephem.Date(t + step)
    a, b = ephem.Date(t - step), t
    for _ in range(60):
        m = ephem.Date((a + b) / 2)
        if diff(m) < 0: a = m
        else: b = m
    return b

def jst_date(t):
    d = ephem.Date(t).datetime() + JST
    return d.date()

SEKKI = ["春分","清明","穀雨","立夏","小満","芒種","夏至","小暑","大暑","立秋","処暑","白露","秋分","寒露","霜降","立冬","小雪","大雪","冬至","小寒","大寒","立春","雨水","啓蟄"]
terms = {}   # date -> (lon, name)
t = ephem.Date(f"{Y0}/1/1")
end = ephem.Date(f"{Y1}/12/31")
lon = (math.floor(sun_lon(t) / 15) + 1) * 15 % 360
while t < end:
    tt = find_term(lon, t)
    terms[jst_date(tt)] = (lon, SEKKI[int(lon // 15)], (ephem.Date(tt).datetime() + JST + dt.timedelta(seconds=30)).strftime("%H:%M"))
    t = ephem.Date(tt + 10)
    lon = (lon + 15) % 360

# 朔(新月)と望(満月)
news, fulls = [], []
t = ephem.Date(f"{Y0-1}/11/1")
while t < end:
    n = ephem.next_new_moon(t); news.append(n); t = ephem.Date(n + 1)
t = ephem.Date(f"{Y0}/1/1")
while t < end:
    n = ephem.next_full_moon(t); fulls.append(n); t = ephem.Date(n + 1)
new_dates = [jst_date(n) for n in news]
full_dates = set(jst_date(n) for n in fulls)
new_set = set(new_dates)

# 旧暦: 各朔日の月に、含まれる中気(黄経が30の倍数)で月名を決める
chuki = {d: v[0] for d, v in terms.items() if v[0] % 30 == 0}
months = []
for i in range(len(new_dates) - 1):
    a, b = new_dates[i], new_dates[i + 1]
    cs = [lon for d, lon in chuki.items() if a <= d < b]
    num = None
    if cs:
        L = cs[0]
        num = (int(L // 30) + 1) % 12 + 1
    months.append([a, b, num, False])
for i, m in enumerate(months):
    if m[2] is None:   # 中気のない月は前の月の閏月
        m[2] = months[i - 1][2]; m[3] = True

def lunar(d):
    for a, b, num, leap in months:
        if a <= d < b:
            return num, (d - a).days + 1, leap
    raise ValueError(d)

ROKUYO = ["大安","赤口","先勝","友引","先負","仏滅"]
FUJO = {1:[3,11,19,27],7:[3,11,19,27],2:[2,10,18,26],8:[2,10,18,26],3:[1,9,17,25],9:[1,9,17,25],
        4:[4,12,20,28],10:[4,12,20,28],5:[5,13,21,29],11:[5,13,21,29],6:[6,14,22,30],12:[6,14,22,30]}
# 一粒万倍日(国立国会図書館「日本の暦」の表、節切り)。節月1=正月(立春から)
BRANCH = "子丑寅卯辰巳午未申酉戌亥"
STEM = "甲乙丙丁戊己庚辛壬癸"
ICHI = {1:"丑午",2:"酉寅",3:"子卯",4:"卯辰",5:"巳午",6:"酉午",7:"子未",8:"卯申",9:"酉午",10:"酉戌",11:"亥子",12:"卯子"}
SETSU_START = {315:1,345:2,15:3,45:4,75:5,105:6,135:7,165:8,195:9,225:10,255:11,285:12}

def kanshi(d):
    jdn = d.toordinal() + 1721425
    return (jdn + 49) % 60

# 節月と季節(四立)を日ごとに
setsu_days = sorted((d, SETSU_START[v[0]]) for d, v in terms.items() if v[0] in SETSU_START)
def setsu_month(d):
    cur = None
    for sd, m in setsu_days:
        if sd <= d: cur = m
        else: break
    return cur
def season(sm):   # 1-3 春, 4-6 夏, 7-9 秋, 10-12 冬
    return (sm - 1) // 3

TENSHA = {0: 14, 1: 30, 2: 44, 3: 0}   # 春 戊寅 / 夏 甲午 / 秋 戊申 / 冬 甲子
jp_h = holidays.Japan(years=range(OUT0, OUT1 + 1))

days = {}
d = dt.date(OUT0, 1, 1)
while d <= dt.date(OUT1, 12, 31):
    lm, ld, leap = lunar(d)
    k = kanshi(d)
    sm = setsu_month(d)
    br = BRANCH[k % 12]
    f = []
    if k == TENSHA[season(sm)]: f.append("tensha")
    if br in ICHI[sm]: f.append("ichi")
    if (lm + ld) % 6 == 0: f.append("taian")
    if br == "寅": f.append("tora")
    if br == "巳": f.append("mi")
    if k == 5: f.append("tsuchinotomi")
    if k == 0: f.append("kinoene")
    if d in new_set: f.append("new")
    if d in full_dates: f.append("full")
    if ld in FUJO[lm]: f.append("fujo")
    rec = [lm, ld, 1 if leap else 0, (lm + ld) % 6, k, f]
    if d in terms: rec.append(terms[d][1] + " " + terms[d][2])
    else: rec.append("")
    rec.append(jp_h.get(d) or "")
    days[d.isoformat()] = rec
    d += dt.timedelta(days=1)

# 確認
def show(s): r = days[s]; print(s, "旧暦", r[0], "/", r[1], "閏" if r[2] else "", ROKUYO[r[3]], STEM[r[4]%10]+BRANCH[r[4]%12], r[5], r[6], r[7])
for s in ["2026-12-22","2026-09-26","2026-03-05","2026-12-16","2026-05-04","2026-01-01","2025-07-25"]: show(s)
for y in (2025, 2026, 2027):
    ten = [s for s, r in days.items() if s.startswith(str(y)) and "tensha" in r[5]]
    ichi = sum(1 for s, r in days.items() if s.startswith(str(y)) and "ichi" in r[5])
    tora = sum(1 for s, r in days.items() if s.startswith(str(y)) and "tora" in r[5])
    print(y, "天赦日", ten, "一粒万倍日", ichi, "寅の日", tora)
print("閏月", sorted(set((m[0].year, m[2]) for m in months if m[3] and OUT0 <= m[0].year <= OUT1)))

KEYS = ["tensha","ichi","taian","tora","mi","tsuchinotomi","kinoene","new","full","fujo"]
compact = {s: [r[0], r[1], r[2], r[3], r[4], sum(1 << KEYS.index(x) for x in r[5]), r[6], r[7]] for s, r in days.items()}
js = "/* 開運日カレンダーのデータ(2025〜2030年・日本時間)。gen.py で生成。\n * [旧暦月, 旧暦日, 閏月なら1, 六曜番号, 日の干支番号(0=甲子), 吉日フラグ, 二十四節気と時刻, 祝日] */\n"
js += "window.KAIUN_KEYS=" + json.dumps(KEYS) + ";\nwindow.KAIUN=" + json.dumps(compact, ensure_ascii=False, separators=(",", ":")) + ";\n"
open("data.js", "w", encoding="utf-8").write(js)
print("bytes", len(js.encode()))
