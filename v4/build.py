"""Build V3 unchanged, then add the observatory and package the complete sources."""
from pathlib import Path
import json, sys, subprocess, zipfile
root=Path(__file__).resolve().parents[1]
out=root/'dist'
subprocess.run([sys.executable,'-B',root/'v3/build.py'],check=True)
(out/'index.html').replace(out/'coach.html')
data=json.loads((root/'live-report/report.json').read_text())['observations']
assert len(data)==5 and all(0<o['diameter_min_m']<o['diameter_max_m']<200 and 10<o['speed_kms']<23 for o in data)
for name in ['index.html','station.js','sky.js']:
 (out/name).write_bytes((root/'v4'/name).read_bytes())
(out/'samples.js').write_text('const samples='+json.dumps(data,ensure_ascii=True,indent=2))
with zipfile.ZipFile(out/'orbitlab-source.zip','a') as z:
 for name in ['index.html','station.js','sky.js','build.py','verify.py']:
  entry=zipfile.ZipInfo('v4/'+name)
  entry.external_attr=0o100644<<16
  z.writestr(entry,(root/entry.filename).read_bytes(),compress_type=zipfile.ZIP_DEFLATED)
