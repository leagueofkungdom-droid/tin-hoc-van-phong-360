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

def sync_office(guides):
    for g in guides:
        path = ROOT / (g["id"] + ".html")
        if not path.exists():
            title = escape(g["title"])
            key = escape(g.get("key", ""))
            page = f'<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{title} – Tra Cứu 360</title><link rel="canonical" href="{BASE}{g["id"]}.html"><style>body{{font:17px/1.7 system-ui;max-width:800px;margin:auto;padding:24px;color:#18334e}}a{{color:#1769aa}}</style></head><body><a href="tin-hoc.html">← Tin học văn phòng</a><h1>{title}</h1><p id="guideKey">{key}</p><h2>Các bước thực hiện</h2><ol></ol><div class="note"></div></body></html>'
        else:
            page = path.read_text(encoding="utf-8")
        steps = "<h2>Các bước thực hiện</h2><ol>" + "".join("<li>"+escape(t)+"</li>" for t in g["steps"]) + "</ol>"
        page, n = re.subn(r"<h2>Các bước thực hiện</h2>\s*<ol>.*?</ol>", lambda m: steps, page, count=1, flags=re.S)
        if n != 1:
            raise ValueError("Missing steps: "+g["id"])
        note = '<div class="note"><strong>Lưu ý:</strong> '+escape(g["note"])+'</div>'
        page, n = re.subn(r'<div class="note">.*?</div>', lambda m: note, page, count=1, flags=re.S)
        if n != 1:
            raise ValueError("Missing note: "+g["id"])
        page = re.sub(r'<p class="quality-example">.*?</p>', '', page, flags=re.S)
        page = page.replace(note, '<p class="quality-example"><strong>Ví dụ:</strong> '+escape(g["example"])+'</p>'+note, 1)
        page = re.sub(r\'(<[^>]+id="guideKey"[^>]*>).*?(</[^>]+>)\', lambda m: m[1]+escape(g.get("key", ""))+m[2], page, count=1, flags=re.S)
        path.write_text(page, encoding="utf-8")
    print(f"Synchronized {len(guides)} office pages")

def build():
    html = (ROOT / "tin-hoc.html").read_text(encoding="utf-8")
    match = re.search(r"const guides\s*=\s*", html)
    if not match:
        raise ValueError("Missing office dataset")
    guides, _ = json.JSONDecoder().raw_decode(html[match.end():])
    if any(not g.get(k) for g in guides for k in ("steps", "note", "example")):
        raise ValueError("Incomplete office guide")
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
    if len(guides) < 300:
        raise ValueError("Office dataset unexpectedly reduced")
    target = ROOT / "data/search-index.json"
    target.write_text(json.dumps(rows, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    update_sitemap(urls)
    print(f"Indexed {len(rows)} articles")

if __name__ == "__main__":
    build()
