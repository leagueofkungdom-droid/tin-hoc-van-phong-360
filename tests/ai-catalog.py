"""Validate every AI article and its generated page; not a claim of live model testing."""
import json, xml.etree.ElementTree as ET
from pathlib import Path
from html.parser import HTMLParser
ROOT = Path(__file__).resolve().parents[1]
data = json.loads((ROOT/"data/ai-guides.json").read_text(encoding="utf-8"))
index = json.loads((ROOT/"data/search-index.json").read_text(encoding="utf-8"))
sitemap = {x.text for x in ET.parse(ROOT/"sitemap.xml").getroot().iter("{http://www.sitemaps.org/schemas/sitemap/0.9}loc")}
from collections import Counter
def target_group(a):
    if a["category"] == "Kỹ thuật Prompt":
        return "technique"
    return {"Bài học":"knowledge","Prompt mẫu":"templates","Hỏi đáp":"faq"}[a["type"]]
counts = Counter(target_group(a) for a in data)
targets = {"knowledge":150,"technique":100,"templates":200,"faq":100}
assert all(counts[k] >= v for k,v in targets.items()), (counts,targets)
required = ("id","category","title","type","summary","bad","prompt","explanation","example","note","source","sourceLabel","updated","sourceScope")
assert all(all(isinstance(a.get(k),str) and a[k].strip() for k in required) for a in data)
assert len({a["title"] for a in data}) == len(data)
assert len({a["category"] for a in data}) == 14
assert len({a["id"] for a in data}) == len(data)
assert len({a["prompt"] for a in data}) == len(data)
assert all(a["sourceScope"] in {"method","topic"} for a in data)
assert all("không thay nguồn chuyên ngành" in a["sourceLabel"] for a in data if a["sourceScope"]=="method")
idx = {x["id"]:x for x in index if x["domain"]=="ai"}
assert len(idx) == len(data)
class Page(HTMLParser):
    def __init__(self,text):
        super().__init__(convert_charrefs=True)
        self.values={};self.current=None;self.tag=None;self.buf=[];self.links=[];self.canonical=[]
        self.feed(text)
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if a.get("id") in {"weakPrompt","promptText","explanation","example","caution"}:
            self.current=a["id"];self.tag=tag;self.buf=[]
        if tag=="a" and "href" in a:self.links.append(a["href"])
        if tag=="link" and a.get("rel")=="canonical":self.canonical.append(a.get("href"))
    def handle_data(self,text):
        if self.current:self.buf.append(text)
    def handle_endtag(self,tag):
        if tag==self.tag:
            self.values[self.current]="".join(self.buf);self.current=self.tag=None
for a in data:
    path="ai-bai/"+a["id"]+".html"
    p=Page((ROOT/path).read_text(encoding="utf-8"))
    for field, key in [("weakPrompt","bad"),("promptText","prompt"),("explanation","explanation"),("example","example")]:
        assert p.values[field]==a[key], (a["id"],field)
    assert p.values["caution"]=="Lưu ý: "+a["note"],a["id"]
    assert a["source"] in p.links,a["id"]
    assert p.canonical==["https://tracuu365.github.io/"+path],a["id"]
    assert "https://tracuu365.github.io/"+path in sitemap,a["id"]
    assert idx[a["id"]]["url"]==path and idx[a["id"]]["title"]==a["title"],a["id"]
    for url in p.links:
        if not url.startswith("https://") and not url.startswith("#"):
            assert ((ROOT/path).parent/url.split("#")[0]).exists(),(a["id"],url)
assert "https://tracuu365.github.io/ai-hoc.html" in sitemap
print(json.dumps({"ai_guides":len(data),"target_counts":dict(counts),"minimum_targets":targets,"categories":len({a["category"] for a in data}),"prompts":len(data),"page_content_parity":"PASS","source_links_present":len(data),"index_records":len(index)},ensure_ascii=False))

course=sorted([a for a in data if a.get("lesson")],key=lambda a:a["lesson"]["order"])
assert len(course)==24 and [a["lesson"]["order"] for a in course]==list(range(1,25))
assert sum(bool(a["lesson"].get("workshop")) for a in course)==12
assert len({a["lesson"]["module"] for a in course})==8
for a in data:
    s=(ROOT/"ai-bai"/(a["id"]+".html")).read_text(encoding="utf-8")
    if a.get("lesson"):
        l=a["lesson"]
        assert len(l["objectives"])>=2 and len(l["sections"])>=3 and all(len(t["text"].split())>=40 for t in l["sections"]),a["id"]
        assert all(l.get(k) for k in ("exercise","answer","question","solution"))
        if l.get("workshop"):
            assert l["workshop"]["fixture"] in l["workshop"]["prompt"] and len(l["workshop"]["prompt"])>100
            assert 'id="workshopPrompt"' in s and 'id="copyWorkshop"' in s and s.index('id="workshopPrompt"')<s.index('id="promptText"')
        assert 'data-format="Bài học đầy đủ"' in s and 'id="completeLesson"' in s and "Mục tiêu bài học" in s and "Tự kiểm tra" in s
    elif a["type"]=="Hỏi đáp":
        assert 'data-format="Trả lời nhanh"' in s and s.index('id="explanation"')<s.index('id="promptText"') and 'class="quick-details"' in s,a["id"]
    elif a["type"]=="Prompt mẫu":
        assert 'data-format="Prompt mẫu"' in s and s.index('id="promptText"')<s.index('id="explanation"'),a["id"]
    else:
        assert ('data-format="Kiến thức ngắn"' in s or 'data-format="Kỹ thuật ngắn"' in s) and s.index('id="explanation"')<s.index('id="promptText"'),a["id"]
print("Learning path and distinct article formats: PASS")

# Textbook is an independent learning layer, not extra entries in the 550-item reference catalog.
textbook=sorted((ROOT/"ai-giao-trinh").glob("bai-*.html"))
assert len(textbook)==4
for p in textbook:
    s=p.read_text(encoding="utf-8")
    assert "data-textbook-id=" in s and "id=\"textbookDone\"" in s and "data-copy=" in s
    assert "Xem kết quả đối chiếu" in s and "Tự kiểm tra" in s
    assert "https://tracuu365.github.io/"+p.relative_to(ROOT).as_posix() in sitemap
    for href in Page(s).links:
        if not href.startswith(("https://","#")):
            assert (p.parent/href.split("#")[0]).exists(),(p,href)
print("Textbook pages and links: PASS")
