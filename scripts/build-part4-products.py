#!/usr/bin/env python3
"""AI-authored, deterministic product creation experiment. All inputs synthetic."""
from pathlib import Path
import csv, json, hashlib, zipfile
from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from pptx import Presentation
from pptx.util import Inches as PI, Pt as PP
from pptx.dml.color import RGBColor as PC
from pptx.enum.shapes import MSO_SHAPE
import xlsxwriter
from openpyxl import load_workbook
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.pagesizes import A4
from pypdf import PdfReader

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/"ai-giao-trinh/mau"
BLUE="173B5B"; TEAL="147D78"; PALE="EAF3F6"
def create():
    source=(OUT/"part4-nguon.txt").read_text(encoding="utf-8")
    assert "16 sách" in source and "12 sách" in source and "10 bản" in source and "6 bản" in source
    with (OUT/"part4-du-lieu.csv").open(encoding="utf-8",newline="") as f:
        raw=list(csv.DictReader(f,delimiter=";"))
    data=[(r["Ma"],r["Nhom"],int(r["SoLuong"]) if r["SoLuong"] else None) for r in raw]
    assert len(data)==6
    valid=[r for r in data if r[2] is not None and r[2]>=0]
    sums={g:sum(r[2] for r in valid if r[1]==g) for g in ("A","B")}
    progress=[("Sách",16,12,"Mai"),("Bản tóm tắt",10,6,"Chưa phân công")]
    assert sums=={"A":30,"B":20}
    # DOCX: a real one-page report with a real table and editable heading styles.
    doc=Document(); sec=doc.sections[0]
    sec.page_width=Inches(8.27);sec.page_height=Inches(11.69)
    sec.top_margin=Inches(.75);sec.bottom_margin=Inches(.7);sec.left_margin=sec.right_margin=Inches(.75)
    for n,size in [("Normal",11),("Title",24),("Heading 1",14)]:
        st=doc.styles[n];st.font.name="Calibri";st.font.size=Pt(size);st.font.color.rgb=RGBColor.from_string(BLUE if n!="Normal" else "253748")
    doc.add_paragraph("TRA CỨU 365  |  GIÁO TRÌNH AI  •  PHẦN IV").runs[0].font.color.rgb=RGBColor.from_string(TEAL)
    doc.add_heading("Báo cáo tiến độ Ngày hội đọc sách",0)
    doc.add_paragraph("Bản thực hành giả lập  |  Ngày sự kiện: 30/12  |  Chưa chốt giờ và địa điểm")
    doc.add_heading("1. Kết quả",1)
    t=doc.add_table(rows=1,cols=6);t.style="Table Grid"
    hdr=["Việc","Cần","Đã có","Còn","Tỷ lệ","Phụ trách"]
    for i,s in enumerate(hdr):
        c=t.rows[0].cells[i];c.text=s
        sh=OxmlElement("w:shd");sh.set(qn("w:fill"),BLUE);c._tc.get_or_add_tcPr().append(sh)
        for run in c.paragraphs[0].runs:run.font.bold=True;run.font.color.rgb=RGBColor.from_string("FFFFFF")
    for name,n,k,owner in progress:
        for c,v in zip(t.add_row().cells,[name,str(n),str(k),str(n-k),f"{k/n:.0%}",owner]):c.text=v
    for row in t.rows:
        for c,w in zip(row.cells,[1.42,.65,.73,.60,.70,1.65]):c.width=Inches(w)
    doc.add_heading("2. Việc chưa chốt",1)
    doc.add_paragraph("Giờ và địa điểm; người hoàn thiện bản tóm tắt; poster do Nam đề xuất, chưa duyệt. Chưa xác định hạn hoàn thành từng đầu việc.")
    doc.add_heading("3. Đề xuất",1)
    doc.add_paragraph("Hoàn thiện 4 sách và 4 bản tóm tắt; xác nhận giờ, địa điểm, phân công tóm tắt và quyết định về poster. Chỉ gửi thông báo chính thức sau khi cả giờ và địa điểm được xác nhận.")
    doc.add_paragraph("Nguồn: S1.1–S1.2 và S2.1–S2.2 (tài liệu mẫu của Bài 18). Hai tỷ lệ được tính riêng, không gộp thành tiến độ chung.").runs[0].italic=True
    sec.footer.paragraphs[0].text="Mẫu học tập • Không phải báo cáo sự kiện thật"
    doc.save(OUT/"part4-bao-cao.docx")
    # XLSX: formulas with independently computed initial caches; no Excel engine claim.
    wb=xlsxwriter.Workbook(OUT/"part4-san-pham.xlsx")
    head=wb.add_format({"bold":True,"bg_color":"#"+BLUE,"font_color":"white","text_wrap":True,"valign":"vcenter"})
    inp=wb.add_format({"font_color":"#2455A5"})
    code=wb.add_format({"num_format":"@","font_color":"#2455A5"})
    pct=wb.add_format({"num_format":"0.0%"}); wrap=wb.add_format({"text_wrap":True,"valign":"top"})
    warn=wb.add_format({"font_color":"#9A4B00","text_wrap":True})
    def sheet(name,headers,widths):
        s=wb.add_worksheet(name);s.hide_gridlines(2);s.freeze_panes(1,0);s.write_row(0,0,headers,head);s.set_row(0,26)
        for i,w in enumerate(widths):s.set_column(i,i,w)
        return s
    s=sheet("DuLieu",["Ma","Nhom","SoLuong","TrangThai"],[14,14,16,18])
    for i,(m,g,v) in enumerate(data,1):
        s.write_string(i,0,m,code);s.write(i,1,g,inp)
        if v is not None:s.write_number(i,2,v,inp)
        status="Thieu" if v is None else "HopLe" if v>=0 else "Loi"
        s.write_formula(i,3,f'=IF(C{i+1}="","Thieu",IF(ISNUMBER(C{i+1}),IF(C{i+1}>=0,"HopLe","Loi"),"Loi"))',None,status)
    s.autofilter("A1:D7");s.write("A9","Nguồn: part4-du-lieu.csv",wrap)
    s=sheet("TongHop",["Nhóm / chỉ số","Giá trị"],[25,18])
    for i,g in enumerate(("A","B"),1):
        s.write(i,0,g);s.write_formula(i,1,f'=SUMIFS(DuLieu!C2:C7,DuLieu!B2:B7,"{g}",DuLieu!D2:D7,"HopLe")',None,sums[g])
    s.write("A4","Tổng hợp lệ");s.write_formula("B4",'=SUMIF(DuLieu!D2:D7,"HopLe",DuLieu!C2:C7)',None,sum(sums.values()))
    for i,(label,st,n) in enumerate([("Hợp lệ","HopLe",4),("Thiếu","Thieu",1),("Lỗi","Loi",1)],4):
        s.write(i,0,label);s.write_formula(i,1,f'=COUNTIF(DuLieu!D2:D7,"{st}")',None,n)
    s.write("A8","Tỷ trọng A");s.write_formula("B8","=IF(B4=0,\"\",B2/B4)",pct,.6)
    s.write("A9","Tỷ trọng B");s.write_formula("B9","=IF(B4=0,\"\",B3/B4)",pct,.4)
    chart=wb.add_chart({"type":"column"});chart.add_series({"name":"Tổng hợp lệ","categories":"=TongHop!$A$2:$A$3","values":"=TongHop!$B$2:$B$3","fill":{"color":"#"+TEAL},"data_labels":{"value":True}})
    chart.set_title({"name":"Tổng số lượng hợp lệ theo nhóm"});chart.set_legend({"none":True});chart.set_y_axis({"min":0,"name":"Số lượng"});s.insert_chart("D2",chart)
    s=sheet("TienDo",["Việc","Cần","Đã có","Còn","Tỷ lệ","Phụ trách"],[22,12,12,12,14,25])
    for i,(n,k,v,o) in enumerate(progress,1):
        s.write(i,0,n);s.write_number(i,1,k,inp);s.write_number(i,2,v,inp);s.write_formula(i,3,f"=B{i+1}-C{i+1}",None,k-v);s.write_formula(i,4,f'=IF(B{i+1}=0,"",C{i+1}/B{i+1})',pct,v/k);s.write(i,5,o)
    s.write("A5","Nguồn: S1.2/S2.1");s.write("A6","Không gộp hai tỷ lệ.",warn)
    s=sheet("ChiPhi",["Khoản","SL","Đơn giá (nghìn)","Thành tiền (nghìn)","Trạng thái"],[24,12,22,24,33])
    for i,(n,q,p) in enumerate([("Bút",4,25),("Giấy",2,40)],1):
        s.write(i,0,n);s.write_number(i,1,q,inp);s.write_number(i,2,p,inp);s.write_formula(i,3,f"=B{i+1}*C{i+1}",None,q*p);s.write(i,4,"Đã biết")
    s.write("A4","Phí giao");s.write("E4","Chưa biết",warn)
    s.write("A5","Tổng đã biết");s.write_formula("D5","=SUM(D2:D3)",None,180)
    s.write("A6","Ngân sách");s.write_number("D6",200,inp)
    s.write("A7","Còn trước phí giao");s.write_formula("D7","=D6-D5",None,20)
    s.write("A8","Tổng cuối");s.write_formula("D8",'=IF(ISNUMBER(D4),D5+D4,"")',None,"");s.write("E8","Chưa xác định",warn)
    s.write("A10","Nguồn: đề bài 21, chi phí giả lập.")
    s=sheet("KeHoach",["Mã","Việc","Người","Hạn","Trạng thái","Điều kiện"],[10,30,23,16,24,33])
    with (OUT/"part4-ke-hoach-mau.csv").open(encoding="utf-8",newline="") as f:
        for i,r in enumerate(list(csv.reader(f,delimiter=";"))[1:],1):
            s.write_row(i,0,r,wrap);s.set_row(i,31)
    s.write("A8","Nguồn S1/S2; hạn chưa xác định.",warn)
    s=sheet("KiemLich",["Lịch","Bắt đầu (phút)","Kết thúc (phút)","Ghi chú"],[14,21,22,32])
    for i,(n,b,e) in enumerate([("A",480,540),("B",540,600),("C",530,560)],1):s.write_row(i,0,[n,b,e,"30/12, UTC+7"])
    for i,(a,b,label,expected) in enumerate([(2,3,"A/B",0),(2,4,"A/C",10),(3,4,"B/C",20)],6):
        s.write(i,0,label);s.write_formula(i,1,f"=MAX(0,MIN(C{a},C{b})-MAX(B{a},B{b}))",None,expected)
    s.write("A11","Chưa biết địa điểm / di chuyển.",warn)
    wb.close()
    # PPTX: 5 editable slides, actual native shapes and speaker notes.
    p=Presentation();p.slide_width=PI(13.333);p.slide_height=PI(7.5)
    def box(sl,x,y,w,h,text,size=24,color=BLUE,bold=False):
        sh=sl.shapes.add_textbox(PI(x),PI(y),PI(w),PI(h));tf=sh.text_frame;tf.word_wrap=True
        para=tf.paragraphs[0];para.text=text;para.font.name="Calibri";para.font.size=PP(size);para.font.bold=bold;para.font.color.rgb=PC.from_string(color);return sh
    def slide(n,title,body,notes):
        sl=p.slides.add_slide(p.slide_layouts[6]);sl.background.fill.solid();sl.background.fill.fore_color.rgb=PC.from_string("F7FAFC")
        box(sl,.65,.25,12,.45,"TRA CỨU 365  |  BÀI 20  •  DỮ LIỆU GIẢ LẬP",14,TEAL,True)
        box(sl,.65,.85,12,1.05,title,34,BLUE,True)
        for i,line in enumerate(body):box(sl,.85,2.2+i*1.15,11.7,1.0,line,25)
        box(sl,.65,7,11,.3,"Nguồn: S1/S2 – mẫu Phần IV",12,"536679");box(sl,12.1,7,.6,.3,str(n),12,TEAL)
        sl.notes_slide.notes_text_frame.text=notes
        return sl
    slide(1,"Ngày hội đọc sách • 30/12",["Mục tiêu: báo cáo tiến độ và xin quyết định.","Giờ và địa điểm chưa chốt."],"30 giây: giới thiệu phạm vi và điều còn mở.")
    sl=slide(2,"Hai nhóm sản phẩm, hai tỷ lệ",[],"75 giây: sách còn 4; tóm tắt còn 4. Không gộp hai tỷ lệ.")
    for i,(name,n,k,_) in enumerate(progress):
        y=2.2+i*1.8;box(sl,.85,y,11,.6,f"{name}: {k}/{n}  •  {k/n:.0%}",26,BLUE,True)
        for w,col in [(11.2,"DCE6EB"),(11.2*k/n,TEAL)]:
            sh=sl.shapes.add_shape(MSO_SHAPE.RECTANGLE,PI(.85),PI(y+.75),PI(w),PI(.42));sh.fill.solid();sh.fill.fore_color.rgb=PC.from_string(col);sh.line.fill.background()
    slide(3,"Việc chưa chốt",["Giờ và địa điểm chưa xác nhận.","Người hoàn thiện tóm tắt chưa phân công.","Poster: Nam đề xuất, chưa duyệt."],"60 giây: phân biệt đề xuất với quyết định.")
    slide(4,"Kế hoạch hoàn thiện",["Mai phụ trách 4 sách còn lại.","Cần phân công hoàn thiện 4 bản tóm tắt.","Hạn từng đầu việc chưa xác định."],"75 giây: không tự đặt hạn hay người thực hiện.")
    slide(5,"Đề nghị quyết định",["Xác nhận giờ và địa điểm.","Phân công tóm tắt; quyết định về poster.","Chỉ gửi chính thức sau xác nhận giờ và nơi."],"60 giây: chốt điều cần quyết định; chưa gửi thật.")
    p.save(OUT/"part4-trinh-bay.pptx")
    # PDF source, a real selectable-text PDF, not a renamed HTML.
    font=Path("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf")
    pdfmetrics.registerFont(TTFont("DV",str(font)))
    pdf=canvas.Canvas(str(OUT/"part4-nguon.pdf"),pagesize=A4)
    pdf.setTitle("Nguồn giả lập – Ngày hội đọc sách")
    pdf.setFillColor("#"+BLUE);pdf.setFont("DV",19);pdf.drawString(42,790,"Ngày hội đọc sách – Nguồn mẫu")
    pdf.setFont("DV",10);pdf.drawString(42,765,"Tra Cứu 365 | Dữ liệu tự tạo, không phải hồ sơ thật.")
    y=730
    from reportlab.lib.utils import simpleSplit
    for line in source.splitlines():
        if not line:y-=12;continue
        pdf.setFont("DV",12 if line.startswith(("S1","S2")) else 11)
        for part in simpleSplit(line,"DV",12 if line.startswith(("S1","S2")) else 11,510):
            pdf.drawString(42,y,part);y-=19
        y-=7
    pdf.save()

def verify():
    d=Document(OUT/"part4-bao-cao.docx")
    assert len(d.tables)==1 and len(d.tables[0].rows)==3
    assert [c.text for c in d.tables[0].rows[1].cells]==["Sách","16","12","4","75%","Mai"]
    assert d.tables[0].rows[2].cells[4].text=="60%"
    p=Presentation(OUT/"part4-trinh-bay.pptx")
    assert len(p.slides)==5 and all(s.has_notes_slide for s in p.slides)
    assert "75%" in " ".join(sh.text for sh in p.slides[1].shapes if sh.has_text_frame)
    assert "60%" in " ".join(sh.text for sh in p.slides[1].shapes if sh.has_text_frame)
    w=load_workbook(OUT/"part4-san-pham.xlsx",data_only=False);v=load_workbook(OUT/"part4-san-pham.xlsx",data_only=True)
    assert [w["DuLieu"].cell(i,1).value for i in range(2,8)]==["001","002","003","004","005","006"]
    assert w["DuLieu"]["C6"].value is None and w["DuLieu"]["C7"].value==-5
    assert all(w["DuLieu"].cell(i,4).data_type=="f" for i in range(2,8))
    checks={"TongHop":{"B2":30,"B3":20,"B4":50,"B5":4,"B6":1,"B7":1,"B8":.6,"B9":.4},"TienDo":{"D2":4,"E2":.75,"D3":4,"E3":.6},"ChiPhi":{"D2":100,"D3":80,"D5":180,"D7":20},"KiemLich":{"B7":0,"B8":10,"B9":20}}
    for s,items in checks.items():
        for addr,n in items.items():assert w[s][addr].data_type=="f" and v[s][addr].value==n,(s,addr)
    assert w["ChiPhi"]["D4"].value is None and v["ChiPhi"]["D8"].value in (None,"")
    assert len(w["TongHop"]._charts)==1
    pdf=PdfReader(OUT/"part4-nguon.pdf");assert len(pdf.pages)==1
    txt=pdf.pages[0].extract_text();assert all(x in txt for x in ["S1","S2","16 sách","12 sách","10 bản","6 bản"])
    names=["part4-bao-cao.docx","part4-san-pham.xlsx","part4-trinh-bay.pptx","part4-nguon.pdf"]
    for n in names[:3]:
        with zipfile.ZipFile(OUT/n) as z:assert z.testzip() is None
    report={"method":"AI-authored Python executed; reopen actual formats using libraries; spreadsheet formula strings plus independent arithmetic/cached values, not native Excel calculation; no external AI trial or human learner validation.","checks":{"word_table":True,"xlsx_codes_and_formulas":True,"xlsx_cached_values":checks,"pptx_five_slides_notes":True,"pdf_extracted_source":True},"files":[{"name":n,"bytes":(OUT/n).stat().st_size,"sha256":hashlib.sha256((OUT/n).read_bytes()).hexdigest()} for n in names]}
    (ROOT/"docs/ai-part4-product-run.json").write_text(json.dumps(report,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    print("PART4_PRODUCT "+json.dumps(report,ensure_ascii=False))
if __name__=="__main__":
    create();verify()
