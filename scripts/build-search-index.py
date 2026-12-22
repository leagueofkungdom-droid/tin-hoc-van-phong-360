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
    page = f"""<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{e(a['title'])} – Tra Cứu 360</title><meta name="description" content="{e(a['summary'])}"><link rel="canonical" href="{BASE+url}"><link rel="icon" href="../tracuu360-icon.svg"><style>body{{font:17px/1.7 system-ui;color:#18334e;background:#f4f7fa;margin:0}}main{{max-width:800px;margin:auto;padding:24px;background:white}}p{{white-space:pre-line}}a{{color:#1769aa}}</style></head><body><main><a href="../tracuu360.html">← Tra Cứu 360</a><p>{e(a['category'])}</p><h1>{e(a['title'])}</h1><p><strong>{e(a['summary'])}</strong></p>{body}<h2>Nguồn tham khảo</h2><ul>{sources}</ul><p>Cập nhật: {e(a['updated'])}</p><a href="../article.html?id={e(a['id'])}">Xem bản đầy đủ và liên kết nguồn</a></main></body></html>"""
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

def build():
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    match = re.search(r"const guides\s*=\s*", html)
    if not match:
        raise ValueError("Missing office dataset")
    guides, _ = json.JSONDecoder().raw_decode(html[match.end():])
    rows = [{"id": g["id"], "domain": "tin-hoc", "category": g["cat"],
             "title": g["title"], "keywords": " ".join(str(g.get(k, "")) for k in ("aliases", "key", "group")),
             "summary": g.get("when", ""), "url": "index.html?q=" + quote(g["title"], safe="")} for g in guides]
    urls = ["tracuu360.html"]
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
