#!/usr/bin/env python3
"""スピリチュアルのしるべ: content/posts/*.md から静的サイトを作る。

使い方: python3 build.py
- 記事: content/posts/YYYY-MM-DD-slug.md (先頭に YAML の front matter)
- 出力: index.html, page/N/, posts/<slug>/, tags/<tag>/, feed.xml, sitemap.xml, about/, privacy/
"""
import html, json, math, os, re, shutil, sys
from datetime import datetime, timezone, timedelta

try:
    import markdown, yaml
except ImportError:
    sys.exit("pip install markdown pyyaml --break-system-packages を実行してください")

ROOT = os.path.dirname(os.path.abspath(__file__))
SITE = {
    "name": "スピリチュアルのしるべ",
    "tagline": "いま話題のスピリチュアルを、やさしく、地に足をつけて。",
    "url": "https://spirit.u-aim.com",
    "author": "しるべ編集部",
    "per_page": 12,
}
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
        meta["slug"] = meta.get("slug") or fn[11:-3]
        meta["date"] = str(meta["date"])
        meta["tags"] = meta.get("tags") or []
        meta["sources"] = meta.get("sources") or []
        if meta.get("draft"):
            continue
        body = markdown.markdown(m.group(2), extensions=["extra", "toc", "sane_lists"])
        meta["html"] = body
        meta["text_len"] = len(re.sub(r"<[^>]+>", "", body))
        posts.append(meta)
    posts.sort(key=lambda p: (p["date"], p["slug"]), reverse=True)
    return posts


def page(title, body, desc="", path="/", og_type="website", extra_head=""):
    full = f"{title}｜{SITE['name']}" if title != SITE["name"] else title
    url = SITE["url"] + path
    return f"""<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{esc(full)}</title>
<meta name="description" content="{esc(desc or SITE['tagline'])}">
<link rel="canonical" href="{esc(url)}">
<meta property="og:title" content="{esc(full)}">
<meta property="og:description" content="{esc(desc or SITE['tagline'])}">
<meta property="og:type" content="{og_type}">
<meta property="og:url" content="{esc(url)}">
<meta property="og:site_name" content="{esc(SITE['name'])}">
<meta name="twitter:card" content="summary">
<link rel="alternate" type="application/rss+xml" title="{esc(SITE['name'])}" href="/feed.xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Shippori+Mincho+B1:wght@600;800&family=Zen+Kaku+Gothic+New:wght@400;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/style.css">
{extra_head}</head>
<body>
<header class="site"><div class="in">
  <a class="logo" href="/">{esc(SITE['name'])}</a>
  <nav><a href="/">記事一覧</a><a href="/about/">このサイトについて</a></nav>
</div></header>
<main class="in">
{body}
</main>
<footer class="site"><div class="in">
  <p>{esc(SITE['name'])}は、話題のテーマを紹介する読みものです。占いやスピリチュアルの内容は楽しみ方のひとつとしてお読みください。体や心の不調、お金の判断は、専門家にご相談ください。</p>
  <p><a href="/about/">このサイトについて</a> ・ <a href="/privacy/">プライバシーポリシー</a> ・ <a href="/feed.xml">RSS</a> ・ <a href="https://app.u-aim.com/">U-AIM APP</a></p>
  <p>&copy; {datetime.now(JST).year} {esc(SITE['name'])}</p>
</div></footer>
</body>
</html>
"""


def fmt_date(d):
    y, m, dd = d.split("-")
    return f"{int(y)}年{int(m)}月{int(dd)}日"


def card(p):
    tags = "".join(f'<a class="tag" href="/tags/{esc(t)}/">{esc(t)}</a>' for t in p["tags"][:3])
    return (f'<article class="card"><a class="cl" href="/posts/{esc(p["slug"])}/">'
            f'<time datetime="{p["date"]}">{fmt_date(p["date"])}</time>'
            f'<h2>{esc(p["title"])}</h2><p>{esc(p["description"])}</p></a>'
            f'<div class="tags">{tags}</div></article>')


def write(path, text):
    full = os.path.join(ROOT, path.strip("/"), "index.html") if not path.endswith((".xml", ".html")) else os.path.join(ROOT, path.strip("/"))
    os.makedirs(os.path.dirname(full), exist_ok=True)
    open(full, "w", encoding="utf-8").write(text)


def yt_embed(vid):
    vid = re.sub(r"[^A-Za-z0-9_-]", "", vid)
    return (f'<div class="yt"><iframe src="https://www.youtube-nocookie.com/embed/{vid}" title="YouTube動画" loading="lazy" '
            f'allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>')


def post_page(p, prev, nxt, related):
    src = ""
    if p["sources"]:
        items = "".join(
            f'<li><a href="{esc(s["url"])}" rel="nofollow noopener" target="_blank">{esc(s.get("title", s["url"]))}</a>'
            + (f'<span>{esc(s["channel"])}</span>' if s.get("channel") else "") + "</li>"
            for s in p["sources"])
        src = f'<section class="src"><h2>話題のきっかけ・参考</h2><ul>{items}</ul><p class="note">動画の内容は各チャンネルのものです。この記事は、話題になっているテーマについて編集部が独自にまとめたものです。</p></section>'
    embed = yt_embed(p["youtube"]) if p.get("youtube") else ""
    rel = "".join(card(r) for r in related)
    nav = ""
    if prev or nxt:
        nav = '<nav class="pn">' + (f'<a href="/posts/{esc(nxt["slug"])}/">← {esc(nxt["title"])}</a>' if nxt else "<span></span>") + \
              (f'<a href="/posts/{esc(prev["slug"])}/">{esc(prev["title"])} →</a>' if prev else "") + "</nav>"
    tags = "".join(f'<a class="tag" href="/tags/{esc(t)}/">{esc(t)}</a>' for t in p["tags"])
    ld = json.dumps({"@context": "https://schema.org", "@type": "Article", "headline": p["title"],
                     "datePublished": p["date"], "description": p["description"],
                     "author": {"@type": "Organization", "name": SITE["author"]},
                     "mainEntityOfPage": SITE["url"] + f"/posts/{p['slug']}/"}, ensure_ascii=False)
    body = f"""<article class="post">
<header><time datetime="{p['date']}">{fmt_date(p['date'])}</time><h1>{esc(p['title'])}</h1><p class="lede">{esc(p['description'])}</p><div class="tags">{tags}</div></header>
{embed}
<div class="body">{p['html']}</div>
{src}
</article>
{nav}
{('<section class="rel"><h2>あわせて読みたい</h2><div class="grid">' + rel + '</div></section>') if rel else ''}"""
    return page(p["title"], body, p["description"], f"/posts/{p['slug']}/", "article",
                f'<script type="application/ld+json">{ld}</script>\n')


def build():
    posts = load_posts()
    # 古い出力を消す
    for d in ("posts", "page", "tags"):
        shutil.rmtree(os.path.join(ROOT, d), ignore_errors=True)

    for i, p in enumerate(posts):
        prev = posts[i + 1] if i + 1 < len(posts) else None
        nxt = posts[i - 1] if i > 0 else None
        related = [q for q in posts if q is not p and set(q["tags"]) & set(p["tags"])][:3]
        if len(related) < 3:
            related += [q for q in posts if q is not p and q not in related][: 3 - len(related)]
        write(f"/posts/{p['slug']}/", post_page(p, prev, nxt, related))

    pages = max(1, math.ceil(len(posts) / SITE["per_page"]))
    for n in range(1, pages + 1):
        chunk = posts[(n - 1) * SITE["per_page"]: n * SITE["per_page"]]
        hero = f'<section class="hero"><h1>{esc(SITE["name"])}</h1><p>{esc(SITE["tagline"])}</p></section>' if n == 1 else f'<h1 class="ph">記事一覧 {n}ページ目</h1>'
        pager = '<nav class="pager">' + "".join(
            f'<a href="{"/" if k == 1 else f"/page/{k}/"}"' + (' aria-current="page"' if k == n else "") + f'>{k}</a>'
            for k in range(1, pages + 1)) + "</nav>" if pages > 1 else ""
        grid = "".join(card(p) for p in chunk) or '<p>記事はまだありません。</p>'
        html_ = page(SITE["name"] if n == 1 else f"記事一覧 {n}ページ目", hero + f'<div class="grid">{grid}</div>' + pager,
                     path="/" if n == 1 else f"/page/{n}/")
        if n == 1:
            open(os.path.join(ROOT, "index.html"), "w", encoding="utf-8").write(html_)
        else:
            write(f"/page/{n}/", html_)

    tags = {}
    for p in posts:
        for t in p["tags"]:
            tags.setdefault(t, []).append(p)
    for t, ps in tags.items():
        write(f"/tags/{t}/", page(f"「{t}」の記事", f'<h1 class="ph">「{esc(t)}」の記事</h1><div class="grid">' + "".join(card(p) for p in ps) + "</div>",
                                  f"{t}に関する記事の一覧", f"/tags/{t}/"))

    write("/about/", page("このサイトについて", """<article class="post"><header><h1>このサイトについて</h1></header><div class="body">
<p>スピリチュアルのしるべは、YouTube などでいま話題になっているスピリチュアルのテーマを取り上げ、その意味や楽しみ方をやさしくまとめる読みものサイトです。</p>
<h2>編集の方針</h2>
<ul><li>動画の内容をそのまま書き写すことはしません。話題のテーマについて、伝統的な解釈や一般的な考え方を編集部が独自にまとめます。</li>
<li>話題のきっかけになった動画は、出典として記事の最後にリンクで紹介します。</li>
<li>「必ず〜になる」「病気が治る」「お金が入る」といった断定はしません。</li>
<li>心身の不調やお金のことは、スピリチュアルだけに頼らず専門家に相談することをおすすめします。</li></ul>
<p>記事はAIの助けを借りて作成しています。誤りに気づいた場合は、記事の修正に努めます。</p>
</div></article>""", "スピリチュアルのしるべの編集方針", "/about/"))
    write("/privacy/", page("プライバシーポリシー", """<article class="post"><header><h1>プライバシーポリシー</h1></header><div class="body">
<h2>アクセス解析・広告について</h2>
<p>当サイトでは、今後 Google アナリティクスなどのアクセス解析や、Google アドセンスなどの第三者配信の広告サービスを利用する場合があります。これらのサービスは、ユーザーの興味に応じた広告を表示するために Cookie を使用することがあります。Cookie を無効にする方法や Google の広告に関する詳細は、<a href="https://policies.google.com/technologies/ads?hl=ja" rel="noopener">Google の広告に関するポリシー</a>をご覧ください。</p>
<h2>埋め込み動画について</h2>
<p>記事内の YouTube 動画は、プライバシー強化モード(youtube-nocookie.com)で埋め込んでいます。再生した場合、YouTube(Google)のポリシーが適用されます。</p>
<h2>免責事項</h2>
<p>当サイトの内容は、話題のテーマを紹介する読みものです。内容の正確性や有用性を保証するものではなく、当サイトの情報によって生じたいかなる損害についても責任を負いかねます。</p>
</div></article>""", "プライバシーポリシーと免責事項", "/privacy/"))

    now = datetime.now(JST).strftime("%a, %d %b %Y %H:%M:%S +0900")
    items = "".join(
        f"<item><title>{esc(p['title'])}</title><link>{SITE['url']}/posts/{esc(p['slug'])}/</link>"
        f"<guid>{SITE['url']}/posts/{esc(p['slug'])}/</guid>"
        f"<pubDate>{datetime.strptime(p['date'], '%Y-%m-%d').strftime('%a, %d %b %Y')} 07:00:00 +0900</pubDate>"
        f"<description>{esc(p['description'])}</description></item>" for p in posts[:30])
    open(os.path.join(ROOT, "feed.xml"), "w", encoding="utf-8").write(
        f'<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>{esc(SITE["name"])}</title>'
        f'<link>{SITE["url"]}/</link><description>{esc(SITE["tagline"])}</description><language>ja</language>'
        f'<lastBuildDate>{now}</lastBuildDate>{items}</channel></rss>\n')
    urls = [f"{SITE['url']}/", f"{SITE['url']}/about/"] + [f"{SITE['url']}/posts/{p['slug']}/" for p in posts]
    open(os.path.join(ROOT, "sitemap.xml"), "w", encoding="utf-8").write(
        '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
        + "".join(f"<url><loc>{esc(u)}</loc></url>" for u in urls) + "</urlset>\n")
    print(f"OK: {len(posts)} 記事, {len(tags)} タグ")


if __name__ == "__main__":
    build()
