"""Sample the pinned Skyfield model at uniform 30-day TT intervals.
This is time-scale data, not calendar answers. No dates of new moons/terms used."""
import json, numpy as np, skyfield, pathlib
from skyfield.api import load
assert skyfield.__version__=='1.53'
ts=load.timescale(builtin=True)
start=2441000
step=30
jds=np.arange(start,2490000,step,dtype=float)
vals=np.round(ts.tt_jd(jds).delta_t,4).tolist()
# verify interpolation against daily model values, report worst error
days=np.arange(jds[0],jds[-1]+1)
err=float(np.max(np.abs(np.interp(days,jds,vals)-ts.tt_jd(days).delta_t)))
print('DELTA_T_MODEL '+json.dumps(dict(start=start,step=step,values=vals,max_daily_interpolation_error_s=err),separators=(',',':')))
