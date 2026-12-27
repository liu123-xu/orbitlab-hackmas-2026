from pathlib import Path
import subprocess,sys,zipfile
root=Path(__file__).resolve().parents[1]
out=root/'dist'
subprocess.run([sys.executable,'-B',root/'v4/build.py'],check=True)
(out/'index.html').replace(out/'observatory.html')
with zipfile.ZipFile(out/'orbitlab-source.zip','a') as z:
 for name in ['index.html','render.js','play.js','build.py','test.py']:
  content=(root/'v5'/name).read_bytes()
  if not name.endswith('.py'):(out/name).write_bytes(content)
  info=zipfile.ZipInfo('v5/'+name)
  info.external_attr=0o100644<<16
  z.writestr(info,content,compress_type=zipfile.ZIP_DEFLATED)
