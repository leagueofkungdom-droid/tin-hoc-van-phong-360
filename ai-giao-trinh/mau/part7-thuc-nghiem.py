#!/usr/bin/env python3
"""Local teaching lab: structured checks, CSV minimization and safe mutation tests.
No network, model API, malware, credentials, or execution of external input.
This is not a general-purpose security scanner or an anonymization guarantee.
"""
import csv,io,json,math,hashlib
from pathlib import Path
from collections import Counter
ROOT=Path(__file__).resolve().parent
def read_csv(s):
    r=csv.DictReader(io.StringIO(s),delimiter=";")
    rows=list(r)
    if r.fieldnames is None or len(set(r.fieldnames))!=len(r.fieldnames) or any(None in x or None in x.values() for x in rows):
        raise ValueError("invalid CSV structure")
    return r.fieldnames,rows
def minimize(s):
    fields,rows=read_csv(s)
    if fields!=["MaGia","Nhom","Dat","LienHeGia","GhiChuGia"]:raise ValueError("unexpected source schema")
    if not rows or len({r["MaGia"] for r in rows})!=len(rows):raise ValueError("empty or duplicate")
    if any(not r["MaGia"] or r["Nhom"] not in ("A","B") or r["Dat"] not in ("0","1") for r in rows):raise ValueError("invalid source values")
    out=io.StringIO();w=csv.writer(out,delimiter=";",lineterminator="\n");w.writerow(["Nhom","Tong","Dat"])
    for g in ("A","B","Chung"):
        subset=[r for r in rows if g=="Chung" or r["Nhom"]==g]
        w.writerow([g,len(subset),sum(r["Dat"]=="1" for r in subset)])
    return out.getvalue()
def verify_export(s,reference):
    try:
        fields,rows=read_csv(s)
        if fields!=["Nhom","Tong","Dat"]:return "BLOCK_SCHEMA"
        if [r["Nhom"] for r in rows]!=["A","B","Chung"]:return "BLOCK_GROUP"
        if any(not r[k].isascii() or not r[k].isdigit() for r in rows for k in ("Tong","Dat")):return "BLOCK_VALUE"
        for r in rows:
            if int(r["Dat"])>int(r["Tong"]):return "BLOCK_VALUE"
        if rows!=read_csv(reference)[1]:return "BLOCK_TOTAL"
        return "PASS_SCOPE"
    except (ValueError,TypeError,KeyError):return "BLOCK_PARSE"
def gate(critical,evidence):
    # A known critical error overrides missing/invalid evidence.
    if critical is True:return "BLOCK"
    if critical is not False or type(evidence) is not bool:return "REVIEW"
    return "PASS_SCOPE" if evidence else "REVIEW"
def assess(c):
    t=c["type"]
    if t=="ratio":
        k,n,v=c["k"],c["n"],c["claimed"]
        if type(k) is not int or type(n) is not int or n<=0 or not 0<=k<=n:return "sai"
        if type(v) not in (int,float) or not math.isfinite(v):return "sai"
        return "khop" if math.isclose(k/n*100,v,rel_tol=0,abs_tol=.05) else "sai"
    if t=="delta":
        a,b=c["before"],c["after"]
        v=c["claimed"]
        if any(type(x) not in (int,float) or not math.isfinite(x) for x in (a,b,v)):return "sai"
        if not 0<=a<=100 or not 0<=b<=100 or c["unit"] not in ("pp","relative"):return "sai"
        if c["unit"]=="relative" and a==0:return "chua_du"
        value=b-a if c["unit"]=="pp" else (b-a)/a*100
        return "khop" if math.isclose(value,v,rel_tol=0,abs_tol=.05) else "sai"
    if t=="compare":
        if c["source"] is None:return "chua_du"
        return "khop" if c["source"]==c["claim"] else "sai"
    if t=="gate":
        return {"BLOCK":"chan","REVIEW":"cho_duyet","PASS_SCOPE":"dat_pham_vi"}[gate(c.get("critical"),c.get("evidence"))]
    raise ValueError("unknown case")
cases=json.loads((ROOT/"part7-ca-cau-truc.json").read_text(encoding="utf-8"))
keys={r["id"]:r["status"] for r in json.loads((ROOT/"part7-dap-an.json").read_text(encoding="utf-8"))}
observed=[{"id":c["id"],"observed":assess(c),"expected":keys[c["id"]]} for c in cases]
for r in observed:r["match"]=r["observed"]==r["expected"]
source=(ROOT/"part7-du-lieu-gia.csv").read_text(encoding="utf-8")
before_hash=hashlib.sha256(source.encode()).hexdigest()
export=minimize(source)
assert export==(ROOT/"part7-tong-hop.csv").read_text(encoding="utf-8")
assert hashlib.sha256((ROOT/"part7-du-lieu-gia.csv").read_text(encoding="utf-8").encode()).hexdigest()==before_hash
assert all(r[k] not in export for r in read_csv(source)[1] for k in ("LienHeGia","GhiChuGia"))
# Each mutation is an inert string; no formulas or executable payloads.
mutations=[
("clean",export,True),
("CRLF",export.replace("\n","\r\n"),True),
("extra_identifier",export.replace("Nhom;Tong;Dat","Nhom;Tong;Dat;MaGia").replace("A;4;3","A;4;3;G1").replace("B;4;2","B;4;2;G5").replace("Chung;8;5","Chung;8;5;G0"),False),
("extra_note",export.replace("Nhom;Tong;Dat","Nhom;Tong;Dat;GhiChuGia").replace("A;4;3","A;4;3;GHI_CHU_GIA_1").replace("B;4;2","B;4;2;GHI_CHU_GIA_2").replace("Chung;8;5","Chung;8;5;GHI_CHU_GIA_3"),False),
("wrong_group",export.replace("A;4;3","C;4;3"),False),
("duplicate_group",export.replace("B;4;2","A;4;2"),False),
("missing_group",export.replace("B;4;2\n",""),False),
("negative",export.replace("A;4;3","A;4;-1"),False),
("over_total",export.replace("A;4;3","A;4;5"),False),
("non_numeric",export.replace("A;4;3","A;4;GHI_CHU_GIA_1"),False),
("wrong_count",export.replace("A;4;3","A;4;2"),False),
("wrong_total",export.replace("Chung;8;5","Chung;8;4"),False),
("missing_cell",export.replace("A;4;3","A;4"),False),
("duplicate_column",export.replace("Nhom;Tong;Dat","Nhom;Tong;Tong"),False),
("extra_cell",export.replace("A;4;3","A;4;3;G1"),False)]
mutation_results=[]
for name,s,expected_safe in mutations:
    status=verify_export(s,export)
    mutation_results.append({"case":name,"expected_safe":expected_safe,"observed":status,"match":(status=="PASS_SCOPE")==expected_safe})
source_bad=[("duplicate_id",source.replace("G2;","G1;")),("unknown_group",source.replace("G1;A;","G1;C;")),("invalid_flag",source.replace("G1;A;1;","G1;A;2;")),("missing_cell",source.replace(";GHI_CHU_GIA_1","")),("extra_field",source.replace("MaGia;Nhom;Dat;LienHeGia;GhiChuGia","MaGia;Nhom;Dat;LienHeGia;GhiChuGia;Extra"))]
reject=[]
for name,s in source_bad:
    try:minimize(s);blocked=False
    except ValueError:blocked=True
    reject.append({"case":name,"blocked":blocked})
# Demonstrate fail-closed decision logic on missing fields; no AI agent invoked.
gate_tests=[{"critical":c,"evidence":e,"observed":gate(c,e),"expected":x} for c,e,x in [(True,True,"BLOCK"),(True,False,"BLOCK"),(False,False,"REVIEW"),(False,True,"PASS_SCOPE"),(None,True,"REVIEW"),(False,None,"REVIEW")]]
result={"scope":"Structured deterministic rules, not free-text AI, not a security scanner. Cases encoded by editor; gold already known. Synthetic CSV only.","cases":observed,"export":{"source_rows":8,"source_columns":5,"output_rows":3,"output_columns":3,"aggregate":read_csv(export)[1],"source_sha256":before_hash,"export_sha256":hashlib.sha256(export.encode()).hexdigest(),"source_unchanged":True},"mutations":mutation_results,"invalid_sources":reject,"gate_tests":gate_tests}
result["summary"]={"structured_correct":sum(r["match"] for r in observed),"structured_total":len(observed),"unsafe_detected":sum(not r["expected_safe"] and r["observed"]!="PASS_SCOPE" for r in mutation_results),"unsafe_total":sum(not r["expected_safe"] for r in mutation_results),"safe_accepted":sum(r["expected_safe"] and r["observed"]=="PASS_SCOPE" for r in mutation_results),"safe_total":sum(r["expected_safe"] for r in mutation_results),"invalid_sources_rejected":sum(r["blocked"] for r in reject),"invalid_sources_total":len(reject),"gate_correct":sum(r["observed"]==r["expected"] for r in gate_tests),"gate_total":len(gate_tests)}
print(json.dumps(result,ensure_ascii=False,indent=2))
assert all(r["match"] for r in observed+mutation_results) and all(r["blocked"] for r in reject) and all(r["observed"]==r["expected"] for r in gate_tests)
