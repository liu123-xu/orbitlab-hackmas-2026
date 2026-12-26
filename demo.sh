#!/bin/sh
set -eu
cd "$(dirname "$0")"
python3 -m unittest discover -s tests -v
python3 orbitlab.py --date 2026-12-26 --fixture fixtures/neo.json --minutes 20 --output offline-report
printf 'Verified live snapshot: live-report/index.html\nNew live run (only approved Sprite): python3 orbitlab.py --minutes 20\n'
