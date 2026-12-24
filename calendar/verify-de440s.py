"""Independent event-date construction from JPL DE440s. No Meeus code or PyEphem table used to derive labels."""
import bisect, collections, datetime as dt, json, pathlib, subprocess, sys, hashlib
import numpy as np
from skyfield.api import load
from skyfield import almanac
from skyfield.framelib import ecliptic_frame
ROOT=pathlib.Path(__file__).resolve().parent
ts=load.timescale()
eph=load('de440s.bsp')
a,b=ts.tt(1974,1,1),ts.tt(2102,3,1)
def local_day(t):
    # UT1 approximates future UTC; future civil UTC cannot be guaranteed.
    return int(np.floor(t.ut1+7/24+.5))
def iso(j): return (dt.date(1970,1,1)+dt.timedelta(days=int(j)-2440588)).isoformat()
def sector(t):
    lon=eph['earth'].at(t).observe(eph['sun']).apparent().frame_latlon(ecliptic_frame)[1].degrees
    return np.floor(lon/30).astype(int)%12
sector.step_days=5
# Split into yearly blocks to limit memory.
moons=[]; terms=[]
for year in range(1974,2103):
    lo,hi=ts.tt(year,1,1),ts.tt(year+1,1,1)
    t,p=almanac.find_discrete(lo,hi,almanac.moon_phases(eph))
    moons.extend(t[i] for i,v in enumerate(p) if v==0)
    t,p=almanac.find_discrete(lo,hi,sector)
    terms.extend((t[i],int(v)) for i,v in enumerate(p))
days=[local_day(t) for t in moons]
term_days=[local_day(t) for t,v in terms]
anchors={}
for t,v in terms:
    if v==9:
        d=local_day(t); anchors[int(iso(d)[:4])]=bisect.bisect_right(days,d)-1
ref=[]
for y in range(1975,2102):
    a,b=anchors[y-1],anchors[y]
    assert b-a in (12,13)
    # Explicit event dates, not solar longitude at a computed month boundary.
    candidates=[i for i in range(a+1,b) if not any(days[i]<=d<days[i+1] for d in term_days)]
    if b-a==13: assert candidates,(y,a,b)
    leap_index=candidates[0] if b-a==13 else None
    month,year=11,y-1
    for i in range(a,b):
        leap=i==leap_index
        if i>a and not leap:
            month=month%12+1
            if month==1:year=y
        if 1975<=year<=2100:
            ref.append(dict(year=year,month=month,leap=leap,start=days[i],days=days[i+1]-days[i]))
actual=json.loads(subprocess.check_output(['node',str(ROOT/'export-months.cjs')],text=True))
# The first segment starts in 1974; last segment ends in 2101.
assert len(ref)==len(actual),(len(ref),len(actual))
diff=[dict(expected={**x,'date':iso(x['start'])},actual={**y,'date':iso(y['start'])}) for x,y in zip(ref,actual) if x!=y]
def midnight_distance(t):return abs((t.ut1+7/24+.5)-round(t.ut1+7/24+.5))*1440
def record(t,**kw):return dict(date=iso(local_day(t)),ut1=str(t.ut1_strftime('%Y-%m-%d %H:%M:%S')),distance_minutes=round(midnight_distance(t),4),**kw)
near_moons=[record(t) for t in moons if '1976-01-01'<=iso(local_day(t))<='2100-12-31' and midnight_distance(t)<=10]
near_terms=[record(t,sector=v) for t,v in terms if '1976-01-01'<=iso(local_day(t))<='2100-12-31' and midnight_distance(t)<=60]
actual_starts={x['start'] for x in actual}
near_moon_mismatches=[x for x in near_moons if (dt.date.fromisoformat(x['date'])-dt.date(1970,1,1)).days+2440588 not in actual_starts]
report=dict(source='JPL DE440s / Skyfield; UT1+7, not guaranteed future UTC',kernel_sha256=hashlib.sha256(pathlib.Path('de440s.bsp').read_bytes()).hexdigest(),months=len(ref),matched=len(ref)-len(diff),differences=diff,near_moons=near_moons,near_terms=near_terms,near_moon_mismatches=near_moon_mismatches,key_months=[{**x,'date':iso(x['start'])} for x in ref if x['year'] in (1985,2007,2030,2033) and (x['month']==1 or x['leap'])])
(ROOT/'de440s-report.json').write_text(json.dumps(report,indent=2))
print('DE440S',json.dumps(report))
sys.exit(bool(diff))
