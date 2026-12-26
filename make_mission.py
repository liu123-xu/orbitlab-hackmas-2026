from pathlib import Path
import json,sys
def render_mission(report, templates=None):
    folder=Path(templates) if templates else Path(__file__).resolve().parent
    template=(folder/'mission.html').read_text()
    payload=json.dumps(report,ensure_ascii=False).replace('<','\\u003c').replace('>','\\u003e').replace('&','\\u0026')
    return template.replace('__ORBIT_REPORT__',payload).replace('__ORBIT_CORE__',(folder/'mission-core.js').read_text()).replace('__ORBIT_UI__',(folder/'mission-ui.js').read_text())
if __name__=='__main__':
    p=Path(sys.argv[1]);out=Path(sys.argv[2]);out.write_text(render_mission(json.loads(p.read_text())))
