"""アセンションの羅針盤 (/michishirube/): 5つの光で、いまの意識と次の一歩を見つけるセルフチェック。

build.py から body() を呼んで page() に入れる。データ・CSS・JS はこのファイルの中だけで完結する。
土台にした教え: 出口王仁三郎(一霊四魂・見直し聞き直し宣り直し)、日月神示(身魂磨き・我よし・嬉し嬉し)、
トドメノフミ(一厘・無理なくさらさら)、ブッダ(中道・慈しみ・無執着)、老子(上善は水の若し・足るを知る・無為)、ニューエイジ(ハイヤーセルフ・ワンネス)。
文章は原典を長く写さず、考え方を自分の言葉でまとめている。引用は短く、出典を添える。
"""
import json

# 5つの光(一霊四魂をもとにした5つの軸)
LIGHTS = [
    dict(k="naohi", name="直霊", yomi="なおひ", tag="還る光", en="Inner Voice", col="#9B6FC4", bg="#DCCFF6",
         about="自分の内側に還り、ふり返り、言い直す力。ハイヤーセルフの声に耳を澄ます光です。",
         strong="迷ったときほど、静かな内側の声があなたの道しるべになっています。ふり返る力は、ほかの4つの光をととのえる要。いまの調子で、毎日少しだけ自分に還る時間を守ってください。",
         grow="外の声や予定に追われて、自分に還る時間が少なくなっているのかもしれません。大きな修行はいりません。一日の終わりに、ほんの数分だけ自分と話す時間をつくるところから。",
         practices=[
             ("見直し・聞き直し・宣り直し", "寝る前に、今日口にした言葉を一つ思い出し、もっとやさしい言葉に心の中で言い直します。", "出口王仁三郎・大本の教え"),
             ("ハイヤーセルフへの一行", "朝、ノートに「本当はどうしたい?」と書き、最初に浮かんだ答えを一行だけ書きとめます。", "ニューエイジ"),
             ("返事の前のひと呼吸", "人に返事をする前に、一度だけ深く息を吐きます。反応ではなく、選んで答える練習です。", "ブッダの気づき(正念)"),
         ]),
    dict(k="ara", name="荒魂", yomi="あらみたま", tag="進む光", en="Courage", col="#E87950", bg="#F8C4A8",
         about="恐れより一歩を選び、いまの暮らしに心を込める力。日々の行いそのものを「行(ぎょう)」にする光です。",
         strong="こわさがあっても、心がうなずく方へ足を運べる人です。その一歩が、まわりの人の背中もそっと押しています。張りつめすぎないよう、休むことも行のうちに入れてください。",
         grow="先のことを考えすぎて、足が止まりやすい時期かもしれません。大きな決心はいりません。今日できる、いちばん小さな一歩をひとつだけ。",
         practices=[
             ("朝の掃除洗濯", "朝5分だけ、身のまわりを一か所きれいにします。日月神示は心の大掃除を「身魂磨き」と呼び、暮らしを整えることを大切にしています。", "日月神示"),
             ("こわいことを小さく", "気になっていることを、いちばん小さな一歩に分けます。今日はその一歩だけやって、できた自分をほめます。", "Myonのすすめ"),
             ("弦の調子をととのえる", "張りすぎた弦も、緩みすぎた弦も、よい音は出ません。今週は休む時間を、先に予定に書きこみます。", "ブッダの中道のたとえ"),
         ]),
    dict(k="nigi", name="和魂", yomi="にぎみたま", tag="つなぐ光", en="Harmony", col="#5E7F52", bg="#C9DCB4",
         about="「我よし」から「皆よし」へ。ちがいを認め合い、争いを手放してつながる力。ワンネスにひらく光です。",
         strong="自分とまわりを分けずに考えられる人です。あなたがいる場所は、自然とやわらかくなります。ゆずりすぎて自分をなくさないことだけ、気にかけてください。",
         grow="比べたり、守りに入ったりしやすい時期かもしれません。つながりは、大きな愛より小さな一言から戻ってきます。",
         practices=[
             ("皆よしの一言", "一日一回、自分の得だけでなく、相手のためにもなる言葉や行いを選びます。日月神示が戒める「我よし」の反対側に立つ練習です。", "日月神示"),
             ("水のように", "「上善は水の若し」(老子 第8章)。ぶつかりそうなとき、言い返す前に、相手の言い分を一つ言葉にしてみます。", "老子"),
             ("怨みを置く", "「怨みは怨みによって息むことがない」(法句経 5)。わだかまりのある人の幸せを、心の中で一言だけ願ってみます。", "ブッダ"),
         ]),
    dict(k="saki", name="幸魂", yomi="さきみたま", tag="満ちる光", en="Love", col="#D94F8C", bg="#F5C2D6",
         about="感謝し、慈しみ、いまあるものに満ちる力。日月神示のいう「嬉し嬉し」の光です。",
         strong="小さなありがたさに気づける人です。あなたの「うれしい」は、まわりにも静かに伝わっています。その愛を、いちばん身近な自分自身にも向けてあげてください。",
         grow="足りないものに目が向きやすい時期かもしれません。満ちる感覚は、増やすことより、気づくことから戻ってきます。",
         practices=[
             ("嬉し嬉しの三行日記", "寝る前に、今日ありがたかったことを三つ書きます。小さなことほど効きます。", "日月神示"),
             ("慈しみの瞑想", "「生きとし生けるものが幸せでありますように」と、自分、身近な人、知らない人の順に心の中で唱えます。", "ブッダ(スッタニパータ 慈経)"),
             ("足るを知る食卓", "「足るを知る者は富む」(老子 第33章)。一日一食だけ、ゆっくりよく噛み、いただきますとごちそうさまを心をこめて言います。", "老子"),
         ]),
    dict(k="kushi", name="奇魂", yomi="くしみたま", tag="ひらく光", en="Intuition", col="#B8860B", bg="#F8E27F",
         about="こだわりを手放し、流れにまかせ、ひらめきを受けとる力。老子の無為自然にひらく光です。",
         strong="流れを読み、ひらめきを受けとれる人です。偶然の一致は、あなたへの小さな合図かもしれません。受けとったものを、地に足をつけて形にすることも忘れずに。",
         grow="「こうでなければ」に心がつかまりやすい時期かもしれません。手放すと、空いたところに新しいものが入ってきます。",
         practices=[
             ("無為の15分", "予定もスマホもない時間を15分つくり、空や木や雲をただ眺めます。何もしない時間に、ひらめきは入ってきます。", "老子の無為自然"),
             ("ひとつ手放す", "使っていない物か、「こうあるべき」という思いを一つ手放します。すべては移ろうもの(無常)と知ると、握る手がゆるみます。", "ブッダ"),
             ("一厘に気づく", "ふと気になったことや偶然の一致をメモし、小さなものから一つためします。神示に出てくる「一厘」のように、わずかなことが流れを変えることがあります。", "日月神示・トドメノフミ"),
         ]),
]

# 20の問い(5つの光 × 4)。光の順にまわして出す
QS = {
    "naohi": ["一日の終わりに、自分の言葉や行いを静かにふり返る時間がある。",
              "迷ったとき、人の意見より先に、自分の内側の声に耳を澄ませる。",
              "言いすぎたと気づいたら、心の中で言い直し、必要なら素直にあやまれる。",
              "「本当はどうしたい?」と、自分に問いかけることがある。"],
    "ara": ["こわさがあっても、心がうなずくことには小さく一歩を踏み出せる。",
            "先の心配より、いま目の前のことに気持ちを込められている。",
            "掃除や片づけ、食事など、毎日の暮らしを丁寧にこなせている。",
            "がんばりすぎず、休むときにはきちんと休めている。"],
    "nigi": ["自分だけが得をするより、まわりも喜ぶ道を選びたいと思う。",
             "意見のちがう人にも、その人なりの理由があると思える。",
             "嫌なことをされても、仕返しより手放すほうを選べることが多い。",
             "人と比べて落ちこんだり、得意になったりすることが減ってきた。"],
    "saki": ["今日あった「ありがたいこと」を、三つ以上すぐに思い出せる。",
             "知らない人の幸せも、自然に願えることがある。",
             "自分のことも、ほかの人と同じくらい大切に扱えている。",
             "いまあるもので「足りている」と感じる瞬間がある。"],
    "kushi": ["思いどおりにならないことも、「流れ」として受けとめられる。",
              "偶然の一致やひらめきに気づき、ためしてみることがある。",
              "自然の中で、風や光や音をただ味わう時間がある。",
              "「こうでなければ」というこだわりを、最近ひとつ手放せた。"],
}

# 3次元の意識 → 5次元の意識(このページでの言いかえ)
SHIFT = [("分ける", "つながる"), ("恐れから選ぶ", "愛から選ぶ"), ("比べる", "認め合う"),
         ("我よし", "皆よし"), ("足りないを数える", "あるに気づく"), ("握りしめる", "ゆだねる")]

TEACH = [
    ("出口王仁三郎・霊界物語", "Onisaburo", "#DCCFF6",
     "人の魂は一つの直霊(なおひ)と、荒魂・和魂・幸魂・奇魂の四つの働きでできている、という「一霊四魂」の考え方を大切にしました。このページの5つの光は、この考え方をもとにしています。まちがえたら「見直し、聞き直し、宣り直す」ことも説きました。"),
    ("日月神示", "Hitsuki Shinji", "#F8E27F",
     "岡本天明が書きとめた神示。心と暮らしの掃除をする「身魂(みたま)磨き」、自分さえよければという「我よし」を改めること、「嬉し嬉し」で生きる世(ミロクの世)が、くりかえし語られます。"),
    ("トドメノフミ", "Todome no Fumi", "#E9E7F3",
     "神示の流れをくむとされる文書で、出どころは定かではありません。わずかな差が全体を決める「一厘」、無理なく「さらさら」と運ぶことを、神の働きとして語っています。このページでは予言の部分ではなく、この二つの心がまえだけを受けとっています。"),
    ("ブッダの教え", "Buddha", "#F5C2D6",
     "張りすぎず緩めすぎない「中道」、すべては移ろうと知る「無常」、生きとし生けるものの幸せを願う「慈しみ」。執着をほどくことで、心は静かになると説きました。"),
    ("老子の教え", "Laozi", "#C9DCB4",
     "争わずに低いところへ流れる水を最上の善とし(上善は水の若し)、足るを知ること、作為を捨てて自然にまかせる「無為自然」を説きました。"),
    ("ニューエイジ", "New Age", "#F8C4A8",
     "分離から統合(ワンネス)へ、恐れから愛へ。高い視点から自分を導くハイヤーセルフの声を聞き、いまここを生きることを、意識の次元が上がる(アセンション)と表します。"),
]

RELATED = [("ascension", "アセンション図鑑", "https://app.u-aim.com/ascension/"),
           ("koshiden", "神示・古史古伝図鑑", "https://app.u-aim.com/koshiden/"),
           ("roushi", "老子のことば", "https://app.u-aim.com/roushi/"),
           ("butsu", "仏尊・仏像図鑑", "https://app.u-aim.com/butsu/"),
           ("breath", "呼吸と瞑想のタイマー", "https://app.u-aim.com/breath/"),
           ("zen", "禅語辞典", "https://app.u-aim.com/zen/")]


def esc(s):
    return (str(s).replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace('"', "&quot;"))


def flower_svg(cls="mc-flower", vals=None, label=True):
    """5枚の花びら。vals(0〜1)があれば花びらの大きさで表す。"""
    import math
    o = ""
    for i, L in enumerate(LIGHTS):
        a = -90 + i * 72
        v = 1 if vals is None else max(.18, vals[i])
        rx, ry = 20, 14 + 38 * v
        cx = 120 + (ry + 4) * math.cos(math.radians(a))
        cy = 120 + (ry + 4) * math.sin(math.radians(a))
        o += (f'<ellipse class="pet" data-i="{i}" cx="{cx:.1f}" cy="{cy:.1f}" rx="{rx}" ry="{ry:.1f}" fill="{L["bg"]}" stroke="#2A2321" stroke-width="3" '
              f'transform="rotate({a + 90} {cx:.1f} {cy:.1f})"/>')
        if label:
            tx = 120 + 130 * math.cos(math.radians(a))
            ty = 120 + 130 * math.sin(math.radians(a)) + 5
            o += f'<text x="{tx:.1f}" y="{ty:.1f}" text-anchor="middle" class="pl">{L["name"]}</text>'
    o += '<circle cx="120" cy="120" r="17" fill="#F5D66D" stroke="#2A2321" stroke-width="3"/><circle cx="120" cy="120" r="5" fill="#2A2321"/>'
    vb = "-34 -26 308 296" if label else "0 0 240 240"
    return f'<svg class="{cls}" viewBox="{vb}" aria-hidden="true">{o}</svg>'


def body():
    data = {"L": [{k: L[k] for k in ("k", "name", "yomi", "tag", "col", "bg", "strong", "grow")} | {"p": L["practices"]} for L in LIGHTS],
            "Q": [], }
    for j in range(4):
        for i, L in enumerate(LIGHTS):
            data["Q"].append([i, QS[L["k"]][j]])
    lights_html = "".join(
        f'<li style="--bg:{L["bg"]};--c:{L["col"]}"><span class="mc-l-n">{i + 1}</span><p class="mc-l-name"><b>{L["name"]}</b><small>{L["yomi"]}</small></p>'
        f'<p class="mc-l-tag">{L["tag"]}</p><p class="mc-l-about">{esc(L["about"])}</p></li>' for i, L in enumerate(LIGHTS))
    shift_html = "".join(f'<li><span class="a">{a}</span><span class="ar" aria-hidden="true">→</span><span class="b">{b}</span></li>' for a, b in SHIFT)
    teach_html = "".join(f'<li style="--bg:{bg}"><p class="mc-t-en">{en}</p><h3>{esc(t)}</h3><p>{esc(d)}</p></li>' for t, en, bg, d in TEACH)
    rel_html = "".join(f'<li><a href="{u}">{esc(n)} <span aria-hidden="true">→</span></a></li>' for _, n, u in RELATED)
    js_data = json.dumps(data, ensure_ascii=False).replace("</", "<\\/")
    return f"""{CSS}
<section class="mc-hero"><div class="in mc-hero-grid">
  <div>
    <p class="kicker">Ascension Compass</p>
    <h1 class="mc-h1">アセンションの羅針盤<small>5つの光で、いまの意識と次の一歩を見つける</small></h1>
    <p class="mc-lead">アセンションは、どこか遠くへ行くことではなく、日々の選び方が少しずつ変わっていくこと。20の問いに答えると、いま輝いている光と、磨きどきの光、そして今週ためせる「行(ぎょう)」がわかります。</p>
    <div class="mc-cta"><a class="btn" href="#mc-app" data-start>はじめる <span aria-hidden="true">→</span></a><span class="mc-meta">20問・約3分・登録なし</span></div>
  </div>
  <div class="mc-hero-art">{flower_svg("mc-flower mc-spin", label=False)}</div>
</div></section>

<section class="band mc-shift"><div class="in">
  <p class="kicker">3D → 5D</p>
  <h2 class="sec-h">5次元の意識って、どんなもの?</h2>
  <div class="mc-two">
    <p>このページでは、5次元の意識を「分けて、比べて、恐れから選ぶ心」から「つながって、認め合い、愛から選ぶ心」へと移っていくことだと考えます。日月神示が「身魂磨き」と呼び、ブッダや老子が執着をほどく道として説いたことも、同じ方向を指しています。特別な力より、毎日の小さな選び方の中に、その移り変わりはあらわれます。</p>
    <ul class="mc-shift-list">{shift_html}</ul>
  </div>
</div></section>

<section class="band mc-lights"><div class="in">
  <p class="kicker">Five Lights</p>
  <h2 class="sec-h">5つの光 <span>一霊四魂をもとに</span></h2>
  <ol class="mc-l-grid">{lights_html}</ol>
</div></section>

<section class="band mc-appband" id="mc-app"><div class="in">
  <div class="mc-app" aria-live="polite">
    <div class="mc-step" id="mc-start">
      <p class="kicker">Self Check</p>
      <h2 class="mc-app-h">ここ2週間くらいの自分で答えてください</h2>
      <p>正解はありません。「こうありたい」ではなく、いまの自分にいちばん近いものを選ぶと、役に立つ結果になります。答えはこの端末の中だけに保存されます。</p>
      <button type="button" class="btn" id="mc-go">問いをはじめる <span aria-hidden="true">→</span></button>
      <p class="mc-prev" id="mc-prevnote" hidden></p>
    </div>
    <div class="mc-step" id="mc-quiz" hidden>
      <div class="mc-prog"><span id="mc-num">1 / 20</span><div class="mc-bar"><i id="mc-barin"></i></div></div>
      <div class="mc-card" id="mc-card">
        <p class="mc-q-l" id="mc-ql"></p>
        <p class="mc-q" id="mc-q"></p>
      </div>
      <div class="mc-ans" id="mc-ans" role="group" aria-label="答え">
        <button type="button" data-v="4">とてもそう</button><button type="button" data-v="3">ややそう</button><button type="button" data-v="2">どちらとも</button><button type="button" data-v="1">あまり</button><button type="button" data-v="0">ちがう</button>
      </div>
      <button type="button" class="mc-back" id="mc-back">← 前の問いへ</button>
    </div>
    <div class="mc-step" id="mc-res" hidden></div>
  </div>
</div></section>

<section class="band mc-teach"><div class="in">
  <p class="kicker">Roots</p>
  <h2 class="sec-h">土台にした6つの教え</h2>
  <ul class="mc-t-grid">{teach_html}</ul>
  <div class="mc-rel"><p class="mc-rel-h">もっと深く知るためのアプリ</p><ul>{rel_html}</ul></div>
  <p class="mc-note">このページは、自分を見つめ直すための読みものとセルフチェックです。結果は人の優劣や霊性の高さを決めるものではなく、その日の空模様のようなもの。日によって変わって当然です。教えの紹介は、それを大切にしてきた人々の考え方として、Myon編集部が自分の言葉でまとめたものです。心や体の不調がつらいときは、ひとりで抱えず、身近な人や専門家にも相談してください。</p>
</div></section>
<script>window.MC={js_data};</script>
{JS}"""


CSS = """<style>
.mc-hero{padding:clamp(28px,5vw,72px) 0 clamp(20px,3vw,40px);position:relative;overflow:hidden}
.mc-hero::before{content:"";position:absolute;right:-12vw;top:-10vw;width:58vw;height:58vw;max-width:760px;max-height:760px;border-radius:var(--blob);background:radial-gradient(circle at 40% 40%,#F8E27F 0,#F5C2D6 45%,#DCCFF6 75%);opacity:.55;z-index:-1}
.mc-hero-grid{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,.85fr);gap:clamp(20px,4vw,64px);align-items:center}
.mc-h1{font:900 clamp(34px,5.4vw,64px)/1.2 var(--hd);margin:0 0 18px;letter-spacing:.01em}
.mc-h1 small{display:block;font-size:.36em;line-height:1.6;color:var(--mute);margin-top:12px;font-weight:700}
.mc-lead{font-size:clamp(16px,1.6vw,18px);max-width:34em;margin:0 0 26px}
.mc-cta{display:flex;align-items:center;gap:14px 20px;flex-wrap:wrap}
.mc-meta{font:700 14px var(--hd);color:var(--mute)}
.mc-flower{width:100%;max-width:440px;margin:0 auto;display:block;overflow:visible}
.mc-flower .pl{font:900 15px var(--hd);fill:#2A2321}
.mc-spin{animation:mcspin 60s linear infinite}
.mc-spin .pl{display:none}
@keyframes mcspin{to{transform:rotate(360deg)}}
@media (prefers-reduced-motion:reduce){.mc-spin{animation:none}}
.mc-shift{background:var(--soft)}
.mc-two{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);gap:clamp(20px,4vw,56px);align-items:start}
.mc-two>p{margin:0}
.mc-shift-list{list-style:none;margin:0;padding:0;display:grid;gap:10px}
.mc-shift-list li{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:10px;background:#fff;border:2.5px solid var(--ink);border-radius:999px;padding:8px 18px;font:700 15px var(--hd)}
.mc-shift-list .a{color:var(--mute);text-align:right}
.mc-shift-list .ar{color:var(--red)}
.mc-l-grid{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:14px}
.mc-l-grid li{position:relative;padding:22px 18px 20px;border-radius:28px;border:2.5px solid var(--ink);background:var(--bg)}
.mc-l-n{position:absolute;top:-14px;left:16px;width:34px;height:34px;border-radius:50%;background:#fff;border:2.5px solid var(--ink);display:grid;place-items:center;font:20px/1 var(--en)}
.mc-l-name{margin:6px 0 0;display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}
.mc-l-name b{font:900 24px var(--hd)}
.mc-l-name small{font:700 12px var(--hd);color:var(--mute)}
.mc-l-tag{display:inline-block;margin:6px 0 10px;padding:2px 12px;border-radius:999px;background:var(--ink);color:#fff;font:700 13px var(--hd)}
.mc-l-about{margin:0;font-size:14.5px;line-height:1.8}
.mc-appband{background:#33305A;color:#fff}
.mc-app{max-width:720px;margin:0 auto;background:#fff;color:var(--ink);border-radius:36px;border:3px solid var(--ink);box-shadow:10px 10px 0 #F5D66D;padding:clamp(24px,4.5vw,52px)}
.mc-app-h{font:900 clamp(22px,3vw,30px)/1.45 var(--hd);margin:0 0 12px}
.mc-step>p{margin:0 0 20px}
.mc-prev{margin:18px 0 0 !important;font:700 14px var(--hd);color:var(--mute)}
.mc-prog{display:flex;align-items:center;gap:14px;font:700 14px var(--hd);margin-bottom:18px}
.mc-bar{flex:1;height:10px;border-radius:99px;background:var(--soft);border:2px solid var(--ink);overflow:hidden}
.mc-bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#DCCFF6,#F8C4A8,#C9DCB4,#F5C2D6,#F8E27F);transition:width .35s}
.mc-card{border-radius:26px;padding:clamp(20px,3.6vw,34px);background:var(--qbg,#DCCFF6);border:2.5px solid var(--ink);min-height:176px;display:flex;flex-direction:column;justify-content:center}
.mc-card.in{animation:mcin .35s cubic-bezier(.3,1.4,.5,1)}
@keyframes mcin{from{opacity:0;transform:translateY(10px) rotate(-1deg)}}
.mc-q-l{margin:0 0 6px;font:700 13px var(--hd)}
.mc-q{margin:0;font:900 clamp(19px,2.5vw,24px)/1.6 var(--hd)}
.mc-ans{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px;margin:18px 0 6px}
.mc-ans button{min-height:56px;border-radius:18px;border:2.5px solid var(--ink);background:#fff;font:700 14px/1.3 var(--hd);color:var(--ink);cursor:pointer;padding:6px 4px;transition:transform .15s,background .15s}
.mc-ans button:hover{transform:translateY(-2px);background:#F6F3EE}
.mc-ans button.sel{background:var(--ink);color:#fff}
.mc-back{margin-top:8px;background:none;border:0;font:700 14px var(--hd);color:var(--mute);cursor:pointer;padding:8px 0}
.mc-back[disabled]{visibility:hidden}
.mc-r-top{display:grid;grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr);gap:clamp(16px,3vw,32px);align-items:center;margin-bottom:8px}
.mc-r-top .mc-flower{max-width:300px}
.mc-r-k{margin:0;font:700 14px var(--hd);color:var(--mute)}
.mc-r-h{font:900 clamp(24px,3.4vw,34px)/1.4 var(--hd);margin:4px 0 10px}
.mc-r-h b{display:inline-block;padding:0 12px;border-radius:12px;background:var(--hb)}
.mc-bars{list-style:none;margin:20px 0;padding:0;display:grid;gap:8px}
.mc-bars li{display:grid;grid-template-columns:5.5em 1fr 2.6em;align-items:center;gap:10px;font:700 14px var(--hd)}
.mc-bars .t{height:14px;border-radius:99px;background:var(--soft);border:2px solid var(--ink);overflow:hidden}
.mc-bars .t i{display:block;height:100%;background:var(--c)}
.mc-bars .v{text-align:right;color:var(--mute)}
.mc-box{border-radius:24px;border:2.5px solid var(--ink);padding:18px 20px;margin:14px 0;background:var(--b,#fff)}
.mc-box h3{font:900 18px/1.5 var(--hd);margin:0 0 6px}
.mc-box p{margin:0;font-size:15.5px;line-height:1.85}
.mc-pr-h{font:900 clamp(20px,2.6vw,26px)/1.45 var(--hd);margin:30px 0 4px}
.mc-pr-sub{margin:0 0 12px;font-size:15px;color:var(--mute)}
.mc-pr{list-style:none;margin:0;padding:0;display:grid;gap:10px}
.mc-pr li{border:2.5px solid var(--ink);border-radius:22px;padding:16px 18px;background:#fff}
.mc-pr h4{margin:0 0 4px;font:900 17px var(--hd)}
.mc-pr p{margin:0 0 10px;font-size:15px;line-height:1.8}
.mc-pr .mc-src{font:700 12px var(--hd);color:var(--mute);margin:0 0 12px;padding:0;background:none;border:0}
.mc-pick{border:2.5px solid var(--ink);background:#fff;border-radius:999px;min-height:40px;padding:0 16px;font:700 14px var(--hd);cursor:pointer;color:var(--ink)}
.mc-pick.on{background:var(--ink);color:#fff}
.mc-week{margin-top:22px;border-radius:24px;background:var(--soft);padding:18px 20px;border:2.5px dashed var(--ink)}
.mc-week h3{margin:0 0 4px;font:900 17px var(--hd)}
.mc-week p{margin:0 0 12px;font-size:14.5px}
.mc-days{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px}
.mc-days button{aspect-ratio:1;border-radius:50%;border:2.5px solid var(--ink);background:#fff;font:700 13px var(--hd);cursor:pointer;color:var(--ink);padding:0}
.mc-days button.on{background:#F5D66D}
.mc-diff{font:700 14px var(--hd);color:var(--mute);margin:18px 0 0;line-height:1.75}
.mc-r-act{display:flex;gap:10px;flex-wrap:wrap;margin-top:26px}
.mc-r-act .btn{border:0;cursor:pointer}
.mc-r-act .ghost{background:#fff;color:var(--ink);border:2.5px solid var(--ink)}
.mc-t-grid{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}
.mc-t-grid li{background:var(--bg);border-radius:28px;padding:22px 22px 18px;border:2.5px solid var(--ink)}
.mc-t-en{margin:0;font:16px/1 var(--en);color:var(--red)}
.mc-t-grid h3{margin:8px 0 6px;font:900 19px/1.5 var(--hd)}
.mc-t-grid p{margin:0;font-size:14.5px;line-height:1.85}
.mc-rel{margin:34px 0 0}
.mc-rel-h{font:900 17px var(--hd);margin:0 0 10px}
.mc-rel ul{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:8px}
.mc-rel a{display:inline-flex;gap:6px;padding:8px 16px;border-radius:999px;border:2.5px solid var(--ink);text-decoration:none;font:700 14px var(--hd);background:#fff}
.mc-rel a:hover{background:var(--lav)}
.mc-note{margin:30px 0 0;font-size:13.5px;line-height:1.9;color:var(--mute);max-width:52em}
@media (max-width:1000px){.mc-l-grid{grid-template-columns:repeat(2,minmax(0,1fr));row-gap:26px}.mc-t-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:760px){.mc-hero-grid,.mc-two,.mc-r-top{grid-template-columns:1fr}.mc-hero-art{order:-1}.mc-hero-art .mc-flower{max-width:230px}
 .mc-l-grid,.mc-t-grid{grid-template-columns:1fr}.mc-ans{grid-template-columns:1fr}.mc-ans button{min-height:50px;font-size:15px}
 .mc-app{border-radius:28px;box-shadow:6px 6px 0 #F5D66D}.mc-r-top .mc-flower{max-width:240px}}
</style>"""

JS = """<script>
(function(){const D=document,M=window.MC,L=M.L,Q=M.Q,N=Q.length,KEY='myon-michi-v1';
const $=id=>D.getElementById(id),st=$('mc-start'),qz=$('mc-quiz'),rs=$('mc-res');
let ans=[],cur=0;
function load(){try{return JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){return {}}}
function save(o){try{localStorage.setItem(KEY,JSON.stringify(o))}catch(e){}}
function show(el){[st,qz,rs].forEach(x=>x.hidden=x!==el)}
function toApp(){const a=$('mc-app');a.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})}
function ask(){const [li,t]=Q[cur],l=L[li],c=$('mc-card');
 c.style.setProperty('--qbg',l.bg);$('mc-ql').textContent=l.name+'('+l.tag+')';$('mc-q').textContent=t;
 $('mc-num').textContent=(cur+1)+' / '+N;$('mc-barin').style.width=(cur/N*100)+'%';
 D.querySelectorAll('#mc-ans button').forEach(b=>b.classList.toggle('sel',ans[cur]!==undefined&&+b.dataset.v===ans[cur]));
 $('mc-back').disabled=cur===0;c.classList.remove('in');void c.offsetWidth;c.classList.add('in')}
function start(){ans=[];cur=0;show(qz);ask();toApp()}
$('mc-go').onclick=start;
D.querySelectorAll('[data-start]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();if(!qz.hidden)return toApp();start()}));
$('mc-ans').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;ans[cur]=+b.dataset.v;b.classList.add('sel');
 setTimeout(()=>{if(cur<N-1){cur++;ask()}else finish()},170)});
$('mc-back').onclick=()=>{if(cur>0){cur--;ask()}};
function scores(a){const s=[0,0,0,0,0];Q.forEach((q,i)=>s[q[0]]+=a[i]||0);return s.map(x=>Math.round(x/16*100))}
function esc(s){return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c])}
function flower(v){let o='';for(let i=0;i<5;i++){const a=-90+i*72,vv=Math.max(.18,v[i]/100),ry=14+38*vv,cx=120+(ry+4)*Math.cos(a*Math.PI/180),cy=120+(ry+4)*Math.sin(a*Math.PI/180),tx=120+130*Math.cos(a*Math.PI/180),ty=120+130*Math.sin(a*Math.PI/180)+5;
 o+=`<ellipse cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" rx="20" ry="${ry.toFixed(1)}" fill="${L[i].bg}" stroke="#2A2321" stroke-width="3" transform="rotate(${a+90} ${cx.toFixed(1)} ${cy.toFixed(1)})"/><text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" text-anchor="middle" class="pl">${L[i].name}</text>`}
 return `<svg class="mc-flower" viewBox="-34 -26 308 296" role="img" aria-label="5つの光のバランス">${o}<circle cx="120" cy="120" r="17" fill="#F5D66D" stroke="#2A2321" stroke-width="3"/><circle cx="120" cy="120" r="5" fill="#2A2321"/></svg>`}
function finish(){$('mc-barin').style.width='100%';const s=scores(ans),o=load(),h=o.h||[];
 const prev=h.length?h[h.length-1]:null;h.push({d:Date.now(),s:s});o.h=h.slice(-12);save(o);render(s,prev,o)}
function render(s,prev,o){const hi=s.indexOf(Math.max(...s));let lo=s.indexOf(Math.min(...s));const flat=Math.max(...s)-Math.min(...s)<8;if(lo===hi)lo=(hi+1)%5;
 const H=L[hi],W=L[lo];
 let diff='';if(prev){const ch=s.map((x,i)=>[i,x-prev.s[i]]).filter(x=>Math.abs(x[1])>=6).sort((a,b)=>b[1]-a[1]);
  const dd=new Date(prev.d);diff='前回('+(dd.getMonth()+1)+'月'+dd.getDate()+'日)より: '+(ch.length?ch.map(x=>L[x[0]].name+(x[1]>0?' ↑':' ↓')).join('、'):'大きな変化はありません');}
 const bars=L.map((l,i)=>`<li style="--c:${l.col}"><span>${l.name}</span><span class="t"><i style="width:${Math.max(4,s[i])}%"></i></span><span class="v">${s[i]}</span></li>`).join('');
 const pk=o.pick&&o.pick.l===lo?o.pick:null;
 const pr=W.p.map((p,i)=>`<li><h4>${esc(p[0])}</h4><p>${esc(p[1])}</p><p class="mc-src">${esc(p[2])}</p><button type="button" class="mc-pick${pk&&pk.i===i?' on':''}" data-i="${i}">${pk&&pk.i===i?'今週の行にしました':'今週の行にする'}</button></li>`).join('');
 rs.innerHTML=`<div class="mc-r-top"><div>${flower(s)}</div><div><p class="mc-r-k">いま、いちばん輝いている光</p><h2 class="mc-r-h" style="--hb:${H.bg}"><b>${H.name}</b> ${H.tag}</h2><p>${esc(flat?'5つの光が、ほぼ同じ明るさでそろっています。どれかを伸ばすより、いまの調和を保つことが今週のテーマ。下の「行」は、気になるものを一つだけ選んでください。':H.strong)}</p>${diff?`<p class="mc-diff">${esc(diff)}</p>`:''}</div></div>
 <ul class="mc-bars" aria-label="5つの光の明るさ(100が最大)">${bars}</ul>
 <div class="mc-box" style="--b:${W.bg}"><h3>磨きどきの光: ${W.name}(${W.tag})</h3><p>${esc(W.grow)}</p></div>
 <h3 class="mc-pr-h">今週ためせる「行」</h3><p class="mc-pr-sub">一つだけ選んで、7日間つづけてみましょう。できた日に印をつけられます。</p>
 <ul class="mc-pr" id="mc-pr">${pr}</ul>
 <div class="mc-week" id="mc-week" ${pk?'':'hidden'}></div>
 <div class="mc-r-act"><button type="button" class="btn" id="mc-share">結果をシェア</button><button type="button" class="btn ghost" id="mc-again">もう一度答える</button></div>
 <p class="mc-diff">数字は人と比べるものではなく、いまのあなたの空模様です。1〜2週間あけて答え直すと、変化が見えてきます。</p>`;
 show(rs);toApp();week(o,lo);
 $('mc-pr').addEventListener('click',e=>{const b=e.target.closest('.mc-pick');if(!b)return;const oo=load();oo.pick={l:lo,i:+b.dataset.i,d:Date.now(),done:[]};save(oo);
  D.querySelectorAll('.mc-pick').forEach(x=>{const on=x===b;x.classList.toggle('on',on);x.textContent=on?'今週の行にしました':'今週の行にする'});week(oo,lo)});
 $('mc-again').onclick=start;
 $('mc-share').onclick=()=>{const t='アセンションの羅針盤|いま輝いている光は「'+H.name+'('+H.tag+')」、磨きどきは「'+W.name+'」でした',u=location.origin+location.pathname;
  if(navigator.share)navigator.share({title:'アセンションの羅針盤',text:t,url:u}).catch(()=>{});else if(navigator.clipboard)navigator.clipboard.writeText(t+' '+u).then(()=>{$('mc-share').textContent='コピーしました'})}}
function week(o,lo){const w=$('mc-week'),pk=o.pick;if(!w)return;if(!pk||pk.l!==lo){w.hidden=true;return}
 const p=L[pk.l].p[pk.i],days=['1','2','3','4','5','6','7'];
 w.innerHTML=`<h3>今週の行: ${esc(p[0])}</h3><p>できた日を押して印をつけましょう(この端末に保存されます)。</p><div class="mc-days">${days.map((d,i)=>`<button type="button" data-d="${i}" class="${pk.done.indexOf(i)>=0?'on':''}" aria-pressed="${pk.done.indexOf(i)>=0}">${d}日目</button>`).join('')}</div>`;
 w.hidden=false;w.querySelectorAll('button').forEach(b=>b.onclick=()=>{const oo=load(),k=+b.dataset.d,j=oo.pick.done.indexOf(k);if(j>=0)oo.pick.done.splice(j,1);else oo.pick.done.push(k);save(oo);
  const on=j<0;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)})}
const o=load();if(o.h&&o.h.length){const last=o.h[o.h.length-1],d=new Date(last.d),n=$('mc-prevnote');n.hidden=false;
 n.innerHTML='前回は'+(d.getMonth()+1)+'月'+d.getDate()+'日に答えています。 <button type="button" class="mc-back" id="mc-last" style="margin:0;padding:0;text-decoration:underline">前回の結果を見る</button>';
 $('mc-last').onclick=()=>{const h=load().h;render(h[h.length-1].s,h.length>1?h[h.length-2]:null,load())}}
})();
</script>"""
