#!/usr/bin/env python3
"""Synthetic teaching data only. Standard library, no external services."""
import csv,json,statistics,math
from pathlib import Path
path=Path(__file__).with_name("part5-du-lieu.csv")
with path.open(encoding="utf-8",newline="") as f:
    raw=list(csv.DictReader(f,delimiter=";"))
assert len({r["Ma"] for r in raw})==len(raw)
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
