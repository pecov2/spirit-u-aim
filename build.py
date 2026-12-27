#!/usr/bin/env python3
"""Myon ミュオン: content/posts/*.md から静的サイトを作る。

使い方: python3 build.py
- 記事: content/posts/YYYY-MM-DD-slug.md (先頭に YAML の front matter。項目は AUTOPOST.md を参照)
- 出力: index.html, page/N/, posts/<slug>/, category/<key>/, tags/<tag>/, img/, feed.xml, sitemap.xml, about/, privacy/
- デザイン: 70年代サイケ × イラストマガジン。イラストは illus.py が SVG で描く
"""
import html, json, math, os, re, shutil, sys
from datetime import datetime, timezone, timedelta

try:
    import markdown, yaml
except ImportError:
    sys.exit("pip install markdown pyyaml --break-system-packages を実行してください")

ROOT = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, ROOT)
import illus  # noqa: E402
import michi  # noqa: E402
import natural  # noqa: E402  (/natural/ Myon Natural)
import travel  # noqa: E402  (/travel/ Myon Travel)

SITE = {
    "name": "Myon ミュオン",
    "logo": "Myon",
    "motto": "A little wisdom for everyday life.",   # Myon のキャッチコピー
    "tagline": "宇宙・自然・哲学・神秘。日常をちょっと面白くする知識マガジン。",
    "catch": "世界は、思ったより不思議。",
    "url": "https://spirit.u-aim.com",
    "author": "Myon編集部",
    "per_page": 12,
    # SNS のアカウントができたら [("X", "https://x.com/..."), ("Instagram", "https://...")] のように入れる
    "sns": [],
    # 新着のメール通知(follow.it)。サイトの RSS を読んで、新しい記事をメールで届ける
    "mail_action": "https://api.follow.it/subscribe",
    "feed": "https://spirit.u-aim.com/feed.xml",
    # Google AdSense(自動広告。ことばラボ・AIM UNIVERSITY・u-aim.com と同じアカウント)。空にすると記事ページに広告を出さない
    # アプリ(/apps/<name>/)は各アプリの js/ads.js で読み込む
    "adsense": "ca-pub-8050823753741478",
    # アフィリエイト(商品紹介ボックス)。ID を入れると、各ボタンが紹介リンクになる。空ならふつうの検索リンク
    "aff": {
        "amazon_tag": "aim01-22",                               # Amazon アソシエイトのトラッキングID
        "rakuten_id": "1d37b754.97b26f56.1d37b755.887edd0a",    # 楽天アフィリエイトID
        "vc_sid": "3574134", "vc_pid": "887147799",              # バリューコマース(Yahoo!ショッピング)の sid と pid
        # ※ ここに入れるのは、リンクに表示されても問題のない公開用の ID だけ。API のシークレットキーは入れない
    },
}
# カテゴリー: キー → (英名, 日本語, 説明, 背景色, 代表モチーフ)
CATS = {
    "cosmos": ("COSMOS", "宇宙・天体", "星や月、太陽のめぐりと、空にまつわる物語。", illus.NIGHT, "planet"),
    "spiritual": ("SPIRITUAL", "精神・意識", "こころと意識、暦と開運、目に見えないものの話。", illus.P, "eye"),
    "mythology": ("MYTHOLOGY", "神話・神道", "神さまと神話、神社と古いならわし。", illus.O, "torii"),
    "philosophy": ("PHILOSOPHY", "哲学・思想", "生き方や考え方を、やさしい言葉で。", illus.Y, "head"),
    "nature": ("NATURE", "自然・生命", "花と木と動物、季節と生命のふしぎ。", illus.G, "flower"),
    "science": ("SCIENCE", "科学・人体", "からだと脳、科学で見るふしぎの正体。", illus.C, "atom"),
}
BLOBS = ["#DCCFF6", "#F8E27F", "#F5C2D6", "#C9DCB4", "#F8C4A8"]   # カード背景の形の色
QUOTES = ["#2A2321", "#E5502E", "#3C64C8", "#D94F8C", "#5E7F52"]  # 「“」の色
CAT_DOT = {"cosmos": "#33305A", "spiritual": "#D985A5", "mythology": "#E87950", "philosophy": "#F5D66D", "nature": "#78966B", "science": "#3C64C8"}
# Myon のアプリ(/apps/<名前>/ に置いている。2026-12-12 に app.u-aim.com から移した)。記事の本文にキーワードがあると、記事の中にアプリへの案内が自動で入る
APPS = {
    "stone": dict(name="パワーストーン図鑑", en="Power Stones", url="/apps/stone/",
                  desc="41種類の石の意味を調べて、手首のサイズに合わせたオリジナルのブレスレットを組み立てられる無料アプリ。",
                  cta="ブレスレットを作ってみる", bg="#DCCFF6",
                  words=["パワーストーン", "天然石", "ブレスレット", "水晶", "アメジスト", "ローズクォーツ"]),
    "birth": dict(name="誕生石・星座石チェッカー", en="Birthstones", url="/apps/birthstone/",
                  desc="生年月日を入れるだけで、2021年改定の誕生石、星座の石、数秘術の石がわかる無料アプリ。月別の誕生石一覧つき。",
                  cta="自分の石を調べる", bg="#C9DCB4", words=["誕生石", "星座の石", "星座石", "ライフパスナンバー", "数秘術"]),
    "check": dict(name="お悩み別ストーン診断", en="Stone Check", url="/apps/stone-check/",
                  desc="4つの質問に答えるだけで、いまの悩みや気持ちに合うパワーストーンを3つ提案。結果の石でブレスレットも作れます。",
                  cta="診断してみる", bg="#F5C2D6", words=[]),
    "kaiun": dict(name="開運日カレンダー", en="Lucky Days", url="/apps/kaiun/",
                  desc="天赦日・一粒万倍日・寅の日・大安・新月満月を月のカレンダーで確認。次の天赦日までのカウントダウンや、スマホのカレンダーへの追加も。",
                  cta="開運日を見る", bg="#FBF1CC", words=["天赦日", "一粒万倍日", "寅の日", "巳の日", "己巳の日", "甲子の日", "開運日", "不成就日"]),
    "angel": dict(name="エンジェルナンバー辞典", en="Angel Numbers", url="/apps/angel/",
                  desc="111・444・1111など、よく見る数字の意味を恋愛・仕事・お金のヒントつきで。辞書にない数字も1けたずつ読み解けます。",
                  cta="数字の意味を調べる", bg="#DCCFF6", words=["エンジェルナンバー", "ゾロ目"]),
    "tarot": dict(name="タロット占い", en="Tarot", url="/apps/tarot/",
                  desc="カードをシャッフルして自分で選ぶ、1枚引きと3枚引き(過去・現在・未来)。大アルカナ22枚の意味を図鑑で調べられます。",
                  cta="カードを引いてみる", bg="#F8C4A8", words=["タロット"]),
    "tesou": dict(name="手相のてならい", en="Palm Reading", url="/apps/tesou/",
                  desc="手のひらの図をタップして、生命線や感情線、金星丘などの意味を学べる無料アプリ。クイズで復習も。",
                  cta="手相を学んでみる", bg="#F8E27F",
                  words=["手相", "生命線", "感情線", "頭脳線", "運命線"]),
    "moon": dict(name="月のカレンダー", en="Moon", url="/apps/moon/",
                 desc="今日の月の形と月齢、次の新月・満月までの日数がわかる月のカレンダー。新月に願いを書いて満月にふり返る「願いノート」つき。",
                 cta="今日の月を見る", bg="#DCCFF6", words=["新月", "満月", "月齢", "スーパームーン", "十五夜", "ブルームーン"]),
    "yume": dict(name="夢占い辞典", en="Dreams", url="/apps/yume/",
                 desc="蛇の夢、歯が抜ける夢、追いかけられる夢など、96の夢の意味を調べられる夢占い辞典。今日のヒントつき。",
                 cta="夢の意味を調べる", bg="#CFE1F5", words=["夢占い", "夢の意味", "予知夢", "明晰夢"]),
    "kyusei": dict(name="九星気学チェッカー", en="Nine Star Ki", url="/apps/kyusei/",
                   desc="生年月日から本命星・月命星と、今年・今月の運気、今年気をつけたい方位がわかります。立春・節入りで正しく区切ります。",
                   cta="自分の星を調べる", bg="#F8E27F", words=["九星", "本命星", "吉方位", "五黄", "方位除け"]),
    "omikuji": dict(name="Myon おみくじ", en="Omikuji", url="/apps/omikuji/",
                    desc="みくじ筒をふると、百の引き出しから一枚。古い和歌と読みときで楽しむ、1日1回のおみくじ。年に一枚の初みくじと、結んで残すみくじ掛けつき。",
                    cta="おみくじを引く", bg="#F5C2D6", words=["おみくじ", "御神籤", "初詣", "初みくじ", "待ち人"]),
    "eto": dict(name="干支と守り本尊", en="Eto", url="/apps/eto/",
                desc="生まれ年から、干支(六十干支)と十二支の守り本尊、ご真言、縁日がわかります。",
                cta="守り本尊を調べる", bg="#FBF1CC", words=["干支", "守り本尊", "十二支", "還暦"]),
    "jinja": dict(name="神社のご利益さがし", en="Shrines", url="/apps/jinja/",
                  desc="縁結び・金運・合格祈願・厄除けなど、叶えたいお願いから、ご利益のある神さまと代表的な神社がわかります。",
                  cta="神さまをさがす", bg="#F8C4A8", words=["ご利益", "神社", "参拝", "お参り"]),
    "breath": dict(name="呼吸と瞑想のタイマー", en="Breathe", url="/apps/breath/",
                   desc="ふくらむ円に合わせて呼吸するだけ。ボックス呼吸・4-7-8呼吸・5秒呼吸から選べる、1〜10分の瞑想タイマー。",
                   cta="呼吸をはじめる", bg="#C9DCB4", words=["瞑想", "呼吸法", "マインドフルネス"]),
    "oracle": dict(name="オラクルカード", en="Oracle", url="/apps/oracle/",
                   desc="Myon オリジナルの36枚から1枚引いて、今のあなたへのやさしいメッセージを受け取ります。今日のアクションつき。",
                   cta="カードを引く", bg="#EAD3F2", words=["オラクルカード", "オラクル"]),
    "suuhi": dict(name="数秘術の計算", en="Numerology", url="/apps/suuhi/",
                  desc="生年月日とローマ字の名前から、ライフパスナンバーなど7つの数を計算。マスターナンバー11・22・33対応、計算の途中経過つき。",
                  cta="自分の数を調べる", bg="#F8C4A8", words=["数秘術", "ライフパスナンバー", "マスターナンバー"]),
    "seasons": dict(name="七十二候図鑑", en="Seasons", url="/apps/seasons/",
                    desc="今日は七十二候のどの季節？ 約5日ごとに移り変わる72の季節を、旬の草花・生き物・味とイラストで。毎日ひらきたくなる季節の図鑑。",
                    cta="今日の季節を見る", bg="#C9DCB4", words=["七十二候", "二十四節気", "初候", "次候", "末候"]),
    "kami": dict(name="日本神話図鑑", en="Mythology", url="/apps/kami/",
                 desc="天照大御神、須佐之男命、大国主神、国之常立神、瀬織津姫など39柱の神さまのプロフィール・神話・ご神徳。神さま同士のつながりを家系図でたどれます。",
                 cta="神さまを調べる", bg="#DCCFF6", words=["古事記", "日本書紀", "天照大御神", "須佐之男", "大国主", "伊邪那岐", "伊邪那美", "国常立", "瀬織津姫", "菊理媛", "宗像三女神", "住吉三神", "熊野"]),
    "roushi": dict(name="老子のことば", en="Laozi", url="/apps/roushi/",
                   desc="「上善は水の若し」「足るを知る者は富む」。老子のことばを一日ひとつ、やさしい意味と今日のヒントつきで。",
                   cta="今日のことばを読む", bg="#DDEBF5", words=["老子", "道徳経", "タオ", "無為自然", "足るを知る", "上善"]),
    "butsu": dict(name="仏尊・仏像図鑑", en="Buddhas", url="/apps/butsu/",
                  desc="如来・菩薩・明王・天部の違いから、32の仏さまの姿・持物・印相・ご利益・真言まで。お寺で仏像に会うのが楽しくなる図鑑。",
                  cta="仏さまを調べる", bg="#F8E27F", words=["仏像", "如来", "菩薩", "明王", "観音", "不動明王", "真言", "印相"]),
    "zen": dict(name="禅語辞典", en="Zen Words", url="/apps/zen/",
                desc="「日日是好日」「一期一会」「本来無一物」など42の禅語を、原典・意味・日常での実践とともに。毎日ひとつ、今日の禅語つき。",
                cta="今日の禅語を見る", bg="#F4EBD5", words=["禅語", "坐禅", "一期一会", "日日是好日", "禅僧", "茶の湯"]),
    "gogyo": dict(name="五行診断", en="Five Elements", url="/apps/gogyo/",
                  desc="生年月日から、木・火・土・金・水の五行バランスを計算。あなたの本質の五行と、足りない五行をおぎなう暮らしのヒント。",
                  cta="五行を調べる", bg="#C9DCB4", words=["五行", "陰陽", "四柱推命", "木火土金水", "相生", "相剋"]),
    "inyou": dict(name="陰陽五行図鑑", en="Yin Yang", url="/apps/inyou/",
                  desc="陰陽、五行、十干十二支、六十干支、相生・相剋の関係を、さわって動かせる図で学べる図鑑。西暦から干支も調べられます。",
                  cta="図で学ぶ", bg="#DCCFF6", words=["陰陽", "十干", "十二支", "六十干支", "陰陽五行", "陰陽道", "太極"]),
    "sukuyo": dict(name="宿曜占星術", en="Sukuyo", url="/apps/sukuyo/",
                   desc="生年月日を旧暦に直して、27宿の本命宿を計算。絵でめぐる27宿の図鑑、相性、毎日の宿の暦、本当の月の位置まで。『宿曜経』の原典もたどれます。",
                   cta="本命宿を調べる", bg="#DCCFF6", words=["宿曜", "27宿", "二十七宿", "本命宿", "空海"]),
    "eki": dict(name="易経・易占い", en="I Ching", url="/apps/eki/",
                desc="3枚のコインを6回なげて、六十四卦で占う易占い。本卦・変爻・之卦の読み方と、64卦の意味、八卦の一覧つき。",
                cta="易をたてる", bg="#F8E27F", words=["易経", "易占い", "八卦", "六十四卦", "当たるも八卦"]),
    "omamori": dict(name="お守り図鑑", en="Omamori", url="/apps/omamori/",
                    desc="縁結び・厄除け・勝守・学業・金運など20種類のお守りの意味と持ち方、代表的な神社やお寺。返納の作法もわかります。",
                    cta="お守りを調べる", bg="#F5C2D6", words=["お守り", "御守", "授与", "返納", "古札", "どんど焼き"]),
    "shodo": dict(name="書道・文字の美学", en="Calligraphy", url="/apps/shodo/",
                  desc="漢字の成り立ち、5つの書体、永字八法、書の名人、古典の名句まで。好きなことばを筆文字で表示できます。",
                  cta="文字の美を学ぶ", bg="#F4EBD5", words=["書道", "書体", "楷書", "行書", "草書", "王羲之", "三筆", "書き初め"]),
    "kodo": dict(name="香道・お香図鑑", en="Incense", url="/apps/kodo/",
                 desc="沈香・伽羅・白檀などの香木、お香の種類、六国五味、聞香の作法と源氏香、お香の歴史まで。",
                 cta="香りの世界へ", bg="#DCCFF6", words=["お香", "香道", "沈香", "伽羅", "白檀", "聞香", "線香"]),
    "sado": dict(name="茶道・侘び寂び", en="Wabi Sabi", url="/apps/sado/",
                 desc="お茶のいただき方、茶道具、月ごとの季節の設え、侘び寂びの思想と利休七則まで。はじめての茶の湯に。",
                 cta="茶の湯を学ぶ", bg="#C9DCB4", words=["茶道", "茶の湯", "侘び寂び", "わび・さび", "千利休", "抹茶", "茶会"]),
    "chakra": dict(name="チャクラ・エネルギー図鑑", en="Chakras", url="/apps/chakra/",
                   desc="7つのチャクラの位置・色・意味と瞑想、クンダリニー、ナーディー、プラーナと五つの風、ヨーガの伝統まで。",
                   cta="チャクラを見る", bg="#DCCFF6", words=["チャクラ", "第三の目", "クンダリーニ", "クンダリニー", "ヨガ", "ヨーガ", "プラーナ"]),
    "astro": dict(name="西洋占星術", en="Astrology", url="/apps/astro/",
                  desc="天文時計が、生まれた瞬間の空まで巻きもどる。太陽・月・アセンダントとホロスコープ、人生の節目、ボイドタイム、相性も。",
                  cta="ホロスコープを作る", bg="#DCCFF6", words=["占星術", "ホロスコープ", "星座占い", "太陽星座", "月星座", "アセンダント", "水星逆行", "12星座"]),
    "seiza": dict(name="星座神話図鑑", en="Constellations", url="/apps/seiza/",
                  desc="88星座の形とギリシャ神話、星の名前の由来、季節ごとの星空マップ。黄道12星座と占星術のちがいも。",
                  cta="星空をたどる", bg="#CFE1F5", words=["星座", "ギリシャ神話", "オリオン", "北斗七星", "すばる", "天の川", "七夕", "流星群"]),
    "theo": dict(name="神智学図鑑", en="Theosophy", url="/apps/theo/",
                 desc="ブラヴァツキーの思想、人間の七つの原理、カルマと輪廻、七つの光線、神智学協会の歴史と人物を図で。",
                 cta="神智学を学ぶ", bg="#C9DCB4", words=["神智学", "ブラヴァツキー", "輪廻", "カルマ", "アカシック", "オーラ"]),
    "steiner": dict(name="人智学図鑑", en="Anthroposophy", url="/apps/steiner/",
                    desc="シュタイナーの四つの構成要素、人生の七年周期、十二感覚、自由の哲学、シュタイナー教育や農業への応用まで。",
                    cta="人智学を学ぶ", bg="#DCCFF6", words=["シュタイナー", "人智学", "シュタイナー教育", "オイリュトミー", "バイオダイナミック"]),
    "kabbala": dict(name="生命の樹図鑑", en="Tree of Life", url="/apps/kabbala/",
                    desc="ユダヤ神秘主義カバラの生命の樹。10のセフィラ、22のパス、4つの世界、タロットや占星術との対応。",
                    cta="生命の樹をたどる", bg="#F5D66D", words=["カバラ", "生命の樹", "セフィロト", "セフィラ", "ゴールデン・ドーン"]),
    "mystic": dict(name="神秘思想人物図鑑", en="Mystics", url="/apps/mystic/",
                   desc="プロティノス、ベーメ、スヴェーデンボリ、空海、老子、エックハルト、ユングなど、東西の神秘家21人を年表で。",
                   cta="人物をたどる", bg="#F8C4A8", words=["神秘主義", "神秘思想", "スヴェーデンボリ", "グノーシス", "エックハルト", "ユング", "グルジェフ", "空海"]),
    "tenshi": dict(name="天使・大天使図鑑", en="Angels", url="/apps/tenshi/",
                   desc="ミカエルからルシファーまで、27の天使をステンドグラスの窓で。九階級、七大天使のちがい、名画での見分けかた、誕生日と72の天使も。",
                   cta="天使に会う", bg="#FBF1CC", words=["天使", "大天使", "ミカエル", "ガブリエル", "ラファエル", "守護天使"]),
    "twinray": dict(name="ツインレイ図鑑", en="Twin Flames", url="/apps/twinray/",
                    desc="ツインレイ・ツインソウル・ソウルメイトの違い、出会いから統合までの7つの段階、そのルーツ。いまの関係を見つめる心の整理シートも。",
                    cta="ツインレイを知る", bg="#F5C2D6", words=["ツインレイ", "ツインソウル", "ソウルメイト", "ツインフレーム", "サイレント期間", "運命の人"]),
    "starseed": dict(name="スターシード診断", en="Starseed", url="/apps/starseed/",
                     desc="22の質問で、魂のふるさとの星と地球での役割を診断。答えるたびに自分だけの星座ができます。海外の語り手の話と、今夜の空での見つけかたも。",
                     cta="魂の星を診断する", bg="#DCCFF6", words=["スターシード", "プレアデス", "シリウス", "アルクトゥルス", "ライトワーカー"]),
    "aura": dict(name="オーラ診断", en="Aura", url="/apps/aura/",
                 desc="10の質問で、いまのあなたのオーラの色を診断。10色の意味と関連するチャクラ・石、オーラの7つの層、その歴史も。",
                 cta="オーラを診断する", bg="#F5C2D6", words=["オーラ", "オーラの色", "オーラ診断", "後光"]),
    "lightworker": dict(name="ライトワーカー図鑑", en="Lightworker", url="/apps/lightworker/",
                        desc="ライトワーカー、ヒーラー、ウェイシャワー、エンパス、インディゴ・チルドレンなどの意味と、あなたの光の役割診断。",
                        cta="光の役割を知る", bg="#FBF1CC", words=["ライトワーカー", "ヒーラー", "エンパス", "インディゴ・チルドレン", "アースエンジェル", "ウェイシャワー"]),
    "michi": dict(name="アセンションの羅針盤", en="Ascension Compass", url="/michishirube/",
                  desc="20の問いで、一霊四魂をもとにした5つの光のバランスを見つめ、今週ためせる「行」を選ぶセルフチェック。日月神示、出口王仁三郎、ブッダ、老子の教えから。",
                  cta="羅針盤をひらく", bg="#F5C2D6", words=["身魂磨き", "一霊四魂", "5次元の意識", "ハイヤーセルフ"]),
    "ascension": dict(name="アセンション図鑑", en="Ascension", url="/apps/ascension/",
                      desc="アセンション(次元上昇)、3次元・5次元の意識、波動の意味をやさしく解説。いまの意識をふりかえる「意識のものさし」つき。",
                      cta="アセンションを知る", bg="#DCCFF6", words=["アセンション", "次元上昇", "5次元", "波動", "風の時代", "水瓶座の時代"]),
    "geometry": dict(name="神聖幾何学図鑑", en="Sacred Geometry", url="/apps/geometry/",
                desc="フラワー・オブ・ライフ、メタトロンキューブ、マカバ、プラトン立体、黄金比を、描かれていく図と回る立体で。",
                cta="図形を見る", bg="#FBF1CC", words=["神聖幾何学", "フラワーオブライフ", "フラワー・オブ・ライフ", "メタトロンキューブ", "マカバ", "黄金比", "フィボナッチ"]),
    "akashic": dict(name="アカシックレコード", en="Akashic Records", url="/apps/akashic/",
                desc="宇宙の記録・魂の記憶という思想のルーツと、自分の内側をたずねる「魂の図書館」の問いかけワーク・誘導瞑想。",
                cta="魂の図書館へ", bg="#DCCFF6", words=["アカシックレコード", "アカシック", "魂の記憶", "エドガー・ケイシー"]),
    "pastlife": dict(name="前世・カルマ診断", en="Past Lives", url="/apps/pastlife/",
                desc="輪廻転生とカルマの思想、8つの質問の前世イメージ診断、人生のテーマをふりかえるワーク。",
                cta="前世を診断する", bg="#F5C2D6", words=["前世", "過去世", "輪廻", "輪廻転生", "カルマ", "生まれ変わり"]),
    "frequency": dict(name="波動・周波数図鑑", en="Frequency", url="/apps/frequency/",
                desc="ソルフェジオ周波数、432Hz、バイノーラルビートを実際に鳴らして、音の物理とスピリチュアルな解釈を分けて学ぶ。",
                cta="音を聴く", bg="#CFE1F5", words=["ソルフェジオ", "周波数", "528Hz", "432Hz", "バイノーラル", "音叉", "シンギングボウル", "音響療法"]),
    "divine": dict(name="神聖な男性性・女性性", en="Divine Masculine & Feminine", url="/apps/divine/",
                desc="陰陽、シヴァとシャクティ、アニマとアニムスなど東西の思想と、自分のなかのバランスチェック。",
                cta="バランスを見る", bg="#F5D66D", words=["男性性", "女性性", "ディヴァインフェミニン", "陰陽", "アニマ", "シャクティ"]),
    "synchro": dict(name="シンクロニシティ日記", en="Synchronicity", url="/apps/synchro/",
                desc="意味のある偶然やゾロ目の数字を記録して、自分なりの意味をふりかえる日記。記録は端末の中だけに保存。",
                cta="日記を書く", bg="#F7F5FB", words=["シンクロニシティ", "シンクロ", "共時性", "ゾロ目", "偶然の一致"]),
    "manifest": dict(name="引き寄せ・願望ノート", en="Manifestation", url="/apps/manifest/",
                desc="願いの設定(WOOP)、アファメーション、ビジョンボード、感謝日記がひとつになった願望ノート。",
                cta="ノートをひらく", bg="#FBF1CC", words=["引き寄せ", "引き寄せの法則", "アファメーション", "ビジョンボード", "感謝日記", "願望"]),
    "greek": dict(name="ギリシャ神話図鑑", en="Greek Mythology", url="/apps/greek/",
                desc="オリュンポス12神と英雄たち、神々の家系図、星座になった物語を図鑑で。",
                cta="図鑑をひらく", bg="#EEF3FB", words=["ギリシャ神話", "ゼウス", "オリュンポス", "アテナ", "アポロン", "ヘラクレス"]),
    "hindu": dict(name="インド神話図鑑", en="Hindu Mythology", url="/apps/hindu/",
                desc="ブラフマー・ヴィシュヌ・シヴァの三神一体、ヴィシュヌの10の化身、4つのユガ。",
                cta="図鑑をひらく", bg="#FDF0DC", words=["インド神話", "ヒンドゥー", "シヴァ", "ヴィシュヌ", "ガネーシャ", "ラーマーヤナ"]),
    "norse": dict(name="北欧神話図鑑", en="Norse Mythology", url="/apps/norse/",
                desc="オーディン・トール・ロキ、世界樹ユグドラシルと九つの世界、ラグナロク。",
                cta="図鑑をひらく", bg="#EAF0F4", words=["北欧神話", "オーディン", "トール", "ロキ", "ユグドラシル", "ラグナロク"]),
    "egypt": dict(name="エジプト神話図鑑", en="Egyptian Mythology", url="/apps/egypt/",
                desc="ラー・オシリス・イシス、九柱神と、死者の書の「心臓の審判」体験。",
                cta="図鑑をひらく", bg="#FBF1CC", words=["エジプト神話", "ラー", "オシリス", "イシス", "ホルス", "アヌビス", "死者の書"]),
    "chinese": dict(name="中国神話図鑑", en="Chinese Mythology", url="/apps/chinese/",
                desc="盤古・女媧・西王母、四神と五行、仙人たちの物語。",
                cta="図鑑をひらく", bg="#FCE9E4", words=["中国神話", "盤古", "女媧", "西王母", "四神", "青龍", "山海経"]),
    "celtic": dict(name="ケルト神話図鑑", en="Celtic Mythology", url="/apps/celtic/",
                desc="ダーナ神族とドルイド、アーサー王伝説、一年の輪の8つの祭り。",
                cta="図鑑をひらく", bg="#EEF4E4", words=["ケルト神話", "ケルト", "ドルイド", "アーサー王", "サウィン", "ハロウィン"]),
    "mesopotamia": dict(name="メソポタミア神話図鑑", en="Mesopotamian Mythology", url="/apps/mesopotamia/",
                desc="ギルガメシュ叙事詩とイナンナ、人類最古の神話と洪水伝説。",
                cta="図鑑をひらく", bg="#F4EAD5", words=["メソポタミア", "シュメール", "ギルガメシュ", "イナンナ", "イシュタル", "バビロニア"]),
    "mesoamerica": dict(name="マヤ・アステカ神話図鑑", en="Maya & Aztec Mythology", url="/apps/mesoamerica/",
                desc="ケツァルコアトルと五つの太陽、今日のマヤ暦(ツォルキン・長期暦)。",
                cta="図鑑をひらく", bg="#E4F4F2", words=["マヤ", "アステカ", "マヤ暦", "ツォルキン", "ケツァルコアトル", "ククルカン"]),
    "philosophers": dict(name="哲学者図鑑", en="Philosophers", url="/apps/philosophers/",
                desc="ソクラテスからニーチェ、孔子・ブッダまで。大きな問いに哲学者たちが答える。",
                cta="図鑑をひらく", bg="#F4F1EA", words=["哲学", "哲学者", "ソクラテス", "プラトン", "ニーチェ", "ストア派", "カント"]),
    "vedic": dict(name="ヴェーダ・インド思想図鑑", en="Vedic Wisdom", url="/apps/vedic/",
                desc="ウパニシャッドの梵我一如、バガヴァッド・ギーターの四つのヨーガ、六派哲学。",
                cta="図鑑をひらく", bg="#FDF0DC", words=["ヴェーダ", "ウパニシャッド", "バガヴァッド・ギーター", "梵我一如", "アートマン", "ブラフマン", "ヨーガ・スートラ"]),
    "alchemy": dict(name="錬金術図鑑", en="Alchemy", url="/apps/alchemy/",
                desc="賢者の石、四大元素、三原質、七つの金属と惑星、大いなる業の四段階。",
                cta="図鑑をひらく", bg="#F1ECF8", words=["錬金術", "賢者の石", "エメラルド板", "ヘルメス", "ウロボロス", "パラケルスス"]),
    "planets": dict(name="惑星と神々の対応図鑑", en="Planets & Gods", url="/apps/planets/",
                desc="七つの惑星と神々・金属・曜日の対応、曜日の順の秘密、今日の惑星。",
                cta="今日の惑星を見る", bg="#EAF0F8", words=["惑星", "七曜", "曜日の由来", "惑星時間", "カルデア", "九曜"]),
    "meteorite": dict(name="隕石図鑑", en="Meteorites", url="/apps/meteorite/",
                  desc="コンドライト、鉄隕石、パラサイト、月や火星から来た石まで。直方隕石や習志野隕石など世界と日本の有名な隕石など41項目と、「隕石かも?チェック」。",
                  cta="隕石を調べる", bg="#E8DCC8", words=["隕石", "隕鉄", "火球", "コンドライト", "モルダバイト", "テクタイト"]),
    "runes": dict(name="ルーン文字図鑑", en="Runes", url="/apps/runes/",
                desc="古フサルク24文字の形と意味、ルーンを引く、名前をルーン文字で書く。",
                cta="ルーンを引く", bg="#EAF0F4", words=["ルーン", "ルーン文字", "フサルク", "ルーン占い", "ルーンストーン"]),
    "scripts": dict(name="古代文字図鑑", en="Ancient Scripts", url="/apps/scripts/",
                desc="ヒエログリフ、楔形文字、甲骨文字、ABCのなりたち。名前をオガム文字で書く。",
                cta="図鑑をひらく", bg="#F4EAD5", words=["古代文字", "ヒエログリフ", "楔形文字", "甲骨文字", "梵字", "オガム", "ロゼッタ"]),
    "creatures": dict(name="幻獣・神獣図鑑", en="Mythical Creatures", url="/apps/creatures/",
                desc="ドラゴンと竜、フェニックスと鳳凰、ユニコーンと麒麟、日本の妖怪。東西くらべつき。",
                cta="図鑑をひらく", bg="#EEF4E4", words=["幻獣", "神獣", "ドラゴン", "フェニックス", "麒麟", "鳳凰", "ユニコーン", "妖怪", "天狗", "河童"]),
    "cosmology": dict(name="宇宙創造・世界観図鑑", en="Cosmology", url="/apps/cosmology/",
                desc="世界の創造神話、世界樹と須弥山、死後の世界、円環と直線の時間、科学の宇宙論。",
                cta="図鑑をひらく", bg="#EAF0F8", words=["創造神話", "創世神話", "世界観", "宇宙観", "世界樹", "須弥山", "死後の世界", "ビッグバン"]),
    "sennin": dict(name="仙道・仙人思想図鑑", en="Taoist Immortals", url="/apps/sennin/",
                desc="精・気・神の三宝、三丹田と小周天、内丹術と気功、仙人の伝説、役行者と修験道。丹田呼吸のやりかたつき。",
                cta="図鑑をひらく", bg="#EEF4E4", words=["仙道", "仙人", "丹田", "小周天", "内丹", "気功", "導引", "修験道", "役行者"]),
    "jujutsu": dict(name="呪術・まじない図鑑", en="Charms & Rites", url="/apps/jujutsu/",
                desc="陰陽道と安倍晴明、式神、九字、祓い・祝詞・言霊、お札、世界のお守り。歴史と文化として。",
                cta="図鑑をひらく", bg="#EAE8F4", words=["陰陽道", "陰陽師", "安倍晴明", "式神", "九字", "祓い", "祝詞", "言霊", "まじない", "呪術"]),
    "shinshi": dict(name="神使・眷属図鑑", en="Divine Messengers", url="/apps/shinshi/",
                desc="稲荷の狐、春日の鹿、八幡の鳩、八咫烏、天神の牛。神さまのお使いと、神社の神使クイズ。",
                cta="クイズに挑戦", bg="#FCE9E4", words=["神使", "眷属", "稲荷", "お稲荷さん", "八咫烏", "狛犬", "神の使い"]),
    "magic": dict(name="白魔術・黒魔術図鑑", en="White & Black Magic", url="/apps/magic/",
                desc="自然魔術と儀式魔術、グリモワール、ヘルメス主義、黄金の夜明け団、魔女術、白と黒という分類の歴史と倫理。",
                cta="図鑑をひらく", bg="#EAE8F4", words=["魔術", "白魔術", "黒魔術", "魔女", "ウィッカ", "グリモワール", "黄金の夜明け団", "ヘルメス主義"]),
    "tantra": dict(name="性の神秘・タントラ図鑑", en="Sacred Union", url="/apps/tantra/",
                desc="インドのタントラ、シヴァとシャクティ、中国の陰陽と養生思想、聖婚、錬金術、ユング。生命力と創造の思想史。",
                cta="図鑑をひらく", bg="#FCE9E4", words=["タントラ", "シャクティ", "クンダリニー", "聖婚", "カーマ・スートラ", "歓喜天"]),
    "shaman": dict(name="シャーマニズム図鑑", en="Shamanism", url="/apps/shaman/",
                desc="精霊信仰、トランス、三つの世界と世界樹、イタコ・ユタ・ムーダン、世界のシャーマン。太鼓の音つき。",
                cta="図鑑をひらく", bg="#F4EAD5", words=["シャーマン", "シャーマニズム", "アニミズム", "精霊", "イタコ", "ユタ", "トランス"]),
    "herb": dict(name="植物・薬草図鑑", en="Botany & Herbalism", url="/apps/herb/",
                desc="日本の野草と薬草、ハーブ、樹木、神聖な植物の花言葉と伝承と育て方。今月の植物も。",
                cta="図鑑をひらく", bg="#EEF4E4", words=["薬草", "ハーブ", "花言葉", "野草", "植物", "ヨモギ", "ラベンダー"]),
    "fengshui": dict(name="風水図鑑", en="Feng Shui", url="/apps/fengshui/",
                desc="陰陽五行、八卦と方位の羅盤、四神相応と龍脈、玄関・寝室の配置。住まいの気の流れチェックつき。",
                cta="羅盤を見る", bg="#EEF4E4", words=["風水", "八卦", "羅盤", "四神相応", "龍脈", "気の流れ"]),
    "kaso": dict(name="家相診断", en="Kaso", url="/apps/kaso/",
                desc="鬼門と裏鬼門、張りと欠け、玄関・台所・トイレの方角。間取りを入れて簡易チェック。",
                cta="間取りをチェック", bg="#F4EAD5", words=["家相", "鬼門", "裏鬼門", "間取り", "張り欠け"]),
    "ninso": dict(name="人相学図鑑", en="Face Reading", url="/apps/ninso/",
                desc="額・眉・目・鼻・口・耳・顎の伝統的な読みかた、三停と十二宮、人相学の歴史。タップできる顔の地図。",
                cta="顔の地図を見る", bg="#FCE9E4", words=["人相", "人相学", "観相", "顔相", "福耳"]),
    "vegan": dict(name="ヴィーガン図鑑", en="Vegan Living", url="/apps/vegan/",
                desc="ヴィーガンの思想・歴史・動物倫理、食のスタイル、代替食材、暮らしの実践。動物由来の原材料辞典つき。",
                cta="原材料を調べる", bg="#EEF4E4", words=["ヴィーガン", "ベジタリアン", "プラントベース", "動物倫理", "代替肉", "大豆ミート"]),
    "macrobi": dict(name="マクロビオティック図鑑", en="Macrobiotics", url="/apps/macrobi/",
                desc="桜沢如一と石塚左玄、玄米菜食、身土不二、一物全体、陰陽。日本の食養生の歴史。",
                cta="図鑑をひらく", bg="#F4EAD5", words=["マクロビ", "マクロビオティック", "玄米菜食", "身土不二", "一物全体", "食養"]),
    "ayurfood": dict(name="アーユルヴェーダ食養生図鑑", en="Ayurvedic Nutrition", url="/apps/ayurfood/",
                desc="ドーシャのかんたんチェック、六つの味、サットヴァ・ラジャス・タマス、季節の食事、スパイス。",
                cta="ドーシャをチェック", bg="#FDF0DC", words=["アーユルヴェーダ", "ドーシャ", "ヴァータ", "ピッタ", "カパ", "スパイス"]),
    "shojin": dict(name="精進料理図鑑", en="Shojin Ryori", url="/apps/shojin/",
                desc="禅寺の食文化、五観の偈、五味・五色・五法、精進だし、道元。お膳の五色・五法チェックつき。",
                cta="お膳をつくる", bg="#EEF4E4", words=["精進料理", "五観の偈", "典座", "道元", "精進だし", "禅寺"]),
    "hakko": dict(name="発酵食図鑑", en="Fermentation", url="/apps/hakko/",
                desc="麹菌・乳酸菌・酵母・納豆菌と、味噌・醤油・納豆・甘酒・漬物。微生物から発酵食品を探せる。",
                cta="微生物で探す", bg="#FBF1CC", words=["発酵", "麹", "味噌", "醤油", "納豆", "甘酒", "ぬか漬け", "乳酸菌"]),
    "nutrition": dict(name="植物性栄養図鑑", en="Plant Nutrition", url="/apps/nutrition/",
                desc="たんぱく質・鉄・亜鉛・カルシウム・オメガ3・ビタミンB12。栄養素から植物性の食べものを探せる。",
                cta="栄養素で探す", bg="#EEF4E4", words=["栄養", "たんぱく質", "ビタミンB12", "鉄分", "植物性"]),
    "psychic": dict(name="超能力図鑑", en="Psychic Abilities", url="/apps/psychic/",
                desc="テレパシー・透視・予知・念力・サイコメトリー。超能力の分類図と、歴史に残る事例。",
                cta="分類図を見る", bg="#EAE8F4", words=["超能力", "テレパシー", "透視", "予知", "念力", "サイコメトリー"]),
    "reino": dict(name="霊感・霊能力図鑑", en="Clairvoyance & Mediumship", url="/apps/reino/",
                desc="霊視・霊聴・霊媒・チャネリング・憑依。世界の霊媒文化と、気をつけたいこと。",
                cta="図鑑をひらく", bg="#EAE8F4", words=["霊感", "霊能力", "霊視", "霊媒", "憑依", "霊能者"]),
    "obe": dict(name="体外離脱図鑑", en="Out-of-Body Experiences", url="/apps/obe/",
                desc="幽体離脱・アストラル投射・明晰夢・臨死体験・金縛りを、文化の解釈と脳科学でくらべる。",
                cta="眠りの地図を見る", bg="#EAF0F8", words=["体外離脱", "幽体離脱", "明晰夢", "臨死体験", "金縛り", "アストラル"]),
    "subtle": dict(name="エネルギー感覚図鑑", en="Subtle Energy", url="/apps/subtle/",
                desc="気・プラーナ・プネウマ・マナ・エーテル体。東西の「いのちの力」を横断してくらべる。",
                cta="図鑑をひらく", bg="#EEF4E4", words=["気", "プラーナ", "エネルギー", "経絡", "エーテル体", "生命力"]),
    "guide": dict(name="守護霊・ガイド図鑑", en="Spirit Guides", url="/apps/guide/",
                desc="守護霊・指導霊・守護天使・祖霊・スピリットガイドを、宗教・民俗・心理学などでくらべる。",
                cta="図鑑をひらく", bg="#EAE8F4", words=["守護霊", "指導霊", "背後霊", "スピリットガイド", "守護天使", "ご先祖"]),
    "parapsych": dict(name="超心理学図鑑", en="Parapsychology", url="/apps/parapsych/",
                desc="ゼナーカードに挑戦して偶然の確率を体験。超心理学の歴史と、再現性・批判。",
                cta="カードに挑戦", bg="#EAE8F4", words=["超心理学", "ESP", "ゼナーカード", "千里眼", "サイ"]),
    "bashar": dict(name="バシャール思想図鑑", en="Bashar", url="/apps/bashar/",
                desc="ダリル・アンカが伝えるバシャールの思想を12のテーマで。ワクワクの公式、信念と現実、パラレルリアリティ、エササニ。",
                cta="ワクワクのワーク", bg="#FDEBD8", words=["バシャール", "ワクワク", "パラレルワールド", "パラレルリアリティ", "ダリル・アンカ", "エササニ"]),
    "abraham": dict(name="エイブラハムの教え図鑑", en="Abraham", url="/apps/abraham/",
                desc="エスター・ヒックスが伝える引き寄せの法則。感情の22段階で、いまより一段上の気分へ。",
                cta="感情の22段階", bg="#E4F4F2", words=["エイブラハム", "引き寄せの法則", "エスター・ヒックス", "感情の22段階", "ヴォルテックス"]),
    "seth": dict(name="セスの教え図鑑", en="Seth", url="/apps/seth/",
                desc="ジェーン・ロバーツを通して語られたセス。あなたが現実を創る、力の場は現在に、可能性の自己。",
                cta="信念のワーク", bg="#EAE8F4", words=["セス", "ジェーン・ロバーツ", "セス・ブック", "現実創造"]),
    "lawofone": dict(name="ラー文書図鑑", en="The Law of One", url="/apps/lawofone/",
                desc="一なるものの法則、7つの密度、他者への奉仕と自己への奉仕、ワンダラー。密度の階段つき。",
                cta="密度を見る", bg="#EAE8F4", words=["ラー文書", "一なるものの法則", "密度", "ワンダラー", "L/Lリサーチ"]),
    "kryon": dict(name="クライオン図鑑", en="Kryon", url="/apps/kryon/",
                desc="リー・キャロルが伝えるクライオン。磁気の奉仕、DNAの12層、シフト、インディゴ・チルドレン。",
                cta="図鑑をひらく", bg="#EAF0F8", words=["クライオン", "リー・キャロル", "インディゴ・チルドレン", "DNA"]),
    "pleiades": dict(name="プレアデス関連思想図鑑", en="Pleiades", url="/apps/pleiades/",
                desc="すばると七人の姉妹、マタリキ、プレアデスのメッセージ、そして科学から見たM45。",
                cta="図鑑をひらく", bg="#EAF0F8", words=["プレアデス", "すばる", "昴", "プレアデス星団", "プレアデス人"]),
    "cwg": dict(name="神との対話図鑑", en="Conversations with God", url="/apps/cwg/",
                desc="ウォルシュの『神との対話』。人生は創造のプロセス、思考・言葉・行動、愛と不安。",
                cta="三つの道具", bg="#FDEBD8", words=["神との対話", "ウォルシュ", "小さな魂と太陽"]),
    "urantia": dict(name="ウランティア書図鑑", en="The Urantia Book", url="/apps/urantia/",
                desc="楽園とハヴォナ、7つの超宇宙、ネバドン、地球ウランティア。1955年刊の謎の大著の宇宙観。",
                cta="宇宙の構造を見る", bg="#EAF0F8", words=["ウランティア", "ウランティア書", "ネバドン", "思考調整者"]),
    "jinjamap": dict(name="神社・聖地マップ", en="Shrine Map", url="/apps/jinjamap/",
                desc="伊勢神宮・出雲大社・伏見稲荷・熊野三山など46社を地図で。祭神・由緒・御神徳つき、現在地から近い順にも。",
                cta="地図をひらく", bg="#FCE9E4", words=["神社", "神社マップ", "聖地", "参拝", "御朱印", "稲荷", "八幡"]),
    "seichimap": dict(name="世界の聖地マップ", en="Sacred Sites", url="/apps/seichimap/",
                desc="アンコール・ワット、ブッダガヤ、エルサレム、サンティアゴ巡礼路、ストーンヘンジ、マチュピチュ。世界の聖地を地図で。",
                cta="地図をひらく", bg="#EAF0F8", words=["聖地", "巡礼", "遺跡", "世界遺産", "ストーンヘンジ", "ピラミッド"]),
    "mythmap": dict(name="神話・文明マップ", en="Myths & Civilizations", url="/apps/mythmap/",
                desc="ウルク、デルフォイ、ウプサラ、殷墟、高千穂、テノチティトラン。神話の発祥地と古代文明を地図で。",
                cta="地図をひらく", bg="#F4EAD5", words=["古代文明", "神話の舞台", "メソポタミア", "ギリシャ", "マヤ"]),
    "powermap": dict(name="自然・パワースポットマップ", en="Power Spots", url="/apps/powermap/",
                desc="霊山・巨木・滝・湧水・御嶽。富士山、恐山、縄文杉、那智の滝、斎場御嶽を地図で。",
                cta="地図をひらく", bg="#EEF4E4", words=["パワースポット", "霊山", "巨木", "滝", "御嶽", "湧水"]),
    "kyoha": dict(name="教派神道図鑑", en="Sect Shinto", url="/apps/kyoha/",
                desc="黒住教・金光教・天理教・御嶽教・出雲大社教から大本まで。神道十三派の成り立ちを系統図と比較表で。",
                cta="系統図を見る", bg="#FBE6DF", words=["教派神道", "神道十三派", "黒住教", "金光教", "天理教", "御嶽教", "出雲大社教", "大本"]),
    "koshiden": dict(name="神示・古史古伝図鑑", en="Revelations & Ancient Texts", url="/apps/koshiden/",
                desc="日月神示・大本神諭・竹内文書・ホツマツタヱ・カタカムナ。歴史的事実・史料の評価・宗教的伝承に分けて読む。",
                cta="3つのものさしで読む", bg="#E9E7F3", words=["日月神示", "ひふみ神示", "大本神諭", "竹内文書", "ホツマツタヱ", "カタカムナ", "古史古伝"]),
    "katakamuna": dict(name="カタカムナ図鑑", en="Katakamuna", url="/apps/katakamuna/",
                desc="円と線と小さな丸でできた48の文字と、渦を巻く80首のウタ。楢崎皐月から『相似象』まで、事実と伝承に分けて。名前をカタカムナ文字にもできる。",
                cta="48の文字を見る", bg="#DCE4F2", words=["カタカムナ", "楢崎皐月", "イヤシロチ", "ウタヒ", "ヤタノカガミ", "相似象"]),
    "hotsuma": dict(name="ホツマツタヱ図鑑", en="Hotsuma Tsutae", url="/apps/hotsuma/",
                desc="ヲシテ文字でつづられた、五七調の40の物語。全アヤのあらすじと48文字の組み立て、記紀とのちがいを、事実と読み解きに分けて。名前を布に織ることもできる。",
                cta="40の物語を読む", bg="#DCEBDD", words=["ホツマツタヱ", "ホツマツタエ", "ヲシテ", "ホツマ文字", "ミカサフミ", "瀬織津姫", "アワの歌", "和仁估安聡"]),
    "jindai": dict(name="神代文字図鑑", en="Jindai Moji", url="/apps/jindai/",
                desc="灯りをかざすと、石碑の文字が読める。阿比留・出雲・阿波・豊国など八つの神代文字の五十音表と見くらべを、事実と伝承に分けて。名前を石碑にもできる。",
                cta="神代文字を見る", bg="#CFD8DC", words=["神代文字", "阿比留文字", "阿比留草文字", "豊国文字", "阿波文字", "平田篤胤", "神字日文伝"]),
    "ryutai": dict(name="龍体文字図鑑", en="Ryūtai Moji", url="/apps/ryutai/",
                desc="龍体文字48音を一字ずつ。1975年の一覧とのちがい、広まるまでの道のり、よく聞く話のたしかめ。指でなぞり書き、ことばを掛け軸にもできる。",
                cta="龍体文字を見る", bg="#EDE4D0", words=["龍体文字", "フトマニ図", "浮嶋神社"]),
    "yogen": dict(name="予言図鑑", en="Prophecies", url="/apps/yogen/",
                desc="予言は、未来あての手紙。マヤの暦、ノストラダムス、ババ・ヴァンガ、出口王仁三郎、日月神示など29組の予言を、「いつ書かれたか」の消印で確かめる。",
                cta="切手帳をひらく", bg="#EAF0FB", words=["予言", "預言", "ノストラダムス", "ババ・ヴァンガ", "ババヴァンガ", "マヤ暦", "日月神示", "出口王仁三郎", "聖徳太子 未来記", "ファティマ", "ケイシー", "ジョン・タイター", "2012年", "1999年", "私が見た未来"]),
    "shisoka": dict(name="日本の神秘思想家図鑑", en="Japanese Mystics", url="/apps/shisoka/",
                desc="本居宣長・平田篤胤の国学、本田親徳の霊学、出口なお・出口王仁三郎・岡本天明。9人の関係図と年表。",
                cta="関係図を見る", bg="#F4EAD5", words=["出口王仁三郎", "出口なお", "岡本天明", "平田篤胤", "本居宣長", "賀茂真淵", "国学", "鎮魂帰神", "川面凡児"]),
    "quiz": dict(name="Myonクイズ", en="Myon Quiz", url="/apps/quiz/",
                desc="Myonのアプリの図鑑から出題される4択クイズ。今日の10問、ジャンル別、称号つき。友だちと点数をくらべよう。",
                cta="クイズに挑戦", bg="#E9E7F3", words=["クイズ", "4択", "検定", "腕だめし"]),
    "kobudo": dict(name="古神道・武術図鑑", en="Ancient Shinto & Martial Arts", url="/apps/kobudo/",
                desc="鎮魂法と禊、香取神道流・鹿島神流、大東流と合気道、気・間合い・残心。武と神のつながりを図で。",
                cta="つながりの図を見る", bg="#E3E7F3", words=["古武術", "武術", "合気道", "大東流", "香取神道流", "鹿島神流", "鎮魂", "間合い"]),
    "naiko": dict(name="仙道・内功図鑑", en="Daoist Inner Arts", url="/apps/naiko/",
                desc="内丹術・気功・導引・易筋経・八段錦・站椿功、太極拳・八卦掌・形意拳。内丹の4つの段階を図で。",
                cta="内丹の段階を見る", bg="#E2F0EC", words=["気功", "太極拳", "八段錦", "内丹", "導引", "站椿", "八卦掌", "形意拳"]),
    "shugyo": dict(name="日本の身体修養図鑑", en="Japanese Body Cultivation", url="/apps/shugyo/",
                desc="肥田式強健術と聖中心、野口整体、修験道の山の行、滝行、歩行禅、呼吸法と丹田。",
                cta="体の中心を見る", bg="#F4EAD5", words=["丹田", "滝行", "修験道", "野口整体", "肥田式", "山伏", "歩行禅"]),
    "budoshin": dict(name="武道哲学・精神修養図鑑", en="Budō Philosophy", url="/apps/budoshin/",
                desc="無心・不動心・明鏡止水・残心・守破離・剣禅一如・武士道と禅。今日の心の言葉と小さな練習つき。",
                cta="今日の言葉を見る", bg="#EDEAE6", words=["武士道", "無心", "不動心", "守破離", "明鏡止水", "残心", "剣禅一如"]),
    "yoga": dict(name="ヨーガ思想図鑑", en="Yoga Philosophy", url="/apps/yoga/",
                desc="八支則、ラージャ・ハタ・カルマ・バクティ・ジュニャーナの道、現代のスタイル、ヨーガ・スートラ。",
                cta="八支則を見る", bg="#FBEBD3", words=["ヨーガ", "ヨガ", "八支則", "ヨーガ・スートラ", "ハタ・ヨーガ", "パタンジャリ"]),
    "asana": dict(name="ヨガのポーズ図鑑", en="Yoga Poses", url="/apps/asana/",
                desc="山・木・戦士・三角・下向きの犬・コブラ・子ども・屍のポーズなど23種を、絵とやり方で。",
                cta="ポーズを見る", bg="#FBF1CC", words=["ヨガのポーズ", "アーサナ", "ヨガ", "ストレッチ"]),
    "yogaday": dict(name="毎日のヨガ・ガイド", en="Daily Yoga", url="/apps/yogaday/",
                desc="朝の目ざめヨガ、夜のゆるめヨガ、すきま3分ヨガ。絵と呼吸のガイドでポーズが自動で進みます。",
                cta="今日のヨガをはじめる", bg="#E2F0EC", words=["朝ヨガ", "夜ヨガ", "ヨガ", "寝る前"]),
    "uchujin": dict(name="宇宙人・異星人図鑑", en="Extraterrestrials", url="/apps/uchujin/",
                desc="グレイ、レプティリアン、プレアデス星人、シリウス星人、アルクトゥルス。ふるさとの星の本当の姿。",
                cta="星までの距離を見る", bg="#E3E7F3", words=["宇宙人", "異星人", "グレイ", "レプティリアン", "プレアデス星人", "シリウス星人"]),
    "ufo": dict(name="UFO・未確認飛行現象図鑑", en="UFO & UAP", url="/apps/ufo/",
                desc="UAP、ロズウェル事件、アブダクション、ミステリーサークル、古代宇宙飛行士説。見たときのチェックリストつき。",
                cta="チェックリストを見る", bg="#E8F1FA", words=["UFO", "UAP", "ロズウェル", "アブダクション", "ミステリーサークル", "古代宇宙飛行士"]),
    "chitei": dict(name="地底人・地下文明図鑑", en="Inner Earth", url="/apps/chitei/",
                desc="アガルタ、シャンバラ、空洞地球説、地底王国、デリンクユの地下都市。科学の地球の断面図とくらべて。",
                cta="地球の断面図を見る", bg="#F4EAD5", words=["アガルタ", "シャンバラ", "空洞地球", "地底人", "地底", "地下都市"]),
    "kojigen": dict(name="異次元・高次元存在図鑑", en="Higher Dimensions", url="/apps/kojigen/",
                desc="アセンデッドマスター、宇宙意識、高次元・多次元存在、精霊。物理学とスピリチュアルの「次元」のちがい。",
                cta="次元の意味を見る", bg="#EDE6F6", words=["高次元", "異次元", "アセンデッドマスター", "宇宙意識", "多次元", "5次元"]),
    "shukyo": dict(name="世界の宗教図鑑", en="World Religions", url="/apps/shukyo/",
                desc="ユダヤ教からバハイ教、先住民の信仰まで。つながりの図と信者数のグラフで世界の宗教をくらべる。",
                cta="宗教のつながりを見る", bg="#E3E7F3", words=["宗教", "世界の宗教", "一神教", "多神教"]),
    "yudaya": dict(name="ユダヤ教図鑑", en="Judaism", url="/apps/yudaya/",
                desc="唯一の神と契約、トーラー、安息日、過越祭、シナゴーグ、カバラ。",
                cta="ユダヤ教の基本", bg="#DCE6F6", words=["ユダヤ教", "トーラー", "安息日", "シナゴーグ"]),
    "kirisuto": dict(name="キリスト教図鑑", en="Christianity", url="/apps/kirisuto/",
                desc="イエス・キリスト、聖書、三位一体、十字架と復活、クリスマスとイースター、3つの流れ。",
                cta="キリスト教の基本", bg="#F8E1DA", words=["キリスト教", "イエス", "聖書", "教会", "クリスマス", "イースター"]),
    "isuramu": dict(name="イスラム教図鑑", en="Islam", url="/apps/isuramu/",
                desc="アッラー、ムハンマド、クルアーン、六信五行、ラマダーン、メッカ巡礼、スンナ派とシーア派。",
                cta="イスラム教の基本", bg="#E2F0EC", words=["イスラム教", "クルアーン", "ラマダーン", "モスク", "ハラール"]),
    "hindukyo": dict(name="ヒンドゥー教図鑑", en="Hinduism", url="/apps/hindukyo/",
                desc="ダルマ・カルマ・輪廻と解脱、ヴィシュヌ派とシヴァ派、プージャー、ディーワーリー、ガンジス川。",
                cta="ヒンドゥー教の基本", bg="#FBEAD0", words=["ヒンドゥー教", "輪廻", "カルマ", "ガンジス"]),
    "bukkyo": dict(name="仏教の教え図鑑", en="Buddhist Teachings", url="/apps/bukkyo/",
                desc="ブッダの生涯、四諦と八正道、縁起、無常と無我、中道、上座部・大乗・日本の宗派。",
                cta="仏教の教え", bg="#E9F2DD", words=["仏教", "四諦", "八正道", "縁起", "無常", "ブッダ"]),
    "jaina": dict(name="ジャイナ教図鑑", en="Jainism", url="/apps/jaina/",
                desc="徹底した非暴力アヒンサー、24人のティールタンカラ、マハーヴィーラ、五つの誓い。",
                cta="ジャイナ教の基本", bg="#E9F2DD", words=["ジャイナ教", "アヒンサー", "非暴力"]),
    "sikh": dict(name="シク教図鑑", en="Sikhism", url="/apps/sikh/",
                desc="グル・ナーナク、聖典グル・グラント・サーヒブ、黄金寺院、ランガル、5つのK。",
                cta="シク教の基本", bg="#FBEAD0", words=["シク教", "黄金寺院", "ターバン"]),
    "dokyo": dict(name="道教図鑑", en="Daoism", url="/apps/dokyo/",
                desc="道(タオ)と無為自然、老子と三清、神仙思想、天師道と全真教、道観と道士。",
                cta="道教の基本", bg="#E2F0EC", words=["道教", "タオ", "無為自然", "道士"]),
    "jukyo": dict(name="儒教図鑑", en="Confucianism", url="/apps/jukyo/",
                desc="孔子と論語、仁と礼、五常、孝、孟子と荀子、朱子学と陽明学。",
                cta="儒教の基本", bg="#F4EAD5", words=["儒教", "孔子", "論語", "朱子学", "陽明学"]),
    "shintoshiso": dict(name="神道の教え図鑑", en="Shinto Thought", url="/apps/shintoshiso/",
                desc="八百万の神、清き明き心、中今、むすび、祓いと祭り、神道と自然。",
                cta="神道の考え方", bg="#F8E1DA", words=["神道", "清明心", "中今", "八百万の神", "むすび"]),
    "zoroaster": dict(name="ゾロアスター教図鑑", en="Zoroastrianism", url="/apps/zoroaster/",
                desc="十六の火からつくる聖なる火、誕生日の日の神と花、行いで変わる橋、図鑑44枚。お水取りや三博士の話も確かめる。",
                cta="誕生日の花をしらべる", bg="#F8E1DA", words=["ゾロアスター教", "拝火教", "アフラ・マズダー", "ザラスシュトラ", "パールシー", "ノウルーズ", "アヴェスター"]),
    "bahai": dict(name="バハイ教図鑑", en="Baháʼí Faith", url="/apps/bahai/",
                desc="バーブとバハオラ、神・宗教・人類の一体性、礼拝堂、ハイファの聖地。",
                cta="バハイ教の基本", bg="#DCE6F6", words=["バハイ教", "バハオラ"]),
    "senju": dict(name="先住民の信仰図鑑", en="Indigenous Beliefs", url="/apps/senju/",
                desc="ドリーミング、アイヌのカムイ、ネイティブアメリカン、マオリ、サーミ、ヨルバ、パチャママ。",
                cta="先住民の信仰", bg="#E9F2DD", words=["先住民", "アイヌ", "アボリジニ", "ネイティブアメリカン", "カムイ"]),
}
APP_CATS = [   # アプリの19のカテゴリー [英語, 名前, ひとこと, アプリ]
    ("Quiz", "クイズ", "アプリの図鑑から出題される4択クイズ", ["quiz"]),
    ("Maps", "地図", "神社・世界の聖地・神話・パワースポットを地図で", ["jinjamap", "seichimap", "mythmap", "powermap"]),
    ("Divination", "占術・運命", "タロット・占星術・数秘・九星・宿曜・易・風水・家相・人相・予言", ["tarot", "oracle", "astro", "suuhi", "kyusei", "sukuyo", "eki", "tesou", "angel", "runes", "ninso", "fengshui", "kaso", "yogen"]),
    ("Universe", "宇宙・天体", "月・星座・星座神話・惑星と神々・隕石", ["moon", "seiza", "planets", "meteorite"]),
    ("Mythology", "神話", "世界の神話・幻獣・創世神話", ["greek", "hindu", "norse", "egypt", "chinese", "celtic", "mesopotamia", "mesoamerica", "creatures", "cosmology"]),
    ("Wisdom", "哲学・叡智", "哲学者・ヴェーダ・錬金術・古代文字", ["philosophers", "vedic", "alchemy", "scripts"]),
    ("Japan", "神道・日本文化", "神さま・神社・お守り・干支・茶と書・神使・まじない", ["kami", "jinja", "omamori", "omikuji", "eto", "sado", "shodo", "shinshi", "jujutsu"]),
    ("Japanese Mystic", "日本の神秘思想・宗教文化", "教派神道・神示と古史古伝・神代文字・龍体文字・ホツマツタヱ・カタカムナ・国学と霊学の思想家", ["kyoha", "koshiden", "jindai", "ryutai", "hotsuma", "katakamuna", "shisoka"]),
    ("Martial Arts & Body", "神秘武術・身体修養", "古神道と武術・仙道と内功・日本の身体修養・武道の心", ["kobudo", "naiko", "shugyo", "budoshin"]),
    ("Religions", "世界の宗教", "一神教・インドの宗教・東アジアの宗教・先住民の信仰", ["shukyo", "yudaya", "kirisuto", "isuramu", "hindukyo", "bukkyo", "jaina", "sikh", "dokyo", "jukyo", "shintoshiso", "zoroaster", "bahai", "senju"]),
    ("Eastern Wisdom", "仏教・東洋思想", "仏尊・禅語・老子・陰陽五行・仙道", ["butsu", "zen", "roushi", "gogyo", "inyou", "sennin"]),
    ("Esoteric", "神秘思想", "神智学・人智学・カバラ・チャクラ・天使・魔術・シャーマニズム", ["theo", "steiner", "kabbala", "chakra", "tenshi", "mystic", "magic", "tantra", "shaman"]),
    ("New Age", "ニューエイジ", "ツインレイ・スターシード・オーラ・アセンション・神聖幾何学・アカシックレコード", ["michi", "twinray", "starseed", "aura", "lightworker", "ascension", "geometry", "akashic", "pastlife", "frequency", "divine"]),
    ("Mind & Body", "こころ・身体", "瞑想・呼吸・夢日記・シンクロ日記・願望ノート", ["breath", "yume", "synchro", "manifest", "yoga", "asana", "yogaday"]),
    ("Nature", "自然・暦", "七十二候・開運日・誕生石・パワーストーン・香・植物", ["seasons", "kaiun", "birth", "stone", "check", "kodo", "herb"]),
    ("Channeling", "チャネリング・宇宙意識", "バシャール・エイブラハム・セス・ラー文書・クライオン・プレアデス・神との対話・ウランティア", ["bashar", "abraham", "seth", "lawofone", "kryon", "pleiades", "cwg", "urantia"]),
    ("Unseen", "見えない力", "超能力・霊能力・体外離脱・エネルギー・守護霊・超心理学", ["psychic", "reino", "obe", "subtle", "guide", "parapsych"]),
    ("Unknown", "地球外生命・未知の存在", "宇宙人・UFO・地底世界・高次元の存在", ["uchujin", "ufo", "chitei", "kojigen"]),
    ("Food", "食と暮らし", "ヴィーガン・マクロビ・アーユルヴェーダ・精進料理・発酵・栄養", ["vegan", "macrobi", "ayurfood", "shojin", "hakko", "nutrition"]),
]
HOME_APPS = ["quiz", "seasons", "roushi", "tarot", "kami", "stone"]
# 表紙の背景色: カテゴリーごとに3色から、記事ごとに選ぶ(同じカテゴリーが続いても同じ絵にならないように)
COVER_BG = {"cosmos": [illus.NIGHT, illus.LAV, illus.NIGHT], "spiritual": [illus.P, illus.LAV, illus.Y],
            "mythology": [illus.O, illus.Y, illus.C], "philosophy": [illus.Y, illus.C, illus.P],
            "nature": [illus.G, illus.C, illus.Y], "science": [illus.C, illus.LAV, illus.G]}
# motif を書かなかった記事は、タイトルの言葉から絵を選ぶ(先に当たったもの)
MOTIF_WORDS = [("bell", ["鐘"]), ("meteor", ["流星", "流れ星"]), ("gem", ["誕生石", "宝石", "パワーストーン", "天然石", "瑠璃", "水晶"]),
               ("mochi", ["鏡餅", "お正月", "正月", "年神"]), ("broom", ["大掃除", "すす払い", "掃除"]), ("citrus", ["ゆず", "柚子", "みかん"]),
               ("candle", ["ろうそく", "キャンドル", "灯"]), ("lotus", ["仏", "如来", "菩薩", "蓮", "お寺", "煩悩"]),
               ("sheep", ["未年", "羊"]), ("hourglass", ["振り返り", "ふりかえり", "時間"]), ("book", ["ノート", "日記", "手帳", "本"]),
               ("sprig", ["ヤドリギ", "ひいらぎ", "柊", "ハーブ"]), ("galaxy", ["銀河", "天の川"]), ("planet", ["惑星", "小惑星", "土星", "水星"]),
               ("moon", ["新月", "満月", "月"]), ("sun", ["太陽", "冬至", "夏至", "日の出"]), ("torii", ["神社", "鳥居", "参拝"]),
               ("eye", ["第三の目", "直感", "エンジェルナンバー"]), ("head", ["心理", "こころ", "脳"]), ("tree", ["木", "森"]), ("flower", ["花"])]
# カテゴリーのページに出す、テーマの近いアプリ
CAT_APPS = {"cosmos": ["moon", "seiza", "astro", "planets"], "spiritual": ["tarot", "angel", "oracle", "kaiun"],
            "mythology": ["kami", "jinja", "greek", "omamori"], "philosophy": ["roushi", "zen", "philosophers", "budoshin"],
            "nature": ["seasons", "stone", "birth", "herb"], "science": ["breath", "yume", "obe", "parapsych"]}
FOOT_APPS = ["quiz", "moon", "tarot", "kami", "seasons", "stone"]   # トップページに出すアプリ(全部は /apps/ に)
STONE_IDS = ["crystal", "amethyst", "rose", "citrine", "tiger", "onyx", "btourm", "carnelian", "garnet", "lapis", "turquoise", "aqua",
             "moon", "labra", "aven", "jade", "malachite", "peridot", "rutile", "pyrite", "hematite", "smoky", "fluorite", "sodalite",
             "amazonite", "larimar", "rhodo", "kunzite", "opal", "bloodst", "tenganseki", "bluelace", "prehnite", "chryso", "unakite",
             "lavender", "apatite", "moldavite", "amber", "agate", "iolite"]
JST = timezone(timedelta(hours=9))
esc = lambda s: html.escape(str(s), quote=True)


def load_posts():
    posts = []
    d = os.path.join(ROOT, "content", "posts")
    for fn in sorted(os.listdir(d)):
        if not fn.endswith(".md"):
            continue
        raw = open(os.path.join(d, fn), encoding="utf-8").read()
        m = re.match(r"^---\n(.*?)\n---\n(.*)$", raw, re.S)
        if not m:
            raise SystemExit(f"front matter がありません: {fn}")
        meta = yaml.safe_load(m.group(1)) or {}
        for k in ("title", "date", "description"):
            if not meta.get(k):
                raise SystemExit(f"{fn}: {k} がありません")
        if meta.get("draft"):
            continue
        meta["slug"] = meta.get("slug") or fn[11:-3]
        meta["date"] = str(meta["date"])
        meta["tags"] = meta.get("tags") or []
        meta["sources"] = meta.get("sources") or []
        cat = meta.get("category") or "spiritual"
        if cat not in CATS:
            raise SystemExit(f"{fn}: category は {', '.join(CATS)} のどれかにしてください")
        meta["category"] = cat
        mo = meta.get("motif") or next((k for k, ws in MOTIF_WORDS if any(w in meta["title"] for w in ws)), CATS[cat][4])
        if mo not in illus.MOTIFS:
            raise SystemExit(f"{fn}: motif は {', '.join(illus.MOTIFS)} のどれかにしてください")
        meta["motif"] = mo
        meta["html"] = markdown.markdown(m.group(2), extensions=["extra", "toc", "sane_lists"])
        text = re.sub(r"<[^>]+>", "", meta["html"])
        meta["_min"] = max(1, round(len(re.sub(r"\s", "", text)) / 500))   # 1分 500字で読む目安
        meta["_toc"] = [(i, re.sub(r"<[^>]+>", "", t)) for i, t in re.findall(r'<h2 id="([^"]+)">(.*?)</h2>', meta["html"])]
        meta["html"] = number_h2(meta["html"])
        meta["_apps"] = apps_for(meta, m.group(2))
        posts.append(meta)
    posts.sort(key=lambda p: (p["date"], p["slug"]), reverse=True)
    return posts


# ---------- 部品 ----------
def fmt_date(d):
    y, m, dd = d.split("-")
    return f"{int(y)}.{int(m):02d}.{int(dd):02d}"


def cat_label(key, link=True):
    en = CATS[key][0]
    inner = f'<span class="lbl lbl-{key}">{en}</span>'
    return f'<a class="lbl-a" href="/category/{key}/">{inner}</a>' if link else inner


def number_h2(h):
    """本文の大見出しに 01, 02… の章番号をつける。"""
    n = [0]

    def sub(m):
        n[0] += 1
        return f'{m.group(1)}<span class="h2n" aria-hidden="true">{n[0]:02d}</span>'
    return re.sub(r'(<h2 id="[^"]+">)', sub, h)


def cover_phrase(p):
    """表紙に入れる短いことば。front matter の cover があればそれ。なければタイトルの頭から作る。"""
    if p.get("cover"):
        return str(p["cover"])
    tag = next((str(t) for t in p.get("tags") or [] if str(t) in p["title"] and 1 < len(str(t)) <= 8), None)
    if tag:
        return tag
    t = re.sub(r"^(\d{4}年)?(の)?(\d{1,2}月\d{1,2}日|\d{1,2}月)?(は|の)?", "", p["title"])
    t = re.split(r"[はがってとを、。?？!！「」『』(（・:：〜]", t)[0].strip()
    if 1 < len(t) <= 9:
        return t
    return str(p["tags"][0]) if p.get("tags") else CATS[p["category"]][1]


def cover_bg(p):
    import zlib
    return COVER_BG[p["category"]][zlib.crc32(p["slug"].encode()) % 3]


def eyecatch(p, cls="eye", eager=False, label=True):
    """記事ごとの表紙: その記事の絵 + 短いことばのシール。eager=True は最初の画面に入る絵(すぐ読み込む)。"""
    load = 'fetchpriority="high"' if eager else 'loading="lazy"'
    img = f'<img class="{cls}" src="/img/posts/{esc(p["slug"])}.svg" alt="" width="400" height="300" {load} decoding="async">'
    if not label:
        return img
    return f'<span class="cv">{img}<span class="cv-k">{esc(cover_phrase(p))}</span></span>'


def product_box(prod, p, n):
    """カエレバ風の商品紹介: 絵・名前・ひとこと・3つのお店のボタン。"""
    from urllib.parse import quote
    a = SITE["aff"]
    kw = prod.get("keyword") or prod["name"]
    q = quote(kw)
    amazon = f"https://www.amazon.co.jp/s?k={q}" + (f"&tag={quote(a['amazon_tag'])}" if a["amazon_tag"] else "")
    rakuten_search = f"https://search.rakuten.co.jp/search/mall/{q}/"
    rakuten = (f"https://hb.afl.rakuten.co.jp/hgc/{a['rakuten_id']}/?pc={quote(rakuten_search, safe='')}&m={quote(rakuten_search, safe='')}"
               if a["rakuten_id"] else rakuten_search)
    yahoo_search = f"https://shopping.yahoo.co.jp/search?p={q}"
    yahoo = (f"https://ck.jp.ap.valuecommerce.com/servlet/referral?sid={a['vc_sid']}&pid={a['vc_pid']}&vc_url={quote(yahoo_search, safe='')}"
             if a["vc_sid"] and a["vc_pid"] else yahoo_search)
    mo = prod.get("motif") if prod.get("motif") in illus.MOTIFS else p["motif"]
    bg = [illus.Y, illus.P, illus.LAV, illus.G, illus.O][n % 5]
    art = illus.art(mo, bg, f"{p['slug']}-prod{n}", 200, 200, uid=f"pr{n}", pattern="rays")
    rel = 'rel="sponsored nofollow noopener" target="_blank"'
    return (f'<div class="prod"><span class="prod-pr">PR</span>'
            f'<div class="prod-art" aria-hidden="true">{art}</div>'
            f'<div class="prod-body"><p class="prod-name">{esc(prod["name"])}</p>'
            + (f'<p class="prod-note">{esc(prod["note"])}</p>' if prod.get("note") else "") +
            f'<div class="prod-btns"><a class="pb-amazon" href="{esc(amazon)}" {rel}>Amazonで探す</a>'
            f'<a class="pb-rakuten" href="{esc(rakuten)}" {rel}>楽天市場で探す</a>'
            f'<a class="pb-yahoo" href="{esc(yahoo)}" {rel}>Yahoo!ショッピングで探す</a></div></div></div>')


def place_products(p):
    """本文の {{product N}} を商品ボックスに置きかえる。目印がない商品は、最後の見出し(まとめ)の前に入れる。"""
    prods = p.get("products") or []
    if not prods:
        return p["html"]
    body, used = p["html"], set()

    def sub(m):
        n = int(m.group(1))
        if n >= len(prods):
            return ""
        used.add(n)
        return product_box(prods[n], p, n)
    body = re.sub(r"<p>\s*\{\{\s*product\s+(\d+)\s*\}\}\s*</p>", sub, body)
    rest = "".join(product_box(prods[n], p, n) for n in range(len(prods)) if n not in used)
    if rest:
        k = body.rfind("<h2")
        body = body[:k] + rest + body[k:] if k > 0 else body + rest
    return body


def app_art(key, seed="a"):
    """アプリの絵: 石はビーズのブレスレット、手相は手のひら。"""
    import random as _r
    if key == "michi":
        return michi.flower_svg("", label=False)
    if key == "stone":
        cols = ["#9B6FC4", "#F2C3CF", "#EEF3F7", "#F2C14E", "#3FB5B0", "#D9622B", "#25409A", "#4F9E6A"]
        rnd = _r.Random(seed)
        o = f'<path d="{illus.blob(100, 100, 86, rnd, .08, 10)}" fill="#fff" opacity=".55"/><circle cx="100" cy="100" r="62" fill="none" stroke="{illus.B}" stroke-width="2"/>'
        n = 16
        for i in range(n):
            a = 2 * math.pi * i / n - math.pi / 2
            x, y = 100 + 62 * math.cos(a), 100 + 62 * math.sin(a)
            c = cols[(i * 3) % len(cols)]
            o += (f'<circle cx="{x:.1f}" cy="{y:.1f}" r="12.5" fill="{c}" stroke="{illus.B}" stroke-width="2.4"/>'
                  f'<ellipse cx="{x-4:.1f}" cy="{y-4.5:.1f}" rx="4" ry="2.4" fill="#fff" opacity=".7" transform="rotate(-35 {x-4:.1f} {y-4.5:.1f})"/>')
        o += illus.star(100, 100, 14, illus.Y, 2.4)
        return f'<svg viewBox="0 0 200 200" aria-hidden="true">{o}</svg>'
    if key == "tarot":
        rnd = _r.Random(seed)
        o = f'<path d="{illus.blob(100, 100, 86, rnd, .08, 10)}" fill="#fff" opacity=".55"/>'
        for (a, c) in [(-16, "#33305A"), (0, "#33305A"), (16, "#F8E27F")]:
            o += (f'<g transform="rotate({a} 100 170)"><rect x="70" y="46" width="60" height="96" rx="9" fill="{c}" stroke="{illus.B}" stroke-width="3"/>'
                  + (f'<circle cx="100" cy="94" r="16" fill="#C9B6F2" stroke="{illus.B}" stroke-width="2.5"/><path d="M105 82a13 13 0 1 0 0 24a10 10 0 1 1 0-24Z" fill="{illus.Y}"/>' if c != "#F8E27F" else
                     f'<circle cx="100" cy="94" r="18" fill="{illus.O}" stroke="{illus.B}" stroke-width="2.5"/><path d="M93 92q3 3 6 0M101 92q3 3 6 0M95 100q5 4 10 0" fill="none" stroke="{illus.B}" stroke-width="2.2" stroke-linecap="round"/>') + '</g>')
        o += illus.star(40, 60, 9, illus.Y, 2.2) + illus.star(165, 150, 10, illus.Y, 2.2)
        return f'<svg viewBox="0 0 200 200" aria-hidden="true">{o}</svg>'
    if key == "angel":
        rnd = _r.Random(seed)
        o = f'<path d="{illus.blob(100, 100, 86, rnd, .08, 10)}" fill="#fff" opacity=".55"/>'
        for (x, y, r, c, t) in [(62, 78, 30, "#F8E27F", "1"), (128, 70, 34, "#F5C2D6", "1"), (96, 136, 36, "#C9DCB4", "1")]:
            o += (f'<circle cx="{x}" cy="{y}" r="{r}" fill="{c}" stroke="{illus.B}" stroke-width="3"/>'
                  f'<text x="{x}" y="{y + r*.36:.1f}" text-anchor="middle" font-family="Shrikhand,Georgia,serif" font-size="{r*1.05:.0f}" fill="{illus.B}">{t}</text>')
        o += f'<path d="M160 120c-18-6-28-20-26-36 12 3 24 13 26 36z" fill="#fff" stroke="{illus.B}" stroke-width="2.6"/><path d="M160 120c7-16 22-25 36-22-3 13-14 22-36 22z" fill="#fff" stroke="{illus.B}" stroke-width="2.6"/>'
        o += illus.star(40, 150, 9, illus.Y, 2.2) + illus.star(168, 40, 10, illus.Y, 2.2)
        return f'<svg viewBox="0 0 200 200" aria-hidden="true">{o}</svg>'
    if key == "kaiun":
        rnd = _r.Random(seed)
        o = f'<path d="{illus.blob(100, 100, 86, rnd, .08, 10)}" fill="#fff" opacity=".55"/>'
        o += f'<rect x="40" y="48" width="120" height="112" rx="16" fill="#fff" stroke="{illus.B}" stroke-width="3"/><rect x="40" y="48" width="120" height="28" rx="14" fill="{illus.RED}" stroke="{illus.B}" stroke-width="3"/>'
        o += f'<path d="M66 40v18M134 40v18" stroke="{illus.B}" stroke-width="5" stroke-linecap="round"/>'
        cols = {7: illus.RED, 10: illus.Y, 13: "#E87950", 3: "#F5C2D6", 16: illus.LAV}
        for i in range(20):
            x, y = 52 + (i % 5) * 24, 88 + (i // 5) * 18
            c = cols.get(i)
            o += f'<circle cx="{x}" cy="{y}" r="{7 if c else 3}" fill="{c or "#d9d2c8"}"' + (f' stroke="{illus.B}" stroke-width="2"' if c else '') + '/>'
        o += illus.star(160, 44, 11, illus.Y, 2.2)
        return f'<svg viewBox="0 0 200 200" aria-hidden="true">{o}</svg>'
    if key == "birth":
        rnd = _r.Random(seed)
        o = f'<path d="{illus.blob(100, 100, 86, rnd, .08, 10)}" fill="#fff" opacity=".55"/>'
        cols = ["#8E1F2B", "#9B6FC4", "#A8D8E8", "#E9F1F6", "#1F9E6A", "#F4EEE8", "#C8193C", "#A3C43A", "#1F4FB0", "#E8ECF2", "#E8A03A", "#3FB5B0"]
        for m in range(12):
            a = -math.pi / 2 + m * math.pi / 6
            x, y = 100 + 64 * math.cos(a), 100 + 64 * math.sin(a)
            o += (f'<circle cx="{x:.1f}" cy="{y:.1f}" r="15" fill="{cols[m]}" stroke="{illus.B}" stroke-width="2.4"/>'
                  f'<text x="{x:.1f}" y="{y+4:.1f}" text-anchor="middle" font-size="11" font-weight="900" fill="{illus.B}" font-family="sans-serif">{m+1}</text>')
        o += illus.star(100, 100, 16, illus.Y, 2.4)
        return f'<svg viewBox="0 0 200 200" aria-hidden="true">{o}</svg>'
    if key == "check":
        rnd = _r.Random(seed)
        o = f'<path d="{illus.blob(100, 100, 86, rnd, .08, 10)}" fill="#fff" opacity=".55"/>'
        for (x, y, r, c) in [(62, 118, 30, "#F2C3CF"), (138, 118, 30, "#9B6FC4"), (100, 84, 38, "#EEF3F7")]:
            o += (f'<circle cx="{x}" cy="{y}" r="{r}" fill="{c}" stroke="{illus.B}" stroke-width="3"/>'
                  f'<ellipse cx="{x-r*.35:.1f}" cy="{y-r*.4:.1f}" rx="{r*.3:.1f}" ry="{r*.17:.1f}" fill="#fff" opacity=".75" transform="rotate(-35 {x-r*.35:.1f} {y-r*.4:.1f})"/>')
        o += f'<text x="100" y="96" text-anchor="middle" font-family="Shrikhand,Georgia,serif" font-size="34" fill="{illus.RED}">?</text>'
        o += illus.star(160, 52, 10, illus.Y, 2.2) + illus.star(40, 60, 7, illus.C, 2)
        return f'<svg viewBox="0 0 200 200" aria-hidden="true">{o}</svg>'
    if key in ("shukyo", "yudaya", "kirisuto", "isuramu", "hindukyo", "bukkyo", "jaina", "sikh", "dokyo", "jukyo", "shintoshiso", "zoroaster", "bahai", "senju", "yoga", "asana", "yogaday", "uchujin", "ufo", "chitei", "kojigen", "kobudo", "naiko", "shugyo", "budoshin", "quiz", "kyoha", "koshiden", "yogen", "hotsuma", "jindai", "ryutai", "shisoka", "moon", "yume", "kyusei", "omikuji", "eto", "jinja", "breath", "oracle", "suuhi", "seasons", "kami", "roushi", "butsu", "zen", "gogyo", "inyou", "sukuyo", "eki", "omamori", "shodo", "kodo", "sado", "chakra", "astro", "seiza", "theo", "steiner", "kabbala", "mystic", "tenshi", "twinray", "starseed", "aura", "lightworker", "ascension", "geometry", "akashic", "pastlife", "frequency", "divine", "synchro", "manifest", "greek", "hindu", "norse", "egypt", "chinese", "celtic", "mesopotamia", "mesoamerica", "philosophers", "vedic", "alchemy", "planets", "runes", "scripts", "creatures", "cosmology", "sennin", "jujutsu", "shinshi", "magic", "tantra", "shaman", "herb", "fengshui", "kaso", "ninso", "vegan", "macrobi", "ayurfood", "shojin", "hakko", "nutrition", "psychic", "reino", "obe", "subtle", "guide", "parapsych", "bashar", "abraham", "seth", "lawofone", "kryon", "pleiades", "cwg", "urantia", "jinjamap", "seichimap", "mythmap", "powermap", "meteorite", "katakamuna"):
        rnd = _r.Random(seed)
        o = f'<path d="{illus.blob(100, 100, 86, rnd, .08, 10)}" fill="#fff" opacity=".55"/>'
        B, Y, R = illus.B, illus.Y, illus.RED
        if key == "moon":
            o += f'<circle cx="100" cy="100" r="54" fill="{illus.NIGHT}" stroke="{B}" stroke-width="3"/><path d="M100 46A54 54 0 0 1 100 154A30 54 0 0 1 100 46Z" fill="{Y}" stroke="{B}" stroke-width="3"/>'
            o += illus.star(40, 50, 9, Y, 2.2) + illus.star(165, 150, 8, Y, 2.2) + illus.star(160, 48, 6, illus.C, 2)
        elif key == "yume":
            o += f'<path d="M118 44A56 56 0 1 0 150 140A44 44 0 1 1 118 44Z" fill="{Y}" stroke="{B}" stroke-width="3"/><path d="M76 104q6 5 12 0" fill="none" stroke="{B}" stroke-width="3" stroke-linecap="round"/>'
            o += f'<path d="M96 164c-14 0-14-20 0-18 2-12 22-12 24 0 14-2 14 18 0 18Z" fill="#fff" stroke="{B}" stroke-width="3"/>'
            o += f'<text x="150" y="70" font-family="Shrikhand,Georgia,serif" font-size="26" fill="{illus.BLUE}">Z</text><text x="168" y="46" font-family="Shrikhand,Georgia,serif" font-size="16" fill="{illus.BLUE}">z</text>'
        elif key == "kyusei":
            cols = ["#C9DCB4", "#DCCFF6", "#E9DFD2", "#CFE1F5", Y, "#F5C2D6", "#F4EBD5", "#DDEBF5", "#EEF0F4"]
            for i, n in enumerate([4, 9, 2, 3, 5, 7, 8, 1, 6]):
                x, y = 56 + (i % 3) * 44, 56 + (i // 3) * 44
                o += f'<circle cx="{x}" cy="{y}" r="19" fill="{cols[i]}" stroke="{B}" stroke-width="2.6"/><text x="{x}" y="{y+8}" text-anchor="middle" font-family="Shrikhand,Georgia,serif" font-size="22" fill="{B}">{n}</text>'
        elif key == "omikuji":
            o += f'<rect x="88" y="30" width="20" height="60" rx="4" fill="{illus.C}" stroke="{B}" stroke-width="3"/>'
            o += f'<path d="M62 74h76l-8 96H70Z" fill="{R}" stroke="{B}" stroke-width="3" stroke-linejoin="round"/><rect x="84" y="96" width="32" height="50" rx="5" fill="#fff" stroke="{B}" stroke-width="2.6"/>'
            o += f'<text x="100" y="128" text-anchor="middle" font-size="18" font-weight="900" fill="{B}" font-family="sans-serif">吉</text>' + illus.star(40, 60, 9, Y, 2.2) + illus.star(160, 150, 8, Y, 2.2)
        elif key == "eto":
            for i in range(12):
                a = 2 * math.pi * i / 12 - math.pi / 2
                o += f'<circle cx="{100 + 66 * math.cos(a):.1f}" cy="{100 + 66 * math.sin(a):.1f}" r="11" fill="{["#C9C2BA", "#F4EBD5", "#F8C26A", "#fff", "#9BD3B0", "#C9DCB4"][i % 6]}" stroke="{B}" stroke-width="2.4"/>'
            o += f'<circle cx="100" cy="100" r="36" fill="{Y}" stroke="{B}" stroke-width="3"/><text x="100" y="112" text-anchor="middle" font-size="30" font-weight="900" fill="{B}" font-family="sans-serif">干支</text>'
        elif key == "jinja":
            o += f'<g stroke="{B}" stroke-width="3" stroke-linejoin="round"><path d="M34 58Q100 46 166 58L163 72Q100 62 37 72Z" fill="{R}"/><rect x="48" y="82" width="104" height="12" rx="2" fill="{R}"/><rect x="62" y="70" width="14" height="104" fill="{R}"/><rect x="124" y="70" width="14" height="104" fill="{R}"/></g>'
            o += illus.star(100, 132, 16, Y, 2.4) + illus.star(170, 140, 7, illus.C, 2)
        elif key == "breath":
            for r, op in [(70, .25), (52, .45)]:
                o += f'<circle cx="100" cy="100" r="{r}" fill="{illus.LAV}" opacity="{op}"/>'
            o += f'<circle cx="100" cy="100" r="36" fill="{illus.LAV}" stroke="{B}" stroke-width="3"/><path d="M86 98q4 4 8 0M106 98q4 4 8 0M92 110q8 5 16 0" fill="none" stroke="{B}" stroke-width="2.6" stroke-linecap="round"/>'
        elif key == "astro":
            cols = ["#E5502E", "#7FA05B", "#F5D66D", "#CFE1F5", "#F2A33A", "#B9D19E", "#F5C2D6", "#9B3A4A", "#9B6FC4", "#6E6258", "#3FB5B0", "#7FA9D9"]
            for i, c in enumerate(cols):
                a0, a1 = math.radians(i * 30 - 105), math.radians(i * 30 - 75)
                o += (f'<path d="M{100+74*math.cos(a0):.1f} {100+74*math.sin(a0):.1f}A74 74 0 0 1 {100+74*math.cos(a1):.1f} {100+74*math.sin(a1):.1f}'
                      f'L{100+52*math.cos(a1):.1f} {100+52*math.sin(a1):.1f}A52 52 0 0 0 {100+52*math.cos(a0):.1f} {100+52*math.sin(a0):.1f}Z" fill="{c}" stroke="{B}" stroke-width="2.4"/>')
            o += f'<circle cx="100" cy="100" r="46" fill="{illus.NIGHT}" stroke="{B}" stroke-width="3"/><circle cx="100" cy="100" r="20" fill="{Y}" stroke="{B}" stroke-width="3"/>'
        elif key == "seiza":
            pts = [(70, 50), (92, 72), (128, 66), (104, 104), (112, 112), (120, 120), (80, 150), (140, 152)]
            o += f'<circle cx="100" cy="100" r="72" fill="{illus.NIGHT}" stroke="{B}" stroke-width="3"/>'
            o += f'<path d="M70 50L92 72L128 66M92 72L104 104M128 66L120 120M104 104L80 150M120 120L140 152" fill="none" stroke="{Y}" stroke-width="2.6" stroke-linecap="round"/>'
            o += "".join(f'<circle cx="{x}" cy="{y}" r="{6 if i in (0, 7) else 4}" fill="#fff"/>' for i, (x, y) in enumerate(pts))
        elif key == "theo":
            o += f'<circle cx="100" cy="100" r="70" fill="none" stroke="#7FA05B" stroke-width="12"/><circle cx="100" cy="100" r="70" fill="none" stroke="{B}" stroke-width="2.4"/>'
            o += f'<path d="M100 48l46 80H54Z" fill="{Y}" stroke="{B}" stroke-width="3" stroke-linejoin="round"/><path d="M100 152L54 72h92Z" fill="#9B6FC4" fill-opacity=".75" stroke="{B}" stroke-width="3" stroke-linejoin="round"/>'
        elif key == "steiner":
            o += f'<path d="M40 160V118c0-10 6-16 14-18l12-4c6-26 18-40 34-40s28 14 34 40l12 4c8 2 14 8 14 18v42Z" fill="{illus.LAV}" stroke="{B}" stroke-width="3" stroke-linejoin="round"/>'
            o += f'<path d="M88 160v-26a12 12 0 0 1 24 0v26Z" fill="#9B6FC4" stroke="{B}" stroke-width="3"/><path d="M30 160h140" stroke="{B}" stroke-width="3"/>' + illus.star(160, 50, 9, Y, 2.2)
        elif key == "kabbala":
            P = [(100, 28), (140, 52), (60, 52), (140, 96), (60, 96), (100, 116), (140, 140), (60, 140), (100, 158), (100, 184)]
            for a, b in [(0, 1), (0, 2), (1, 2), (0, 5), (1, 3), (2, 4), (3, 4), (3, 5), (4, 5), (5, 6), (5, 7), (6, 7), (5, 8), (6, 8), (7, 8), (8, 9), (6, 9), (7, 9), (1, 5), (2, 5), (3, 6), (4, 7)]:
                o += f'<line x1="{P[a][0]}" y1="{P[a][1]}" x2="{P[b][0]}" y2="{P[b][1]}" stroke="{B}" stroke-width="2.4"/>'
            o += "".join(f'<circle cx="{x}" cy="{y}" r="11" fill="{c}" stroke="{B}" stroke-width="2.4"/>' for (x, y), c in zip(P, ["#fff", "#B8B8B8", B, "#4A78C2", R, Y, "#7FA05B", "#F2A33A", "#9B6FC4", "#C9C26B"]))
        elif key == "mystic":
            o += f'<rect x="86" y="80" width="28" height="80" rx="4" fill="#FBF1CC" stroke="{B}" stroke-width="3"/><path d="M100 30c-14 18-16 32-4 42 8 6 16 0 16-10 0-12-6-20-12-32Z" fill="#F2A33A" stroke="{B}" stroke-width="3"/>'
            o += f'<path d="M40 168c22-12 42-12 60 0 18-12 38-12 60 0" fill="none" stroke="{B}" stroke-width="3"/>' + illus.star(46, 60, 9, Y, 2.2) + illus.star(156, 70, 7, illus.C, 2)
        elif key == "tenshi":
            o += f'<ellipse cx="100" cy="40" rx="20" ry="6" fill="none" stroke="#F2A33A" stroke-width="5"/>'
            o += f'<path d="M84 92C48 66 28 78 24 110c18-4 32 0 42 10 6-12 12-20 18-28ZM116 92c36-26 56-14 60 18-18-4-32 0-42 10-6-12-12-20-18-28Z" fill="#fff" stroke="{B}" stroke-width="3" stroke-linejoin="round"/>'
            o += f'<path d="M84 80h32l14 86H70Z" fill="{illus.LAV}" stroke="{B}" stroke-width="3" stroke-linejoin="round"/><circle cx="100" cy="64" r="18" fill="#FBE3D0" stroke="{B}" stroke-width="3"/>'
        elif key == "twinray":
            o += f'<path d="M80 160c-24 0-38-18-38-40 0-20 14-34 24-50 2 16 10 24 18 26-2-20 6-38 20-52 2 24 16 38 16 62 0 30-18 54-40 54Z" fill="#F2A33A" stroke="{B}" stroke-width="3" stroke-linejoin="round"/>'
            o += f'<path d="M120 160c24 0 38-18 38-40 0-20-14-34-24-50-2 16-10 24-18 26 2-20-6-38-20-52-2 24-16 38-16 62 0 30 18 54 40 54Z" fill="#9B6FC4" stroke="{B}" stroke-width="3" stroke-linejoin="round"/>' + illus.star(100, 34, 10, Y, 2.2)
        elif key == "starseed":
            o += f'<circle cx="100" cy="100" r="72" fill="{illus.NIGHT}" stroke="{B}" stroke-width="3"/><circle cx="100" cy="150" r="30" fill="#7FA9D9" stroke="{B}" stroke-width="3"/>'
            o += f'<path d="M90 64q10 30 8 56" fill="none" stroke="{Y}" stroke-width="2.6" stroke-dasharray="3 6"/>' + illus.star(88, 58, 12, Y, 2.2) + "".join(f'<circle cx="{x}" cy="{y}" r="3" fill="#fff"/>' for x, y in [(56, 70), (64, 80), (130, 60), (140, 90), (120, 44)])
        elif key == "aura":
            for r, c, op in [(78, "#7FA9D9", .35), (62, "#9B6FC4", .45), (46, "#F5C2D6", .6), (32, Y, .8)]:
                o += f'<circle cx="100" cy="104" r="{r}" fill="{c}" opacity="{op}"/>'
            o += f'<g fill="{illus.NIGHT}" stroke="{B}" stroke-width="3"><circle cx="100" cy="80" r="15"/><path d="M74 150c0-34 10-56 26-56s26 22 26 56Z"/></g>'
        elif key == "lightworker":
            o += f'<circle cx="100" cy="100" r="60" fill="{Y}" opacity=".35"/><path d="M100 46v10M86 56h28l6 12v40l-6 12H86l-6-12V68Z" fill="#FBF1CC" stroke="{B}" stroke-width="3" stroke-linejoin="round"/><path d="M100 76c-8 12-8 20 0 28 8-8 8-16 0-28Z" fill="#F2A33A"/>'
            o += illus.star(150, 50, 9, Y, 2.2) + illus.star(50, 140, 8, illus.C, 2)
        elif key == "ascension":
            o += "".join(f'<rect x="{40+i*26}" y="{150-i*24}" width="54" height="16" rx="4" fill="#fff" fill-opacity="{1-i*.15:.2f}" stroke="{B}" stroke-width="2.6"/>' for i in range(5))
            o += f'<circle cx="150" cy="44" r="18" fill="{Y}" stroke="{B}" stroke-width="3"/>' + illus.star(50, 60, 9, illus.LAV, 2.2)
        elif key == "geometry":
            o += "".join(f'<circle cx="{100+30*math.cos(math.radians(a)):.1f}" cy="{100+30*math.sin(math.radians(a)):.1f}" r="30" fill="none" stroke="#9B6FC4" stroke-width="2.6"/>' for a in range(0, 360, 60))
            o += f'<circle cx="100" cy="100" r="30" fill="none" stroke="{R}" stroke-width="2.6"/><circle cx="100" cy="100" r="62" fill="none" stroke="{B}" stroke-width="3"/>'
        elif key == "akashic":
            o += f'<path d="M40 140c20-12 40-12 60 0 20-12 40-12 60 0V70c-20-12-40-12-60 0-20-12-40-12-60 0Z" fill="#FBF1CC" stroke="{B}" stroke-width="3" stroke-linejoin="round"/><path d="M100 70v70" stroke="{B}" stroke-width="2.6"/>' + illus.star(100, 44, 12, Y, 2.2) + illus.star(160, 150, 7, illus.LAV, 2)
        elif key == "pastlife":
            o += f'<circle cx="100" cy="100" r="62" fill="none" stroke="{illus.LAV}" stroke-width="10"/><circle cx="100" cy="100" r="62" fill="none" stroke="{B}" stroke-width="2" stroke-dasharray="5 7"/>'
            o += f'<path d="M100 132c-22-12-34-26-34-40 0-12 10-20 20-20 6 0 12 4 14 9 2-5 8-9 14-9 10 0 20 8 20 20 0 14-12 28-34 40Z" fill="#9B6FC4" stroke="{B}" stroke-width="3"/><circle cx="100" cy="38" r="9" fill="{Y}" stroke="{B}" stroke-width="2.6"/>'
        elif key == "frequency":
            o += f'<path d="M30 100' + "".join(f'L{30+i*4} {100+34*math.sin(i*.45)*math.exp(-((i-17)/11)**2):.1f}' for i in range(1, 36)) + f'" fill="none" stroke="{R}" stroke-width="3.5" stroke-linecap="round"/>'
            o += f'<path d="M92 30v40a8 8 0 0 0 16 0V30h-5v40a3 3 0 0 1-6 0V30Z" fill="#DCE3EA" stroke="{B}" stroke-width="2.4"/>'
        elif key == "divine":
            o += f'<circle cx="100" cy="100" r="58" fill="#F4F1EA" stroke="{B}" stroke-width="3"/><path d="M100 42a58 58 0 0 1 0 116a29 29 0 0 1 0-58a29 29 0 0 0 0-58Z" fill="{illus.NIGHT}"/><circle cx="100" cy="71" r="8" fill="{illus.NIGHT}"/><circle cx="100" cy="129" r="8" fill="#F4F1EA"/>' + illus.star(160, 50, 9, Y, 2.2)
        elif key == "synchro":
            o += f'<text x="100" y="92" text-anchor="middle" font-family="Shrikhand,Georgia,serif" font-size="44" fill="#9B6FC4">11:11</text><path d="M50 120h100M50 136h80M50 152h90" stroke="{B}" stroke-width="3" stroke-linecap="round" opacity=".5"/>' + illus.star(160, 44, 9, Y, 2.2)
        elif key == "manifest":
            o += f'<path d="M100 40l12 26 28 4-20 20 5 28-25-14-25 14 5-28-20-20 28-4Z" fill="{Y}" stroke="{B}" stroke-width="3" stroke-linejoin="round"/><rect x="60" y="130" width="80" height="44" rx="8" fill="#fff" stroke="{B}" stroke-width="3"/><path d="M72 146h56M72 160h40" stroke="#9B6FC4" stroke-width="3" stroke-linecap="round"/>'
        elif key == "greek":
            o += f'<path d="M50 170h100M60 160h80M64 80v80M86 80v80M114 80v80M136 80v80M56 80h88l-44-30Z" fill="#EEF3FB" stroke="{B}" stroke-width="3" stroke-linejoin="round"/><path d="M104 20l-14 26h12l-8 22 22-30h-12l8-18Z" fill="{Y}" stroke="{B}" stroke-width="2.4" stroke-linejoin="round"/>'
        elif key == "hindu":
            o += f'<path d="M100 150c-30 0-50-20-50-40 20 0 38 10 50 40Zm0 0c30 0 50-20 50-40-20 0-38 10-50 40Zm0 0c-14-20-14-60 0-90 14 30 14 70 0 90Z" fill="#F5C2D6" stroke="{B}" stroke-width="3" stroke-linejoin="round"/><path d="M60 160q40 16 80 0" fill="none" stroke="#3FB5B0" stroke-width="5" stroke-linecap="round"/>'
        elif key == "norse":
            o += f'<path d="M100 170V90" stroke="{B}" stroke-width="10"/><circle cx="100" cy="70" r="44" fill="#7FA05B" stroke="{B}" stroke-width="3"/><path d="M100 168l-26 14M100 168l26 14" stroke="{B}" stroke-width="5" stroke-linecap="round"/><path d="M146 36l16 10-16 10" fill="#2A2321"/>'
        elif key == "egypt":
            o += f'<path d="M40 170L100 50l60 120Z" fill="{Y}" stroke="{B}" stroke-width="3" stroke-linejoin="round"/><path d="M70 110q30-20 60 0q-30 20-60 0Z" fill="#fff" stroke="{B}" stroke-width="3"/><circle cx="100" cy="110" r="8" fill="{B}"/><path d="M100 118v24M92 136l8 6" stroke="{B}" stroke-width="3" stroke-linecap="round"/>'
        elif key == "chinese":
            o += f'<circle cx="100" cy="100" r="64" fill="#FCE9E4" stroke="{B}" stroke-width="3"/><path d="M50 120q20-50 50-20t50-20" fill="none" stroke="#3FB5B0" stroke-width="12" stroke-linecap="round"/><circle cx="150" cy="80" r="7" fill="{R}"/><text x="100" y="168" text-anchor="middle" font-size="22" font-weight="900" font-family="serif" fill="{B}">龍</text>'
        elif key == "celtic":
            o += f'<circle cx="100" cy="100" r="58" fill="none" stroke="{B}" stroke-width="3"/><path d="M100 100c0-30 26-40 34-20s-14 30-34 20Zm0 0c-26 14-44-4-30-20s30 0 30 20Zm0 0c26 14 6 40-10 34s-6-30 10-34Z" fill="#7FA05B" stroke="{B}" stroke-width="3" stroke-linejoin="round"/>'
        elif key == "mesopotamia":
            o += f'<rect x="54" y="40" width="92" height="124" rx="16" fill="#E8C88A" stroke="{B}" stroke-width="3"/><path d="M70 64l8 8M84 64l8 8M98 64l8 8M70 90l8 8M90 90l8 8M110 90l8 8M76 116l8 8M100 116l8 8M70 140l8 8M92 140l8 8" stroke="{B}" stroke-width="4" stroke-linecap="round"/>'
        elif key == "mesoamerica":
            o += f'<path d="M40 170h120l-12-24H52Zm16-24h88l-12-24H68Zm16-24h56l-12-24H84Zm16-24h24l-6-20h-12Z" fill="#7FA05B" stroke="{B}" stroke-width="3" stroke-linejoin="round"/><circle cx="160" cy="44" r="14" fill="{Y}" stroke="{B}" stroke-width="2.4"/>'
        elif key == "philosophers":
            o += f'<path d="M48 172q48-56 96 0Z" fill="#F4F1EA" stroke="{B}" stroke-width="3" stroke-linejoin="round"/><circle cx="96" cy="74" r="30" fill="#F0CDB4" stroke="{B}" stroke-width="3"/><path d="M68 82q28 58 56 0q-12 14-28 14t-28-14Z" fill="#fff" stroke="{B}" stroke-width="3" stroke-linejoin="round"/><path d="M70 60q26-26 52 0" fill="none" stroke="{B}" stroke-width="3"/><text x="150" y="70" font-size="44" font-weight="900" font-family="serif" fill="{R}">?</text>'
        elif key == "vedic":
            o += f'<circle cx="100" cy="100" r="62" fill="#F5D66D" stroke="{B}" stroke-width="3"/><circle cx="100" cy="100" r="30" fill="#F8C4A8" stroke="{B}" stroke-width="3"/><text x="100" y="112" text-anchor="middle" font-size="30" font-weight="900" font-family="serif" fill="{B}">梵</text>'
        elif key == "alchemy":
            o += f'<path d="M84 40h32M90 40v40l-34 70a10 10 0 0 0 9 14h70a10 10 0 0 0 9-14l-34-70V40" fill="#DCCFF6" stroke="{B}" stroke-width="3" stroke-linejoin="round"/><path d="M66 140h68" stroke="{B}" stroke-width="2"/><circle cx="96" cy="152" r="5" fill="{Y}"/><circle cx="112" cy="146" r="4" fill="{R}"/>'
        elif key == "planets":
            o += f'<circle cx="100" cy="100" r="40" fill="#E8C88A" stroke="{B}" stroke-width="3"/><ellipse cx="100" cy="100" rx="76" ry="18" fill="none" stroke="{B}" stroke-width="3" transform="rotate(-18 100 100)"/><circle cx="40" cy="50" r="10" fill="#F5C2D6" stroke="{B}" stroke-width="2.4"/><circle cx="164" cy="156" r="8" fill="{R}" stroke="{B}" stroke-width="2.4"/>'
        elif key == "meteorite":
            o += f'<path d="M40 168L104 96" stroke="{Y}" stroke-width="16" stroke-linecap="round"/><path d="M52 160L104 100" stroke="#F2A33A" stroke-width="7" stroke-linecap="round"/><path d="M92 92c-4-22 12-44 34-46 16-12 40-6 46 10 10 12 6 34-8 42-6 18-28 26-46 18-14 0-24-10-26-24Z" fill="#3A3532" stroke="{B}" stroke-width="3" stroke-linejoin="round"/><path d="M108 84c8-14 30-18 44-6 6 14-2 28-18 30-14 2-26-8-26-24Z" fill="#E8DCC8" stroke="{B}" stroke-width="2.4"/><circle cx="124" cy="82" r="6" fill="#C9B79C" stroke="{B}" stroke-width="2"/><circle cx="140" cy="94" r="5" fill="#C9B79C" stroke="{B}" stroke-width="2"/><circle cx="132" cy="70" r="2.4" fill="#8A9097"/>' + illus.star(56, 52, 9, Y, 2.2) + illus.star(168, 160, 7, Y, 2)
        elif key == "runes":
            o += f'<path d="M70 40q30-10 60 0v120q-30 10-60 0Z" fill="#B9AE98" stroke="{B}" stroke-width="3" stroke-linejoin="round"/><path d="M90 66v70M90 78l22-12M90 96l22-12" stroke="{B}" stroke-width="6" stroke-linecap="round"/>'
        elif key == "scripts":
            o += f'<rect x="44" y="40" width="112" height="124" rx="12" fill="#F4EAD5" stroke="{B}" stroke-width="3"/><path d="M60 64q10-10 20 0t20 0M60 92h18M88 86l6 12 6-12M112 64v30M104 72h16" stroke="{B}" stroke-width="3.4" fill="none" stroke-linecap="round"/><text x="100" y="146" text-anchor="middle" font-size="30" font-weight="900" fill="{R}" font-family="serif">A</text>'
        elif key == "creatures":
            o += f'<path d="M40 140c10-40 40-60 70-56 20 2 30-14 24-30 20 8 26 30 16 46 14 4 20 18 14 30-30-10-60 20-124 10Z" fill="#7FA05B" stroke="{B}" stroke-width="3" stroke-linejoin="round"/><circle cx="140" cy="92" r="4" fill="{B}"/><path d="M90 100l-10-30 24 20" fill="#F5D66D" stroke="{B}" stroke-width="2.4" stroke-linejoin="round"/>'
        elif key == "cosmology":
            o += f'<path d="M100 30c34 0 54 50 54 86s-24 50-54 50-54-14-54-50 20-86 54-86Z" fill="{Y}" stroke="{B}" stroke-width="3"/><path d="M50 112l16-12 16 12 18-12 18 12 16-12 16 12" fill="none" stroke="{B}" stroke-width="3" stroke-linejoin="round"/>'
        elif key == "sennin":
            o += f'<path d="M30 150q30-30 60-10t60-10 40 20" fill="none" stroke="{B}" stroke-width="3"/><path d="M60 150l30-70 20 40 20-60 40 90Z" fill="#B9D19E" stroke="{B}" stroke-width="3" stroke-linejoin="round"/><path d="M40 60q20-14 40 0t40 0" fill="#fff" stroke="{B}" stroke-width="3"/><circle cx="160" cy="50" r="12" fill="#F5C2D6" stroke="{B}" stroke-width="2.4"/>'
        elif key == "jujutsu":
            o += f'<rect x="70" y="30" width="60" height="140" rx="4" fill="#FFFDF6" stroke="{B}" stroke-width="3"/><text x="100" y="80" text-anchor="middle" font-size="30" font-weight="900" fill="{R}" font-family="serif">急</text><text x="100" y="118" text-anchor="middle" font-size="30" font-weight="900" fill="{B}" font-family="serif">如</text><path d="M100 132l8 16h-16Z" fill="{Y}" stroke="{B}" stroke-width="2"/>'
        elif key == "shinshi":
            o += f'<path d="M70 170l10-60-20-40 30 20h20l30-20-20 40 10 60Z" fill="#fff" stroke="{B}" stroke-width="3" stroke-linejoin="round"/><path d="M84 110l8 6M116 110l-8 6" stroke="{B}" stroke-width="3" stroke-linecap="round"/><path d="M80 130h40" stroke="{R}" stroke-width="5"/><circle cx="100" cy="140" r="6" fill="{Y}" stroke="{B}" stroke-width="2"/>'
        elif key == "magic":
            o += f'<path d="M100 30l16 46h48l-38 28 14 46-40-28-40 28 14-46-38-28h48Z" fill="none" stroke="{B}" stroke-width="3" stroke-linejoin="round"/><circle cx="100" cy="100" r="70" fill="none" stroke="#9B6FC4" stroke-width="3"/><circle cx="100" cy="100" r="12" fill="{Y}" stroke="{B}" stroke-width="2.4"/>'
        elif key == "tantra":
            o += f'<circle cx="82" cy="100" r="46" fill="#9B6FC4" fill-opacity=".4" stroke="{B}" stroke-width="3"/><circle cx="118" cy="100" r="46" fill="#F2A33A" fill-opacity=".4" stroke="{B}" stroke-width="3"/>' + illus.star(100, 100, 14, Y, 2.4) + f''
        elif key == "shaman":
            o += f'<circle cx="100" cy="100" r="62" fill="#E8C88A" stroke="{B}" stroke-width="4"/><circle cx="100" cy="100" r="44" fill="none" stroke="#8A5A3C" stroke-width="2"/><path d="M100 56v88M56 100h88" stroke="#8A5A3C" stroke-width="2"/><circle cx="100" cy="100" r="10" fill="{R}"/><path d="M152 46l22-18" stroke="{B}" stroke-width="6" stroke-linecap="round"/>'
        elif key == "herb":
            o += f'<path d="M100 172V80" stroke="{B}" stroke-width="4"/><path d="M100 140c-28 0-40-20-38-36 22 2 36 14 38 36Zm0-24c26-2 38-22 36-38-22 2-34 16-36 38Z" fill="#7FA05B" stroke="{B}" stroke-width="3"/><circle cx="100" cy="62" r="20" fill="#F5C2D6" stroke="{B}" stroke-width="3"/><circle cx="100" cy="62" r="8" fill="{Y}" stroke="{B}" stroke-width="2"/>'
        elif key == "fengshui":
            o += f'<circle cx="100" cy="100" r="70" fill="#E8C88A" stroke="{B}" stroke-width="3"/><circle cx="100" cy="100" r="46" fill="none" stroke="{B}" stroke-width="2"/><circle cx="100" cy="100" r="24" fill="#33305A" stroke="{B}" stroke-width="3"/><path d="M100 82l6 18-6 18-6-18Z" fill="#fff"/><path d="M100 118l6-18h-12Z" fill="{R}"/><text x="100" y="46" text-anchor="middle" font-size="16" font-weight="900" font-family="serif">離</text>'
        elif key == "kaso":
            o += f'<path d="M40 100L100 46l60 54v70H40Z" fill="#F4EAD5" stroke="{B}" stroke-width="3" stroke-linejoin="round"/><path d="M40 100h120M100 100v70" stroke="{B}" stroke-width="2"/><rect x="62" y="130" width="22" height="40" fill="#C8A27A" stroke="{B}" stroke-width="2"/><text x="150" y="44" text-anchor="middle" font-size="14" font-weight="900" fill="{R}">鬼門</text><path d="M150 50l-14 14" stroke="{R}" stroke-width="3" stroke-linecap="round"/>'
        elif key == "ninso":
            o += f'<path d="M100 32c40 0 60 30 60 72 0 50-28 70-60 70s-60-20-60-70c0-42 20-72 60-72Z" fill="#F7E1CF" stroke="{B}" stroke-width="3"/><path d="M76 92q12-6 22 0M102 92q12-6 22 0" stroke="{B}" stroke-width="4" stroke-linecap="round" fill="none"/><circle cx="86" cy="106" r="4" fill="{B}"/><circle cx="114" cy="106" r="4" fill="{B}"/><path d="M100 108v20q-6 4-8 0M86 146q14 10 28 0" stroke="{B}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M40 76h120M40 132h120" stroke="#9B6FC4" stroke-width="2" stroke-dasharray="5 5"/>'
        elif key == "vegan":
            o += f'<path d="M100 170c-40-10-56-50-40-90 30 4 50 30 40 90Z" fill="#7FA05B" stroke="{B}" stroke-width="3"/><path d="M100 170c40-10 56-50 40-90-30 4-50 30-40 90Z" fill="#B9D19E" stroke="{B}" stroke-width="3"/><path d="M100 170V96" stroke="{B}" stroke-width="3"/><path d="M90 60c0-12 20-12 20 0 0 10-10 16-10 16s-10-6-10-16Z" fill="#F5C2D6" stroke="{B}" stroke-width="2.4"/>'
        elif key == "macrobi":
            o += f'<path d="M40 110h120q0 56-60 56t-60-56Z" fill="#fff" stroke="{B}" stroke-width="3"/><path d="M52 110q48-40 96 0" fill="#C8A27A" stroke="{B}" stroke-width="3"/><circle cx="82" cy="96" r="3" fill="{B}"/><circle cx="104" cy="90" r="3" fill="{B}"/><circle cx="122" cy="98" r="3" fill="{B}"/><path d="M80 60l40-22M86 66l40-22" stroke="{B}" stroke-width="4" stroke-linecap="round"/>'
        elif key == "ayurfood":
            o += f'<circle cx="100" cy="100" r="62" fill="#F5D66D" stroke="{B}" stroke-width="3"/><circle cx="76" cy="84" r="14" fill="#E5502E" stroke="{B}" stroke-width="2.4"/><circle cx="122" cy="80" r="12" fill="#7FA05B" stroke="{B}" stroke-width="2.4"/><circle cx="100" cy="122" r="16" fill="#C8A27A" stroke="{B}" stroke-width="2.4"/><circle cx="130" cy="118" r="8" fill="#F4F1EA" stroke="{B}" stroke-width="2"/>'
        elif key == "shojin":
            o += f'<rect x="36" y="60" width="128" height="100" rx="8" fill="#C84A3A" stroke="{B}" stroke-width="3"/><circle cx="70" cy="90" r="18" fill="#fff" stroke="{B}" stroke-width="2.4"/><circle cx="130" cy="90" r="18" fill="#F4F1EA" stroke="{B}" stroke-width="2.4"/><circle cx="100" cy="132" r="20" fill="#F5D66D" stroke="{B}" stroke-width="2.4"/><path d="M60 90h20M124 86l12 8" stroke="#7FA05B" stroke-width="5" stroke-linecap="round"/>'
        elif key == "hakko":
            o += f'<path d="M60 70h80v80q0 20-40 20t-40-20Z" fill="#C8A27A" stroke="{B}" stroke-width="3"/><ellipse cx="100" cy="70" rx="40" ry="10" fill="#E8C88A" stroke="{B}" stroke-width="3"/><circle cx="84" cy="44" r="6" fill="#F5D66D" stroke="{B}" stroke-width="2"/><circle cx="106" cy="32" r="8" fill="#F4F1EA" stroke="{B}" stroke-width="2"/><circle cx="124" cy="46" r="5" fill="#B9D19E" stroke="{B}" stroke-width="2"/><text x="100" y="128" text-anchor="middle" font-size="30" font-weight="900" font-family="serif" fill="{B}">麹</text>'
        elif key == "nutrition":
            o += f'<path d="M100 40c34 0 60 26 60 60s-26 60-60 60-60-26-60-60 26-60 60-60Z" fill="#EEF4E4" stroke="{B}" stroke-width="3"/><ellipse cx="80" cy="90" rx="14" ry="10" fill="#E8C88A" stroke="{B}" stroke-width="2.4"/><ellipse cx="116" cy="84" rx="12" ry="9" fill="#F2A33A" stroke="{B}" stroke-width="2.4"/><path d="M90 130c0-16 20-16 20 0" fill="#7FA05B" stroke="{B}" stroke-width="2.4"/><text x="140" y="140" font-size="16" font-weight="900" fill="{R}">B12</text>'
        elif key == "psychic":
            o += f'<circle cx="100" cy="100" r="60" fill="#33305A" stroke="{B}" stroke-width="3"/><path d="M58 100q42-34 84 0q-42 34-84 0Z" fill="#fff" stroke="{B}" stroke-width="3"/><circle cx="100" cy="100" r="14" fill="#9B6FC4" stroke="{B}" stroke-width="2.4"/><circle cx="100" cy="100" r="5" fill="{B}"/><path d="M100 30v-14M150 50l10-10M50 50 40 40" stroke="{Y}" stroke-width="4" stroke-linecap="round"/>'
        elif key == "reino":
            o += f'<path d="M100 40c30 0 50 26 50 60v70l-12-10-12 10-13-10-13 10-12-10-12 10-12-10-12 10V100c0-34 20-60 48-60Z" fill="#F4F1EA" stroke="{B}" stroke-width="3" stroke-linejoin="round"/><circle cx="86" cy="96" r="6" fill="{B}"/><circle cx="114" cy="96" r="6" fill="{B}"/><path d="M92 122q8 6 16 0" fill="none" stroke="{B}" stroke-width="3" stroke-linecap="round"/>'
        elif key == "obe":
            o += f'<path d="M40 150h120" stroke="{B}" stroke-width="3"/><path d="M56 150q8-18 30-18h40q20 0 24 18" fill="#DDEBF5" stroke="{B}" stroke-width="3"/><circle cx="76" cy="132" r="10" fill="#F0CDB4" stroke="{B}" stroke-width="2.4"/><g opacity=".55"><circle cx="96" cy="62" r="12" fill="#DCCFF6" stroke="{B}" stroke-width="2.4"/><path d="M84 76q12-4 24 0v24q-12 6-24 0Z" fill="#DCCFF6" stroke="{B}" stroke-width="2.4"/></g><path d="M80 124q6-24 14-22" fill="none" stroke="#9B6FC4" stroke-width="2" stroke-dasharray="3 4"/>'
        elif key == "subtle":
            o += f'<path d="M100 40c-6 30 30 40 0 70s30 40 0 60" fill="none" stroke="#3FB5B0" stroke-width="6" stroke-linecap="round"/><path d="M70 50c20 20-10 40 10 60s-10 40 10 60M130 50c-20 20 10 40-10 60s10 40-10 60" fill="none" stroke="{B}" stroke-width="3" stroke-linecap="round" opacity=".6"/><circle cx="100" cy="110" r="10" fill="{Y}" stroke="{B}" stroke-width="2.4"/>'
        elif key == "guide":
            o += f'<circle cx="100" cy="120" r="22" fill="#F0CDB4" stroke="{B}" stroke-width="3"/><path d="M70 176q30-40 60 0" fill="#7FA9D9" stroke="{B}" stroke-width="3"/><path d="M60 90q-10-40 40-56 50 16 40 56" fill="none" stroke="#9B6FC4" stroke-width="4" stroke-dasharray="6 6"/><path d="M134 60c18-6 30 4 30 18-14-2-26-6-30-18Z" fill="#fff" stroke="{B}" stroke-width="2.4"/><path d="M66 60c-18-6-30 4-30 18 14-2 26-6 30-18Z" fill="#fff" stroke="{B}" stroke-width="2.4"/>'
        elif key == "parapsych":
            o += f'<rect x="40" y="56" width="56" height="80" rx="8" fill="#fff" stroke="{B}" stroke-width="3" transform="rotate(-10 68 96)"/><rect x="104" y="56" width="56" height="80" rx="8" fill="#33305A" stroke="{B}" stroke-width="3" transform="rotate(8 132 96)"/><circle cx="66" cy="96" r="14" fill="none" stroke="{B}" stroke-width="4"/><path d="M122 96h20M132 86v20" stroke="#fff" stroke-width="4"/><text x="100" y="176" text-anchor="middle" font-size="22" font-weight="900" fill="{R}">ψ</text>'
        elif key == "bashar":
            o += f'<circle cx="100" cy="100" r="58" fill="#F2A33A" stroke="{B}" stroke-width="3"/><path d="M100 60c-14 20-24 30-24 48a24 24 0 0 0 48 0c0-18-10-28-24-48Z" fill="{Y}" stroke="{B}" stroke-width="3"/>' + illus.star(156, 50, 10, Y, 2.2) + illus.star(44, 150, 8, Y, 2.2) + f''
        elif key == "abraham":
            o += f'' + "".join(f'<rect x="{50 + i * 18}" y="{150 - i * 18}" width="16" height="{18 + i * 18}" rx="4" fill="#3FB5B0" fill-opacity="{0.3 + i * 0.12}" stroke="{B}" stroke-width="2"/>' for i in range(6)) + illus.star(160, 40, 10, Y, 2.2) + f''
        elif key == "seth":
            o += f'<circle cx="100" cy="100" r="60" fill="#EAE8F4" stroke="{B}" stroke-width="3"/><path d="M60 100q40-30 80 0q-40 30-80 0Z" fill="#fff" stroke="{B}" stroke-width="3"/><circle cx="100" cy="100" r="13" fill="#5B5690" stroke="{B}" stroke-width="2"/><path d="M40 160l20-12M160 160l-20-12" stroke="{B}" stroke-width="3" stroke-linecap="round"/>'
        elif key == "lawofone":
            o += f'' + "".join(f'<rect x="{100 - (20 + i * 9)}" y="{164 - i * 18}" width="{(20 + i * 9) * 2}" height="14" rx="7" fill="#9B6FC4" fill-opacity="{0.2 + i * 0.1}" stroke="{B}" stroke-width="2"/>' for i in range(7)) + f'<circle cx="100" cy="30" r="12" fill="{Y}" stroke="{B}" stroke-width="2.4"/>'
        elif key == "kryon":
            o += f'<circle cx="100" cy="100" r="56" fill="#7FA9D9" stroke="{B}" stroke-width="3"/><path d="M60 72q40 20 80 0M52 100h96M60 128q40-20 80 0M100 44v112" fill="none" stroke="{B}" stroke-width="2"/><path d="M150 40c-10 20 10 30 0 50s10 30 0 50" fill="none" stroke="#9B6FC4" stroke-width="4"/>'
        elif key == "pleiades":
            o += f'<rect x="30" y="40" width="140" height="120" rx="20" fill="#14183A" stroke="{B}" stroke-width="3"/>' + "".join(illus.star(x, y, r, "#DDEBF5", 1.6) for x, y, r in [(100, 96, 10), (70, 104, 8), (132, 84, 8), (118, 70, 6), (122, 118, 6), (140, 60, 5), (72, 84, 5)]) + f''
        elif key == "cwg":
            o += f'<rect x="44" y="52" width="112" height="96" rx="20" fill="#fff" stroke="{B}" stroke-width="3"/><path d="M70 148l-10 24 30-24" fill="#fff" stroke="{B}" stroke-width="3" stroke-linejoin="round"/><path d="M68 86h64M68 108h44" stroke="#E87950" stroke-width="5" stroke-linecap="round"/><circle cx="150" cy="44" r="16" fill="{Y}" stroke="{B}" stroke-width="2.4"/>'
        elif key == "urantia":
            o += f'<circle cx="100" cy="100" r="66" fill="none" stroke="{B}" stroke-width="2" stroke-dasharray="4 6"/>' + "".join(f'<circle cx="{100 + 66 * __import__("math").cos(__import__("math").radians(-90 + i * 360 / 7)):.0f}" cy="{100 + 66 * __import__("math").sin(__import__("math").radians(-90 + i * 360 / 7)):.0f}" r="12" fill="#DCCFF6" stroke="{B}" stroke-width="2"/>' for i in range(7)) + f'<circle cx="100" cy="100" r="30" fill="#F4F1EA" stroke="{B}" stroke-width="2.4"/><circle cx="100" cy="100" r="14" fill="{Y}" stroke="{B}" stroke-width="2.4"/>'
        elif key == "jinjamap":
            o += f'<rect x="30" y="36" width="140" height="128" rx="16" fill="#EEF4E4" stroke="{B}" stroke-width="3"/><path d="M40 120q40-30 70-10t50-20" fill="none" stroke="#7FA9D9" stroke-width="6"/><path d="M100 40c-26 0-44 20-44 44 0 34 44 76 44 76s44-42 44-76c0-24-18-44-44-44Z" fill="#E5502E" stroke="{B}" stroke-width="3"/><path d="M84 74h32M88 82h24M92 82v26M108 82v26" stroke="#fff" stroke-width="4" stroke-linecap="round"/>'
        elif key == "seichimap":
            o += f'<circle cx="100" cy="100" r="64" fill="#7FA9D9" stroke="{B}" stroke-width="3"/><path d="M60 80q20-14 34 0t22 20-10 30M120 60q20 10 22 30" fill="#7FA05B" stroke="{B}" stroke-width="2.4"/>' + illus.star(120, 110, 12, Y, 2.4) + illus.star(70, 70, 8, Y, 2) + f''
        elif key == "mythmap":
            o += f'<path d="M40 56l40-12 40 12 40-12v100l-40 12-40-12-40 12Z" fill="#F4EAD5" stroke="{B}" stroke-width="3" stroke-linejoin="round"/><path d="M80 44v100M120 56v100" stroke="{B}" stroke-width="2"/><path d="M56 110l20-30 20 20 26-36 22 30" fill="none" stroke="#E5502E" stroke-width="3" stroke-dasharray="5 5"/><circle cx="144" cy="94" r="7" fill="{Y}" stroke="{B}" stroke-width="2"/>'
        elif key == "powermap":
            o += f'<path d="M30 160l50-90 30 50 20-30 40 70Z" fill="#7FA05B" stroke="{B}" stroke-width="3" stroke-linejoin="round"/><path d="M80 70l12 20h-24Z" fill="#fff"/><path d="M150 60v60" stroke="#7FA9D9" stroke-width="8" stroke-linecap="round"/><circle cx="150" cy="130" r="10" fill="#DDEBF5" stroke="{B}" stroke-width="2"/>'
        elif key in ('shukyo', 'yudaya', 'kirisuto', 'isuramu', 'hindukyo', 'bukkyo', 'jaina', 'sikh', 'dokyo', 'jukyo', 'shintoshiso', 'zoroaster', 'bahai', 'senju'):
            gl = {'shukyo': '世', 'yudaya': 'ユ', 'kirisuto': 'キ', 'isuramu': 'イ', 'hindukyo': 'ヒ', 'bukkyo': '仏', 'jaina': 'ジ', 'sikh': 'シ', 'dokyo': '道', 'jukyo': '儒', 'shintoshiso': '清', 'zoroaster': '火', 'bahai': '九', 'senju': '祖'}[key]
            o += f'<circle cx="100" cy="100" r="64" fill="{APPS[key]["bg"]}" stroke="{B}" stroke-width="3"/><circle cx="100" cy="100" r="40" fill="#fff" stroke="{B}" stroke-width="3"/><text x="100" y="116" text-anchor="middle" font-size="44" font-weight="900" font-family="serif" fill="{B}">{gl}</text>' + illus.star(150, 52, 8, Y, 2)
        elif key == "yoga":
            o += f'<circle cx="100" cy="100" r="64" fill="#FBEBD3" stroke="{B}" stroke-width="3"/>' + "".join(f'<rect x="{46+i*14}" y="{140-i*10}" width="10" height="{20+i*10}" rx="3" fill="#E39B3B" stroke="{B}" stroke-width="1.8"/>' for i in range(8))
        elif key in ("asana", "yogaday"):
            o += f'<circle cx="100" cy="100" r="64" fill="{"#FBF1CC" if key == "asana" else "#E2F0EC"}" stroke="{B}" stroke-width="3"/><circle cx="100" cy="58" r="10" fill="#fff" stroke="{B}" stroke-width="4"/><path d="M100 68v46M100 114l-4 40M100 114l18 10-14 6M100 80l-12-30M100 80l12-30" stroke="{B}" stroke-width="6" stroke-linecap="round" fill="none"/>'
        elif key == "uchujin":
            o += f'<circle cx="100" cy="100" r="64" fill="#1E2240" stroke="{B}" stroke-width="3"/><ellipse cx="100" cy="96" rx="30" ry="38" fill="#B9C6C9" stroke="{B}" stroke-width="3"/><ellipse cx="88" cy="96" rx="9" ry="13" fill="{B}" transform="rotate(20 88 96)"/><ellipse cx="112" cy="96" rx="9" ry="13" fill="{B}" transform="rotate(-20 112 96)"/>' + illus.star(150, 56, 7, Y, 2)
        elif key == "ufo":
            o += f'<circle cx="100" cy="100" r="64" fill="#E8F1FA" stroke="{B}" stroke-width="3"/><path d="M84 150l16-44 16 44Z" fill="#F5D66D" opacity=".6"/><ellipse cx="100" cy="96" rx="52" ry="14" fill="#B9C6C9" stroke="{B}" stroke-width="3"/><path d="M76 92q24-34 48 0" fill="#BFD8EE" stroke="{B}" stroke-width="3"/>'
        elif key == "chitei":
            o += f'<circle cx="100" cy="100" r="64" fill="#E9785A" stroke="{B}" stroke-width="3"/><circle cx="100" cy="100" r="44" fill="#1E2240" stroke="{B}" stroke-width="3"/><circle cx="100" cy="100" r="12" fill="{Y}" stroke="{B}" stroke-width="2"/><path d="M100 36v20" stroke="#fff" stroke-width="7"/>'
        elif key == "kojigen":
            o += f'<circle cx="100" cy="100" r="64" fill="#EDE6F6" stroke="{B}" stroke-width="3"/>' + "".join(f'<rect x="{60+i*10}" y="{60+i*10}" width="{80-i*20}" height="{80-i*20}" fill="none" stroke="#9B6FC4" stroke-width="3" transform="rotate({i*15} 100 100)"/>' for i in range(3)) + illus.star(100, 100, 9, Y, 2)
        elif key == "kobudo":
            o += f'<circle cx="100" cy="100" r="64" fill="#E3E7F3" stroke="{B}" stroke-width="3"/><path d="M58 142L142 58" stroke="{B}" stroke-width="7" stroke-linecap="round"/><path d="M58 142L142 58" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><path d="M72 112l16 16" stroke="{B}" stroke-width="6" stroke-linecap="round"/><path d="M60 64h80M66 74h68" stroke="#E5502E" stroke-width="6" stroke-linecap="round"/>'
        elif key == "naiko":
            o += f'<circle cx="100" cy="100" r="64" fill="#fff" stroke="{B}" stroke-width="3"/><path d="M100 36a32 32 0 0 1 0 64a32 32 0 0 0 0 64a64 64 0 0 1 0-128Z" fill="#2A2321"/><circle cx="100" cy="68" r="9" fill="#fff"/><circle cx="100" cy="132" r="9" fill="#2A2321" stroke="{B}" stroke-width="2"/>'
        elif key == "shugyo":
            o += f'<path d="M30 160l50-96 26 40 18-26 46 82Z" fill="#7FA05B" stroke="{B}" stroke-width="3" stroke-linejoin="round"/><path d="M120 78v74" stroke="#BFD8EE" stroke-width="10" stroke-linecap="round"/><circle cx="62" cy="52" r="14" fill="{Y}" stroke="{B}" stroke-width="2.4"/>'
        elif key == "budoshin":
            o += f'<circle cx="100" cy="100" r="64" fill="#EDEAE6" stroke="{B}" stroke-width="3"/><path d="M70 120q30-70 60-50" fill="none" stroke="{B}" stroke-width="9" stroke-linecap="round"/><circle cx="100" cy="100" r="40" fill="none" stroke="{B}" stroke-width="5" stroke-dasharray="210 60"/>'
        elif key == "quiz":
            o += f'<circle cx="100" cy="100" r="66" fill="#33305A" stroke="{B}" stroke-width="3"/><rect x="58" y="58" width="84" height="74" rx="18" fill="#fff" stroke="{B}" stroke-width="3"/><text x="100" y="114" text-anchor="middle" font-size="52" font-weight="900" fill="#E5502E">?</text>' + illus.star(150, 56, 9, Y, 2) + illus.star(48, 140, 7, Y, 2)
        elif key == "kyoha":
            o += f'<circle cx="100" cy="100" r="64" fill="#FBE6DF" stroke="{B}" stroke-width="3"/><circle cx="100" cy="74" r="18" fill="{Y}" stroke="{B}" stroke-width="2.4"/><path d="M52 104h96M60 116h80M70 116v48M130 116v48" stroke="#E5502E" stroke-width="9" stroke-linecap="round"/><path d="M52 104h96" stroke="{B}" stroke-width="2"/>'
        elif key == "yogen":
            # 航空便の封筒に、時計の切手と消印
            o += f'<g transform="rotate(-6 100 100)"><rect x="24" y="48" width="152" height="106" rx="8" fill="#FFFDF6" stroke="{B}" stroke-width="3"/>' + "".join(f'<path d="M{30 + i * 18} 50h9l-6 9h-9ZM{36 + i * 18} 143h9l-6 9h-9Z" fill="{"#E5502E" if i % 2 else "#3C64C8"}"/>' for i in range(8))
            o += f'<rect x="118" y="66" width="44" height="50" fill="#5B5FA8" stroke="#fff" stroke-width="5"/><rect x="115.500" y="63.500" width="49" height="55" fill="none" stroke="{B}" stroke-width="2" stroke-dasharray="4 3"/><circle cx="140" cy="91" r="13" fill="{Y}" stroke="{B}" stroke-width="2.4"/><path d="M140 82v9l6 4" fill="none" stroke="#E5502E" stroke-width="2.6" stroke-linecap="round"/>'
            o += '<g fill="none" stroke="#2F6B3A" stroke-width="3"><circle cx="84" cy="90" r="21"/><circle cx="84" cy="90" r="12"/><path d="M106 80q6-5 12 0t12 0t12 0M107 90q6-5 12 0t12 0t12 0M106 100q6-5 12 0t12 0t12 0" stroke-linecap="round"/></g>' + f'<path d="M40 126h62M40 136h42" stroke="{B}" stroke-width="3" stroke-linecap="round"/></g>'
        elif key == "koshiden":
            o += f'<rect x="46" y="40" width="108" height="120" rx="12" fill="#F4EAD5" stroke="{B}" stroke-width="3"/><path d="M66 70h68M66 88h52" stroke="{B}" stroke-width="3" stroke-linecap="round"/><path d="M64 126H136" stroke="{B}" stroke-width="2" stroke-dasharray="4 5"/><circle cx="64" cy="126" r="8" fill="#fff" stroke="{B}" stroke-width="2.4"/><circle cx="136" cy="126" r="8" fill="#E5502E" stroke="{B}" stroke-width="2.4"/>'
        elif key == "jindai":
            # 夜の石碑に、阿比留文字の「か」「み」
            o += f'<circle cx="100" cy="98" r="72" fill="#17212E" stroke="{B}" stroke-width="3"/><circle cx="100" cy="100" r="54" fill="#F0B75A" opacity=".32"/><circle cx="146" cy="62" r="9" fill="#E4E6DF"/>'
            o += f'<path d="M66 162V62Q66 38 92 36L112 38Q134 42 134 66V162Z" fill="#B3A78E" stroke="{B}" stroke-width="3" stroke-linejoin="round"/><path d="M48 162H152" stroke="{B}" stroke-width="3" stroke-linecap="round"/>'
            o += '<g fill="none" stroke="#231A12" stroke-linecap="round" stroke-linejoin="round"><path transform="translate(100 72) scale(0.5)" stroke-width="8" d="M-40 -24L-8 -24L-8 28M12 -28L12 28M12 -2L36 -2"/><path transform="translate(100 116) scale(0.5)" stroke-width="8" d="M-38 -24L-10 -24L-10 24L-38 24L-38 -24ZM22 -28L22 28"/></g>'
        elif key == "ryutai":
            # 掛け軸に、龍体文字の「り」「う」
            o += f'<path d="M74 34L100 18L126 34" fill="none" stroke="{B}" stroke-width="3" stroke-linejoin="round"/><path d="M52 34h96v132H52Z" fill="#1F3A5A" stroke="{B}" stroke-width="3"/><path d="M64 52h72v94H64Z" fill="#F5EFDF" stroke="#C9A24A" stroke-width="3"/><path d="M44 166H156" stroke="{B}" stroke-width="9" stroke-linecap="round"/>'
            o += '<g fill="none" stroke="#1C1A1D" stroke-linecap="round" stroke-linejoin="round"><path transform="translate(100 84) scale(0.62)" stroke-width="7" d="M-42 -10L40 -10M-34 -20L-26 -30C-25 -29 -20.7 -26.7 -20 -24C-19.3 -21.3 -21.7 -15.7 -22 -14M-10 -20L-2 -30C-1 -29 3.3 -26.7 4 -24C4.7 -21.3 2.3 -15.7 2 -14M-24 -10L-32 2L-10 2L-12 14M-22 6L-22 26M-42 26L-2 26M28 -32C27.7 -26.7 29 -9.7 26 0C23 9.7 12.7 21.7 10 26M17 -5C18.7 -5 20.8 -4.2 22 -3C23.2 -1.8 24 0.3 24 2C24 3.7 23.2 5.8 22 7C20.8 8.2 18.7 9 17 9C15.3 9 13.2 8.2 12 7C10.8 5.8 10 3.7 10 2C10 0.3 10.8 -1.8 12 -3C13.2 -4.2 15.3 -5 17 -5ZM40 -18L40 0"/><path transform="translate(100 122) scale(0.62)" stroke-width="7" d="M-36 -20L14 -20M-33 -20C-34.3 -17.2 -40.7 -8.5 -41 -3C-41.3 2.5 -37.8 9.5 -35 13C-32.2 16.5 -25.8 17.2 -24 18M-16 -7C-14.3 -7 -12.2 -6.2 -11 -5C-9.8 -3.8 -9 -1.7 -9 0C-9 1.7 -9.8 3.8 -11 5C-12.2 6.2 -14.3 7 -16 7C-17.7 7 -19.8 6.2 -21 5C-22.2 3.8 -23 1.7 -23 0C-23 -1.7 -22.2 -3.8 -21 -5C-19.8 -6.2 -17.7 -7 -16 -7ZM14 -20L14 20M14 2L26 2M26 20C26 14.3 25.3 -7.5 26 -14C26.7 -20.5 27.3 -18 30 -19C32.7 -20 40 -19.8 42 -20"/></g><rect x="121" y="134" width="9" height="9" fill="#E5502E"/>'
        elif key == "hotsuma":
            # 織りかけの布に、ヲシテの三つのわく
            o += f'<path d="M46 40h108v110H46Z" fill="#F4EAD4" stroke="{B}" stroke-width="3"/>' + "".join(f'<path d="M{54 + i * 10.2:.1f} 151v24" stroke="{B}" stroke-width="2.4" stroke-linecap="round"/>' for i in range(10))
            for y, c in ((48, "#D3402A"), (134, "#1D453A")):
                o += "".join(f'<path d="M{50 + i * 10} {y + 9}l5-9h5l-5 9Z" fill="{c}"/>' for i in range(10))
            o += f'<circle cx="66" cy="96" r="11.5" fill="none" stroke="#2F86B5" stroke-width="5"/><circle cx="66" cy="96" r="3" fill="{B}"/><path d="M100 83l12.5 23h-25Z" fill="none" stroke="#D3402A" stroke-width="5" stroke-linejoin="round"/><path d="M100 79v33" stroke="{B}" stroke-width="5"/><path d="M123 85h22v22h-22Z" fill="none" stroke="#B97A12" stroke-width="5"/><path d="M119 96h30M134 81v30" stroke="{B}" stroke-width="5"/>'
            o += f'<path d="M34 162q30-16 60 0q-30 16-60 0Z" fill="{Y}" stroke="{B}" stroke-width="3"/><path d="M54 162h20" stroke="#D3402A" stroke-width="5" stroke-linecap="round"/>'
        elif key == "katakamuna":
            # 中心の図(ヤタノカガミ)と、まわりをめぐる文字
            o += f'<circle cx="100" cy="100" r="70" fill="#1E2747" stroke="{B}" stroke-width="3"/><circle cx="100" cy="100" r="40" fill="none" stroke="#F6EEDD" stroke-width="3.4"/><path d="M60 100h80M100 60v80" stroke="#F6EEDD" stroke-width="3.4"/>'
            for i in range(8):
                a = i * math.pi / 4
                o += f'<circle cx="{100 + 40 * math.cos(a):.1f}" cy="{100 + 40 * math.sin(a):.1f}" r="8.5" fill="#1E2747" stroke="{Y if i % 2 else "#FF7A5C"}" stroke-width="3.4"/>'
        elif key == "shisoka":
            o += f'<path d="M60 64L140 64L100 140Z" fill="none" stroke="{B}" stroke-width="2.4"/><circle cx="60" cy="64" r="22" fill="#D3E6D0" stroke="{B}" stroke-width="3"/><circle cx="140" cy="64" r="22" fill="#E3D8F3" stroke="{B}" stroke-width="3"/><circle cx="100" cy="140" r="22" fill="{Y}" stroke="{B}" stroke-width="3"/>'
        elif key == "chakra":
            cols = ["#E5502E", "#E87950", "#F5D66D", "#78966B", "#3C64C8", "#5B5690", "#9B6FC4"]
            o += f'<path d="M100 24v152" stroke="{B}" stroke-width="2" stroke-dasharray="3 6"/>'
            for i, c in enumerate(cols):
                o += f'<circle cx="100" cy="{170 - i * 23}" r="{10 if i != 3 else 13}" fill="{c}" stroke="{B}" stroke-width="2.6"/>'
        elif key == "shodo":
            o += f'<rect x="54" y="30" width="92" height="140" rx="4" fill="#FFFDF6" stroke="{B}" stroke-width="3"/><text x="100" y="94" text-anchor="middle" font-size="46" font-weight="900" fill="{B}" font-family="serif">書</text><text x="100" y="146" text-anchor="middle" font-size="46" font-weight="900" fill="{B}" font-family="serif">道</text><rect x="126" y="150" width="14" height="14" fill="{R}"/>'
            o += f'<path d="M150 40l16-22" stroke="#C08A5A" stroke-width="7" stroke-linecap="round"/><path d="M146 46l6-8 6 4-4 10Z" fill="{B}"/>'
        elif key == "kodo":
            o += f'<path d="M52 118h96c0 34-22 50-48 50s-48-16-48-50Z" fill="#5B5690" stroke="{B}" stroke-width="3.5"/><ellipse cx="100" cy="118" rx="48" ry="9" fill="#E6E0D8" stroke="{B}" stroke-width="3"/>'
            o += f'<path d="M102 108c-14-14 14-20 0-36s14-20 0-36" fill="none" stroke="#9AA0B8" stroke-width="5" stroke-linecap="round"/>' + illus.star(54, 52, 8, Y, 2.2)
        elif key == "sado":
            o += f'<path d="M48 96h104c0 44-22 70-52 70s-52-26-52-70Z" fill="#33305A" stroke="{B}" stroke-width="3.5"/><ellipse cx="100" cy="96" rx="52" ry="13" fill="#78966B" stroke="{B}" stroke-width="3.5"/><ellipse cx="100" cy="96" rx="38" ry="8" fill="#9BC27A"/>'
            o += f'<path d="M98 80c-10-12 10-18 0-30" fill="none" stroke="#C9C2BA" stroke-width="4" stroke-linecap="round"/><circle cx="150" cy="44" r="10" fill="{R}" stroke="{B}" stroke-width="3"/>'
        elif key == "sukuyo":
            o += f'<path d="M118 46a46 46 0 1 0 30 84 38 38 0 1 1-30-84Z" fill="{Y}" stroke="{B}" stroke-width="3"/>'
            for i in range(27):
                a = 2 * math.pi * i / 27
                o += f'<circle cx="{100 + 80 * math.cos(a):.1f}" cy="{100 + 80 * math.sin(a):.1f}" r="{4 if i % 3 else 6}" fill="{Y}" stroke="{B}" stroke-width="1.6"/>'
        elif key == "eki":
            for i, y in enumerate([1, 0, 1, 1, 0, 1]):
                yy = 150 - i * 20
                o += (f'<rect x="56" y="{yy}" width="88" height="12" rx="4" fill="{B}"/>' if y else f'<rect x="56" y="{yy}" width="38" height="12" rx="4" fill="{B}"/><rect x="106" y="{yy}" width="38" height="12" rx="4" fill="{B}"/>')
            o += f'<circle cx="150" cy="44" r="14" fill="#EBC46A" stroke="{B}" stroke-width="3"/><rect x="145" y="39" width="10" height="10" fill="none" stroke="{B}" stroke-width="2"/>'
        elif key == "omamori":
            o += f'<path d="M100 28c-9 0-9 14 0 14s9-14 0-14Z" fill="none" stroke="{R}" stroke-width="4"/><path d="M62 62l38-18 38 18v96a10 10 0 0 1-10 10H72a10 10 0 0 1-10-10Z" fill="{illus.P}" stroke="{B}" stroke-width="3.5" stroke-linejoin="round"/>'
            o += f'<rect x="80" y="84" width="40" height="64" rx="4" fill="#FFFDF6" stroke="{B}" stroke-width="3"/><text x="100" y="128" text-anchor="middle" font-size="30" font-weight="900" fill="{R}" font-family="serif">守</text>'
        elif key == "inyou":
            o += f'<circle cx="100" cy="100" r="62" fill="#33305A"/><path d="M100 38A62 62 0 0 1 100 162A31 31 0 0 1 100 100A31 31 0 0 0 100 38Z" fill="#FFFDF6"/>'
            o += f'<circle cx="100" cy="131" r="9" fill="#33305A"/><circle cx="100" cy="69" r="9" fill="#FFFDF6"/><circle cx="100" cy="100" r="62" fill="none" stroke="{B}" stroke-width="4"/>'
            o += illus.star(40, 40, 8, Y, 2.2) + illus.star(164, 160, 7, Y, 2.2)
        elif key == "butsu":
            o += f'<circle cx="100" cy="88" r="56" fill="{Y}" stroke="{B}" stroke-width="3"/><path d="M58 178c0-40 18-62 42-62s42 22 42 62Z" fill="#E9A46A" stroke="{B}" stroke-width="3" stroke-linejoin="round"/>'
            o += f'<circle cx="100" cy="64" r="11" fill="#5B4636" stroke="{B}" stroke-width="3"/><circle cx="100" cy="88" r="25" fill="#F4E3C8" stroke="{B}" stroke-width="3"/><path d="M76 82c0-20 48-20 48 0" fill="#5B4636" stroke="{B}" stroke-width="2.5"/>'
            o += f'<path d="M88 92q4 3 8 0M104 92q4 3 8 0M95 103q5 3 10 0" fill="none" stroke="{B}" stroke-width="2.5" stroke-linecap="round"/><circle cx="100" cy="80" r="2" fill="{B}"/>'
        elif key == "zen":
            o += f'<path d="M104 40C60 36 34 74 38 112s44 60 78 54 52-40 46-72c-4-22-18-38-40-46" fill="none" stroke="{B}" stroke-width="12" stroke-linecap="round"/>'
            o += f'<text x="100" y="114" text-anchor="middle" font-size="40" font-weight="900" fill="{B}" font-family="serif">禅</text><circle cx="152" cy="156" r="8" fill="{R}"/>'
        elif key == "gogyo":
            cols = [("木", "#C9DCB4"), ("火", "#F8C4A8"), ("土", "#F4EBD5"), ("金", "#EEF0F4"), ("水", "#CFE1F5")]
            for i, (t, c) in enumerate(cols):
                a = -math.pi / 2 + i * 2 * math.pi / 5
                x, y = 100 + 54 * math.cos(a), 104 + 54 * math.sin(a)
                o += f'<circle cx="{x:.1f}" cy="{y:.1f}" r="22" fill="{c}" stroke="{B}" stroke-width="3"/><text x="{x:.1f}" y="{y + 7:.1f}" text-anchor="middle" font-size="20" font-weight="900" fill="{B}" font-family="serif">{t}</text>'
        elif key == "kami":
            o += f'<circle cx="100" cy="74" r="30" fill="{Y}" stroke="{B}" stroke-width="3"/><path d="M100 30v-10M100 128v10M56 74h-10M154 74h10M70 44l-7-7M130 44l7-7" stroke="{B}" stroke-width="3" stroke-linecap="round"/>'
            o += f'<path d="M40 112Q100 102 160 112L157 122Q100 113 43 122Z" fill="{R}" stroke="{B}" stroke-width="3" stroke-linejoin="round"/><rect x="58" y="130" width="84" height="9" fill="{R}" stroke="{B}" stroke-width="3"/><rect x="66" y="120" width="11" height="56" fill="{R}" stroke="{B}" stroke-width="3"/><rect x="123" y="120" width="11" height="56" fill="{R}" stroke="{B}" stroke-width="3"/>'
        elif key == "roushi":
            o += f'<path d="M30 128l40-56 24 32 18-22 58 46Z" fill="{illus.G}" stroke="{B}" stroke-width="3" stroke-linejoin="round"/><circle cx="146" cy="56" r="16" fill="{Y}" stroke="{B}" stroke-width="3"/>'
            o += f'<path d="M26 152q14-10 28 0t28 0 28 0 28 0 28 0 28 0" fill="none" stroke="{illus.BLUE}" stroke-width="5" stroke-linecap="round"/>'
            o += f'<text x="100" y="186" text-anchor="middle" font-size="20" font-weight="900" fill="{B}" font-family="serif">上善若水</text>'
        elif key == "seasons":
            o += f'<path d="M36 150q64-24 128 0" fill="#C08A5A" stroke="{B}" stroke-width="3"/>'
            o += f'<path d="M100 148V96" stroke="{B}" stroke-width="3.5"/><path d="M100 104q-36-6-40-34 34 0 40 34Z" fill="{illus.G}" stroke="{B}" stroke-width="3" stroke-linejoin="round"/><path d="M100 96q30-4 34-28-30 0-34 28Z" fill="#9BC27A" stroke="{B}" stroke-width="3" stroke-linejoin="round"/>'
            o += f'<circle cx="150" cy="52" r="18" fill="{Y}" stroke="{B}" stroke-width="3"/>' + illus.star(48, 52, 8, illus.P, 2.2) + illus.star(160, 116, 6, "#fff", 2)
        elif key == "suuhi":
            o += f'<circle cx="100" cy="100" r="74" fill="#F6F3EE" stroke="{B}" stroke-width="3"/><circle cx="100" cy="100" r="40" fill="#fff" stroke="{B}" stroke-width="3"/>'
            for n in range(1, 10):
                a = -math.pi / 2 + (n - 1) * 2 * math.pi / 9
                x, y = 100 + 58 * math.cos(a), 100 + 58 * math.sin(a)
                f = {5: R, 3: illus.G, 2: illus.P}.get(n, "#fff")
                o += f'<circle cx="{x:.1f}" cy="{y:.1f}" r="10" fill="{f}" stroke="{B}" stroke-width="2.4"/>'
            o += f'<text x="100" y="118" text-anchor="middle" font-family="Shrikhand,Georgia,serif" font-size="48" fill="{R}">5</text>'
        else:  # oracle
            for (a, c) in [(-14, "#F5C2D6"), (0, "#C9DCB4"), (14, "#F8E27F")]:
                o += f'<g transform="rotate({a} 100 170)"><rect x="70" y="44" width="60" height="96" rx="9" fill="{c}" stroke="{B}" stroke-width="3"/></g>'
            o += illus.star(100, 90, 18, "#fff", 2.6) + illus.star(40, 60, 8, Y, 2.2) + illus.star(165, 150, 9, Y, 2.2)
        return f'<svg viewBox="0 0 200 200" aria-hidden="true">{o}</svg>'
    rnd = _r.Random(seed)
    hand = ("M70 182V120C58 112 46 98 40 84C36 74 46 68 54 76L70 94V44C70 34 84 34 84 44V86V30C84 20 98 20 98 30V86V34"
            "C98 24 112 24 112 34V90V46C112 37 126 37 126 46V122C126 152 116 170 110 182Z")
    o = (f'<path d="{illus.blob(100, 100, 86, rnd, .08, 10)}" fill="#fff" opacity=".55"/>'
         f'<path d="{hand}" fill="#F0CDB4" stroke="{illus.B}" stroke-width="3" stroke-linejoin="round"/>'
         f'<path d="M108 104C96 112 90 132 94 158M110 112C96 118 84 122 76 132M76 100C90 98 104 96 120 92" fill="none" stroke="{illus.RED}" stroke-width="3" stroke-linecap="round"/>')
    o += illus.star(150, 56, 10, illus.Y, 2.2) + illus.star(160, 120, 7, illus.C, 2)
    return f'<svg viewBox="0 0 200 200" aria-hidden="true">{o}</svg>'


def app_url(key, p=None):
    url = APPS[key]["url"]
    if key == "stone" and p and p.get("stones"):
        ids = [x for x in p["stones"] if x in STONE_IDS]
        if ids:
            url += "#b=" + ",".join(ids) + "&mm=8&w=15"
    return url


def app_box(key, p):
    a = APPS[key]
    lead = a["desc"]
    if key == "stone" and p.get("stones"):
        lead = "この記事に出てきた石を並べた状態で開きます。" + lead
    return (f'<aside class="appbox" style="--bg:{a["bg"]}"><div class="appbox-art">{app_art(key, p["slug"])}</div>'
            f'<div><p class="appbox-k">{a["en"]} <span>Myonの無料アプリ</span></p><p class="appbox-name">{esc(a["name"])}</p>'
            f'<p class="appbox-desc">{esc(lead)}</p><a class="btn" href="{esc(app_url(key, p))}">{esc(a["cta"])} <span aria-hidden="true">→</span></a></div></aside>')


def apps_for(p, raw):
    keys = p.get("apps")
    if keys is None:
        score = {k: sum(raw.count(w) for w in a["words"]) + (5 if k == "stone" and p.get("stones") else 0) for k, a in APPS.items()}
        keys = sorted([k for k in score if score[k] >= 2], key=lambda k: -score[k])[:2]
    return [k for k in keys if k in APPS]


def place_apps(body, p):
    keys = p.get("_apps") or []
    if not keys:
        return body
    boxes = "".join(app_box(k, p) for k in keys)
    k = body.rfind("<h2")
    return body[:k] + boxes + body[k:] if k > 0 else body + boxes


def pair_card(q, kind):
    """記事どうしの導線カード。kind: deep(親→子「もっと詳しく」) / back(子→親「元の記事」) / set(記事の最後の「セットで読む」)"""
    label = {"deep": ("Deep dive", "この話を、もっと詳しく"), "back": ("Main story", "この記事は、こちらの話の続きです"),
             "set": ("Read together", "あわせて読むと、もっとおもしろい")}[kind]
    return (f'<aside class="pair pair-{kind}"><a href="/posts/{esc(q["slug"])}/">'
            f'<span class="pair-img">{eyecatch(q, label=False)}</span><span class="pair-txt"><span class="pair-k"><span class="en">{label[0]}</span>{label[1]}</span>'
            f'<span class="pair-t">{esc(q["title"])}</span><span class="pair-d">{esc(q["description"])}</span>'
            f'<span class="pair-go">読む →</span></span></a></aside>')


def place_pairs(body, p):
    """親記事: 子記事の「もっと詳しく」を、まとめの前(なければ最後)に入れる。"""
    kids = p.get("_children") or []
    if not kids:
        return body
    boxes = "".join(pair_card(c, "deep") for c in kids)
    k = body.rfind("<h2")
    return body[:k] + boxes + body[k:] if k > 0 else body + boxes


def card(p, i=0, big=False):
    """Palette 風: ゆがんだ色の形の上に、引用符・タイトル・絵・日付。"""
    bg, q = BLOBS[i % len(BLOBS)], QUOTES[i % len(QUOTES)]
    key = p["category"]
    return (f'<article class="bc rv{" big" if big else ""}" style="--bg:{bg};--q:{q}">'
            f'<svg class="bc-blob" viewBox="0 0 300 400" preserveAspectRatio="none" aria-hidden="true"><path d="{illus.card_blob(p["slug"] + str(i))}"/></svg>'
            f'<div class="bc-in"><span class="bc-n" aria-hidden="true">{CATS[key][0]}</span>'
            f'<h3><a href="/posts/{esc(p["slug"])}/">{esc(p["title"])}</a></h3>'
            f'<p class="bc-desc">{esc(p["description"])}</p>'
            f'<a class="bc-img" href="/posts/{esc(p["slug"])}/" tabindex="-1" aria-hidden="true">{eyecatch(p)}</a>'
            f'<div class="bc-meta"><span class="dot" style="background:{CAT_DOT[key]}"></span>'
            f'<time datetime="{p["date"]}">{fmt_date(p["date"])}</time>'
            f'<span class="bc-min">{p["_min"]}分で読める</span></div></div></article>')


def follow_cta(where="post"):
    """新着通知への誘導。記事の最後・トップ・フッター手前で使う。"""
    from urllib.parse import quote
    feedly = "https://feedly.com/i/subscription/feed/" + quote(SITE["feed"], safe="")
    lead = ("この記事を楽しんでいただけたら、次の「ふしぎ」も届けさせてください。Myon は毎朝1本、宇宙や神話、こころの話を更新しています。"
            if where == "post" else
            "Myon は毎朝1本、宇宙や神話、こころのふしぎを更新しています。新しい記事が出たら、メールやRSSリーダーでお知らせします。")
    return f"""<aside class="follow {where}" aria-labelledby="fl-{where}">
  <svg class="follow-blob" viewBox="0 0 300 400" preserveAspectRatio="none" aria-hidden="true"><path d="{illus.card_blob('follow' + where, 300, 400)}"/></svg>
  <div class="follow-art" aria-hidden="true"><svg viewBox="0 0 160 160">{illus.motif('moon', 80, 84, 46, illus.C, __import__('random').Random(3))}</svg></div>
  <div class="follow-body">
    <p class="kicker">Newsletter</p>
    <h2 id="fl-{where}">新しい「ふしぎ」を、毎朝お届け。</h2>
    <p>{lead}</p>
    <form class="follow-form" action="{SITE['mail_action']}" method="post" target="_blank">
      <label class="vh" for="fm-{where}">メールアドレス</label>
      <input id="fm-{where}" type="email" name="email" placeholder="メールアドレス" required autocomplete="email">
      <button type="submit" class="btn">無料で受け取る</button>
    </form>
    <p class="follow-alt">登録は無料、いつでも解除できます。<a href="{feedly}" rel="noopener" target="_blank">Feedlyで購読</a>・<a href="/follow/">そのほかの受け取り方</a></p>
  </div>
</aside>"""


import hashlib as _hl
CSS_V = _hl.md5(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "assets", "style.css"), "rb").read()).hexdigest()[:8]   # CSS を変えたらブラウザに新しいものを読ませる
FLOW_V = _hl.md5(b"".join(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "assets", f), "rb").read() for f in ("flow.js", "flow.css"))).hexdigest()[:8]
FLOW_CSS = f'<link rel="stylesheet" href="/assets/flow.css?v={FLOW_V}">'   # 本体・Natural・Travel 共通の流れる動き
FLOW_JS = f'<script src="/assets/flow.js?v={FLOW_V}"></script>'


def header(reading=False):
    cats = "".join(f'<a href="/category/{k}/"><span class="dot" style="background:{CAT_DOT[k]}"></span>{v[1]}</a>' for k, v in CATS.items())
    return f"""<header class="site"><div class="in">
  <a class="logo" href="/" aria-label="{esc(SITE['name'])} トップへ"><span class="logo-en">{SITE['logo']}</span><span class="logo-ja">ミュオン</span></a>
  <nav class="gnav" aria-label="メイン"><a href="/#categories">カテゴリー</a><a href="/#feature">特集</a><a href="/#latest">新着</a><a href="/apps/">アプリ</a><a href="/natural/">Natural</a><a href="/travel/">Travel</a><a href="/about/">Myonについて</a></nav>
  <a class="nav-follow" href="/follow/">通知を受け取る</a>
  <button type="button" class="menu-btn" aria-expanded="false" aria-controls="menu"><span class="menu-ico" aria-hidden="true"><i></i><i></i></span><span class="menu-t">Menu</span></button>
</div>{'<div class="rp" aria-hidden="true"><span></span></div>' if reading else ''}</header>
<div class="menu" id="menu" role="dialog" aria-modal="true" aria-label="メニュー" hidden>
  <svg class="menu-bg" viewBox="0 0 400 800" preserveAspectRatio="none" aria-hidden="true"><path d="{illus.card_blob('menu', 400, 800)}" fill="#F8E27F"/></svg>
  <div class="menu-in">
    <nav aria-label="メニュー" class="menu-main"><a href="/"><span class="en">Home</span>トップ</a><a href="/#latest"><span class="en">Stories</span>新着記事</a><a href="/#feature"><span class="en">Feature</span>特集</a><a href="/apps/"><span class="en">Apps</span>{len(APPS)}の無料アプリ</a><a href="/natural/"><span class="en">Natural</span>ナチュラル・オーガニック</a><a href="/travel/"><span class="en">Travel</span>聖地をめぐる旅</a><a href="/about/"><span class="en">About</span>Myonについて</a></nav>
    <p class="menu-k">Categories</p>
    <nav aria-label="カテゴリー" class="menu-cats">{cats}</nav>
    <a class="btn menu-follow" href="/follow/">新着を受け取る <span aria-hidden="true">→</span></a>
  </div>
</div>"""


def footer():
    cats = "".join(f'<li><a href="/category/{k}/"><span class="dot" style="background:{CAT_DOT[k]}"></span>{v[1]}</a></li>' for k, v in CATS.items())
    apps = "".join(f'<li><a href="{esc(APPS[k]["url"])}">{esc(APPS[k]["name"])}</a></li>' for k in FOOT_APPS)
    genres = "".join(f'<a href="/apps/#{cat_id(en)}">{esc(ja)}</a>' for en, ja, sub, keys in APP_CATS)
    sns = ""
    if SITE["sns"]:
        sns = '<div class="f-col"><h2>Follow</h2><ul>' + "".join(
            f'<li><a href="{esc(u)}" rel="noopener" target="_blank">{esc(n)}</a></li>' for n, u in SITE["sns"]) + "</ul></div>"
    word = "".join(f'<span style="--i:{i}">{ch}</span>' for i, ch in enumerate(SITE["logo"]))
    return f"""<footer class="site">
<svg class="f-ribbon" viewBox="0 0 1200 90" preserveAspectRatio="none" aria-hidden="true">{illus.ribbon("M-20 60C200 10 380 90 600 45S1000 0 1220 50", 26, illus.P, "#F3C9DA")}{illus.ribbon("M-20 80C240 40 420 100 640 70S1020 30 1220 75", 18, illus.Y, illus.C)}</svg>
<div class="f-body"><div class="in">
  <div class="f-grid">
    <div class="f-col f-about">
      <p class="f-motto">{esc(SITE['motto'])}</p>
      <p>{esc(SITE['tagline'])}<br>宇宙や神話、こころのふしぎを、毎日ひとつずつお届けする読みものです。</p>
      <p class="small">占いやスピリチュアルの話題は、楽しみ方のひとつとしてお読みください。体や心の不調、お金の判断は専門家にご相談ください。</p>
    </div>
    <div class="f-col"><h2>Categories</h2><ul>{cats}</ul></div>
    <div class="f-col"><h2>Apps <b>{len(APPS)}</b></h2><ul>{apps}<li><a class="f-more" href="/apps/">すべてのアプリ →</a></li></ul></div>
    {sns}
    <div class="f-col"><h2>Info</h2><ul><li><a href="/natural/">Myon Natural(ナチュラル・オーガニック)</a></li><li><a href="/travel/">Myon Travel(聖地をめぐる旅)</a></li><li><a href="/follow/">新着記事を受け取る</a></li><li><a href="/about/">Myonについて</a></li><li><a href="/privacy/">プライバシーポリシー</a></li><li><a href="/feed.xml">RSS</a></li></ul></div>
  </div>
  <nav class="f-genres" aria-label="アプリのジャンル"><span>アプリのジャンル</span>{genres}</nav>
  <a class="f-word" href="/" aria-label="{esc(SITE['name'])} トップへ">{word}</a>
  <p class="copy">&copy; {datetime.now(JST).year} {esc(SITE['name'])} — stay curious.</p>
</div></div>
</footer>"""


SCRIPT = """<script>
{const D=document,de=D.documentElement;de.classList.add('js');
const rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
/* 出現: 画面に入る少し手前で動きはじめる。最初から見えているものは動かさない */
const els=D.querySelectorAll('.rv,.sec-h');els.forEach(e=>{if(e.getBoundingClientRect().top<innerHeight*.98)e.classList.add('shown','now')});
if('IntersectionObserver' in window){const io=new IntersectionObserver(es=>{for(const e of es){if(e.isIntersecting){e.target.classList.add('shown');io.unobserve(e.target)}}},{rootMargin:'0px 0px 12% 0px'});els.forEach(e=>io.observe(e))}else els.forEach(e=>e.classList.add('shown'));
const pk=D.getElementById('pick');if(pk)D.querySelectorAll('.pick-nav button').forEach(b=>b.onclick=()=>pk.scrollBy({left:+b.dataset.d*(pk.clientWidth*.8),behavior:'smooth'}));
/* ヘッダーと読んだ位置 */
const h=D.querySelector('header.site'),rp=D.querySelector('.rp'),art=D.querySelector('.post .body');
const rail=D.querySelector('.toc-rail'),tocIn=D.querySelector('.toc'),hs=[...D.querySelectorAll('.body h2[id]')],rl=rail?[...rail.querySelectorAll('a')]:[];
function onScroll(){const y=scrollY;h.classList.toggle('scrolled',y>8);
 if(rp&&art){const r=art.getBoundingClientRect(),t=r.top+y-innerHeight*.3,p=Math.min(1,Math.max(0,(y-t+innerHeight*.3)/(r.height)));rp.style.setProperty('--p',p.toFixed(4))}
 if(rail&&tocIn){const tb=tocIn.getBoundingClientRect().bottom,ab=art.getBoundingClientRect().bottom;rail.classList.toggle('on',tb<0&&ab>innerHeight*.5);
  let k=-1;hs.forEach((x,i)=>{if(x.getBoundingClientRect().top<innerHeight*.35)k=i});rl.forEach((a,i)=>a.classList.toggle('cur',i===k))}}
addEventListener('scroll',onScroll,{passive:true});onScroll();
/* スマホのメニュー: ボタンの丸から液体のようにひらく(assets/flow.js) */
const mb=D.querySelector('.menu-btn'),mn=D.getElementById('menu');
const fm=mb&&window.FlowMenu?FlowMenu(mb,mn,{items:'.menu-main a,.menu-k,.menu-cats a,.menu-follow',
 show(){mn.classList.remove('closing');mn.hidden=false;de.classList.add('menu-open')},
 closing(){mn.classList.add('closing');de.classList.remove('menu-open')},
 hide(){mn.hidden=true;mn.classList.remove('closing')}}):null;
function menu(open,kb){if(fm)fm.set(open);else{mb.setAttribute('aria-expanded',open);mn.hidden=!open;de.classList.toggle('menu-open',open)}if(open&&kb)mn.querySelector('a').focus();else if(!open&&kb)mb.focus()}
if(mb){mb.onclick=e=>menu(mb.getAttribute('aria-expanded')!=='true',e.detail===0);mn.addEventListener('click',e=>{if(e.target.closest('a')||e.target===mn)menu(false)});
 D.addEventListener('keydown',e=>{if(e.key==='Escape'&&mb.getAttribute('aria-expanded')==='true')menu(false,true)});addEventListener('resize',()=>{if(innerWidth>860&&!mn.hidden)menu(false)})}
/* 流れる帯: スクロールの速さと向きで、流れが速くなる */
const tk=D.querySelector('.ticker-in');if(tk&&tk.getAnimations&&!rm){const an=tk.getAnimations()[0];let ly=scrollY,v=1;
 addEventListener('scroll',()=>{const d=scrollY-ly;ly=scrollY;v=Math.max(-5,Math.min(5,d/6))||v},{passive:true});
 (function loop(){if(an){const tgt=Math.abs(v)<1?Math.sign(v||1):v;an.playbackRate+=(tgt-an.playbackRate)*.08;v*=.93;if(Math.abs(v)<1)v=Math.sign(v||1)}requestAnimationFrame(loop)})()}
/* トップ: 目が指先を追い、リボンがゆれる */
const ha=D.querySelector('.hero-art svg');if(ha&&!rm){const pu=ha.querySelector('.hero-eye .pupil'),fl=ha.querySelector('.flow');
 addEventListener('pointermove',e=>{const r=ha.getBoundingClientRect(),ex=r.left+r.width*.458,ey=r.top+r.height*.5,dx=e.clientX-ex,dy=e.clientY-ey,d=Math.hypot(dx,dy)||1,m=Math.min(1,d/300);
  if(pu)pu.style.transform=`translate(${dx/d*11*m}px,${dy/d*7*m}px)`;if(fl)fl.style.translate=`${(e.clientX/innerWidth-.5)*-14}px ${(e.clientY/innerHeight-.5)*-10}px`},{passive:true})}
/* 今日の月(月齢は、平均の朔望月で計算したおおよその値) */
const mo=D.querySelector('[data-moon]');if(mo){const S=29.530588853,age=(((Date.now()-Date.UTC(2000,0,6,18,14))/864e5)%S+S)%S,p=age/S,r=20,k=Math.cos(2*Math.PI*p),rx=Math.min(Math.abs(k),.62)*r;
 const wax=p<.5,d=wax?`M24 4A${r} ${r} 0 0 1 24 44A${rx} ${r} 0 0 ${p<.25?0:1} 24 4Z`:`M24 4A${r} ${r} 0 0 0 24 44A${rx} ${r} 0 0 ${p>.75?1:0} 24 4Z`;
 const N=[[1.8,'新月'],[5.5,'三日月'],[9.2,'上弦の月'],[12.9,'十三夜'],[16.6,'満月'],[20.3,'寝待月'],[24,'下弦の月'],[27.7,'有明の月'],[31,'新月']].find(x=>age<x[0])[1];
 mo.querySelector('.lit').setAttribute('d',d);mo.querySelector('.mo-age').textContent='月齢 '+age.toFixed(1);mo.querySelector('.mo-name').textContent=N+'のころ'}
}
</script>"""


def page(title, body, desc="", path="/", og_type="website", extra_head="", reading=False):
    full = f"{title}｜{SITE['name']}" if title != SITE["name"] else f"{SITE['name']}｜{SITE['catch']}"
    url = SITE["url"] + path
    d = desc or SITE["tagline"]
    return f"""<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{esc(full)}</title>
<meta name="description" content="{esc(d)}">
<meta name="google-site-verification" content="je_pc231iBQYWUbg4uSlQ4kXUlQir4-WV-FEVbzVlks">
{ads_tag()}<link rel="canonical" href="{esc(url)}">
<meta property="og:title" content="{esc(full)}">
<meta property="og:description" content="{esc(d)}">
<meta property="og:type" content="{og_type}">
<meta property="og:url" content="{esc(url)}">
<meta property="og:site_name" content="{esc(SITE['name'])}">
<meta name="twitter:card" content="summary">
<meta name="theme-color" content="#ffffff">
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="icon" href="/img/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="alternate" type="application/rss+xml" title="{esc(SITE['name'])}" href="/feed.xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="preload" as="style" href="https://fonts.googleapis.com/css2?family=Shrikhand&family=Zen+Kaku+Gothic+New:wght@700;900&display=swap" onload="this.onload=null;this.rel='stylesheet'">
<noscript><link href="https://fonts.googleapis.com/css2?family=Shrikhand&family=Zen+Kaku+Gothic+New:wght@700;900&display=swap" rel="stylesheet"></noscript>
<link rel="stylesheet" href="/assets/style.css?v={CSS_V}">
{FLOW_CSS}
{extra_head}</head>
<body>
<a class="skip" href="#main">本文へ移動</a>
{header(reading)}
<main id="main">
{body}
</main>
{footer()}
{FLOW_JS}
{SCRIPT}
</body>
</html>
"""


def ads_tag():
    """AdSense の自動広告タグ(1ページに1回だけ)。手置きの広告枠は使わない。"""
    if not SITE.get("adsense"):
        return ""
    return (f'<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client={SITE["adsense"]}" '
            'crossorigin="anonymous"></script>\n'
            # 自動広告が段組み(grid / flex)の中に入っても、列が広がって隣の写真や表がはみ出さないようにする(広告の幅を列の幅の計算に入れない)
            '<style>ins.adsbygoogle{contain:inline-size;max-width:100%!important}</style>\n')


def add_ads(dirs):
    """Natural・Travel のページにも自動広告タグを入れる(見た目は natural.py / travel.py が別に作るので、書き出したあとで足す)。"""
    tag = ads_tag()
    if not tag:
        return
    for d in dirs:
        for dp, _, fs in os.walk(os.path.join(ROOT, d)):
            for f in fs:
                if not f.endswith(".html"):
                    continue
                fp = os.path.join(dp, f)
                t = open(fp, encoding="utf-8").read()
                if "adsbygoogle.js" in t or "</head>" not in t:
                    continue
                t = t.replace("</head>", tag + "</head>", 1)
                open(fp, "w", encoding="utf-8").write(t)


def add_flow(dirs):
    """Natural・Travel のページにも共通の流れる動き(flow.css / flow.js)を入れる。
    それぞれの見た目(natural.py / travel.py)は別に作り直されることがあるので、書き出したあとで足す。"""
    for d in dirs:
        for dp, _, fs in os.walk(os.path.join(ROOT, d)):
            for f in fs:
                if not f.endswith(".html"):
                    continue
                fp = os.path.join(dp, f)
                t = open(fp, encoding="utf-8").read()
                if "/assets/flow.js" in t or "</head>" not in t or "</body>" not in t:
                    continue
                t = t.replace("</head>", FLOW_CSS + "\n</head>", 1)
                k = t.rfind("</body>")
                t = t[:k] + FLOW_JS + "\n" + t[k:]
                open(fp, "w", encoding="utf-8").write(t)


def write(path, text):
    full = os.path.join(ROOT, path.strip("/"), "index.html")
    os.makedirs(os.path.dirname(full), exist_ok=True)
    open(full, "w", encoding="utf-8").write(text)


def write_file(rel, text):
    full = os.path.join(ROOT, rel)
    os.makedirs(os.path.dirname(full), exist_ok=True)
    open(full, "w", encoding="utf-8").write(text)


def yt_embed(vid):
    vid = re.sub(r"[^A-Za-z0-9_-]", "", vid)
    return (f'<div class="yt"><iframe src="https://www.youtube-nocookie.com/embed/{vid}" title="YouTube動画" loading="lazy" '
            f'allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>')


def grid(posts, start=0, first_big=False):
    return '<div class="grid">' + "".join(card(p, start + i, big=(first_big and i == 0)) for i, p in enumerate(posts)) + "</div>"


def pickup(posts):
    """横にスクロールする注目記事の列。"""
    return ('<div class="pick-wrap"><div class="pick" id="pick">' + "".join(card(p, i) for i, p in enumerate(posts)) + '</div>'
            '<div class="pick-nav"><button type="button" data-d="-1" aria-label="前へ">←</button><button type="button" data-d="1" aria-label="次へ">→</button></div></div>')


# ---------- ページ ----------
PICK = 6


def app_cards(keys):
    return "".join(
        f'<a class="app-card rv" href="{esc(APPS[k]["url"])}" style="--bg:{APPS[k]["bg"]}" data-k="{esc(" ".join(APPS[k].get("words", [])))}">'
        f'<svg class="app-blob" viewBox="0 0 300 400" preserveAspectRatio="none" aria-hidden="true"><path d="{illus.card_blob("app" + k, 300, 400)}"/></svg>'
        f'<span class="app-art">{app_art(k, "home" + k)}</span><span class="app-en">{APPS[k]["en"]}</span>'
        f'<span class="app-name">{esc(APPS[k]["name"])}</span><span class="app-desc">{esc(APPS[k]["desc"])}</span><span class="app-go">{esc(APPS[k]["cta"])} →</span></a>'
        for k in keys)


def app_tiles(keys):
    """アプリ一覧の小さなタイル: 絵・名前・説明2行。"""
    return "".join(
        f'<a class="at" href="{esc(APPS[k]["url"])}" style="--bg:{APPS[k]["bg"]}" data-k="{esc(" ".join(APPS[k].get("words", [])))}">'
        f'<span class="at-art">{app_art(k, "tile" + k)}</span>'
        f'<span class="at-t"><span class="at-en">{esc(APPS[k]["en"])}</span><span class="at-name">{esc(APPS[k]["name"])}</span>'
        f'<span class="at-desc">{esc(APPS[k]["desc"])}</span></span></a>'
        for k in keys)


def cat_id(en):
    return en.lower().split()[0].replace("&", "")


APP_CHIPS = ["タロット", "神話", "月", "夢", "天使", "風水", "瞑想", "パワーストーン", "引き寄せ", "地図"]


def apps_page():
    secs = "".join(
        f'<section class="app-cat" id="{cat_id(en)}"><h2 class="cat-h"><span class="en">{esc(en)}</span>{esc(ja)}<b>{len(keys)}</b><small>{esc(sub)}</small></h2>'
        f'<div class="at-grid">{app_tiles(keys)}</div></section>'
        for en, ja, sub, keys in APP_CATS)
    nav = "".join(f'<a href="#{cat_id(en)}">{esc(ja)}<span>{len(keys)}</span></a>' for en, ja, sub, keys in APP_CATS)
    chips = "".join(f'<button type="button">{t}</button>' for t in APP_CHIPS)
    body = f"""<section class="band apps-head"><div class="in apps-head-grid">
  <div><p class="kicker">Apps</p><h1 class="sec-h">Myon の無料アプリ <span class="num">{len(APPS)}</span></h1>
  <p class="apps-lead">占い・星・神話・こころ・東西の叡智。どれも無料で、登録なしでスマホからすぐ使えます。</p></div>
  <div class="finder" id="finder"><label class="f-q"><span class="vh">アプリをさがす</span><input id="fq" type="search" placeholder="アプリをさがす(例:タロット、夢、風水)" autocomplete="off"></label>
  <div class="f-tags" id="ftags" role="group" aria-label="よく探されるキーワード">{chips}</div>
  <div class="f-row"><button type="button" class="btn sm" id="frand">ランダムに出会う</button><span id="fcount" aria-live="polite"></span></div></div>
</div></section>
<nav class="cat-nav" aria-label="アプリのジャンル"><div class="cat-nav-in">{nav}</div></nav>
<section class="band apps-body"><div class="in">
  <div class="f-pick at-grid" id="fpick" aria-live="polite"></div>
  <div class="f-fav" id="ffav" hidden><h2 class="cat-h"><span class="en">Favorites</span>お気に入り<small>タイルの☆で追加できます</small></h2><div class="at-grid" id="ffavg"></div></div>
  {secs}
</div></section>
<script>(function(){{var q=document.getElementById('fq'),cards=[].slice.call(document.querySelectorAll('.app-cat .at')),cats=[].slice.call(document.querySelectorAll('.app-cat')),tg=document.getElementById('ftags');
function run(){{var v=q.value.trim().toLowerCase(),n=0;cards.forEach(function(c){{var hit=!v||(c.textContent+' '+(c.dataset.k||'')+' '+c.closest('.app-cat').querySelector('.cat-h').textContent).toLowerCase().indexOf(v)>=0;c.classList.toggle('hide',!hit);if(hit)n++}});cats.forEach(function(s){{s.classList.toggle('hide',!s.querySelector('.at:not(.hide)'))}});document.getElementById('fcount').textContent=v?n+'件のアプリ':'';tg.querySelectorAll('button').forEach(function(b){{b.classList.toggle('on',b.textContent===q.value)}})}}
q.addEventListener('input',run);tg.addEventListener('click',function(e){{var b=e.target.closest('button');if(!b)return;q.value=q.value===b.textContent?'':b.textContent;run()}});
var FK='myon-apps-fav-v1';function fget(){{try{{return JSON.parse(localStorage.getItem(FK)||'[]').map(function(u){{return String(u).replace('https://app.u-aim.com/','/apps/')}})}}catch(e){{return []}}}}function fput(a){{try{{localStorage.setItem(FK,JSON.stringify(a))}}catch(e){{}}}}
cards.forEach(function(c){{var w=document.createElement('div');w.className='app-cell';c.parentNode.insertBefore(w,c);w.appendChild(c);var b=document.createElement('button');b.type='button';b.className='fav-star';b.dataset.u=c.getAttribute('href');w.appendChild(b)}});
function fpaint(){{var F=fget();document.querySelectorAll('.fav-star').forEach(function(b){{var on=F.indexOf(b.dataset.u)>=0;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);b.textContent=on?'★':'☆';b.setAttribute('aria-label',on?'お気に入りから外す':'お気に入りに追加')}});var fr=document.getElementById('ffav'),g=document.getElementById('ffavg');g.innerHTML='';F.forEach(function(u){{var c=cards.filter(function(x){{return x.getAttribute('href')===u}})[0];if(c){{var k=c.cloneNode(true);k.classList.remove('hide');g.appendChild(k)}}}});fr.hidden=!g.children.length}}
document.addEventListener('click',function(e){{var b=e.target.closest('.fav-star');if(!b)return;var F=fget(),i=F.indexOf(b.dataset.u);if(i>=0)F.splice(i,1);else F.unshift(b.dataset.u);fput(F);fpaint()}});fpaint();
document.getElementById('frand').addEventListener('click',function(){{var c=cards[Math.floor(Math.random()*cards.length)].cloneNode(true);c.classList.remove('hide');var d=document.getElementById('fpick');d.innerHTML='';d.appendChild(c)}});
var nv=document.querySelector('.cat-nav-in'),ls=[].slice.call(nv.querySelectorAll('a'));addEventListener('scroll',function(){{var k=-1;cats.forEach(function(s,i){{if(s.getBoundingClientRect().top<140)k=i}});if(k<0&&nv.scrollLeft>0&&scrollY<400)nv.scrollTo({{left:0}});ls.forEach(function(a,i){{var on=i===k;if(on&&!a.classList.contains('cur'))nv.scrollTo({{left:a.offsetLeft-20,behavior:'smooth'}});a.classList.toggle('cur',on)}})}},{{passive:true}});}})();</script>"""
    return page("無料アプリ一覧", body, f"Myon ミュオンの無料アプリ一覧。占い・神話・宇宙・東西の叡智・こころ・食と暮らしなど{len(APP_CATS)}のカテゴリーで、タロット、西洋占星術、ギリシャ神話図鑑、風水図鑑、発酵食図鑑など{len(APPS)}のアプリを公開しています。キーワード検索やランダムでアプリを探せます。", "/apps/")


def home(posts, n, pages):
    per = SITE["per_page"]
    rest = posts[PICK:]
    chunk = rest[(n - 1) * per: n * per]
    pager = ""
    if pages > 1:
        pager = '<nav class="pager" aria-label="ページ">' + "".join(
            f'<a href="{"/" if k == 1 else f"/page/{k}/"}"' + (' aria-current="page"' if k == n else "") + f'>{k}</a>'
            for k in range(1, pages + 1)) + "</nav>"
    if n > 1:
        body = f'<section class="band"><div class="in"><p class="kicker">ARCHIVE</p><h1 class="sec-h">記事一覧 <span>{n}ページ目</span></h1>{grid(chunk, (n-1)*per)}{pager}</div></section>'
        return page(f"記事一覧 {n}ページ目", body, path=f"/page/{n}/")

    feat = next((p for p in posts if p.get("feature")), posts[0] if posts else None)
    def _cat_card(i, k, v):
        ps = [q for q in posts if q["category"] == k]
        last = f'<span class="cat-last">{esc(ps[0]["title"])}</span>' if ps else ""
        return (f'<a class="cat rv" href="/category/{k}/" style="--bg:{BLOBS[i % len(BLOBS)]}">'
                f'<svg class="cat-blob" viewBox="0 0 300 400" preserveAspectRatio="none" aria-hidden="true"><path d="{illus.card_blob("cat" + k, 300, 400)}"/></svg>'
                f'<span class="cat-art"><img src="/img/cat/{k}.svg" alt="" width="400" height="300" loading="lazy"></span>'
                f'<span class="cat-en">{v[0]}</span><span class="cat-ja">{v[1]}<b>{len(ps)}本</b></span>{last}</a>')
    cats = "".join(_cat_card(i, k, v) for i, (k, v) in enumerate(CATS.items()))
    feature = ""
    if feat:
        feature = f"""<section class="feature" id="feature"><div class="in feat-grid">
  <div class="feat-text rv">
    <p class="feat-k">Feature</p>
    <p class="feat-cat"><span class="dot" style="background:{CAT_DOT[feat['category']]}"></span>{CATS[feat['category']][0]}<span>{CATS[feat['category']][1]}</span></p>
    <h2><a href="/posts/{esc(feat['slug'])}/">{esc(feat['title'])}</a></h2>
    <p>{esc(feat['description'])}</p>
    <a class="btn" href="/posts/{esc(feat['slug'])}/">特集を読む <span aria-hidden="true">→</span></a>
  </div>
  <a class="feat-art rv" href="/posts/{esc(feat['slug'])}/" tabindex="-1" aria-hidden="true">{eyecatch(feat, 'eye', eager=True)}</a>
</div></section>"""
    apps = app_cards(HOME_APPS)
    latest = ""
    if chunk:
        latest = f"""<section class="band" id="latest"><div class="in">
  <p class="kicker">Latest</p><h2 class="sec-h">新着記事</h2>
  {grid(chunk, PICK)}{pager}
</div></section>"""
    pick = pickup(posts[:PICK]) if posts else '<p class="empty in">最初の記事を準備中です。</p>'
    body = f"""<section class="hero"><div class="in hero-grid">
  <div class="hero-text">
    <p class="hero-motto">{esc(SITE['motto'])}</p>
    <h1>{'<br>'.join('<span class="nw">' + esc(x) + '</span>' for x in SITE['catch'].replace('、', '、|').split('|'))}</h1>
    <p class="hero-sub">{esc(SITE['tagline'])}</p>
    <div class="hero-row">
      <a class="moon-now" href="/apps/moon/" data-moon><svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="20" fill="#56538A"/><path class="lit" d="M24 4A20 20 0 0 1 24 44A20 20 0 0 1 24 4Z" fill="#F5D66D"/><circle cx="24" cy="24" r="20" fill="none" stroke="#2A2321" stroke-width="3"/></svg><span><span class="mo-k">Today's moon</span><span class="mo-name">今日の月</span><span class="mo-age">月のカレンダーへ</span></span></a>
      <dl class="stats"><div><dt>記事</dt><dd>{len(posts)}</dd></div><div><dt>無料アプリ</dt><dd>{len(APPS)}</dd></div><div><dt>テーマ</dt><dd>{len(CATS)}</dd></div></dl>
    </div>
  </div>
  <div class="hero-art">{illus.hero()}</div>
</div></section>

<div class="tk-wrap" aria-hidden="true"><div class="ticker"><div class="ticker-in"><span>COSMOS ✦ 宇宙 ✦ SPIRITUAL ✦ こころ ✦ MYTHOLOGY ✦ 神話 ✦ PHILOSOPHY ✦ 哲学 ✦ NATURE ✦ 自然 ✦ SCIENCE ✦ ふしぎ ✦ COSMOS ✦ 宇宙 ✦ SPIRITUAL ✦ こころ ✦ MYTHOLOGY ✦ 神話 ✦ PHILOSOPHY ✦ 哲学 ✦ NATURE ✦ 自然 ✦ SCIENCE ✦ ふしぎ ✦ </span><span>COSMOS ✦ 宇宙 ✦ SPIRITUAL ✦ こころ ✦ MYTHOLOGY ✦ 神話 ✦ PHILOSOPHY ✦ 哲学 ✦ NATURE ✦ 自然 ✦ SCIENCE ✦ ふしぎ ✦ COSMOS ✦ 宇宙 ✦ SPIRITUAL ✦ こころ ✦ MYTHOLOGY ✦ 神話 ✦ PHILOSOPHY ✦ 哲学 ✦ NATURE ✦ 自然 ✦ SCIENCE ✦ ふしぎ ✦ </span></div></div></div>

<section class="band pickup" id="pickup">
  <div class="in"><p class="kicker">Pick up</p><h2 class="sec-h">いま読みたい、ふしぎの話</h2></div>
  {pick}
</section>

<section class="band" id="categories"><div class="in">
  <p class="kicker">Categories</p><h2 class="sec-h">気になる「ふしぎ」から読む</h2>
  <div class="cats">{cats}</div>
</div></section>

{feature}

<section class="band apps" id="apps"><div class="in">
  <p class="kicker">Apps</p><h2 class="sec-h">読んだら、ためしてみる</h2>
  <p class="apps-lead">Myon の記事といっしょに楽しめる、無料のアプリです。登録はいりません。</p>
  <div class="app-grid">{apps}</div>
  <p class="apps-more"><a class="btn" href="/apps/">すべてのアプリを見る({len(APPS)}) <span aria-hidden="true">→</span></a></p>
</div></section>

<section class="band nat-band" id="natural"><div class="in">
  <a class="nat-promo rv" href="/natural/">
    <span class="nat-promo-art">{natural.art("wheat", "myon-promo", word="Natural", uid="promo")}</span>
    <span class="nat-promo-t"><span class="nat-promo-k">New corner — Myon Natural</span><span class="nat-promo-h">ナチュラルとオーガニックを、<br>表示と事実から、やさしく。</span><span class="nat-promo-p">有機JASマーク、無添加の表示、オーガニックコスメの成分表示、重曹とクエン酸の使い分け。食卓と住まい、素肌のまわりの「選ぶ」を手伝う一角です。</span><span class="nat-promo-go">Myon Natural をひらく <span aria-hidden="true">→</span></span></span>
  </a>
</div></section>

<section class="band tv-band" id="travel"><div class="in">
  <a class="tv-promo rv" href="/travel/">
    <span class="tv-promo-art">{travel.scene("bridge", "myon-promo", H=300, sky="dawn")}</span>
    <span class="tv-promo-t"><span class="tv-promo-k">New corner — Myon Travel</span><span class="tv-promo-h">祈りの地へ、<br>ゆっくり歩く。</span><span class="tv-promo-p">伊勢神宮、熊野古道、出雲大社、高野山。神社やお寺、古い参詣の道を、行き方と作法、確かめた事実といっしょに案内する旅の一角です。</span><span class="tv-promo-go">Myon Travel をひらく <span aria-hidden="true">→</span></span></span>
  </a>
</div></section>

{latest}

<section class="band"><div class="in">{follow_cta("home")}</div></section>"""
    ld = {"@context": "https://schema.org", "@type": "WebSite", "name": SITE["name"], "alternateName": ["Myon", "ミュオン"], "url": SITE["url"] + "/"}
    return page(SITE["name"], body, path="/", extra_head=f'<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>\n')


def has_video(p):
    if p.get("youtube"):
        return True
    return any(re.search(r"youtube\.com|youtu\.be", str(s.get("url", ""))) for s in p["sources"])


def toc_list(p, cls):
    return f'<ol class="{cls}">' + "".join(f'<li><a href="#{esc(i)}"><span>{n:02d}</span>{esc(t)}</a></li>' for n, (i, t) in enumerate(p["_toc"], 1)) + "</ol>"


def post_page(p, prev, nxt, related):
    src = ""
    if p["sources"]:
        items = "".join(
            f'<li><a href="{esc(s["url"])}" rel="nofollow noopener" target="_blank">{esc(s.get("title", s["url"]))}</a>'
            + (f'<span>{esc(s["channel"])}</span>' if s.get("channel") else "") + "</li>"
            for s in p["sources"])
        note = ("動画の内容は各チャンネルのものです。" if has_video(p) else "") + "この記事は、話題になっているテーマについて編集部が独自にまとめたものです。"
        src = f'<section class="src"><h2><span class="en">SOURCES</span>話題のきっかけ・参考</h2><ul>{items}</ul><p class="note">{note}</p></section>'
    embed = yt_embed(p["youtube"]) if p.get("youtube") else ""
    nav = ""
    if prev or nxt:
        nav = '<nav class="pn in">' + (f'<a href="/posts/{esc(nxt["slug"])}/"><small>NEXT</small>{esc(nxt["title"])}</a>' if nxt else "<span></span>") + \
              (f'<a class="r" href="/posts/{esc(prev["slug"])}/"><small>PREV</small>{esc(prev["title"])}</a>' if prev else "") + "</nav>"
    tags = "".join(f'<a class="tag" href="/tags/{esc(t)}/">#{esc(t)}</a>' for t in p["tags"])
    ld = json.dumps({"@context": "https://schema.org", "@type": "Article", "headline": p["title"],
                     "datePublished": p["date"], "description": p["description"],
                     "articleSection": CATS[p["category"]][1],
                     "author": {"@type": "Organization", "name": SITE["author"]},
                     "mainEntityOfPage": SITE["url"] + f"/posts/{p['slug']}/"}, ensure_ascii=False)
    rel = ""
    if related:
        rel = f'<section class="band rel"><div class="in"><p class="kicker">Read next</p><h2 class="sec-h">あわせて読みたい</h2>{grid(related)}</div></section>'
    toc = rail = ""
    if len(p["_toc"]) >= 2:
        toc = f'<nav class="toc" aria-label="この記事の目次"><p class="toc-k"><span class="en">Contents</span>この記事の目次</p>{toc_list(p, "toc-l")}</nav>'
        rail = f'<nav class="toc-rail" aria-label="目次"><p class="toc-k">Contents</p>{toc_list(p, "toc-r")}</nav>'
    chap = f'<span class="pm-x">全{len(p["_toc"])}章</span>' if p["_toc"] else ""
    body = f"""<article class="post">
<header class="post-head"><div class="in post-head-grid">
  <div class="post-head-text">
    <div class="post-meta"><span class="dot" style="background:{CAT_DOT[p['category']]}"></span><a href="/category/{p['category']}/">{CATS[p['category']][0]}<span>{CATS[p['category']][1]}</span></a><time datetime="{p['date']}">{fmt_date(p['date'])}</time></div>
    <h1>{esc(p['title'])}</h1>
    <p class="lede">{esc(p['description'])}</p>
    <p class="pm-read"><span class="pm-x">約{p['_min']}分で読めます</span>{chap}</p>
  </div>
  <div class="post-art">{eyecatch(p, 'eye', eager=True)}</div>
</div></header>
{rail}
<div class="post-wrap">
  {embed}
  {'<p class="pr-note"><span>PR</span>この記事には広告(アフィリエイトリンク)が含まれます。紹介した商品を購入されると、Myon に紹介料が入ることがあります。</p>' if p.get('products') else ''}
  {pair_card(p['_parent'], 'back') if p.get('_parent') else ''}
  {toc}
  <div class="body">{place_pairs(place_apps(place_products(p), p), p)}</div>
  <div class="tags">{tags}</div>
  {''.join(pair_card(q, 'set') for q in ([p['_parent']] if p.get('_parent') else []) + (p.get('_children') or []))}
  {src}
  {follow_cta("post")}
</div>
</article>
{nav}
{rel}"""
    return page(p["title"], body, p["description"], f"/posts/{p['slug']}/", "article",
                f'<script type="application/ld+json">{ld}</script>\n', reading=True)


def list_page(title, kicker, lead, posts, path, art_key=None, desc=""):
    if art_key:
        return cat_page(art_key, posts, path, desc or lead)
    body = f"""<section class="band list-head"><div class="in">
  <p class="kicker">{esc(kicker)}</p><h1 class="sec-h">{esc(title)} <span class="num">{len(posts)}</span></h1><p class="lead">{esc(lead)}</p>
</div></section>
<section class="band"><div class="in">{grid(posts) if posts else '<p class="empty">記事は準備中です。</p>'}</div></section>"""
    return page(title, body, desc or lead, path)


def cat_page(k, posts, path, desc):
    v = CATS[k]
    others = "".join(f'<a href="/category/{o}/"><span class="dot" style="background:{CAT_DOT[o]}"></span>{w[1]}</a>' for o, w in CATS.items() if o != k)
    lead = ""
    if posts:
        q = posts[0]
        lead = f"""<article class="lead-post rv"><a class="lead-img" href="/posts/{esc(q['slug'])}/" tabindex="-1" aria-hidden="true">{eyecatch(q, eager=True)}</a>
  <div class="lead-t"><p class="kicker">Latest in {v[0].title()}</p><h2><a href="/posts/{esc(q['slug'])}/">{esc(q['title'])}</a></h2><p>{esc(q['description'])}</p>
  <p class="bc-meta"><time datetime="{q['date']}">{fmt_date(q['date'])}</time><span class="bc-min">{q['_min']}分で読める</span></p></div></article>"""
    rest = grid(posts[1:], 1) if len(posts) > 1 else ""
    body = f"""<section class="cat-head cat-{k}"><div class="in cat-head-grid">
  <div class="cat-head-t"><p class="cat-head-en" aria-hidden="true">{v[0]}</p><h1>{esc(v[1])}</h1><p class="lead">{esc(v[2])}</p>
  <p class="cat-head-n"><b>{len(posts)}</b>本の記事</p></div>
  <div class="cat-head-art"><img src="/img/cat/{k}.svg" alt="" width="400" height="300" fetchpriority="high"></div>
</div></section>
<section class="band cat-list"><div class="in">
  {lead or '<p class="empty">このカテゴリーの記事は準備中です。もうしばらくお待ちください。</p>'}
  {rest}
</div></section>
<section class="band cat-apps"><div class="in">
  <p class="kicker">Apps</p><h2 class="sec-h">このテーマのアプリ</h2>
  <div class="at-grid">{app_tiles(CAT_APPS[k])}</div>
  <p class="apps-more"><a class="btn" href="/apps/">すべてのアプリ({len(APPS)}) <span aria-hidden="true">→</span></a></p>
  <nav class="cat-others" aria-label="ほかのカテゴリー"><span>ほかのテーマ</span>{others}</nav>
</div></section>"""
    return page(v[1], body, desc, path)


def static_page(title, kicker, inner, desc, path):
    body = f'<article class="post"><header class="post-head plain"><div class="in"><p class="kicker">{kicker}</p><h1>{esc(title)}</h1></div></header><div class="post-wrap"><div class="body">{inner}</div></div></article>'
    return page(title, body, desc, path)


def build():
    posts = load_posts()
    for d in ("posts", "page", "tags", "category", "img"):
        shutil.rmtree(os.path.join(ROOT, d), ignore_errors=True)

    # イラスト
    for k, v in CATS.items():
        write_file(f"img/cat/{k}.svg", illus.art(v[4], v[3], "cat-" + k, uid="c" + k, pattern="rays"))
    for p in posts:
        write_file(f"img/posts/{p['slug']}.svg", illus.art(p["motif"], cover_bg(p), p["slug"], uid="p"))
    write_file("img/favicon.svg", '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="29" fill="#F5D66D" stroke="#2A2321" stroke-width="5"/><path d="M20 30q4 4 8 0M36 30q4 4 8 0M24 40q8 7 16 0" fill="none" stroke="#2A2321" stroke-width="4" stroke-linecap="round"/></svg>')

    # 親記事と関連記事(related_to)をつなぐ
    by_slug = {p["slug"]: p for p in posts}
    for p in posts:
        r = p.get("related_to")
        if r:
            parent = by_slug.get(r)
            if not parent:
                print(f"注意: {p['slug']} の related_to «{r}» が見つかりません")
                continue
            p["_parent"] = parent
            parent.setdefault("_children", []).append(p)
    for i, p in enumerate(posts):
        prev = posts[i + 1] if i + 1 < len(posts) else None
        nxt = posts[i - 1] if i > 0 else None
        pair = ([p["_parent"]] if p.get("_parent") else []) + (p.get("_children") or [])
        sib = [c for c in (p["_parent"].get("_children", []) if p.get("_parent") else []) if c is not p]
        related = (sib + [q for q in posts if q is not p and q not in pair and q not in sib and (q["category"] == p["category"] or set(q["tags"]) & set(p["tags"]))])[:3]
        if len(related) < 3:
            related += [q for q in posts if q is not p and q not in related and q not in pair][: 3 - len(related)]
        write(f"/posts/{p['slug']}/", post_page(p, prev, nxt, related))

    pages = max(1, math.ceil(max(0, len(posts) - PICK) / SITE["per_page"]))
    for n in range(1, pages + 1):
        html_ = home(posts, n, pages)
        if n == 1:
            open(os.path.join(ROOT, "index.html"), "w", encoding="utf-8").write(html_)
        else:
            write(f"/page/{n}/", html_)

    write("/apps/", apps_page())
    write("/michishirube/", page("アセンションの羅針盤|5次元意識へのセルフチェック", michi.body(),
                                 "5次元の意識へ、アセンションの手助けに。20の問いで一霊四魂をもとにした5つの光のバランスを見つめ、今週ためせる「行」を選べる無料のセルフチェック。日月神示・出口王仁三郎・ブッダ・老子・ニューエイジの教えから。",
                                 "/michishirube/"))
    for k, v in CATS.items():
        ps = [p for p in posts if p["category"] == k]
        write(f"/category/{k}/", list_page(v[1], v[0], v[2], ps, f"/category/{k}/", k, f"{v[1]}({v[0]})の記事一覧。{v[2]}"))

    tags = {}
    for p in posts:
        for t in p["tags"]:
            tags.setdefault(t, []).append(p)
    for t, ps in tags.items():
        write(f"/tags/{t}/", list_page(f"#{t}", "TAG", f"「{t}」に関する記事", ps, f"/tags/{t}/", desc=f"{t}に関する記事の一覧"))

    cat_rows = "".join(f'<li><a href="/apps/#{cat_id(en)}"><b>{esc(ja)}</b>({len(keys)})</a> — {esc(sub)}</li>' for en, ja, sub, keys in APP_CATS)
    write("/about/", static_page("Myonについて", "ABOUT", f"""
<p>Myon(ミュオン)は、宇宙・自然・神話・哲学・こころ・祈りの文化など、世界の「ふしぎ」をたのしむための<b>読みものマガジン</b>と、<b>{len(APPS)}本の無料アプリ</b>の場所です。</p>
<p>名前の由来は、宇宙から毎秒たくさん降りそそいでいる素粒子「ミュオン」。目に見えなくても、ふしぎはいつもすぐそばにある。そんな気持ちを込めました。</p>
<h2>読みもの</h2>
<p>いま話題のテーマを入り口に、その意味や背景、たのしみ方をやさしくまとめた記事を、毎朝1本ほど公開しています。記事のなかでは、テーマに合うアプリも案内しています。</p>
<h2>{len(APPS)}本の無料アプリ</h2>
<p>図鑑、診断、占い、地図、クイズ、日々の記録。読むだけでなく、さわって、ためして、くらべられるアプリをそろえました。どれも無料で、登録なしでスマートフォンからすぐ使えます。</p>
<ul>
<li><b>図鑑</b> ― 世界の神話、神道と仏教、神秘思想、チャネリング、パワーストーン、発酵食まで。図や年表、関係図でたどれます。</li>
<li><b>地図</b> ― 神社や世界の聖地、神話の舞台、パワースポットを地図でめぐれます。現在地から近い順にも並べられます。</li>
<li><b>占い・診断</b> ― タロット、占星術、数秘術、九星気学、宿曜、易、手相、家相など。</li>
<li><b>Myonクイズ</b> ― アプリの図鑑から出題される4択クイズ。「今日の10問」は毎日かわり、結果を友だちと共有してくらべられます。</li>
<li><b>記録のアプリ</b> ― 夢日記、シンクロ日記、願望ノート、呼吸のガイドなど。記録はその端末の中だけに保存されます。</li>
</ul>
<p>アプリの一覧では、キーワード検索やタグ、「ランダムに出会う」でアプリをさがせます。☆を押すと、お気に入りとしてまとめておけます。</p>
<p>アプリは、いま{len(APP_CATS)}のジャンルに分かれています。</p>
<ul class="about-cats">{{cat_rows}}</ul>
<p><a class="btn" href="/apps/">アプリの一覧を見る →</a></p>
<h2>編集の方針</h2>
<ul><li>スピリチュアルや宗教、占いの内容は、それを大切にしてきた人々の考え方や伝承として紹介します。科学的に確かめられた事実とは、ことばを分けて書きます。</li>
<li>いまも活動している宗教や団体は、特定の立場をすすめたり否定したりせず、中立に紹介します。</li>
<li>古い文書や伝承は、歴史として確かめられること、研究者の評価、宗教的な伝えを分けて紹介します。</li>
<li>「必ず〜になる」「病気が治る」「お金が入る」といった断定はしません。心身の不調やお金のことは、スピリチュアルだけに頼らず、専門家に相談することをおすすめします。</li>
<li>話題の動画の内容をそのまま書き写すことはしません。きっかけになった動画は、出典として記事の最後にリンクで紹介します。</li></ul>
<h2>運営について</h2>
<p>記事とアプリは、AIの助けを借りて作成しています。誤りに気づいた場合は、修正に努めます。記事やアプリの一部には、商品を紹介するアフィリエイトリンク(「PR」と表示)が含まれます。くわしくは<a href="/privacy/">プライバシーポリシー</a>をご覧ください。</p>""".replace("{cat_rows}", cat_rows), f"Myon ミュオンについて。ふしぎをたのしむ読みものと、{len(APPS)}本の無料アプリ。編集の方針も。", "/about/"))
    from urllib.parse import quote
    fq = quote(SITE["feed"], safe="")
    sns_items = "".join(f'<li><a href="{esc(u)}" rel="noopener" target="_blank">{esc(n)}</a>でフォロー</li>' for n, u in SITE["sns"])
    write("/follow/", static_page("新着記事を受け取る", "FOLLOW", f"""
<p>Myon は毎朝1本、新しい記事を公開しています。読みのがさないための受け取り方を、いくつか用意しました。どれも無料です。</p>
{follow_cta("page")}
<h2>メールで受け取る</h2>
<p>上の欄にメールアドレスを入れて「無料で受け取る」を押すと、登録の確認ページが開きます。確認メールのリンクを押すと登録完了です。新しい記事が出るたびに、タイトルと概要がメールで届きます。</p>
<ul><li>届くのは、新しい記事が出たとき(毎朝1本ほど)です。</li>
<li>配信はメール通知サービス follow.it から届きます。迷惑メールフォルダに入っていないか確認してください。</li>
<li>解除は、届いたメールの下にある解除リンクからいつでもできます。</li></ul>
<h2>RSSリーダーで受け取る</h2>
<p>ニュースアプリやRSSリーダーを使っている方は、こちらから登録できます。</p>
<ul><li><a href="https://feedly.com/i/subscription/feed/{fq}" rel="noopener" target="_blank">Feedly で購読する</a></li>
<li><a href="https://www.inoreader.com/?add_feed={fq}" rel="noopener" target="_blank">Inoreader で購読する</a></li>
<li>そのほかのアプリでは、このアドレスを登録してください: <code class="feed-url">{SITE['feed']}</code> <button type="button" class="copy-btn" data-copy="{SITE['feed']}">コピー</button></li></ul>
{('<h2>SNSで受け取る</h2><ul>' + sns_items + '</ul>') if sns_items else ''}
<h2>ホーム画面に追加する</h2>
<p>スマートフォンのブラウザの共有メニューから「ホーム画面に追加」を選ぶと、アプリのようにすぐ開けます。</p>
<script>document.querySelectorAll('.copy-btn').forEach(b=>b.onclick=()=>{{navigator.clipboard&&navigator.clipboard.writeText(b.dataset.copy).then(()=>{{b.textContent='コピーしました'}},()=>{{}})}})</script>
""", "Myon の新着記事を、メールやRSSリーダーで無料で受け取る方法", "/follow/"))
    amazon_line = ("<p>Myon は、Amazon.co.jp を宣伝しリンクすることによってサイトが紹介料を獲得できる手段を提供することを目的に設定されたアフィリエイトプログラムである、Amazonアソシエイト・プログラムの参加者です。Amazonのアソシエイトとして、Myon は適格販売により収入を得ています。</p>"
                   if SITE["aff"]["amazon_tag"] else "")
    write("/privacy/", static_page("プライバシーポリシー", "PRIVACY", """
<h2>広告(アフィリエイト)について</h2>
<p>当サイトの一部の記事には、Amazon・楽天市場・Yahoo!ショッピングなどの商品を紹介するアフィリエイトリンクが含まれます。該当する記事には「PR」と表示しています。リンク先で商品を購入されると、当サイトに紹介料が支払われることがありますが、購入者の負担が増えることはありません。商品の価格や在庫、効果については、各販売サイトの情報をご確認ください。</p>""" + amazon_line + """
<h2>新着メールの登録について</h2>
<p>新着記事のメール通知には、外部サービスの follow.it を利用しています。ご登録いただいたメールアドレスは、follow.it のプライバシーポリシーに沿って、新着記事のお知らせのためにのみ使われます。配信はいつでも解除できます。</p>
<h2>アクセス解析・広告について</h2>
<p>当サイト(記事・アプリ、Myon Natural・Myon Travel を含む)では、第三者配信の広告サービス「Google アドセンス」を利用しています。また、今後 Google アナリティクスなどのアクセス解析を利用する場合があります。これらのサービスは、ユーザーの興味に応じた広告を表示するために Cookie を使用することがあります。パーソナライズ広告は、Google の<a href="https://adssettings.google.com/" rel="noopener">広告設定</a>で無効にできます。Cookie を無効にする方法や Google の広告に関する詳細は、<a href="https://policies.google.com/technologies/ads?hl=ja" rel="noopener">Google の広告に関するポリシー</a>をご覧ください。</p>
<h2>埋め込み動画について</h2>
<p>記事内の YouTube 動画は、プライバシー強化モード(youtube-nocookie.com)で埋め込んでいます。再生した場合、YouTube(Google)のポリシーが適用されます。</p>
<h2>免責事項</h2>
<p>当サイトの内容は、話題のテーマを紹介する読みものです。内容の正確性や有用性を保証するものではなく、当サイトの情報によって生じたいかなる損害についても責任を負いかねます。</p>""", "プライバシーポリシーと免責事項", "/privacy/"))

    nat_urls, nat_posts = natural.build(ROOT, SITE, APPS)
    tv_urls, tv_posts = travel.build(ROOT, SITE, APPS)
    add_flow(("natural", "travel"))
    add_ads(("natural", "travel"))
    now = datetime.now(JST).strftime("%a, %d %b %Y %H:%M:%S +0900")
    items = "".join(
        f"<item><title>{esc(p['title'])}</title><link>{SITE['url']}/posts/{esc(p['slug'])}/</link>"
        f"<guid>{SITE['url']}/posts/{esc(p['slug'])}/</guid><category>{esc(CATS[p['category']][1])}</category>"
        f"<pubDate>{datetime.strptime(p['date'], '%Y-%m-%d').strftime('%a, %d %b %Y')} 07:00:00 +0900</pubDate>"
        f"<description>{esc(p['description'])}</description></item>" for p in posts[:30])
    open(os.path.join(ROOT, "feed.xml"), "w", encoding="utf-8").write(
        f'<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>{esc(SITE["name"])}</title><atom:link href="{SITE["feed"]}" rel="self" type="application/rss+xml"/>'
        f'<link>{SITE["url"]}/</link><description>{esc(SITE["tagline"])}</description><language>ja</language>'
        f'<lastBuildDate>{now}</lastBuildDate>{items}</channel></rss>\n')
    urls = [f"{SITE['url']}/", f"{SITE['url']}/about/", f"{SITE['url']}/follow/", f"{SITE['url']}/apps/", f"{SITE['url']}/michishirube/"] + [f"{SITE['url']}{a['url']}" for a in APPS.values() if a["url"].startswith("/apps/")] + [f"{SITE['url']}/category/{k}/" for k in CATS] + \
           [f"{SITE['url']}/posts/{p['slug']}/" for p in posts] + nat_urls + tv_urls
    open(os.path.join(ROOT, "sitemap.xml"), "w", encoding="utf-8").write(
        '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
        + "".join(f"<url><loc>{esc(u)}</loc></url>" for u in urls) + "</urlset>\n")
    fixed = sync_app_footers()
    print(f"OK: {len(posts)} 記事, Natural {len(nat_posts)} 記事, Travel {len(tv_posts)} 記事, {len(tags)} タグ, {len(CATS)} カテゴリー, アプリ{len(APPS)}本(フッター更新 {fixed} ページ)")


def sync_app_footers():
    """各アプリ(/apps/<name>/index.html)の固定フッターにある本数を、APPS の数にそろえる。"""
    import glob, re
    n = len(APPS)
    changed = 0
    for f in sorted(glob.glob(os.path.join(ROOT, "apps", "*", "index.html"))):
        s = open(f, encoding="utf-8").read()
        def fix(m):
            body = re.sub(r"ぜんぶで\d+種類", f"ぜんぶで{n}種類", m.group(0))
            return re.sub(r"すべてのアプリ\(\d+\)", f"すべてのアプリ({n})", body)
        t = re.sub(r"<!--myon-footer-->.*?<!--/myon-footer-->", fix, s, flags=re.S)
        if t != s:
            open(f, "w", encoding="utf-8").write(t)
            changed += 1
    return changed


if __name__ == "__main__":
    build()
