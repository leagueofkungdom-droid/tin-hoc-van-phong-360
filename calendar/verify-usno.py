"""USNO published new-moon minutes vs actual JS month start dates; not proof of independent ephemeris."""
import datetime as dt,json,pathlib,subprocess,urllib.request,sys
root=pathlib.Path(__file__).resolve().parent
actual=json.loads(subprocess.check_output(['node',str(root/'export-months.cjs')],text=True))
starts={x['start'] for x in actual}
rows=[]; errors=[]
for y in sorted(set(range(1976,1993))|{2007,2030,2033,2054,2077,2085}):
 url=f'https://aa.usno.navy.mil/api/moon/phases/year?year={y}'
 try:
  req=urllib.request.Request(url,headers={'User-Agent':'TraCuu365 calendar verification'})
  with urllib.request.urlopen(req,timeout=25) as r: data=json.load(r)
  for x in data['phasedata']:
   if x['phase']!='New Moon':continue
   t=dt.datetime(x['year'],x['month'],x['day'],*map(int,x['time'].split(':')))
   day=(t+dt.timedelta(hours=7)).date()
   j=(day-dt.date(1970,1,1)).days+2440588
   rows.append(dict(source=url,utc=str(t),local_date=str(day),match=j in starts))
 except Exception as e:errors.append(dict(year=y,error=str(e)))
report=dict(count=len(rows),matched=sum(x['match'] for x in rows),mismatches=[x for x in rows if not x['match']],errors=errors,rows=rows)
(root/'usno-report.json').write_text(json.dumps(report,indent=2))
print('USNO',json.dumps({k:v for k,v in report.items() if k!='rows'}))
sys.exit(bool(errors or report['mismatches'] or len(rows)<200))
