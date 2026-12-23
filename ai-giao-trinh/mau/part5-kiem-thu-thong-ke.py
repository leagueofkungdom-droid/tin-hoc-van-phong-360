#!/usr/bin/env python3
"""Independent arithmetic checks and synthetic edge cases. No external libraries."""
import csv,json,math,subprocess,sys,tempfile
from pathlib import Path
root=Path(__file__).resolve().parent
def run(p):return json.loads(subprocess.check_output([sys.executable,str(root/"part5-phan-tich.py"),str(p)],text=True,encoding="utf-8"))
base=run(root/"part5-du-lieu.csv")
v=[80,90,70,60,80,100]
mean=sum(v)/6
sd=math.sqrt(sum((x-mean)**2 for x in v)/5)
assert base["overall"]["mean"]==mean==80
assert base["overall"]["median"]==80 and base["overall"]["sample_sd"]==round(sd,4)==14.1421
assert base["overall"]["pass"]==4 and base["overall"]["valid"]==6
assert base["groups"]["A"]["sample_sd"]==10 and base["groups"]["B"]["sample_sd"]==20
with tempfile.TemporaryDirectory() as td:
    p=Path(td)/"test.csv"
    def write(rows):
        with p.open("w",encoding="utf-8",newline="") as f:
            w=csv.writer(f,delimiter=";");w.writerow(["Ma","Nhom","Diem"]);w.writerows(rows)
    vals=["0","100","79.999","80","-1","110","","abc","NaN","inf"]
    write([(f"{i+1:03d}","A",x) for i,x in enumerate(vals)])
    r=run(p);assert [x["TrangThai"] for x in r["rows"]]==["HopLe"]*4+["Loi","Loi","Thieu","Loi","Loi","Loi"]
    assert r["overall"]["valid"]==4 and r["overall"]["pass"]==2 and r["overall"]["missing"]==1 and r["overall"]["invalid"]==5
    assert r["groups"]["B"]["pass_pct"] is None and r["groups"]["B"]["mean"] is None
    write([("001","A","80")]);assert run(p)["overall"]["sample_sd"] is None
    for bad in [[("001","C","80")],[("1","A","80")],[("001","A","80"),("001","B","90")]]:
        write(bad);assert subprocess.run([sys.executable,str(root/"part5-phan-tich.py"),str(p)],capture_output=True).returncode!=0
print("Independent arithmetic, 10 point edge cases, empty/single groups and 3 malformed datasets PASS")
