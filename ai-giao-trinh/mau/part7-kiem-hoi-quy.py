#!/usr/bin/env python3
"""Regression: known critical error must override missing/invalid evidence."""
import runpy,io,contextlib
from pathlib import Path
with contextlib.redirect_stdout(io.StringIO()):
    g=runpy.run_path(str(Path(__file__).with_name("part7-kiem-quy-tac.py")))
decision=g["decision"]
assert decision(True,None)=="BLOCK"
assert decision(True,"unknown")=="BLOCK"
assert decision(True,True)=="BLOCK"
assert decision(False,None)=="REVIEW"
assert decision(None,True)=="REVIEW"
assert decision(False,False)=="REVIEW"
assert decision(False,True)=="PASS_SCOPE"
print("7 fail-closed regression cases PASS")
