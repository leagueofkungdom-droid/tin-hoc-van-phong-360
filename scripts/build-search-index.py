import json
import re
from pathlib import Path
from urllib.parse import quote

ROOT = Path(__file__).resolve().parents[1]
def build():
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    match = re.search(r"const guides\s*=\s*", html)
    if not match:
        raise ValueError("Missing office dataset")
    guides, _ = json.JSONDecoder().raw_decode(html[match.end():])
    rows = [{"id": g["id"], "domain": "tin-hoc", "category": g["cat"],
             "title": g["title"], "keywords": " ".join(str(g.get(k, "")) for k in ("aliases", "key", "group")),
             "summary": g.get("when", ""), "url": "index.html?q=" + quote(g["title"], safe="")} for g in guides]
    for path in sorted((ROOT / "data/articles").glob("*.json")):
        a = json.loads(path.read_text(encoding="utf-8"))
        if a["id"] != path.stem or not re.fullmatch(r"[a-z0-9-]+", a["id"]):
            raise ValueError(f"Invalid article ID: {path}")
        rows.append({"id": a["id"], "domain": a["domain"], "category": a["category"],
                     "title": a["title"], "keywords": " ".join(a.get("keywords", [])),
                     "summary": a["summary"], "url": "article.html?id=" + quote(a["id"], safe="")})
    if len({r["id"] for r in rows}) != len(rows):
        raise ValueError("Duplicate article ID")
    if len(guides) < 300:
        raise ValueError("Office dataset unexpectedly reduced")
    target = ROOT / "data/search-index.json"
    target.write_text(json.dumps(rows, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Indexed {len(rows)} articles")

if __name__ == "__main__":
    build()
