# OrbitLab V5 · Gravity Studio

Use Python 3.10+ from the root of this repository or the extracted source archive.

    python3 -B v5/build.py
    python3 -m http.server 8080 --bind 127.0.0.1 --directory dist

Open http://127.0.0.1:8080/. For local smoke tests install Playwright and Chromium as described below, then run python3 -B v5/test.py. Set CHROME for a custom Chromium executable. The test uses touch events at 390×844 and a mouse at 1366×844. Screenshots stay in shots/. Only deploy dist/. The V5 build wraps the older builds, preserving their source files. Earlier test scripts target each earlier build.

Drag the green arrow and release it to change the initial velocity. This is a dimensionless test particle moving in a fixed, softened gravitational field. The potential per unit mass is −1/√(r²+0.18²). Velocity Verlet uses a fixed step of 1/240. The dotted preview uses the same integrator. The camera pulls back on large excursions. The planet, rings and paths are fictional. No physical surface, collision logic, real orbital parameters or position data are used in this simulation.

NASA scale uses only estimated diameters from five entries in the archived 2026-12-26 NeoWs report obtained via Fly Sprite. The shaded textures are illustrative. Drag to rotate, pinch or scroll for magnification, tap to toggle diameter limits. Spherical volume ratios use the cube of the diameter ratio. Both halves share the same scale, with clipping when zoomed. No new Sprite or API call. Feedback comes from local rules. Lab notes link to the earlier observatory, coach, echo simulation, original connector evidence and complete source.

# OrbitLab V4 · Orbital Observatory

Build from the repository root using Python 3.10+ and serve the result on one origin.

    python3 -B v4/build.py
    python3 -m http.server 8080 --bind 127.0.0.1 --directory dist

Open http://127.0.0.1:8080/ and select any sample. The chart, silhouettes and atmospheric lighting are original procedural illustrations. Positions and apparent sizes are fictional. Only catalog values come from the original archived Fly Sprite / NASA NeoWs run. No new live query, orbit calculation, object tracking or hazard estimate. Constant-speed motion is a simplified comparison. Diameter bands are estimates, not probability distributions. The station keeps its own recent history on the device, separate from coach mastery. Study plan opens the English V3 coach. Echo Hunter and the observatory offer English and Chinese.

Run the Python and Node checks below. With Playwright and Chromium installed run python3 -B v4/verify.py after the V4 build. The ZIP includes both versions. The V3 commands below rebuild the previous standalone experience, so run the V4 build last before publishing. Deploy dist/ only.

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
# OrbitLab — Space data. Real physics.

**A personal STEM micro-tutor that turns today's NASA near-Earth-object close approach data into a time-budgeted study session.**

Busy STEM students often have 10–20 minutes and want to practice beyond made-up numbers. OrbitLab uses the NASA NeoWs catalog to collect current data and builds a compact offline-friendly interactive worksheet with actual unit conversions, scale comparisons, and estimation questions. Tell it your time budget and focus; it chooses the best combination of short lessons, creates worked answers, and lets you self-check. No LLM, account registration, private data, or model fees needed.

## Verified real Sprite demo

On 2026-12-26, the project was executed on an actual Fly Sprites 2 instance:

- Fly's connector discovery returned **connected / custom_api**.
- The agent made a real **HTTP 200 GET** through the Fly internal connector gateway to NASA NeoWs /neo/rest/v1/feed; no API credential was placed in the Sprite, and no direct-NASA fallback exists.
- 5 catalog entries, 5 valid Earth approaches, 0 rejected records; selected a 20-minute personal micro-lab (8 min distance scale + 12 min interval-width estimation).
- All six unit tests passed in the Sprite. The report JSON was exported and packaged together with a deterministic rendering of the original HTML; a live result snapshot is in live-report/.

These are catalog estimates and predictions, not hazard claims or orbital observations made by the user.

## Run with an explicit synthetic fixture

Python 3.10+; no third-party Python dependency.

    python3 -m unittest discover -s tests -v
    python3 orbitlab.py --date 2026-12-26 --fixture fixtures/neo.json --minutes 20 --output report

Open report/index.html in a browser. It shows OFFLINE and uses deliberately synthetic data, including one invalid record.

## Run live on Sprites 2

1. Create one Fly Sprite with auto-idle and a conservative spend cap.
2. In the Fly dashboard, set up a Custom API Connector named orbitlab-nasa-demo: NASA [NeoWs](https://api.nasa.gov/) base URL https://api.nasa.gov, query parameter api_key, and a legitimate NASA API key. NASA documents a public DEMO_KEY for low-volume initial exploration (30 requests/hour and 50/day per IP; for sustained use, obtain your own API key). Restrict the connector to the relevant Sprite and exact path /neo/rest/v1/feed. This provider endpoint is read-only.
3. Verify the command "sprite-env connectors find orbitlab-nasa-demo" returns connected. Source code requests the returned internal gateway; it never asks for or embeds a private token.
4. Upload source into the Sprite and run:

    python3 -m unittest discover -s tests -v
    python3 orbitlab.py --minutes 20 --focus uncertainty --output live-report

By default today's UTC date is used; for exact replay of historical date use --date YYYY-MM-DD. Choose balanced, units or uncertainty focus. Budget must be 5–45 minutes. Example: --minutes 8 --focus units. A missing connector, refused redirect, unavailable data or unexpected gateway fails closed.

A live run does exactly one read-only connector request. Offline reports are portable and use no external JavaScript. The answer checker accepts values within 2% for rounding. Keep in mind the demo key's limits; don't repeatedly run a live query for every learner exercise.

## How it works
1. Discover and validate the platform gateway.
2. Fetch one day of NASA NeoWs Earth approaches.
3. Filter invalid, non-finite, duplicate or mismatched-date data.
4. Create data-linked unit, relative scale, interval and comparison exercises.
5. Use a bounded knapsack optimization to choose the exercise set under the user's time budget and preferred focus.
6. Write a source-labeled JSON and responsive interactive HTML worksheet.

## Important limitations

Approach distances are catalog values and not an assessment of impact risk. Relative diameter interval width is not a confidence interval. Answers are deterministic and depend on feed values; no image or data is fabricated in live mode. No private account is accessed; no external messages or publication happen in the agent. No ongoing service is needed, so the Sprite can sleep or be stopped after a run.

Official references: [NASA Open APIs](https://api.nasa.gov/), [Fly Sprites connector API](https://docs.fly.io/sprites/api/2026-12-01/connectors/create-a-custom-api-connector), [Fly connector discovery](https://docs.fly.io/sprites/sprites-2/connectors), [Hack-mas 2026](https://fly.io/hackmas/).

## Transparency

Developed with AI assistance during Hack-mas 2026. Data source: NASA Open APIs (NeoWs). The archived live dataset is dated 2026-12-26; opening the static demo does not run a fresh query. See VERIFIED.md for the execution evidence. The source is provided for challenge review and reproducibility.

## Version 2 — Adaptive Mission Control (same project)

The version 2 browser coach is an enhancement of the same Hack-mas project. It reads the exported report locally, derives a larger challenge bank, lets the learner set a 5/10/15/20-minute limit, selects a bounded plan by focus and previous skill mastery, diagnoses common numeric misconceptions, offers another catalog example, and keeps the mastery profile in browser local storage. The interactive encounter explorer includes logarithmic and linear distance scales. Its angles are illustrative, not orbital positions.

Generate the self-contained V2 interface locally from the verified original archived report:

    python3 adaptive_mission.py --report live-report/report.json --out mission-demo.html
    node qa.cjs

Use an offline synthetic fixture without calling an API:

    python3 adaptive_mission.py --fixture fixtures/neo.json --date 2026-12-26 --out fixture-demo.html

The wrapper can also generate a fresh report using the same existing authorized Fly connector with --live and --date; this path reuses the original backend and was not re-run on Sprite for V2. The V2 browser layer makes no network calls for data, sends no learner answers to a server, and does not need a paid model. The archived NASA snapshot is from the original verified December 26 connector execution, not a new V2 deployment on a Sprite. V2 tests were run locally; the original six backend tests and original verified live connector execution remain documented in VERIFIED.md. A synthetic fixture labels itself as synthetic and makes no verification claim.
