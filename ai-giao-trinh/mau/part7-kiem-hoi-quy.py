#!/usr/bin/env python3
"""Regression of BOTH decision implementations and structured math validation."""
import runpy,io,contextlib
from pathlib import Path
root=Path(__file__).resolve().parent
with contextlib.redirect_stdout(io.StringIO()):
    g=runpy.run_path(str(root/"part7-kiem-quy-tac.py"))
    lab=runpy.run_path(str(root/"part7-thuc-nghiem.py"))
cases=[(True,None,"BLOCK"),(True,"unknown","BLOCK"),(True,True,"BLOCK"),(False,None,"REVIEW"),(None,True,"REVIEW"),(False,False,"REVIEW"),(False,True,"PASS_SCOPE"),(True,False,"BLOCK"),("false",True,"REVIEW"),(0,True,"REVIEW")]
for c,e,want in cases:
    assert g["decision"](c,e)==lab["gate"](c,e)==want
    assert lab["assess"]({"type":"gate","critical":c,"evidence":e})=={"BLOCK":"chan","REVIEW":"cho_duyet","PASS_SCOPE":"dat_pham_vi"}[want]
math_cases=[
({"type":"ratio","k":5,"n":4,"claimed":125},"sai"),
({"type":"ratio","k":-1,"n":4,"claimed":-25},"sai"),
({"type":"ratio","k":True,"n":4,"claimed":25},"sai"),
({"type":"ratio","k":0,"n":0,"claimed":0},"sai"),
({"type":"ratio","k":2,"n":3,"claimed":66.7},"khop"),
({"type":"ratio","k":2,"n":3,"claimed":67},"sai"),
({"type":"delta","before":0,"after":20,"unit":"relative","claimed":20},"chua_du"),
({"type":"delta","before":0,"after":20,"unit":"pp","claimed":20},"khop"),
({"type":"delta","before":75,"after":87.5,"unit":"unknown","claimed":12.5},"sai")]
for c,want in math_cases:assert lab["assess"](c)==want
print("10 gate cases across both implementations and 9 math cases PASS")
