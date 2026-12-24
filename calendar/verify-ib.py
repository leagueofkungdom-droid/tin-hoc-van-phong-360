"""Compare all 24 term crossings/year to independent apparent solar longitude from DE440s.
Shared Skyfield 1.53 Delta T; compare TT separately from civil date. Do not hardcode calendar answers."""
import json, subprocess, pathlib, datetime as dt, numpy as np, sys
from skyfield.api import load
from skyfield import almanac
from skyfield.framelib import ecliptic_frame
root=pathlib.Path(__file__).resolve().parent
ts=load.timescale(builtin=True); eph=load('de440s.bsp')
def sector(t):
    lon=eph['earth'].at(t).observe(eph['sun']).apparent().frame_latlon(ecliptic_frame)[1].degrees
    return np.floor(lon/15).astype(int)%24
sector.step_days=5
actual=json.loads(subprocess.check_output(['node','-e','const A=require("./calendar/am-lich.js");console.log(JSON.stringify(Array.from({length:125},(_,i)=>A.solarTerms(1976+i)).flat()))'],cwd=root.parent,text=True))
refs=[]
for y in range(1976,2101):
    a,b=ts.utc(y,1,1),ts.utc(y+1,1,1)
    t,k=almanac.find_discrete(a,b,sector,epsilon=0.05/86400)
    for x,z in zip(t,k):
        local=x.ut1+7/24
        iso=(dt.datetime(1970,1,1)+dt.timedelta(days=float(local-2440587.5))).isoformat(timespec='seconds')
        refs.append(dict(tt=float(x.tt),longitude=int(z)*15,local=iso,nearMidnight=bool(abs(local+.5-round(local+.5))*86400<=120)))
assert len(actual)==len(refs)==3000
diff=[]; date_diff=[]; angle_diff=[]; errors=[]
for a,b in zip(actual,refs):
    err=abs(a['tt']-b['tt'])*86400;errors.append(err)
    if a['longitude']!=b['longitude']:angle_diff.append([a,b])
    if a['local'][:10]!=b['local'][:10]:date_diff.append(dict(js=a,jpl=b,seconds=err))
    if err>60:diff.append(dict(js=a,jpl=b,seconds=err))
report=dict(count=len(refs),max_error_seconds=max(errors),p95_seconds=float(np.percentile(errors,95)),over_60s=diff,date_differences=date_diff,longitude_differences=angle_diff,near_midnight=int(sum(x['nearMidnight'] for x in refs)))
(root/'ib-report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
print('IB_DE440S',json.dumps(report,ensure_ascii=False))
sys.exit(bool(diff or date_diff or angle_diff))
