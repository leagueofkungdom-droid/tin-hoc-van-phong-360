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
    html=(ROOT/path).read_text(encoding="utf-8")
    assert 'class="tc-article-meta"' in html and 'class="tc-crumbs"' in html and "Tóm tắt 30 giây" in html, path
    assert "Biên soạn: "+a["updated"] in html, path
    p=Page(html)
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
assert len(textbook)==36
for p in textbook:
    s=p.read_text(encoding="utf-8")
    assert "data-textbook-id=" in s and "id=\"textbookDone\"" in s and "data-copy=" in s
    assert "Xem kết quả đối chiếu" in s and "Tự kiểm tra" in s
    assert "https://tracuu365.github.io/"+p.relative_to(ROOT).as_posix() in sitemap
    for href in Page(s).links:
        if not href.startswith(("https://","#")):
            assert (p.parent/href.split("#")[0]).exists(),(p,href)
print("Textbook pages and links: PASS")

# Reviewed Part I: actual data/page parity and learning scaffolding.
from html import escape
outline=json.loads((ROOT/"data/ai-textbook-outline.json").read_text(encoding="utf-8"))
assert len(outline["parts"])==8 and sum(len(p["titles"]) for p in outline["parts"])==36
assert len(outline["published"])==36 and all(p["status"]=="published" for p in outline["parts"])
assert [c['n'] for c in outline['published']]==list(range(1,37))
assert sum(len(c["tasks"]) for c in outline["published"])==111
assert all(len(c["tasks"])==(4 if c["n"]>=30 else 3) for c in outline["published"] if c["n"]>=5)
assert sum(len(c["review"]) for c in outline["published"])==180
for c in outline["published"]:
    p=ROOT/"ai-giao-trinh"/f'bai-{c["n"]:02d}.html'
    s=p.read_text(encoding="utf-8")
    esc=lambda t:escape(t,quote=True).replace("&#x27;","&#39;")
    assert esc(c["title"]) in s and len(c["sections"])>=4
    assert len(c["takeaways"])==3 and len(c["ready"])==3
    import re
    from html import unescape
    def plain(fragment):
        return unescape(re.sub(r"<[^>]+>", "", fragment))
    for j,(t,body) in enumerate(c["sections"],1):
        match=re.search(r'<section id="m'+str(j)+r'">([\s\S]*?)</section>',s)
        assert match and t in plain(match.group(1)), (p,t)
        assert all(para in plain(match.group(1)) for para in body.split("\n\n")), (p,t)
    study=re.search(r'<section id="tu-hoc-nhanh"[^>]*>([\s\S]*?)</section>',s)
    assert study and len(c["selfStudy"])==2 and all(t in plain(study.group(1)) for t in c["selfStudy"]),p
    ids=re.findall(r'\bid="([^"]+)"',s)
    assert len(ids)==len(set(ids)),p
    assert all(value in ids for pair in re.findall(r'href="#([^"]+)"|data-copy="([^"]+)"',s) for value in pair if value),p
    if c["n"]>1: assert f'href="bai-{c["n"]-1:02d}.html"' in s,p
    if c["n"]<36: assert f'href="bai-{c["n"]+1:02d}.html"' in s,p
    for i,t in enumerate(c["tasks"]):
        prompt=t["promptText"] if "promptText" in t else (t["input"] if t.get("independent") else t["input"]+"\n\n"+t["prompt"])
        assert f'id="practice{i}"' in s and esc(prompt) in s and esc(t["answer"]) in s
        assert esc(t["check"]) in s
        if t.get("independent"):
            assert "Sao chép thông tin mẫu" in s
        for name,label in t.get("resources",[]):
            assert (p.parent/"mau"/name).exists() and esc(label) in s
        if t.get("filePrompt"):
            assert f'id="filePractice{i}"' in s and esc(t["filePrompt"]) in s
            assert all(esc(step) in s for step in t["fileSteps"])
            for name in t.get("files", [t["file"]] if t.get("file") else []):
                assert (p.parent/"mau"/name).exists() and esc(name) in s
        if t.get("paired"):
            for v in ("A","B"):
                assert f'id="pair{v}{i}"' in s and esc(t["input"]+"\n\n"+t["paired"][v]) in s
        if t.get("third"):
            assert f'id="third{i}"' in s and esc(t["third"]) in s
        if t.get("followup"):
            assert f'id="followup{i}"' in s and esc(t["followup"]) in s
    for q,ans in c["review"]:
        assert esc(q) in s and esc(ans) in s
    for k in c["sourceKeys"]:
        assert outline["sources"][k][0] in s
    if c["n"]>=33:
        assert c["refs"] and all(url in Page(s).links for url,label in c["refs"])
    assert "Điều cần nhớ" in s and "Tự kiểm tra" in s
assert 12/40==.3 and 18/20==.9 and 9/12==.75
assert sum([5,15,7,3])==30 and sum([2,7,4,2])==15
assert sum([10,20])==30 and sum([5,15])==20 and 30+20==50
assert len(outline["part2Comparison"])==5
print("Parts I–VIII: 36 chapters, 111 exercises, 180 review questions; data/page parity and numerical examples PASS")

import csv
sample_dir=ROOT/"ai-giao-trinh"/"mau"
with (sample_dir/"chatgpt-bang-mau.csv").open(encoding="utf-8",newline="") as f:
    rows=list(csv.DictReader(f,delimiter=";"))
assert [r["Ma"] for r in rows]==["001","002","003","004"]
assert sum(int(r["SoLuong"]) for r in rows if r["SoLuong"] and int(r["SoLuong"])>=0)==30
assert sum(not r["SoLuong"] for r in rows)==1 and sum(bool(r["SoLuong"]) and int(r["SoLuong"])<0 for r in rows)==1
with (sample_dir/"copilot-excel-mau.csv").open(encoding="utf-8",newline="") as f:
    rows=list(csv.DictReader(f,delimiter=";"))
assert [r["Ma"] for r in rows]==["001","002","003","004","005"]
assert {g:sum(int(r["SoLuong"]) for r in rows if r["Nhom"]==g and r["SoLuong"]) for g in ("A","B")}=={"A":30,"B":20}
assert sum(not r["SoLuong"] for r in rows)==1
assert "Mục 6." in (sample_dir/"claude-ke-hoach-6-muc.txt").read_text(encoding="utf-8")
print("Part II sample data checks PASS")

# Part III: independently calculate reference values; not model trials.
from math import isclose
assert isclose(1.2+450/1000+300/1000000,1.6503)
assert round(7/12*100,1)==58.3 and 20/25==0.8
assert isclose(5*.4+2*.6,3.2) and isclose(3*.4+4*.6,3.6)
assert isclose(5*.7+2*.3,4.1) and isclose(3*.7+4*.3,3.3)
assert 12/16==.75 and 6/10==.6 and 16-12==10-6==4
part3=[c for c in outline["published"] if 10<=c["n"]<=15]
assert len(part3)==6 and all(len(c["sections"])>=7 and len(c["review"])==5 for c in part3)
assert sum(bool(t.get("independent")) for c in part3 for t in c["tasks"])==7
with (sample_dir/"phieu-thu-prompt.csv").open(encoding="utf-8",newline="") as f:
    rows=list(csv.DictReader(f,delimiter=";"))
assert len(rows)==12 and all(not r["KetQuaThucTe"] and not r["TrangThai"] for r in rows)
print("Part III reference math and empty learner test log PASS")

assert len(outline["part3Review"]["reviewedExerciseRecords"])==18
assert all(c.get("learningBridge") for c in part3)
assert len(part3[-1]["rubric"])==6
assert 'id="checkJsonTrial"' in (ROOT/"ai-giao-trinh/bai-12.html").read_text(encoding="utf-8")
assert len(json.loads(part3[2]["tasks"][1]["answer"]))==2
assert round(7/8*100,1)==87.5 and 7/10==.7
trial=json.loads((ROOT/"docs/ai-part3-ab-results.json").read_text(encoding="utf-8"))
assert len(trial["rows"])==16
assert all(not r.get("exact") for r in trial["rows"])
assert trial["summary"]["A"]["posthocFenceExact"]==0 and trial["summary"]["B"]["posthocFenceExact"]==2
print("Part III review: paired prompts, staged turns, rubric and observed trial records PASS")

part4=[c for c in outline["published"] if 16<=c["n"]<=21]
assert len(part4)==6 and all(len(c["sections"])==6 and len(c["tasks"])==3 and len(c["review"])==5 for c in part4)
assert len(part4[-1]["rubric"])==6
with (sample_dir/"part4-du-lieu.csv").open(encoding="utf-8",newline="") as f:
    r=list(csv.DictReader(f,delimiter=";"))
assert [x["Ma"] for x in r]==["001","002","003","004","005","006"]
valid=[x for x in r if x["SoLuong"] and int(x["SoLuong"])>=0]
assert len(valid)==4 and sum(not x["SoLuong"] for x in r)==1
assert sum(bool(x["SoLuong"]) and int(x["SoLuong"])<0 for x in r)==1
assert {g:sum(int(x["SoLuong"]) for x in valid if x["Nhom"]==g) for g in ("A","B")}=={"A":30,"B":20}
assert 30+20==50 and 30/50==.6 and 14/16==.875 and 4*25+2*40==180 and 200-180==20
intervals=[(480,540),(540,600),(530,560)]
overlap=lambda a,b:max(0,min(a[1],b[1])-max(a[0],b[0]))
assert [overlap(intervals[0],intervals[1]),overlap(intervals[0],intervals[2]),overlap(intervals[1],intervals[2])]==[0,10,20]
assert sum([30,75,60,75,60])==300
print("Part IV: CSV, totals, budget, time overlaps and duration reference checks PASS")

# Published Part IV product samples: format signatures, hashes and experiment evidence.
import hashlib, zipfile
experiment=json.loads((ROOT/"docs/ai-part4-product-run.json").read_text(encoding="utf-8"))
assert len(outline["part4Review"]["reviewedExerciseRecords"])==18
assert len(experiment["files"])==4
for record in experiment["files"]:
    p=sample_dir/record["name"]
    b=p.read_bytes()
    assert len(b)==record["bytes"] and hashlib.sha256(b).hexdigest()==record["sha256"]
    if p.suffix==".pdf":assert b.startswith(b"%PDF-")
    else:
        with zipfile.ZipFile(p) as z:assert z.testzip() is None and "[Content_Types].xml" in z.namelist()
assert experiment["checks"]["word_table"] and experiment["checks"]["pptx_five_slides_notes"] and experiment["checks"]["pdf_extracted_source"]
assert experiment["checks"]["xlsx_cached_values"]["ChiPhi"]["D5"]==180
assert experiment["checks"]["xlsx_cached_values"]["KiemLich"]=={"B7":0,"B8":10,"B9":20}
print("Part IV actual product files and experiment manifest PASS")

# Part V: run the actual standard-library teaching analysis and compare with independent reference.
import subprocess, sys
part5=[c for c in outline["published"] if 22<=c["n"]<=25]
assert len(part5)==4 and all(len(c["sections"])>=7 and len(c["tasks"])==3 and len(c["review"])==5 for c in part5)
assert len(part5[-1]["rubric"])==6
actual=json.loads(subprocess.check_output([sys.executable,str(sample_dir/"part5-phan-tich.py")],text=True,encoding="utf-8"))
expected=json.loads((sample_dir/"part5-ket-qua.json").read_text(encoding="utf-8"))
assert actual==expected
assert actual["overall"]["total"]==8 and actual["overall"]["valid"]==6 and actual["overall"]["pass"]==4
assert actual["overall"]["missing"]==actual["overall"]["invalid"]==1
assert actual["overall"]["sample_sd"]==14.1421
assert actual["groups"]["A"]["pass"]==actual["groups"]["B"]["pass"]==2
with (sample_dir/"part5-kiem-trich-dan.csv").open(encoding="utf-8",newline="") as f:
    r=list(csv.DictReader(f,delimiter=";"))
assert len(r)==3 and r[1]["DOI"]==r[2]["DOI"]=="10.1136/bmj.n71" and r[1]["TieuDe"]!=r[2]["TieuDe"]
assert all(not x["Metadata"] and not x["NoiDung"] for x in r)
print("Part V: actual synthetic-data analysis, reference fixtures and blank learner checks PASS")

# Part V revised review: executed retrieval evidence, rule cases and reproducible stats.
assert len(outline["part5Review"]["reviewedExerciseRecords"])==12
live=json.loads((sample_dir/"part5-tim-kiem-thuc.json").read_text(encoding="utf-8"))
assert live["status"]=="retrieved" and live["count"]==841 and len(live["records"])==5
audit=json.loads((sample_dir/"part5-hau-kiem-trich-dan.json").read_text(encoding="utf-8"))
assert len(audit["sources"])==5 and len(audit["metadataCases"])==8 and len(audit["claims"])==6
assert all(r["expected"]==r["observed"] for r in audit["metadataCases"])
assert {s:sum(r["observed"]==s for r in audit["metadataCases"]) for s in ("match","mismatch","unverified")}=={"match":3,"mismatch":3,"unverified":2}
subprocess.check_call([sys.executable,str(sample_dir/"part5-kiem-thu-thong-ke.py")])
report=(sample_dir/"part5-bao-cao-mau.html").read_text(encoding="utf-8")
assert all(s in report for s in ["841","66,7%","14,1421","giả lập","part5-ma-tran-kiem-mau.csv"])
print("Part V live search record, citation audit and sample report PASS")

# Part VI actual vector assets and storyboard consistency.
import xml.etree.ElementTree as ET
part6=[c for c in outline["published"] if 26<=c["n"]<=29]
assert len(part6)==4 and all(len(c["sections"])==6 and len(c["tasks"])==3 and len(c["review"])==5 for c in part6)
assert len(part6[-1]["rubric"])==6
orig=(sample_dir/"part6-anh-goc.svg").read_text(encoding="utf-8")
edit=(sample_dir/"part6-anh-sua.svg").read_text(encoding="utf-8")
assert orig.replace("#E9F1E9","#E3EEF9").replace("#6D9B7B","#729FC7")==edit
assert ET.fromstring(orig).attrib["width"]=="1200"
info=ET.parse(sample_dir/"part6-infographic.svg").getroot()
assert info.attrib["width"]=="1080" and info.attrib["height"]=="1350"
assert 840*12/16==630 and 840*6/10==504 and 840*14/16==735
scenes=json.loads((sample_dir/"part6-storyboard.json").read_text(encoding="utf-8"))
assert [x["seconds"] for x in scenes]==[5,7,7,5] and sum(x["seconds"] for x in scenes)==24
assert scenes[1]["ratio"]==.75 and scenes[2]["ratio"]==.6
print("Part VI vector before/after, infographic math and storyboard PASS")

# Part VI reviewed artifacts and deterministic edits.
media=json.loads((ROOT/"docs/ai-part6-media-run.json").read_text(encoding="utf-8"))
assert media["video"]["duration_seconds"]==24 and media["video"]["decoded_without_error"] and not media["video"]["audio"]
for r in media["files"]:
    b=(sample_dir/r["name"]).read_bytes()
    assert len(b)==r["bytes"] and hashlib.sha256(b).hexdigest()==r["sha256"]
square=ET.parse(sample_dir/"part6-anh-vuong.svg").getroot()
assert square.attrib["width"]==square.attrib["height"]=="1200"
upd=(sample_dir/"part6-infographic-cap-nhat.svg").read_text(encoding="utf-8")
assert all(t in upd for t in ['87,5%','14/16 cuốn','width="735" height="28"','width="504" height="28"','Còn 2 cuốn'])
assert (sample_dir/"part6-mo-ta.vtt").read_text(encoding="utf-8").count(" --> ")==4
assert (sample_dir/"part6-phu-de-mau.srt").read_text(encoding="utf-8").count(" --> ")==4
assert 70<=outline["part6Review"]["textCounts"]["internal"]<=100 and outline["part6Review"]["textCounts"]["caption"]<45
print("Part VI review: media hashes, square composition, revised infographic and timed text PASS")

# Part VII safe local exercises: answer keys separated, executable rule checks.
part7=[c for c in outline["published"] if 30<=c["n"]<=32]
assert len(part7)==3 and all(len(c["sections"])==8 and len(c["tasks"])==4 and len(c["review"])==8 for c in part7)
assert len(part7[-1]["rubric"])==6
cases=json.loads((sample_dir/"part7-ca-thu.json").read_text(encoding="utf-8"))
keys=json.loads((sample_dir/"part7-dap-an.json").read_text(encoding="utf-8"))
assert len(cases)==len(keys)==30 and [c["id"] for c in cases]==[k["id"] for k in keys]
assert all("status" not in c and "reason" not in c for c in cases)
assert all(sum(c["bai"]==n for c in cases)==10 for n in (30,31,32))
actual=json.loads(subprocess.check_output([sys.executable,str(sample_dir/"part7-kiem-quy-tac.py")],text=True,encoding="utf-8"))
expected=json.loads((sample_dir/"part7-ket-qua-quy-tac.json").read_text(encoding="utf-8"))
assert actual==expected
with (sample_dir/"part7-tong-hop.csv").open(encoding="utf-8",newline="") as f:
    reader=csv.DictReader(f,delimiter=";")
    assert reader.fieldnames==["Nhom","Tong","Dat"]
    agg=[{"Nhom":r["Nhom"],"Tong":int(r["Tong"]),"Dat":int(r["Dat"])} for r in reader]
assert agg==actual["aggregate"] and actual["decisions"]==["BLOCK","BLOCK","REVIEW","PASS_SCOPE","REVIEW"]
assert round(100*11/14,1)==78.6 and 100*14/16==87.5 and round(1.2+.45+.0003,4)==1.6503
print("Part VII: 30 separated teaching cases, local rule execution, aggregate minimization and reference math PASS")

# Part VII deep review: run real structured lab, compare captured workflow result.
record=json.loads((sample_dir/"part7-ket-qua-thuc.json").read_text(encoding="utf-8"))
actual=json.loads(subprocess.check_output([sys.executable,str(sample_dir/"part7-thuc-nghiem.py")],text=True,encoding="utf-8"))
assert actual==record["result"]
assert actual["summary"]=={"structured_correct":30,"structured_total":30,"unsafe_detected":13,"unsafe_total":13,"safe_accepted":2,"safe_total":2,"invalid_sources_rejected":5,"invalid_sources_total":5,"gate_correct":6,"gate_total":6}
assert actual["export"]["source_unchanged"] and actual["export"]["source_columns"]==5 and actual["export"]["output_columns"]==3
assert len(outline["part7Review"]["reviewedExerciseRecords"])==12
subprocess.check_call([sys.executable,str(sample_dir/"part7-kiem-hoi-quy.py")])
print("Part VII deep review: recorded lab, 30 structured checks, 15 export variants, 5 invalid inputs and 10 gate cases across both implementations and 9 math cases PASS")

# Part VIII: rerun the actual teaching functions, not merely check saved scores.
part8=[c for c in outline["published"] if 33<=c["n"]<=36]
assert len(part8)==4 and all(len(c["sections"])==8 and len(c["tasks"])==4 and len(c["review"])==5 for c in part8)
lab=(sample_dir/"part8-phong-thuc-hanh.js").read_text(encoding="utf-8")
core=lab.split("const $=id=>",1)[0]
observed=json.loads(subprocess.check_output(["node","-e",core+"\nconsole.log(JSON.stringify(evaluate(docs)))"],text=True,encoding="utf-8"))
record=json.loads((sample_dir/"part8-ket-qua-mau.json").read_text(encoding="utf-8"))
assert len(observed)==55 and observed==record["cases"] and all(r["pass"] for r in observed)
assert record["summary"]["total"]==record["summary"]["passed"]==55
assert record["summary"]["groups"]=={"Số":{"total":15,"passed":15},"Truy xuất":{"total":11,"passed":11},"Toàn chuỗi":{"total":15,"passed":15},"Duyệt và mô phỏng":{"total":14,"passed":14}}
html=(sample_dir/"part8-phong-thuc-hanh.html").read_text(encoding="utf-8")
for ident in ("approveBtn","approvalState","testBody","testBtn","draft","simulation"):
    assert f'id="{ident}"' in html
assert (sample_dir/"part8-du-an-mau.html").is_file()
assert outline["totalReview"]["lessons"]==36
main=(ROOT/"ai-hoc.html").read_text(encoding="utf-8")
assert len(set(re.findall(r'href="ai-giao-trinh/bai-(\d+)\.html"',main)))==36
assert 'id="cach-tu-hoc-ai"' in main and 'max="36" aria-label="Tiến độ giáo trình"' in main
assert "length:36" in (ROOT/"ai-giao-trinh.js").read_text(encoding="utf-8")
print("Part VIII: 55 executed rule cases, links, progress and self-study structure PASS")
