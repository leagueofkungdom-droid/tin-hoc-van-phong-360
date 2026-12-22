import json
from html import escape
import xml.etree.ElementTree as ET
import re
from pathlib import Path
from urllib.parse import quote

ROOT = Path(__file__).resolve().parents[1]
BASE = "https://leagueofkungdom-droid.github.io/tin-hoc-van-phong-360/"
def static_page(a):
    e = lambda v: escape(str(v), quote=True)
    url = "articles/" + a["id"] + ".html"
    body = "".join("<h2>"+e(s["heading"])+"</h2><p>"+e(s["text"])+"</p>" for s in a["sections"])
    sources = "".join("<li>"+e(s["title"])+"</li>" for s in a.get("sources", []))
    page = f"""<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{e(a['title'])} – Tra Cứu 360</title><meta name="description" content="{e(a['summary'])}"><link rel="canonical" href="{BASE+url}"><link rel="icon" href="../tracuu360-icon.svg"><style>body{{font:17px/1.7 system-ui;color:#18334e;background:#f4f7fa;margin:0}}main{{max-width:800px;margin:auto;padding:24px;background:white}}p{{white-space:pre-line}}a{{color:#1769aa}}</style></head><body><main><a href="../">← Tra Cứu 360</a><p>{e(a['category'])}</p><h1>{e(a['title'])}</h1><p><strong>{e(a['summary'])}</strong></p>{body}<h2>Nguồn tham khảo</h2><ul>{sources}</ul><p>Cập nhật: {e(a['updated'])}</p><a href="../article.html?id={e(a['id'])}">Xem bản đầy đủ và liên kết nguồn</a></main></body></html>"""
    target = ROOT / url
    target.parent.mkdir(exist_ok=True)
    target.write_text(page, encoding="utf-8")
    return url

def update_sitemap(urls):
    path = ROOT / "sitemap.xml"
    ns = "http://www.sitemaps.org/schemas/sitemap/0.9"
    ET.register_namespace("", ns)
    tree = ET.parse(path)
    root = tree.getroot()
    for node in list(root):
        loc = node.find(f"{{{ns}}}loc")
        if loc is not None and loc.text.startswith(BASE+"article.html?id="):
            root.remove(node)
    existing = {n.text for n in root.iter(f"{{{ns}}}loc")}
    for url in sorted(set(urls)):
        if BASE+url not in existing:
            ET.SubElement(ET.SubElement(root, f"{{{ns}}}url"), f"{{{ns}}}loc").text = BASE+url
    ET.indent(tree)
    tree.write(path, encoding="utf-8", xml_declaration=True)


def guide_page(g, guides):
    e = lambda x: escape(str(x), quote=True)
    cat = g["cat"]
    title = e(g["title"])
    gid = g["id"]
    cat_url = cat.lower() + ".html"
    key = e(g.get("key", ""))
    steps = "".join("<li>"+e(t)+"</li>" for t in g["steps"])
    related = [x for x in guides if x["cat"] == cat and x["id"] != gid and x.get("group") == g.get("group")][:4]
    links = "".join('<li><a href="'+e(x["id"])+'.html">'+e(x["title"])+"</a></li>" for x in related)
    source = g.get("source", "")
    src = '<p>Nguồn tham khảo: <a href="'+e(source)+'" rel="noopener noreferrer">Tài liệu chính thức</a></p>' if isinstance(source,str) and source.startswith("https://") else ""
    keyrow = '<div class="key-row"><code id="guideKey">'+key+'</code><button id="copyKey" type="button" hidden>Sao chép</button></div>' if key else ""
    return f"""<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{title} – {e(cat)} | Tra Cứu 360</title><meta name="description" content="{e(g.get('when') or g['title'])}"><link rel="canonical" href="{BASE}{gid}.html"><link rel="icon" href="tracuu360-icon.svg"><link rel="stylesheet" href="huong-dan.css"></head><body>
<header class="article-top"><div class="wrap"><a class="site-brand" href="./">TRA CỨU 360</a><a class="home-action" href="tin-hoc.html">Tìm hướng dẫn khác</a></div></header>
<main class="article-main"><nav class="crumbs" aria-label="Đường dẫn"><a href="./">Trang chủ</a> › <a href="tin-hoc.html">Tin học</a> › <a href="{cat_url}">{e(cat)}</a> › <span aria-current="page">{title}</span></nav>
<article class="article-body" data-guide-id="{gid}"><div class="tag">{e(cat)} · {e(g['type'])}</div><h1>{title}</h1><p>{e(g.get('when',''))}</p>{keyrow}<h2>Các bước thực hiện</h2><ol>{steps}</ol><p class="quality-example"><strong>Ví dụ:</strong> {e(g['example'])}</p><div class="note"><strong>Lưu ý:</strong> {e(g['note'])}</div>{src}
<div class="article-actions"><button type="button" id="saveGuide" aria-pressed="false" hidden>♡ Lưu yêu thích</button><a class="article-btn" href="tin-hoc.html">Tra cứu vấn đề khác</a></div><section><h2>Hướng dẫn liên quan</h2><ul class="related-list">{links}</ul></section><p><a href="{cat_url}">Xem tất cả hướng dẫn {e(cat)}</a></p></article><footer class="article-foot"><b>Tra Cứu 360</b><p>Hướng dẫn miễn phí bằng tiếng Việt. Menu và tính năng có thể khác tùy phiên bản phần mềm. Bài yêu thích lưu trên trình duyệt này.</p></footer></main>
<script src="guide-actions.js" defer></script></body></html>"""

def sync_office(guides):
    for g in guides:
        (ROOT / (g["id"] + ".html")).write_text(guide_page(g, guides), encoding="utf-8")
    for cat in ("Word","Excel","PowerPoint","Windows"):
        items = [g for g in guides if g["cat"] == cat]
        e = lambda x: escape(str(x), quote=True)
        groups = {}
        for g in items:
            groups.setdefault(g.get("group") or g["type"], []).append(g)
        sections = []
        for name, rows in groups.items():
            links = "".join('<li><a href="'+e(g["id"])+'.html">'+e(g["title"])+'<span class="listing-type">'+e(g["type"])+'</span></a></li>' for g in rows)
            sections.append('<section><h2>'+e(name)+' ('+str(len(rows))+')</h2><ul class="listing">'+links+'</ul></section>')
        nav = " ".join('<a href="'+k.lower()+'.html"'+(' aria-current="page"' if k==cat else '')+'>'+k+'</a>' for k in ("Word","Excel","PowerPoint","Windows"))
        page = f"""<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Hướng dẫn {cat} | Tra Cứu 360</title><meta name="description" content="{len(items)} hướng dẫn {cat} bằng tiếng Việt."><link rel="canonical" href="{BASE}{cat.lower()}.html"><link rel="stylesheet" href="huong-dan.css"><link rel="icon" href="tracuu360-icon.svg"></head><body><header class="article-top"><div class="wrap"><a class="site-brand" href="./">TRA CỨU 360</a><a class="home-action" href="tin-hoc.html">Tìm hướng dẫn khác</a></div></header><main class="article-main"><nav class="crumbs"><a href="./">Trang chủ</a> › <a href="tin-hoc.html">Tin học</a> › {cat}</nav><div class="category-body"><h1>Hướng dẫn {cat}</h1><p>{len(items)} hướng dẫn từng bước bằng tiếng Việt.</p><nav class="category-links" aria-label="Danh mục">{nav}</nav>{''.join(sections)}</div></main></body></html>"""
        (ROOT / (cat.lower()+".html")).write_text(page,encoding="utf-8")
    print(f"Synchronized {len(guides)} office pages and 4 category pages")

def build():
    html = (ROOT / "tin-hoc.html").read_text(encoding="utf-8")
    match = re.search(r"const guides\s*=\s*", html)
    if not match:
        raise ValueError("Missing office dataset")
    guides, _ = json.JSONDecoder().raw_decode(html[match.end():])
    if any(not g.get(k) for g in guides for k in ("id", "cat", "type", "title", "steps", "note", "example")) or any(not re.fullmatch(r"[a-z0-9-]+", g["id"]) for g in guides):
        raise ValueError("Incomplete office guide")
    if len({g["id"] for g in guides}) != len(guides):
        raise ValueError("Duplicate office guide ID")
    sync_office(guides)
    rows = [{"id": g["id"], "domain": "tin-hoc", "category": g["cat"],
             "title": g["title"], "keywords": " ".join(str(g.get(k, "")) for k in ("aliases", "key", "group")),
             "summary": g.get("when", ""), "url": "tin-hoc.html?q=" + quote(g["title"], safe="")} for g in guides]
    urls = ["", "tin-hoc.html"] + [g["id"]+".html" for g in guides]
    for path in sorted((ROOT / "data/articles").glob("*.json")):
        a = json.loads(path.read_text(encoding="utf-8"))
        if a["id"] != path.stem or not re.fullmatch(r"[a-z0-9-]+", a["id"]):
            raise ValueError(f"Invalid article ID: {path}")
        url = static_page(a)
        urls.extend([url, "category.html?domain="+quote(a["domain"], safe="")])
        rows.append({"id": a["id"], "domain": a["domain"], "category": a["category"],
                     "title": a["title"], "keywords": " ".join(a.get("keywords", [])),
                     "summary": a["summary"], "url": url})
    if len({r["id"] for r in rows}) != len(rows):
        raise ValueError("Duplicate article ID")
    if len(guides) < 605:
        raise ValueError("Office dataset unexpectedly reduced")
    target = ROOT / "data/search-index.json"
    target.write_text(json.dumps(rows, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    update_sitemap(urls)
    print(f"Indexed {len(rows)} articles")

if __name__ == "__main__":
    build()
