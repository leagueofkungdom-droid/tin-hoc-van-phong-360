#!/usr/bin/env python3
"""Synthetic teaching data only. Standard library, no external services."""
import csv,json,statistics,math,sys,re
from pathlib import Path
path=Path(sys.argv[1]) if len(sys.argv)>1 else Path(__file__).with_name("part5-du-lieu.csv")
with path.open(encoding="utf-8",newline="") as f:
    reader=csv.DictReader(f,delimiter=";")
    if reader.fieldnames!=["Ma","Nhom","Diem"]: raise ValueError("Sai cấu trúc cột")
    raw=list(reader)
if any(set(r)!={"Ma","Nhom","Diem"} or any(v is None for v in r.values()) for r in raw): raise ValueError("Sai cấu trúc dòng")
if any(not re.fullmatch(r"[0-9]{3}",r["Ma"]) or r["Nhom"] not in ("A","B") for r in raw): raise ValueError("Mã hoặc nhóm không hợp lệ")
if len({r["Ma"] for r in raw})!=len(raw): raise ValueError("Mã trùng")
rows=[]
for r in raw:
    s=r["Diem"].strip(); v=None
    if not s: state="Thieu"
    else:
        try:
            v=float(s); state="HopLe" if math.isfinite(v) and 0<=v<=100 else "Loi"
        except ValueError: state="Loi"
    rows.append({"Ma":r["Ma"],"Nhom":r["Nhom"],"DiemGoc":r["Diem"],"TrangThai":state,"DiemHopLe":v if state=="HopLe" else None})
def summarize(rs):
    vals=[r["DiemHopLe"] for r in rs if r["TrangThai"]=="HopLe"]
    n=len(vals); k=sum(v>=80 for v in vals)
    return {"total":len(rs),"valid":n,"missing":sum(r["TrangThai"]=="Thieu" for r in rs),"invalid":sum(r["TrangThai"]=="Loi" for r in rs),"pass":k,"pass_pct":round(100*k/n,4) if n else None,"mean":statistics.mean(vals) if n else None,"median":statistics.median(vals) if n else None,"sample_sd":round(statistics.stdev(vals),4) if n>1 else None}
print(json.dumps({"synthetic":True,"groups":{g:summarize([r for r in rows if r["Nhom"]==g]) for g in ("A","B")},"overall":summarize(rows),"rows":rows},ensure_ascii=False,indent=2))
