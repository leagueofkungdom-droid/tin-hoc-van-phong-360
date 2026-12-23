#!/usr/bin/env python3
"""Small paired A/B experiment. Synthetic fixtures; no external keys."""
import json, pathlib, urllib.request, time, sys
ROOT=pathlib.Path(__file__).resolve().parent.parent
data=json.loads((ROOT/"docs/ai-part3-ab-suite.json").read_text(encoding="utf-8"))
def equal(x,y):
    if type(x) is not type(y): return False
    if isinstance(y,dict): return x.keys()==y.keys() and all(equal(x[k],v) for k,v in y.items())
    if isinstance(y,list): return len(x)==len(y) and all(equal(a,b) for a,b in zip(x,y))
    return x==y
rows=[]
with open("part3-ab-results.jsonl","x",encoding="utf-8") as f:
    for c in data["cases"]:
        for rep in range(2):
            for v in (["A","B"] if rep==0 else ["B","A"]):
                message=c[v]+"\n\n"+c["fixture"]
                payload={"model":"Qwen2.5-0.5B-Instruct-Q4_K_M","messages":[{"role":"user","content":message}],"temperature":0.2,"seed":42+rep,"max_tokens":256,"stream":False,"cache_prompt":False}
                r={"id":c["id"],"variant":v,"repeat":rep+1,"seed":42+rep,"input":message,"expected":c["expected"],"status":"execution_error"}
                t=time.monotonic()
                try:
                    req=urllib.request.Request("http://127.0.0.1:8080/v1/chat/completions",data=json.dumps(payload,ensure_ascii=False).encode(),headers={"Content-Type":"application/json"})
                    with urllib.request.urlopen(req,timeout=90) as response: out=json.load(response)
                    r.update(response=out["choices"][0]["message"]["content"],finish_reason=out["choices"][0].get("finish_reason"),model=out.get("model"),status="generated")
                    try:
                        parsed=json.loads(r["response"])
                        r.update(json_valid=True,exact=equal(parsed,c["expected"]))
                    except (ValueError,TypeError):
                        r.update(json_valid=False,exact=False)
                except Exception as e: r["error"]=str(e)
                r["seconds"]=round(time.monotonic()-t,3)
                rows.append(r); line=json.dumps(r,ensure_ascii=False); f.write(line+"\n");f.flush()
                print("PART3_AB "+line,flush=True)
summary={}
for v in ("A","B"):
    rr=[r for r in rows if r["variant"]==v]
    summary[v]={"attempted":len(rr),"generated":sum(r["status"]=="generated" for r in rr),"valid_json":sum(r.get("json_valid",False) for r in rr),"exact":sum(r.get("exact",False) for r in rr)}
print("PART3_SUMMARY "+json.dumps(summary),flush=True)
