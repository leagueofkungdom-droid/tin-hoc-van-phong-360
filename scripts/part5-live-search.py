"""Live PubMed query, public metadata only. No invented results on errors."""
import json,urllib.request,urllib.parse,datetime,time
query='("retrieval practice"[tiab] OR "practice testing"[tiab] OR "test-enhanced learning"[tiab]) AND (learning[tiab] OR memory[tiab])'
base="https://eutils.ncbi.nlm.nih.gov/entrez/eutils/"
def get(url):
    with urllib.request.urlopen(urllib.request.Request(url,headers={"User-Agent":"TraCuu365 educational retrieval demo/1.0","Accept":"application/json"}),timeout=25) as f:return json.load(f)
def ncbi(endpoint,params):
    return get(base+endpoint+"?"+urllib.parse.urlencode(params))
r={"date_utc":datetime.datetime.now(datetime.timezone.utc).isoformat(),"database":"PubMed","query":query,"filters":[],"status":"unverified","count":None,"ids":[],"records":[]}
try:
    x=ncbi("esearch.fcgi",{"db":"pubmed","term":query,"retmode":"json","retmax":5,"sort":"relevance"})["esearchresult"]
    r.update(status="retrieved",count=int(x["count"]),ids=x["idlist"],query_translation=x.get("querytranslation"))
    time.sleep(.4)
    if r["ids"]:
        y=ncbi("esummary.fcgi",{"db":"pubmed","id":",".join(r["ids"]),"retmode":"json"})["result"]
        r["records"]=[{"pmid":i,"title":y[i]["title"],"pubdate":y[i]["pubdate"]} for i in r["ids"]]
except Exception as e:r["error"]=str(e)
print("PART5_SEARCH "+json.dumps(r,ensure_ascii=False),flush=True)
from pathlib import Path
Path("part5-live-search.json").write_text(json.dumps(r,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
