# Myon Natural (/natural/) の記事の足し方

spirit.u-aim.com/natural/ は、Myon の中にある、ナチュラル・オーガニック専門の一角です。見た目は Myon 本体と別(assets/natural.css、生成は natural.py)。

## ファイル

`content/natural/YYYY-MM-DD-slug.md` を作って `python3 build.py`(コミット前に `git checkout __pycache__`)。

```
---
title: 32〜45字。検索される言葉を前半に
date: 2026-12-13
description: 80〜120字の要約
theme: table   # table(食卓) / home(住まい) / skin(素肌)
motif: sprout  # sprout / jar / bottle / lemon / leaf / wheat(省略するとテーマの絵)
cover: 有機JAS # 絵に貼る2〜8文字
lead: 記事の冒頭に大きく出す1〜2文
sources:       # 確かめた資料(省庁・自治体・認証団体など)。記事の最後に出る
  - name: 農林水産省「有機食品の検査認証制度」
    url: https://www.maff.go.jp/j/jas/jas_kikaku/yuuki.html
products:      # 化粧品・肌の記事以外は毎回1〜3個。本文に {{product 0}} で置く。PR表記は自動
  - name: 一般名
    keyword: ショップで検索する言葉
    note: この記事の流れでなぜ役立つかを1文
---
```

## 書き方の約束

- 暮らしの工夫と選び方が中心。食品・化粧品・サプリなどで「体に効く」「治る」「〜が消える」「免疫が上がる」とは書かない(薬機法・景品表示法)。「オーガニックだから体にいい」「天然だから安全」とも書かない。
- 制度・表示・数字は、省庁や自治体、認証団体の資料で確かめてから書き、sources に載せる。確かめられないことは書かない。
- 肌や体の話では「合わないときは使うのをやめ、専門家に相談を」を添える。
- 構成: 導入 → しくみ・決まり → 選び方・使い方(表や箇条書き) → 「気にしすぎなくても大丈夫」 → まとめ(3点)。本文 2,500〜4,000字、です・ます調。
- 商品は、化粧品・肌の記事以外は毎回1〜3個、一般名で。本文の流れに合う段落のあとに置き、2つ続けて並べない。効き目の約束、医薬品・サプリ、高額な商品は載せない。化粧品の記事には商品を載せない。
- 記事どうしは `/natural/<slug>/` でリンクする。
