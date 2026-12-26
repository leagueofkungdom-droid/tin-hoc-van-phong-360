"""Full catalog acceptance: compare every generated guide to its source record."""
import json, re, unicodedata, xml.etree.ElementTree as ET
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit, unquote
ROOT=Path(__file__).resolve().parents[1]
BASE="https://tracuu365.github.io/"
def slug(s):
    return re.sub(r"[^a-z0-9]+","-",unicodedata.normalize("NFD",s.lower().replace("đ","d")).encode("ascii","ignore").decode()).strip("-")
class Page(HTMLParser):
    def __init__(self, content):
        super().__init__(convert_charrefs=True)
        self.links=[]; self.canon=[]; self.text=[]; self.capture=None; self.buf=[]; self.h1=[]; self.steps=[]; self.in_ol=False; self.keys=[]; self.ids=[]
        self.feed(content)
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if "id" in a:self.ids.append(a["id"])
        if tag=="a" and "href" in a:self.links.append(a["href"])
        if tag=="link" and a.get("rel")=="canonical":self.canon.append(a.get("href"))
        if tag=="ol":self.in_ol=True
        if tag=="h1" or (tag=="li" and self.in_ol) or a.get("id")=="guideKey":
            self.capture=tag;self.buf=[]
    def handle_data(self,d):
        self.text.append(d)
        if self.capture:self.buf.append(d)
    def handle_endtag(self,tag):
        if tag==self.capture:
            v="".join(self.buf)
            if tag=="h1":self.h1.append(v)
            elif tag=="li":self.steps.append(v)
            else:self.keys.append(v)
            self.capture=None
        if tag=="ol":self.in_ol=False
def page(path):return Page((ROOT/path).read_text(encoding="utf-8"))
def internal(p, path):
    for href in p.links:
        u=urlsplit(href)
        if u.scheme or u.netloc or not u.path:continue
        target=(ROOT/path).parent/unquote(u.path)
        assert target.exists(), (path,href)
raw=(ROOT/"data/office-guides.js").read_text(encoding="utf-8")
guides,_=json.JSONDecoder().raw_decode(raw[raw.index("const guides=")+13:])
index=json.loads((ROOT/"data/search-index.json").read_text())
indexed={x["id"]:x for x in index}
urls={el.text for el in ET.parse(ROOT/"sitemap.xml").getroot().iter("{http://www.sitemaps.org/schemas/sitemap/0.9}loc")}
assert len(guides)>=791
assert len({x["id"] for x in guides})==len(guides)
assert len({(x["cat"],slug(x["title"])) for x in guides})==len(guides)
assert len([x for x in index if x["domain"]=="tin-hoc"])==len(guides)
steps=0
for g in guides:
    path=g["id"]+".html";p=page(path)
    html=(ROOT/path).read_text(encoding="utf-8")
    # VLOOKUP v4 is intentionally authored, not emitted from the generic template.
    # Verify its richer contract instead of requiring the generic page's exact prose.
    if g["id"] == "excel-tra-cuu-du-lieu-bang-vlookup":
        assert "<!-- custom-guide:vlookup-v4 -->" in html, path
        assert len(p.h1)==1 and "VLOOKUP" in p.h1[0], path
        formula = re.search(r'<code[^>]*id="heroFormula"[^>]*>([^<]+)</code>', html)
        assert formula and re.sub(r"\s+", "", formula.group(1)) == re.sub(r"\s+", "", g["key"]), path
        assert {"lookupInput","lookupType","colInput","modeSelect","sepSelect","datasetSelect","colAType","sampleBody","liveValue","copyBtn","copyLiveBtn","resetBtn","saveGuide"}.issubset(p.ids), path
        assert len(re.findall(r'data-preset="[^"]+"', html))==8, path
        assert "downloads/vlookup-thuc-hanh.xlsx" in p.links and (ROOT/"downloads/vlookup-thuc-hanh.xlsx").read_bytes()[:4]==b"PK\x03\x04", path
        assert g["source"] in p.links and p.canon==[BASE+path] and BASE+path in urls, path
        assert indexed[g["id"]]["title"]==g["title"] and indexed[g["id"]]["category"]==g["cat"], path
        assert all(x in "".join(p.text) for x in g.get("platform",[])+g.get("versions",[])), path
        internal(p,path)
        continue
    assert "Tóm tắt 30 giây" in html and "Đọc khoảng" in html, path
    if not g.get("updated"): assert "Cập nhật:" not in html, path
    assert p.h1==[g["title"]],path
    assert p.steps==g["steps"],path
    assert g["when"] in p.text,path
    assert any(g["example"] in t for t in p.text),path
    assert any(g["note"] in t for t in p.text),path
    assert g["source"] in p.links,path
    assert p.canon==[BASE+path],path
    assert BASE+path in urls,path
    assert p.keys==([g["key"]] if g["key"] else []),path
    assert "saveGuide" in p.ids,path
    assert indexed[g["id"]]["title"]==g["title"],path
    assert indexed[g["id"]]["category"]==g["cat"],path
    assert all(x in "".join(p.text) for x in g.get("platform",[])+g.get("versions",[])),path
    internal(p,path);steps+=len(g["steps"])
cats={g["cat"] for g in guides}
for cat in cats:
    path=slug(cat)+".html";p=page(path);internal(p,path)
    expected={g["id"]+".html" for g in guides if g["cat"]==cat}
    assert expected.issubset(set(p.links)),path
    assert BASE+path in urls,path
for path in ["index.html","tracuu360.html","tin-hoc.html","category.html","article.html"]:
    internal(page(path),path)
print(json.dumps({"guide_pages":len(guides),"category_pages":len(cats),"steps_compared":steps,"examples_compared":len(guides)-1,"notes_compared":len(guides)-1,"custom_guides_checked":1,"source_links_present":len(guides),"distinct_source_urls":len({g["source"] for g in guides}),"index_records":len(index),"sitemap_urls":len(urls),"result":"PASS"},ensure_ascii=False))
