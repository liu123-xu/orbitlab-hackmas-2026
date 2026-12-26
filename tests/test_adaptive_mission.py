"""Report rendering tests: source labels are determined at runtime by report.source."""
import json, unittest
from pathlib import Path
import orbitlab
from make_mission import render_mission
class AdaptiveReportTests(unittest.TestCase):
    def test_archived_and_fixture_data_are_distinct(self):
        live=json.loads(Path("live-report/report.json").read_text())
        data=json.loads(Path("fixtures/neo.json").read_text())
        fixture=orbitlab.make_report(data,"2026-12-26",20,"balanced","OFFLINE · synthetic training example")
        lh,fh=render_mission(live),render_mission(fixture)
        self.assertIn('"source": "LIVE · NASA NeoWs via Fly Sprites Custom API Connector"',lh)
        self.assertIn('"source": "OFFLINE · synthetic training example"',fh)
        self.assertIn("No actual NASA data or live connector claim in this report",fh)
        self.assertNotIn("__ORBIT_REPORT__",lh)
    def test_report_script_escape(self):
        r={"source":"OFFLINE","date":"test","observations":[{"name":"</script><script>evil()</script>"}]}
        h=render_mission(r)
        self.assertNotIn("</script><script>evil()",h)
        self.assertIn("\\u003c/script",h)
