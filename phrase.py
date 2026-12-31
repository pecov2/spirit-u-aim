"""日本語を文節で折り返すための目印(<wbr>)を入れる。

見出し・カードの題名・表の見出しが「一/歩ずつ」のように言葉の途中で折り返さないようにする。
CSS の word-break:auto-phrase は一部のブラウザでしか動かないので、組み立てのときに切れ目を入れておき、
CSS 側は .jp{word-break:keep-all;overflow-wrap:anywhere} と組にして使う。

切れ目の判定は BudouX(Google, Apache License 2.0)の学習済みモデル tools/budoux-ja.json を使う。
計算はモデルの点数を足すだけなので、追加のインストールはいらない。
"""
import html
import json
import os
import re

_M = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "tools", "budoux-ja.json"), encoding="utf-8"))
_T = sum(sum(g.values()) for g in _M.values())
# 日付・時刻・数え方は、ひとかたまりのまま折り返さない
_KEEP = re.compile(r"\d+年(?:\d+月)?(?:\d+日)?(?:\([月火水木金土日](?:・祝)?\))?|\d+月\d+日(?:\([月火水木金土日](?:・祝)?\))?|\([月火水木金土日]・[^)]{2,8}\)|\d+時\d+分|[0-9A-Za-z.,〜/%:-]+[年月日時分歳本冊枚度回章級]?(?:\([月火水木金土日]\))?|「[^「」]{1,11}」"
                   r"|寒の入り|寒の内|お年玉付き|年賀はがき|初詣|鏡開き|しくみ|ふたご座|めでたい|三が日|松の内|初日の出|母天体|ならわし|ご利益|もののけ|うるう年|笑顔|わが家|いつ食べる|あっという間に|どのくらい|複合石けん|クリーニング|アイロン|ビューロー|参詣道|おはらい町|風日祈宮|ガイドブック|まつられている|弱アルカリ性|弱酸性|毎回読[まむ]|はちみつ|におい|ちがい|月立ち」だった。|って何|あけまして")
_NOHEAD = set("、。,.!?!?)]」』】〉》・ー〜…:;々ぁぃぅぇぉっゃゅょァィゥェォッャュョ")
_NOTAIL = set("([「『【〈《")


def split(s):
    """文を文節のリストに分ける。"""
    n, cut = len(s), []
    g = lambda k, x: _M.get(k, {}).get(x, 0)
    for i in range(1, n):
        v = 0
        if i > 2:
            v += g("UW1", s[i-3]) + g("TW1", s[i-3:i])
        if i > 1:
            v += g("UW2", s[i-2]) + g("BW1", s[i-2:i]) + g("TW2", s[i-2:i+1])
        v += g("UW3", s[i-1]) + g("UW4", s[i]) + g("BW2", s[i-1:i+1])
        if i + 1 < n:
            v += g("UW5", s[i+1]) + g("BW3", s[i:i+2]) + g("TW3", s[i-1:i+2])
        if i + 2 < n:
            v += g("UW6", s[i+2]) + g("TW4", s[i:i+3])
        hard = s[i-1] in "。、?!?!|・" and s[i] not in _NOHEAD
        if (hard or 2 * v - _T > 0) and s[i] not in _NOHEAD and s[i-1] not in _NOTAIL:
            cut.append(i)
    cut = sorted(set(cut) | {m.start() for m in re.finditer(r"(?<=[)日])\d+時|(?<=日)\([月火水木金土日]・[^)]{2,8}\)", s)})      # 日付と時刻のあいだは折り返してよい
    for m in re.finditer(r"\d{1,4}年\d{1,2}月(?:\d{1,2}日)?|\d{1,2}月\d{1,2}日|\d{1,2}時\d{1,2}分", s):      # 日付・時刻の中では切らない
        cut = [i for i in cut if not m.start() < i < m.end()]
    for m in _KEEP.finditer(s):
        cut = [i for i in cut if not (m.start() < i < m.end() or (i == m.start() and s[i:m.end()].strip() in "|｜"))]
    cut = sorted(set(cut) | {m.start() for m in re.finditer(r"(?<=[ぁ-ん一-龥])(?:複合石けん|はちみつ)", s)})
    out, a = [], 0
    for i in cut + [n]:
        out.append(s[a:i])
        a = i
    r = []
    for x in out:
        # 「有時」/ にたずねる → 「有時」に / たずねる(かぎかっこのすぐあとの助詞は、前の行に付ける)
        q = re.match(r"(?:とは|では|には|から|まで|って|だけ|[をはがにのとでもへや])(?![ぁ-ん]?[。、?!?!])", x) if x and r and r[-1][-1] in "」』)" else None
        if q or (x and r and r[-1][-1] in "」』)" and re.match(r"[ぁ-ん]", x) and len(x) <= 4):
            k = q.end() if q else len(x)
            r[-1] += x[:k]
            x = x[k:]
        # 「呼ばれる / わけ」「こんな / ふうに」のように、前とつなげて読む短い言葉の前では切らない
        if x and r and r[-1][-1] not in "。、?!?!|・」』)" and len(r[-1]) + len(x) <= 13 and re.match(r"(?:さ?れ[るたて]|して|した|する|なる|なった|ある|ない|いる|いた|ふうに|こと|もの|わけ|とき|まで|ため)", x):
            r[-1] += x
            continue
        if x and r and len(x) == 2 and x[1] in "。、?!?!" and r[-1][-1] not in "。?!?!":
            r[-1] += x           # 「九紫火星の / 年。」のように1文字だけが残る切れ目は、前とつなげる
        elif x:
            r.append(x)
    return r


def _nb(h):
    """「…」に の「」」と「に」のあいだで折り返さない。"""
    return re.sub(r"([^<>&;\s][」』)])([ぁ-ん])", r'<span class="nb">\1\2</span>', h)


def jp(s):
    """ふつうの文字列 → 切れ目つきの HTML(エスケープ済み)。"""
    return _nb("<wbr>".join(html.escape(x, quote=True) for x in split(str(s))))


def jp_title(s):
    """題名・見出し: 「、」や「?」までのひと続きを、なるべく同じ行にまとめる(入りきらないときだけ、文節で折り返す)。"""
    out, cl = [], []
    for x in split(str(s)):
        cl.append(x)
        if x[-1] in "、。?!?!|:":
            out.append(cl)
            cl = []
    out += [cl] if cl else []
    i = 0
    while i < len(out) - 1:      # 「1949年、」「ベルクソン、」だけの行をつくらない
        if sum(map(len, out[i])) <= 7:
            out[i:i + 2] = [out[i] + out[i + 1]]
        else:
            i += 1
    if len(out) < 2:
        return jp(s)
    return "<wbr>".join(('<span class="cl ask">' if c[-1][-1] in "??" else '<span class="cl">') + _nb("<wbr>".join(html.escape(x, quote=True) for x in c)) + "</span>" for c in out)


def jp_html(h):
    """すでに HTML になっている短い見出しなど: タグの外の文字にだけ切れ目を入れる。"""
    parts = re.split(r"(<[^>]+>)", h)
    return "".join(p if p.startswith("<") else jp(html.unescape(p)) for p in parts)


if __name__ == "__main__":
    import sys
    for a in sys.argv[1:]:
        print(" / ".join(split(a)))
