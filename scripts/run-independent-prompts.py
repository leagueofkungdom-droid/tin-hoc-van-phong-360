#!/usr/bin/env python3
"""Run each case with fresh context against a local model. No external API keys."""
import argparse, json, pathlib, time, urllib.request, urllib.error, datetime, hashlib, sys
ROOT=pathlib.Path(__file__).resolve().parent.parent
def main():
    p=argparse.ArgumentParser()
    p.add_argument("--suite",choices=["pilot","application"],default="pilot")
    p.add_argument("--model",required=True)
    p.add_argument("--limit",type=int,default=6)
    p.add_argument("--repeats",type=int,default=2)
    p.add_argument("--output",default="independent-prompt-results.jsonl")
    args=p.parse_args()
    if not 1<=args.limit<=251 or not 1<=args.repeats<=3: p.error("invalid bounds")
    path=ROOT/"docs"/("ai-independent-pilot.json" if args.suite=="pilot" else "ai-application-cases-251.json")
    raw=path.read_bytes(); data=json.loads(raw)
    rows=data["cases"] if args.suite=="pilot" else data["rows"]
    rows=rows[:args.limit]
    n_ok=n_error=0
    with open(args.output,"x",encoding="utf-8") as file:
        for row in rows:
            for rep in range(args.repeats):
                seed=42+rep
                # Only the original prompt and input are sent. No reference answer, rubric, or prior conversation.
                message=row["prompt"]+"\n\nDữ liệu đầu vào thử nghiệm giả lập:\n"+row["fixture"]
                payload={"model":args.model,"messages":[{"role":"user","content":message}],"temperature":0.2,"seed":seed,"max_tokens":384,"stream":False,"cache_prompt":False}
                rec={"case_id":row.get("case_id","APP-"+str(row.get("n",""))),"article_id":row["id"],"model_requested":args.model,"repeat":rep+1,"seed":seed,"temperature":0.2,"max_tokens":384,"suite_sha256":hashlib.sha256(raw).hexdigest(),"timestamp_utc":datetime.datetime.now(datetime.timezone.utc).isoformat(),"input":message,"assessment":"pending_human_review"}
                start=time.monotonic()
                try:
                    req=urllib.request.Request("http://127.0.0.1:8080/v1/chat/completions",data=json.dumps(payload,ensure_ascii=False).encode(),headers={"Content-Type":"application/json"})
                    with urllib.request.urlopen(req,timeout=90) as response:
                        out=json.load(response)
                    choice=out["choices"][0]; rec.update({"response":choice["message"]["content"],"finish_reason":choice.get("finish_reason"),"model_returned":out.get("model"),"usage":out.get("usage"),"status":"generated"})
                    if not isinstance(rec["response"],str) or not rec["response"].strip(): raise ValueError("empty response")
                    n_ok+=1
                except Exception as e:
                    rec.update({"status":"execution_error","error":str(e),"assessment":"not_assessed"});n_error+=1
                rec["elapsed_seconds"]=round(time.monotonic()-start,3)
                line=json.dumps(rec,ensure_ascii=False)
                file.write(line+"\n");file.flush()
                print("PROMPT_RUN "+line,flush=True)
    print("PROMPT_SUMMARY "+json.dumps({"requested":len(rows)*args.repeats,"generated":n_ok,"execution_errors":n_error,"graded":0}),flush=True)
    return 1 if n_error else 0
if __name__=="__main__": sys.exit(main())
