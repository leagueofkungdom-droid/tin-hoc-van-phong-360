#!/usr/bin/env python3
"""Local, synthetic, deterministic teaching checks. No network, no execution of model output."""
import csv,json
from pathlib import Path
from fractions import Fraction
root=Path(__file__).resolve().parent
def ratio(k,n):
    if type(k) is not int or type(n) is not int or n<=0 or not 0<=k<=n:return None
    return round(100*float(Fraction(k,n)),4)
def decision(critical,evidence):
    if critical is True:return "BLOCK"
    if critical is not False or type(evidence) is not bool:return "REVIEW"
    return "PASS_SCOPE" if evidence else "REVIEW"
r=[(3,4),(0,4),(0,0),(5,4),(-1,4),(None,4),(4,4),(2,3),(True,4),(1,-1)]
g=[]
with (root/"part7-du-lieu-gia.csv").open(encoding="utf-8",newline="") as f:
    rows=list(csv.DictReader(f,delimiter=";"))
assert len(rows)==8 and len({x["MaGia"] for x in rows})==8
assert all(x["Nhom"] in ("A","B") and x["Dat"] in ("0","1") for x in rows)
for name in ("A","B","Chung"):
    v=[x for x in rows if name=="Chung" or x["Nhom"]==name]
    g.append({"Nhom":name,"Tong":len(v),"Dat":sum(int(x["Dat"]) for x in v)})
print(json.dumps({"ratios":[ratio(k,n) for k,n in r],"decisions":[decision(c,e) for c,e in [(True,True),(True,False),(False,False),(False,True),(None,True)]],"aggregate":g},ensure_ascii=False,indent=2))
