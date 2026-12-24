"""Verify static metadata, sitemap canonical URLs, and generated image dimensions."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit,unquote
import xml.etree.ElementTree as ET
import json,struct
ROOT=Path(__file__).resolve().parents[1]
BASE="https://tracuu365.github.io/"
class Page(HTMLParser):
    def __init__(self,s):
        super().__init__(); self.meta={}; self.canonical=[]; self.title=""; self.in_title=False; self.feed(s)
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag=="meta": self.meta[a.get("name") or a.get("property")]=a.get("content","")
        if tag=="link" and a.get("rel")=="canonical": self.canonical.append(a.get("href"))
        if tag=="title":self.in_title=True
    def handle_data(self,s):
        if self.in_title:self.title+=s
    def handle_endtag(self,t):
        if t=="title":self.in_title=False
urls=[x.text for x in ET.parse(ROOT/"sitemap.xml").getroot().iter("{http://www.sitemaps.org/schemas/sitemap/0.9}loc")]
assert len(urls)==len(set(urls))
assert "Sitemap: "+BASE+"sitemap.xml" in (ROOT/"robots.txt").read_text()
for url in urls:
    assert url.startswith(BASE) and not urlsplit(url).query,url
    path=ROOT/(unquote(urlsplit(url).path).lstrip("/") or "index.html")
    assert path.is_file(),url
    p=Page(path.read_text(encoding="utf-8"))
    assert p.title.strip() and p.meta.get("description","").strip(),url
    assert p.canonical==[url],(url,p.canonical)
    assert p.meta.get("og:title") and p.meta.get("og:description") and p.meta.get("og:url")==url,url
    assert p.meta.get("og:image")==BASE+"assets/share.png",url
    assert "noindex" not in p.meta.get("robots",""),url
for filename,expected in [("share.png",(1200,630)),("icon-192.png",(192,192)),("icon-512.png",(512,512))]:
    data=(ROOT/"assets"/filename).read_bytes()
    assert data[:8]==b"\x89PNG\r\n\x1a\n" and struct.unpack(">II",data[16:24])==expected,filename
manifest=json.loads((ROOT/"manifest.webmanifest").read_text())
assert all((ROOT/x["src"]).is_file() for x in manifest["icons"])
print(f"SEO: {len(urls)} canonical pages, share PNG and two PNG home-screen icons verified")
