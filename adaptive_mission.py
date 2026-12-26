"""Render an offline-friendly adaptive HTML mission from OrbitLab source data."""
import argparse
import json
from pathlib import Path
import orbitlab
from make_mission import render_mission

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    source=parser.add_mutually_exclusive_group(required=True)
    source.add_argument('--report',type=Path,help='Previously generated OrbitLab report JSON')
    source.add_argument('--fixture',type=Path,help='Explicit synthetic feed JSON; no network')
    source.add_argument('--live',action='store_true',help='Fetch one live report through the authorized Fly connector')
    parser.add_argument('--date',default='2026-12-26')
    parser.add_argument('--out',type=Path,default=Path('mission.html'))
    args=parser.parse_args()
    if args.report:
        report=json.loads(args.report.read_text())
    elif args.fixture:
        report=orbitlab.make_report(json.loads(args.fixture.read_text()),args.date,20,'balanced','OFFLINE · synthetic training example')
    else:
        report=orbitlab.make_report(orbitlab.get_feed(args.date),args.date,20,'balanced','LIVE · NASA NeoWs via Fly Sprites Custom API Connector')
        report['v2_report_origin']='fresh-generation'
    args.out.parent.mkdir(parents=True,exist_ok=True)
    args.out.write_text(render_mission(report))
    print(f'Wrote {args.out}; {report.get("source", "Unlabeled source")}')
if __name__=='__main__':
    main()
