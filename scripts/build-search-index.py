import json
from html import escape, unescape
import xml.etree.ElementTree as ET
import re
import unicodedata
from pathlib import Path
from urllib.parse import quote

ROOT = Path(__file__).resolve().parents[1]
BASE = "https://tracuu365.github.io/"
def og(title, description, url):
    e = lambda v: escape(str(v), quote=True)
    return '<meta property="og:title" content="'+e(title)+'"><meta property="og:description" content="'+e(description)+'"><meta property="og:type" content="article"><meta property="og:url" content="'+e(BASE+url)+'"><meta property="og:image" content="https://tracuu365.github.io/assets/share.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="Tra Cứu 365 – Tra cứu nhanh, kiến thức dễ hiểu"><meta name="twitter:card" content="summary_large_image">'
def reading_minutes(*values):
    return max(1, (sum(len(str(v).split()) for v in values if v) + 219)//220)

def reading_summary(text):
    return '<section class="tc-reading-summary"><h2>Tóm tắt 30 giây</h2><p>'+escape(text, quote=True)+'</p></section>'

def prompt_example(a):
    e = lambda v: escape(str(v), quote=True)
    text = a["example"]
    marker = "Bài thử giả lập:"
    result_marker = "Kết quả đối chiếu mẫu:"
    if marker not in text or result_marker not in text:
        return ""
    intro, tail = text.split(marker, 1)
    inputs, result = tail.split(result_marker, 1)
    table = ""
    if a["id"] == "ai-so-sanh" and inputs.strip() == "A giá 2 triệu, 2 giờ; B 3 triệu, 1 giờ; độ an toàn chưa biết." and result.strip() == "A rẻ 1 triệu, B nhanh 1 giờ; an toàn chưa xác minh.":
        table = '<div class="comparison-grid"><table><thead><tr><th>Tiêu chí kiểm</th><th>Đối chiếu từ dữ liệu thử</th></tr></thead><tbody><tr><th scope="row">Dữ kiện</th><td>A: 2 triệu, 2 giờ. B: 3 triệu, 1 giờ.</td></tr><tr><th scope="row">Giả định</th><td>Chỉ đang so sánh chi phí và thời gian; chưa có trọng số.</td></tr><tr><th scope="row">Chưa xác minh</th><td>Độ an toàn của cả hai phương án.</td></tr><tr><th scope="row">Nên chọn khi nào</th><td>A nếu ưu tiên chi phí; B nếu ưu tiên thời gian. Nếu an toàn là điều kiện bắt buộc, cần thêm bằng chứng trước khi chọn.</td></tr></tbody></table></div>'
    return '<div class="sample-block"><h3>Dữ liệu thử (giả lập)</h3><p>'+e(inputs.strip())+'</p></div><div class="sample-block result"><h3>Kết quả đối chiếu mẫu</h3><p>'+e(result.strip())+'</p>'+table+'<p class="small">Đáp án minh họa, không phải kết quả chạy AI trực tiếp.</p></div>'

def cat_slug(cat):
    return re.sub(r"[^a-z0-9]+", "-", unicodedata.normalize("NFD",cat.lower().replace("đ","d")).encode("ascii","ignore").decode()).strip("-")

def static_page(a):
    e = lambda v: escape(str(v), quote=True)
    url = "articles/" + a["id"] + ".html"
    body = "".join("<h2>"+e(s["heading"])+"</h2><p>"+e(s["text"])+"</p>" for s in a["sections"])
    sources = "".join('<li><a href="'+e(s["url"])+'" target="_blank" rel="noopener noreferrer">'+e(s["title"])+'</a></li>' if s.get("url","").startswith("https://") else "<li>"+e(s["title"])+"</li>" for s in a.get("sources", []))
    meta = e(a["category"])+" · Đọc khoảng "+str(reading_minutes(a["summary"], *[s["text"] for s in a["sections"]]))+" phút (ước tính)"
    if re.fullmatch(r"\d{4}-\d{2}-\d{2}", a.get("updated","")):
        meta += " · Cập nhật: "+e(a["updated"])
    page = f"""<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{e(a['title'])} – Tra Cứu 365</title><meta name="description" content="{e(a['summary'])}"><link rel="canonical" href="{BASE+url}">{og(a["title"],a["summary"],url)}<link rel="icon" href="../tracuu360-icon.svg"><link rel="stylesheet" href="../theme.css"><script src="../theme.js" defer></script><script src="../site-local.js" defer></script><style>body{{font:1rem/1.65 var(--tc-font-sans);color:var(--tc-text);background:var(--tc-bg);margin:0}}main{{max-width:800px;margin:auto;padding:20px;overflow-wrap:anywhere}}article{{background:white;border:1px solid var(--tc-border);border-radius:12px;padding:clamp(14px,3vw,24px)}}p{{white-space:pre-line}}a{{color:var(--tc-brand)}}</style></head><body><main><nav class="tc-crumbs" aria-label="Đường dẫn"><a href="../">Trang chủ</a> › <a href="../category.html?domain={e(a['domain'])}">{e(a['category'])}</a> › <span aria-current="page">{e(a['title'])}</span></nav><article data-knowledge-id="{e(a['id'])}"><p class="tc-article-meta">{meta}</p><h1>{e(a['title'])}</h1>{reading_summary(a["summary"])}{body}<h2>Nguồn tham khảo</h2><ul>{sources}</ul><p><a href="../category.html?domain={e(a['domain'])}">Xem thêm kiến thức cùng lĩnh vực</a></p><a href="../article.html?id={e(a['id'])}">Xem bản đầy đủ và liên kết nguồn</a></article></main></body></html>"""
    if a["domain"] == "le-tet":
        page = page.replace("../category.html?domain=le-tet", "../le-tet.html").replace("<h2>Nguồn tham khảo</h2>", '<p><a href="../le-tet.html">Tra ngày lễ theo năm</a> · <a href="../calendar/">Mở Lịch Việt Nam</a></p><h2>Nguồn tham khảo</h2>')
    if a["domain"] == "lich-phap":
        page = page.replace("../category.html?domain=lich-phap", "../lich-phap.html").replace("<h2>Nguồn tham khảo</h2>", '<p><a href="../lich-phap.html">Tra 12 Trực (tham khảo văn hóa)</a></p><h2>Nguồn tham khảo</h2>')
    target = ROOT / url
    target.parent.mkdir(exist_ok=True)
    target.write_text(page, encoding="utf-8")
    return url

def update_sitemap(urls):
    # Only index standalone canonical pages, not query-driven duplicate views.
    urls = [u for u in urls if "?" not in u]
    path = ROOT / "sitemap.xml"
    ns = "http://www.sitemaps.org/schemas/sitemap/0.9"
    ET.register_namespace("", ns)
    root = ET.Element(f"{{{ns}}}urlset")
    tree = ET.ElementTree(root)
    for url in sorted(set(urls)):
        ET.SubElement(ET.SubElement(root, f"{{{ns}}}url"), f"{{{ns}}}loc").text = BASE+url
    ET.indent(tree)
    tree.write(path, encoding="utf-8", xml_declaration=True)


def guide_page(g, guides):
    e = lambda x: escape(str(x), quote=True)
    cat = g["cat"]
    title = e(g["title"])
    gid = g["id"]
    cat_url = cat_slug(cat) + ".html"
    key = e(g.get("key", ""))
    steps = "".join("<li>"+e(t)+"</li>" for t in g["steps"])
    related = [x for x in guides if x["cat"] == cat and x["id"] != gid and x.get("group") == g.get("group")][:4]
    links = "".join('<li><a href="'+e(x["id"])+'.html">'+e(x["title"])+"</a></li>" for x in related)
    source = g.get("source", "")
    label = "Tài liệu tổng quan chính thức" if g.get("sourceKind") == "general" else "Tài liệu tham khảo"
    src = '<p>Nguồn: <a href="'+e(source)+'" target="_blank" rel="noopener noreferrer">'+e(label)+'</a></p>' if isinstance(source,str) and source.startswith("https://") else ""
    if g.get("relatedSource", "").startswith("https://"):
        src += '<p><a href="'+e(g["relatedSource"])+'" target="_blank" rel="noopener noreferrer">Thông báo thay đổi sản phẩm</a></p>'
    scope = " · ".join(g.get("platform", []) + g.get("versions", []))
    scope_row = "<p><strong>Nền tảng / phiên bản đã nêu:</strong> "+e(scope)+". "+e(g.get("compatibility","Kiểm tra phiên bản thực tế trước khi áp dụng."))+"</p>" if scope else ""
    meta = e(cat)+" · "+e(g["type"])+" · Đọc khoảng "+str(reading_minutes(g.get("when"), *g["steps"], g["example"], g["note"]))+" phút (ước tính)"
    if re.fullmatch(r"\d{4}-\d{2}-\d{2}", g.get("updated","")):
        meta += " · Cập nhật: "+e(g["updated"])
    summary = reading_summary(" ".join(g["steps"][:2]))
    keyrow = '<div class="key-row"><code id="guideKey">'+key+'</code><button id="copyKey" type="button" hidden>Sao chép</button></div>' if key else ""
    return f"""<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{title} – {e(cat)} | Tra Cứu 365</title><meta name="description" content="{e(g.get('when') or g['title'])}"><link rel="canonical" href="{BASE}{gid}.html">{og(g["title"],g.get("when") or g["title"],gid+".html")}<link rel="icon" href="tracuu360-icon.svg"><link rel="stylesheet" href="huong-dan.css"></head><body>
<header class="article-top"><div class="wrap"><a class="site-brand" href="./">TRA CỨU 365</a><a class="home-action" href="tin-hoc.html">Tìm hướng dẫn khác</a></div></header>
<main class="article-main"><nav class="crumbs" aria-label="Đường dẫn"><a href="./">Trang chủ</a> › <a href="tin-hoc.html">Tin học</a> › <a href="{cat_url}">{e(cat)}</a> › <span aria-current="page">{title}</span></nav>
<article class="article-body" data-guide-id="{gid}"><div class="tag tc-article-meta">{meta}</div><h1>{title}</h1><p>{e(g.get('when',''))}</p>{summary}{scope_row}{keyrow}<h2>Các bước thực hiện</h2><ol>{steps}</ol><p class="quality-example"><strong>Ví dụ:</strong> {e(g['example'])}</p><div class="note"><strong>Lưu ý:</strong> {e(g['note'])}</div>{src}
<div class="article-actions"><button type="button" id="saveGuide" aria-pressed="false" hidden>♡ Lưu yêu thích</button><a class="article-btn" href="tin-hoc.html">Tra cứu vấn đề khác</a></div><section><h2>Hướng dẫn liên quan</h2><ul class="related-list">{links}</ul></section><p><a href="{cat_url}">Xem tất cả hướng dẫn {e(cat)}</a></p></article><footer class="article-foot"><b>Tra Cứu 365</b><p>Hướng dẫn miễn phí bằng tiếng Việt. Menu và tính năng có thể khác tùy phiên bản phần mềm. Bài yêu thích lưu trên trình duyệt này.</p></footer></main>
<script src="guide-actions.js" defer></script><script src="site-local.js" defer></script></body></html>"""

def sync_office(guides):
    for g in guides:
        target = ROOT / (g["id"] + ".html")
        # Preserve the reviewed interactive VLOOKUP lesson on index rebuilds.
        if g["id"] == "excel-tra-cuu-du-lieu-bang-vlookup" and target.is_file() and "<!-- custom-guide:vlookup-v4 -->" in target.read_text(encoding="utf-8"):
            continue
        target.write_text(guide_page(g, guides), encoding="utf-8")
    categories = list(dict.fromkeys(g["cat"] for g in guides))
    for cat in categories:
        items = [g for g in guides if g["cat"] == cat]
        e = lambda x: escape(str(x), quote=True)
        groups = {}
        for g in items:
            groups.setdefault(g.get("group") or g["type"], []).append(g)
        sections = []
        for name, rows in groups.items():
            links = "".join('<li><a href="'+e(g["id"])+'.html">'+e(g["title"])+'<span class="listing-type">'+e(g["type"])+'</span></a></li>' for g in rows)
            sections.append('<section><h2>'+e(name)+' ('+str(len(rows))+')</h2><ul class="listing">'+links+'</ul></section>')
        nav = " ".join('<a href="'+cat_slug(k)+'.html"'+(' aria-current="page"' if k==cat else '')+'>'+k+'</a>' for k in categories)
        ai_portal = '<aside class="tc-reading-summary"><strong>Học AI có lộ trình</strong><p>Đây là nhóm hướng dẫn AI ứng dụng trong Tin học thực hành. Muốn học AI từ đầu hoặc tra cứu thư viện 550 mục, hãy đến <a href="ai-hoc.html">cổng học AI chính</a>.</p></aside>' if cat == "AI" else ""
        category_nav = '<details class="category-picker"><summary>Chọn chuyên mục Tin học ('+str(len(categories))+')</summary><nav class="category-links" aria-label="Danh mục">'+nav+'</nav></details>'
        page = f"""<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Hướng dẫn {cat} | Tra Cứu 365</title><meta name="description" content="{len(items)} hướng dẫn {cat} bằng tiếng Việt."><link rel="canonical" href="{BASE}{cat_slug(cat)}.html">{og("Hướng dẫn "+cat, str(len(items))+" hướng dẫn từng bước bằng tiếng Việt.", cat_slug(cat)+".html")}<link rel="stylesheet" href="huong-dan.css"><link rel="icon" href="tracuu360-icon.svg"><script src="theme.js" defer></script></head><body><header class="article-top"><div class="wrap"><a class="site-brand" href="./">TRA CỨU 365</a><a class="home-action" href="tin-hoc.html">Tìm hướng dẫn khác</a></div></header><main class="article-main"><nav class="crumbs"><a href="./">Trang chủ</a> › <a href="tin-hoc.html">Tin học</a> › {cat}</nav><div class="category-body"><h1>Hướng dẫn {cat}</h1><p>{len(items)} hướng dẫn từng bước bằng tiếng Việt.</p>{ai_portal}{category_nav}{''.join(sections)}</div></main></body></html>"""
        (ROOT / (cat_slug(cat)+".html")).write_text(page,encoding="utf-8")
    print(f"Synchronized {len(guides)} office pages and {len(categories)} category pages")

def sync_ai():
    path = ROOT / "data/ai-guides.json"
    data = json.loads(path.read_text(encoding="utf-8"))
    required = ("id","category","title","type","summary","bad","prompt","explanation","example","note","source","updated")
    if len(data) < 53 or len({a["id"] for a in data}) != len(data) or len({cat_slug(a["title"]) for a in data}) != len(data):
        raise ValueError("Incomplete or duplicate AI catalog")
    target = ROOT / "ai-bai"
    target.mkdir(exist_ok=True)
    rows, urls = [], ["ai-hoc.html", "category.html?domain=ai"]
    e = lambda v: escape(str(v), quote=True)
    course = sorted([x for x in data if x.get("lesson")], key=lambda x:x["lesson"]["order"])
    for a in data:
        if any(not isinstance(a.get(k),str) or not a[k].strip() for k in required) or not re.fullmatch(r"ai-[a-z0-9-]+",a["id"]) or not a["source"].startswith("https://") or a["type"] not in ("Bài học","Prompt mẫu","Hỏi đáp"):
            raise ValueError("Invalid AI guide: " + str(a.get("id")))
        url = "ai-bai/" + a["id"] + ".html"
        related = [x for x in data if x["category"] == a["category"] and x["id"] != a["id"]][:4]
        links = "".join('<li><a href="'+e(x["id"])+'.html">'+e(x["title"])+'</a></li>' for x in related)
        lesson = a.get("lesson")
        kind = "Bài học đầy đủ" if lesson else ("Trả lời nhanh" if a["type"]=="Hỏi đáp" else "Prompt mẫu" if a["type"]=="Prompt mẫu" else "Kỹ thuật ngắn" if a["category"]=="Kỹ thuật Prompt" else "Kiến thức ngắn")
        weak = f'<h2>Yêu cầu còn thiếu rõ ràng</h2><p id="weakPrompt">{e(a["bad"])}</p>'
        prompt = f'<h2>Prompt có thể sử dụng</h2><pre class="prompt" id="promptText">{e(a["prompt"])}</pre><div class="actions"><button class="primary" id="copyPrompt">Sao chép Prompt</button><button id="savePrompt" aria-pressed="false">♡ Lưu bài</button><span id="copyStatus" role="status"></span></div>'
        explanation = f'<p id="explanation">{e(a["explanation"])}</p>'
        example = f'<h2>Ví dụ thực hành</h2><p class="example-text" id="example">{e(a["example"])}</p>'
        caution = f'<p class="note" id="caution"><strong>Lưu ý:</strong> {e(a["note"])}</p>'
        lesson_nav = ""
        if lesson:
            objectives = "".join("<li>"+e(t)+"</li>" for t in lesson["objectives"])
            sections = "".join("<section><h2>"+e(t["title"])+"</h2><p>"+e(t["text"])+"</p></section>" for t in lesson["sections"])
            pos = course.index(a)
            back = '<a class="button light" href="'+e(course[pos-1]["id"])+'.html">← Bài trước</a>' if pos else ""
            forward = '<a class="button" href="'+e(course[pos+1]["id"])+'.html">Bài tiếp theo →</a>' if pos+1<len(course) else '<a class="button" href="../ai-hoc.html#course">Về lộ trình học</a>'
            title = lesson["title"]
            heading = f'Bài {lesson["order"]}/{len(course)} · {e(lesson["module"])} · {lesson["minutes"]} phút đọc và thực hành (ước tính)'
            workshop = ""
            if lesson.get("workshop"):
                w = lesson["workshop"]
                workshop = f'<section class="lesson-practice workshop"><h2>Bắt tay vào làm</h2><p>Dữ liệu giả lập, dùng để học và thử công cụ. Không nhập thông tin thật.</p><pre class="prompt" id="workshopPrompt">{e(w["prompt"])}</pre><button class="primary" id="copyWorkshop">Sao chép và thử Prompt</button><span class="small" id="workshopStatus" role="status"></span><details><summary>Đầu ra kỳ vọng để đối chiếu</summary><p>{e(lesson["answer"])}</p></details></section>'
            content = f'<div class="lesson-objectives"><h2>Mục tiêu bài học</h2><ul>{objectives}</ul></div>{workshop}{sections}<h2>Ghi nhớ</h2>{explanation}<section class="lesson-practice"><h2>Thực hành</h2><p>{e(lesson["exercise"])}</p><details><summary>Xem đáp án đối chiếu</summary><p>{e(lesson["answer"])}</p></details></section>{weak}{prompt}{example}{caution}<section class="lesson-practice"><h2>Tự kiểm tra</h2><p>{e(lesson["question"])}</p><details><summary>Xem giải thích</summary><p>{e(lesson["solution"])}</p></details></section>'
            lesson_nav = f'<div class="lesson-nav"><button id="completeLesson" aria-pressed="false">Đánh dấu đã học</button>{back}{forward}</div><span class="small completion-status" id="completionStatus" role="status">Tiến độ tự học, không phải kết quả kiểm tra năng lực.</span>'
        elif a["type"]=="Hỏi đáp":
            title = a["title"]
            heading = "TRẢ LỜI NHANH · "+e(a["category"])
            save_button = '<button id="savePrompt" aria-pressed="false">♡ Lưu bài</button>'
            faq_prompt = prompt.replace(save_button, "")
            content = f'<section class="quick-answer tc-reading-summary"><h2>Tóm tắt 30 giây – Trả lời nhanh</h2>{explanation}</section><div class="actions">{save_button}</div>{example}{caution}<details class="quick-details"><summary>Prompt hỗ trợ xử lý (nếu cần)</summary>{weak}{faq_prompt}</details>'
        elif a["type"]=="Prompt mẫu":
            title = a["title"]
            heading = "PROMPT MẪU · "+e(a["category"])
            sample = prompt_example(a)
            shown_example = '<details class="quick-details"><summary>Xem ví dụ đầy đủ</summary>'+example+'</details>' if sample else example
            risk = '<p>Yêu cầu này thiếu tiêu chí và dữ liệu để so sánh; AI có thể tự suy diễn hoặc chọn theo giả định chưa được xác nhận.</p>' if a["id"]=="ai-so-sanh" else ""
            content = f'{prompt}<h2>Cách dùng và điều kiện</h2>{explanation}{sample}{shown_example}<details class="quick-details"><summary>So sánh với yêu cầu chưa rõ</summary>{weak}{risk}</details>{caution}'
        else:
            title = a["title"]
            heading = kind.upper()+" · "+e(a["category"])
            content = f'<h2>Kiến thức cần nhớ</h2>{explanation}{example}{caution}<h2>Áp dụng với AI</h2>{weak}{prompt}<p class="small">Đây là hướng dẫn ngắn để tra cứu; xem lộ trình nếu muốn học từ căn bản.</p>'
        if a["type"] != "Hỏi đáp":
            content = reading_summary(a["explanation"] if len(a["explanation"].split()) <= 110 else a["summary"]) + content
        minutes = reading_minutes(a["summary"], a["prompt"], a["explanation"], a["example"], a["note"], *[x["text"] for x in (lesson or {}).get("sections",[])])
        meta = heading + ("" if lesson else f" · Đọc khoảng {minutes} phút (ước tính)") + " · Biên soạn: " + e(a["updated"])
        page = f"""<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{e(a['title'])} – Tra Cứu 365</title><meta name="description" content="{e(a['summary'])}"><link rel="canonical" href="{BASE+url}">{og(a["title"],a["summary"],url)}<link rel="icon" href="../tracuu360-icon.svg"><link rel="stylesheet" href="../ai-hoc.css"><script src="../site-local.js" defer></script><script src="../ai-bai.js" defer></script></head><body><header><div class="wrap"><nav><a href="../">← Tra Cứu 365</a><a href="../ai-hoc.html#course">Lộ trình học</a><a href="../ai-hoc.html#library">Thư viện AI</a></nav><p class="tc-article-meta">{meta}</p><h1>{e(title)}</h1><p class="lead">{e(a['summary'])}</p></div></header><main class="wrap"><nav class="tc-crumbs" aria-label="Đường dẫn"><a href="../">Trang chủ</a> › <a href="../ai-hoc.html">AI</a> › <a href="../ai-hoc.html#library">Thư viện</a> › <span aria-current="page">{e(a['category'])}</span></nav><article class="panel lesson-body" data-ai-id="{e(a['id'])}" data-format="{e(kind)}">{content}<h2>Nguồn tham khảo</h2><p><a href="{e(a['source'])}" target="_blank" rel="noopener noreferrer">{'Nguồn về phương pháp Prompt' if a.get('sourceScope')=='method' else 'Nguồn theo chủ đề'}</a> · {e(a.get('sourceLabel',''))}</p><p class="small">Biên soạn: {e(a['updated'])}. Ví dụ và bài tập là minh họa; kiểm chứng kết quả AI trước khi áp dụng. Thay nội dung trong dấu [ ] bằng dữ liệu được phép (nếu có).</p>{lesson_nav}<h2>Bài liên quan</h2><ul>{links}</ul><a class="button" href="../ai-hoc.html#builder">Tạo Prompt theo nhu cầu</a></article></main><footer>Tra Cứu 365 · Học AI có kiểm chứng</footer></body></html>"""
        (ROOT / url).write_text(page,encoding="utf-8")
        urls.append(url)
        rows.append({"id":a["id"],"domain":"ai","category":a["category"],"title":a["title"],"keywords":" ".join([a["type"],a["category"],a["bad"],a["prompt"],"AI prompt câu lệnh"]),"summary":a["summary"],"url":url})
    print(f"Synchronized {len(data)} AI lessons and {len({a['category'] for a in data})} learning categories")
    return rows, urls


def compact_passages(values):
    return list(dict.fromkeys(re.sub(r"\s+", " ", x).strip() for x in values if isinstance(x, str) and x.strip()))

def ai_passages(a):
    lesson = a.get("lesson") or {}
    return compact_passages([a.get(k) for k in ("bad", "prompt", "explanation", "example", "note")]
        + lesson.get("objectives", []) + [v for s in lesson.get("sections", []) for v in (s["title"], s["text"])]
        + [lesson.get(k) for k in ("exercise", "answer", "question", "solution")]
        + [(lesson.get("workshop") or {}).get("prompt")])

def textbook_passages(text):
    article = re.search(r"<article\b[^>]*>([\s\S]*?)</article>", text, re.I)
    if not article:
        raise ValueError("Missing textbook article")
    body = re.sub(r"<(nav|script|style|button)\b[^>]*>[\s\S]*?</\1>", " ", article[1], flags=re.I)
    body = re.sub(r"</(?:p|li|h[1-6]|pre|td|th|summary|figcaption|blockquote|dd|dt|div|section|details|tr)>", "\n", body, flags=re.I)
    return compact_passages([unescape(re.sub(r"<[^>]+>", " ", s)) for s in body.split("\n") if len(unescape(re.sub(r"<[^>]+>", " ", s)).strip())>3])

def build_content_index(guides):
    items = [{"id": g["id"], "passages": compact_passages([g.get("key"), *g["steps"], g["example"], g["note"], g.get("compatibility"), *g.get("platform", []), *g.get("versions", [])])} for g in guides]
    ai = json.loads((ROOT/"data/ai-guides.json").read_text(encoding="utf-8"))
    items += [{"id": a["id"], "passages": ai_passages(a)} for a in ai]
    for path in sorted((ROOT/"data/articles").glob("*.json")):
        a = json.loads(path.read_text(encoding="utf-8"))
        items.append({"id": a["id"], "passages": compact_passages([v for s in a["sections"] for v in (s["heading"], s["text"])])})
    extra = []
    outline = json.loads((ROOT/"data/ai-textbook-outline.json").read_text(encoding="utf-8"))
    for c in outline["published"]:
        n = c["n"]
        ident = f"textbook-{n:02d}"
        url = f"ai-giao-trinh/bai-{n:02d}.html"
        passages = textbook_passages((ROOT/url).read_text(encoding="utf-8"))
        if not passages:
            raise ValueError(f"Empty textbook: {n}")
        extra.append({"id": ident, "domain": "ai", "category": "Giáo trình AI", "title": f"Bài {n}. {c['title']}", "summary": c["lead"], "keywords": f"Giáo trình AI phần {c.get('part','')} {c['title']}", "url": url})
        items.append({"id": ident, "passages": passages})
    assert len({r["id"] for r in items}) == len(items) and all(r["passages"] for r in items)
    (ROOT/"data/search-content.json").write_text(json.dumps({"version": 1, "items": items, "extra": extra}, ensure_ascii=False, separators=(",", ":"))+"\n", encoding="utf-8")
    print(f"Full-text search: {len(items)} articles, {sum(len(r['passages']) for r in items)} passages")

def build():
    html = (ROOT / "data/office-guides.js").read_text(encoding="utf-8")
    match = re.search(r"const guides\s*=\s*", html)
    if not match:
        raise ValueError("Missing office dataset")
    guides, _ = json.JSONDecoder().raw_decode(html[match.end():])
    if any(not g.get(k) for g in guides for k in ("id", "cat", "type", "title", "steps", "note", "example", "when", "aliases", "group", "source")) or any(not re.fullmatch(r"[a-z0-9-]+", g["id"]) for g in guides):
        raise ValueError("Incomplete office guide")
    if len({g["id"] for g in guides}) != len(guides):
        raise ValueError("Duplicate office guide ID")
    if any(not isinstance(g["steps"], list) or any(not isinstance(t,str) or not t.strip() for t in g["steps"]) or not g["source"].startswith("https://") for g in guides):
        raise ValueError("Invalid guide steps or reference")
    if len({(g["cat"], cat_slug(g["title"])) for g in guides}) != len(guides):
        raise ValueError("Duplicate normalized title within category")
    if len({cat_slug(g["cat"]) for g in guides}) != len({g["cat"] for g in guides}):
        raise ValueError("Category URL collision")
    sync_office(guides)
    rows = [{"id": g["id"], "domain": "tin-hoc", "category": g["cat"],
             "title": g["title"], "keywords": " ".join(str(g.get(k, "")) for k in ("aliases", "key", "group")),
             "summary": g.get("when", ""), "url": (g["id"] + ".html" if g["id"] == "excel-tra-cuu-du-lieu-bang-vlookup" else "tin-hoc.html?q=" + quote(g["title"], safe=""))} for g in guides]
    urls = ["", "tin-hoc.html", "van-hoa.html", "gioi-thieu.html", "du-lieu-ca-nhan.html", "le-tet.html", "lich-phap.html", "ngay-gio-tuoi.html", "hoi-dap-phong-thuy.html"] + [g["id"]+".html" for g in guides] + [cat_slug(cat)+".html" for cat in {g["cat"] for g in guides}]
    for path in sorted((ROOT / "data/articles").glob("*.json")):
        a = json.loads(path.read_text(encoding="utf-8"))
        if a["id"] != path.stem or not re.fullmatch(r"[a-z0-9-]+", a["id"]):
            raise ValueError(f"Invalid article ID: {path}")
        url = static_page(a)
        urls.extend([url, "category.html?domain="+quote(a["domain"], safe="")])
        rows.append({"id": a["id"], "domain": a["domain"], "category": a["category"],
                     "title": a["title"], "keywords": " ".join(a.get("keywords", [])),
                     "summary": a["summary"], "url": url})
    ai_rows, ai_urls = sync_ai()
    rows.extend(ai_rows)
    urls.extend(ai_urls)
    urls.extend(str(p.relative_to(ROOT)).replace("\\", "/") for p in sorted((ROOT / "ai-giao-trinh").glob("bai-*.html")))
    if len({r["id"] for r in rows}) != len(rows):
        raise ValueError("Duplicate article ID")
    if len(guides) < 791:
        raise ValueError("Office dataset unexpectedly reduced")
    target = ROOT / "data/search-index.json"
    target.write_text(json.dumps(rows, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    build_content_index(guides)
    # Keep textbook metadata and discovery catalog in sync with the actual published pages.
    for path in sorted((ROOT/"ai-giao-trinh").glob("bai-*.html")):
        text = path.read_text(encoding="utf-8")
        if 'property="og:title"' not in text:
            title = unescape(re.search(r"<title>(.*?)</title>",text,re.S)[1])
            description = unescape(re.search(r'<meta name="description" content="([^"]*)"',text)[1])
            rel = path.relative_to(ROOT).as_posix()
            text = text.replace("</head>",og(title,description,rel)+"</head>",1)
            path.write_text(text,encoding="utf-8")
    discover_path = ROOT/"data/discover.json"
    if discover_path.exists():
        old = json.loads(discover_path.read_text(encoding="utf-8"))
        extras = json.loads((ROOT/"data/search-content.json").read_text(encoding="utf-8"))["extra"]
        def item(x):
            return dict(id=x["id"],title=x["title"],category=x["category"],summary=x["summary"],url=x["id"]+".html" if x["domain"]=="tin-hoc" else x["url"])
        catalog = {x["id"]:item(x) for x in rows+extras}
        daily = [catalog[x["id"]] for x in old["daily"] if x["id"] in catalog]
        assert daily and all((ROOT/x["url"]).is_file() for x in catalog.values())
        discover_path.write_text(json.dumps({"daily":daily,"all":[{k:x[k] for k in ("id","title","url")} for x in catalog.values()]},ensure_ascii=False,separators=(",",":"))+"\n",encoding="utf-8")
    update_sitemap(urls)
    print(f"Indexed {len(rows)} articles")

if __name__ == "__main__":
    build()
