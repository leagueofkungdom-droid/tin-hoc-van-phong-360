"""Attribute event differences to TT vs Delta T without modifying the supplied JS core."""
import datetime as dt,json,math,pathlib,subprocess
from skyfield.api import load
from skyfield import almanac
ROOT=pathlib.Path(__file__).resolve().parent
r=json.loads((ROOT/'de440s-report.json').read_text())
ts=load.timescale(); eph=load('de440s.bsp')
def jdn(d): return (dt.date.fromisoformat(d)-dt.date(1970,1,1)).days+2440588
targets=r['near_moons']
ks=[round((jdn(x['date'])-2451550.09766)/29.530588861) for x in targets]
days=[jdn(x['date']) for x in r['near_terms']]
js=json.loads(subprocess.check_output(['node',str(ROOT/'inspect-core.cjs')],input=json.dumps(dict(moons=ks,days=[j+i for j in days for i in (0,1)])),text=True))
out=[]
for x,m in zip(targets,js['moons']):
    t,p=almanac.find_discrete(ts.tt_jd(m['jde']-1),ts.tt_jd(m['jde']+1),almanac.moon_phases(eph))
    t=t[next(i for i,v in enumerate(p) if v==0)]
    tt_diff=(m['jde']-t.tt)*86400
    dt_diff=m['deltaT']-t.delta_t
    ut_diff=tt_diff-dt_diff
    common_day=math.floor(m['jde']-t.delta_t/86400+7/24+.5)
    out.append(dict(date=x['date'],js_day=m['day'],jpl_day=jdn(x['date']),js_delta_t=round(m['deltaT'],3),skyfield_delta_t=round(float(t.delta_t),3),tt_diff_seconds=round(tt_diff,3),ut_diff_seconds=round(ut_diff,3),js_day_with_skyfield_delta_t=common_day))
# Event day contains the crossing, so at the start of that day the previous sector is expected.
# A crossing exactly at midnight would require explicit handling; none of these have zero distance.
term_discrepancies=[]
for i,x in enumerate(r['near_terms']):
    v=x['sector']; expected=[(v-1)%12,v]; actual=js['sectors'][2*i:2*i+2]
    if actual!=expected:term_discrepancies.append(dict(date=x['date'],ut1=x['ut1'],expected=expected,actual=actual))
report=dict(near_moon_diagnostics=out,near_term_cases=len(days),near_term_sector_discrepancies=term_discrepancies)
(ROOT/'diagnostic-report.json').write_text(json.dumps(report,indent=2))
print('DIAGNOSTICS',json.dumps(report))

# I-A also checks central-term sectors near civil midnight; no silent pass.
import sys
sys.exit(bool(term_discrepancies or any(x['js_day']!=x['jpl_day'] for x in out)))
