# OrbitLab V3 RC2 · Echo Hunter

From the repository root or extracted source ZIP, use Python 3.10+ and run

    python3 -B v3/build.py
    python3 -m http.server 8080 --bind 127.0.0.1 --directory dist

Open http://127.0.0.1:8080/ and choose Echo Hunter. The lab defaults to English. 中文 switches all lab content and saves the preference locally. The main coach stays in English. A standard-library build needs no network or credentials. Serve all of dist/ together to retain same-origin access to the learning profile.

## Tests from the repository root

    python3 -B -m unittest discover -s tests
    node qa.cjs
    node v3/profile.cjs
    python3 -m pip install playwright
    python3 -m playwright install chromium
    python3 -B v3/integrated.py

Use Node 18+. For a preinstalled Chromium executable set CHROME to its path and skip the browser download. Browser tests serve dist/ on loopback and save screenshots in qa-output/. These generated folders stay out of the source archive.

## Merge and release

Apply v3/ and the README introduction to the V2 baseline 59e21d5c2c9af1f1663ab4614eed45b8a11572e0. Keep the V2 root templates, live-report/, fixtures, tests and historical evidence intact. Run the commands above and deploy only dist/ after review. The source ZIP contains the build inputs, including v3/ and the V2 baseline files, and omits its own generated output. The integrated page is generated from mission.html, mission-core.js, mission-ui.js, make_mission.py and live-report/report.json. v3/index.html becomes dist/echo.html. The build derives archive.js from the same five records. See v3/NOTES.md for scoring and limitations. Earlier validation documents apply only to their original runs.
