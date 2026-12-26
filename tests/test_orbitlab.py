import json, tempfile, unittest
from unittest import mock
from pathlib import Path
import orbitlab
DATE='2026-12-26'
class OrbitLabTests(unittest.TestCase):
    def setUp(self):self.data=json.loads(Path('fixtures/neo.json').read_text())
    def test_quality_and_units(self):
        obs,q=orbitlab.extract(self.data,DATE)
        self.assertEqual(q,{'records':3,'accepted':2,'rejected':1})
        self.assertEqual(obs[0]['lunar_distances'],2)
        cards={c['id']:c for c in orbitlab.make_cards(obs)}
        self.assertAlmostEqual(cards['units']['answer'],72000)
        self.assertAlmostEqual(cards['comparison']['answer'],20/12)
        self.assertAlmostEqual(cards['interval']['answer'],50)
    def test_budget(self):
        for minutes in range(5,46):
            r=orbitlab.make_report(self.data,DATE,minutes,'balanced','TEST')
            self.assertLessEqual(r['planned_minutes'],minutes)
            self.assertEqual(sum(c['minutes'] for c in r['cards']),r['planned_minutes'])
    def test_focus_changes(self):
        r=orbitlab.make_report(self.data,DATE,12,'uncertainty','TEST')
        self.assertEqual([c['id'] for c in r['cards']],['interval'])
    def test_connector_fail_closed(self):
        with mock.patch('orbitlab.subprocess.run',return_value=mock.Mock(stdout='{"match":"available"}')):
            with self.assertRaises(RuntimeError):orbitlab.get_gateway()
        with mock.patch('orbitlab.subprocess.run',return_value=mock.Mock(stdout='{"match":"connected","connector":{"gateway_base_url":"https://other.com/"}}')):
            with self.assertRaises(RuntimeError):orbitlab.get_gateway()
    def test_html_escaped(self):
        self.data['near_earth_objects'][DATE][0]['name']='<img src=x onerror=alert(1)>'
        r=orbitlab.make_report(self.data,DATE,45,'balanced','OFFLINE')
        self.assertNotIn('<img',orbitlab.render(r))
    def test_cli(self):
        with tempfile.TemporaryDirectory() as t:
            orbitlab.main(['--date',DATE,'--fixture','fixtures/neo.json','--output',t])
            self.assertIn('OFFLINE',Path(t,'index.html').read_text())
            self.assertEqual(json.loads(Path(t,'report.json').read_text())['quality']['accepted'],2)
if __name__=='__main__':unittest.main()
