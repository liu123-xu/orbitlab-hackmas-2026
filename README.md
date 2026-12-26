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
