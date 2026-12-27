from pathlib import Path
import shutil,json,re
from zipfile import ZipFile,ZIP_DEFLATED
import sys
from zipfile import ZipInfo
v3=Path(__file__).resolve().parent
src=v3.parent
sys.path.insert(0,str(src))
from make_mission import render_mission
out=src/'dist'
out.mkdir(exist_ok=True)
report=json.loads((src/'live-report/report.json').read_text())
if not ('NASA NeoWs via Fly Sprites' in report['source'] and report['date']=='2026-12-26' and len(report['observations'])==5):
 raise ValueError('Unexpected archive')
html=render_mission(report)
archive=[dict(name=o['name'],km=round(o['distance_km'])) for o in report['observations']]
(out/'archive.js').write_text('const targets='+json.dumps(archive,indent=2))
def edit(old,new):
 global html
 assert html.count(old)==1,old
 html=html.replace(old,new)
edit('<div class="grid"><aside>','''
<section class="panel" style="margin:12px 0"><div class="tag">SUGGESTED PRACTICE · <span id="echoLevel"></span></div>
<p id="suggestion"></p><button style="margin-top:8px" id="pair" class="primary"></button> <button style="margin-top:8px" id="openEcho">Echo Hunter · EN / 中文</button>
<small style="display:block;margin-top:10px">Optional route within your time budget. The full mission below is separate. One independent hit per distinct target counts, up to three.</small></section>
<dialog id="labDialog" style="background:#071322;color:white;border:1px solid #345;width:min(960px,100%);padding:0;max-width:100%;max-height:100dvh">
<button id="back" style="margin:6px">← Return to coach · 返回教练</button>
<iframe id="sim" title="Echo Hunter · 简化光速往返实验" style="border:0;width:100%;height:calc(100dvh - 64px);display:block"></iframe></dialog><div class="grid"><aside>''')
edit('</body>','<script src="profile.js"></script><script src="bridge.js"></script></body>')
edit("MISSION CONTROL / V2","MISSION CONTROL / V3")
edit('function launch(){','function launch(){pairAfter=null;')
edit('function renderMastery(){','function renderMastery(){if(window.recommend)recommend();')
edit("selectedButtons('budgets','min',min);","selectedButtons('budgets','min',min);recommend();")
edit('mission.attempted.push(card.id);currentAttempts=0;renderPlan();showQuestion()}','mission.attempted.push(card.id);currentAttempts=0;renderPlan();showQuestion();afterLesson()}')
(out/'index.html').write_text(html)
shutil.copyfile(v3/'index.html',out/'echo.html')
for f in ['words.js','lab.js','profile.js','bridge.js']:shutil.copy(v3/f,out)
base='make_mission.py orbitlab.py mission-core.js V2-VALIDATED.md qa.cjs live-report/index.html live-report/report.json VERIFIED.md mission.html tests/test_adaptive_mission.py tests/test_orbitlab.py mission-ui.js demo.sh fixtures/neo.json README.md adaptive_mission.py'.split()
modules='NOTES.md README.md profile.cjs build.py integrated.py index.html words.js lab.js profile.js bridge.js'.split()
with ZipFile(out/'orbitlab-source.zip','w') as z:
 for name in sorted(base+['v3/'+x for x in modules]):
  path=src/name
  if name in base:
   dest=out/'source'/name
   dest.parent.mkdir(exist_ok=True,parents=True)
   shutil.copyfile(path,dest)
  info=ZipInfo(name)
  info.external_attr=(0o100755 if name=='demo.sh' else 0o100644)<<16
  z.writestr(info,path.read_bytes(),compress_type=ZIP_DEFLATED)
